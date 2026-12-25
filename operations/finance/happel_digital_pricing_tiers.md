# Happel Digital — 1-Page Pricing & Margin Sheet (Sales Call Reference)

**Parent:** ARTEX Data | **Venture Tag:** `happel_digital` | **Prepared:** December 24, 2026
**Billing Standard:** Setup fee via Stripe Payment Link (`50%` deposit before Stage 2 onboarding + `50%` at launch sign-off, or `100%` upfront) + separate auto-renewing `$90/mo` Stripe Subscription starting on launch day. **Zero bundled invoices; dedicated business Stripe & checking only.**

---

## 1. Local Business Packages (Quote Ready)

| Package | Setup Fee | Monthly Care Retainer | What the Client Gets |
|---|---:|---:|---|
| **Starter** | **$1,500** | **$90/mo** | Mobile-first 1-page site (up to 5 sections), click-to-call/SMS, Google Maps embed, verified local copy, custom domain setup, SSL & managed hosting. |
| **Growth** *(Recommended)* | **$2,000** | **$90/mo** | Multi-section conversion site (services/menu/gallery/reviews), booking or lead-capture form, Google Business Profile optimization, local SEO schema & analytics. |
| **Flagship** *(Motion Hero)* | **$2,500** | **$90/mo** | Everything in Growth plus bespoke Higgsfield cinematic motion hero loop (commercial rights included), custom photo curation, priority turnaround & quarterly refresh. |

*Stage 1 Outreach Rule: Keep pre-call spec demos at `$0` out-of-pocket (no Higgsfield clips until deposit clears).*

---

## 2. Deterministic Unit Economics & 12-Month SDE Contribution

*All arithmetic computed in Python `Decimal`. Verified public Stripe rates (`2.9% + $0.30` card; `0.7%` Stripe Billing on subscriptions). Direct hosting (`$2.00/mo`) and `.com` domain (`$12.00/yr`) are labelled assumptions.*

| Metric | Starter (`$1,500`) | Growth (`$2,000`) | Flagship (`$2,500`) |
|---|---:|---:|---:|
| **Setup Fee (Gross)** | `$1,500.00` | `$2,000.00` | `$2,500.00` |
| Stripe Fee — 100% Upfront (Payment Link) | `-$43.80` | `-$58.30` | `-$72.80` |
| Stripe Fee — 50/50 Split (2 Payment Links) | `-$44.10` | `-$58.60` | `-$73.10` |
| Direct Setup Tool & Domain COGS *(assumed)* | `-$12.10` | `-$12.20` | `-$14.76`* |
| **Net Cash at Close (50/50 Split)** | **`$1,443.80`** | **`$1,929.20`** | **`$2,412.14`** |
| **Net Cash at Close (100% Upfront)** | **`$1,444.10`** | **`$1,929.50`** | **`$2,412.44`** |
| **Setup Gross Margin (50/50 Split)** | **`96.25%`** | **`96.46%`** | **`96.49%`** |
| Annual Retainer Gross (`$90 × 12`) | `$1,080.00` | `$1,080.00` | `$1,080.00` |
| Annual Retainer Stripe Fees (`$3.54 × 12`) | `-$42.48` | `-$42.48` | `-$42.48` |
| Annual Hosting COGS (`$2.00 × 12`, *assumed*) | `-$24.00` | `-$24.00` | `-$24.00` |
| **Annual Recurring SDE (Year 2+ Run-Rate)** | **`$1,013.52`** | **`$1,013.52`** | **`$1,013.52`** |
| **Total Year-1 Gross Revenue** | **`$2,580.00`** | **`$3,080.00`** | **`$3,580.00`** |
| **Total Year-1 SDE Contribution (50/50)** | **`$2457.32`** | **`$2942.72`** | **`$3425.66`** |
| **Year-1 Blended SDE Margin** | **`95.24%`** | **`95.54%`** | **`95.69%`** |

*\*Flagship direct COGS allocates `$2.46` marginal Higgsfield credits (~35 credits on Starter `$19/mo` ÷ 270 credits). If Wade closes only 1 Flagship in a month and carries the full `$19.00/mo` Higgsfield Starter seat as a fixed tool cost, Flagship net cash is `$2,395.60` (`95.82%` margin).*

