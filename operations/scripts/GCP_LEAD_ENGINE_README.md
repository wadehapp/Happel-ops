# GCP Lead-Discovery Engine (Places API New + PageSpeed Insights)

**Owner:** Systems Manager (`#ops-systems`)
**Script:** `/workspace/operations/scripts/discover_leads_gcp.py` (stdlib-only Python 3.13, executable)
**GCP project:** `artex-data-crm`
**Output:** review CSV `/workspace/operations/pipeline/discovered_<market>_<YYYY-MM-DD>.csv` (33 canonical columns, validated by `pipeline.py validate`)

The script finds OPERATIONAL local businesses rated >= 4.0 with >= 25 reviews whose website is **missing**, **social/profile-only** (Facebook, Instagram, Yelp, Linktree, Square, business.site, etc.), **broken** (HTTP error, timeout, TLS failure), or **slow on mobile** (PageSpeed mobile performance < 60). It removes anything already in `pipeline/leads.csv` and writes a review CSV. It never writes to `leads.csv` unless you pass both `--append-pipeline --append-live`.

---


## Guardrails (read before the first paid call)

1. **Budget alerts are email-only.** GCP budget alerts only send notification emails. They do **not** stop usage. Wade should set a **daily Places API quota cap** in GCP Console for project **`artex-data-crm`** (Places API (New) → Quotas → Text Search requests per day). That daily quota is the true hard stop. Default to **32 requests/day** (stays inside the 1,000 free monthly Enterprise calls until Wade explicitly approves credit burn), with **200 requests/day ($7.00/day)** as the hard ceiling. The script's `--max-budget-usd` is an extra per-run guard, not a substitute for the Console quota.
2. **Places caching.** **Place IDs can be stored indefinitely.** Avoid bulk indefinite caching of restricted Places fields (names, addresses, phones, ratings, reviews, hours, website). Keep `place_id` as the durable key and refresh other attributes from the live API or from the business's own public pages.

## 1. Wade's setup (about 2 minutes, one time)

1. **Enable the API.** Open <https://console.cloud.google.com/apis/library/places.googleapis.com?project=artex-data-crm>, confirm the project picker shows **artex-data-crm**, and click **Enable**. Make sure this is **Places API (New)**, not the legacy "Places API".
2. **Create a restricted key.** Open <https://console.cloud.google.com/apis/credentials?project=artex-data-crm>, then **Create credentials > API key**. Under **API restrictions**, choose **Restrict key** and select only **Places API (New)**. Save, then copy the key.
3. **Set budget alerts, then set the daily quota cap (the true hard stop).** Open <https://console.cloud.google.com/billing/budgets>, pick the billing account that holds the $300 GCP credits, and create a budget scoped to `artex-data-crm` with alerts at **$50** and **$100**. **GCP budget alerts only send notification emails. They do not cap usage or stop requests.** The true hard stop is a **daily Places API quota cap** that Wade sets in GCP Console for project **`artex-data-crm`**: open <https://console.cloud.google.com/apis/api/places.googleapis.com/quotas?project=artex-data-crm>, select the **Places API (New) > Text Search** requests-per-day quota, and lower it (for example **32 requests/day** default (stays inside the 1,000 free monthly Enterprise calls until Wade explicitly approves credit burn), with **200 requests/day ($7.00/day)** as the hard ceiling). Once that daily quota is used, Google rejects further requests until the next day. Google Maps Platform is not covered by spend-cap budgets, so the daily quota is the control that actually stops spend. The script's own `--max-budget-usd` (default $5.00 per run) is an additional guard. *(Credit eligibility note: Places API (New) is covered by the $300 GCP Free Trial credits; note that GCP trials started on or after Nov 16, 2026 exclude Gemini/Vertex AI/Imagen/Veo services.)*
4. **Save the key as a Grok Bot secret** named `GOOGLE_PLACES_API_KEY`, so it shows up as an environment variable. Never paste it into a file, chat, or commit. The script reads it from the environment only and never prints it.
5. *(Optional but recommended)* Enable the free **PageSpeed Insights API** on `artex-data-crm` and save a key restricted to that API as `PAGESPEED_API_KEY` — or pass `--skip-psi` when running unauthenticated. In our Dec 24 live smoke test, anonymous/keyless PSI calls hit shared-IP `HTTP 429` on 7/7 requests; enabling the free PSI API on `artex-data-crm` or passing `--skip-psi` avoids shared-IP 429s cleanly. When PSI is unavailable, the site is marked `psi_unavailable` and left out of the export unless you pass `--include-unqualified`.

Check readiness without spending anything:
```bash
python3 /workspace/operations/scripts/discover_leads_gcp.py --dry-run --market grand-rapids
```

