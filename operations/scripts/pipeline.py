#!/usr/bin/env python3
"""Canonical Lead & Pipeline CLI (SSOT validator, atomic upserter, and reporter)."""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import fcntl
import json
import os
import re
import shutil
import sys
import tempfile
from collections import Counter
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _file_lock import LockTimeout, atomic_write_text, exclusive_lock  # noqa: E402  shared flock helper

PIPELINE_DIR = Path("/workspace/operations/pipeline")
DEFAULT_CSV = PIPELINE_DIR / "leads.csv"
LOCK_FILE = PIPELINE_DIR / ".leads.lock"
SNAPSHOT_DIR = PIPELINE_DIR / ".snapshots"

COLUMNS = [
    "lead_id",
    "venture",
    "business_name",
    "category",
    "city",
    "state",
    "address",
    "google_rating",
    "review_count",
    "current_website",
    "website_status",
    "owner_name",
    "owner_email",
    "owner_phone",
    "contact_source",
    "priority_tier",
    "stage",
    "next_action",
    "next_action_owner",
    "last_contacted_at",
    "brand_offer_angle",
    "demo_needed",
    "demo_status",
    "demo_url",
    "est_setup_fee_cents",
    "est_mrr_cents",
    "closed_setup_fee_cents",
    "closed_mrr_cents",
    "financial_status",
    "notes",
    "created_at",
    "updated_at",
    "updated_by",
]

ENUMS = {
    "venture": {"cash_engine", "deadstock", "estatescout", "other"},
    "website_status": {"none", "weak", "live_ok", "unknown"},
    "priority_tier": {"P1", "P2", "P3", "unranked"},
    "stage": {
        "new",
        "researched",
        "demo_requested",
        "demo_ready",
        "draft_ready",
        "outreach_sent",
        "replied",
        "call_booked",
        "proposal_sent",
        "won",
        "lost",
        "disqualified",
        "opted_out",
    },
    "next_action_owner": {"", "sales", "marketing", "builder", "systems", "ma", "ea", "wade"},
    "demo_needed": {"true", "false"},
    "demo_status": {"not_needed", "requested", "in_progress", "live", "broken"},
    "financial_status": {"none", "estimated", "quoted", "invoiced", "collected"},
    "updated_by": {"sales", "marketing", "builder", "systems", "ma", "ea", "wade"},
}

DEFAULTS = {
    "website_status": "unknown",
    "priority_tier": "unranked",
    "stage": "new",
    "demo_needed": "false",
    "demo_status": "not_needed",
    "est_setup_fee_cents": "0",
    "est_mrr_cents": "0",
    "closed_setup_fee_cents": "0",
    "closed_mrr_cents": "0",
    "financial_status": "none",
}

SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
ISO_UTC_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$")
URL_RE = re.compile(r"^https?://\S+$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
STATE_RE = re.compile(r"^[A-Z]{2}$")
CENTS_FIELDS = (
    "est_setup_fee_cents",
    "est_mrr_cents",
    "closed_setup_fee_cents",
    "closed_mrr_cents",
)


def utc_now() -> str:
    return dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def fmt_cents(cents: int) -> str:
    dollars = Decimal(cents) / Decimal(100)
    return f"${dollars:,.2f}"


def read_rows(csv_path: Path) -> tuple[list[str], list[dict[str, str]]]:
    if not csv_path.exists():
        raise FileNotFoundError(f"Pipeline CSV not found: {csv_path}")
    with csv_path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        header = list(reader.fieldnames or [])
        rows = [dict(r) for r in reader]
    return header, rows


def validate_row(row: dict[str, str], row_num: int) -> list[str]:
    errors: list[str] = []
    prefix = f"row {row_num} ({row.get('lead_id', '<missing>')})"
    if None in row and row[None]:
        errors.append(f"{prefix}: ragged CSV row has {len(row[None])} extra unquoted column(s): {row[None]!r}")
    missing_vals = [k for k, v in row.items() if k is not None and v is None]
    if missing_vals:
        errors.append(f"{prefix}: truncated CSV row missing values for {missing_vals}")

    lead_id = (row.get("lead_id") or "").strip()
    if not lead_id or not SLUG_RE.match(lead_id):
        errors.append(f"{prefix}: invalid lead_id '{lead_id}' (must be kebab-case)")

    if not (row.get("business_name") or "").strip():
        errors.append(f"{prefix}: business_name is required")

    for field, allowed in ENUMS.items():
        val = (row.get(field) or "").strip()
        if val not in allowed:
            errors.append(f"{prefix}: invalid {field}='{val}' (allowed: {sorted(allowed)})")

    state = (row.get("state") or "").strip()
    if state and not STATE_RE.match(state):
        errors.append(f"{prefix}: state '{state}' must be 2 uppercase letters")

    rating = (row.get("google_rating") or "").strip()
    if rating:
        try:
            d = Decimal(rating)
            if d < Decimal("0") or d > Decimal("5"):
                errors.append(f"{prefix}: google_rating '{rating}' out of [0, 5]")
        except InvalidOperation:
            errors.append(f"{prefix}: google_rating '{rating}' is not a valid decimal")

    reviews = (row.get("review_count") or "").strip()
    if reviews:
        if not reviews.isdigit():
            errors.append(f"{prefix}: review_count '{reviews}' must be a non-negative integer")

    for url_field in ("current_website", "demo_url"):
        u = (row.get(url_field) or "").strip()
        if u and not URL_RE.match(u):
            errors.append(f"{prefix}: {url_field} '{u}' must start with http:// or https://")

    email = (row.get("owner_email") or "").strip()
    if email and not EMAIL_RE.match(email):
        errors.append(f"{prefix}: owner_email '{email}' is not a valid email")

    if (row.get("demo_status") or "").strip() == "live" and not (row.get("demo_url") or "").strip():
        errors.append(f"{prefix}: demo_url is required when demo_status='live'")

    for cf in CENTS_FIELDS:
        v = (row.get(cf) or "").strip()
        if not v.isdigit():
            errors.append(f"{prefix}: {cf}='{v}' must be a non-negative integer (cents)")

    for ts_field in ("created_at", "updated_at"):
        ts = (row.get(ts_field) or "").strip()
        if not ISO_UTC_RE.match(ts):
            errors.append(f"{prefix}: {ts_field}='{ts}' must be ISO-8601 UTC (YYYY-MM-DDTHH:MM:SSZ)")

    lc = (row.get("last_contacted_at") or "").strip()
    if lc and not ISO_UTC_RE.match(lc):
        errors.append(f"{prefix}: last_contacted_at='{lc}' must be ISO-8601 UTC")

    if None in row:
        errors.append(f"{prefix}: ragged CSV row (extra unquoted columns: {row[None]!r})")
    for col_name, raw_val in row.items():
        if col_name is None:
            continue
        if raw_val is None:
            errors.append(f"{prefix}: truncated CSV row (missing column '{col_name}')")
            continue
        val = raw_val
        if "\n" in val or "\r" in val:
            errors.append(f"{prefix}: {col_name} must be single-line (no raw newlines)")
        if val and val[0] in ("=", "+", "-", "@", "\t"):
            if not (col_name == "owner_phone" and val[0] == "+"):
                errors.append(f"{prefix}: {col_name} starts with CSV formula trigger '{val[0]}'")

    # Locked Happel Digital pricing contract (cash_engine)
    if (row.get("venture") or "").strip() == "cash_engine" and (row.get("financial_status") or "").strip() != "none":
        est_s = (row.get("est_setup_fee_cents") or "").strip()
        est_m = (row.get("est_mrr_cents") or "").strip()
        if est_s.isdigit() and int(est_s) not in (150000, 200000, 250000):
            errors.append(f"{prefix}: est_setup_fee_cents={est_s} violates locked tiers ($1,500/$2,000/$2,500)")
        if est_m.isdigit() and int(est_m) != 9000:
            errors.append(f"{prefix}: est_mrr_cents={est_m} violates mandatory $90/mo (9000 cents) Care Plan")

    return errors


def validate_all(header: list[str], rows: list[dict[str, str]]) -> list[str]:
    errors: list[str] = []
    if header != COLUMNS:
        errors.append(f"header mismatch: expected {len(COLUMNS)} columns, got {len(header)}")
        missing = [c for c in COLUMNS if c not in header]
        extra = [c for c in header if c not in COLUMNS]
        if missing:
            errors.append(f"missing columns: {missing}")
        if extra:
            errors.append(f"extra columns: {extra}")
        return errors

    seen_ids: dict[str, int] = {}
    for idx, row in enumerate(rows, start=2):
        errors.extend(validate_row(row, idx))
        lid = (row.get("lead_id") or "").strip()
        if lid:
            if lid in seen_ids:
                errors.append(f"row {idx}: duplicate lead_id '{lid}' (first seen on row {seen_ids[lid]})")
            else:
                seen_ids[lid] = idx

    seen_phone: dict[str, tuple[int, str]] = {}
    seen_email: dict[str, tuple[int, str]] = {}
    seen_demo: dict[str, tuple[int, str]] = {}
    seen_biz: dict[tuple[str, str], tuple[int, str]] = {}
    for idx, row in enumerate(rows, start=2):
        lid = (row.get("lead_id") or "").strip()
        phone_digits = re.sub(r"\D", "", row.get("owner_phone") or "")
        if len(phone_digits) >= 10:
            if phone_digits in seen_phone:
                r0, l0 = seen_phone[phone_digits]
                errors.append(f"row {idx} ({lid}): duplicate owner_phone matches row {r0} ({l0})")
            else:
                seen_phone[phone_digits] = (idx, lid)
        email = (row.get("owner_email") or "").strip().lower()
        if email:
            if email in seen_email:
                r0, l0 = seen_email[email]
                errors.append(f"row {idx} ({lid}): duplicate owner_email '{email}' matches row {r0} ({l0})")
            else:
                seen_email[email] = (idx, lid)
        demo = (row.get("demo_url") or "").strip().lower().rstrip("/")
        if demo:
            if demo in seen_demo:
                r0, l0 = seen_demo[demo]
                errors.append(f"row {idx} ({lid}): duplicate demo_url '{demo}' matches row {r0} ({l0})")
            else:
                seen_demo[demo] = (idx, lid)
        bkey = ((row.get("business_name") or "").strip().lower(), (row.get("address") or "").strip().lower())
        if bkey[0] and bkey[1]:
            if bkey in seen_biz:
                r0, l0 = seen_biz[bkey]
                errors.append(f"row {idx} ({lid}): duplicate business+address matches row {r0} ({l0})")
            else:
                seen_biz[bkey] = (idx, lid)
    return errors


def snapshot_csv(csv_path: Path) -> Path | None:
    if not csv_path.exists():
        return None
    snap_dir = csv_path.parent / ".snapshots"
    snap_dir.mkdir(parents=True, exist_ok=True)
    ts = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    snap = snap_dir / f"leads-{ts}.csv"
    shutil.copy2(csv_path, snap)
    snaps = sorted(snap_dir.glob("leads-*.csv"))
    for old in snaps[:-30]:
        old.unlink(missing_ok=True)
    return snap


def atomic_write(csv_path: Path, rows: list[dict[str, str]]) -> None:
    """Serialize rows and write via shared helper (temp file + fsync + os.replace + dir fsync).
    Caller must hold the leads lock."""
    import io
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=COLUMNS, extrasaction="ignore")
    writer.writeheader()
    for r in rows:
        writer.writerow({c: r.get(c, "") for c in COLUMNS})
    atomic_write_text(csv_path, buf.getvalue())


