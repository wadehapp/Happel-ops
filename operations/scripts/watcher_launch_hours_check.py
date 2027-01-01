#!/usr/bin/env python3
"""Launch-hours health check for the Command Center watcher (local process, no bot routine).

On weekdays from 8 AM to 7 PM America/Detroit it runs watch_command_center_sync.sh status
every 5 minutes. Two unhealthy checks in a row trigger one restart (at most one per
30 minutes) and a note in #ops-systems. Outside those hours it only sleeps.

  watcher_launch_hours_check.py start|stop|status|once [--dry-run]
Create .locks/watcher_launch_hours_check.pause to hold restarts during maintenance.
"""
from __future__ import annotations

import argparse, fcntl, json, os, random, signal, subprocess, sys, time
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

OPS = Path(os.environ.get("WATCH_CC_ROOT", "/workspace/operations"))
JOB = "watcher_launch_hours_check"
LAUNCHER = OPS / "scripts" / "watch_command_center_sync.sh"
WATCHER = OPS / "scripts" / "watch_command_center_sync.py"
LOCK = OPS / ".locks" / f"{JOB}.lock"
PID = OPS / ".locks" / f"{JOB}.pid"
PAUSE = OPS / ".locks" / f"{JOB}.pause"
HB = OPS / ".heartbeats" / f"{JOB}.json"
LOG = OPS / "logs" / f"{JOB}.log"
TZ = ZoneInfo("America/Detroit")
START_H, END_H, INTERVAL = 8, 19, 300
RESTART_COOLDOWN = 1800
CHANNEL = "C0CVAHNKD6X"


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def log(msg: str) -> None:
    LOG.parent.mkdir(parents=True, exist_ok=True)
    if LOG.exists() and LOG.stat().st_size > 512 * 1024:
        LOG.replace(LOG.with_suffix(".log.1"))
    with LOG.open("a", encoding="utf-8") as f:
        f.write(f"{now_iso()} {msg}\n")


def in_window(t: datetime | None = None) -> bool:
    t = t or datetime.now(TZ)
    return t.weekday() < 5 and START_H <= t.hour < END_H


def run(cmd: list[str], timeout: int = 90) -> tuple[int, str]:
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, close_fds=True)
        return p.returncode, p.stdout + p.stderr
    except subprocess.TimeoutExpired:
        return 124, "timeout"


def check() -> tuple[bool, dict]:
    rc, out = run(["bash", str(LAUNCHER), "status"])
    try:
        body = json.loads(out[out.index("{"): out.rindex("}") + 1])
    except ValueError:
        body = {"error": out.strip()[-300:]}
    alive = "supervisor: running" in out and "watcher: running" in out
    return rc == 0 and alive and bool(body.get("healthy")), body


def alert(text: str) -> None:
    if not os.environ.get("SLACK_OPS_BOT_TOKEN"):
        log("alert skipped: SLACK_OPS_BOT_TOKEN unset")
        return
    rc, out = run([sys.executable, str(OPS / "scripts" / "slack_ops_invite.py"), "post", "--channel", CHANNEL,
                   "--text", f"*[Systems Manager]* [ALERT] {text}"], 30)
    if rc:
        log(f"alert failed rc={rc}")


def heartbeat(**kw) -> None:
    rec = {"job": JOB, "epoch_utc": int(time.time()), "iso_utc": now_iso(), "pid": os.getpid(),
           "in_launch_hours": in_window(), **kw}
    HB.parent.mkdir(parents=True, exist_ok=True)
    tmp = HB.with_suffix(".tmp")
    tmp.write_text(json.dumps(rec) + "\n")
    tmp.replace(HB)


