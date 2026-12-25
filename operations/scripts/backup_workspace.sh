#!/usr/bin/env bash
set -euo pipefail

DRY_RUN=0
DO_COMMIT=0
DO_PUSH=0
REMOTE_URL="${OPS_BACKUP_REMOTE_URL:-https://github.com/wadehapp/Happel-ops.git}"

for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    --commit) DO_COMMIT=1 ;;
    --push) DO_PUSH=1 ;;
    *) echo "Unknown argument: $arg" >&2; exit 2 ;;
  esac
done

LOCK_FILE="/workspace/backups/.backup.lock"
mkdir -p /workspace/backups
exec 9>"$LOCK_FILE"
flock -n 9 || { echo "ERROR: another backup is already running" >&2; exit 1; }

# 1. Validate canonical pipeline before snapshotting
python3 /workspace/operations/scripts/pipeline.py validate

TS="$(date -u +%Y%m%dT%H%M%SZ)"
ARCHIVE="/workspace/backups/operations-backup-${TS}.tar.gz"

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "DRY-RUN OK: would refresh finance dashboard_summary.json, write $ARCHIVE, verify tar integrity, and (if --push) push main to $REMOTE_URL"
  exit 0
fi

# 1b. Refresh deterministic finance SDE rollup & Command Center JSON summary
if [[ -f /workspace/operations/finance/export_dashboard_json.py ]]; then
  python3 /workspace/operations/finance/export_dashboard_json.py
fi

# 2. Optional local git commit of tracked operational files
if [[ "$DO_COMMIT" -eq 1 ]] && git -C /workspace rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  git -C /workspace add operations/ .gitignore
  if ! git -C /workspace diff --cached --quiet; then
    git -C /workspace commit -m "chore(ops): automated workspace backup ${TS}"
  fi
fi

# 3. Create compressed snapshot of /workspace/operations and verify it can be read back
tar -czf "$ARCHIVE" -C /workspace operations
tar -tzf "$ARCHIVE" >/dev/null

# 4. Retention: keep at least the latest 10 archives, prune older than 14 days beyond that
mapfile -t archives < <(ls -1t /workspace/backups/operations-backup-*.tar.gz 2>/dev/null || true)
if (( ${#archives[@]} > 10 )); then
  for old in "${archives[@]:10}"; do
    find "$old" -mtime +14 -delete 2>/dev/null || true
  done
fi

SIZE="$(du -h "$ARCHIVE" | cut -f1)"
echo "BACKUP OK: $ARCHIVE ($SIZE, verified readable)"

# 5. Optional offsite git push using ephemeral GIT_ASKPASS (never stores token in .git/config)
if [[ "$DO_PUSH" -eq 1 ]]; then
  if ! git -C /workspace remote get-url origin >/dev/null 2>&1; then
    git -C /workspace remote add origin "$REMOTE_URL"
  fi
  if [[ -n "${GITHUB_OPS_BACKUP_TOKEN:-}" ]]; then
    ASKPASS="$(mktemp)"
    trap 'rm -f "$ASKPASS"' EXIT
    cat <<'ASKPASS_EOF' > "$ASKPASS"
#!/usr/bin/env bash
case "$1" in
  *Username*) echo "x-access-token" ;;
  *Password*) echo "${GITHUB_OPS_BACKUP_TOKEN}" ;;
esac
ASKPASS_EOF
    chmod 700 "$ASKPASS"
    GIT_TERMINAL_PROMPT=0 GIT_ASKPASS="$ASKPASS" git -C /workspace push -u origin main
    echo "OFFSITE PUSH OK: $REMOTE_URL (main)"
  elif gh auth status >/dev/null 2>&1; then
    git -C /workspace push -u origin main
    echo "OFFSITE PUSH OK: $REMOTE_URL (main via gh)"
  else
    echo "ERROR: no GitHub push credentials found (set GITHUB_OPS_BACKUP_TOKEN in Vault or authenticate gh)" >&2
    exit 1
  fi
fi

# 6. Emit atomic heartbeat on exit 0 so digest freshness gates verify backup ran
HB_DIR="/workspace/operations/.heartbeats"
mkdir -p "$HB_DIR"
HB_TMP="$(mktemp "$HB_DIR/.backup_workspace.XXXXXX")"
printf '{"job": "backup_workspace", "epoch_utc": %s, "iso_utc": "%s", "pushed": %s}\n' \
  "$(date -u +%s)" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$DO_PUSH" > "$HB_TMP"
mv "$HB_TMP" "$HB_DIR/backup_workspace.json"
