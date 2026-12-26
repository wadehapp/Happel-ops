#!/usr/bin/env python3
"""Hardened deterministic pre-launch linter for Happel Digital outreach queues."""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import pathlib
import re
import sys

QUEUE_PATH = pathlib.Path("/workspace/operations/pipeline/monday_dec28_launch_queue.md")
QA_REPORT_PATH = pathlib.Path("/workspace/operations/qa-screenshots/demo_qa_audit_report.md")
LEADS_CSV_PATH = pathlib.Path("/workspace/operations/pipeline/leads.csv")

BLOCKED_STAGES = {
    "disqualified",
    "opted_out",
    "lost",
    "won",
    "outreach_sent",
    "replied",
    "call_booked",
    "proposal_sent",
}
OPT_OUT_RE = re.compile(r"\b(opt[- ]?out|do not contact|dnc|unsubscribe|stop messaging)\b", re.I)


def load_qa_report(path: pathlib.Path) -> dict[str, tuple[str, str]]:
    """Return {lead_id: (verdict, demo_url)} from demo_qa_audit_report.md."""
    out: dict[str, tuple[str, str]] = {}
    if not path.exists():
        return out
    for line in path.read_text(encoding="utf-8").splitlines():
        m = re.match(
            r"\|\s*`([^`]+)`\s*\|\s*(https://\S+)\s*\|.*?\|\s*\*\*(PASS|FAIL)\*\*\s*\|",
            line,
        )
        if m:
            out[m.group(1)] = (m.group(3), m.group(2).rstrip("/"))
    return out


def load_leads_csv(path: pathlib.Path) -> dict[str, dict[str, str]]:
    if not path.exists():
        return {}
    with path.open("r", encoding="utf-8-sig", newline="") as f:
        return {r["lead_id"].strip(): r for r in csv.DictReader(f) if r.get("lead_id")}


