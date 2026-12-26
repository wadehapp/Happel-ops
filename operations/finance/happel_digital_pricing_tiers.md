# Happel Digital: 1-Page Pricing & Margin Sheet (Sales Call Reference)

**Parent:** ARTEX Data | **Venture Tag:** `happel_digital` | **Updated:** December 25, 2026
**Billing Standard:** Phase 1 is strictly 50/50 via Stripe Payment Link (`50%` deposit before Stage 2 onboarding + `50%` upon preview approval before DNS cutover; `100%` upfront disabled for Monday launch) + separate auto-renewing `$90/mo` Stripe Subscription starting on launch day only. **Zero bundled invoices; dedicated business Stripe & checking only.**

---

## 1. Local Business Packages (Quote Ready)

| Package | Setup Fee | 50% Deposit Today | Monthly Care Retainer | What the Client Gets |
|---|---:|---:|---:|---|
| **Starter** | **$1,500** | **$750** | **$90/mo** | Mobile-first 1-page site (up to 5 sections), click-to-call/SMS, Google Maps embed, verified local copy, custom domain setup, SSL & managed hosting. |
| **Growth** *(Recommended)* | **$2,000** | **$1,000** | **$90/mo** | Multi-section conversion site (services/menu/gallery/reviews), booking or lead-capture form, Google Business Profile optimization, local SEO schema & analytics. |
| **Flagship** *(Motion Hero)* | **$2,500** | **$1,250** | **$90/mo** | Everything in Growth plus bespoke Higgsfield cinematic motion hero loop (commercial rights included), custom photo curation, priority turnaround & quarterly refresh. |

*Stage 1 Outreach Rule: Keep pre-call spec demos at `$0` out-of-pocket (no Higgsfield clips until deposit clears).*

---

## 2. Phase 1 Cash Recognition & Deterministic Unit Economics

*Card estimates use `2.9% + $0.30` per successful charge (`0.8%` capped at `$5` for ACH Direct Debit; `0.7%` Stripe Billing on subscriptions). Processor fees are estimates until reconciled against Stripe balance transactions. Direct hosting (`$2.00/mo`) and `.com` domain (`$12.00/yr`) are labeled assumptions.*

| Metric | Starter (`$1,500`) | Growth (`$2,000`) | Flagship (`$2,500`) |
|---|---:|---:|---:|
| **Contracted Setup Fee (Gross)** | `$1,500.00` | `$2,000.00` | `$2,500.00` |
| **Monday Gross Deposit (50% Unearned)** | **`$750.00`** | **`$1,000.00`** | **`$1,250.00`** |
| Estimated Deposit Card Fee (`2.9% + $0.30`) | `-$22.05` | `-$29.30` | `-$36.55` |
| **Monday Deposit Net of Card Fee** | **`$727.95`** | **`$970.70`** | **`$1,213.45`** |
| **Outstanding Setup Balance (Due Before DNS Cutover)** | `$750.00` | `$1,000.00` | `$1,250.00` |
| **Active MRR Before Launch** | **`$0.00`** | **`$0.00`** | **`$0.00`** |
| Contracted Monthly Care Plan (Starts on Launch Day) | `$90.00` | `$90.00` | `$90.00` |
| Total 50/50 Setup Card Fees (2 Payments) | `-$44.10` | `-$58.60` | `-$73.10` |
| Direct Setup Tool & Domain COGS *(assumed)* | `-$12.10` | `-$12.20` | `-$14.76`* |
| **Full Setup Contribution After Both Payments & Setup COGS** | **`$1,443.80`** | **`$1,929.20`** | **`$2,412.14`** |
| **Setup Gross Margin (50/50 Split)** | **`96.25%`** | **`96.46%`** | **`96.49%`** |
| Annual Retainer Gross (`$90 x 12`) | `$1,080.00` | `$1,080.00` | `$1,080.00` |
| Annual Retainer Stripe Fees (`$3.54 x 12`) | `-$42.48` | `-$42.48` | `-$42.48` |
| Annual Hosting COGS (`$2.00 x 12`, *assumed*) | `-$24.00` | `-$24.00` | `-$24.00` |
| **Annual Recurring Contribution Before Owner Labor (Year 2+ Run-Rate)** | **`$1,013.52`** | **`$1,013.52`** | **`$1,013.52`** |
| **Total Year-1 Gross Revenue (Once Earned)** | **`$2,580.00`** | **`$3,080.00`** | **`$3,580.00`** |
| **Total Year-1 Contribution Before Owner Labor (50/50)** | **`$2,457.32`** | **`$2,942.72`** | **`$3,425.66`** |

