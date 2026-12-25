#!/usr/bin/env python3
"""Check live demo and internal app health before outreach sends.

Reads every non-empty demo_url from pipeline/leads.csv (public_demo) and adds
two internal apps. For each URL: TLS certificate, HTTP GET, mobile viewport.
Writes a Markdown report atomically. Exits 1 if any target FAILs.

Stdlib only. Secrets are not used.
"""

from __future__ import annotations

import argparse
import csv
import fcntl
import os
import random
import re
import socket
import ssl
import sys
import tempfile
import time
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse
from zoneinfo import ZoneInfo

LEADS_CSV = Path("/workspace/operations/pipeline/leads.csv")
LOCK_FILE = Path("/workspace/operations/pipeline/.demo_health.lock")
DEFAULT_OUTPUT = Path("/workspace/operations/demo_health_report.md")
DETROIT = ZoneInfo("America/Detroit")

INTERNAL_APPS = (
    {
        "name": "ARTEX Data Command Center",
        "url": "https://artex-command-center.apps.grok.bot",
        "kind": "internal_app",
        "lead_id": "",
        "note": "private auth-gated",
    },
    {
        "name": "PE Research Desk",
        "url": "https://m-a-bot.apps.grok.bot",
        "kind": "internal_app",
        "lead_id": "",
        "note": "private/internal",
    },
)

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)

# Spec pattern, plus the case where name is the first attribute with no leading attrs
# beyond the required space (the space already satisfies [^>]+).
VIEWPORT_RE = re.compile(
    r"<meta[^>]+name=[\"']viewport[\"'][^>]*>"
    r"|<meta[^>]+content=[\"'][^\"']*[\"'][^>]*name=[\"']viewport[\"'][^>]*>",
    re.IGNORECASE,
)
# Broader fallback: viewport token anywhere in a meta tag, either attribute order.
VIEWPORT_LOOSE_RE = re.compile(
    r"<meta\b[^>]*\bname\s*=\s*[\"']?viewport[\"']?[^>]*>",
    re.IGNORECASE,
)

LOGIN_HOST_HINTS = (
    "login",
    "signin",
    "sign-in",
    "auth",
    "accounts.google",
    "cursor.com",
    "cursor.sh",
)
LOGIN_BODY_RE = re.compile(
    r"(sign\s*in|log\s*in|continue with google|authentication required)",
    re.IGNORECASE,
)
GROK_CURSOR_RE = re.compile(r"\b(grok|cursor)\b", re.IGNORECASE)

MAX_BODY = 2_000_000
RETRYABLE_STATUS = {429, 500, 502, 503, 504}
NEVER_RETRY_STATUS = {400, 401, 403, 404}

EXIT_OK = 0
EXIT_FAIL = 1
EXIT_USAGE = 2
EXIT_LOCKED = 3


@dataclass
class Target:
    name: str
    url: str
    kind: str
    lead_id: str = ""
    note: str = ""


@dataclass
class CheckResult:
    target: Target
    tls_ok: bool = False
    tls_detail: str = ""
    tls_expiry: str = ""
    tls_days: int | None = None
    tls_subject: str = ""
    http_status: int | None = None
    final_url: str = ""
    latency_ms: int | None = None
    viewport: str = "unknown"
    result: str = "FAIL"
    detail: str = ""
    redirects: list[str] = field(default_factory=list)
    attempts: int = 0
    login_wall: bool = False


class RecordingRedirectHandler(urllib.request.HTTPRedirectHandler):
    def __init__(self) -> None:
        super().__init__()
        self.chain: list[str] = []

    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: ANN001
        self.chain.append(f"{code} -> {newurl}")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def now_detroit() -> datetime:
    return datetime.now(DETROIT)