def parse_utc(ts: str) -> dt.datetime | None:
    ts = (ts or "").strip()
    if not ts:
        return None
    try:
        return dt.datetime.strptime(ts, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=dt.timezone.utc)
    except ValueError:
        return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Hardened Happel Digital outreach queue linter")
    parser.add_argument("--queue", default=str(QUEUE_PATH))
    parser.add_argument("--qa-report", default=str(QA_REPORT_PATH))
    parser.add_argument("--csv", default=str(LEADS_CSV_PATH))
    parser.add_argument("--max-day1", type=int, default=8, help="Daily FB warm-up cap")
    parser.add_argument("--min-cadence-hours", type=int, default=72, help="Min hours since last_contacted_at")
    parser.add_argument("--disallow-dallas", action="store_true", help="Fail if any Dallas/TX lead is in Day 1")
    args = parser.parse_args()

    qpath = pathlib.Path(args.queue)
    qa_path = pathlib.Path(args.qa_report)
    csv_path = pathlib.Path(args.csv)

    text = qpath.read_text(encoding="utf-8")
    qa_map = load_qa_report(qa_path)
    leads = load_leads_csv(csv_path)
    errors: list[str] = []

    if not qa_map:
        errors.append(f"Missing or unparseable QA audit report at {qa_path}")
    if not leads:
        errors.append(f"Missing or empty leads.csv at {csv_path}")

    m = re.search(r"## 2\. Day 1.*?(?=## 3\. Day 2)", text, re.S)
    if not m:
        print("FAIL: Could not locate Day 1 section")
        return 1
    day1 = m.group(0)

    dm_blocks = re.findall(r"### \d+:\d+ (?:AM|PM)\s*(?:—|-|:)\s*`([^`]+)`(.*?)```\n(.*?)\n```", day1, re.S)
    if not (1 <= len(dm_blocks) <= args.max_day1):
        errors.append(f"Day 1 DM count {len(dm_blocks)} outside warm-up cap [1..{args.max_day1}]")

    now_utc = dt.datetime.now(dt.timezone.utc)
    seen_leads: set[str] = set()
    seen_urls: set[str] = set()

    for lead_id, meta, body in dm_blocks:
        if lead_id in seen_leads:
            errors.append(f"{lead_id}: duplicate Day 1 DM block")
        seen_leads.add(lead_id)

        # Copy hygiene
        if "quick demo" in body.lower():
            errors.append(f"{lead_id}: contains banned 'quick demo' jargon")
        if "next week" in body.lower():
            errors.append(f"{lead_id}: contains 'next week' deferral leak")
        if "`" in body:
            errors.append(f"{lead_id}: contains raw Markdown backticks in DM copy")
        if "—" in body or "–" in body:
            errors.append(f"{lead_id}: contains banned em/en dash in outbound DM copy")
        if re.search(r"\bBest,\s*\n", body):
            errors.append(f"{lead_id}: contains stiff email signature in FB DM")
        if "[INSERT_" in body or "[SAMPLE_SITE_URL]" in body:
            errors.append(f"{lead_id}: contains unreplaced placeholder")

        # Exact URL match against both QA report and leads.csv (A/B arm aware)
        is_screenshot_first = "ab_arm: screenshot_first" in meta
        urls = [u.rstrip(".,)") for u in re.findall(r"https://[^\s]+", body)]
        if is_screenshot_first:
            if urls:
                errors.append(f"{lead_id}: screenshot_first arm must have ZERO cold URLs in Touch 1 body")
            meta_m = re.search(r"Sample Site[^:]*:[\*\s]*(https://[^\s]+)", meta)
            dm_url = meta_m.group(1).rstrip(".,)/") if meta_m else ""
            if not dm_url:
                errors.append(f"{lead_id}: screenshot_first arm missing Sample Site URL in metadata")
        else:
            if not urls:
                errors.append(f"{lead_id}: missing live sample site URL")
                dm_url = ""
            else:
                dm_url = urls[0].rstrip("/")
        if dm_url:
            if "netlify.app" in dm_url:
                errors.append(f"{lead_id}: blocked legacy Netlify URL in Day 1 ({dm_url})")
            if dm_url in seen_urls:
                errors.append(f"{lead_id}: duplicate sample site URL across Day 1 ({dm_url})")
            seen_urls.add(dm_url)

        qa_entry = qa_map.get(lead_id)
        if not qa_entry or qa_entry[0] != "PASS":
            errors.append(f"{lead_id}: QA verdict is '{qa_entry[0] if qa_entry else None}' (must be PASS)")
        elif dm_url and dm_url != qa_entry[1]:
            errors.append(f"{lead_id}: cross-lead URL mismatch — DM has '{dm_url}' but QA report has '{qa_entry[1]}'")

        row = leads.get(lead_id)
        if not row:
            errors.append(f"{lead_id}: not found in leads.csv")
            continue

        csv_url = (row.get("demo_url") or "").strip().rstrip("/")
        if dm_url and csv_url and dm_url != csv_url:
            errors.append(f"{lead_id}: cross-lead URL mismatch — DM has '{dm_url}' but leads.csv has '{csv_url}'")

        # Opt-out / stage / cadence collision guard
        stage = (row.get("stage") or "").strip()
        if stage in BLOCKED_STAGES:
            errors.append(f"{lead_id}: stage='{stage}' is blocked from Day 1 cold outreach")
        notes = row.get("notes") or ""
        if OPT_OUT_RE.search(notes):
            errors.append(f"{lead_id}: opt-out / DNC marker found in leads.csv notes")
        lc = parse_utc(row.get("last_contacted_at") or "")
        if lc is not None:
            age_h = (now_utc - lc).total_seconds() / 3600.0
            if age_h < args.min_cadence_hours:
                errors.append(
                    f"{lead_id}: cadence collision — last_contacted_at was {age_h:.1f}h ago (< {args.min_cadence_hours}h)"
                )

        # Wrong-city / wrong-market copy consistency
        city = (row.get("city") or "").strip().lower()
        state = (row.get("state") or "").strip().upper()
        body_low = body.lower()
        if state == "TX" or "dallas" in city:
            if args.disallow_dallas:
                errors.append(f"{lead_id}: Dallas/TX lead blocked by --disallow-dallas")
            if "grand rapids" in body_low:
                errors.append(f"{lead_id}: wrong-city leak — 'Grand Rapids' found in Dallas/TX lead DM")
        elif state == "MI" or "grand rapids" in city:
            if "dallas" in body_low or "smu" in body_low:
                errors.append(f"{lead_id}: wrong-city leak — 'Dallas/SMU' found in Grand Rapids/MI lead DM")

    # Also lint Section 4 (Non-FB Track & Touch 2/3) fenced drafts for raw backticks & banned jargon
    m4 = re.search(r"## 4\..*", text, re.S)
    if m4:
        sec4 = m4.group(0)
        for idx, blk in enumerate(re.findall(r"```\n(.*?)\n```", sec4, re.S), start=1):
            if "`" in blk:
                errors.append(f"Section 4 draft #{idx}: contains raw Markdown backticks in outbound copy")
            if "—" in blk or "–" in blk:
                errors.append(f"Section 4 draft #{idx}: contains banned em/en dash in outbound copy")
            if "quick demo" in blk.lower():
                errors.append(f"Section 4 draft #{idx}: contains banned 'quick demo' jargon")

    for stale in ("1,400", "1,800", "2,400", "3,800"):
        if stale in text:
            errors.append(f"Global: contains stale pricing string '{stale}'")

    if "Same-Day Phone / Walk-In Escalation" not in day1:
        errors.append("Day 1: missing 2:00 PM Same-Day Phone / Walk-In Escalation block")

    if errors:
        print(f"FAIL ({len(errors)} error(s)):")
        for e in errors:
            print(f"  - {e}")
        return 1

    print(
        f"PASS: {len(dm_blocks)}/{len(dm_blocks)} Day 1 FB DMs clean, QA-PASS, URL-matched, city-matched, cadence-safe"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
