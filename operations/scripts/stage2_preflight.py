#!/usr/bin/env python3
"""
Happel Digital — Stage 2 Client Launch Pre-Flight Gate
Zero-dependency CLI that prevents the #1 Stage 2 launch failures:
  1. Breaking client email (MX/SPF/DMARC) during DNS cutover
  2. Launching with broken HTTPS, leaked dev/placeholder copy, or missing mobile meta

Usage:
  python3 /workspace/operations/scripts/stage2_preflight.py \
    --slug nails-and-spa \
    --url https://nails-and-spa.apps.grok.bot \
    --domain artexdata.co
"""
from __future__ import annotations

import argparse
import datetime
import json
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

FORBIDDEN_PATTERNS = [
    r"\blorem ipsum\b",
    r"\bplaceholder\b",
    r"\bTODO\b",
    r"\bFIXME\b",
    r"/workspace/",
    r"leads\.csv",
    r"dashboard_summary\.json",
    r"\bexample\.com\b",
]

DNS_TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "NS"]


def query_dns(domain: str) -> dict[str, list[str]]:
    records: dict[str, list[str]] = {}
    dig = shutil.which("dig")
    for rtype in DNS_TYPES:
        vals: list[str] = []
        if dig:
            proc = subprocess.run(
                [dig, "+short", domain, rtype],
                capture_output=True,
                text=True,
                timeout=10,
            )
            vals = [line.strip() for line in proc.stdout.splitlines() if line.strip()]
        else:
            # Fallback via Cloudflare DoH JSON (read-only)
            req = urllib.request.Request(
                f"https://cloudflare-dns.com/dns-query?name={domain}&type={rtype}",
                headers={"Accept": "application/dns-json"},
            )
            try:
                with urllib.request.urlopen(req, timeout=10) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                    vals = [a.get("data", "").strip() for a in data.get("Answer", []) if a.get("data")]
            except Exception:
                vals = []
        records[rtype] = vals
    return records


def check_site(url: str) -> dict:
    t0 = time.monotonic()
    req = urllib.request.Request(url, headers={"User-Agent": "HappelDigital-Stage2-Preflight/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            status = resp.status
            final_url = resp.geturl()
            body = resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        return {"ok": False, "status": e.code, "error": str(e)}
    except Exception as e:
        return {"ok": False, "status": 0, "error": str(e)}

    ms = round((time.monotonic() - t0) * 1000)
    https_ok = final_url.startswith("https://")
    has_title = bool(re.search(r"<title[^>]*>[^<]+</title>", body, re.I))
    has_viewport = bool(re.search(r'<meta[^>]+name=["\']viewport["\']', body, re.I))
    has_tel = bool(re.search(r'href=["\']tel:', body, re.I))
    visible = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", body, flags=re.I | re.S)
    visible = re.sub(r"<[^>]+>", " ", visible)
    leaks = [p for p in FORBIDDEN_PATTERNS if re.search(p, visible, re.I)]

    ok = (status == 200) and https_ok and has_title and has_viewport and (len(leaks) == 0)
    return {
        "ok": ok,
        "status": status,
        "final_url": final_url,
        "latency_ms": ms,
        "https_ok": https_ok,
        "has_title": has_title,
        "has_viewport": has_viewport,
        "has_tap_to_call": has_tel,
        "leaked_dev_copy": leaks,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Stage 2 Client Launch Pre-Flight Gate")
    ap.add_argument("--slug", required=True, help="Client slug (e.g., nails-and-spa)")
    ap.add_argument("--url", required=True, help="Production or preview URL to verify")
    ap.add_argument("--domain", help="Client domain to snapshot DNS/MX records before cutover")
    ap.add_argument("--out-dir", default="/workspace/operations/clients", help="Output base directory")
    args = ap.parse_args()

    ts = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    out_path = Path(args.out_dir) / args.slug
    out_path.mkdir(parents=True, exist_ok=True)

    report: dict = {"slug": args.slug, "checked_at_utc": ts, "url": args.url}
    report["site_gate"] = check_site(args.url)

    dns_guard = {"checked": False}
    if args.domain:
        recs = query_dns(args.domain)
        has_mx = len(recs.get("MX", [])) > 0
        dns_guard = {
            "checked": True,
            "domain": args.domain,
            "records": recs,
            "live_email_detected": has_mx,
            "cutover_rule": (
                "KEEP DNS AT CLIENT REGISTRAR (edit web A/CNAME only — do NOT swap nameservers)"
                if has_mx
                else "No MX detected — safe to onboard DNS zone if client has no domain/email"
            ),
        }
    report["dns_guard"] = dns_guard

    report_file = out_path / "stage2_preflight_report.json"
    report_file.write_text(json.dumps(report, indent=2) + "\n")

    passed = bool(report["site_gate"].get("ok"))
    print(json.dumps({
        "passed": passed,
        "report_path": str(report_file),
        "site_status": report["site_gate"].get("status"),
        "latency_ms": report["site_gate"].get("latency_ms"),
        "leaked_dev_copy": report["site_gate"].get("leaked_dev_copy"),
        "live_email_detected": dns_guard.get("live_email_detected"),
        "cutover_rule": dns_guard.get("cutover_rule"),
    }, indent=2))
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
