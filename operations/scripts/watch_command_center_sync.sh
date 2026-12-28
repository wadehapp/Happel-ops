#!/usr/bin/env bash
# Supervisor/launcher for watch_command_center_sync.py (zero-LLM Command Center watcher).
# Usage: watch_command_center_sync.sh {start|stop|restart|status|run}
#   start   launch the supervisor detached (nohup + setsid); refuses duplicates
#   stop    stop supervisor and watcher
#   status  show processes and heartbeat
#   run     run the supervisor in the foreground (used by start)
set -uo pipefail

OPS="${WATCH_CC_ROOT:-/workspace/operations}"
PY="${PYTHON:-python3}"
SCRIPT="$OPS/scripts/watch_command_center_sync.py"
LOCKDIR="$OPS/.locks"
SUP_LOCK="$LOCKDIR/watch_command_center_sync.supervisor.lock"
SUP_PID="$LOCKDIR/watch_command_center_sync.supervisor.pid"
W_PID="$LOCKDIR/watch_command_center_sync.pid"
LOG="$OPS/logs/watch_command_center_sync.log"
mkdir -p "$LOCKDIR" "$OPS/logs" "$OPS/.heartbeats"

is_running() { # pidfile
  [[ -f "$1" ]] || return 1
  local p; p="$(cat "$1" 2>/dev/null)"
  [[ -n "$p" ]] && kill -0 "$p" 2>/dev/null
}

supervise() {
  exec 8>"$SUP_LOCK"
  if ! flock -n 8; then
    echo "supervisor already running" >&2
    exit 3
  fi
  echo $$ >"$SUP_PID"
  local child="" stopping=0 backoff=5
  trap 'stopping=1; [[ -n "$child" ]] && kill -TERM "$child" 2>/dev/null' TERM INT
  while [[ $stopping -eq 0 ]]; do
    local t0=$SECONDS
    # Close fd 8 so the watcher child does not inherit the supervisor lock.
    "$PY" "$SCRIPT" --root "$OPS" 8>&- &
    child=$!
    wait "$child"; local rc=$?
    child=""
    [[ $stopping -eq 1 ]] && break
    if [[ $rc -eq 3 ]]; then
      echo "$(date -u +%FT%TZ) [supervisor] watcher lock held by another process; exiting" >>"$LOG"
      break
    fi
    # Reset backoff if the watcher ran for a while; otherwise back off up to 5 min.
    if (( SECONDS - t0 > 300 )); then backoff=5; else backoff=$(( backoff * 2 )); (( backoff > 300 )) && backoff=300; fi
    echo "$(date -u +%FT%TZ) [supervisor] watcher exited rc=$rc; restarting in ${backoff}s" >>"$LOG"
    sleep "$backoff" & wait $!
  done
  rm -f "$SUP_PID"
}

case "${1:-status}" in
  run) supervise ;;
  start)
    if is_running "$SUP_PID"; then echo "already running (supervisor pid $(cat "$SUP_PID"))"; exit 0; fi
    nohup setsid bash "$0" run >>"$LOG" 2>&1 < /dev/null &
    sleep 2
    if is_running "$SUP_PID"; then echo "started supervisor pid $(cat "$SUP_PID"), watcher pid $(cat "$W_PID" 2>/dev/null || echo '?')"; else echo "failed to start; see $LOG" >&2; exit 1; fi
    ;;
  stop)
    if is_running "$SUP_PID"; then kill -TERM "$(cat "$SUP_PID")"; fi
    for _ in $(seq 1 20); do is_running "$SUP_PID" || break; sleep 0.5; done
    if is_running "$W_PID"; then kill -TERM "$(cat "$W_PID")"; fi
    # Wait until the supervisor lock is actually released before reporting stopped,
    # so an immediate start/restart cannot fail with "supervisor already running".
    for _ in $(seq 1 60); do
      if ( exec 7>"$SUP_LOCK"; flock -n 7 ) && ( exec 7>"$LOCKDIR/watch_command_center_sync.lock"; flock -n 7 ); then break; fi
      sleep 0.25
    done
    echo "stopped"
    ;;
  restart) bash "$0" stop; bash "$0" start ;;
  status)
    if is_running "$SUP_PID"; then echo "supervisor: running pid $(cat "$SUP_PID")"; else echo "supervisor: not running"; fi
    if is_running "$W_PID"; then echo "watcher: running pid $(cat "$W_PID")"; else echo "watcher: not running"; fi
    "$PY" "$SCRIPT" --root "$OPS" --status
    ;;
  *) echo "usage: $0 {start|stop|restart|status|run}" >&2; exit 2 ;;
esac
