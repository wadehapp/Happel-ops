#!/usr/bin/env python3
"""
Happel Digital — Stage 2 Client Launch Pre-Flight Gate (Hardened v2)
Fixes all 5 Hackathon #2 Red-Team exploits:
  - E1: Strict slug allowlist + resolved path containment inside --out-dir
  - E2: Fail-closed DNS/MX/SPF/DMARC verification (never advises NS swap on lookup error)
  - E3: Strict https:// URL validation + private/loopback/file:// SSRF block + 2MB read cap
  - E4: Enforces valid non-empty tel: links in pass gate
  - E5: HTMLParser inspection rejecting blank/default titles, noindex meta/headers,
        stock CDNs (unsplash/pexels), attribute dev leaks, and optional Stage 1 $ price leaks
"""
from __future__ import annotations

import argparse
import datetime
import ipaddress
import json
import re
import shutil
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,63}$")
DOMAIN_RE = re.compile(r"^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$", re.I)
VALID_TEL_RE = re.compile(r"^tel:\s*\+?[0-9][0-9()\s.-]{6,}$", re.I)
MAX_BODY_BYTES = 2 * 1024 * 1024  # 2 MB cap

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
DEFAULT_TITLES = {"create next app", "vite app", "react app", "document", "untitled"}
STOCK_CDN_RE = re.compile(r"(?:unsplash\.com|pexels\.com)", re.I)
EMAIL_TXT_MARKERS = ("v=spf1", "v=dmarc1", "google-site-verification=", "ms=ms", "protonmail-verification=")
DNS_TYPES = ["A", "AAAA", "CNAME", "MX", "TXT", "NS"]


class PreflightHTMLParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self._skip = 0
        self._in_title = False
        self.title_chunks: list[str] = []
        self.visible_chunks: list[str] = []
        self.attr_chunks: list[str] = []
        self.has_viewport = False
        self.has_noindex_meta = False
        self.valid_tel_links: list[str] = []
        self.invalid_tel_links: list[str] = []
        self.stock_cdn_hits: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]):
        t = tag.lower()
        attr_map = {k.lower(): (v or "") for k, v in attrs}
        if t in ("script", "style", "noscript"):
            self._skip += 1
        elif t == "title":
            self._in_title = True
        elif t == "meta":
            name = attr_map.get("name", "").lower()
            content = attr_map.get("content", "").lower()
            if name == "viewport" and "width=" in content:
                self.has_viewport = True
            if name in ("robots", "googlebot") and "noindex" in content:
                self.has_noindex_meta = True
        elif t == "a":
            href = attr_map.get("href", "").strip()
            if href.lower().startswith("tel:"):
                if VALID_TEL_RE.match(href):
                    self.valid_tel_links.append(href)
                else:
                    self.invalid_tel_links.append(href)

        for k in ("src", "href", "srcset", "style", "poster"):
            val = attr_map.get(k, "")
            if val:
                for m in STOCK_CDN_RE.findall(val):
                    self.stock_cdn_hits.add(m.lower())
        for k in ("placeholder", "alt", "aria-label"):
            val = attr_map.get(k, "").strip()
            if val:
                self.attr_chunks.append(val)

    def handle_endtag(self, tag: str):
        t = tag.lower()
        if t in ("script", "style", "noscript") and self._skip > 0:
            self._skip -= 1
        elif t == "title":
            self._in_title = False

    def handle_data(self, data: str):
        if self._in_title:
            self.title_chunks.append(data)
        if self._skip == 0 and data.strip():
            self.visible_chunks.append(data.strip())


def validate_url(url: str, allow_localhost_test: bool = False) -> tuple[bool, str]:
    parsed = urllib.parse.urlparse(url)
    allowed_schemes = ("https", "http") if allow_localhost_test else ("https",)
    if parsed.scheme not in allowed_schemes:
        return False, f"disallowed URL scheme: {parsed.scheme!r} (only https:// allowed)"
    host = (parsed.hostname or "").strip().lower()
    if not host:
        return False, "missing hostname"
    if not allow_localhost_test:
        if host in ("localhost",) or host.endswith(".local"):
            return False, f"loopback/local host blocked: {host}"
        try:
            infos = socket.getaddrinfo(host, parsed.port or 443, type=socket.SOCK_STREAM)
            for info in infos:
                ip = ipaddress.ip_address(info[4][0])
                # Allow 198.18.0.0/15 transparent egress proxy NAT; block loopback, link-local/metadata, RFC1918
                in_proxy_nat = isinstance(ip, ipaddress.IPv4Address) and ip in ipaddress.ip_network("198.18.0.0/15")
                if not in_proxy_nat and (ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast):
                    return False, f"non-public IP blocked: {ip}"
        except socket.gaierror as e:
            return False, f"DNS resolution failed for URL host: {e}"
    return True, ""


