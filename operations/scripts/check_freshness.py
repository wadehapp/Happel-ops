#!/usr/bin/env python3
"""Hardened freshness & heartbeat gate for ARTEX Data scheduled jobs and digest inputs."""
from __future__ import annotations

import argparse
import csv
import json
import math
import subprocess
import sys
import time
from pathlib import Path

DEFAULT_OPS_DIR = Path("/workspace/operations")
DEFAULT_HEARTBEATS = ("backup_workspace", "check_demos_health")


def _strict_json_loads(raw: str) -> dict:
    def reject_const(val: str):
        raise ValueError(f"non-standard JSON constant not allowed: {val}")
    obj = json.loads(raw, parse_constant=reject_const)
    if not isinstance(obj, dict):
        raise ValueError("heartbeat JSON must be an object")
    return obj


def check_heartbeat(
    name: str, hb_dir: Path, now: float, max_age_sec: float, require_pushed: bool
) -> tuple[bool, str]:
    path = hb_dir / f"{name}.json"
    if not path.exists():
        return False, f"MISSING heartbeat: {path}"
    try:
        data = _strict_json_loads(path.read_text(encoding="utf-8"))
        ts = float(data["epoch_utc"])
        if not math.isfinite(ts) or ts <= 0:
            raise ValueError(f"non-finite or non-positive epoch_utc: {ts}")
    except Exception as exc:
        return False, f"CORRUPT heartbeat {path}: {exc}"

    if name == "backup_workspace" and require_pushed and int(data.get("pushed", 0)) != 1:
        return False, f"UNPUSHED backup heartbeat: pushed={data.get('pushed')!r} (offsite GitHub push required)"
    if name == "check_demos_health" and int(data.get("failed", 1)) != 0:
        return False, f"FAILED demo health heartbeat: failed={data.get('failed')!r}"

    age_h = (now - ts) / 3600.0
    if age_h < -0.1:
        return False, f"FUTURE heartbeat {name}: epoch={ts}"
    if (now - ts) > max_age_sec:
        return False, f"STALE heartbeat {name}: {age_h:.2f}h old > {max_age_sec/3600:.1f}h"
    return True, f"FRESH heartbeat {name}: {age_h:.2f}h old (utc={data.get('iso_utc', '?')})"


def check_artifact(path: Path, now: float, max_age_sec: float) -> tuple[bool, str]:
    if not path.exists():
        return False, f"MISSING artifact: {path}"
    size = path.stat().st_size
    if size <= 0:
        return False, f"EMPTY artifact {path.name}: 0 bytes"
    try:
        if path.suffix == ".json":
            _strict_json_loads(path.read_text(encoding="utf-8"))
        elif path.suffix == ".csv":
            with path.open(encoding="utf-8", newline="") as f:
                rows = list(csv.reader(f))
            if len(rows) < 2 or not rows[0]:
                return False, f"TRUNCATED CSV artifact {path.name}: {len(rows)} line(s)"
    except Exception as exc:
        return False, f"CORRUPT artifact {path.name}: {exc}"

    age_sec = now - path.stat().st_mtime
    age_h = age_sec / 3600.0
    if age_sec > max_age_sec:
        return False, f"STALE artifact {path.name}: {age_h:.2f}h old > {max_age_sec/3600:.1f}h"
    return True, f"FRESH artifact {path.name}: {age_h:.2f}h old ({size} bytes)"



def check_watcher_status(ops_dir: Path) -> tuple[bool, str]:
    script = ops_dir / "scripts" / "watch_command_center_sync.sh"
    if not script.exists():
        return False, f"MISSING watcher script: {script}"
    try:
        res = subprocess.run(
            ["bash", str(script), "status"],
            capture_output=True,
            text=True,
            timeout=30,
        )
    except Exception as exc:
        return False, f"ERROR running watch_command_center_sync.sh status: {exc}"
    out = (res.stdout or "").strip()
    if res.returncode != 0:
        detail = out.splitlines()[-1] if out else (res.stderr or "").strip()
        return False, f"UNHEALTHY Command Center watcher (exit {res.returncode}): {detail}"
    age = "?"
    try:
        jstart = out.find("{")
        if jstart >= 0:
            parsed = json.loads(out[jstart:])
            age = f"cc_age={parsed.get('command_center_age_min')}m, hb_age={parsed.get('sync_heartbeat_age_min')}m, pid={parsed.get('daemon_pid')}"
    except Exception:
        pass
    return True, f"HEALTHY Command Center watcher ({age})"


def main() -> int:
    p = argparse.ArgumentParser(description="Verify ARTEX Data heartbeats and digest artifact freshness.")
    p.add_argument("--max-age-hours", type=float, default=26.0)
    p.add_argument("--ops-dir", default=str(DEFAULT_OPS_DIR))
    p.add_argument("--heartbeat-dir", default=None)
    p.add_argument("--allow-unpushed", action="store_true")
    p.add_argument("--skip-watcher", action="store_true")
    p.add_argument("--dry-run", action="store_true")
    args = p.parse_args()

    ops_dir = Path(args.ops_dir)
    hb_dir = Path(args.heartbeat_dir) if args.heartbeat_dir else (ops_dir / ".heartbeats")
    artifacts = (
        ops_dir / "demo_health_report.md",
        ops_dir / "finance" / "dashboard_summary.json",
        ops_dir / "pipeline" / "leads.csv",
    )

    if args.dry_run:
        print(f"DRY-RUN: would check {len(DEFAULT_HEARTBEATS)} heartbeats in {hb_dir} and {len(artifacts)} artifacts")
        return 0

    now = time.time()
    max_age_sec = args.max_age_hours * 3600.0
    failures: list[str] = []

    for name in DEFAULT_HEARTBEATS:
        ok, msg = check_heartbeat(name, hb_dir, now, max_age_sec, require_pushed=not args.allow_unpushed)
        print(("PASS " if ok else "FAIL ") + msg)
        if not ok:
            failures.append(msg)

    for art in artifacts:
        ok, msg = check_artifact(art, now, max_age_sec)
        print(("PASS " if ok else "FAIL ") + msg)
        if not ok:
            failures.append(msg)

    total_checks = len(DEFAULT_HEARTBEATS) + len(artifacts)
    if not args.skip_watcher:
        total_checks += 1
        ok, msg = check_watcher_status(ops_dir)
        print(("PASS " if ok else "FAIL ") + msg)
        if not ok:
            failures.append(msg)

    if failures:
        print(f"FRESHNESS CHECK FAILED: {len(failures)} item(s)", file=sys.stderr)
        return 1
    print(f"FRESHNESS OK: all {total_checks} checks passed (heartbeats/artifacts within {args.max_age_hours}h + watcher live)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