def load_targets(leads_path: Path) -> list[Target]:
    if not leads_path.is_file():
        raise FileNotFoundError(f"leads file not found: {leads_path}")
    targets: list[Target] = []
    with leads_path.open(newline="", encoding="utf-8") as fh:
        reader = csv.DictReader(fh)
        if not reader.fieldnames or "demo_url" not in reader.fieldnames:
            raise ValueError(f"{leads_path} is missing a demo_url column")
        for row in reader:
            url = (row.get("demo_url") or "").strip()
            if not url:
                continue
            name = (row.get("business_name") or row.get("lead_id") or url).strip()
            targets.append(
                Target(
                    name=name,
                    url=url,
                    kind="public_demo",
                    lead_id=(row.get("lead_id") or "").strip(),
                    note=(row.get("demo_status") or "").strip(),
                )
            )
    for app in INTERNAL_APPS:
        targets.append(
            Target(
                name=app["name"],
                url=app["url"],
                kind=app["kind"],
                lead_id=app["lead_id"],
                note=app["note"],
            )
        )
    return targets


def _cn_from_subject(subject: tuple) -> str:
    for rdn in subject or ():
        for key, value in rdn:
            if key == "commonName":
                return str(value)
    return ""


def _sans(cert: dict) -> list[str]:
    out: list[str] = []
    for kind, value in cert.get("subjectAltName") or ():
        out.append(f"{kind}:{value}")
    return out


def check_tls(url: str, timeout: float) -> tuple[bool, str, str, int | None, str]:
    parsed = urlparse(url)
    host = parsed.hostname
    if not host:
        return False, "invalid URL (no hostname)", "", None, ""
    if parsed.scheme and parsed.scheme.lower() != "https":
        return False, f"scheme is {parsed.scheme}, not https", "", None, ""
    port = parsed.port or 443
    ctx = ssl.create_default_context()
    try:
        with socket.create_connection((host, port), timeout=timeout) as sock:
            with ctx.wrap_socket(sock, server_hostname=host) as ssock:
                cert = ssock.getpeercert()
    except ssl.SSLCertVerificationError as exc:
        return False, f"certificate verification failed: {exc.verify_message or exc}", "", None, ""
    except ssl.SSLError as exc:
        return False, f"TLS error: {exc}", "", None, ""
    except (TimeoutError, socket.timeout):
        return False, "TLS handshake timed out", "", None, ""
    except OSError as exc:
        return False, f"connection error during TLS: {exc}", "", None, ""

    if not cert:
        return False, "no peer certificate", "", None, ""

    not_after = cert.get("notAfter", "")
    expiry_iso = ""
    days: int | None = None
    if not_after:
        expiry_ts = ssl.cert_time_to_seconds(not_after)
        expiry_dt = datetime.fromtimestamp(expiry_ts, tz=timezone.utc).astimezone(DETROIT)
        expiry_iso = expiry_dt.strftime("%Y-%m-%d %H:%M %Z")
        days = int((expiry_ts - time.time()) // 86400)

    cn = _cn_from_subject(cert.get("subject") or ())
    sans = _sans(cert)
    san_txt = ", ".join(sans[:8])
    if len(sans) > 8:
        san_txt += ", …"
    subject = f"CN={cn or '(none)'}"
    if san_txt:
        subject += f"; SAN={san_txt}"

    if days is not None and days < 0:
        return False, f"certificate expired on {expiry_iso}", expiry_iso, days, subject
    detail = f"valid; expires {expiry_iso} ({days} days)"
    return True, detail, expiry_iso, days, subject


def _is_timeout(exc: BaseException) -> bool:
    if isinstance(exc, (TimeoutError, socket.timeout)):
        return True
    if isinstance(exc, urllib.error.URLError):
        reason = exc.reason
        if isinstance(reason, (TimeoutError, socket.timeout)):
            return True
        if isinstance(reason, str) and "timed out" in reason.lower():
            return True
    return False


def _sleep_backoff(attempt: int) -> None:
    # attempt is 0-based retry index. Exponential base with full jitter.
    base = 0.4 * (2 ** attempt)
    time.sleep(base + random.uniform(0, base))


def http_get(url: str, timeout: float, retries: int = 2) -> dict:
    """GET url. Retry at most `retries` times on 429/5xx/timeout only."""
    attempts = 0
    last: dict = {}
    while True:
        attempts += 1
        handler = RecordingRedirectHandler()
        opener = urllib.request.build_opener(handler)
        req = urllib.request.Request(
            url,
            method="GET",
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "en-US,en;q=0.9",
            },
        )
        started = time.perf_counter()
        status: int | None = None
        final_url = url
        body = b""
        error = ""
        transient = False
        try:
            with opener.open(req, timeout=timeout) as resp:
                status = getattr(resp, "status", None) or resp.getcode()
                final_url = resp.geturl() or url
                body = resp.read(MAX_BODY)
        except urllib.error.HTTPError as exc:
            status = exc.code
            final_url = exc.geturl() or url
            try:
                body = exc.read(MAX_BODY)
            except Exception:
                body = b""
            error = f"HTTP {exc.code}"
            if exc.code in RETRYABLE_STATUS:
                transient = True
            elif exc.code in NEVER_RETRY_STATUS:
                transient = False
        except Exception as exc:  # URLError, timeout, TLS during HTTP
            error = f"{type(exc).__name__}: {exc}"
            if _is_timeout(exc):
                transient = True
                error = f"timeout: {exc}"
            else:
                transient = False
        latency_ms = int(round((time.perf_counter() - started) * 1000))
        last = {
            "status": status,
            "final_url": final_url,
            "body": body,
            "latency_ms": latency_ms,
            "error": error,
            "redirects": list(handler.chain),
            "attempts": attempts,
            "timed_out": transient and status is None and "timeout" in error,
            "connection_error": status is None and not (transient and "timeout" in error),
        }
        if transient and attempts <= retries:
            _sleep_backoff(attempts - 1)
            continue
        return last