def loop() -> int:
    LOCK.parent.mkdir(parents=True, exist_ok=True)
    fd = os.open(LOCK, os.O_WRONLY | os.O_CREAT, 0o644)
    os.set_inheritable(fd, False)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        print("already running", file=sys.stderr)
        return 3
    PID.write_text(str(os.getpid()))
    stop = {"v": False}
    signal.signal(signal.SIGTERM, lambda *_: stop.update(v=True))
    signal.signal(signal.SIGINT, lambda *_: stop.update(v=True))
    log("started")
    fails, restarts, last_restart, last_ok = 0, 0, 0.0, None
    while not stop["v"]:
        if in_window():
            ok, body = check()
            if ok:
                if fails:
                    log("watcher healthy again")
                fails, last_ok = 0, now_iso()
            else:
                fails += 1
                why = body.get("error") or ("watcher or supervisor not running" if not body.get("daemon_alive")
                                            else f"command center age {body.get('command_center_age_min')} min")
                log(f"unhealthy #{fails}: {why}")
                if (fails >= 2 and time.time() - last_restart > RESTART_COOLDOWN and not PAUSE.exists()
                        and not body.get("dry_run_tag")):
                    last_restart = time.time()
                    restarts += 1
                    rc, _ = run(["bash", str(LAUNCHER), "restart"], 120)
                    time.sleep(5)
                    ok, body2 = check()
                    if not ok and body2.get("daemon_alive") and not body2.get("dry_run_tag"):
                        run([sys.executable, str(WATCHER), "--root", str(OPS), "--freshness-once"], 240)
                        ok, body2 = check()
                    log(f"restart rc={rc} recovered={ok}")
                    alert(f"Command Center watcher was unhealthy during launch hours ({why}). Restart "
                          + ("recovered it." if ok else "did not recover it, see logs/watch_command_center_sync.log."))
                    if ok:
                        fails, last_ok = 0, now_iso()
            heartbeat(watcher_healthy=ok, consecutive_failures=fails, restarts=restarts, last_healthy_utc=last_ok)
        else:
            heartbeat(watcher_healthy=None, consecutive_failures=0, restarts=restarts, last_healthy_utc=last_ok)
            fails = 0
        end = time.time() + INTERVAL + random.uniform(0, 15)
        while not stop["v"] and time.time() < end:
            time.sleep(1)
    log("stopped")
    PID.unlink(missing_ok=True)
    return 0


def running_pid() -> int | None:
    try:
        pid = int(PID.read_text())
        os.kill(pid, 0)
        cmd = Path(f"/proc/{pid}/cmdline").read_bytes()
        return pid if JOB.encode() in cmd else None
    except (OSError, ValueError):
        return None


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("cmd", choices=("start", "stop", "status", "once", "run"))
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    if a.cmd == "run":
        return loop()
    if a.cmd == "once":
        ok, body = check()
        print(json.dumps({"watcher_healthy": ok, "in_launch_hours": in_window(), "dry_run": a.dry_run,
                          "would_restart": False if ok else "after 2 failures"}))
        return 0 if ok else 1
    pid = running_pid()
    if a.cmd == "start":
        if pid:
            print(f"already running pid {pid}")
            return 0
        if a.dry_run:
            print("would start")
            return 0
        LOG.parent.mkdir(parents=True, exist_ok=True)
        with LOG.open("a") as lf:
            subprocess.Popen([sys.executable, str(Path(__file__).resolve()), "run"], stdin=subprocess.DEVNULL,
                             stdout=lf, stderr=lf, start_new_session=True, close_fds=True)
        for _ in range(20):
            time.sleep(0.25)
            if running_pid():
                print(f"started pid {running_pid()}")
                return 0
        print("failed to start", file=sys.stderr)
        return 1
    if a.cmd == "stop":
        if pid and not a.dry_run:
            os.kill(pid, signal.SIGTERM)
            for _ in range(40):
                if not running_pid():
                    break
                time.sleep(0.25)
        print("stopped" if not pid or not running_pid() else "still stopping")
        return 0
    hb = json.loads(HB.read_text()) if HB.exists() else {}
    age = int(time.time()) - hb.get("epoch_utc", 0)
    healthy = bool(pid) and age < INTERVAL * 2 + 60
    print(json.dumps({"running": bool(pid), "pid": pid, "heartbeat_age_s": age, "healthy": healthy, "heartbeat": hb}, indent=2))
    return 0 if healthy else 1


if __name__ == "__main__":
    sys.exit(main())