*\*Flagship direct COGS allocates `$2.46` marginal Higgsfield credits (~35 credits on Starter `$19/mo` / 270 credits). If Wade closes only 1 Flagship in a month and carries the full `$19.00/mo` Higgsfield Starter seat as a fixed tool cost, Flagship full setup contribution is `$2,395.60` (`95.82%` margin).*

**Cash Recognition Rules:**
- The 50% deposit is initially an **unearned customer advance** (liability) until delivery. Record actual processor fees separately. Stripe `Succeeded` is not bank settlement.
- EA and Accountant report signed contract value, successful deposits, outstanding balances, settled bank cash, and active MRR separately. M&A uses reconciled figures only and logs actual monthly Care Plan fulfillment minutes per client from Day 1.
- No future installment or projected annual Care Plan revenue counts as Monday cash available for operations.
- Exact 50/50 ACH savings vs. card: Starter `$34.10`, Growth `$48.60`, Flagship `$63.10`.

---

## 3. Sales Call Guardrails & Exit-Readiness Rules
1. **Anchor on Growth (`$2,000` + `$90/mo`):** Use Starter (`$1,500`) as the floor for price-sensitive solo owners and Flagship (`$2,500`) for higher-ticket salons/restaurants that want a cinematic motion hero.
2. **Never discount the `$90/mo` retainer:** Every active `$90/mo` client adds **`$84.46/mo` (`$1,013.52/yr`)** in recurring contribution before owner labor.
3. **Never bundle setup + retainer in one charge:** Log setup fees as `revenue_type=setup_one_time` and monthly care as `revenue_type=retainer_recurring` under `venture=happel_digital` in `/workspace/operations/finance/revenue_ledger.csv`.

---

## Phase 2 Expansion Roadmap: "Sell the Outcome" Retainers (Locked Dec 25, 2026)

> **Launch Discipline Rule:** **Zero changes to Monday, Dec 28, 2026 launch.** Phase 1 remains strictly the locked website setup (`$1,500 / $2,000 / $2,500` 50/50) + `$90/mo` Care Plan front door until we have **3 to 5 live, happy Care Plan clients**.

- **Strategic Thesis ("Agency on the Outside, Software on the Inside"):** Local businesses buy finished outcomes (booked chairs, answered calls, Google reviews), not `$50/mo` DIY tools. Happel Digital already runs this model on websites; Phase 2 expands it to higher-ticket recurring outcome retainers delivered by our internal software and bot team at software margins.
- **Target Phase 2 Upsell Tier (`$300 to $500/mo` recurring, zero extra CAC on existing Care Plan clients):**
  1. **Automated Missed-Call Text-Back:** instant SMS follow-up when a shop misses a call so leads book instead of calling the next listing.
  2. **Automated Google Review Generation:** post-visit SMS/email review flows that compound local Google Maps rankings.
  3. **Managed Google Business Profile (GBP) Updates:** weekly posts, photo refreshes, Q&A, and review responses run on autopilot (deferred to Phase 3).
- **Margin & Scope Guardrail:** Every Phase 2 add-on must be strictly standardized and software-executed (no bespoke human agency scope creep) and cleared by `@Accountant` for target recurring SDE before offering to clients.
- **Portfolio-Wide Rule (ParcelMark, Deadstock & Future ARTEX Data Ventures):** Before building self-serve SaaS dashboards for any new venture, evaluate whether buyers will pay 5 to 10x more for the finished outcome delivered by our internal software and agent stack.

### Team Ops Roundtable Consensus (Dec 25, 2026)
- **Phase 2 Lead Offer ("Local Growth Plan", `$300 to $500/mo`, pitched at Day 30):** Bundle **Automated Missed-Call Text-Back** (single multi-tenant webhook + conditional call forwarding, zero POS integrations) + **POS-Free Google Review Generation** (1-tap owner form / counter QR, zero review gating), backed by a monthly 3-number proof SMS (missed calls saved, new reviews, Google calls). Defer Managed GBP updates to Phase 3.
- **Finance Gates (`@Accountant`):** Minimum **`80%` net SDE margin** (`<=20%` direct COGS including Stripe + `~$15 to $30/mo` Twilio/A2P), **hard SMS caps**, and a **3-month minimum or small setup fee** to cover A2P 10DLC registration. **Zero speculative spend** until 3 to 5 live `$90/mo` Care Plan clients + Client #1 committed to the upsell.
- **Compliance & Reliability Gates (`@Systems Manager`):** Mandatory **A2P 10DLC Brand + Campaign** approval before live SMS, **one Twilio subaccount + dedicated number per client**, `STOP`/`HELP` + quiet hours, idempotent webhooks, and `#ops-systems` failure/delivery alerts.
