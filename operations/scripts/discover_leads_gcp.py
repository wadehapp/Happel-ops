#!/usr/bin/env python3
"""GCP lead-discovery engine: Google Places API (New) Text Search + PageSpeed Insights.

Finds high-rated, well-reviewed OPERATIONAL local businesses whose website is
missing, social-only, broken, or slow on mobile, dedupes them against the
canonical pipeline (/workspace/operations/pipeline/leads.csv), and writes a
schema-valid 33-column review CSV compatible with pipeline.py.

Safety model
- --dry-run never touches the network and never needs an API key.
- Live runs print the exact worst-case Places cost (Decimal math) BEFORE the
  first paid call and refuse to start if it exceeds --max-budget-usd.
- GOOGLE_PLACES_API_KEY (and optional PAGESPEED_API_KEY) are read from the
  environment only and are never printed or written.
- Stdlib only (Python 3.13).
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import fcntl
import json
import os
import random
import re
import ipaddress
import socket
import ssl
import subprocess
import sys
import tempfile
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
PIPELINE_PY = SCRIPT_DIR / "pipeline.py"
PIPELINE_DIR = Path("/workspace/operations/pipeline")
DEFAULT_PIPELINE_CSV = PIPELINE_DIR / "leads.csv"
LOCK_FILE = PIPELINE_DIR / ".discover_gcp.lock"

PLACES_URL = "https://places.googleapis.com/v1/places:searchText"
PSI_URL = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
PLACES_KEY_ENV = "GOOGLE_PLACES_API_KEY"
PSI_KEY_ENV = "PAGESPEED_API_KEY"
USER_AGENT = "Mozilla/5.0 (compatible; ARTEX-LeadDiscovery/1.0)"

# Canonical 33-column schema (pipeline/SCHEMA.md). Identical to pipeline.py COLUMNS.
COLUMNS = [
    "lead_id", "venture", "business_name", "category", "city", "state", "address",
    "google_rating", "review_count", "current_website", "website_status", "owner_name",
    "owner_email", "owner_phone", "contact_source", "priority_tier", "stage", "next_action",
    "next_action_owner", "last_contacted_at", "brand_offer_angle", "demo_needed",
    "demo_status", "demo_url", "est_setup_fee_cents", "est_mrr_cents",
    "closed_setup_fee_cents", "closed_mrr_cents", "financial_status", "notes",
    "created_at", "updated_at", "updated_by",
]
ALLOWED_VENTURES = {"cash_engine", "deadstock", "estatescout", "other"}

# Verified 2026-12-24 from Google's official pricing list and field tables:
#   https://developers.google.com/maps/billing-and-pricing/pricing (last updated 2026-12-16 UTC)
#   https://developers.google.com/maps/documentation/places/web-service/text-search
#   https://developers.google.com/maps/documentation/places/web-service/data-fields
#   https://developers.google.com/maps/documentation/places/web-service/usage-and-billing
# rate_per_1000 = first paid tier (monthly events from the free cap up to 100,000).
PRICING_VERIFIED = "2026-12-24"
SKUS: dict[str, dict[str, Any]] = {
    "ids-only": {
        "name": "Places API Text Search Essentials (IDs Only)",
        "sku_id": "635D-A9DD-C520",
        "rate_per_1000": Decimal("0.00"),
        "free_monthly": None,
        "free_note": "unlimited no-cost usage",
    },
    "pro": {
        "name": "Places API Text Search Pro",
        "sku_id": "4FDA-34B1-A910",
        "rate_per_1000": Decimal("32.00"),
        "free_monthly": 5000,
        "free_note": "5,000 no-cost events/month (global pricing)",
    },
    "enterprise": {
        "name": "Places API Text Search Enterprise",
        "sku_id": "E967-44BC-B44D",
        "rate_per_1000": Decimal("35.00"),
        "free_monthly": 1000,
        "free_note": "1,000 no-cost events/month (global pricing)",
    },
    "enterprise-atmosphere": {
        "name": "Places API Text Search Enterprise + Atmosphere",
        "sku_id": "120C-BEC3-B48F",
        "rate_per_1000": Decimal("40.00"),
        "free_monthly": 1000,
        "free_note": "1,000 no-cost events/month (global pricing)",
    },
}

# Field -> Text Search SKU (verified from Text Search (New) docs + Place Data Fields table).
FIELD_SKU = {
    "places.id": "ids-only",
    "places.name": "ids-only",
    "nextPageToken": "ids-only",
    "places.displayName": "pro",
    "places.formattedAddress": "pro",
    "places.businessStatus": "pro",
    "places.types": "pro",
    "places.primaryType": "pro",
    "places.googleMapsUri": "pro",
    "places.location": "pro",
    "places.addressComponents": "pro",
    "places.nationalPhoneNumber": "enterprise",
    "places.internationalPhoneNumber": "enterprise",
    "places.websiteUri": "enterprise",
    "places.rating": "enterprise",
    "places.userRatingCount": "enterprise",
    "places.regularOpeningHours": "enterprise",
    "places.reviews": "enterprise-atmosphere",
}
SKU_RANK = {"ids-only": 0, "pro": 1, "enterprise": 2, "enterprise-atmosphere": 3}

BASE_FIELDS = [
    "places.id",
    "places.displayName",
    "places.formattedAddress",
    "places.businessStatus",
    "places.types",
    "places.googleMapsUri",
    "places.addressComponents",
]
ENTERPRISE_FIELDS = [
    "places.nationalPhoneNumber",
    "places.websiteUri",
    "places.rating",
    "places.userRatingCount",
]

MAX_PAGES_LIMIT = 3  # Text Search (New) returns at most 60 results (3 pages x 20) per query.
PAGE_SIZE = 20

MARKETS: dict[str, dict[str, Any]] = {
    "grand-rapids": {
        "prefix": "gr",
        "city": "Grand Rapids",
        "state": "MI",
        "label": "Grand Rapids, MI",
        "viewport": {"low": {"latitude": 42.80, "longitude": -85.85},
                     "high": {"latitude": 43.10, "longitude": -85.45}},
    },
    "dallas": {
        "prefix": "dfw",
        "city": "Dallas",
        "state": "TX",
        "label": "Dallas, TX",
        "viewport": {"low": {"latitude": 32.60, "longitude": -97.05},
                     "high": {"latitude": 33.05, "longitude": -96.55}},
    },
}

CATEGORY_QUERIES = [
    ("restaurant", "restaurants in {label}"),
    ("restaurant", "taquerias in {label}"),
    ("bakery", "bakeries in {label}"),
    ("bar", "bars and grills in {label}"),
    ("nail_salon", "nail salons in {label}"),
    ("hair_salon", "hair salons in {label}"),
    ("barbershop", "barber shops in {label}"),
    ("spa", "spas in {label}"),
    ("auto_repair", "auto repair shops in {label}"),
    ("home_services", "landscaping companies in {label}"),
    ("home_services", "plumbers in {label}"),
    ("home_services", "roofing contractors in {label}"),
    ("home_services", "house cleaning services in {label}"),
]

# Estimated deal values in integer cents, aligned to Accountant-locked pricing tiers:
# $1,500 Starter floor (150000) / $2,000 Growth (200000) / $2,500 Auto (250000); MRR 9000 = $90/mo care retainer.
EST_SETUP_CENTS = {
    "restaurant": 150000, "bakery": 150000, "bar": 150000, "cafe": 150000,
    "nail_salon": 200000, "hair_salon": 200000, "barbershop": 150000, "spa": 200000,
    "auto_repair": 250000, "home_services": 200000,
}
DEFAULT_SETUP_CENTS = 150000
EST_MRR_CENTS = 9000

SOCIAL_HOSTS = (
    "facebook.com", "fb.com", "fb.me", "instagram.com", "yelp.com", "linktr.ee",
    "linktree.com", "square.site", "squareup.com", "business.site", "tiktok.com",
    "twitter.com", "x.com", "nextdoor.com", "doordash.com", "ubereats.com",
    "grubhub.com", "toasttab.com", "booksy.com", "vagaro.com", "styleseat.com",
)

EXIT_OK = 0
EXIT_ERROR = 1
EXIT_USAGE = 2
EXIT_CONFIG = 3
EXIT_BUDGET = 4
EXIT_LOCKED = 5
EXIT_API = 6


class DiscoveryError(Exception):
    def __init__(self, message: str, code: int = EXIT_ERROR):
        super().__init__(message)
        self.code = code


class ApiError(DiscoveryError):
    def __init__(self, message: str, status: int | None = None):
        super().__init__(message, EXIT_API)
        self.status = status


def log(msg: str) -> None:
    print(msg, flush=True)


def warn(msg: str) -> None:
    print(msg, file=sys.stderr, flush=True)


def utc_now() -> str:
    return dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def local_date() -> str:
    return dt.datetime.now().strftime("%Y-%m-%d")


# ---------------------------------------------------------------- field mask

def build_field_mask(sku: str, include_hours: bool) -> tuple[str, str]:
    """Return (field mask, billed SKU key)."""
    if sku == "ids-only":
        fields = ["places.id"]
    elif sku == "pro":
        fields = list(BASE_FIELDS)
    else:
        fields = BASE_FIELDS + ENTERPRISE_FIELDS
        if include_hours:
            fields.append("places.regularOpeningHours")
    fields.append("nextPageToken")
    billed = "ids-only"
    for f in fields:
        tier = FIELD_SKU.get(f)
        if tier is None:
            raise DiscoveryError(f"field {f} has no verified SKU mapping", EXIT_USAGE)
        if SKU_RANK[tier] > SKU_RANK[billed]:
            billed = tier
    if SKU_RANK[billed] > SKU_RANK[sku]:
        raise DiscoveryError(
            f"--sku {sku} cannot return the requested fields; they bill at {billed}", EXIT_USAGE
        )
    return ",".join(fields), billed


# ---------------------------------------------------------------- cost

def money(d: Decimal) -> str:
    return "$" + format(d.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP), ",.4f")


def cost_breakdown(sku: str, n_queries: int, max_pages: int, credits: Decimal) -> dict[str, Any]:
    info = SKUS[sku]
    max_requests = n_queries * max_pages
    rate: Decimal = info["rate_per_1000"]
    worst = (Decimal(max_requests) * rate / Decimal(1000)).quantize(Decimal("0.000001"))
    runs = None
    if worst > 0:
        runs = int((credits / worst).to_integral_value(rounding="ROUND_FLOOR"))
    return {
        "sku": sku,
        "sku_name": info["name"],
        "sku_id": info["sku_id"],
        "rate_per_1000": rate,
        "free_note": info["free_note"],
        "free_monthly": info["free_monthly"],
        "queries": n_queries,
        "max_pages": max_pages,
        "max_requests": max_requests,
        "worst_case_usd": worst,
        "credits": credits,
        "runs_in_credits": runs,
    }


def print_cost(c: dict[str, Any], live: bool) -> None:
    log("=== Places API (New) cost estimate (worst case: every query returns all pages) ===")
    log(f"SKU: {c['sku_name']} ({c['sku_id']})  [pricing verified {PRICING_VERIFIED}]")
    log(f"Rate: $" + f"{c['rate_per_1000']} per 1,000 requests (first paid tier, up to 100,000/month)")
    log(f"Monthly free cap: {c['free_note']}")
    log(f"Queries: {c['queries']} x max pages: {c['max_pages']} = max billable requests: {c['max_requests']}")
    log(f"Worst-case cost this run: {money(c['worst_case_usd'])} (before any remaining monthly free cap)")
    if c["runs_in_credits"] is None:
        log(f"Runs that fit in {money(c['credits'])} credits: unlimited (no-cost SKU)")
    else:
        log(f"Runs that fit in {money(c['credits'])} credits at worst case: {c['runs_in_credits']:,}")
    if c["free_monthly"]:
        free_runs = c["free_monthly"] // c["max_requests"] if c["max_requests"] else 0
        log(f"Worst-case runs inside the monthly free cap: {free_runs} (only if no other usage of this SKU)")
    log("Actual cost is usually lower: pagination stops when Google returns no nextPageToken.")
    if not live:
        log("DRY-RUN: no network calls made, no API key required.")


# ---------------------------------------------------------------- HTTP

RETRYABLE = {429, 500, 502, 503, 504}


def _sleep_backoff(attempt: int, retry_after: str | None) -> None:
    if retry_after:
        try:
            time.sleep(min(float(retry_after), 30.0))
            return
        except ValueError:
            pass
    base = min(1.0 * (2 ** attempt), 16.0)
    time.sleep(base + random.uniform(0, base / 2))


def http_json(
    url: str,
    *,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    body: dict[str, Any] | None = None,
    timeout: float = 20.0,
    retries: int = 4,
    label: str = "request",
) -> dict[str, Any]:
    """JSON request with jittered exponential backoff on 429/5xx/network errors only."""
    data = json.dumps(body).encode("utf-8") if body is not None else None
    hdrs = {"Accept": "application/json", "User-Agent": USER_AGENT}
    if data is not None:
        hdrs["Content-Type"] = "application/json"
    hdrs.update(headers or {})
    attempt = 0
    while True:
        req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw = resp.read()
            return json.loads(raw.decode("utf-8")) if raw else {}
        except urllib.error.HTTPError as exc:
            status = exc.code
            detail = ""
            try:
                payload = json.loads(exc.read().decode("utf-8", "replace"))
                err = payload.get("error", {}) if isinstance(payload, dict) else {}
                detail = str(err.get("status") or err.get("message") or "")[:200]
            except Exception:
                detail = ""
            if status in RETRYABLE and attempt < retries:
                warn(f"  transient HTTP {status} on {label}; retry {attempt + 1}/{retries}")
                _sleep_backoff(attempt, exc.headers.get("Retry-After") if exc.headers else None)
                attempt += 1
                continue
            # 400/401/403/404 and exhausted retries are never retried further.
            raise ApiError(f"{label}: HTTP {status}{(' ' + detail) if detail else ''}", status) from None
        except (urllib.error.URLError, socket.timeout, TimeoutError, ConnectionError) as exc:
            reason = getattr(exc, "reason", exc)
            if attempt < retries:
                warn(f"  transient network error on {label} ({type(reason).__name__}); retry {attempt + 1}/{retries}")
                _sleep_backoff(attempt, None)
                attempt += 1
                continue
            raise ApiError(f"{label}: network error {type(reason).__name__}") from None
        except json.JSONDecodeError:
            raise ApiError(f"{label}: invalid JSON response") from None


# ---------------------------------------------------------------- Places

def places_search(
    query: str,
    field_mask: str,
    api_key: str,
    market: dict[str, Any] | None,
    max_pages: int,
    timeout: float,
    counter: dict[str, int],
) -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    token: str | None = None
    for page in range(max_pages):
        body: dict[str, Any] = {"textQuery": query, "pageSize": PAGE_SIZE, "languageCode": "en", "regionCode": "US"}
        if market:
            body["locationBias"] = {"rectangle": market["viewport"]}
        if token:
            body["pageToken"] = token
        counter["requests"] += 1
        payload = http_json(
            PLACES_URL,
            method="POST",
            headers={"X-Goog-Api-Key": api_key, "X-Goog-FieldMask": field_mask},
            body=body,
            timeout=timeout,
            label=f"places:searchText '{query}' page {page + 1}",
        )
        results.extend(payload.get("places") or [])
        token = payload.get("nextPageToken")
        if not token:
            break
    return results


# ---------------------------------------------------------------- normalization

def strip_accents(s: str) -> str:
    return "".join(ch for ch in unicodedata.normalize("NFKD", s) if not unicodedata.combining(ch))


def slugify(s: str) -> str:
    s = strip_accents(s).lower().replace("&", " and ").replace("'", "").replace("\u2019", "")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return re.sub(r"-{2,}", "-", s)


def norm_name(s: str) -> str:
    s = strip_accents(s or "").lower().replace("&", " and ").replace("'", "").replace("\u2019", "")
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return " ".join(s.split())


def norm_city(s: str) -> str:
    return norm_name(s)


def phone_digits(s: str) -> str:
    d = re.sub(r"\D", "", s or "")
    if len(d) == 11 and d.startswith("1"):
        d = d[1:]
    return d if len(d) == 10 else ""


PHONE_IN_TEXT = re.compile(r"(?:\+?1[\s.\-]?)?\(?\d{3}\)?[\s.\-]?\d{3}[\s.\-]?\d{4}")
PLACE_ID_IN_TEXT = re.compile(r"(?:google_)?place_id[=:]\s*([A-Za-z0-9_\-]+)")


def host_of(url: str) -> str:
    try:
        h = (urllib.parse.urlsplit(url).hostname or "").lower()
    except ValueError:
        return ""
    return h[4:] if h.startswith("www.") else h


def is_social_only(url: str) -> bool:
    h = host_of(url)
    return any(h == s or h.endswith("." + s) for s in SOCIAL_HOSTS)


def address_parts(place: dict[str, Any]) -> tuple[str, str, str]:
    """Return (street, city, state) from addressComponents, falling back to formattedAddress."""
    comps = place.get("addressComponents") or []
    street_no = route = city = state = ""
    for c in comps:
        types = c.get("types") or []
        if "street_number" in types:
            street_no = c.get("shortText") or c.get("longText") or ""
        elif "route" in types:
            route = c.get("shortText") or c.get("longText") or ""
        elif "locality" in types:
            city = c.get("longText") or ""
        elif not city and ("sublocality" in types or "postal_town" in types):
            city = c.get("longText") or ""
        elif "administrative_area_level_1" in types:
            state = (c.get("shortText") or "").upper()
    street = " ".join(x for x in (street_no, route) if x)
    fa = place.get("formattedAddress") or ""
    if not street and fa:
        street = fa.split(",")[0].strip()
    if (not city or not state) and fa:
        m = re.search(r",\s*([^,]+),\s*([A-Z]{2})\s+\d{5}", fa)
        if m:
            city = city or m.group(1).strip()
            state = state or m.group(2)
    if state and not re.fullmatch(r"[A-Z]{2}", state):
        state = ""
    return street, city, state


# ---------------------------------------------------------------- dedupe index

class DedupeIndex:
    def __init__(self) -> None:
        self.place_ids: dict[str, str] = {}
        self.phones: dict[str, str] = {}
        self.name_city: dict[tuple[str, str], str] = {}
        self.lead_ids: set[str] = set()

    @classmethod
    def from_pipeline(cls, csv_path: Path) -> "DedupeIndex":
        idx = cls()
        if not csv_path.exists():
            raise DiscoveryError(f"pipeline CSV not found: {csv_path}", EXIT_CONFIG)
        with csv_path.open("r", encoding="utf-8", newline="") as f:
            for row in csv.DictReader(f):
                idx.add_row(row)
        return idx

    def add_row(self, row: dict[str, str]) -> None:
        lid = (row.get("lead_id") or "").strip()
        self.lead_ids.add(lid)
        blob = " ".join([row.get("notes") or "", row.get("contact_source") or ""])
        for pid in PLACE_ID_IN_TEXT.findall(blob):
            self.place_ids.setdefault(pid, lid)
        for field in ("owner_phone", "notes"):
            for m in PHONE_IN_TEXT.findall(row.get(field) or ""):
                d = phone_digits(m)
                if d:
                    self.phones.setdefault(d, lid)
        name = norm_name(row.get("business_name") or "")
        city = norm_city(row.get("city") or "")
        if name:
            self.name_city.setdefault((name, city), lid)

    def match(self, place_id: str, phones: list[str], name: str, city: str, lead_id: str) -> str | None:
        if place_id and place_id in self.place_ids:
            return f"place_id -> {self.place_ids[place_id]}"
        for p in phones:
            d = phone_digits(p)
            if d and d in self.phones:
                return f"phone -> {self.phones[d]}"
        key = (norm_name(name), norm_city(city))
        if key[0] and key in self.name_city:
            return f"name+city -> {self.name_city[key]}"
        if key[0] and (key[0], "") in self.name_city:
            return f"name -> {self.name_city[(key[0], '')]}"
        if lead_id in self.lead_ids:
            return f"lead_id -> {lead_id}"
        return None

    def remember(self, place_id: str, phone: str, name: str, city: str, lead_id: str) -> None:
        if place_id:
            self.place_ids.setdefault(place_id, lead_id)
        d = phone_digits(phone)
        if d:
            self.phones.setdefault(d, lead_id)
        self.name_city.setdefault((norm_name(name), norm_city(city)), lead_id)
        self.lead_ids.add(lead_id)


# ---------------------------------------------------------------- website checks

WAF_BLOCK_STATUS_CODES = {403, 429, 520, 521, 522, 523}
CF_CHALLENGE_MARKERS = (
    "just a moment...",
    "cdn-cgi/challenge-platform",
    "cf-browser-verification",
    "attention required! | cloudflare",
    "checking your browser before accessing",
)


def _is_cloudflare_challenge(headers: Any, body_bytes: bytes = b"") -> bool:
    if headers is not None:
        cf_mitigated = (headers.get("cf-mitigated") or "").lower()
        if "challenge" in cf_mitigated:
            return True
    if body_bytes:
        snippet = body_bytes[:4096].decode("utf-8", errors="ignore").lower()
        if any(marker in snippet for marker in CF_CHALLENGE_MARKERS):
            return True
    return False



PROXY_NAT_NET = ipaddress.ip_network("198.18.0.0/15")


def _resolve_proxy_nat_ip(url: str) -> str | None:
    try:
        host = urllib.parse.urlparse(url).hostname
        if not host:
            return None
        for info in socket.getaddrinfo(host, None, socket.AF_INET):
            ip_str = info[4][0]
            if ipaddress.IPv4Address(ip_str) in PROXY_NAT_NET:
                return ip_str
    except Exception:
        return None
    return None


def probe_website(url: str, timeout: float) -> tuple[str, str]:
    """Quick reachability probe. Returns (status: 'ok'|'unchecked'|'broken', detail)."""
    headers = {"User-Agent": USER_AGENT, "Accept": "text/html,*/*"}
    for method in ("HEAD", "GET"):
        req = urllib.request.Request(url, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                code = resp.getcode()
                body = resp.read(4096) if method == "GET" else b""
                if _is_cloudflare_challenge(resp.headers, body):
                    return "unchecked", f"HTTP {code} (Cloudflare/WAF challenge, treated as unchecked)"
                if 200 <= code < 400:
                    return "ok", f"HTTP {code}"
                return "broken", f"HTTP {code}"
        except urllib.error.HTTPError as exc:
            if method == "HEAD" and exc.code in (400, 403, 405, 429, 501, 503, 520, 521, 522, 523):
                continue  # some hosts reject HEAD or bots; confirm with GET
            err_body = b""
            try:
                err_body = exc.read(4096)
            except Exception:
                pass
            if exc.code in WAF_BLOCK_STATUS_CODES or _is_cloudflare_challenge(exc.headers, err_body):
                return "unchecked", f"HTTP {exc.code} (WAF/Cloudflare bot-block, treated as unchecked)"
            return "broken", f"HTTP {exc.code}"
        except urllib.error.URLError as exc:
            proxy_ip = _resolve_proxy_nat_ip(url)
            reason = exc.reason
            if proxy_ip:
                return "unchecked", f"proxy DNS {proxy_ip} in 198.18.0.0/15 ({type(reason).__name__}, verify on public/mobile browser)"
            if isinstance(reason, ssl.SSLError) or "SSL" in str(reason) or "CERTIFICATE" in str(reason).upper():
                return "broken", "TLS error"
            if isinstance(reason, (socket.timeout, TimeoutError)):
                return "broken", "timeout"
            return "broken", f"unreachable ({type(reason).__name__})"
        except (socket.timeout, TimeoutError):
            proxy_ip = _resolve_proxy_nat_ip(url)
            if proxy_ip:
                return "unchecked", f"proxy DNS {proxy_ip} in 198.18.0.0/15 (timeout, verify on public/mobile browser)"
            return "broken", "timeout"
        except (ssl.SSLError,):
            proxy_ip = _resolve_proxy_nat_ip(url)
            if proxy_ip:
                return "unchecked", f"proxy DNS {proxy_ip} in 198.18.0.0/15 (TLS error, verify on public/mobile browser)"
            return "broken", "TLS error"
        except (ConnectionError, OSError) as exc:
            proxy_ip = _resolve_proxy_nat_ip(url)
            if proxy_ip:
                return "unchecked", f"proxy DNS {proxy_ip} in 198.18.0.0/15 ({type(exc).__name__}, verify on public/mobile browser)"
            return "broken", f"unreachable ({type(exc).__name__})"
        except ValueError:
            return "broken", "invalid URL"
    return "broken", "probe failed"


def psi_mobile_score(url: str, timeout: float, counter: dict[str, int]) -> tuple[int | None, str]:
    params = {"url": url, "strategy": "mobile", "category": "performance"}
    key = os.environ.get(PSI_KEY_ENV, "").strip()
    if key:
        params["key"] = key
    counter["psi_requests"] = counter.get("psi_requests", 0) + 1
    try:
        payload = http_json(
            PSI_URL + "?" + urllib.parse.urlencode(params),
            timeout=timeout,
            retries=2,
            label="pagespeed",
        )
    except ApiError as exc:
        return None, f"PSI unavailable ({exc})"
    try:
        score = payload["lighthouseResult"]["categories"]["performance"]["score"]
        if score is None:
            return None, "PSI returned no performance score"
        return int((Decimal(str(score)) * 100).quantize(Decimal("1"), rounding=ROUND_HALF_UP)), "ok"
    except (KeyError, TypeError, AttributeError):
        runtime_err = (payload.get("lighthouseResult") or {}).get("runtimeError") or {}
        return None, f"PSI error {runtime_err.get('code', 'unknown')}"


def classify_website(
    website: str,
    *,
    skip_probe: bool,
    skip_psi: bool,
    probe_timeout: float,
    psi_timeout: float,
    max_psi: int,
    counter: dict[str, int],
) -> tuple[str, str, str]:
    """Return (website_class, schema website_status, detail)."""
    if not website:
        return "missing", "none", "no websiteUri on Google listing"
    if is_social_only(website):
        return "social_only", "weak", f"social/profile-only URL ({host_of(website)})"
    if skip_probe:
        return "unchecked", "unknown", "website probe skipped"
    probe_status, detail = probe_website(website, probe_timeout)
    if probe_status == "broken":
        return "broken", "weak", detail
    if probe_status == "unchecked":
        return "unchecked", "unknown", detail
    if skip_psi:
        return "live_ok", "live_ok", f"{detail}; PSI skipped"
    score, psi_detail = psi_mobile_score(website, psi_timeout, counter)
    if score is None:
        return "psi_unavailable", "unknown", f"{detail}; {psi_detail}"
    if score < max_psi:
        return "slow_mobile", "weak", f"{detail}; PSI mobile performance {score} < {max_psi}"
    return "live_ok", "live_ok", f"{detail}; PSI mobile performance {score}"


QUALIFYING = {"missing", "social_only", "broken", "slow_mobile"}


# ---------------------------------------------------------------- row building

def category_for(place: dict[str, Any], hint: str) -> str:
    types = set(place.get("types") or [])
    mapping = [
        ("nail_salon", {"nail_salon"}),
        ("barbershop", {"barber_shop"}),
        ("hair_salon", {"hair_salon", "beauty_salon", "hair_care"}),
        ("spa", {"spa", "massage", "wellness_center"}),
        ("auto_repair", {"car_repair"}),
        ("bakery", {"bakery"}),
        ("bar", {"bar", "pub", "bar_and_grill"}),
        ("cafe", {"cafe", "coffee_shop"}),
        ("restaurant", {"restaurant", "meal_takeaway", "mexican_restaurant"}),
        ("home_services", {"plumber", "roofing_contractor", "electrician", "general_contractor",
                           "painter", "locksmith", "moving_company"}),
    ]
    for cat, keys in mapping:
        if types & keys:
            return cat
    return hint or (place.get("primaryType") or "")


def offer_angle(cls: str) -> str:
    return {
        "missing": "No website on Google listing: pitch a fast mobile-first site that turns searches into calls/bookings",
        "social_only": "Only a social/profile link on Google: pitch an owned website with menu/services, hours, and booking",
        "broken": "Website is broken/unreachable: pitch a reliable replacement site",
        "slow_mobile": "Website is slow on mobile: pitch a faster mobile-first rebuild",
    }.get(cls, "Review website quality before outreach")


def make_lead_id(prefix: str, name: str, taken: set[str]) -> str:
    base = f"{prefix}-{slugify(name)}" if prefix else slugify(name)
    base = base.strip("-") or f"{prefix or 'lead'}-unnamed"
    if not base:
        base = "lead"
    lid = base
    n = 2
    while lid in taken:
        lid = f"{base}-{n}"
        n += 1
    taken.add(lid)
    return lid


def build_row(
    place: dict[str, Any],
    *,
    market: dict[str, Any] | None,
    category_hint: str,
    website_class: str,
    website_status: str,
    detail: str,
    venture: str,
    lead_id: str,
    query: str,
) -> dict[str, str]:
    name = ((place.get("displayName") or {}).get("text") or "").strip()
    street, city, state = address_parts(place)
    if not city and market:
        city = market["city"]
    if not state and market:
        state = market["state"]
    rating = place.get("rating")
    reviews = place.get("userRatingCount")
    website = (place.get("websiteUri") or "").strip()
    if website and not re.match(r"^https?://\S+$", website):
        website = ""
    cat = category_for(place, category_hint)
    now = utc_now()
    pid = place.get("id") or ""
    note_bits = [
        f"place_id={pid}" if pid else "",
        f"website_class={website_class}",
        f"check={detail}" if detail else "",
        f"query={query}",
        "source_channel=google_places_api",
    ]
    notes = "; ".join(b for b in note_bits if b).replace("\n", " ").replace("\r", " ")
    priority = {"missing": "P1", "social_only": "P1", "broken": "P2", "slow_mobile": "P2"}.get(website_class, "unranked")
    row = {c: "" for c in COLUMNS}
    row.update({
        "lead_id": lead_id,
        "venture": venture,
        "business_name": name.replace("\n", " "),
        "category": cat,
        "city": city,
        "state": state,
        "address": street,
        "google_rating": "" if rating is None else str(rating),
        "review_count": "" if reviews is None else str(int(reviews)),
        "current_website": website,
        "website_status": website_status,
        "owner_phone": (place.get("nationalPhoneNumber") or "").strip(),
        "contact_source": "google_places_api" + (f" {place['googleMapsUri']}" if place.get("googleMapsUri") else ""),
        "priority_tier": priority,
        "stage": "researched",
        "next_action": "Verify website status and owner contact before drafting outreach",
        "next_action_owner": "sales",
        "brand_offer_angle": offer_angle(website_class),
        "demo_needed": "false",
        "demo_status": "not_needed",
        "est_setup_fee_cents": str(EST_SETUP_CENTS.get(cat, DEFAULT_SETUP_CENTS)),
        "est_mrr_cents": str(EST_MRR_CENTS),
        "closed_setup_fee_cents": "0",
        "closed_mrr_cents": "0",
        "financial_status": "estimated",
        "notes": notes,
        "created_at": now,
        "updated_at": now,
        "updated_by": "systems",
    })
    return row


def atomic_write_csv(path: Path, rows: list[dict[str, str]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, fieldnames=COLUMNS, extrasaction="ignore")
            w.writeheader()
            for r in rows:
                w.writerow({c: r.get(c, "") for c in COLUMNS})
            f.flush()
            os.fsync(f.fileno())
        os.chmod(tmp, 0o644)
        os.replace(tmp, path)
    except Exception:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


def validate_with_pipeline(path: Path) -> tuple[bool, str]:
    proc = subprocess.run(
        [sys.executable, str(PIPELINE_PY), "--csv", str(path), "validate"],
        capture_output=True, text=True, timeout=60,
    )
    return proc.returncode == 0, (proc.stdout + proc.stderr).strip()


# ---------------------------------------------------------------- core

def qualify_places(
    places: list[tuple[dict[str, Any], str, str]],
    args: argparse.Namespace,
    market: dict[str, Any] | None,
    prefix: str,
    index: DedupeIndex,
    counter: dict[str, int],
) -> tuple[list[dict[str, str]], dict[str, int]]:
    stats = {
        "candidates": len(places), "dup_within_run": 0, "not_operational": 0,
        "below_rating": 0, "below_reviews": 0, "dedupe_place_id": 0, "dedupe_phone": 0,
        "dedupe_name_city": 0, "dedupe_lead_id": 0, "website_missing": 0, "website_social_only": 0,
        "website_broken": 0, "website_slow_mobile": 0, "website_live_ok": 0,
        "website_unchecked": 0, "website_psi_unavailable": 0, "qualified": 0,
    }
    rows: list[dict[str, str]] = []
    seen_ids: set[str] = set()
    taken_ids: set[str] = set(index.lead_ids)
    min_rating = Decimal(str(args.min_rating))
    limited_sku = args.sku in ("pro", "ids-only")
    for place, hint, query in places:
        pid = place.get("id") or ""
        if pid and pid in seen_ids:
            stats["dup_within_run"] += 1
            continue
        if pid:
            seen_ids.add(pid)
        status = place.get("businessStatus")
        if status and status != "OPERATIONAL":
            stats["not_operational"] += 1
            continue
        if not limited_sku:
            try:
                rating = Decimal(str(place.get("rating"))) if place.get("rating") is not None else None
            except Exception:
                rating = None
            if rating is None or rating < min_rating:
                stats["below_rating"] += 1
                continue
            reviews = place.get("userRatingCount")
            if reviews is None or int(reviews) < args.min_reviews:
                stats["below_reviews"] += 1
                continue
        name = ((place.get("displayName") or {}).get("text") or "").strip()
        if not name:
            continue
        _, city, _ = address_parts(place)
        if not city and market:
            city = market["city"]
        phone = place.get("nationalPhoneNumber") or ""
        prospective_id = f"{prefix}-{slugify(name)}" if prefix else slugify(name)
        m = index.match(pid, [phone], name, city, prospective_id)
        if m:
            kind = m.split(" ")[0]
            stats[{"place_id": "dedupe_place_id", "phone": "dedupe_phone", "name+city": "dedupe_name_city",
                   "name": "dedupe_name_city", "lead_id": "dedupe_lead_id"}.get(kind, "dedupe_lead_id")] += 1
            log(f"  dedupe: {name} ({city}) [{m}]")
            continue
        if limited_sku:
            cls, wstatus, detail = "unchecked", "unknown", f"--sku {args.sku} does not return websiteUri"
        else:
            cls, wstatus, detail = classify_website(
                (place.get("websiteUri") or "").strip(),
                skip_probe=args.skip_probe,
                skip_psi=args.skip_psi,
                probe_timeout=args.probe_timeout,
                psi_timeout=args.psi_timeout,
                max_psi=args.max_psi_score,
                counter=counter,
            )
        stats[f"website_{cls}"] = stats.get(f"website_{cls}", 0) + 1
        if not limited_sku and cls not in QUALIFYING and not args.include_unqualified:
            continue
        lead_id = make_lead_id(prefix, name, taken_ids)
        row = build_row(
            place, market=market, category_hint=hint, website_class=cls,
            website_status=wstatus, detail=detail, venture=args.venture, lead_id=lead_id, query=query,
        )
        rows.append(row)
        index.remember(pid, phone, name, city, lead_id)
        stats["qualified"] += 1
    return rows, stats


def print_stats(stats: dict[str, int]) -> None:
    log("=== Discovery summary ===")
    for k, v in stats.items():
        log(f"  {k}: {v}")
    dedup = stats["dedupe_place_id"] + stats["dedupe_phone"] + stats["dedupe_name_city"] + stats["dedupe_lead_id"]
    log(f"  dedupe_total_vs_pipeline: {dedup}")


def append_to_pipeline(rows: list[dict[str, str]], pipeline_csv: Path, live: bool) -> int:
    if not rows:
        log("append-pipeline: no rows to import")
        return 0
    fd, tmp = tempfile.mkstemp(prefix="discover_gcp_import_", suffix=".json")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(rows, f)
        cmd = [sys.executable, str(PIPELINE_PY), "--csv", str(pipeline_csv), "bulk-upsert",
               "--updated-by", "systems", "--file", tmp]
        if not live:
            cmd.append("--dry-run")
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
        log(f"append-pipeline ({'LIVE' if live else 'dry-run'}): {(proc.stdout + proc.stderr).strip()}")
        return proc.returncode
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


# ---------------------------------------------------------------- CLI

def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    p = argparse.ArgumentParser(
        prog="discover_leads_gcp.py",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        description=(
            "Discover high-rated local businesses with missing, social-only, broken, or slow mobile\n"
            "websites via Google Places API (New) Text Search + free PageSpeed Insights (mobile).\n"
            "Dedupes against the canonical pipeline and writes a schema-valid 33-column review CSV."
        ),
        epilog=(
            "SKU tradeoff (verified 2026-12-24, Google Maps Platform pricing):\n"
            "  enterprise (default): Text Search Enterprise, $35.00/1,000, 1,000 free/month. Returns\n"
            "      rating, userRatingCount, nationalPhoneNumber, websiteUri -> full qualification,\n"
            "      phone dedupe, and website classification.\n"
            "  pro: Text Search Pro, $32.00/1,000, 5,000 free/month. Returns name, address, types,\n"
            "      businessStatus, googleMapsUri only. NO rating, reviews, phone, or website, so\n"
            "      rating/review filters, phone dedupe, and website checks are skipped; output rows\n"
            "      are unchecked candidates (website_status=unknown) for manual review. Saves only\n"
            "      $3.00 per 1,000 requests versus enterprise.\n"
            "  ids-only: Text Search Essentials (IDs Only), no cost, unlimited. Place IDs only;\n"
            "      useful for connectivity tests, not for lead rows.\n"
            "  enterprise-atmosphere: $40.00/1,000; adds nothing this script needs (review text).\n\n"
            "Examples:\n"
            "  discover_leads_gcp.py --dry-run --market grand-rapids\n"
            "  discover_leads_gcp.py --market dallas --skip-psi\n"
            "  discover_leads_gcp.py --market grand-rapids --append-pipeline        # import dry-run\n"
            "  discover_leads_gcp.py --market grand-rapids --append-pipeline --append-live\n"
        ),
    )
    p.add_argument("--market", choices=sorted(MARKETS), help="Preset market")
    p.add_argument("--query", action="append", default=[], help="Custom text query (repeatable); overrides preset category queries")
    p.add_argument("--sku", choices=["enterprise", "pro", "ids-only", "enterprise-atmosphere"], default="enterprise",
                   help="Places Text Search SKU tier / field set (default: enterprise)")
    p.add_argument("--include-hours", action="store_true", help="Also request places.regularOpeningHours (Enterprise, no SKU change)")
    p.add_argument("--max-pages", type=int, default=MAX_PAGES_LIMIT, help="Max pages per query, 1-3 (20 results/page; default 3)")
    p.add_argument("--min-rating", type=Decimal, default=Decimal("4.0"), help="Minimum Google rating (default 4.0)")
    p.add_argument("--min-reviews", type=int, default=25, help="Minimum review count (default 25)")
    p.add_argument("--max-psi-score", type=int, default=60, help="Mobile PSI performance below this = slow_mobile (default 60)")
    p.add_argument("--skip-psi", action="store_true", help="Skip PageSpeed; reachable sites are treated as live_ok and dropped")
    p.add_argument("--skip-probe", action="store_true", help="Skip website reachability probe and PSI (website_status=unknown)")
    p.add_argument("--include-unqualified", action="store_true", help="Also export live_ok / unchecked / PSI-unavailable websites")
    p.add_argument("--max-budget-usd", type=Decimal, default=Decimal("5.00"), help="Hard stop on worst-case Places cost (default 5.00)")
    p.add_argument("--credits-usd", type=Decimal, default=Decimal("300.00"), help="Credit pool for runs-remaining math (default 300.00)")
    p.add_argument("--venture", default="cash_engine",
                   help="venture column (default cash_engine, the schema value for the Happel Digital cash engine)")
    p.add_argument("--pipeline-csv", default=str(DEFAULT_PIPELINE_CSV), help="Canonical leads.csv for dedupe")
    p.add_argument("--output", help="Output review CSV (default pipeline/discovered_<market>_<YYYY-MM-DD>.csv)")
    p.add_argument("--append-pipeline", action="store_true", help="Send exported rows to pipeline.py bulk-upsert --dry-run")
    p.add_argument("--append-live", action="store_true", help="With --append-pipeline, actually write to leads.csv")
    p.add_argument("--dry-run", action="store_true", help="Plan + cost estimate only; no network, no key, no files written")
    p.add_argument("--mock-places-file", help=argparse.SUPPRESS)  # offline fixture: {"query": [place, ...]}
    p.add_argument("--places-timeout", type=float, default=20.0)
    p.add_argument("--probe-timeout", type=float, default=10.0)
    p.add_argument("--psi-timeout", type=float, default=90.0)
    p.add_argument("--lock-timeout", type=float, default=30.0)
    return p.parse_args(argv)


def acquire_lock(timeout: float):
    LOCK_FILE.parent.mkdir(parents=True, exist_ok=True)
    fh = open(LOCK_FILE, "a+", encoding="utf-8")
    deadline = time.monotonic() + timeout
    while True:
        try:
            fcntl.flock(fh.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
            return fh
        except BlockingIOError:
            if time.monotonic() >= deadline:
                fh.close()
                raise DiscoveryError(f"another discover_leads_gcp.py run holds {LOCK_FILE}", EXIT_LOCKED)
            time.sleep(0.5)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    try:
        if not args.market and not args.query:
            raise DiscoveryError("specify --market and/or --query", EXIT_USAGE)
        if not 1 <= args.max_pages <= MAX_PAGES_LIMIT:
            raise DiscoveryError("--max-pages must be between 1 and 3 (Text Search returns max 60 results)", EXIT_USAGE)
        if args.venture not in ALLOWED_VENTURES:
            raise DiscoveryError(
                f"--venture '{args.venture}' is not allowed by pipeline/SCHEMA.md (allowed: {sorted(ALLOWED_VENTURES)})",
                EXIT_USAGE,
            )
        if args.append_live and not args.append_pipeline:
            raise DiscoveryError("--append-live requires --append-pipeline", EXIT_USAGE)
        if args.max_budget_usd < 0 or args.credits_usd < 0:
            raise DiscoveryError("budget values must be non-negative", EXIT_USAGE)

        market = MARKETS.get(args.market) if args.market else None
        prefix = market["prefix"] if market else ""
        if args.query:
            queries = [("custom", q) for q in args.query]
        else:
            queries = [(cat, tpl.format(label=market["label"])) for cat, tpl in CATEGORY_QUERIES]
        field_mask, billed = build_field_mask(args.sku, args.include_hours)
        market_slug = args.market or "custom"

        log(f"Market: {market_slug} | queries: {len(queries)} | field mask: {field_mask}")
        cost = cost_breakdown(billed, len(queries), args.max_pages, args.credits_usd)
        print_cost(cost, live=not args.dry_run)

        if cost["worst_case_usd"] > args.max_budget_usd:
            raise DiscoveryError(
                f"BUDGET STOP: worst-case {money(cost['worst_case_usd'])} exceeds --max-budget-usd "
                f"{money(args.max_budget_usd)}. Reduce queries/--max-pages or raise the budget explicitly.",
                EXIT_BUDGET,
            )
        log(f"Budget check OK: worst case {money(cost['worst_case_usd'])} <= --max-budget-usd {money(args.max_budget_usd)}")

        out = Path(args.output) if args.output else PIPELINE_DIR / f"discovered_{market_slug}_{local_date()}.csv"
        if args.dry_run:
            for _, q in queries:
                log(f"  would query: {q}")
            log(f"DRY-RUN OK: would write review CSV to {out}")
            return EXIT_OK

        mock = None
        if args.mock_places_file:
            mock = json.loads(Path(args.mock_places_file).read_text(encoding="utf-8"))
        api_key = os.environ.get(PLACES_KEY_ENV, "").strip()
        if mock is None and not api_key:
            raise DiscoveryError(f"{PLACES_KEY_ENV} is not set in the environment", EXIT_CONFIG)
        if billed == "ids-only":
            log("NOTE: ids-only returns place IDs only; no lead rows can be built.")
        if out.resolve() == Path(args.pipeline_csv).resolve():
            raise DiscoveryError("refusing to overwrite the canonical pipeline CSV; use --append-pipeline", EXIT_USAGE)

        lock_fh = acquire_lock(args.lock_timeout)
        try:
            index = DedupeIndex.from_pipeline(Path(args.pipeline_csv))
            counter = {"requests": 0, "psi_requests": 0}
            places: list[tuple[dict[str, Any], str, str]] = []
            for hint, q in queries:
                if mock is not None:
                    found = mock.get(q, [])
                else:
                    found = places_search(q, field_mask, api_key, market, args.max_pages, args.places_timeout, counter)
                log(f"  query '{q}': {len(found)} result(s)")
                places.extend((pl, hint, q) for pl in found)
            rows, stats = qualify_places(places, args, market, prefix, index, counter)
            stats["places_requests_made"] = counter["requests"]
            stats["psi_requests_made"] = counter["psi_requests"]
            actual = Decimal(counter["requests"]) * SKUS[billed]["rate_per_1000"] / Decimal(1000)
            print_stats(stats)
            log(f"Places requests made: {counter['requests']} (gross list cost {money(actual)} before free cap)")

            atomic_write_csv(out, rows)
            ok, msg = validate_with_pipeline(out)
            log(f"Wrote {len(rows)} row(s) to {out}")
            log(f"pipeline.py validate: {msg}")
            if not ok:
                return EXIT_ERROR
            if args.append_pipeline:
                rc = append_to_pipeline(rows, Path(args.pipeline_csv), args.append_live)
                if rc != 0:
                    return EXIT_ERROR
            return EXIT_OK
        finally:
            fcntl.flock(lock_fh.fileno(), fcntl.LOCK_UN)
            lock_fh.close()
    except DiscoveryError as exc:
        warn(f"ERROR: {exc}")
        return exc.code
    except KeyboardInterrupt:
        warn("ERROR: interrupted")
        return 130


if __name__ == "__main__":
    sys.exit(main())