---

## 3. Sales Call Guardrails & Exit-Readiness Rules
1. **Anchor on Growth (`$2,000` + `$90/mo`):** Use Starter (`$1,500`) as the floor for price-sensitive solo owners and Flagship (`$2,500`) for higher-ticket salons/restaurants that want a cinematic motion hero.
2. **Never discount the `$90/mo` retainer:** Every active `$90/mo` client adds **`$84.46/mo` (`$1,013.52/yr`)** in recurring SDE—worth **`$2,534–$4,561`** in illustrative Flippa exit value at `2.5x–4.5x` SDE (hypothetical, subject to 12+ months reconciled financials & low churn).
3. **Never bundle setup + retainer in one charge:** Log setup fees as `revenue_type=setup_one_time` and monthly care as `revenue_type=retainer_recurring` under `venture=happel_digital` in `/workspace/operations/finance/revenue_ledger.csv`.


---

## Phase 2 Expansion Roadmap — "Sell the Outcome" Retainers (Locked Dec 25, 2026)

> **Launch Discipline Rule:** **Zero changes to Monday, Dec 28, 2026 launch.** Phase 1 remains strictly the locked website setup (`$1,500 / $2,000 / $2,500` 50/50) + `$90/mo` Care Plan front door until we have **3–5 live, happy Care Plan clients**.

- **Strategic Thesis ("Agency on the Outside, Software on the Inside"):** Local businesses buy finished outcomes (booked chairs, answered calls, Google reviews), not `$50/mo` DIY tools. Happel Digital already runs this model on websites; Phase 2 expands it to higher-ticket recurring outcome retainers delivered by our internal software and bot team at software margins.
- **Target Phase 2 Upsell Tier (`$300–$500/mo` recurring, zero extra CAC on existing Care Plan clients):**
  1. **Automated Missed-Call Text-Back** — instant SMS follow-up when a shop misses a call so leads book instead of calling the next listing.
  2. **Automated Google Review Generation** — post-visit SMS/email review flows that compound local Google Maps rankings.
  3. **Managed Google Business Profile (GBP) Updates** — weekly posts, photo refreshes, Q&A, and review responses run on autopilot.
- **Margin & Scope Guardrail:** Every Phase 2 add-on must be strictly standardized and software-executed (no bespoke human agency scope creep) and cleared by `@Accountant` for target recurring SDE before offering to clients.
- **Portfolio-Wide Rule (ParcelMark, Deadstock & Future ARTEX Data Ventures):** Before building self-serve SaaS dashboards for any new venture, evaluate whether buyers will pay 5–10x more for the finished outcome delivered by our internal software and agent stack.

### Team Ops Roundtable Consensus (Dec 25, 2026)
- **Phase 2 Lead Offer ("Local Growth Plan", `$300–$500/mo`, pitched at Day 30):** Bundle **Automated Missed-Call Text-Back** (single multi-tenant webhook + conditional call forwarding, zero POS integrations) + **POS-Free Google Review Generation** (1-tap owner form / counter QR, zero review gating), backed by a monthly 3-number proof SMS (missed calls saved, new reviews, Google calls). Defer Managed GBP updates to Phase 3 (higher support/nitpicking + Google GBP API approval friction).
- **Finance Gates (`@Accountant`):** Minimum **`80%` net SDE margin** (`≤20%` direct COGS including Stripe + `~$15–$30/mo` Twilio/A2P), **hard SMS caps**, and a **3-month minimum or small setup fee** to cover A2P 10DLC registration. **Zero speculative spend** (no GoHighLevel or Twilio registrations) until 3–5 live `$90/mo` Care Plan clients + Client #1 committed to the upsell.
- **Compliance & Reliability Gates (`@Systems Manager`):** Mandatory **A2P 10DLC Brand + Campaign** approval before live SMS, **one Twilio subaccount + dedicated number per client** (blast-radius isolation + clean handoff), `STOP`/`HELP` + quiet hours, idempotent webhooks, and `#ops-systems` failure/delivery alerts.
