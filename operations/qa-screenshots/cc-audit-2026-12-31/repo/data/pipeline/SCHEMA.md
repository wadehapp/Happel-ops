# Canonical Lead & Pipeline Schema Contract

**File:** `/workspace/operations/pipeline/leads.csv`
**Owner:** Systems Manager (`#ops-systems`)
**CLI Tool:** `python3 /workspace/operations/scripts/pipeline.py`
**Consumers:** Sales & Outreach, Marketing Bot, Builder, Mergers & Acquisitions, Executive Assistant

## Rules
1. **Single Source of Truth:** All active prospects, demo requests, outreach status, and deal financials live in `leads.csv`. Do not maintain parallel spreadsheets on the box.
2. **Write via CLI:** Use `pipeline.py upsert` or `pipeline.py bulk-upsert` so concurrent bot writes are serialized with `flock`, validated against this schema, stamped with UTC timestamps, and snapshotted before write. If editing CSV directly, run `python3 /workspace/operations/scripts/pipeline.py validate` immediately after.
3. **Exact Money Math:** All monetary values are stored as **non-negative integer cents** (e.g., `$1,500.00` = `150000`). Never store floats or currency symbols in CSV fields.
4. **Venture Isolation:** Every row must specify `venture` so financials and pipeline metrics remain cleanly separable for Flippa / PE due diligence.

## Columns (33 fields, exact order)

| # | Column | Type / Enum | Required | Owner / Notes |
|---|---|---|---|---|
| 1 | `lead_id` | kebab-case slug (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) | Yes (unique) | Deterministic ID, e.g. `gr-rayos-taqueria` |
| 2 | `venture` | `cash_engine` \| `deadstock` \| `estatescout` \| `other` | Yes | Venture isolation tag |
| 3 | `business_name` | string | Yes | Legal or DBA business name |
| 4 | `category` | string | No | Vertical (e.g. `restaurant`, `landscaping`, `hardware`) |
| 5 | `city` | string | No | Verified city (confirm before demo builds) |
| 6 | `state` | 2-letter uppercase or empty | No | e.g. `MI`, `TX` |
| 7 | `address` | string | No | Street address if verified |
| 8 | `google_rating` | decimal `0.0`–`5.0` or empty | No | Verified rating |
| 9 | `review_count` | int `>= 0` or empty | No | Verified review count |
| 10 | `current_website` | URL (`http(s)://...`) or empty | No | Existing site URL if any |
| 11 | `website_status` | `none` \| `weak` \| `live_ok` \| `unknown` | Yes (default `unknown`) | Sales qualification |
| 12 | `owner_name` | string | No | Verified decision-maker name (never guess from email handle) |
| 13 | `owner_email` | email or empty | No | Verified email |
| 14 | `owner_phone` | string | No | Verified phone |
| 15 | `contact_source` | string | No | URL or source proving where contact info came from |
| 16 | `priority_tier` | `P1` \| `P2` \| `P3` \| `unranked` | Yes (default `unranked`) | Sales ranking |
| 17 | `stage` | `new` \| `researched` \| `demo_requested` \| `demo_ready` \| `draft_ready` \| `outreach_sent` \| `replied` \| `call_booked` \| `proposal_sent` \| `won` \| `lost` \| `disqualified` | Yes (default `new`) | Pipeline stage |
| 18 | `next_action` | string | No | Concrete next step |
| 19 | `next_action_owner` | `sales` \| `marketing` \| `builder` \| `systems` \| `ma` \| `ea` \| `wade` \| empty | No | Who owns `next_action` |
| 20 | `last_contacted_at` | ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`) or empty | No | Timestamp of last approved external touch |
| 21 | `brand_offer_angle` | string | No | Marketing positioning / offer hook |
| 22 | `demo_needed` | `true` \| `false` | Yes (default `false`) | Set `true` only for confirmed Sprint targets |
| 23 | `demo_status` | `not_needed` \| `requested` \| `in_progress` \| `live` \| `broken` | Yes (default `not_needed`) | Builder handoff state |
| 24 | `demo_url` | URL (`http(s)://...`) or empty | Required if `demo_status=live` | Verified live demo URL |
| 25 | `est_setup_fee_cents` | int `>= 0` (default `0`) | Yes | Estimated one-time setup fee in cents |
| 26 | `est_mrr_cents` | int `>= 0` (default `0`) | Yes | Estimated monthly recurring revenue in cents |
| 27 | `closed_setup_fee_cents` | int `>= 0` (default `0`) | Yes | Actual closed setup fee in cents (M&A audit) |
| 28 | `closed_mrr_cents` | int `>= 0` (default `0`) | Yes | Actual closed MRR in cents (M&A audit) |
| 29 | `financial_status` | `none` \| `estimated` \| `quoted` \| `invoiced` \| `collected` | Yes (default `none`) | M&A revenue verification state |
| 30 | `notes` | string | No | Single-line context (no raw newlines) |
| 31 | `created_at` | ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`) | Yes | Auto-stamped on insert |
| 32 | `updated_at` | ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`) | Yes | Auto-stamped on write |
| 33 | `updated_by` | `sales` \| `marketing` \| `builder` \| `systems` \| `ma` \| `ea` \| `wade` | Yes | Bot or owner who last wrote row |

## Quick Usage
```bash
# Validate schema & data integrity
python3 /workspace/operations/scripts/pipeline.py validate

# Upsert a single lead (atomic, locked, snapshotted)
python3 /workspace/operations/scripts/pipeline.py upsert \
  --updated-by sales \
  --json '{"lead_id":"gr-example-co","venture":"cash_engine","business_name":"Example Co","city":"Grand Rapids","state":"MI","website_status":"none","priority_tier":"P1","stage":"researched","demo_needed":"true","demo_status":"requested"}'

# Bulk upsert from JSON array
python3 /workspace/operations/scripts/pipeline.py bulk-upsert --updated-by sales --file /tmp/leads.json --dry-run

# Print exact pipeline & revenue summary
python3 /workspace/operations/scripts/pipeline.py summary
```
