#!/usr/bin/env python3
"""Lightweight $0 public photo fetcher for Happel Digital real-photo packs.

Downloads vetted public business image URLs (e.g. Facebook public CDN URLs or
business-owned website images) into /workspace/operations/assets/<slug>/real-fb-photos/
with SHA-256 deduplication, dimension inspection, and a manifest.json for
Marketing Bot visual QA.

Refuses Google Places Photo URLs (places.googleapis.com / maps.googleapis.com)
to stay strictly compliant with Google Maps Platform Terms of Service (no
permanent downloading/re-hosting of Google Places Photos).
"""

import argparse
import hashlib
import json
import os
import struct
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ASSETS_ROOT = Path("/workspace/operations/assets")
BLOCKED_HOSTS = ("places.googleapis.com", "maps.googleapis.com", "lh3.googleusercontent.com")
USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"


def image_dimensions(data: bytes) -> tuple[int, int] | None:
    if data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) >= 24:
        w, h = struct.unpack(">II", data[16:24])
        return w, h
    if data[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(data):
            if data[i] != 0xFF:
                i += 1
                continue
            marker = data[i + 1]
            if marker in (0xC0, 0xC1, 0xC2):
                h, w = struct.unpack(">HH", data[i + 5 : i + 9])
                return w, h
            if marker in (0xD8, 0xD9, 0x01) or (0xD0 <= marker <= 0xD7):
                i += 2
            else:
                seg_len = struct.unpack(">H", data[i + 2 : i + 4])[0]
                i += 2 + seg_len
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP" and len(data) >= 30:
        chunk = data[12:16]
        if chunk == b"VP8X":
            w = int.from_bytes(data[24:27], "little") + 1
            h = int.from_bytes(data[27:30], "little") + 1
            return w, h
    return None


def ext_for_bytes(data: bytes) -> str:
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return ".png"
    if data[:2] == b"\xff\xd8":
        return ".jpg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    return ".bin"


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Fetch vetted public business photos into real-fb-photos/ pack.")
    ap.add_argument("--slug", required=True, help="Demo slug (e.g. gr-taqueria-san-jose)")
    ap.add_argument("--url", action="append", default=[], help="Public image URL (repeatable)")
    ap.add_argument("--urls-file", help="Text file with one image URL per line")
    ap.add_argument("--min-width", type=int, default=600, help="Skip images narrower than this (default 600px)")
    ap.add_argument("--dry-run", action="store_true", help="Validate URLs and target path without downloading")
    args = ap.parse_args(argv)

    urls = list(args.url)
    if args.urls_file:
        for line in Path(args.urls_file).read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#"):
                urls.append(line)
    if not urls:
        ap.error("provide at least one --url or --urls-file")

    out_dir = ASSETS_ROOT / args.slug / "real-fb-photos"
    valid_urls = []
    skipped = []
    for u in urls:
        host = (urllib.parse.urlparse(u).hostname or "").lower()
        if any(host == bh or host.endswith("." + bh) for bh in BLOCKED_HOSTS):
            skipped.append({"url": u, "reason": "blocked_google_places_tos_no_rehosting"})
            continue
        valid_urls.append(u)

    if args.dry_run:
        print(json.dumps({"dry_run": True, "out_dir": str(out_dir), "valid_urls": len(valid_urls), "skipped": skipped}, indent=2))
        return 0

    out_dir.mkdir(parents=True, exist_ok=True)
    seen_hashes = set()
    saved = []
    for idx, u in enumerate(valid_urls, 1):
        try:
            req = urllib.request.Request(u, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = resp.read()
        except Exception as e:
            skipped.append({"url": u, "reason": f"download_failed: {type(e).__name__}"})
            continue
        sha = hashlib.sha256(data).hexdigest()
        if sha in seen_hashes:
            skipped.append({"url": u, "reason": "duplicate_sha256"})
            continue
        seen_hashes.add(sha)
        dims = image_dimensions(data)
        if dims and dims[0] < args.min_width:
            skipped.append({"url": u, "reason": f"too_narrow ({dims[0]}x{dims[1]} < {args.min_width}px)"})
            continue
        ext = ext_for_bytes(data)
        if ext == ".bin":
            skipped.append({"url": u, "reason": "unsupported_image_format"})
            continue
        fname = f"photo-{idx:02d}-{sha[:8]}{ext}"
        fpath = out_dir / fname
        fpath.write_bytes(data)
        saved.append({
            "file": fname,
            "sha256": sha[:16],
            "bytes": len(data),
            "width": dims[0] if dims else None,
            "height": dims[1] if dims else None,
            "orientation": ("landscape" if dims[0] >= dims[1] else "portrait") if dims else "unknown",
            "source_url": u,
        })

    manifest = {
        "slug": args.slug,
        "fetched_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "saved_count": len(saved),
        "skipped_count": len(skipped),
        "saved": saved,
        "skipped": skipped,
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
