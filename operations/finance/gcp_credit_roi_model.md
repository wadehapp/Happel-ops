# Happel Digital — $300 GCP Credit Unit Economics & ROI Model

**Venture:** Happel Digital (parent: ARTEX Data) · **Owner:** Mergers & Acquisitions (`#pe-valuations`)
**Prepared:** 2026-12-24 (America/Detroit) · **Model script:** `/workspace/operations/finance/run_gcp_roi_model.py` · **Machine output:** `/workspace/operations/finance/gcp_roi_model_results.json`
**Arithmetic:** Python `decimal.Decimal` only (ROUND_HALF_UP to cents). Every number below is copied from the script output.
**Schema alignment:** `/workspace/operations/sde-financial-schema.md` v1.0 (processor fees count as COGS; hosting/domains are COGS and never add-backs).
**Status:** Planning model. Happel Digital is **PRE_REVENUE** (0 revenue rows, 0 expense rows in the ledgers). Nothing here is a valuation or a forecast of actual results.

Labels used: **VERIFIED** = read from an official public pricing page on 2026-12-24 · **ASSUMPTION** = hypothetical planning input · **NOT PROVIDED / UNVERIFIED** = could not be confirmed from a public source.

---

## Executive Summary

| Metric | Value | Basis |
|---|---|---|
| Cheapest verified lead path | **Text Search (New), Enterprise field mask**, up to 20 places per request, billed per successful request | VERIFIED SKU rules |
| Verified, scored leads from the monthly free tier alone | **20,000 leads / month** (1,000 free Text Search Enterprise calls × 20) | VERIFIED caps + ASSUMPTION of full 20-result pages |
| Additional leads bought by the $300 credit (above free caps) | **171,420 leads** (8,571 paid calls × 20; $299.985 spent, $0.015 left) | VERIFIED rates |
| Total lead capacity across the 90-day credit window | **231,420** (3 calendar months of free tier) to **251,420** (4 calendar months) | VERIFIED + window ASSUMPTION |
| $300 credit usable for Vertex AI / Gemini / Imagen? | **No, for any free-trial signup or paid upgrade on/after 2026-11-16.** Vertex usage is cash cost. | VERIFIED |
| Variable cost per verified lead (list) | **$0.002950** = $0.001750 Places + $0.001200 Gemini 2.5 Flash scoring | VERIFIED prices + token ASSUMPTION |
| Variable cost per bespoke demo | **$0.084650** = 4 × Imagen 4 Fast ($0.08) + Gemini 2.5 Flash copy ($0.004650) | VERIFIED prices + ASSUMPTION |
| Cash variable CAC per closed client (credit window, or while monthly Places use stays inside the free tier) | Conservative **$11.18** · Base **$3.90** · Upside **$1.70** | Funnel rates are ASSUMPTIONS |
| Steady-state cash CAC once monthly Places use exceeds the free tier | Conservative **$13.78** · Base **$4.39** · Upside **$1.83** | Same |
| $90/mo retainer net of Stripe (card 2.9% + $0.30 + Billing 0.7%) | **$86.46 / month** | VERIFIED Stripe rates |
| Retainer contribution after assumed $2.00/mo hosting COGS | **$84.46 / month** | ASSUMPTION on hosting |
| Active $90/mo retainer clients to cover portfolio R&D burn | **3** ($250/mo) · **6** ($500/mo) · **12** ($1,000/mo) | Burn bands are ASSUMPTIONS |
| Setup-fee closes per month to cover burn during ramp | **1 / month** covers any band up to $1,000 at $1,500, $2,000 or $2,500 | VERIFIED Stripe fees |
| Annual net SDE contribution per active retainer client | **$1,013.52** ($1,080.00 − $42.48 Stripe − $24.00 hosting) | VERIFIED fees + hosting ASSUMPTION |
| Illustrative value, 50 retainer clients (TTM recurring SDE $50,676.00) | 2.5x **$126,690.00** · 3.5x **$177,366.00** · 4.5x **$228,042.00** | HYPOTHETICAL multiples |

**Read-through:** API cost is not the constraint. At these prices the $300 credit plus free tier can pull far more leads than a small team can demo, contact, or close. The real constraints are demo-build throughput, Wade-approved outreach capacity, conversion (unproven, zero closed clients to date), and founder labor, which this model excludes. Cash CAC above excludes labor.

