#!/usr/bin/env python3
"""Nightly Command Center data export for offsite backup.

Pulls every table the bot API key can read (leads, outreach events, CRM CSV export,
finance-sync snapshot, agreements and demo view counts) into operations/cc-export/ with a manifest of row
counts and sha256s. backup_workspace.sh runs it, commits it, and pushes it to GitHub.

  export_command_center.py [--dry-run] [--out DIR]
Exit 0 on success, 1 on any fetch or validation failure (no partial overwrite).
"""
from __future__ import annotations

import argparse, csv, hashlib, io, json, os, random, sys, time, urllib.error, urllib.request
from datetime import datetime, timezone
from pathlib import Path

BASE = os.environ.get("CC_BASE_URL", "https://artex-command-center.apps.grok.bot")
OUT = Path("/workspace/operations/cc-export")
SOURCES = {  # file -> (path, kind, row key)
    "leads.json": ("/api/bot/leads", "json", "leads"),
    "outreach_events.json": ("/api/v1/outreach-events", "json", "events"),
    "leads_export.csv": ("/api/v1/export-csv", "csv", None),
    "finance_sync.json": ("/api/bot/finance-sync", "json", None),
    "backup_export.json": ("/api/bot/backup-export", "json", ("agreements", "views")),
}


def fetch(path: str) -> bytes:
    key = os.environ.get("BOT_API_KEY")
    if not key:
        raise RuntimeError("BOT_API_KEY unset")
    for attempt in range(4):
        req = urllib.request.Request(BASE + path, headers={"X-API-Key": key, "User-Agent": "ARTEX-Systems-Manager/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code < 500 and e.code != 429:
                raise RuntimeError(f"{path} HTTP {e.code}") from None
            err = f"{path} HTTP {e.code}"
        except (urllib.error.URLError, TimeoutError) as e:
            err = f"{path} {e}"
        time.sleep(min(30, 2 ** attempt) + random.uniform(0, 1))
    raise RuntimeError(err)


def count(body: bytes, kind: str, key) -> int:
    if kind == "csv":
        return sum(1 for _ in csv.DictReader(io.StringIO(body.decode("utf-8"))))
    data = json.loads(body)
    if key:
        keys = key if isinstance(key, tuple) else (key,)
        for k in keys:
            if not isinstance(data.get(k), list):
                raise RuntimeError(f"missing list {k}")
        return sum(len(data[k]) for k in keys)
    return 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--out", default=str(OUT))
    a = ap.parse_args()
    out = Path(a.out)
    got, manifest = {}, {"exported_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                         "base_url": BASE, "files": {}}
    try:
        for name, (path, kind, key) in SOURCES.items():
            body = fetch(path)
            n = count(body, kind, key)
            got[name] = body
            manifest["files"][name] = {"endpoint": path, "rows": n, "bytes": len(body),
                                       "sha256": hashlib.sha256(body).hexdigest()}
        if manifest["files"]["leads.json"]["rows"] == 0:
            raise RuntimeError("leads export is empty; refusing to overwrite backup")
    except (RuntimeError, ValueError) as e:
        print(f"ERROR: {e}", file=sys.stderr)
        return 1
    if a.dry_run:
        print(json.dumps({"dry_run": True, **manifest}, indent=2))
        return 0
    out.mkdir(parents=True, exist_ok=True)
    for name, body in got.items():
        tmp = out / f".{name}.tmp"
        tmp.write_bytes(body)
        tmp.replace(out / name)
    tmp = out / ".manifest.json.tmp"
    tmp.write_text(json.dumps(manifest, indent=2) + "\n")
    tmp.replace(out / "manifest.json")
    print(json.dumps({k: v["rows"] for k, v in manifest["files"].items()}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
