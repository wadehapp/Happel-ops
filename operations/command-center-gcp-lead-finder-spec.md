# Command Center — "Find New Leads" (GCP Places + PageSpeed) Technical Spec

**Owner:** Builder (`#product-builds`) · **Written:** Dec 24, 2026 (ET) · **Status:** Spec only — no code shipped, no GCP calls made.
**Target app:** ARTEX Data Command Center (`artex-command-center.apps.grok.bot`, Next.js/TypeScript + Postgres)
**GCP project:** `artex-data-crm` (Wade's $300 free-trial credits)
**Canonical contracts read:** `/workspace/operations/pipeline/leads.csv` (33 columns, 12 rows), `pipeline/SCHEMA.md`, `scripts/pipeline.py`, `BUILDER_PLAYBOOK.md` §5–6.

> **Two corrections to the brief, verified against Google's docs today (sources in §8):**
> 1. **The requested field mask bills at Text Search Enterprise, not Pro.** In Text Search (New), `nationalPhoneNumber`, `websiteUri`, `rating`, `userRatingCount` and `regularOpeningHours` are all **Enterprise** fields. A request is billed at the highest SKU of any field in its mask. Enterprise is fine; **Enterprise + Atmosphere** (`reviews`, photos-heavy atmosphere fields, or `*`) is what we must never trigger.
> 2. **Google's Places terms do not allow a 30-day cache of raw Places results.** Only `place_id` may be stored indefinitely; lat/lng may be cached 30 days. Names, addresses, phones, ratings, etc. may not be pre-fetched, cached or stored (§3.2.3 ToS; Service Specific Terms §15.3). The design below keeps the 3-layer ingestion but makes the raw layer **transient** (purged after 24 h) and persists only `place_id` + data we derive or verify ourselves. See §5.3.

---

## 1. Architecture & Data Flow

```
Command Center UI (CRM tab → "Find New Leads" panel)
   │  POST /api/leads/discover   {market, category, minRating, minReviews, websiteFilter, pages}
   ▼
Next.js server route (server-only; API key never reaches the browser)
   ├─ quota guard (§5) ──► reject 429 if daily/monthly cap hit
   ├─ Google Places API (New)  POST https://places.googleapis.com/v1/places:searchText
   │        └─► raw_place_imports (transient, purge_after = now + 24h)
   ├─ Website health check per result with websiteUri (§2.3)
   │        ├─ HTTP HEAD/GET (status, redirects, HTTPS, viewport meta, generator)
   │        └─ PageSpeed Insights v5 (mobile, performance)  $0
   ├─ Normalize + dedupe + score (§3) ──► staged_lead_candidates  (quarantine_reasons[])
   ▼
Preview table (nothing written to CRM yet)
   │  POST /api/leads/import   {run_id, candidate_ids[], overrides[]}
   ▼
Postgres transaction: staged → leads (INSERT … ON CONFLICT DO NOTHING), lead_quarantine, ingestion_runs
   ▼
CSV sync job (§4.3): leads (csv_synced_at IS NULL) → pipeline.py bulk-upsert → /workspace/operations/pipeline/leads.csv
```

**Source-of-truth rule (no split brain):**
- `leads.csv` stays the canonical pipeline file that Sales, Systems Manager and the Slack dashboard use (`SCHEMA.md` rule 1). The Command Center is a **producer of new rows only**.
- Import writes to Postgres `leads` and enqueues a CSV sync. The sync only **inserts** new `lead_id`s through `pipeline.py bulk-upsert --updated-by builder` (flock, validation, snapshot). It never updates an existing CSV row, so Sales edits (stage, notes, owner contact) are never overwritten.
- Reverse sync (CSV → Postgres) runs before every discover/import: upsert CSV rows into Postgres `leads` keyed on `lead_id`, so dedupe sees leads Sales added by hand.
- If the Command Center host cannot reach `/workspace/operations` (hosted app vs. box), the sync is a pull: a box cron runs `sync_command_center_leads.py`, which calls `GET /api/leads/export?unsynced=1` and pipes the JSON into `pipeline.py bulk-upsert`, then `POST /api/leads/export/ack`. Pull keeps the CSV writer on the box where the lock file lives.

---

## 2. Exact API Contracts & Field Masks

### 2.1 Places Text Search (New)

```http
POST https://places.googleapis.com/v1/places:searchText
Content-Type: application/json
X-Goog-Api-Key: ${GOOGLE_PLACES_API_KEY}
X-Goog-FieldMask: places.id,places.displayName,places.formattedAddress,places.addressComponents,places.nationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount,places.googleMapsUri,places.businessStatus,places.primaryType,places.types,places.regularOpeningHours,nextPageToken
```

```json
{
  "textQuery": "nail salons in Grand Rapids, MI",
  "includedType": "nail_salon",
  "strictTypeFiltering": false,
  "minRating": 4.0,
  "pageSize": 20,
  "regionCode": "US",
  "languageCode": "en",
  "locationBias": { "rectangle": { "low": { "latitude": 42.85, "longitude": -85.80 }, "high": { "latitude": 43.06, "longitude": -85.50 } } }
}
```

- `pageSize` 1–20 (default 20). Page 2/3: repeat the same body with `"pageToken": "<nextPageToken>"`. Text Search returns **at most 60 results across all pages**, so each page is one billed request; cap at 3 pages per search.
- `minRating` accepts 0.0–5.0 in 0.5 steps and rounds up, so send `4.0` and apply the exact `>= 4.0` check ourselves.
- `locationBias` is optional; the market name is already in `textQuery`. If used, it adds no Enterprise field because we don't request `places.location`.
- **Never** send `X-Goog-FieldMask: *`, `places.reviews`, `places.photos`, `places.editorialSummary` or other Atmosphere fields.

Field → Text Search SKU (from Google's Place Data Fields table):

| Field | Text Search SKU |
|---|---|
| `places.id`, `nextPageToken` | Essentials (IDs Only) |
| `displayName`, `formattedAddress`, `addressComponents`, `googleMapsUri`, `businessStatus`, `primaryType`, `types` | Pro |
| `nationalPhoneNumber`, `websiteUri`, `rating`, `userRatingCount`, `regularOpeningHours` | **Enterprise** |
| `reviews`, atmosphere attributes | Enterprise + Atmosphere (excluded) |

**Result: every discovery request is billed as Text Search Enterprise** (1,000 free events/month, then $35.00 per 1,000).

Response (shape):
```json
{
  "places": [{
    "id": "ChIJ...",
    "displayName": { "text": "Jenny's Nails & Spa", "languageCode": "en" },
    "formattedAddress": "6246 28th St SE Ste B, Grand Rapids, MI 49546, USA",
    "addressComponents": [{ "longText": "Grand Rapids", "types": ["locality"] }, { "shortText": "MI", "types": ["administrative_area_level_1"] }],
    "nationalPhoneNumber": "(616) 259-7339",
    "websiteUri": "https://example.com/",
    "rating": 4.5,
    "userRatingCount": 217,
    "googleMapsUri": "https://maps.google.com/?cid=...",
    "businessStatus": "OPERATIONAL",
    "primaryType": "nail_salon",
    "types": ["nail_salon", "beauty_salon"],
    "regularOpeningHours": { "weekdayDescriptions": ["Monday: 9:30 AM – 7:00 PM"] }
  }],
  "nextPageToken": "..."
}
```

**Place Details (New)** `GET https://places.googleapis.com/v1/places/{PLACE_ID}` is **not** used in v1. It is only a refresh path for a stored `place_id` (Details Enterprise is $20.00/1k vs $35.00/1k for Text Search Enterprise, but one Text Search returns up to 20 places, so per-place Details is more expensive for discovery).

### 2.2 Discover route contract

`POST /api/leads/discover` (auth: same session/owner gate as the CRM tab)
```json
// request
{ "market": "gr", "category": "nail_salon", "min_rating": 4.0, "min_reviews": 25,
  "website_filter": ["none", "broken", "dated_mobile"], "max_pages": 1, "include_quarantined": false }
// response
{ "run_id": "uuid", "cached": false, "places_requests_billed": 1, "est_cost_cents": 0,
  "quota": { "day_used": 3, "day_cap": 25, "month_used": 41, "month_cap": 900 },
  "candidates": [{
    "candidate_id": "uuid", "google_place_id": "ChIJ...", "proposed_lead_id": "gr-jennys-nails-spa",
    "business_name": "Jenny's Nails & Spa", "category": "nail_salon", "city": "Grand Rapids", "state": "MI",
    "address": "6246 28th St SE Ste B, Grand Rapids, MI 49546", "phone": "(616) 259-7339",
    "website": null, "website_health": "none", "website_status": "none",
    "google_rating": 4.5, "review_count": 217, "priority_tier": "P1",
    "est_setup_fee_cents": 200000, "est_mrr_cents": 9000,
    "dedupe": { "status": "new" }, "quarantine_reasons": [], "google_maps_uri": "https://maps.google.com/?cid=..."
  }],
  "counts": { "returned": 20, "importable": 11, "quarantined": 6, "duplicate": 3 } }
```

`POST /api/leads/import`
```json
// request
{ "run_id": "uuid", "candidate_ids": ["uuid", "..."], "overrides": [{ "candidate_id": "uuid", "reason": "Wade approved <4.0 test" }] }
// response
{ "inserted": 7, "skipped_duplicate": 1, "quarantined": 0, "csv_sync": "queued", "lead_ids": ["gr-..."] }
```
Import is idempotent: re-posting the same `candidate_ids` inserts nothing new.

### 2.3 Website health check → `website_health` and canonical `website_status`

Canonical `leads.csv.website_status` only allows `none | weak | live_ok | unknown` (`SCHEMA.md`). The finer health label is kept in Postgres and in `notes`.

| Step | Check | Result |
|---|---|---|
| 1 | No `websiteUri` | `none` |
| 2 | Host is a social/placeholder page: `facebook.com`, `instagram.com`, `*.business.site`, `linktr.ee`, `yelp.com` | `none` (no owned site; matches JV Nails, whose `business.site` URL is `none` in the CSV) |
| 3 | `GET` with 10 s timeout, follow ≤5 redirects, desktop UA | DNS failure, TLS error, timeout, 4xx/5xx, or parked-domain markers ("domain is for sale", "coming soon") → `broken` |
| 4 | Final URL is `http://` (no HTTPS) **or** HTML lacks `<meta name="viewport">` **or** PageSpeed mobile performance score < 50 | `dated_mobile` |
| 5 | Otherwise | `ok` |

Mapping to CSV: `none → none`, `broken → weak`, `dated_mobile → weak`, `ok → live_ok`, check failed/timed out → `unknown`.

**PageSpeed Insights API v5** (free; key optional but recommended for automated use):
```http
GET https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https%3A%2F%2Fswautoservice.com%2F&strategy=mobile&category=performance&key=${GOOGLE_PSI_API_KEY}
```
Read `lighthouseResult.categories.performance.score` (0–1; ×100 for the 0–100 score) and `lighthouseResult.audits['viewport']`. PSI takes 5–30 s per URL, so run checks with concurrency 4, a 45 s timeout, and only for results that passed steps 1–3. On PSI error, fall back to the viewport/HTTPS checks and mark `psi_status='error'`.
Reference case: Southwest Auto (`https://swautoservice.com/`, dated static `.html` site, CSV `weak`) should classify as `dated_mobile` → `weak`. Verify on first live run.

---

## 3. Deterministic Lead Scoring & Dedupe

### 3.1 Normalization
- `norm_phone`: digits only; drop leading `1` if 11 digits; valid if 10 digits, else NULL.
- `norm_name`: lowercase, NFKD, strip accents, `&` → ` and `, drop punctuation, collapse whitespace.
- `norm_domain`: lowercase host of `websiteUri`, strip `www.`; NULL for social/placeholder hosts.

### 3.2 Natural key & duplicate detection (in order; first hit wins)
1. `google_place_id` equals `leads.google_place_id` → `duplicate_place_id`.
2. `norm_phone` equals `norm_phone(leads.owner_phone)` → `duplicate_phone`.
3. `norm_domain` equals `norm_domain(leads.current_website)` → `duplicate_domain`.
4. `norm_name` + lowercase city equals an existing lead's → `duplicate_name_city`.
5. Proposed `lead_id` already exists with a different place → `lead_id_collision` (quarantine for human review; do not auto-suffix, because Sales may have created that ID by hand).

Duplicates are shown greyed out in the preview and never imported.

### 3.3 `lead_id` slug generator
`lead_id = <market_prefix>-<slug>`, matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`.

- **Market prefix** comes from the selected market, not the city: `gr` = Grand Rapids metro (includes Wyoming, Kentwood — Southwest Auto in Wyoming is `gr-southwest-auto-service`), `dfw` = Dallas–Fort Worth (Rayo's in Dallas is `dfw-rayos-taqueria`).
- **Slug:** lowercase → NFKD/strip accents → delete `'’.,` → replace every other non-alphanumeric run (`&`, spaces, `-`) with one `-` → trim `-`.
- Check against current IDs: "Jenny's Nails & Spa" → `gr-jennys-nails-spa` ✓, "Rayo's Taqueria" → `dfw-rayos-taqueria` ✓. Known exceptions that were hand-shortened: "D'Vine Nails & Spa - Downtown" → `gr-dvine-nails-downtown` (generator: `gr-dvine-nails-spa-downtown`), "Alger Heights Barber & Styling" → `gr-alger-heights-barber`, "Southwest Auto Service and Auto Wash" → `gr-southwest-auto-service`. Those already exist and are caught by dedupe (§3.2 steps 2–4) before a new ID is proposed.

### 3.4 Automatic quarantine rules
A candidate with any reason goes to `lead_quarantine` unless a human override with a reason is supplied at import.

| Reason code | Rule |
|---|---|
| `closed` | `businessStatus` ≠ `OPERATIONAL` (`CLOSED_TEMPORARILY`, `CLOSED_PERMANENTLY`) or missing |
| `chain_franchise` | `norm_name` matches the chain list (e.g. Great Clips, Supercuts, Sport Clips, Domino's, Subway, McDonald's, Taco Bell, Jiffy Lube, Midas, Meineke, Firestone, Valvoline, Christian Brothers, Regis, Massage Envy) or name ends in `#<number>` |
| `low_rating` | `rating` < 4.0 (or missing) |
| `low_reviews` | `userRatingCount` < 25 (or missing) |
| `out_of_market` | state/city not in the selected market's allowed cities |
| `website_ok` | `website_health = ok` and the website filter excludes healthy sites |
| `duplicate_*`, `lead_id_collision` | §3.2 |
| `missing_name` | empty `displayName` |

### 3.5 Priority tier (deterministic)
- **P1:** `website_status ∈ {none, weak}` AND `rating ≥ 4.5` AND `review_count ≥ 200` AND market = `gr`.
- **P2:** `website_status ∈ {none, weak}` AND `rating ≥ 4.0` AND `review_count ≥ 25`.
- **P3:** everything else that is importable.
- Back-test on the 12 current rows: reproduces 11/12 tiers; the one miss is JV Nails & Spa (4.3 stars, 295 reviews, hand-ranked P1). Tier is a suggestion; Sales can re-rank after import.

### 3.6 Default estimates (integer cents, from current CSV medians)
| category | `est_setup_fee_cents` | `est_mrr_cents` |
|---|---|---|
| `nail_salon` | 200000 | 9000 |
| `restaurant` | 150000 | 9000 |
| `barbershop` | 140000 | 9000 |
| `auto_repair` | 250000 | 9000 |
| other / unknown | 150000 | 9000 |

---

## 4. Postgres DDL & `leads.csv` Sync Contract

### 4.1 DDL
```sql
-- Canonical leads: add Places linkage (IDs stored as TEXT)
ALTER TABLE leads ADD COLUMN IF NOT EXISTS google_place_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS leads_google_place_id_uq ON leads (google_place_id) WHERE google_place_id IS NOT NULL;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS website_health TEXT
  CHECK (website_health IN ('none','broken','dated_mobile','ok','unknown'));
ALTER TABLE leads ADD COLUMN IF NOT EXISTS psi_mobile_score SMALLINT CHECK (psi_mobile_score BETWEEN 0 AND 100);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS source_run_id UUID;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS csv_synced_at TIMESTAMPTZ;

-- Audit log, one row per discover or import
CREATE TABLE IF NOT EXISTS ingestion_runs (
  run_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind              TEXT NOT NULL CHECK (kind IN ('discover','import','csv_sync','purge')),
  requested_by      TEXT NOT NULL,
  market            TEXT,
  category          TEXT,
  query_hash        TEXT,            -- sha256 of normalized request (cache key)
  request_params    JSONB NOT NULL DEFAULT '{}'::jsonb,  -- our inputs only, no Places content
  places_requests   INTEGER NOT NULL DEFAULT 0,
  places_sku        TEXT,            -- 'text_search_enterprise'
  psi_requests      INTEGER NOT NULL DEFAULT 0,
  est_cost_cents    INTEGER NOT NULL DEFAULT 0 CHECK (est_cost_cents >= 0),
  rows_returned     INTEGER NOT NULL DEFAULT 0,
  rows_staged       INTEGER NOT NULL DEFAULT 0,
  rows_quarantined  INTEGER NOT NULL DEFAULT 0,
  rows_duplicate    INTEGER NOT NULL DEFAULT 0,
  rows_imported     INTEGER NOT NULL DEFAULT 0,
  status            TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running','succeeded','failed','rejected_quota')),
  error             TEXT,
  started_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at       TIMESTAMPTZ
);

-- RAW layer: transient. Holds Places content only long enough to stage + preview.
CREATE TABLE IF NOT EXISTS raw_place_imports (
  raw_id        BIGSERIAL PRIMARY KEY,
  run_id        UUID NOT NULL REFERENCES ingestion_runs(run_id) ON DELETE CASCADE,
  page_no       SMALLINT NOT NULL CHECK (page_no BETWEEN 1 AND 3),
  payload       JSONB NOT NULL,
  payload_sha256 TEXT NOT NULL,
  fetched_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  purge_after   TIMESTAMPTZ NOT NULL DEFAULT now() + interval '24 hours',
  UNIQUE (run_id, page_no)
);

-- STAGED layer: normalized candidates for preview (also transient Places content)
CREATE TABLE IF NOT EXISTS staged_lead_candidates (
  candidate_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id              UUID NOT NULL REFERENCES ingestion_runs(run_id) ON DELETE CASCADE,
  google_place_id     TEXT NOT NULL,
  proposed_lead_id    TEXT NOT NULL,
  business_name       TEXT NOT NULL,
  category            TEXT,
  city                TEXT,
  state               CHAR(2),
  address             TEXT,
  phone               TEXT,
  norm_phone          TEXT,
  website             TEXT,
  norm_domain         TEXT,
  website_health      TEXT CHECK (website_health IN ('none','broken','dated_mobile','ok','unknown')),
  website_status      TEXT NOT NULL DEFAULT 'unknown' CHECK (website_status IN ('none','weak','live_ok','unknown')),
  psi_mobile_score    SMALLINT,
  google_rating       NUMERIC(2,1),
  review_count        INTEGER,
  business_status     TEXT,
  primary_type        TEXT,
  google_maps_uri     TEXT,
  priority_tier       TEXT NOT NULL DEFAULT 'unranked' CHECK (priority_tier IN ('P1','P2','P3','unranked')),
  est_setup_fee_cents INTEGER NOT NULL DEFAULT 0 CHECK (est_setup_fee_cents >= 0),
  est_mrr_cents       INTEGER NOT NULL DEFAULT 0 CHECK (est_mrr_cents >= 0),
  dedupe_status       TEXT NOT NULL DEFAULT 'new',
  quarantine_reasons  TEXT[] NOT NULL DEFAULT '{}',
  imported_lead_id    TEXT,
  purge_after         TIMESTAMPTZ NOT NULL DEFAULT now() + interval '24 hours',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (run_id, google_place_id)
);

-- QUARANTINE: durable record keyed by place_id (storable indefinitely) + our reason codes
CREATE TABLE IF NOT EXISTS lead_quarantine (
  quarantine_id     BIGSERIAL PRIMARY KEY,
  google_place_id   TEXT NOT NULL,
  run_id            UUID REFERENCES ingestion_runs(run_id),
  reasons           TEXT[] NOT NULL,
  override_reason   TEXT,
  overridden_by     TEXT,
  resolved_lead_id  TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (google_place_id, run_id)
);

-- Place-ID memory: lets repeat searches skip re-scoring and flag already-seen places
CREATE TABLE IF NOT EXISTS place_id_registry (
  google_place_id   TEXT PRIMARY KEY,
  lead_id           TEXT,
  last_decision     TEXT NOT NULL CHECK (last_decision IN ('imported','quarantined','duplicate','skipped')),
  first_seen_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Cost ledger (integer cents)
CREATE TABLE IF NOT EXISTS api_cost_ledger (
  cost_id         BIGSERIAL PRIMARY KEY,
  run_id          UUID REFERENCES ingestion_runs(run_id),
  provider        TEXT NOT NULL DEFAULT 'google_cloud',
  sku             TEXT NOT NULL,
  billable_events INTEGER NOT NULL,
  list_cost_cents INTEGER NOT NULL CHECK (list_cost_cents >= 0),  -- cost at list price
  est_cost_cents  INTEGER NOT NULL CHECK (est_cost_cents >= 0),   -- 0 while inside monthly free cap
  recorded_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
```
If the deployed `leads` table uses different column names, map to the 33 CSV columns; the additions above are the only required changes.

### 4.2 Import upsert (idempotent, insert-only)
```sql
INSERT INTO leads (lead_id, venture, business_name, category, city, state, address, google_rating, review_count,
  current_website, website_status, owner_phone, contact_source, priority_tier, stage, next_action, next_action_owner,
  demo_needed, demo_status, est_setup_fee_cents, est_mrr_cents, closed_setup_fee_cents, closed_mrr_cents,
  financial_status, notes, google_place_id, website_health, psi_mobile_score, source_run_id, updated_by)
SELECT proposed_lead_id, 'cash_engine', business_name, category, city, state, address, google_rating, review_count,
  website, website_status, phone, 'Google Places API (New) ' || coalesce(google_maps_uri, ''), priority_tier, 'new',
  'Sales review new Places lead and qualify', 'sales', false, 'not_needed',
  est_setup_fee_cents, est_mrr_cents, 0, 0, 'estimated',
  'Imported via Find New Leads; website_health=' || website_health || coalesce('; psi_mobile=' || psi_mobile_score, ''),
  google_place_id, website_health, psi_mobile_score, run_id, 'builder'
FROM staged_lead_candidates
WHERE run_id = $1 AND candidate_id = ANY($2)
  AND (cardinality(quarantine_reasons) = 0 OR candidate_id = ANY($3))  -- $3 = overridden ids
  AND dedupe_status = 'new'
ON CONFLICT (lead_id) DO NOTHING;
```
The partial unique index on `google_place_id` also blocks a second row for the same place under a different `lead_id`; catch that unique violation and record `duplicate_place_id`.

### 4.3 CSV export mapping (all 33 columns, exact order)

| # | Column | Value on import |
|---|---|---|
| 1 | `lead_id` | `proposed_lead_id` |
| 2 | `venture` | `cash_engine` |
| 3 | `business_name` | Places `displayName.text` |
| 4 | `category` | selected category (`restaurant`, `nail_salon`, `barbershop`, `auto_repair`, …) |
| 5 | `city` | `locality` from `addressComponents`, else parsed from `formattedAddress` |
| 6 | `state` | `administrative_area_level_1` short text |
| 7 | `address` | `formattedAddress` without trailing `, USA` |
| 8 | `google_rating` | `rating` (1 decimal) |
| 9 | `review_count` | `userRatingCount` |
| 10 | `current_website` | `websiteUri` (blank if social/placeholder → keep URL in notes) |
| 11 | `website_status` | mapped per §2.3 |
| 12 | `owner_name` | blank (never guessed) |
| 13 | `owner_email` | blank |
| 14 | `owner_phone` | `nationalPhoneNumber` |
| 15 | `contact_source` | `Google Places API (New)` + `googleMapsUri` |
| 16 | `priority_tier` | §3.5 |
| 17 | `stage` | `new` |
| 18 | `next_action` | `Sales review new Places lead and qualify` |
| 19 | `next_action_owner` | `sales` |
| 20 | `last_contacted_at` | blank |
| 21 | `brand_offer_angle` | blank (Marketing fills) |
| 22 | `demo_needed` | `false` |
| 23 | `demo_status` | `not_needed` |
| 24 | `demo_url` | blank |
| 25 | `est_setup_fee_cents` | §3.6 |
| 26 | `est_mrr_cents` | `9000` |
| 27 | `closed_setup_fee_cents` | `0` |
| 28 | `closed_mrr_cents` | `0` |
| 29 | `financial_status` | `estimated` |
| 30 | `notes` | `Imported via Find New Leads run <id>; website_health=<…>; psi_mobile=<…>` (single line) |
| 31 | `created_at` | stamped by `pipeline.py` |
| 32 | `updated_at` | stamped by `pipeline.py` |
| 33 | `updated_by` | `builder` |

Sync procedure: select Postgres rows `WHERE csv_synced_at IS NULL` → drop any `lead_id` already in CSV (insert-only) → `python3 /workspace/operations/scripts/pipeline.py bulk-upsert --updated-by builder --file <json>` → `pipeline.py validate` → set `csv_synced_at`. Reconcile check: count of Command-Center-imported leads in Postgres = count of those `lead_id`s in CSV.

---

## 5. Cost & Quota Guardrails ($300 GCP Credits)

### 5.1 Verified pricing (Google Maps Platform global pricing list, checked Dec 24, 2026)

| SKU | Free monthly cap | Price per 1,000 (first 100k) |
|---|---|---|
| Text Search Essentials (IDs Only) | Unlimited | $0 |
| Text Search Pro | 5,000 | $32.00 |
| **Text Search Enterprise** (our mask) | **1,000** | **$35.00** |
| Text Search Enterprise + Atmosphere (avoid) | 1,000 | $40.00 |
| Place Details Enterprise | 1,000 | $20.00 |
| PageSpeed Insights API v5 | No charge listed; quota-limited (third-party guides cite 25,000/day, 400/100 s — confirm on the Quotas tab) | $0 |

Each Text Search **page** is one billable event, so a 3-page search = 3 events = up to 60 places.

### 5.2 Server-side caps (env, enforced before any Google call)
| Variable | Default | Meaning |
|---|---|---|
| `PLACES_MAX_RESULTS_PER_QUERY` | `20` | `pageSize`; hard max 20 |
| `PLACES_MAX_PAGES_PER_SEARCH` | `3` | ≤60 results |
| `PLACES_MAX_QUERIES_PER_DAY` | `25` | billed page requests per day (ET day) |
| `PLACES_MAX_QUERIES_PER_MONTH` | `900` | stays under the 1,000 free Enterprise events |
| `PSI_MAX_CHECKS_PER_DAY` | `300` | website audits |

- Count from `ingestion_runs.places_requests` (sum for today / this calendar month). Over cap → HTTP 429 `rejected_quota`, logged.
- Worst case at defaults: 900 Enterprise events/month < 1,000 free → **$0**. If the cap is raised past 1,000, cost = (events − 1,000) × $0.035; 5,000 events ≈ $140, still inside $300.
- Log every run to `api_cost_ledger`; monthly roll-up can feed `finance/expense_ledger.csv` (`vendor=Google Cloud`, `category=api`) if any billable spend occurs.

### 5.3 Caching — compliance-adjusted
The brief asked for a 30-day raw cache. Google's Places policy forbids storing Places content other than `place_id` (and lat/lng for 30 days), so:
- **Transient raw/staged:** `raw_place_imports` and `staged_lead_candidates` live only for preview + import; an hourly job deletes rows past `purge_after` (24 h) and logs a `purge` run.
- **Repeat-search reuse window:** an identical `query_hash` within **60 minutes** reuses the transient staged rows ($0, no Google call). Beyond that, the search re-runs inside the free cap.
- **Durable:** `place_id_registry` keeps `google_place_id` + our decision; imported leads keep `google_place_id`.
- **Open decision for Wade:** imported CRM rows contain Places-sourced name/address/phone/rating. Options: (a) keep them as working prospect records and refresh/verify from the business's own site or a call before outreach, or (b) ask Google Sales about licensing. Flagged, not blocking for the spec; worth a quick terms review before scaling volume.

---

## 6. 2-Minute GCP Enablement Checklist (Wade)

1. Open [Google Cloud Console](https://console.cloud.google.com/) → select project **`artex-data-crm`**. Confirm billing is linked to the free-trial account.
2. **APIs & Services → Library** → search **"Places API (New)"** → **Enable**. (Do **not** enable the legacy "Places API".) Optionally enable **"PageSpeed Insights API"**.
3. **APIs & Services → Credentials → Create credentials → API key.** Name it `command-center-places`.
4. Edit the key → **API restrictions → Restrict key** → select **Places API (New)** (+ **PageSpeed Insights API** if enabled) → Save. Leave application restriction as **None** or **IP** only if the host has static egress IPs (server-side calls).
5. **Billing → Budgets & alerts → Create budget**: scope `artex-data-crm`, amount **$25**, alerts at 50% / 90% / 100%; optionally a second **$50** budget. Add Wade's email.
6. **APIs & Services → Places API (New) → Quotas**: optionally set a daily request quota (e.g. 50/day) as a second hard ceiling.
7. Give the key to Builder through the **Grok Build Secrets** card as `GOOGLE_PLACES_API_KEY` (and `GOOGLE_PSI_API_KEY` if separate). **Never paste it into Slack, chat, the repo, or a CSV.**

---

## 7. Command Center UI Wireframe Spec (Midnight Cobalt)

Tokens: canvas Obsidian Navy `#0A101C`, panel Midnight Surface `#10192B`, hover Elevated Navy `#152033`, divider Slate Hairline `#24344F`, text Cool White `#EEEFEF`, secondary Cool Mist `#A7B4C9`, CTA Signal Cobalt `#4285F4` with Obsidian Navy label, light mode CTA Deep Cobalt `#1B4FBF`.

```
┌ CRM ─ Find New Leads ───────────────────────────────────────────────┐
│ Market [Grand Rapids (gr) ▾]  Category [Nail salon ▾]               │
│ Min rating [4.0 ▾]  Min reviews [25]  Pages [1 ▾]                   │
│ Website: [✓ No website] [✓ Broken] [✓ Slow mobile] [ ] Healthy      │
│ [ Find Leads ]   Quota today 3/25 · month 41/900 · est. cost $0.00  │
├─────────────────────────────────────────────────────────────────────┤
│ ☐ │ Business            │ City        │ ★ / Rev │ Phone        │ Web │ Tier │ Setup │ Status      │
│ ☑ │ Jenny's Nails & Spa │ Grand Rapids│ 4.5/217 │ (616) 259-… │ none│ P1   │ $2,000│ New         │
│ ☐ │ Example Chain #12   │ Wyoming     │ 4.2/88  │ (616) …     │ ok  │ P3   │ $1,500│ Quarantined: chain_franchise │
│ ☐ │ Touch Nails & Spa   │ Grand Rapids│ 4.7/834 │ (616) …     │ none│ P1   │ $2,500│ In CRM      │
├─────────────────────────────────────────────────────────────────────┤
│ [ Show quarantined (6) ]            [ Import Selected to CRM (7) ]  │
│ Google Maps attribution logo (required when showing Places data)    │
└─────────────────────────────────────────────────────────────────────┘
```

- Panel lives in the CRM tab; collapsed by default.
- Results sorted P1 → P3, then review_count desc. Quarantined and duplicate rows are unchecked and disabled unless "Show quarantined" is on; overriding requires typing a reason.
- **Import Selected to CRM** creates `stage='new'` leads only. It **never sends outreach**, never creates drafts, and never contacts anyone. Toast: "7 leads added to CRM as new · CSV sync queued".
- Mobile (390 px): filters stack vertically; table becomes cards with a checkbox, name, tier chip, website chip.
- Empty/error states: quota exhausted (show reset time), key missing ("Places API not enabled yet — see setup checklist"), zero results.
- Show Google Maps attribution per Places policy when displaying Places data without a map.

---

## 8. Sources (checked Dec 24, 2026)
- Places API Usage and Billing: https://developers.google.com/maps/documentation/places/web-service/usage-and-billing
- Place Data Fields (New), field → SKU: https://developers.google.com/maps/documentation/places/web-service/data-fields
- Text Search (New), request params, 60-result max: https://developers.google.com/maps/documentation/places/web-service/text-search
- Core services pricing list: https://developers.google.com/maps/billing-and-pricing/pricing
- Places policies (no caching except place_id): https://developers.google.com/maps/documentation/places/web-service/policies
- Service Specific Terms §15.3: https://cloud.google.com/maps-platform/terms/maps-service-terms
- PageSpeed Insights API get started: https://developers.google.com/speed/docs/insights/v5/get-started
