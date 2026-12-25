#!/usr/bin/env python3
"""Deterministic pre-launch linter for Happel Digital outreach queues."""
import pathlib
import re
import sys

QUEUE_PATH = pathlib.Path("/workspace/operations/pipeline/monday_dec28_launch_queue.md")

def main() -> int:
    text = QUEUE_PATH.read_text(encoding="utf-8")
    errors = []

    # Extract Day 1 section
    m = re.search(r"## 2\. Day 1.*?(?=## 3\. Day 2)", text, re.S)
    if not m:
        print("FAIL: Could not locate Day 1 section")
        return 1
    day1 = m.group(0)

    # Extract fenced DM blocks (exclude the 20-second phone script block)
    dm_blocks = re.findall(r"### \d+:\d+ AM — `([^`]+)`.*?```\n(.*?)\n```", day1, re.S)
    if len(dm_blocks) != 7:
        errors.append(f"Expected 7 Day 1 DM blocks, found {len(dm_blocks)}")

    for lead_id, body in dm_blocks:
        if "quick demo" in body.lower():
            errors.append(f"{lead_id}: contains banned 'quick demo' jargon")
        if "next week" in body.lower():
            errors.append(f"{lead_id}: contains 'next week' deferral leak")
        if "`" in body:
            errors.append(f"{lead_id}: contains raw Markdown backticks in DM copy")
        if re.search(r"\bBest,\s*\n", body):
            errors.append(f"{lead_id}: contains stiff email signature in FB DM")
        if not re.search(r"https://[^\s]+", body):
            errors.append(f"{lead_id}: missing live sample site URL")
        if "[INSERT_" in body or "[SAMPLE_SITE_URL]" in body:
            errors.append(f"{lead_id}: contains unreplaced placeholder")

    # Global stale pricing check
    for stale in ("1,400", "1,800", "2,400", "3,800"):
        if stale in text:
            errors.append(f"Global: contains stale pricing string '{stale}'")

    # Confirm same-day escalation block exists
    if "Same-Day Phone / Walk-In Escalation" not in day1:
        errors.append("Day 1: missing 2:00 PM Same-Day Phone / Walk-In Escalation block")

    if errors:
        print(f"FAIL ({len(errors)} error(s)):")
        for e in errors:
            print(f"  - {e}")
        return 1

    print(f"PASS: 7/7 Day 1 FB DMs clean (0 backticks, 0 'next week' deferrals, 0 email sigs, 0 stale prices, same-day escalation present)")
    return 0

if __name__ == "__main__":
    sys.exit(main())