---

## Verified Public Pricing (checked 2026-12-24)

| Item | Verified value | Source | Page last updated / notes |
|---|---|---|---|
| Places API Text Search Enterprise | 1,000 free calls/mo; **$35.00 / 1,000** (up to 100,000) | https://developers.google.com/maps/billing-and-pricing/pricing | Last updated 2026-12-16 UTC. Billable event = "Successful request for Enterprise fields" (https://developers.google.com/maps/billing-and-pricing/sku-details/places-new) |
| Text Search Enterprise fields | `nationalPhoneNumber`, `internationalPhoneNumber`, `websiteUri`, `rating`, `userRatingCount`, `regularOpeningHours`, `priceLevel` | https://developers.google.com/maps/documentation/places/web-service/text-search | Pro fields cover `displayName`, `formattedAddress`, `businessStatus`, `types` |
| Text Search page size | Default and max **20** results per page; max 60 across pages | same Text Search doc | Each page request is a separate billable request |
| Text Search Pro | 5,000 free/mo; $32.00 / 1,000 | pricing list | No phone/website/rating |
| Text Search Essentials (IDs Only) | **Unlimited** free | pricing list | IDs only |
| Place Details Enterprise | 1,000 free/mo; $20.00 / 1,000 | pricing list | Phone, website, rating, userRatingCount, hours |
| Nearby Search Enterprise | 1,000 free/mo; $35.00 / 1,000 | pricing list | Alternative discovery method |
| Free usage caps replaced the $200 monthly credit | Effective March 1, 2025; caps reset on the 1st of each month, midnight Pacific | https://developers.google.com/maps/billing-and-pricing/overview | Last updated 2026-12-16 UTC |
| Google Cloud Free Trial | **$300** Welcome credit, **90 days**, one per customer; eligibility requires never having been a paying Google Cloud, Google Maps Platform, or Firebase user | https://cloud.google.com/free/docs/free-cloud-features | Last updated 2026-12-22 UTC |
| $300 credit vs Vertex AI | "The $300 credit can't pay for Gemini platform (formerly known as Gemini Enterprise Agent Platform, Vertex AI) services if you sign up for a free trial or upgrade to a paid account on or after November 16, 2026." Also excluded: Gemini API in AI Studio and partner MaaS models. | same | **Material:** Vertex image/token spend cannot be funded by the credit on a new signup |
| $300 credit vs Maps Platform | Free usage caps apply first each month; usage above the caps draws on the $300 trial | https://developers.google.com/maps/billing-and-pricing/billing-overview | Last updated 2026-12-16 UTC |
| Imagen 4 Fast / Imagen 4 / Imagen 4 Ultra | **$0.02 / $0.04 / $0.06** per image | https://cloud.google.com/vertex-ai/generative-ai/pricing | |
| Imagen 3 / Imagen 3 Fast | $0.04 / $0.02 per image | same | |
| Gemini 2.5 Flash | **$0.30** input / **$2.50** output per 1M tokens | same | Standard tier |
| Gemini 2.5 Pro | **$1.25** input / **$10.00** output per 1M tokens (≤200K) | same | |
| Higgsfield Starter / Plus / Ultra | **$19 / $59 / from $129 per month**; 270 / 1,200 / 3,000–9,000 credits | https://higgsfield.ai/blog/higgsfield-pricing-explained (Higgsfield, Oct 24, 2026) | Monthly list prices |
| Higgsfield live pricing page | Shows annual-billing view with Christmas sale: Plus $30/mo and Ultra $45/mo "billed yearly"; sale ends around Jan 3 | https://higgsfield.ai/pricing | Promotional annual pricing; not used in the model |
| Higgsfield legacy tier names Basic / Pro / Ultimate / Creator | **NOT PROVIDED** — current public plans are Free, Starter, Plus, Ultra, Team, Scale | same | |
| Stripe cards (US) | **2.9% + $0.30** per successful domestic card transaction | https://stripe.com/pricing | |
| Stripe Billing (subscriptions) | **0.7%** of Billing volume, payments pricing applies separately | https://stripe.com/pricing and https://stripe.com/billing/pricing | |
| Stripe Invoicing | **0.4%** per paid one-time invoice (Starter), 0.5% (Plus) | https://stripe.com/invoicing/pricing | |
| Stripe ACH Direct Debit | 0.8%, **$5.00 cap** | https://stripe.com/pricing | |
| Stripe Payment Links separate fee | **NOT PROVIDED** — no separate Payment Links fee is listed on the pricing page; standard Payments pricing applies | https://stripe.com/pricing | Treated as card fee only |

