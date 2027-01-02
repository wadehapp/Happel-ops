#!/usr/bin/env bash
# Refresh ARTEX Data Command Center canonical files from the operations SSOT.
# Usage:
#   ./scripts/sync-from-ops.sh
#   ./scripts/sync-from-ops.sh /workspace/operations
#   ./scripts/sync-from-ops.sh /path/to/Happel-ops
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${1:-/workspace/operations}"

if [[ -d "$SRC/pipeline" && -d "$SRC/finance" ]]; then
  OPS="$SRC"
elif [[ -d "$SRC/operations/pipeline" && -d "$SRC/operations/finance" ]]; then
  OPS="$SRC/operations"
else
  echo "error: could not find pipeline/ and finance/ under '$SRC' or '$SRC/operations'" >&2
  exit 1
fi

require_path() {
  local path="$1"
  if [[ ! -e "$path" ]]; then
    echo "error: missing required source path: $path" >&2
    exit 1
  fi
}

require_path "$OPS/pipeline"
require_path "$OPS/finance"
require_path "$OPS/sprint1-outreach-drafts.md"
require_path "$OPS/brand-kits"
require_path "$OPS/qa-screenshots/wave2"

mkdir -p "$ROOT/data/pipeline" "$ROOT/data/finance" "$ROOT/public/brand-kits" "$ROOT/data/qa-screenshots/wave2"

# Copy 1:1 — replace destination trees so deleted source files do not linger.
rm -rf "$ROOT/data/pipeline" "$ROOT/data/finance" "$ROOT/public/brand-kits" "$ROOT/data/qa-screenshots/wave2" "$ROOT/public/qa-screenshots"
mkdir -p "$ROOT/data" "$ROOT/data/qa-screenshots"

cp -a "$OPS/pipeline" "$ROOT/data/pipeline"
cp -a "$OPS/finance" "$ROOT/data/finance"
cp -a "$OPS/sprint1-outreach-drafts.md" "$ROOT/data/sprint1-outreach-drafts.md"
cp -a "$OPS/brand-kits" "$ROOT/public/brand-kits"
cp -a "$OPS/qa-screenshots/wave2" "$ROOT/data/qa-screenshots/wave2"

# Keep PWA root icons aligned with the locked ARTEX Data kit.
if [[ -f "$ROOT/public/brand-kits/artex-data/logos/favicon.svg" ]]; then
  cp -a "$ROOT/public/brand-kits/artex-data/logos/favicon.svg" "$ROOT/public/favicon.svg"
  cp -a "$ROOT/public/brand-kits/artex-data/logos/favicon-32.png" "$ROOT/public/favicon-32.png"
  cp -a "$ROOT/public/brand-kits/artex-data/logos/apple-touch-icon-180.png" "$ROOT/public/apple-touch-icon-180.png"
fi

SYNC_SOURCE="$OPS" node "$ROOT/scripts/write-sync-manifest.mjs"

echo "Synced canonical workspace files from $OPS"
echo "Manifest: $ROOT/data/sync-manifest.json"
