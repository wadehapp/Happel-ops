#!/usr/bin/env python3
"""Deterministic freshness & heartbeat gate for ARTEX Data scheduled jobs and digest inputs.

Exits 0 only when all required heartbeats and digest artifacts exist and are within
--max-age-hours (default 26h). Exits 1 on any missing, malformed, or stale item so
morning/weekly digests never silently report stale "9/9 PASS" or "$0.00" numbers.
"""
from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path

HEARTBEAT_DIR = Path("/workspace/operations/.heartbeats")
DEFAULT_HEARTBEATS = ("backup_workspace", "check_demos_health")
DEFAULT_ARTIFACTS = (
    Path("/workspace/operations/demo_health_report.md"),
    Path("/workspace/operations/finance/dashboard_summary.json"),
    Path("/workspace/operations/pipeline/leads.csv"),
)


def check_heartbeat(name: str, hb_dir: Path, now: float, max_age_sec: float) -> tuple[bool, str]:
    path = hb_dir / f"{name}.json"
    if not path.exists():
        return False, f"MISSING heartbeat: {path}"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        ts = float(data["epoch_utc"])
    except Exception as exc:
        return False, f"CORRUPT heartbeat {path}: {exc}"
    age_h = (now - ts) / 3600.0
    if age_h < -0.1:
        return False, f"FUTURE heartbeat {name}: epoch={ts}"
    if (now - ts) > max_age_sec:
        return False, f"STALE heartbeat {name}: {age_h:.2f}h old > {max_age_sec/3600:.1f}h"
    return True, f"FRESH heartbeat {name}: {age_h:.2f}h old (utc={data.get('iso_utc', '?')})"


def check_artifact(path: Path, now: float, max_age_sec: float) -> tuple[bool, str]:
    if not path.exists():
        return False, f"MISSING artifact: {path}"
    age_sec = now - path.stat().st_mtime
    age_h = age_sec / 3600.0
    if age_sec > max_age_sec:
        return False, f"STALE artifact {path.name}: {age_h:.2f}h old > {max_age_sec/3600:.1f}h"
    return True, f"FRESH artifact {path.name}: {age_h:.2f}h old"


def main() -> int:
    p = argparse.ArgumentParser(description="Verify ARTEX Data heartbeats and digest artifact freshness.")
    p.add_argument("--max-age-hours", type=float, default=26.0, help="Max allowed age in hours (default 26).")
    p.add_argument("--heartbeat-dir", default=str(HEARTBEAT_DIR), help="Directory containing *.json heartbeats.")
    p.add_argument("--dry-run", action="store_true", help="List checks without failing on age.")
    args = p.parse_args()

    hb_dir = Path(args.heartbeat_dir)
    if args.dry_run:
        print(f"DRY-RUN: would check {len(DEFAULT_HEARTBEATS)} heartbeats in {hb_dir} and {len(DEFAULT_ARTIFACTS)} artifacts (max_age={args.max_age_hours}h)")
        return 0

    now = time.time()
    max_age_sec = args.max_age_hours * 3600.0
    failures: list[str] = []

    for name in DEFAULT_HEARTBEATS:
        ok, msg = check_heartbeat(name, hb_dir, now, max_age_sec)
        print(("PASS " if ok else "FAIL ") + msg)
        if not ok:
            failures.append(msg)

    for art in DEFAULT_ARTIFACTS:
        ok, msg = check_artifact(art, now, max_age_sec)
        print(("PASS " if ok else "FAIL ") + msg)
        if not ok:
            failures.append(msg)

    if failures:
        print(f"FRESHNESS CHECK FAILED: {len(failures)} stale/missing item(s)", file=sys.stderr)
        return 1
    print(f"FRESHNESS OK: all {len(DEFAULT_HEARTBEATS) + len(DEFAULT_ARTIFACTS)} checks within {args.max_age_hours}h")
    return 0


if __name__ == "__main__":
    sys.exit(main())
