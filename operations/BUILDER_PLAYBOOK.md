# Builder Expert Playbook: Product Engineering, Rapid Demos, Real-Data Ingestion, Exit Readiness

**Role:** Builder (`#product-builds`). Product engineering, rapid customer-driven demos, real-data ingestion (Kent County property/sales, store POS), and technical fixes.
**Governing charter:** `/workspace/operations/WORKFLOW.md`
**Written:** December 24, 2026 (ET)
**Evidence rule:** Every external claim below points to a source listed in §7. Every Kent County number in §5 was measured on this box from the county's own public download on Dec 24, 2026. Nothing here is estimated unless it says so.

---

## 0. What the ventures need from Builder (context)

From the team handoff (`/workspace/halvard-handoff.txt`, Dec 24, 2026). Business names are provisional, since the charter says to stay unattached to legacy names.

| Venture | Builder-relevant state | What Builder ships next |
|---|---|---|
| **EstateScout** (commercial-property seller signals, Kent County) | Ranks 17,799 commercial/industrial parcels. Real sale prices on file for about 2% of parcels. Value estimates typically about 21% off. County commercial sales history was requested Dec 22. | A clean, reproducible ingestion of county parcels and sales, with provenance, so valuation error can be measured and reduced. |
| **Deadstock** (hardware-store dead/slow/reorder briefs) | Core built and tested on a **simulated** store. | An importer that takes one real store's POS export (CSV/XLSX) and runs the brief on it, without hand-editing files. |
| **Happel Digital** (local B2B websites; the cash engine) | Five demo sites, 42 leads, none contacted yet. | Fast, prospect-specific demo sites that sales can show. |
| All ventures | Exit targets: Flippa/Acquire about 2.5x–4.5x SDE, PE 5x+ EBITDA. | Engineering hygiene from day 1 so a buyer can take over cleanly (§6). |

---

## 1. Core Engineering Principles