def apply_upserts(
    csv_path: Path,
    records: list[dict[str, Any]],
    updated_by: str,
    dry_run: bool,
) -> int:
    if updated_by not in ENUMS["updated_by"]:
        print(f"ERROR: invalid --updated-by '{updated_by}'", file=sys.stderr)
        return 1

    # Shared exclusive flock on <csv dir>/.leads.lock (same lock close_client_handoff.py uses).
    try:
        lock_cm = exclusive_lock(csv_path, csv_path.parent / ".leads.lock", timeout=60.0)
        lock_cm.__enter__()
    except LockTimeout as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    try:
            header, rows = read_rows(csv_path)
            pre_errors = validate_all(header, rows)
            if pre_errors:
                print("ERROR: existing CSV failed validation before write:", file=sys.stderr)
                for e in pre_errors:
                    print(f"  - {e}", file=sys.stderr)
                return 1

            by_id = {r["lead_id"]: i for i, r in enumerate(rows)}
            now = utc_now()
            inserted = 0
            updated = 0

            for rec in records:
                unknown = [k for k in rec.keys() if k not in COLUMNS]
                if unknown:
                    print(f"ERROR: unknown column(s) in record: {unknown}", file=sys.stderr)
                    return 1
                lid = str(rec.get("lead_id", "")).strip()
                if not lid:
                    print("ERROR: every record must include lead_id", file=sys.stderr)
                    return 1

                if lid in by_id:
                    row = dict(rows[by_id[lid]])
                    old_stage = (row.get("stage") or "").strip()
                    new_stage = str(rec.get("stage", old_stage)).strip() if "stage" in rec else old_stage
                    if old_stage in ("disqualified", "opted_out") and new_stage not in ("disqualified", "opted_out"):
                        print(
                            f"ERROR: refusing silent resurrection of '{lid}' from terminal stage '{old_stage}' to '{new_stage}'",
                            file=sys.stderr,
                        )
                        return 1
                    for k, v in rec.items():
                        if k == "created_at":
                            continue
                        row[k] = "" if v is None else str(v).strip()
                    row["updated_at"] = now
                    row["updated_by"] = updated_by
                    rows[by_id[lid]] = row
                    updated += 1
                else:
                    row = {c: "" for c in COLUMNS}
                    row.update(DEFAULTS)
                    for k, v in rec.items():
                        row[k] = "" if v is None else str(v).strip()
                    row["created_at"] = row["created_at"] or now
                    row["updated_at"] = now
                    row["updated_by"] = updated_by
                    by_id[lid] = len(rows)
                    rows.append(row)
                    inserted += 1

            post_errors = validate_all(COLUMNS, rows)
            if post_errors:
                print("ERROR: upsert rejected by schema validation:", file=sys.stderr)
                for e in post_errors:
                    print(f"  - {e}", file=sys.stderr)
                return 1

            if dry_run:
                print(f"DRY-RUN OK: would insert {inserted}, update {updated} (total rows: {len(rows)})")
                return 0

            snap = snapshot_csv(csv_path)
            atomic_write(csv_path, rows)
            print(
                f"OK: inserted {inserted}, updated {updated} (total rows: {len(rows)}; snapshot: {snap.name if snap else 'none'})"
            )
            return 0


    finally:
        lock_cm.__exit__(None, None, None)