def has_viewport(html: str) -> bool:
    return bool(VIEWPORT_RE.search(html) or VIEWPORT_LOOSE_RE.search(html))


def looks_like_login(final_url: str, redirects: list[str], body: str, status: int | None) -> bool:
    blob = " ".join([final_url or "", *redirects]).lower()
    host_hit = any(hint in blob for hint in LOGIN_HOST_HINTS)
    text = body[:200_000]
    body_login = bool(LOGIN_BODY_RE.search(text))
    branded = bool(GROK_CURSOR_RE.search(text) or GROK_CURSOR_RE.search(blob))
    if status in (401, 403):
        return True
    if host_hit and (branded or body_login or "login" in blob or "signin" in blob or "auth" in blob):
        return True
    # A 200 page that is clearly a Cursor/Grok sign-in wall.
    if status == 200 and body_login and branded:
        return True
    # Private Grok Build apps answer anonymous GETs with HTTP 200 and a stub
    # whose only action is /__cursor/sign-in. That is an auth gate, not the app.
    if "__cursor/sign-in" in (body or "").lower() or "__cursor/sign-in" in blob:
        return True
    return False


def classify(result: CheckResult) -> None:
    kind = result.target.kind
    status = result.http_status
    if kind == "public_demo":
        problems: list[str] = []
        if not result.tls_ok:
            problems.append(f"TLS invalid ({result.tls_detail})")
        if status != 200:
            problems.append(f"HTTP {status if status is not None else 'none'}")
        if result.viewport != "yes":
            problems.append("mobile viewport missing")
        if result.login_wall:
            problems.append("landed on a login/auth wall; prospects cannot view the demo")
        if problems:
            result.result = "FAIL"
            result.detail = "; ".join(problems)
        else:
            result.result = "PASS"
            result.detail = "TLS valid, HTTP 200, mobile viewport present"
        return

    # internal_app
    if not result.tls_ok:
        result.result = "FAIL"
        result.detail = f"TLS error: {result.tls_detail}"
        return
    if status is None:
        result.result = "FAIL"
        result.detail = result.detail or "timeout or connection error"
        return
    if status in (401, 403) or result.login_wall:
        result.result = "AUTH_GATED"
        result.detail = (
            f"expected private gate (HTTP {status}"
            + (f", final URL {result.final_url}" if result.final_url else "")
            + ")"
        )
        return
    if status == 200:
        result.result = "PASS"
        result.detail = "TLS valid, HTTP 200"
        return
    result.result = "FAIL"
    result.detail = f"HTTP {status}"