**Account status UNVERIFIED:** whether Wade's Google account is still eligible for the $300 credit (never a paying Maps/Cloud/Firebase user, never used the trial) and whether any signup predates 2026-11-16. Check the Cloud Billing "Free credit" pane before relying on the credit.

---

## 1. Lead Capacity of the $300 Credit + Monthly Free Tier

### SKU paths compared (fields needed: name, address, phone, website, rating, review count)

| Path | How | Free leads / month | Leads from $300 | Verdict |
|---|---|---|---|---|
| **A. Text Search Enterprise** (one request returns up to 20 places with all needed fields) | 1 request → ≤20 full leads | **20,000** | **171,420** | **Most cost-efficient** |
| B. Text Search Essentials IDs Only (unlimited free) + Place Details Enterprise per place | 1 Details request per lead | 1,000 | 15,000 | 20× fewer leads than A |
| C. Text Search Pro (name/address, 20 per call) + Place Details Enterprise per place | Details binds | 1,000 | ≤15,000 | Worse than A |

Path A list cost after the free cap: $0.0350 per request = **$0.001750 per lead** at 20 results per page.

### Capacity

| Scenario | Free-tier leads | Credit leads | Total verified leads |
|---|---|---|---|
| Monthly free tier alone (every month, ongoing) | 20,000 | 0 | **20,000 / month** |
| 90-day window spanning 3 calendar months | 60,000 | 171,420 | **231,420** |
| 90-day window spanning 4 calendar months | 80,000 | 171,420 | **251,420** |

Caveats:
- Full 20-result pages are an ASSUMPTION. Narrow queries (one category in one neighborhood) can return fewer, which lowers leads per call proportionally.
- Scoring uses Gemini 2.5 Flash at an assumed 1,500 input + 300 output tokens per lead = $0.001200 per lead. **This is cash, not credit**, under the post-2026-11-16 rule. Scoring all 231,420 window leads would cost about $277.70 in Gemini cash (231,420 × $0.001200); scoring is better limited to leads that pass a rules-based no-website filter.
- **$0 of the $300 is left for Vertex AI Imagen demo images or Gemini** on a new signup. Demo images (Imagen 4 Fast $0.02 each) are cash spend, logged as `ai_api_tokens`.
- Google Maps Platform terms restrict storing Places content beyond place IDs. Retention/caching rules were not re-verified in this sprint; confirm before persisting phone/website/rating data long-term.

---

## 2. Unit Economics & Conversion Funnel (HYPOTHETICAL funnel assumptions)

### Stripe-adjusted offer economics (Payment Link / card, no Invoicing add-on)

| Setup fee | Gross | Stripe card fee | Net |
|---|---|---|---|
| Low | $1,500.00 | $43.80 | $1,456.20 |
| Base | $2,000.00 | $58.30 | $1,941.70 |
| High | $2,500.00 | $72.80 | $2,427.20 |
| Retainer | $90.00 / mo | $2.91 card + $0.63 Billing = $3.54 | $86.46 / mo |

### Hypothetical funnel rates (planning assumptions, NOT historical; zero closed clients to date)

| Stage transition | Conservative | Base | Upside |
|---|---|---|---|
| Verified Leads → Qualified No-Site Targets | 15% | 25% | 35% |
| Qualified No-Site Targets → Live Demos Built | 50% | 60% | 75% |
| Live Demos Built → Outreach Sent | 90% | 95% | 100% |
| Outreach Sent → Calls Booked | 5% | 10% | 15% |
| Calls Booked → Closed Clients | 20% | 25% | 35% |
| **Overall verified → closed** | **0.0675%** | **0.3563%** | **1.3781%** |

### Funnel volume and CAC per closed client

