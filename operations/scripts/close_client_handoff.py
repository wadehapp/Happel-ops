#!/usr/bin/env python3
"""Canonical atomic close-to-Stage-2 handoff CLI.

One command replaces the manual multi-step close (pipeline.py upsert, agreement
check, clients/<slug>/stage2_intake.json, handoff event, finance sync):

  1. Normalize --client-id to a lowercase kebab-case slug (STRESS-TEST-01 -> stress-test-01).
  2. Verify the signed agreement when present (or when --agreement-path is given).
  3. Mark the lead closed-won in leads.csv through pipeline.py upsert (shared flock on .leads.lock).
  4. Write clients/<slug>/stage2_intake.json atomically.
  5. Run stage2_preflight.py --slug <slug> when --site-url is given (slug compatibility is always checked).
  6. Append one idempotent event (client_id + payment_intent_id) to the single canonical
     handoff_queue.jsonl under an exclusive flock.
  7. Build the cumulative v2.1 finance payload from the queue and push it with
     sync_finance_dashboard.py --push-command-center, or print it without POST under
     --dry-run / --no-push.

--dry-run never writes the leads CSV, clients dir, queue, or Command Center.
Exit codes: 0 ok, 1 failure, 2 usage error.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(SCRIPTS_DIR))
from _file_lock import LockTimeout, atomic_write_text, exclusive_lock, read_jsonl  # noqa: E402

OPS_DIR = Path("/workspace/operations")
PIPELINE_PY = SCRIPTS_DIR / "pipeline.py"
PREFLIGHT_PY = SCRIPTS_DIR / "stage2_preflight.py"
SYNC_PY = SCRIPTS_DIR / "sync_finance_dashboard.py"
DEFAULT_LEADS = OPS_DIR / "pipeline" / "leads.csv"
DEFAULT_QUEUE = OPS_DIR / "pipeline" / "handoff_queue.jsonl"
DEFAULT_CLIENTS = OPS_DIR / "clients"

Q2 = Decimal("0.01")
TIER_SETUP_USD = {"starter": Decimal("1500.00"), "growth": Decimal("2000.00"), "flagship": Decimal("2500.00")}
CARE_PLAN_MRR_CENTS = 9000
PREFLIGHT_SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,63}$")
KEBAB_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
HANDOFF_TARGETS = ["sales", "builder", "marketing_bot", "accountant", "systems_manager"]


class HandoffError(RuntimeError):
    pass


def q2(v: Decimal) -> str:
    return str(v.quantize(Q2, rounding=ROUND_HALF_UP))


def utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def normalize_slug(raw: str) -> str:
    s = (raw or "").strip().lower()
    s = re.sub(r"[\s_]+", "-", s)
    s = re.sub(r"-{2,}", "-", s).strip("-")
    if not s or not KEBAB_RE.match(s) or not PREFLIGHT_SLUG_RE.match(s):
        raise HandoffError(f"client_id {raw!r} does not normalize to a lowercase kebab-case slug (got {s!r})")
    return s


def stripe_fee(deposit: Decimal, method: str) -> Decimal:
    if method == "card":
        return (deposit * Decimal("0.029") + Decimal("0.30")).quantize(Q2, rounding=ROUND_HALF_UP)
    if method == "us_bank_account":
        return min((deposit * Decimal("0.008")).quantize(Q2, rounding=ROUND_HALF_UP), Decimal("5.00"))
    raise HandoffError(f"unsupported payment method {method!r}")


def usd_to_cents(v: Decimal) -> int:
    return int((v * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def check_agreement(slug: str, clients_dir: Path, agreement_path: str | None) -> dict:
    if agreement_path:
        p = Path(agreement_path)
        if not p.is_file() or p.stat().st_size == 0:
            raise HandoffError(f"--agreement-path {p} is missing or empty")
        return {"agreement_verified": True, "agreement_path": str(p), "agreement_bytes": p.stat().st_size}
    p = clients_dir / slug / "agreement-signed.pdf"
    if p.is_file():
        if p.stat().st_size == 0:
            raise HandoffError(f"signed agreement {p} is empty")
        return {"agreement_verified": True, "agreement_path": str(p), "agreement_bytes": p.stat().st_size}
    return {"agreement_verified": False, "agreement_path": None, "agreement_note": "no signed agreement on file yet"}


def lead_exists(leads_csv: Path, slug: str) -> bool:
    if not leads_csv.is_file():
        raise HandoffError(f"leads CSV not found: {leads_csv}")
    with leads_csv.open(newline="", encoding="utf-8-sig") as f:
        return any((r.get("lead_id") or "").strip() == slug for r in csv.DictReader(f))


def update_lead(leads_csv: Path, slug: str, business_name: str, tier: str, now: str, dry_run: bool) -> str:
    setup_cents = usd_to_cents(TIER_SETUP_USD[tier])
    rec: dict = {
        "lead_id": slug,
        "stage": "won",
        "closed_setup_fee_cents": str(setup_cents),
        "closed_mrr_cents": str(CARE_PLAN_MRR_CENTS),
        "financial_status": "collected",
        "last_contacted_at": now,
        "next_action": "Stage 2 onboarding",
        "next_action_owner": "builder",
    }
    if not lead_exists(leads_csv, slug):
        rec.update({
            "venture": "cash_engine",
            "business_name": business_name,
            "est_setup_fee_cents": str(setup_cents),
            "est_mrr_cents": str(CARE_PLAN_MRR_CENTS),
        })
    cmd = [sys.executable, str(PIPELINE_PY), "--csv", str(leads_csv), "upsert",
           "--updated-by", "systems", "--json", json.dumps(rec)]
    if dry_run:
        cmd.append("--dry-run")
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    out = (proc.stdout + proc.stderr).strip()
    if proc.returncode != 0:
        raise HandoffError(f"pipeline.py upsert failed (exit {proc.returncode}): {out}")
    return out


def run_preflight(slug: str, site_url: str, clients_dir: Path, allow_localhost: bool) -> dict:
    cmd = [sys.executable, str(PREFLIGHT_PY), "--slug", slug, "--url", site_url, "--out-dir", str(clients_dir)]
    if allow_localhost:
        cmd.append("--allow-localhost-test")
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
    try:
        report = json.loads(proc.stdout) if proc.stdout.strip().startswith("{") else {"raw": proc.stdout.strip()}
    except json.JSONDecodeError:
        report = {"raw": proc.stdout.strip()}
    report["exit_code"] = proc.returncode
    if proc.returncode == 2:
        raise HandoffError(f"stage2_preflight.py rejected slug/usage: {(proc.stderr or proc.stdout).strip()}")
    return report


def build_finance_payload(events: list[dict], dry_run: bool) -> dict:
    txs = []
    pending = Decimal("0.00")
    for ev in events:
        if ev.get("event_type") != "client_closed_won":
            continue
        gross = Decimal(ev["deposit_usd"])
        fee = Decimal(ev["stripe_fee_usd"])
        pending += gross - fee
        txs.append({
            "payment_intent_id": ev["payment_intent_id"],
            "balance_transaction_id": ev["balance_transaction_id"],
            "invoice_id": ev.get("invoice_id", ""),
            "client_id": ev["client_id"],
            "created_utc": ev["closed_at_utc"],
            "venture": "happel_digital",
            "tier": ev["tier"],
            "revenue_type": "deposit_unearned",
            "payment_stage": "deposit_50pct",
            "gross_usd": q2(gross),
            "fee_usd": q2(fee),
            "net_usd": q2(gross - fee),
            "payment_method": ev["payment_method"],
            "status": "succeeded",
            "is_test": bool(ev.get("dry_run", False)),
            "dry_run": bool(ev.get("dry_run", False)),
        })
    return {
        "dry_run": dry_run,
        "account_id": "acct_1UqcYrCB0SVsvppd",
        "charges_enabled": True,
        "payouts_enabled": True,
        "external_accounts_count": 1,
        "payout_bank_last4": "1566",
        "balance": {"available_usd": "0.00", "pending_usd": q2(pending)},
        # Care Plan MRR stays 0.00 at deposit; it activates only on launch-day subscription.
        "metrics": {"active_care_plan_mrr_usd": "0.00", "active_care_plan_clients": 0,
                    "open_disputes_count": 0, "open_disputes_usd": "0.00"},
        "recent_transactions": txs,
    }


def sync_finance(payload: dict, push: bool, dry_run_tag: str | None) -> dict:
    with tempfile.TemporaryDirectory(prefix="close-handoff-sync-") as td:
        p = Path(td) / "handoff_finance_payload.json"
        p.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
        cmd = [sys.executable, str(SYNC_PY), "--payload", str(p)]
        if push:
            cmd.append("--push-command-center")
            if dry_run_tag:
                cmd += ["--dry-run-tag", dry_run_tag]
        else:
            cmd += ["--dry-run", "--emit-cc-payload"]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
    if proc.returncode != 0:
        raise HandoffError(f"sync_finance_dashboard.py failed (exit {proc.returncode}): {(proc.stderr or proc.stdout).strip()}")
    if push:
        return {"pushed": True, "output": proc.stdout.strip()}
    cc = json.loads(proc.stdout)
    m = cc["stripe_live"]["metrics"]
    return {
        "pushed": False,
        "duplicates_skipped": None,
        "sync_stderr": proc.stderr.strip(),
        "transactions": len(cc["stripe_live"]["recent_transactions"]),
        "settled_deposits_usd": m["settled_deposits_usd"],
        "stripe_fees_mtd_usd": m["stripe_fees_mtd_usd"],
        "active_care_plan_mrr_usd": m["active_care_plan_mrr_usd"],
        "total_stripe_usd": cc["stripe_live"]["balance"]["total_stripe_usd"],
        "by_venture": sorted(cc["by_venture"].keys()),
        "command_center_payload": cc,
    }


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Canonical atomic close-to-Stage-2 handoff")
    ap.add_argument("--client-id", required=True, help="Client id or lead id, any case (normalized to lowercase kebab-case)")
    ap.add_argument("--business-name", required=True)
    ap.add_argument("--tier", required=True, choices=sorted(TIER_SETUP_USD))
    ap.add_argument("--deposit-usd", required=True, help="Settled 50%% deposit amount, e.g. 750.00")
    ap.add_argument("--payment-method", required=True, choices=["card", "us_bank_account"])
    ap.add_argument("--payment-intent-id", required=True)
    ap.add_argument("--balance-transaction-id", default="", help="Stripe balance_transaction id (deterministic surrogate if omitted)")
    ap.add_argument("--invoice-id", default="")
    ap.add_argument("--agreement-path", default=None)
    ap.add_argument("--site-url", default=None, help="If given, run stage2_preflight.py --slug <slug> --url <site-url>")
    ap.add_argument("--allow-localhost-test", action="store_true", help="Pass through to stage2_preflight.py (sandbox only)")
    ap.add_argument("--leads-csv", default=str(DEFAULT_LEADS))
    ap.add_argument("--queue-file", default=str(DEFAULT_QUEUE))
    ap.add_argument("--clients-dir", default=str(DEFAULT_CLIENTS))
    ap.add_argument("--dry-run-tag", default=None)
    ap.add_argument("--dry-run", action="store_true", help="Validate and print planned writes + v2.1 payload; write nothing, no POST")
    ap.add_argument("--no-push", action="store_true", help="Do all local writes but print the v2.1 payload instead of POSTing")
    args = ap.parse_args(argv)

    try:
        slug = normalize_slug(args.client_id)
        leads_csv = Path(args.leads_csv)
        queue_file = Path(args.queue_file)
        clients_dir = Path(args.clients_dir)
        dry = bool(args.dry_run)

        deposit = Decimal(str(args.deposit_usd)).quantize(Q2, rounding=ROUND_HALF_UP)
        expected = (TIER_SETUP_USD[args.tier] / 2).quantize(Q2, rounding=ROUND_HALF_UP)
        if deposit != expected:
            raise HandoffError(f"deposit {q2(deposit)} != 50% of {args.tier} setup ({q2(expected)})")
        fee = stripe_fee(deposit, args.payment_method)
        pi = args.payment_intent_id.strip()
        if not pi:
            raise HandoffError("--payment-intent-id must be non-blank")
        is_test = slug.startswith(("stress-test", "test-", "dryrun", "dry-run")) or pi.startswith(("pi_stress", "pi_test", "pi_dry"))
        bt = args.balance_transaction_id.strip()
        if not bt:
            import hashlib
            bt = ("txn_dryrun_" if is_test else "txn_derived_") + hashlib.sha256(pi.encode()).hexdigest()[:24]

        now = utc_now()
        agreement = check_agreement(slug, clients_dir, args.agreement_path)

        result: dict = {
            "client_id_input": args.client_id,
            "client_id": slug,
            "dry_run": dry,
            "deposit_usd": q2(deposit),
            "stripe_fee_usd": q2(fee),
            "net_usd": q2(deposit - fee),
            "agreement": agreement,
        }

        # 3. leads.csv closed-won (pipeline.py holds the shared .leads.lock flock)
        result["leads_update"] = update_lead(leads_csv, slug, args.business_name, args.tier, now, dry)

        # 4. stage2 intake
        intake = {
            "client_id": slug,
            "lead_id": slug,
            "source_client_id": args.client_id,
            "business_name": args.business_name,
            "tier": args.tier,
            "setup_fee_usd": q2(TIER_SETUP_USD[args.tier]),
            "deposit_50pct_usd": q2(deposit),
            "stripe_fee_usd": q2(fee),
            "net_deposit_usd": q2(deposit - fee),
            "payment_method": args.payment_method,
            "payment_intent_id": pi,
            "balance_transaction_id": bt,
            "revenue_type": "deposit_unearned",
            "payment_stage": "deposit_50pct",
            "care_plan_mrr_usd": "90.00",
            "care_plan_status": "pending_launch_activation",
            "agreement": agreement,
            "dry_run": is_test,
            "created_at_utc": now,
            "handoff_targets": HANDOFF_TARGETS,
        }
        intake_path = clients_dir / slug / "stage2_intake.json"
        if dry:
            result["stage2_intake"] = {"would_write": str(intake_path)}
        else:
            if intake_path.exists():
                try:
                    prev = json.loads(intake_path.read_text(encoding="utf-8"))
                    intake["created_at_utc"] = prev.get("created_at_utc", now)
                except (OSError, json.JSONDecodeError):
                    pass
            atomic_write_text(intake_path, json.dumps(intake, indent=2) + "\n")
            result["stage2_intake"] = {"written": str(intake_path)}

        # 5. stage2 preflight (slug already lowercase; preflight rejects uppercase)
        if args.site_url:
            if dry:
                result["stage2_preflight"] = {"skipped": "dry-run does not write preflight report", "slug": slug}
            else:
                result["stage2_preflight"] = run_preflight(slug, args.site_url, clients_dir, args.allow_localhost_test)
        else:
            result["stage2_preflight"] = {"skipped": "no --site-url given", "slug_valid_for_preflight": True}

        # 6. canonical queue append, idempotent by client_id + payment_intent_id
        event = {
            "event_type": "client_closed_won",
            "schema": "handoff_queue.v1",
            "client_id": slug,
            "source_client_id": args.client_id,
            "lead_id": slug,
            "business_name": args.business_name,
            "tier": args.tier,
            "setup_fee_usd": q2(TIER_SETUP_USD[args.tier]),
            "deposit_usd": q2(deposit),
            "stripe_fee_usd": q2(fee),
            "net_usd": q2(deposit - fee),
            "payment_method": args.payment_method,
            "payment_intent_id": pi,
            "balance_transaction_id": bt,
            "invoice_id": args.invoice_id,
            "revenue_type": "deposit_unearned",
            "payment_stage": "deposit_50pct",
            "care_plan_mrr_usd": "90.00",
            "care_plan_status": "pending_launch_activation",
            "agreement_verified": agreement["agreement_verified"],
            "stage2_intake_path": str(intake_path),
            "dry_run": is_test,
            "closed_at_utc": now,
            "handoff_targets": HANDOFF_TARGETS,
        }
        if dry:
            existing = read_jsonl(queue_file)
            dup = any(e.get("client_id") == slug and e.get("payment_intent_id") == pi for e in existing)
            events = existing if dup else existing + [event]
            result["queue"] = {"would_append": not dup, "duplicate_skipped": dup, "queue_file": str(queue_file),
                               "events_after": len(events)}
        else:
            with exclusive_lock(queue_file, timeout=60.0):
                events = read_jsonl(queue_file)
                dup = any(e.get("client_id") == slug and e.get("payment_intent_id") == pi for e in events)
                if not dup:
                    events.append(event)
                    atomic_write_text(queue_file, "".join(json.dumps(e, sort_keys=True) + "\n" for e in events))
            result["queue"] = {"appended": not dup, "duplicate_skipped": dup, "queue_file": str(queue_file),
                               "events_after": len(events)}

        # 7. finance sync (cumulative from canonical queue)
        payload = build_finance_payload(events, dry_run=is_test)
        push = not dry and not args.no_push
        if push and is_test:
            push = False
            result["push_guard"] = "test/dry-run client: live Command Center POST refused, payload printed instead"
        if push and leads_csv.resolve() != DEFAULT_LEADS.resolve():
            push = False
            result["push_guard"] = "non-canonical --leads-csv (isolated test): live Command Center POST refused"
        result["finance_sync"] = sync_finance(payload, push, args.dry_run_tag)
        result["status"] = "DRY-RUN OK" if dry else "OK"
        print(json.dumps(result, indent=2))
        return 0
    except (HandoffError, LockTimeout, ValueError, OSError, ArithmeticError) as exc:
        print(json.dumps({"status": "ERROR", "error": str(exc)}), file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