def check_target(target: Target, timeout: float) -> CheckResult:
    result = CheckResult(target=target)
    tls_ok, tls_detail, expiry, days, subject = check_tls(target.url, timeout)
    result.tls_ok = tls_ok
    result.tls_detail = tls_detail
    result.tls_expiry = expiry
    result.tls_days = days
    result.tls_subject = subject

    http = http_get(target.url, timeout)
    result.http_status = http["status"]
    result.final_url = http["final_url"]
    result.latency_ms = http["latency_ms"]
    result.redirects = http["redirects"]
    result.attempts = http["attempts"]
    body = http["body"] or b""
    try:
        html = body.decode("utf-8", errors="replace")
    except Exception:
        html = ""
    if http["status"] is None:
        result.viewport = "n/a"
        result.detail = http["error"] or "no HTTP response"
    else:
        result.viewport = "yes" if has_viewport(html) else "no"
    result.login_wall = looks_like_login(result.final_url, result.redirects, html, result.http_status)
    if http["error"] and result.http_status is None:
        result.detail = http["error"]
    classify(result)
    if result.attempts > 1:
        result.detail = (result.detail + f"; attempts={result.attempts}").strip("; ")
    return result


def md_escape(value: str) -> str:
    return (value or "").replace("|", "\\|").replace("\n", " ")


def render_report(results: list[CheckResult], leads_path: Path) -> str:
    stamp = now_detroit()
    tz_label = stamp.tzname() or "ET"
    counts = {"PASS": 0, "FAIL": 0, "AUTH_GATED": 0}
    for item in results:
        counts[item.result] = counts.get(item.result, 0) + 1
    public = [r for r in results if r.target.kind == "public_demo"]
    internal = [r for r in results if r.target.kind == "internal_app"]
    public_fail = sum(1 for r in public if r.result == "FAIL")
    internal_fail = sum(1 for r in internal if r.result == "FAIL")
    overall = "FAIL" if (public_fail or internal_fail) else "PASS"

    lines = [
        "# Demo health report",
        "",
        f"- **Checked:** {stamp.strftime('%Y-%m-%d %H:%M:%S')} {tz_label} (America/Detroit)",
        f"- **Source:** `{leads_path}` plus internal apps",
        f"- **Overall:** {overall}",
        f"- **Targets:** {len(results)} ({len(public)} public_demo, {len(internal)} internal_app)",
        f"- **PASS:** {counts.get('PASS', 0)}",
        f"- **AUTH_GATED:** {counts.get('AUTH_GATED', 0)} (expected for private internal apps; not a failure)",
        f"- **FAIL:** {counts.get('FAIL', 0)}",
        "",
        "| Target | Type | HTTP | TLS | Latency ms | Mobile Viewport | Result |",
        "|---|---|---|---|---:|---|---|",
    ]
    for item in results:
        http = str(item.http_status) if item.http_status is not None else "—"
        if item.tls_ok:
            tls = f"valid, expires {item.tls_expiry} ({item.tls_days}d)"
        else:
            tls = f"invalid: {item.tls_detail}"
        latency = str(item.latency_ms) if item.latency_ms is not None else "—"
        label = item.target.name
        if item.target.lead_id:
            label = f"{item.target.name} (`{item.target.lead_id}`)"
        lines.append(
            "| "
            + " | ".join(
                [
                    md_escape(f"{label}<br>{item.target.url}"),
                    item.target.kind,
                    http,
                    md_escape(tls),
                    latency,
                    item.viewport,
                    item.result,
                ]
            )
            + " |"
        )

    lines.extend(["", "## Details", ""])
    for item in results:
        lines.append(f"### {item.target.name}")
        lines.append("")
        lines.append(f"- URL: {item.target.url}")
        lines.append(f"- Type: {item.target.kind}")
        lines.append(f"- Final URL: {item.final_url or '—'}")
        if item.redirects:
            lines.append("- Redirects: " + " ; ".join(item.redirects))
        lines.append(f"- HTTP: {item.http_status if item.http_status is not None else '—'}")
        lines.append(f"- TLS: {item.tls_detail}")
        if item.tls_subject:
            lines.append(f"- Certificate: {item.tls_subject}")
        lines.append(f"- Latency: {item.latency_ms if item.latency_ms is not None else '—'} ms")
        lines.append(f"- Mobile viewport: {item.viewport}")
        lines.append(f"- Result: **{item.result}** — {item.detail}")
        lines.append("")

    failures = [r for r in results if r.result == "FAIL"]
    lines.append("## Failures")
    lines.append("")
    if not failures:
        lines.append("None.")
    else:
        for item in failures:
            lines.append(f"- **{item.target.name}** ({item.target.kind}) {item.target.url}: {item.detail}")
    lines.append("")
    return "\n".join(lines)