---

## 2. Verified SKU and pricing (checked 2026-12-24, America/Detroit)

Sources (official Google docs):
- Pricing list: <https://developers.google.com/maps/billing-and-pricing/pricing> (page "Last updated 2026-12-16 UTC")
- Places usage & billing: <https://developers.google.com/maps/documentation/places/web-service/usage-and-billing> ("Last updated 2026-12-18 UTC")
- Text Search (New) field lists: <https://developers.google.com/maps/documentation/places/web-service/text-search>
- Place data fields table: <https://developers.google.com/maps/documentation/places/web-service/data-fields>
- PageSpeed Insights: <https://developers.google.com/speed/docs/insights/v5/get-started> and the v5 discovery document

| Text Search (New) SKU | SKU ID | Free monthly cap (global) | Price / 1,000 (cap to 100,000 events) |
|---|---|---|---|
| Text Search Essentials (IDs Only) | 635D-A9DD-C520 | Unlimited, no cost | $0 |
| Text Search Pro | 4FDA-34B1-A910 | 5,000 | $32.00 |
| **Text Search Enterprise** (default) | E967-44BC-B44D | 1,000 | **$35.00** |
| Text Search Enterprise + Atmosphere | 120C-BEC3-B48F | 1,000 | $40.00 |

Volume discounts apply above 100,000 monthly events. They don't matter at our volume.

**Field to SKU mapping for Text Search (New):**

| Field | Text Search SKU |
|---|---|
| `places.id`, `places.name` (resource name `places/ID`), `nextPageToken` | Essentials (IDs Only) |
| `places.displayName`, `places.formattedAddress`, `places.businessStatus`, `places.types`, `places.googleMapsUri`, `places.addressComponents`, `places.location` | Pro |
| `places.nationalPhoneNumber`, `places.websiteUri`, `places.rating`, `places.userRatingCount`, `places.regularOpeningHours` | Enterprise |
| `places.reviews` | Enterprise + Atmosphere |

A request is billed at the **highest** SKU of any field in its `X-Goog-FieldMask`. The wildcard `*` mask bills at Enterprise + Atmosphere, so the script never uses it.

**Why Enterprise is the default:** rating, review count, phone, and website are all Enterprise fields. Pro costs only $3.00 less per 1,000 requests but returns none of those four, so it can't filter by rating or reviews, can't dedupe by phone, and can't classify websites.

**Billing unit:** each page is one request. Text Search (New) returns at most 20 results per page and 60 per query, so `--max-pages` is capped at 3.

**Old $200 monthly credit:** the Places billing page still mentions a "$200 monthly credit ... until February 28, 2025". That credit has been replaced by the per-SKU monthly no-cost caps above.

**PageSpeed Insights API v5:** `GET https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=...&strategy=mobile&category=performance`. `strategy` accepts `mobile` or `desktop`, and desktop is the default, so the script always passes `strategy=mobile`. The score used is `lighthouseResult.categories.performance.score` x 100. Google's get-started page says the API works with or without a key, and a key is recommended for automated queries. Google publishes no price for it.

---

## 3. Cost per run

Preset markets run **13 queries** (restaurants, taquerias, bakeries, bars, nail/hair salons, barbers, spas, auto repair, landscaping, plumbers, roofing, house cleaning), with up to 3 pages each, so at most **39 requests**.

| Mode | SKU | Max requests | Worst-case cost | Runs within $300 (worst case) |
|---|---|---|---|---|
| default `--sku enterprise` | Text Search Enterprise | 39 | **$1.3650** | 219 |
| `--sku pro` | Text Search Pro | 39 | $1.2480 | 240 |
| `--sku ids-only` | IDs Only | 39 | $0.0000 | unlimited |

Worst case assumes every query returns all 3 pages and that the monthly free cap is already used up. The real cost is usually lower. The Enterprise free cap of 1,000 per month covers about 25 worst-case preset runs.

---

## 4. CLI examples

