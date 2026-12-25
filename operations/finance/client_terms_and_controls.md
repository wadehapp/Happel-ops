# Happel Digital — Client Service Terms & Internal Financial Controls

**Parent:** ARTEX Data | **Venture:** Happel Digital (`happel_digital`) | **Owner:** Accountant
**Prepared:** December 24, 2026 (America/Detroit)
**Status:** **APPROVED — Locked Dec 24, 2026 by Wade Happel** (plain-English business terms for Monday, Dec 28 launch; have a licensed attorney review if expanding to larger contracts)

---

## PART 1: 1-Page Plain-English Client Service Agreement (Client-Facing)

> *Send this 1-page summary with the 50% deposit Payment Link. Client replies "Approved" by email or signs below before Stage 2 onboarding begins.*

### Happel Digital — Website Build & Care Plan Terms

**Provider:** Happel Digital (an ARTEX Data venture) · **Contact:** Wade Happel (`wade@artexdata.co`)

#### 1. Scope & Packages
- **Starter — `$1,500` setup + `$90/mo` Care Plan:** Mobile-first 1-page site (up to 5 sections), click-to-call/SMS, Google Maps embed, verified local copy, custom domain setup, SSL & managed hosting.
- **Growth *(Recommended)* — `$2,000` setup + `$90/mo` Care Plan:** Multi-section conversion site (services/menu/gallery/reviews), booking or lead-capture form, Google Business Profile optimization, local SEO schema & analytics.
- **Flagship — `$2,500` setup + `$90/mo` Care Plan:** Everything in Growth plus custom motion hero loop (commercial rights included), custom photo curation, priority turnaround & quarterly refresh.
- Includes up to **2 rounds of reasonable revisions** prior to launch sign-off. Major feature additions outside the selected package are quoted separately in writing.

#### 2. Payment Schedule & Methods (ACH or Card)
- **50% Deposit:** Due before Stage 2 onboarding and custom build work begins.
- **50% Launch Balance:** Due upon launch sign-off, prior to custom domain DNS cutover and handover. *(Clients may optionally pay 100% upfront.)*
- **Payment Methods:** Pay via **ACH Bank Transfer** (preferred for setup fees) or **Credit/Debit Card** through our secure Stripe Payment Link.
- **Separate Billing:** The setup fee and the `$90/mo` Care Plan are always billed separately (never bundled).

#### 3. Deposit Refundability & Project Timeline
- **Before Stage 2 Work Starts:** If you cancel within **48 hours** of paying the deposit and before Stage 2 build work has started, the deposit is **100% refundable** minus non-refundable payment processing fees.
- **Once Stage 2 Work Begins:** The 50% deposit is **non-refundable**, as it covers reserved build capacity, design, and development work.
- **Client Materials & Delays:** Please provide requested onboarding materials (logo, photos, hours, menu/services, domain access) within 14 days. If a project stalls for **30+ days** due to missing client materials or feedback, work pauses and the deposit remains non-refundable. Projects paused more than 60 days may require a restart fee.

#### 4. Domain Ownership & Year 2+ Renewal
- **You Own Your Domain:** Once the setup fee is paid in full, you retain 100% ownership of your domain name.
- **Year 1:** If Happel Digital registers a new standard `.com` domain for you, Year 1 registration (up to `$15`) is included in your setup fee.
- **Year 2+:** While your `$90/mo` Care Plan is active, Happel Digital covers standard `.com` renewal (up to `$20/yr`). If you cancel the Care Plan, we transfer the domain to your preferred registrar at **$0 transfer fee** (standard registrar renewal rates apply thereafter).

#### 5. `$90/mo` Hosting & Care Plan (Cancellation Policy)
- **Billing Start:** Begins on your **launch date** as an auto-renewing monthly Stripe subscription (month-to-month, no long-term lock-in unless a 12-month term is elected).
- **What's Included:** Managed hosting, SSL certificate, uptime monitoring, security/platform maintenance, and minor monthly text/photo/hours updates (up to 30 minutes/month).
- **Cancellation:** Either party may cancel with **15 days' written notice** before the next billing date (no partial-month refunds). Upon cancellation and full payment of the setup fee, Happel Digital will deliver a clean export of your website files and cooperate with DNS/domain handover within **7 business days**.

#### 6. Content Rights & Liability
- You confirm that all photos, logos, and copy you supply are owned by or licensed to your business. Happel Digital's total liability under this agreement is limited to the fees paid by you in the prior 3 months.

**Acceptance:**
- Business Name: `___________________________` | Contact Name: `___________________________`
- Selected Package: `[ ] Starter ($1,500)` `[ ] Growth ($2,000)` `[ ] Flagship ($2,500)` + `$90/mo` Care Plan
- Payment Preference (Setup): `[ ] ACH Bank Transfer` `[ ] Credit/Debit Card`
- Signature / Email Reply Confirmation: `___________________________` | Date: `____________`

---

## PART 2: Internal Accounting & Cash Controls (Accountant Standing Rules)