def atomic_write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(text)
            fh.flush()
            os.fsync(fh.fileno())
        os.chmod(tmp, 0o644)
        os.replace(tmp, path)
    except Exception:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise


def acquire_lock():
    LOCK_FILE.parent.mkdir(parents=True, exist_ok=True)
    fh = open(LOCK_FILE, "a+", encoding="utf-8")
    try:
        fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        fh.close()
        print(f"ERROR: another check_demos_health.py run holds {LOCK_FILE}", file=sys.stderr)
        raise SystemExit(EXIT_LOCKED)
    return fh


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Check demo and internal app health.")
    parser.add_argument("--dry-run", action="store_true", help="List targets without network calls.")
    parser.add_argument("--output", default=str(DEFAULT_OUTPUT), help="Markdown report path.")
    parser.add_argument("--leads", default=str(LEADS_CSV), help="Path to leads.csv.")
    parser.add_argument("--timeout", type=float, default=15.0, help="Per-request timeout in seconds (default 15).")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(sys.argv[1:] if argv is None else argv)
    if args.timeout <= 0:
        print("ERROR: --timeout must be positive", file=sys.stderr)
        return EXIT_USAGE
    try:
        targets = load_targets(Path(args.leads))
    except (OSError, ValueError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return EXIT_USAGE

    if args.dry_run:
        print(f"DRY-RUN: {len(targets)} targets (no network calls)")
        for target in targets:
            extra = f" lead_id={target.lead_id}" if target.lead_id else ""
            print(f"- [{target.kind}] {target.name}{extra} {target.url}")
        return EXIT_OK

    lock_fh = acquire_lock()
    try:
        results = [check_target(target, args.timeout) for target in targets]
        report = render_report(results, Path(args.leads))
        atomic_write(Path(args.output), report)
    finally:
        fcntl.flock(lock_fh.fileno(), fcntl.LOCK_UN)
        lock_fh.close()

    failed = [r for r in results if r.result == "FAIL"]
    print(f"Wrote {args.output}")
    for item in results:
        http = item.http_status if item.http_status is not None else "-"
        print(
            f"{item.result:10} {item.target.kind:12} HTTP {http} "
            f"TLS={'ok' if item.tls_ok else 'bad'} "
            f"{item.latency_ms}ms viewport={item.viewport} {item.target.url}"
        )
    if failed:
        print(f"FAIL: {len(failed)} target(s) failed", file=sys.stderr)
        return EXIT_FAIL
    hb_dir = Path("/workspace/operations/.heartbeats")
    hb_dir.mkdir(parents=True, exist_ok=True)
    hb_payload = (
        '{"job": "check_demos_health", '
        f'"epoch_utc": {int(time.time())}, '
        f'"iso_utc": "{datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}", '
        f'"targets_checked": {len(results)}, "failed": 0}}\n'
    )
    atomic_write(hb_dir / "check_demos_health.json", hb_payload)
    print("OK: no failing targets")
    return EXIT_OK


if __name__ == "__main__":
    sys.exit(main())