| Metric | Conservative | Base | Upside |
|---|---|---|---|
| Verified leads per closed client | 1,481.48 | 280.70 | 72.56 |
| Demos built per closed client | 111.11 | 42.11 | 19.05 |
| Outreach sent per closed client | 100.00 | 40.00 | 19.05 |
| Calls booked per closed client | 5.00 | 4.00 | 2.86 |
| **Cash variable CAC (credit window / within free tier)** | **$11.18** | **$3.90** | **$1.70** |
| **Steady-state cash CAC (above free tier)** | **$13.78** | **$4.39** | **$1.83** |
| Theoretical closes if the full 3-month window capacity were worked | 156.21 | 824.43 | 3,189.26 |
| Theoretical closes / month from free tier alone | 13.50 | 71.25 | 275.63 |

The "theoretical closes" rows are capacity ceilings, not forecasts. They assume every pulled lead is worked through outreach, which exceeds current team and Wade-approval capacity. The current pipeline holds 12 leads.

### Margin & payback (cash variable costs only; excludes founder labor)

| Scenario | Setup | Setup net − cash CAC | Setup margin after CAC | Payback on retainer alone | Year-1 gross revenue | Year-1 contribution | Year-1 margin |
|---|---|---|---|---|---|---|---|
| Conservative | $1,500 | $1,445.02 | 96.33% | 0.13 mo | $2,580.00 | $2,502.34 | 96.99% |
| Conservative | $2,000 | $1,930.52 | 96.53% | 0.13 mo | $3,080.00 | $3,002.34 | 97.48% |
| Conservative | $2,500 | $2,416.02 | 96.64% | 0.13 mo | $3,580.00 | $3,502.34 | 97.83% |
| Base | $1,500 | $1,452.30 | 96.82% | 0.05 mo | $2,580.00 | $2,509.62 | 97.27% |
| Base | $2,000 | $1,937.80 | 96.89% | 0.05 mo | $3,080.00 | $3,009.62 | 97.71% |
| Base | $2,500 | $2,423.30 | 96.93% | 0.05 mo | $3,580.00 | $3,509.62 | 98.03% |
| Upside | $1,500 | $1,454.50 | 96.97% | 0.02 mo | $2,580.00 | $2,511.82 | 97.36% |
| Upside | $2,000 | $1,940.00 | 97.00% | 0.02 mo | $3,080.00 | $3,011.82 | 97.79% |
| Upside | $2,500 | $2,425.50 | 97.02% | 0.02 mo | $3,580.00 | $3,511.82 | 98.10% |

In every scenario the setup fee net of Stripe covers cash CAC immediately at deposit. Year-1 = setup + 12 × $90, minus CAC, 12 months of retainer Stripe fees, and 12 × $2.00 assumed hosting. These margins are **not** SDE margins: they exclude labor, software subscriptions, and shared overhead.

---

## 3. Self-Funding Break-Even for Portfolio R&D (ParcelMark & Deadstock)

Net retainer contribution = $90.00 − $3.54 Stripe − $2.00 assumed hosting COGS = **$84.46 / month**.

Verified Higgsfield monthly list prices (Oct 2026): Starter $19, Plus $59, Ultra (3,000 credits) $129. Other stack items (hosting platform, domains, other AI tokens, SaaS) are **NOT PROVIDED** as verified bills, so burn is modeled as all-in bands.

| Monthly portfolio R&D burn | Active $90/mo retainer clients needed (MRR only) | Gross MRR at that count | Setup closes / month to cover (ramp) at $1,500 / $2,000 / $2,500 |
|---|---|---|---|
| $250 | **3** | $270.00 | 1 / 1 / 1 |
| $500 | **6** | $540.00 | 1 / 1 / 1 |
| $1,000 | **12** | $1,080.00 | 1 / 1 / 1 |

Higgsfield alone: Starter or Plus is covered by **1** retainer client; Ultra by **2**.

Note: setup fees are one-time cash. Using them to fund recurring burn works only while closes continue each month, and buyers discount one-time revenue. Recurring burn should ultimately be covered by recurring MRR.

---

## 4. Exit Value Compounding at Flippa 2.5x–4.5x SDE (HYPOTHETICAL illustration)