def query_dns_record(qname: str, rtype: str) -> tuple[bool, list[str], str]:
    dig = shutil.which("dig")
    if dig:
        try:
            proc = subprocess.run(
                [dig, "+time=5", "+tries=1", "+noall", "+answer", "+comments", qname, rtype],
                capture_output=True,
                text=True,
                timeout=10,
            )
            if proc.returncode != 0 or "status: SERVFAIL" in proc.stdout or "connection timed out" in proc.stdout.lower():
                return False, [], f"dig error (rc={proc.returncode})"
            vals = []
            for line in proc.stdout.splitlines():
                if line.strip() and not line.startswith(";"):
                    parts = line.split(None, 4)
                    if len(parts) >= 5:
                        vals.append(parts[4].strip())
            return True, vals, ""
        except Exception as e:
            return False, [], str(e)

    url = (
        "https://cloudflare-dns.com/dns-query?"
        + urllib.parse.urlencode({"name": qname, "type": rtype})
    )
    req = urllib.request.Request(url, headers={"Accept": "application/dns-json"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            if resp.status != 200:
                return False, [], f"DoH HTTP {resp.status}"
            data = json.loads(resp.read(256 * 1024).decode("utf-8"))
            status = data.get("Status")
            if status not in (0, 3):  # 0=NOERROR, 3=NXDOMAIN
                return False, [], f"DoH DNS status={status}"
            vals = [a.get("data", "").strip() for a in data.get("Answer", []) if a.get("data")]
            return True, vals, ""
    except Exception as e:
        return False, [], str(e)


def query_dns(domain: str) -> dict:
    clean = domain.strip().rstrip(".").lower()
    if not DOMAIN_RE.match(clean):
        return {
            "checked": True,
            "verified": False,
            "domain": domain,
            "error": f"invalid domain syntax: {domain!r}",
            "live_email_detected": None,
            "cutover_rule": "BLOCKED — invalid domain syntax; do NOT touch nameservers",
        }
    records: dict[str, list[str]] = {}
    errors: list[str] = []
    for rtype in DNS_TYPES:
        ok, vals, err = query_dns_record(clean, rtype)
        if not ok:
            errors.append(f"{rtype}: {err}")
        records[rtype] = vals
    ok_dmarc, dmarc_vals, err_dmarc = query_dns_record(f"_dmarc.{clean}", "TXT")
    if not ok_dmarc:
        errors.append(f"_dmarc.TXT: {err_dmarc}")
    records["_dmarc.TXT"] = dmarc_vals

    if errors:
        return {
            "checked": True,
            "verified": False,
            "domain": clean,
            "records": records,
            "errors": errors,
            "live_email_detected": None,
            "cutover_rule": "BLOCKED — DNS lookup failed; do NOT touch nameservers",
        }

    txt_blob = " ".join(records.get("TXT", []) + records.get("_dmarc.TXT", [])).lower()
    has_mx = len(records.get("MX", [])) > 0
    has_email_txt = any(m in txt_blob for m in EMAIL_TXT_MARKERS)
    live_email = has_mx or has_email_txt
    return {
        "checked": True,
        "verified": True,
        "domain": clean,
        "records": records,
        "live_email_detected": live_email,
        "email_signals": {"mx": has_mx, "spf_dmarc_txt": has_email_txt},
        "cutover_rule": (
            "KEEP DNS AT CLIENT REGISTRAR (edit web A/CNAME only — do NOT swap nameservers)"
            if live_email
            else "Verified zero MX/SPF/DMARC — safe to onboard DNS zone if client has no email"
        ),
    }


def check_site(url: str, allow_localhost_test: bool = False, stage1_no_prices: bool = False) -> dict:
    ok_url, reason = validate_url(url, allow_localhost_test=allow_localhost_test)
    if not ok_url:
        return {"ok": False, "status": 0, "error": reason}

    t0 = time.monotonic()
    req = urllib.request.Request(url, headers={"User-Agent": "HappelDigital-Stage2-Preflight/2.0"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            status = resp.status
            final_url = resp.geturl()
            x_robots = (resp.headers.get("X-Robots-Tag") or "").lower()
            raw = resp.read(MAX_BODY_BYTES + 1)
            if len(raw) > MAX_BODY_BYTES:
                return {"ok": False, "status": status, "error": f"response exceeded {MAX_BODY_BYTES} bytes"}
            body = raw.decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        return {"ok": False, "status": e.code, "error": str(e)}
    except Exception as e:
        return {"ok": False, "status": 0, "error": str(e)}

    ms = round((time.monotonic() - t0) * 1000)
    https_ok = final_url.startswith("https://") or (allow_localhost_test and final_url.startswith("http://127.0.0.1:"))

    parser = PreflightHTMLParser()
    parser.feed(body)
    title_text = " ".join(parser.title_chunks).strip()
    has_title = bool(title_text) and (title_text.lower() not in DEFAULT_TITLES)
    has_tel = len(parser.valid_tel_links) >= 1 and len(parser.invalid_tel_links) == 0
    noindex_blocked = parser.has_noindex_meta or ("noindex" in x_robots)

    inspect_text = " ".join(parser.visible_chunks + parser.attr_chunks)
    leaks = [p for p in FORBIDDEN_PATTERNS if re.search(p, inspect_text, re.I)]
    stock_hits = sorted(parser.stock_cdn_hits)
    prices = sorted(set(re.findall(r"\$\d+(?:\.\d{2})?", " ".join(parser.visible_chunks)))) if stage1_no_prices else []

    ok = (
        status == 200
        and https_ok
        and has_title
        and parser.has_viewport
        and has_tel
        and (stage1_no_prices or not noindex_blocked)
        and len(leaks) == 0
        and len(stock_hits) == 0
        and len(prices) == 0
    )
    return {
        "ok": ok,
        "status": status,
        "final_url": final_url,
        "latency_ms": ms,
        "https_ok": https_ok,
        "title": title_text,
        "has_title": has_title,
        "has_viewport": parser.has_viewport,
        "has_tap_to_call": has_tel,
        "valid_tel_count": len(parser.valid_tel_links),
        "invalid_tel_links": parser.invalid_tel_links,
        "noindex_detected": noindex_blocked,
        "stock_cdn_hits": stock_hits,
        "stage1_prices": prices,
        "leaked_dev_copy": leaks,
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="Stage 2 Client Launch Pre-Flight Gate (Hardened v2)")
    ap.add_argument("--slug", required=True)
    ap.add_argument("--url", required=True)
    ap.add_argument("--domain")
    ap.add_argument("--out-dir", default="/workspace/operations/clients")
    ap.add_argument("--stage1", action="store_true", help="Also block visible $ prices")
    ap.add_argument("--allow-localhost-test", action="store_true", help="Sandbox testing only")
    args = ap.parse_args()

    if not SLUG_RE.match(args.slug):
        print(json.dumps({"passed": False, "error": f"invalid slug: {args.slug!r}"}), file=sys.stderr)
        return 2

    base = Path(args.out_dir).resolve()
    out_path = (base / args.slug).resolve()
    if out_path.parent != base:
        print(json.dumps({"passed": False, "error": "slug path traversal blocked"}), file=sys.stderr)
        return 2
    out_path.mkdir(parents=True, exist_ok=True)

    ts = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    site_gate = check_site(args.url, allow_localhost_test=args.allow_localhost_test, stage1_no_prices=args.stage1)
    dns_guard = query_dns(args.domain) if args.domain else {"checked": False, "verified": True}

    report = {
        "slug": args.slug,
        "checked_at_utc": ts,
        "url": args.url,
        "site_gate": site_gate,
        "dns_guard": dns_guard,
    }
    report_file = out_path / "stage2_preflight_report.json"
    report_file.write_text(json.dumps(report, indent=2) + "\n")

    passed = bool(site_gate.get("ok")) and bool(dns_guard.get("verified", True))
    print(json.dumps({
        "passed": passed,
        "report_path": str(report_file),
        "site_status": site_gate.get("status"),
        "has_tap_to_call": site_gate.get("has_tap_to_call"),
        "noindex_detected": site_gate.get("noindex_detected"),
        "stock_cdn_hits": site_gate.get("stock_cdn_hits"),
        "leaked_dev_copy": site_gate.get("leaked_dev_copy"),
        "dns_verified": dns_guard.get("verified"),
        "live_email_detected": dns_guard.get("live_email_detected"),
        "cutover_rule": dns_guard.get("cutover_rule"),
    }, indent=2))
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