def cmd_validate(args: argparse.Namespace) -> int:
    header, rows = read_rows(Path(args.csv))
    errors = validate_all(header, rows)
    if errors:
        print(f"VALIDATION FAILED ({len(errors)} error(s)):", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1
    print(f"VALID: {len(rows)} row(s), {len(header)} columns in {args.csv}")
    return 0


def cmd_upsert(args: argparse.Namespace) -> int:
    try:
        rec = json.loads(args.json)
    except json.JSONDecodeError as exc:
        print(f"ERROR: invalid --json: {exc}", file=sys.stderr)
        return 1
    if not isinstance(rec, dict):
        print("ERROR: --json must be a JSON object", file=sys.stderr)
        return 1
    return apply_upserts(Path(args.csv), [rec], args.updated_by, args.dry_run)


def cmd_bulk_upsert(args: argparse.Namespace) -> int:
    p = Path(args.file)
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
    except Exception as exc:
        print(f"ERROR: could not read JSON array from {p}: {exc}", file=sys.stderr)
        return 1
    if not isinstance(data, list) or not all(isinstance(x, dict) for x in data):
        print("ERROR: bulk-upsert file must be a JSON array of objects", file=sys.stderr)
        return 1
    return apply_upserts(Path(args.csv), data, args.updated_by, args.dry_run)


def cmd_summary(args: argparse.Namespace) -> int:
    header, rows = read_rows(Path(args.csv))
    errors = validate_all(header, rows)
    if errors:
        print("ERROR: CSV failed validation; run `validate` first.", file=sys.stderr)
        return 1
    if args.venture:
        rows = [r for r in rows if r["venture"] == args.venture]

    by_venture = Counter(r["venture"] for r in rows)
    by_stage = Counter(r["stage"] for r in rows)
    by_demo = Counter(r["demo_status"] for r in rows)

    est_setup = sum(int(r["est_setup_fee_cents"]) for r in rows)
    est_mrr = sum(int(r["est_mrr_cents"]) for r in rows)
    closed_setup = sum(int(r["closed_setup_fee_cents"]) for r in rows)
    closed_mrr = sum(int(r["closed_mrr_cents"]) for r in rows)

    print(f"Total leads: {len(rows)}")
    print(f"By venture: {dict(by_venture) if by_venture else '{}'}")
    print(f"By stage: {dict(by_stage) if by_stage else '{}'}")
    print(f"By demo_status: {dict(by_demo) if by_demo else '{}'}")
    print(f"Estimated pipeline: {fmt_cents(est_setup)} setup + {fmt_cents(est_mrr)}/mo MRR")
    print(f"Closed won: {fmt_cents(closed_setup)} setup + {fmt_cents(closed_mrr)}/mo MRR")
    return 0


def cmd_export_json(args: argparse.Namespace) -> int:
    header, rows = read_rows(Path(args.csv))
    errors = validate_all(header, rows)
    if errors:
        print("ERROR: CSV failed validation", file=sys.stderr)
        return 1
    print(json.dumps(rows, indent=2))
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Canonical Lead & Pipeline CLI")
    parser.add_argument("--csv", default=str(DEFAULT_CSV), help="Path to leads.csv")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_val = sub.add_parser("validate", help="Validate leads.csv against schema contract")
    p_val.set_defaults(func=cmd_validate)

    p_up = sub.add_parser("upsert", help="Atomically upsert one lead from JSON")
    p_up.add_argument("--updated-by", required=True)
    p_up.add_argument("--json", required=True)
    p_up.add_argument("--dry-run", action="store_true")
    p_up.set_defaults(func=cmd_upsert)

    p_bulk = sub.add_parser("bulk-upsert", help="Atomically upsert a JSON array of leads")
    p_bulk.add_argument("--updated-by", required=True)
    p_bulk.add_argument("--file", required=True)
    p_bulk.add_argument("--dry-run", action="store_true")
    p_bulk.set_defaults(func=cmd_bulk_upsert)

    p_sum = sub.add_parser("summary", help="Print pipeline counts and exact dollar totals")
    p_sum.add_argument("--venture", default="")
    p_sum.set_defaults(func=cmd_summary)

    p_exp = sub.add_parser("export-json", help="Print validated leads as JSON")
    p_exp.set_defaults(func=cmd_export_json)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