Per active $90/mo retainer client, per year: gross $1,080.00 − Stripe $42.48 − assumed hosting COGS $24.00 = **$1,013.52 net SDE contribution**. Setup fees are excluded.

| Active retainer clients | Annual recurring gross | TTM recurring SDE | 2.5x | 3.5x | 4.5x | Largest client share |
|---|---|---|---|---|---|---|
| 10 | $10,800.00 | $10,135.20 | $25,338.00 | $35,473.20 | $45,608.40 | 10.00% |
| 25 | $27,000.00 | $25,338.00 | $63,345.00 | $88,683.00 | $114,021.00 | 4.00% |
| 50 | $54,000.00 | $50,676.00 | $126,690.00 | $177,366.00 | $228,042.00 | 2.00% |
| 100 | $108,000.00 | $101,352.00 | $253,380.00 | $354,732.00 | $456,084.00 | 1.00% |

**Diligence reality:** These are illustrative multiples, not a valuation. Pure one-time setup fees are heavily discounted or valued at lower multiples unless backed by repeatable acquisition and sticky MRR. A real exit valuation requires 12+ months of bank-reconciled financials, low churn, transferable contracts/domains, and single-client concentration under 20%. `dashboard_summary.json` correctly withholds any valuation range while the business is PRE_REVENUE.

---

## Risks, Unknowns & Governance

1. **Credit eligibility unknown.** Whether the $300 credit is still available to Wade's account is UNVERIFIED. Even if available, it cannot pay for Vertex AI / Gemini / Imagen on signups or upgrades on or after 2026-11-16.
2. **Funnel rates are hypothetical.** No outreach has closed yet. Replace assumptions with observed stage conversions from `pipeline/leads.csv` once Sprint 1 runs.
3. **Labor excluded.** Founder/build time is the dominant real cost per demo and per close.
4. **Hosting COGS $2.00/client/month is an assumption.** Replace with actual invoices.
5. **Page yield.** Lead counts assume 20 results per Text Search page.
6. **Pricing drift.** Google, Stripe, and Higgsfield prices change; Higgsfield is running a sale. Re-verify before any external use.
7. **Venture naming mismatch.** `pipeline/leads.csv` tags Happel Digital leads as `cash_engine`, while `export_dashboard_json.py` reports `happel_digital`. Ledger rows must use `happel_digital` or they will not appear in the dashboard's venture breakdown (see closing kit).
8. **Governance.** Human review required before any number is shared externally. External client outreach stays strict human-in-the-loop. Illustrative assumptions must stay labelled hypothetical. No Slack post was made from this sprint.

---

## Addendum (2026-12-25) — Imagen 3/4 Deprecation & Gemini Nano Banana 2.1 Update

Google officially shut down Imagen 3/4 GA endpoints on Vertex AI on **June 30, 2026** (`https://docs.cloud.google.com/vertex-ai/generative-ai/docs/deprecations`) and on the Gemini API on **August 17, 2026**, replacing them with **Gemini Nano Banana 2.1 (`gemini-nano-banana-2.1`)** at **`$0.0336` per 1K image** standard (`$0.0168` batch 1K, `$0.0504` 2K; `https://ai.google.dev/gemini-api/docs/pricing`).

`run_gcp_roi_model.py` and `gcp_roi_model_results.json` have been updated accordingly:
- **Demo variable cost (4 × 1K images + Gemini 2.5 Flash copy):** `$0.084650` → **`$0.139050`** (`$0.134400` images + `$0.004650` copy; `$0.071850` if using 1K Batch API at `$0.0168`/image).
- **Updated Hypothetical Funnel Cash CAC (ex-labor):**
  - Conservative (`0.0675%`): **`$17.23`** in-credit / **`$19.82`** post-credit (was `$11.18` / `$13.78`).
  - Base (`0.3563%`): **`$6.19`** in-credit / **`$6.68`** post-credit (was `$3.90` / `$4.39`).
  - Upside (`1.3781%`): **`$2.74`** in-credit / **`$2.86`** post-credit (was `$1.70` / `$1.83`).
- **Bottom-line impact:** Negligible—setup gross margins remain `95.9%–97.0%`, payback is still immediate at deposit, and R&D self-funding thresholds (3 / 6 / 12 active `$90/mo` clients) are unchanged.