```bash
S=/workspace/operations/scripts/discover_leads_gcp.py

# Plan + exact cost estimate only (no network, no key, no files)
python3 $S --dry-run --market grand-rapids
python3 $S --dry-run --market dallas
python3 $S --dry-run --market dallas --sku pro

# Live discovery -> review CSV (needs GOOGLE_PLACES_API_KEY)
python3 $S --market grand-rapids
python3 $S --market dallas --skip-psi            # faster: skip PageSpeed
python3 $S --market dallas --query "food trucks in Dallas, TX" --max-budget-usd 1.00

# Review, then import into the canonical pipeline
python3 /workspace/operations/scripts/pipeline.py --csv /workspace/operations/pipeline/discovered_grand-rapids_$(date +%F).csv validate
python3 $S --market grand-rapids --append-pipeline               # bulk-upsert --dry-run only
python3 $S --market grand-rapids --append-pipeline --append-live # writes leads.csv via pipeline.py (locked, snapshotted)

# Or import a reviewed CSV manually
python3 -c "import csv,json,sys; json.dump(list(csv.DictReader(open(sys.argv[1]))), open('/tmp/import.json','w'))"   /workspace/operations/pipeline/discovered_grand-rapids_$(date +%F).csv
python3 /workspace/operations/scripts/pipeline.py bulk-upsert --updated-by systems --file /tmp/import.json --dry-run
```

Exit codes: `0` ok, `1` validation/other error, `2` usage error, `3` missing key or pipeline file, `4` budget stop, `5` lock held by another run, `6` API error.

---

## 5. Output mapping and schema notes

- **`venture=cash_engine`**, not `happel_digital`. `SCHEMA.md` and `pipeline.py` only allow `cash_engine | deadstock | estatescout | other`, and every existing Happel Digital lead uses `cash_engine`. `happel_digital` would fail validation, so the script rejects it.
- `stage=researched`, `updated_by=systems`, `demo_needed=false`, `demo_status=not_needed`, `financial_status=estimated`.
- `contact_source` = `google_places_api <googleMapsUri>`. `notes` includes `place_id=<id>; website_class=<missing|social_only|broken|slow_mobile>; ...; source_channel=google_places_api`.
- `website_status`: missing -> `none`; social_only / broken / slow_mobile -> `weak`; unchecked -> `unknown`.
- `priority_tier`: missing / social_only -> `P1`; broken / slow_mobile -> `P2`.
- Estimates in integer cents align to Accountant-locked pricing tiers: `$1,500` Starter floor (`150000`) for restaurants/bakeries/bars/cafes/barbershops (and default), `$2,000` Growth (`200000`) for nail/hair salons, spas, and home services, and `$2,500` (`250000`) for auto repair. MRR is `9000` (`$90/mo` care retainer). These are estimates for review, not quotes.
- `lead_id`: `gr-<slug>` or `dfw-<slug>`. A numeric suffix is added if the ID is already taken.

## 6. Dedupe and safety

- **Dedupe against `leads.csv`** in this order: (1) `place_id=` recorded in `notes`/`contact_source`, (2) 10-digit US phone from `owner_phone` or `notes` (alternate phones count too), (3) normalized business name + city (accents, punctuation, and `&`/"and" are normalized), (4) generated `lead_id`. Duplicates within the same run are also removed. Counts are printed per match type.
- **Cost guard:** the cost breakdown prints before any paid call, in dry-run and live mode. If the worst-case cost is above `--max-budget-usd` (default $5.00), the script exits 4 before calling the API.
- **Network:** 20 s Places timeout, 10 s website probe, 90 s PSI. Jittered exponential backoff applies only to HTTP 429/5xx and transient network errors. 400/401/403 are never retried.
- **Concurrency and files:** `flock` on `pipeline/.discover_gcp.lock`. Output is written atomically (temp file + fsync + rename), then validated with `pipeline.py validate`. The script refuses to use `leads.csv` as `--output`.
- **Place ID storage & caching rules:** `place_id=<id>` is stored in `notes` for permanent dedupe and future refresh. **Place IDs may be stored indefinitely.** **Do not bulk-cache restricted Places fields indefinitely** (business names, addresses, phone numbers, ratings, reviews, hours, `websiteUri`, and similar Places content). Latitude/longitude may be cached for up to 30 days. Refresh other Place attributes from the live API when a lead is worked, or use facts confirmed from the business's own website or social profiles (those are not Places content). See <https://developers.google.com/maps/documentation/places/web-service/policies>.
- **Keys:** `GOOGLE_PLACES_API_KEY` and optional `PAGESPEED_API_KEY` come from the environment only.
- **Known limits:** sites returning WAF/Cloudflare bot-block or challenge responses (`HTTP 403`, `429`, `520`, `521`, `522`, `523`, or Cloudflare challenge headers/bodies) are classified as `unchecked` (`website_status=unknown`, excluded from qualified leads) rather than `broken`, so multi-location chains behind WAFs do not pollute outreach queues. Keyless PageSpeed Insights calls share an IP quota that frequently returns `HTTP 429`; enable the free PageSpeed Insights API on `artex-data-crm` (`PAGESPEED_API_KEY`) or pass `--skip-psi` when unauthenticated. `--sku pro` exports unchecked candidates (`website_status=unknown`) for manual review.