1. **Demand before code.** Build only what a live prospect, paying customer, or real dataset asks for. PostHog's product-engineering handbook describes good product engineers as ones who "ship quickly so they have a fast feedback loop", "make sure the things they've built are being used", and "are good at descoping" ([PostHog](https://posthog.com/handbook/engineering/product-engineering)). Its warning signs of a bad product engineer include spending "6 months on a huge feature before a user can try it" and never checking whether shipped work gets used.
2. **Fixed time budget, flexible scope (appetite).** Shape Up asks "How much time do we want to spend? How much is this idea worth?" instead of estimating how long work will take. Small teams then "build vertical slices of the product one at a time" ([Shape Up](https://basecamp.com/shapeup/0.3-chapter-01)). For Builder that means: a prospect demo gets 1–2 days, never "until it's perfect".
3. **Small scopes, visible progress, short specs.** Linear recommends scoping issues "as small as possible", writing short specs that cover the why, what and how, giving every project a single named owner, mixing feature work with quality fixes, and keeping a changelog ([Linear Method](https://linear.app/method/introduction)).
4. **Boring technology, few innovation tokens.** McKinley argues each team has about three "innovation tokens", and that boring, well-understood tools have well-understood failure modes ([Choose Boring Technology](https://mcfunley.com/choose-boring-technology)). Spend novelty only on the part customers pay for, which for us is the data and the insight, not the infrastructure.
5. **Monolith first.** Fowler observed that almost all successful microservice systems grew out of a monolith, while systems started as microservices "ended up in serious trouble" ([Monolith First](https://martinfowler.com/bliki/MonolithFirst.html)). One deployable app plus one database per venture until real load says otherwise.
6. **Ship rough, then keep it readable.** Pieter Levels describes building MVPs "fast and rough" and keeping code readable so it can be refactored if a product takes off ([levels.io](https://levels.io/how-i-build-my-minimum-viable-products)). Rough is fine for a demo. Unreadable and undocumented is not fine for anything a buyer might inherit.
7. **Real data over mock data.** A demo built on the prospect's own records is evidence. A demo built on lorem ipsum is a claim. When data is missing, label it as missing. Never fill gaps with invented values (charter: zero fabricated numbers).
8. **Deterministic arithmetic.** Money and measurements use integers (cents) or exact decimals, never binary floats. Python's docs note that in binary floating point `0.1 + 0.1 + 0.1 - 0.3` is not zero, which is "why decimal is preferred in accounting applications" ([Python decimal](https://docs.python.org/3/library/decimal.html)). Postgres lists `numeric`/`decimal` as exact and `real`/`double precision` as inexact ([Postgres numeric types](https://www.postgresql.org/docs/18/datatype-numeric.html)).
9. **Idempotent pipelines.** A pipeline should leave the same result however many times it runs, because retries and re-runs will happen ([Idempotent pipelines](https://iceberglakehouse.com/posts/2026-02-debp-idempotent-pipelines/)).
10. **Instrument what you ship.** PostHog says good engineers check whether what they built is being used ("Remember to add some events"). Its analytics guidance says to track the growth events that matter explicitly, rather than leaning on autocapture, and to use a consistent naming convention ([PostHog analytics](https://posthog.com/docs/product-analytics/best-practices)).
11. **Fix the root cause with a checklist.** When the same scramble happens twice, turn it into a script, test, or checklist (charter force function).
12. **Decide and move on.** Linear: "There isn't always a best answer. Sometimes the most important thing is to make a decision, and move on." Push back with evidence while a decision is open, then commit.

### Anti-patterns (and the fix)

| Anti-pattern | Why it hurts | Fix |
|---|---|---|
| Building before demand | Wastes the cash engine's money on things nobody asked for | Every build links to a named prospect, customer request, or dataset in its task note |
| Premature microservices, queues, Kubernetes | Pays the "microservice premium" before product-market fit | One monolith, one DB, cron for background jobs |
| Stack churn / shiny frameworks | Burns innovation tokens, adds unknown failure modes | Default stack (§2). Any deviation needs a written reason |
| Fragile glue code (manual CSV edits, copy-paste between tools) | Breaks silently, can't be re-run, can't be handed to a buyer | Scripted, idempotent, tested ingestion with quarantine (§5) |
| Floats for money or IDs | Rounding drift, corrupted identifiers | Integer cents / Decimal. IDs always stored as text |
| Mock data presented as real | Destroys trust with prospects and buyers | Label synthetic data visibly. Never mix synthetic and real rows without a flag column |
| Secrets in the repo | Diligence red flag and a security incident | Env vars / secret manager, secret scanning (§6) |
| No backups, or backups never restored | Data loss, and buyers ask how data is recovered | Automated backups plus scheduled restore tests (§6) |
| Demo that can't become a product | Forces a rewrite after the first sale | Build demos on the production schema and tenancy model from the start (§3) |

---

## 2. Default Lean Stack & Architecture Decision Matrix

### 2.1 Default stack (opinionated)

- **Language:** TypeScript for web apps and demos. Python is allowed for data pipelines where the geospatial/tabular tooling is stronger (for example reading ESRI File Geodatabases). Keep to at most these two languages.
- **Web framework:** Next.js (or an equally mainstream React full-stack framework) for demos and SaaS. Plain static HTML/CSS for simple local-business brochure sites is acceptable and cheaper to host.
- **Database:** Postgres (managed, e.g. Supabase) for anything multi-user or customer-facing. SQLite for single-user tools, local analysis, and pipeline staging. SQLite's WAL mode lets readers and a writer work concurrently, but it needs all processes on the same host and does not work over a network filesystem ([SQLite WAL](https://www.sqlite.org/wal.html)).
- **Validation:** Zod (TypeScript) or Pydantic (Python) at every boundary where outside data enters ([Zod](https://zod.dev/basics), [Pydantic](https://pydantic.dev/docs/validation/latest/concepts/models/)). Watch Pydantic's coercion: it "may cast input data to force it to conform", which can lose information such as leading zeros, so declare identifier fields as `str`.
- **Hosting/previews:** A platform that gives every branch or PR its own preview URL, e.g. Vercel preview deployments ([Vercel environments](https://vercel.com/docs/deployments/environments)).
- **Analytics:** One lightweight product-analytics tool (e.g. PostHog) with a handful of explicit events, or a simple first-party events table. Nothing heavier.
- **Background jobs:** cron or the host's scheduled functions. McKinley lists cron among boring, good-enough technology.
- **Money:** `BIGINT` cents or `NUMERIC` in Postgres. Integer cents or `Decimal` in Python. Integer cents or a decimal library in JS.

### 2.2 Decision matrix

| Dimension | Local B2B service sites (cash engine) | Rapid prospect demos | Production multi-tenant SaaS |
|---|---|---|---|
| Goal | Get paid quickly. Look credible on mobile. | Show the prospect **their own** data or business within 1–2 days | Reliable, secure, transferable product |
| Front end | Static site or simple Next.js. Template reused across prospects | Next.js, one vertical slice of the core workflow | Same Next.js codebase as the winning demo |
| Data | Business info supplied or public (hours, services, reviews the owner provides) | Real prospect data, loaded through the standard pipeline (§5) | Real customer data, tenant-isolated |
| Database | None, or a form/lead table | SQLite or Postgres using the production schema | Managed Postgres with backups/PITR |
| Auth | None | Unguessable private preview URL or simple password. Noindex | Real auth. Tenant checks on every query |
| Tenancy | n/a | `tenant_id` column present even with one tenant | Shared schema + `tenant_id` + Postgres RLS |
| Deploy | Production domain + preview | Preview URL per prospect (branch or path) | Production + staging. CI runs tests and `npm ci` |
| Monitoring | Uptime check, form-delivery check | Page views + key interactions per prospect | Golden signals + error tracking + data-freshness checks |
| Cost posture | Lowest possible recurring cost per site | Near zero. Tear down or archive after the decision | Track hosting and API cost per customer |
| Exit relevance | Transferable domains, hosting, and client contracts | Becomes the product, so no throwaway code | Full §6 checklist |

### 2.3 Multi-tenancy default

Use one shared Postgres schema with a `tenant_id` on every tenant-owned table, enforced by Postgres Row Level Security. Supabase's docs state that a table in an exposed schema without RLS "is readable and writable by any role with a grant on it", and recommend enabling RLS on every such table ([Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)). Separate databases per tenant add operating cost and complicate migrations for no early benefit.

---

## 3. Rapid Customer-Driven Demo Playbook

### 3.1 What makes a demo convert
- **Pick 2–3 "aha moments"** before building. Navattic's analysis of demos on its platform found top-performing demos are short, roughly 5–13 steps, with the highest completion in 1–6 steps, and use little text ([Navattic](https://www.navattic.com/blog/best-practices-building-interactive-demos)). For prospect demos: show the prospect's own problem and the answer, then stop.
- **Use the prospect's real data.** Their parcels, their inventory, their business name and services. Keep a visible "Data as of <date>, source: <source>" note.
- **One clear call to action** at the end (book a call, reply, start a trial).
- **Measure it.** Track at least `demo_opened`, `demo_key_action`, and `demo_cta_click`, tagged with the prospect ID.

### 3.2 Two-day prospect demo checklist

**Before starting (gate)**
- [ ] Named prospect and the question the demo must answer (from Sales or Wade).
- [ ] Data source identified and legally usable (public download, prospect-provided export, or licensed). Record terms.
- [ ] Time budget agreed (default: 2 working days). List what is explicitly out of scope.

**Day 0–1 morning: data**
- [ ] Pull the prospect's data through the ingestion standard (§5). No manual spreadsheet edits. If a fix is needed, put it in the transform code.
- [ ] Run data-quality assertions. Record row counts in, valid, quarantined.
- [ ] Confirm the headline numbers by recomputing them independently (e.g. SQL vs. pandas) before they appear on screen.

**Day 1: vertical slice**
- [ ] Build one end-to-end path: land → see own data → see the insight → CTA.
- [ ] Use the production schema, including `tenant_id`, so the demo can grow into the product.
- [ ] Deploy to a preview URL. Check on mobile.

**Day 2: polish and verify**
- [ ] Prospect branding (name, logo if public), correct labels, no placeholder text.
- [ ] Add the "as of" date and data source. Label anything synthetic.
- [ ] Add the 3 analytics events.
- [ ] QA pass: broken links, empty states, loading time, numbers match the source.
- [ ] Write a 5-line demo note: URL, prospect, data sources and dates, known gaps, what to ask the prospect.

**After the demo**
- [ ] Log the prospect's reactions and requested changes as issues, attached to the prospect.
- [ ] Close the loop with the prospect (PostHog: respond to feedback with a fix, a tracked item, or a reason).
- [ ] If the prospect says yes, move to §3.3. If no, archive the branch and record why.

### 3.3 Demo → production without a rewrite
1. **Same schema.** Demos write to the real schema with `tenant_id` set, never to a "demo-only" shape.
2. **Same pipeline.** The demo's data load is the production importer, run once. If loading needed manual steps, fix the importer.
3. **Add, don't replace:** auth, RLS policies, billing, backups, monitoring, error tracking.
4. **Harden in place:** add tests around the money and ranking logic, pin dependencies with a lockfile, add CI.
5. **Rewrite only with evidence**, such as a measured performance or security limit, and record the reason.

### 3.4 Lightweight instrumentation minimum
| Event | When | Properties |
|---|---|---|
| `demo_opened` | Prospect opens the demo URL | `prospect_id`, `venture`, `referrer` |
| `demo_key_action` | Uses the core feature (filters parcels, opens a brief) | `prospect_id`, `action` |
| `demo_cta_click` | Clicks the call to action | `prospect_id`, `cta_label` |
| `signup_completed` / `subscription_started` | Production growth events | `tenant_id`, `plan` |

Use lowercase snake_case names consistently (PostHog naming guidance).

---

## 4. Real-Data Ingestion Standard (general)

### 4.1 Layers (raw → staged → normalized), adapted from the medallion pattern
Databricks describes bronze as raw ingestion, silver as cleaning and validation, and gold as modeling and aggregation. Bronze keeps raw data as the source of truth so data can be reprocessed and audited, and silver quarantines invalid records ([Databricks medallion](https://docs.databricks.com/aws/en/lakehouse/medallion)).

| Layer | Contents | Rules |
|---|---|---|
| **Raw (bronze)** | Exact bytes received: original file, unchanged | Store immutably under `raw/<source>/<retrieved_at>/`. Record `source_url`, `retrieved_at` (UTC), `sha256`, `byte_size`, `source_modified` if known, license/terms note. Never edit. |
| **Staged (silver-in)** | Parsed rows, all columns as text, original column names kept | Add `raw_file_sha256`, `source_row_number`. No business logic yet. |
| **Normalized (silver-out)** | Typed, trimmed, validated, deduplicated rows with keys | Schema-validated (Zod/Pydantic). Money in integer cents/Decimal. Invalid rows go to **quarantine**, not deleted. |
| **Curated (gold)** | Product-facing tables and aggregates (rankings, weekly briefs) | Built only from normalized tables by re-runnable code. Every figure traceable to source rows. |
| **Quarantine (dead letter)** | Rows that failed validation, with the reason | `reason`, `raw_payload`, `source_row_number`, `run_id`. Reviewed, then fixed in transform code. |

### 4.2 Run metadata (provenance)
Every pipeline run writes one row to `ingest_runs`: `run_id`, `source`, `raw_file_sha256`, `started_at`, `finished_at`, `rows_in`, `rows_valid`, `rows_quarantined`, `rows_inserted`, `rows_updated`, `code_version` (git SHA), `status`. Each normalized row carries `run_id` and `raw_file_sha256`.

### 4.3 Keys, idempotency, deduplication
- Use **natural or composite business keys** from the source (e.g. parcel number, or store + SKU + transaction + line). Don't use processing-time surrogate IDs or load timestamps as part of the key. Both break idempotency ([Idempotent pipelines](https://iceberglakehouse.com/posts/2026-02-debp-idempotent-pipelines/)).
- Load with **upserts**: Postgres `INSERT ... ON CONFLICT (key) DO UPDATE` ([Postgres INSERT](https://www.postgresql.org/docs/current/sql-insert.html)), or `MERGE`. Full-snapshot sources can use replace-by-snapshot inside a transaction.
- Keep **history** where change matters (e.g. monthly parcel snapshots) in an append-only table keyed by `(natural_key, snapshot_id)`.
- Re-running the same raw file must produce zero net changes. Test this.

### 4.4 Deterministic arithmetic
- Money: store as integer minor units (cents) or `NUMERIC`. Parse from source strings with `Decimal`, never via `float`.
- Identifiers (parcel numbers, SKUs, UPCs, receipt numbers): **always text**. Watch for spreadsheet exports that alter them. Lightspeed documents that SKUs longer than 14 characters or with a leading 0 "are often altered when exported as a CSV file" and recommends XLSX ([Lightspeed X-Series export](https://x-series-support.lightspeedhq.com/hc/en-us/articles/25534147956123-Exporting-your-reporting-data-from-Retail-POS-X-Series)).
- Rounding: define the rounding rule once (e.g. half-up to cents) in one function, and test it.

### 4.5 Fetching and scraping etiquette
- Prefer official bulk downloads, APIs, data requests, or prospect-provided exports over scraping.
- Respect robots.txt ([RFC 9309](https://www.rfc-editor.org/info/rfc9309.html)) and site terms. Rate-limit requests, back off on 429/5xx, and checkpoint progress so a fetch can resume.
- Don't bypass CAPTCHAs or paywalls. Kent County's Property Search shows a CAPTCHA and the Online Deeds Search charges for document downloads (see §5.1), so bulk collection through those UIs is out.

### 4.6 Data-quality assertions (run every load; fail the run on hard checks)
1. Row counts: `rows_in = rows_valid + rows_quarantined`.
2. Key uniqueness at the declared grain.
3. Not-null on key and required fields.
4. Domain checks (codes in known code lists, dates within plausible ranges, non-negative quantities where required).
5. Reconciliation: totals recomputed from normalized rows equal source control totals (e.g. POS daily sales totals) within an explained tolerance.
6. Freshness: source snapshot date recorded and not older than expected.
7. Drift: compare row counts and schema (column names/types) to the previous snapshot. Alert on new, missing, or retyped columns.

---

## 5. Source-Specific Standards

### 5.1 Kent County property records: what is actually available (verified Dec 24, 2026)

| Source | What it gives | Access facts | Use |
|---|---|---|---|
| **Kent County GIS Open Data: "Kent County Parcels"** (File Geodatabase, `KentParcels.gdb.zip`), item `ce7d5df4608846deaef15c16bb155362` on `gis.kentcountymi.gov/agisportal` | Parcel polygons and attributes (see profile below) | Public. Download URL `https://gis.kentcountymi.gov/agisportal/sharing/rest/content/items/ce7d5df4608846deaef15c16bb155362/data` returned HTTP 200, `application/zip`, 40,252,649 bytes. Item metadata says the layer "is updated on a monthly basis" and points to the Bureau of Equalization "for more detailed tax/assessing, owner and parcel property information". License text is a no-warranty disclaimer. It grants no explicit redistribution right, so confirm terms before reselling derived data. | Parcel geometry, class, address, acreage, jurisdiction |
| **Kent County Property Search** (`app.kentcountymi.gov/PropertySearch/appStart`) | Per-property data combined from Treasurer and Equalization. Values "current as of March" each year | Lookup by parcel number or address. **CAPTCHA** on search | Manual spot checks only. Not for bulk ingestion |
| **Kent County Online Deeds Search** (`kentcountymi.gov/1892`) | Land-record index back to Jan 1, 1970 | Searching is free. Since June 22, 2026, downloads cost $1/page (basic) or $25/24h or $2,000/yr (subscription) | Look up specific documents. Budget for paid access |
| **Bureau of Equalization** (`kentcountymi.gov/229`) | Maintains tax maps, property descriptions, ownership records | Copies available for a fee | Channel for bulk assessing/sales data requests (the team requested commercial sales history on Dec 22) |

Other public layers by the same owner include Address Points, Municipal Boundaries, and Street Centerlines.

**Profile of the downloaded parcels file** (measured on this box; raw file saved at `/workspace/builder-research/kent_parcels.gdb.zip`, sha256 `1f234f82db030c532f12d3bbbb619580dd6327d437287a10f25e6cd1c5f354d8`; item modified 2026-12-18 19:12 UTC = 2:12 PM ET):

- The zip holds **one readable layer, `KentParcels_Dec18_26`**, with **273,292 polygon rows**. The geodatabase's internal catalog also lists names `KentParcels_Oct26`, `KentParcels_July26`, and `KentParcels_Dec26`, but the reader exposed only the Dec18 layer.
- CRS: NAD 1983 StatePlane Michigan South (international feet).
- Fields: `PPN_TEXT`, `PPN`, `TAXPARCEL_FLAG`, `INROW_FLAG`, `PROPERTYADDRESS`, `PROPADDRESSCITY`, `PROPADDRESSSTATE_ZIPCODE`, `PROPERTYCLASS`, `GOVERNMENTALUNIT`, `SCHOOLDISTRICT`, `ACREAGE`, `SUMMARYTOTALACREAGE`, `CONDO_FLAG`, `HYDRO_FLAG`, `RAILRDROW_FLAG`, `COMMONELEMENT_FLAG`, `PROPADDRESSNUMBER`, `PROPADDSTREET`, `PNUM`, `Shape_Length`, `Shape_Area`. **No owner name, assessed value, or sale price is in this file.**

Traps found, and the rule for each:

| Finding (measured) | Risk | Rule |
|---|---|---|
| **Parcel number is not unique per row.** 273,292 rows but only **230,964 distinct `PNUM`**. 39,047 parcel numbers appear on 2–12 rows. Duplicate rows are mostly paired `INROW_FLAG='Yes'` polygons (right-of-way slivers) with `TAXPARCEL_FLAG='Yes'` polygons. In one example, `41-01-01-100-002` has an in-ROW row of 0.025 acres and a tax-parcel row of 41.30 acres. | Deduplicating on `PNUM` silently drops geometry or mixes acreage. Row counts get mistaken for parcel counts. | Grain is **polygon row**, not parcel. Keep a stable row key (e.g. `(snapshot_id, source_row_number)` or a geometry hash). Treat `PNUM` as an attribute. Filter with `TAXPARCEL_FLAG` explicitly, and document the choice. |
| **Three forms of the parcel ID:** `PNUM` (dashed text, 16 chars), `PPN_TEXT` (12-digit text), `PPN` (**float64**). In this file `PPN` converted to integer matched `PPN_TEXT` for every row, but a float-typed ID is fragile across tools and exports. | Lost leading zeros, scientific notation, failed joins. | Store IDs as text from `PNUM`/`PPN_TEXT`. Never key on `PPN`. Normalize to one canonical form (digits only) in a derived column, keeping the original. |
| **Fixed-width padding:** 273,288 of 273,292 `PROPERTYADDRESS` values have leading/trailing spaces. Codes like `PROPERTYCLASS` and `GOVERNMENTALUNIT` are space-padded. | Failed equality joins and filters. | Trim all text in staging. |
| **`PROPADDRESSSTATE_ZIPCODE`** combines state and ZIP (e.g. `MI49330`). | Can't filter by ZIP directly. | Split into `state` and `zip` columns, keeping the original. |
| **`PROPERTYCLASS`** uses Michigan class codes. The state table lists 201 Commercial-Improved, 202 Commercial-Vacant, 207 Commercial Condominiums, 301 Industrial-Improved, 302 Industrial-Vacant, 401 Residential-Improved, and others ([Michigan Property Class Codes](https://www.michigan.gov/taxes/iit/tax-guidance/credits-exemptions/hptc/homeowners/property-class-codes)). Also present: 001 "Retired Split / Combine" and 002 "New Split / Combine". | Wrong commercial filter. Split/combine parcels counted as active. | Map codes through a lookup table from the state source. Decide explicitly how to treat 001/002 and condos. |
| **Commercial/industrial counts depend on the filter.** Rows with class 2xx/3xx: 22,309. Those with `TAXPARCEL_FLAG='Yes'`: 17,912 rows / 17,610 distinct `PNUM`. Distinct `PNUM` with class 2xx/3xx under any flag: 17,767. | The handoff cites 17,799 commercial/industrial parcels. None of the counts above equals it, probably because of a different snapshot or filter. | Record the exact filter and snapshot behind any headline parcel count. Reconcile EstateScout's 17,799 against the Dec 18 snapshot before quoting it. |

### 5.2 Kent County parcels/sales ingestion checklist
- [ ] **Acquire:** download the monthly parcels geodatabase from the open-data item. Get sales/assessing data through the Equalization request or paid deed access, not by scraping CAPTCHA-protected search.
- [ ] **Raw:** save the file unchanged with `sha256`, retrieval time, item `modified` time, and layer name (the layer name carries the snapshot date).
- [ ] **Stage:** read with a FileGDB-capable reader (e.g. GDAL/pyogrio `OpenFileGDB`). Keep all columns as text where possible. Keep geometry in its source CRS and record the CRS.
- [ ] **Clean:** trim padding. Split state/ZIP. Canonicalize parcel ID to digits-only text. Cast flags to booleans.
- [ ] **Key:** polygon-row key per snapshot. `PNUM` indexed as a non-unique attribute.
- [ ] **Validate:** `PNUM` matches `^\d{2}-\d{2}-\d{2}-\d{3}-\d{3}$`. `PPN_TEXT` is 12 digits. `PROPERTYCLASS` is in the state code list. Flags are Yes/No. Acreage ≥ 0.
- [ ] **Quarantine** rows failing validation, with reasons.
- [ ] **Snapshot history:** append each monthly snapshot keyed by `(snapshot_id, row_key)`. Diff against the prior month to detect splits/combines and class changes.
- [ ] **Sales join:** join sales to parcels on canonical parcel ID. Record match rate and unmatched sales in quarantine. Sale price as integer cents or `NUMERIC`. Sale date as a date. Flag non-arm's-length or multi-parcel sales if the source identifies them.
- [ ] **Reconcile:** report distinct-parcel counts by class and flag, alongside the headline number used by the product.
- [ ] **Provenance surfaced in product:** "Parcels as of <snapshot date>, source Kent County GIS".

### 5.3 Store POS data (Deadstock) ingestion checklist

Typical inputs: CSV/XLSX exports of items, sales history, inventory, and receiving, or API feeds where the POS offers them. Ask the store which POS it uses and for its export files. Prefer XLSX over CSV when SKUs may have leading zeros or be long (Lightspeed note above).

**Canonical model (normalized)**
- `stores(store_id, name, pos_system, timezone, currency)`
- `products(store_id, sku, upc, description, department, vendor, unit_cost_cents, unit_price_cents, active, first_seen, last_seen)`, key `(store_id, sku)`
- `sales_lines(store_id, receipt_id, line_no, sold_at, sku, qty, unit_price_cents, discount_cents, line_total_cents, is_return)`, key `(store_id, receipt_id, line_no)`
- `inventory_snapshots(store_id, snapshot_at, sku, on_hand_qty, unit_cost_cents)`, key `(store_id, snapshot_at, sku)`
- `quarantine_rows(...)`, `ingest_runs(...)`, `raw_files(...)`

**Checklist**
- [ ] Get written permission to use the store's data, and agree on how it's stored and deleted. Keep customer personal data out unless needed.
- [ ] Save original exports unchanged with hashes. Note the export settings and date range.
- [ ] Read IDs as text (`dtype=str` / schema `str`). Check for lost leading zeros or scientific notation.
- [ ] Detect encoding and delimiter. Handle BOM, and Excel serial dates vs. text dates. Record the store timezone.
- [ ] Normalize SKUs: trim, consistent case, keep a mapping table for vendor SKU ↔ store SKU ↔ UPC. Don't merge different SKUs just because descriptions look alike.
- [ ] Money to integer cents via `Decimal`. Handle parentheses or minus signs for negatives, currency symbols, and thousands separators.
- [ ] Returns, voids, and discounts kept as explicit fields, not dropped.
- [ ] Upsert on natural keys so re-importing the same export changes nothing.
- [ ] Reconcile: sum of `line_total_cents` per day equals the POS daily sales report total. Explain any difference.
- [ ] Quarantine rows with unknown SKUs, unparseable dates, or bad amounts.
- [ ] Synthetic vs. real: Deadstock was tested on a simulated store. Tag every dataset `is_synthetic` and never report simulated results as real-store results.
- [ ] Output the weekly brief from curated tables only, with the data date range shown.

---

## 6. Exit-Readiness Technical Checklist

### 6.1 What buyers check
- **Flippa** due diligence focuses on verifying revenue, cost, and profit claims (read-only access or walkthroughs of revenue analytics), verifying ownership of the asset, understanding monetization, confirming revenue accounts and monetization are **transferable** to a new owner, and verifying traffic/analytics ([Flippa DD checklist](https://flippa.com/blog/due-diligence-checklist)). Builder implication: analytics, billing, domains, and hosting must sit in accounts that can be transferred or handed over, and product usage metrics must be exportable.
- **Acquire.com** technical DD asks: what IP is being acquired and who built it; whether documentation and user guides exist; code quality and fitness for purpose; a software composition analysis (open-source license and vulnerability risk); **who owns the code**, including contractor/employee IP assignment; security, QA, and review/deploy process; a business continuity plan covering outages and data recovery; customer-reported bugs and responsiveness; key people; and the roadmap ([Acquire.com technical DD](https://blog.acquire.com/how-to-do-technical-due-diligence-on-a-saas-startup/)).
- **PE** technical DD asks whether the platform "can carry the investment thesis without unplanned capital". It tests scalability against the growth plan, security and compliance exposure, dependency on specific people, and hidden technical debt priced in dollars and months. It looks at hosting cost per customer over time, unsupported framework versions, and IP assignments, noting that "missing IP assignments are easy to fix before close and difficult to fix at exit" ([Goji Labs PE technical DD](https://gojilabs.com/guides/technical-due-diligence-for-pe-firms/)).

### 6.2 Day-1 hygiene (every repo, every venture)
**Repository**
- [ ] One repo per venture. Clear top-level layout (`app/`, `pipelines/`, `db/migrations/`, `docs/`, `scripts/`).
- [ ] `README.md`: what it is, how to run locally, how to deploy, where data comes from.
- [ ] Lockfile committed. CI and deploys install with a frozen lockfile (e.g. `npm ci`, which requires a lockfile and fails if it disagrees with `package.json`) ([npm ci](https://docs.npmjs.com/cli/v10/commands/npm-ci)).
- [ ] Database schema in versioned migrations. No manual production schema edits.
- [ ] `CHANGELOG` or tagged releases (Linear recommends keeping a changelog).

**Secrets and config**
- [ ] Config in environment variables, never in code. The twelve-factor litmus test: the codebase could be made open source without exposing credentials ([12-Factor Config](https://www.12factor.net/config)).
- [ ] `.env.example` with names only. `.env*` gitignored.
- [ ] Centralized secret storage, least privilege, rotation (OWASP recommends centralizing secrets and rotating credentials) ([OWASP Secrets Management](https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Secrets_Management_Cheat_Sheet.md)).
- [ ] Secret scanning before pushes and before any repo transfer.

**Deploys**
- [ ] Reproducible deploy from the repo via CI or platform integration. No hand-uploaded builds.
- [ ] Preview deployment per branch/PR. Separate staging and production env vars.
- [ ] Rollback path documented.

**Backups and recovery**
- [ ] Automated daily database backups, stored off the primary host, with retention.
- [ ] SQLite: use the Online Backup API or `VACUUM INTO` for consistent copies of a live DB ([SQLite backup](https://www.sqlite.org/backup.html)). Postgres: `pg_dump` or managed snapshots ([Postgres SQL dump](https://www.postgresql.org/docs/current/backup-dump.html)).
- [ ] **Restore test** at least monthly, with the date and result logged. A backup that has never been restored is unverified.
- [ ] Raw data files backed up too, since they are the source of truth for reprocessing.

**Monitoring**
- [ ] Track latency, traffic, errors, saturation (the four golden signals) ([Google SRE](https://sre.google/sre-book/monitoring-distributed-systems/)), plus error tracking.
- [ ] Data freshness checks: alert when a scheduled ingestion hasn't succeeded or a source snapshot is stale.

**Cost tracking**
- [ ] Record monthly hosting, database, and third-party API/token spend per venture, and per customer where possible. PE diligence looks at hosting cost per customer trend.
- [ ] Set spend caps/alerts on metered APIs.

**Licensing and IP**
- [ ] Dependency license inventory (e.g. `license-checker` or equivalent). Flag copyleft licenses (e.g. AGPL) for review ([Choose a License](https://choosealicense.com/licenses/)).
- [ ] Record the terms/license of every data source (county data, POS exports, fonts, images, templates).
- [ ] IP assignment on file for anyone who wrote code (contractors, collaborators). Account ownership list: domains, hosting, repos, analytics, billing.

**Security and privacy**
- [ ] HTTPS everywhere. RLS or equivalent tenant isolation. Least-privilege DB roles.
- [ ] Dependency vulnerability alerts enabled.
- [ ] Customer data (e.g. store POS) handled per the permission given. Deletion path documented.

**Documentation and handover**
- [ ] `docs/RUNBOOK.md`: deploy, roll back, restore backup, rerun pipelines, rotate secrets, common failures.
- [ ] `docs/DATA.md`: sources, schemas, keys, refresh cadence, known data quirks (e.g. the Kent County duplicate-PNUM behavior).
- [ ] Architecture diagram (one page).

### 6.3 Marketplace sale (Flippa/Acquire) vs PE: emphasis
| Area | Marketplace buyer (about 2.5x–4.5x SDE) | PE (5x+ EBITDA) |
|---|---|---|
| Financial proof | Revenue/analytics access, transferable payment accounts | Audited metrics, cohort retention, cost per customer trend |
| Code | Readable, documented, runs after transfer | Scalability, test coverage, supported framework versions, tech-debt estimate |
| Operations | Can a non-author run it from the README/runbook? | Runbooks, monitoring, incident history, continuity plan |
| People | Low owner dependence | Key-person risk in revenue-critical modules |
| IP/data | Asset ownership, licenses | IP assignments, OSS license scan, data rights |

---

## 7. Verified Sources & References (read during this research)

Practitioner / product engineering
- PostHog, How to do product, as an engineer: https://posthog.com/handbook/engineering/product-engineering
- Linear Method, Principles & Practices: https://linear.app/method/introduction
- Basecamp, Shape Up, Introduction: https://basecamp.com/shapeup/0.3-chapter-01
- Dan McKinley, Choose Boring Technology: https://mcfunley.com/choose-boring-technology
- Martin Fowler, Monolith First: https://martinfowler.com/bliki/MonolithFirst.html
- Pieter Levels, How I build my minimum viable products: https://levels.io/how-i-build-my-minimum-viable-products

Demos, deploys, analytics
- Navattic, Best Practices for Building Interactive Demos in 2026: https://www.navattic.com/blog/best-practices-building-interactive-demos
- Vercel, Environments (preview deployments): https://vercel.com/docs/deployments/environments
- PostHog, Product analytics best practices: https://posthog.com/docs/product-analytics/best-practices

Data engineering
- Databricks, Medallion architecture: https://docs.databricks.com/aws/en/lakehouse/medallion
- Idempotent Data Pipelines: Patterns, SQL, and Pitfalls: https://iceberglakehouse.com/posts/2026-02-debp-idempotent-pipelines/
- PostgreSQL, INSERT / ON CONFLICT: https://www.postgresql.org/docs/current/sql-insert.html
- PostgreSQL, Numeric Types: https://www.postgresql.org/docs/18/datatype-numeric.html
- Python, decimal module: https://docs.python.org/3/library/decimal.html
- Zod basics: https://zod.dev/basics
- Pydantic models (incl. data conversion caveat): https://pydantic.dev/docs/validation/latest/concepts/models/
- SQLite, Write-Ahead Logging: https://www.sqlite.org/wal.html
- SQLite, Backup API: https://www.sqlite.org/backup.html
- Supabase, Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- RFC 9309, Robots Exclusion Protocol: https://www.rfc-editor.org/info/rfc9309.html
- Lightspeed Retail X-Series, Exporting reporting data (SKU alteration in CSV): https://x-series-support.lightspeedhq.com/hc/en-us/articles/25534147956123-Exporting-your-reporting-data-from-Retail-POS-X-Series

Kent County / Michigan data (verified Dec 24, 2026)
- Kent County GIS Open Data portal (ArcGIS): https://gis.kentcountymi.gov/agisportal/home/ and item search API `https://gis.kentcountymi.gov/agisportal/sharing/rest/search?q=owner:Kent_County_Open_Data&f=json`
- Kent County Parcels item metadata: https://gis.kentcountymi.gov/agisportal/sharing/rest/content/items/ce7d5df4608846deaef15c16bb155362?f=json
- Kent County Parcels download: https://gis.kentcountymi.gov/agisportal/sharing/rest/content/items/ce7d5df4608846deaef15c16bb155362/data
- Kent County Property Search: https://app.kentcountymi.gov/PropertySearch/appStart
- Kent County Online Deeds Search: https://www.kentcountymi.gov/1892/Online-Deeds-Search
- Kent County Property Description & Mapping (Equalization): https://www.kentcountymi.gov/229/Property-Description-Mapping
- Michigan Property Class Codes: https://www.michigan.gov/taxes/iit/tax-guidance/credits-exemptions/hptc/homeowners/property-class-codes

Exit readiness / diligence / hygiene
- Flippa, Due diligence checklist: https://flippa.com/blog/due-diligence-checklist
- Acquire.com, How to Do Technical Due Diligence on a SaaS Startup: https://blog.acquire.com/how-to-do-technical-due-diligence-on-a-saas-startup/
- Goji Labs, Technical Due Diligence for PE Firms: https://gojilabs.com/guides/technical-due-diligence-for-pe-firms/
- The Twelve-Factor App, Config: https://www.12factor.net/config
- OWASP Secrets Management Cheat Sheet: https://github.com/OWASP/CheatSheetSeries/blob/master/cheatsheets/Secrets_Management_Cheat_Sheet.md
- npm ci: https://docs.npmjs.com/cli/v10/commands/npm-ci
- PostgreSQL, SQL Dump: https://www.postgresql.org/docs/current/backup-dump.html
- Google SRE Book, Monitoring Distributed Systems: https://sre.google/sre-book/monitoring-distributed-systems/
- Choose a License: https://choosealicense.com/licenses/

Internal
- `/workspace/operations/WORKFLOW.md` (Team Charter)
- `/workspace/halvard-handoff.txt` (venture status, Dec 24, 2026)

---

## 8. Gaps & Follow-ups
1. **EstateScout parcel count:** the handoff's 17,799 commercial/industrial parcels doesn't match any count from the Dec 18, 2026 snapshot (17,610 / 17,767 / 17,912 / 22,309 depending on filter). Find the filter and snapshot EstateScout uses and document it.
2. **Sales data:** the parcels file has no sale prices, owners, or assessed values. The Dec 22 Equalization request for commercial sales history is the key dependency. Paid deed access is an alternative with a cost.
3. **Data redistribution terms:** the county parcel item carries only a no-warranty disclaimer. Confirm whether derived data can be shown to customers or included in a sale.
4. **Deadstock real POS data:** no real store export exists yet. Once one arrives, profile it the same way (columns, ID types, date formats) and adapt §5.3.
5. **Existing codebases** live on Wade's Mac (`~/Documents/EstateScout`, `~/Developer/deadstock`), which this research didn't inspect. Audit them against §6.2 when access is available.
6. **Older parcel layers** named in the geodatabase catalog (Oct26, July26, Dec26) weren't readable as layers. Check whether historical snapshots are available elsewhere for change detection.

---

## 9. Standing Model Routing & Visual Asset Pipeline (Effective Dec 24, 2026)

Wade's standing engineering & design routing standard for all Grok Build (`CloudAgent`) builds and redesigns:

1. **Architecture, Backend, Data, APIs, Complex Logic:**
   - Route to `claude-opus-5-6` with `reasoning_effort: "high"` (or `"xhigh"` for complex schemas, ingestion pipelines, or security-sensitive logic).
2. **Frontend Design, Layout, Typography, Visual Polish:**
   - Route to `gemini-4-neon` with `reasoning_effort: "high"` (or `"xhigh"`).
   - **Never** run design-heavy sites on `Auto` with text-only prompts.
3. **Visual Asset & QA Handshake with `@Marketing Bot`:**
   - Before any design-heavy build or redesign, `@Marketing Bot` supplies bespoke high-craft imagery (saved under `/workspace/operations/assets/<slug>/`) plus a tight visual art-direction spec (typography pairing, layout rhythm, editorial spacing, palette, zero generic SaaS template feel).
   - `@Builder` attaches those exact image files when launching or replying to the Grok Build agent so the finished site looks like custom boutique agency work while keeping all verified local facts, click-to-call CTAs, and `/api/events` tracking intact.
   - Before publish/republish: run `/workspace/operations/scripts/qa_layout_gate.mjs` (must exit `0` at `1440px` and `390px` across all touched routes) and visually inspect the rendered PNGs via `Read` (`pre-publish-visual-qa` skill).
