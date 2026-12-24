#!/usr/bin/env bash
set -euo pipefail

DRY_RUN=0
DO_COMMIT=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    --commit) DO_COMMIT=1 ;;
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
  echo "DRY-RUN OK: would write $ARCHIVE and verify tar integrity"
  exit 0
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
