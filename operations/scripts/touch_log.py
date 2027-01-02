#!/usr/bin/env python3
"""Append-only outreach touch log (/workspace/operations/pipeline/touch_log.jsonl).

Each line is one event. Records are never edited or removed: a later outcome
(reply, bounce, booked call) is a new line for the same lead. Appends are
idempotent on event_id and serialized with flock.

  touch_log.py add --lead-id ID --channel gmail --time 2026-12-28T19:23:44Z \
      --message-version gmail_inline_demo --result sent [--event-id gmail:MSGID] [--dry-run]
  touch_log.py list [--lead-id ID]
"""
from __future__ import annotations

import argparse, csv, hashlib, json, os, sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from _file_lock import exclusive_lock, read_jsonl  # noqa: E402

DEFAULT_LOG = Path("/workspace/operations/pipeline/touch_log.jsonl")
CHANNELS = ("gmail", "facebook", "instagram", "phone", "sms", "walk_in", "other")
RESULTS = ("sent", "bounced", "replied", "no_answer", "call_booked", "agreement_opened", "declined", "won")
FIELDS = ("event_id", "lead_id", "channel", "time_utc", "message_version", "result", "source_ref", "notes", "logged_at_utc")


def norm_time(v: str) -> str:
    d = datetime.fromisoformat(v.replace("Z", "+00:00"))
    if d.tzinfo is None:
        raise ValueError("--time needs a timezone (Z or offset)")
    return d.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def known_leads(log: Path) -> set[str] | None:
    """Lead ids from pipeline/leads.csv plus any market lists such as leads_dallas_*.csv."""
    files = sorted(log.parent.glob("leads*.csv"))
    if not files:
        return None
    ids: set[str] = set()
    for f in files:
        with f.open(encoding="utf-8", newline="") as fh:
            ids |= {(r.get("lead_id") or "").strip() for r in csv.DictReader(fh)} - {""}
    return ids


def append(log: Path, rec: dict, dry_run: bool = False) -> bool:
    leads = known_leads(log)
    if leads is not None and rec["lead_id"] not in leads:
        raise ValueError(f"unknown lead_id {rec['lead_id']}")
    if not rec.get("event_id"):
        basis = "|".join(rec[k] for k in ("lead_id", "channel", "time_utc", "result"))
        rec["event_id"] = "ev:" + hashlib.sha256(basis.encode()).hexdigest()[:16]
    rec["logged_at_utc"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    out = {k: rec.get(k, "") for k in FIELDS}
    if dry_run:
        return not any(r.get("event_id") == out["event_id"] for r in read_jsonl(log))
    with exclusive_lock(log):
        if any(r.get("event_id") == out["event_id"] for r in read_jsonl(log)):
            return False
        fd = os.open(log, os.O_WRONLY | os.O_APPEND | os.O_CREAT, 0o644)
        try:
            os.write(fd, (json.dumps(out, ensure_ascii=False) + "\n").encode("utf-8"))
            os.fsync(fd)
        finally:
            os.close(fd)
    return True


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--log", default=str(DEFAULT_LOG))
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("add")
    a.add_argument("--lead-id", required=True)
    a.add_argument("--channel", required=True, choices=CHANNELS)
    a.add_argument("--time", required=True)
    a.add_argument("--message-version", required=True)
    a.add_argument("--result", required=True, choices=RESULTS)
    a.add_argument("--event-id", default="")
    a.add_argument("--source-ref", default="")
    a.add_argument("--notes", default="")
    a.add_argument("--dry-run", action="store_true")
    ls = sub.add_parser("list")
    ls.add_argument("--lead-id")
    args = ap.parse_args()
    log = Path(args.log)
    if args.cmd == "list":
        for r in read_jsonl(log):
            if not args.lead_id or r["lead_id"] == args.lead_id:
                print(json.dumps(r, ensure_ascii=False))
        return 0
    try:
        rec = dict(event_id=args.event_id, lead_id=args.lead_id, channel=args.channel,
                   time_utc=norm_time(args.time), message_version=args.message_version,
                   result=args.result, source_ref=args.source_ref, notes=args.notes)
        added = append(log, rec, args.dry_run)
    except ValueError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2
    print(("would_add" if args.dry_run else "added") if added else "duplicate_skipped", rec["event_id"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