### 1. Pricing, Discount & Payment Method Controls
- **Hard Floor:** Starter **`$1,500`** setup. Never quote below `$1,500` without Wade's explicit written approval.
- **Retainer Rule:** Never discount the **`$90/mo`** Care Plan (`$86.46/mo` net after Stripe `$3.54` fee). On **Cloudflare Pages Free (`$0/mo` hosting)**, Year-1 recurring SDE rises to **`$86.46/mo` (`$1,037.52/yr`, `96.07%` margin)** — up **`+$2.00/mo` (`+$24.00/yr`, `+2.22 pp`)** vs. the prior `$2/mo` hosting assumption (`$84.46/mo` / `$1,013.52/yr`). In Year 2+, covering standard `.com` renewal via **Cloudflare Registrar** (at-cost wholesale, `~$10.44/yr` vs. `$12–$20/yr` retail) keeps net recurring SDE at **`~$1,027.08/yr` (`~$85.59/mo`, `95.10%` margin)**.
- **ACH Push on Setup Fees:** Enable **US Bank Account (ACH)** alongside Card on every Stripe Payment Link for setup fees.
  - Card 50/50 split fees: `$44.10` (Starter), `$58.60` (Growth), `$73.10` (Flagship).
  - ACH fees (`0.8%`, capped at `$5.00` per payment): `$10.00` total on 50/50 split (`$5.00` if paid 100% upfront) — saving **`$34–$68` per closed client**.

### 2. Unearned Deposit Tracking (Deferred Revenue Control)
- **Ledger Basis:** `revenue_ledger.csv` remains **cash-basis** so every row reconciles 1:1 with Stripe balance transactions and business checking deposits (`revenue_type=setup_one_time`, `venture=happel_digital`).
- **Cash-Lock Rule:** Until the client signs off at launch and the second 50% balance is invoiced, treat the initial 50% deposit as **Unearned Customer Cash (Liability)**, not spendable profit.
  - Allowed before launch: direct client COGS (e.g., `$12` domain registration, or 1 month of Higgsfield Plus at `$47` if Flagship).
  - **Blocked before launch:** owner draws, non-essential SaaS, paid ads, or speculative spend.
- **Unearned Deposit Register (maintained by Accountant):**

| Client ID | Client Name | Package | Deposit Date | Deposit Net (`$`) | Status (`UNEARNED` / `EARNED` / `REFUNDED`) | Launch Sign-Off Date |
|---|---|---|---|---:|---|---|
| *(none — PRE_REVENUE)* | — | — | — | `$0.00` | — | — |

### 3. Tax Reserve Workflow (25–30% Monthly Sweep)
- **Target Rate:** Sweep **30%** (hard minimum **25%**) of **Monthly Net Profit** into a dedicated **Business Tax Reserve** savings account.
  - Formula: `Monthly Net Profit = Total Net Cash In (earned) − Total Operating Expenses (COGS + OpEx)` *(excluding owner draws)*.
- **Schedule:** Calculate and transfer by the **5th of each month** as part of Monthly Close (e.g., January profit swept by Feb 5).
- **Quarterly Estimated Taxes:** Pay federal estimated taxes (IRS Form 1040-ES: Apr 15, Jun 15, Sep 15, Jan 15) and applicable state estimated taxes strictly from this reserve. Never borrow from the Tax Reserve for operating expenses or owner draws. *(Confirm final effective rate with Wade's CPA once YTD profit exceeds `$5,000`.)*

### 4. Monthly Close, Receipts & Spend Guardrails
1. **Receipts Folder:** Save every Stripe payment receipt, payout report, registrar receipt, and vendor invoice PDF to `/workspace/operations/finance/receipts/`. No receipt = unverified (`audit_status` stays `INCOMPLETE`).
2. **Zero Commingling:** Dedicated ARTEX Data / Happel Digital business checking, Stripe account, and business card only.
3. **Monthly Close (by the 5th):**
   - Match 100% of `revenue_ledger.csv` and `expense_ledger.csv` rows to bank & Stripe statements (`bank_reconciled=true` only after match).
   - Flip launched deposits from `UNEARNED` → `EARNED` in the register above.
   - Sweep 25–30% of earned Monthly Net Profit to Tax Reserve.
   - Run `python3 /workspace/operations/finance/export_dashboard_json.py` and confirm `audit_status=VERIFIED`.
4. **Pre-Revenue & Infrastructure Spend Caps (Active Now):**
   - **Cloudflare (`wadehapp10@gmail.com` — Pages + DNS control plane):** **Free tier (`$0/mo`) only** — unlimited static bandwidth and auto SSL. **No Workers Paid (`$5/mo+`), Pro/Business zones (`$20/mo+`), R2/D1 paid tiers, or paid add-ons without Wade's explicit approval.** Keep `artexdata.co` DNS on Porkbun for now until after Grok Teams credits clear. For future Year 2+ client `.com` renewals (or new client domain registrations after deposit clears), prefer **Cloudflare Registrar** (at-cost wholesale pricing, zero markup) to protect Care Plan margin.
   - **GCP Places API:** `32 req/day` free-tier cap until Wade approves `$300` credit burn (`200 req/day` = `$7/day` hard ceiling; 90-day trial expires **March 25, 2027**).
   - **Higgsfield / Paid APIs / Ads:** **`$0`** until Client #1's 50% deposit settles in Stripe (max 1 month of Higgsfield Plus at `$47` if needed for Flagship, then cancel).
