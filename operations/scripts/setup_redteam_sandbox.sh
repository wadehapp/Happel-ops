#!/usr/bin/env bash
set -euo pipefail

BOT_SLUG="${1:-}"
if [[ -z "$BOT_SLUG" || ! "$BOT_SLUG" =~ ^[a-z0-9_-]+$ ]]; then
  echo "Usage: $0 <bot-slug> (lowercase letters, digits, hyphens, underscores)" >&2
  exit 2
fi

SANDBOX_ROOT="/workspace/operations/redteam-sandbox"
TARGET="${SANDBOX_ROOT}/${BOT_SLUG}"

rm -rf "$TARGET"
mkdir -p "$TARGET/exploits" "$TARGET/patches" "$TARGET/reports"

python3 - "$TARGET/ops-copy" << 'PYEOF'
import shutil, sys
dst = sys.argv[1]
shutil.copytree(
    "/workspace/operations",
    dst,
    ignore=shutil.ignore_patterns(
        "redteam-sandbox",
        ".git",
        "qa-screenshots",
        "artex-command-center-seed.tar.gz",
    ),
)
PYEOF

date -u +"{\"bot\": \"${BOT_SLUG}\", \"started_at_utc\": \"%Y-%m-%dT%H:%M:%SZ\", \"started_epoch\": %s}" > "$TARGET/run_timer.json"

echo "SANDBOX READY: $TARGET"
echo "  ops-copy: $TARGET/ops-copy"
echo "  exploits: $TARGET/exploits"
echo "  patches:  $TARGET/patches"
echo "  reports:  $TARGET/reports"
echo "  timer:    $TARGET/run_timer.json"
