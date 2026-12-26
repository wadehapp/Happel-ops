# GPT-6.3 Astra Unified Commercial, Contract, Pricing & SDE Audit

- **Date:** 2026-12-25 (America/Detroit)
- **Lead:** Accountant (combined with Mergers & Acquisitions)
- **Model:** `gpt-6.3-astra` (`status=incomplete`, `reasoning=medium`)
- **Usage & Cost:** `15511` input (`0` cached), `5500` output (`150` reasoning), **estimated cost `$0.3441`** (within `$0.50` cap)
- **Files Audited (7):** `client_terms_and_controls.md`, `Happel-Digital-Client-Service-Agreement.md`, `command_center_finance_contract.md`, `compute_sde_rollup.py`, `happel_digital_pricing_tiers.md`, `happel_digital_closing_kit.md`, `sde-financial-schema.md`

---

## 1. **Top 8 Critical Risks & Cross-File Contradictions (Ranked by Dollar Impact)**

**Launch verdict: CONDITIONAL GO for sales outreach. HOLD live payment collection until the payment, contracting, and bank-account controls below are confirmed.**

The pricing itself is commercially viable. The largest financial risks are overstated transferable earnings, unverified payment infrastructure, premature revenue recognition, and personal contractual exposure.

This is a static audit of all seven supplied files. Stripe account settings, actual bank connectivity, webhook implementations, deployed code, entity registrations, and live ledgers were not independently accessible. Findings distinguish documented defects from implementation risks. December 2026 tax rules and processor pricing should be reconfirmed against then-current official guidance.

Dollar rankings use illustrative scaling scenarios, not projected sales. Uncapped legal exposures are ranked by practical launch priority rather than theoretical maximum loss.

### Risk 1: Recurring SDE and exit value are materially overstated

**Severity: CRITICAL | Illustrative exposure: $75,000-$135,000 of enterprise value per 100 clients**

**Exact files involved:**
- `client_terms_and_controls.md`, Part 2, §1, `Retainer Rule`
- `happel_digital_pricing_tiers.md`, §2, `Annual Recurring SDE`, and §3, Rule 2
- `happel_digital_closing_kit.md`, §§1.2 and 2.3
- `compute_sde_rollup.py`, `sde = q2(noi + addbacks)`
- `sde-financial-schema.md`, §3 and Exit-Readiness Guardrail 3

**The concrete trap:** The documents equate payment-processing contribution with transferable SDE. The Care Plan promises 30 minutes of monthly updates, monitoring, maintenance, hosting, and domain administration. No corresponding owner labor cost is modeled.

At 100 active customers:

| Metric | Annual amount |
|---|---:|
| Gross subscription revenue | $108,000 |
| Stripe fees at documented assumptions | ($4,248) |
| Claimed Year-1 recurring SDE | $103,752 |
| Included update entitlement | 600 hours |
| Replacement labor at illustrative $50/hour | ($30,000) |
| Contribution after that labor alone | $73,752 |
| Potential valuation difference at 2.5x-4.5x | $75,000-$135,000 |

This assumes full use of the included update entitlement. It excludes monitoring, support administration, renewals, sales, and management.

An owner-operator buyer may accept owner labor within traditional SDE. A financial buyer needing replacement staff will normalize it. Those are different valuation bases.

**Exact fix/patch:** Rename the pricing metric `Recurring Contribution Before Owner Labor and Overhead`. Track actual fulfillment minutes by client from day one. Produce separate outputs for reported SDE, normalized owner-operator SDE, and replacement-labor-adjusted EBITDA.

### Risk 2: The rollup recognizes unearned customer deposits as profit

**Severity: CRITICAL | Exposure: Up to $25,000 of premature earnings per 20 open Flagship deposits**

**Exact files involved:**
- `client_terms_and_controls.md`, Part 2, §2, `Cash-Lock Rule`
- `happel_digital_closing_kit.md`, §2.2, example row `REV-YYYYMM-001`
- `sde-financial-schema.md`, §§1 and 3
- `compute_sde_rollup.py`, `b["gross_rev"] += gross`
- `command_center_finance_contract.md`, §5, Rule 2

**The concrete trap:** The internal controls call deposits liabilities, while the Python rollup books every positive `setup_one_time` receipt as revenue immediately.

The deposit register has no programmatic connection to the rollup.

A $1,250 Flagship ACH deposit received December 30 produces:

| Accounting treatment | Current rollup | Earned-revenue treatment, assuming no performance yet |
|---|---:|---:|
| Gross cash collected | $1,250 | $1,250 |
| ACH fee | $5 | $5 |
| Recognized setup revenue | $1,250 | $0 |
| Customer advance liability | $0 | $1,250 |
| Contribution before other expenses | $1,245 | ($5) |

The deposit register also tracks **net deposits**, understating the customer obligation by the processing fee. The gross amount paid is generally the starting point for measuring the advance.

Twenty unearned Flagship deposits inflate reported revenue by $25,000. Applying the documents' illustrative multiples mechanically would imply $62,500-$112,500 in unsupported valuation.

**Exact fix/patch:** Maintain a gross customer-advance subledger and a separate earned-revenue schedule. Capture `contract_id`, `payment_stage`, `gross_advance_usd`, `recognized_amount_usd`, `recognition_date`, and `performance_status`. Calculate SDE from earned revenue, not cash collections. Do not treat sign-off plus invoicing alone as proof that every performance obligation has been satisfied.

### Risk 3: Personal liability, inconsistent acceptance, and missing IP ownership

**Severity: CRITICAL | Exposure: Potentially exceeds the entire venture's revenue and assets**

**Exact files involved:**
- `client_terms_and_controls.md`, Part 1, Provider, acceptance instructions, §§4 and 6
- `Happel-Digital-Client-Service-Agreement.md`, Provider, introductory paragraph, §§4, 6 and 7
- `happel_digital_pricing_tiers.md`, §1, Flagship commercial rights promise

**The concrete trap:**

1. The formal agreement names **Wade Happel d/b/a Happel Digital**. Unless an appropriate entity is actually the contracting party, Wade is personally contracting.
2. The internal summary identifies Happel Digital as an ARTEX Data venture without identifying a legal obligor.
3. The formal agreement permits acceptance by payment, while both introductory instructions require affirmative approval.
4. The formal agreement excludes consequential damages. The internal client-facing version does not.
5. Neither agreement establishes ownership of website code, reusable components, generated motion assets, custom copy, or third-party licenses.
6. The liability cap uses the previous three months of fees. That could produce a $270 cap for a mature Care Plan customer or a much larger amount shortly after setup. Its enforceability is not assured.

A buyer cannot safely acquire client relationships or intellectual property merely because Stripe receipts exist.

**Exact fix/patch:** Distribute one versioned controlling agreement only. Identify the actual legal provider, require affirmative prepayment acceptance, establish ownership and license rights, reserve reusable provider IP, add assignment rights for a business sale, and obtain appropriate professional liability and cyber coverage. Do not represent that an LLC exists unless it is formed and properly contracting.

### Risk 4: Final balances and full upfront payments have no reliable canonical booking path

**Severity: CRITICAL | Exposure: $75,000-$125,000 in final balances per 100 completed builds potentially misclassified or omitted**

**Exact files involved:**
- `command_center_finance_contract.md`, §5, Rules 1-4
- `happel_digital_closing_kit.md`, §1.1
- `Happel-Digital-Client-Service-Agreement.md`, §2
- `happel_digital_pricing_tiers.md`, Billing Standard

**The concrete trap:**

The closing kit recommends a second Payment Link for the final balance. The dashboard contract instead describes final balances as invoices.

The webhook rules then:

- Ignore invoiced PaymentIntents.
- Treat `invoice.paid` as the recurring revenue trigger.
- Map only three deposit prices and one Care Plan price.
- Provide no canonical 100% upfront mapping.

A $1,000 Growth final invoice can disappear from setup reporting or be misclassified as recurring revenue. Reusing the $1,000 deposit price on a second Payment Link can classify both payments as deposits.

**Exact fix/patch:** Require these immutable metadata fields on every underlying payment or invoice:

```text
contract_id
client_id
venture
tier
payment_stage = deposit_50pct | final_50pct | upfront_100pct | care_monthly
revenue_type = setup_one_time | retainer_recurring
```

Classify invoice and Payment Link receipts by validated commercial purpose, not merely by Stripe event type. Add dedicated final and upfront prices or generate client-specific Checkout Sessions with validated metadata.

### Risk 5: ACH settlement is being treated as irreversible customer cash

**Severity: CRITICAL | Exposure: Up to $2,500 per setup payment relationship, plus fees and unrecovered work**

**Exact files involved:**
- `client_terms_and_controls.md`, Part 1, §§2-3, and Part 2, §§1-2
- `happel_digital_closing_kit.md`, §3, Steps 1 and 5
- `command_center_finance_contract.md`, §5, Rules 2 and 6
- `Happel-Digital-Client-Service-Agreement.md`, §§2-3

**The concrete trap:** The checklist authorizes Stage 2 when Stripe reports `Succeeded`. That is not a guarantee against subsequent ACH returns, unauthorized debit claims, fraud, or card disputes.

A consumer account used by a small-business owner can carry materially different ACH return rights from a corporate account. A B2B contract alone does not determine the bank account classification.

The current controls also permit spending the deposit before establishing a return reserve.

**Exact fix/patch:** Separate payment status, funds availability, bank reconciliation, and return exposure. Require verified payer identity, captured ACH mandate, matching customer authorization, and a risk-based fulfillment hold before irreversible work or DNS transfer. Maintain a dedicated payment-risk reserve separate from the income-tax reserve.

### Risk 6: Stripe payout readiness and dispute accounting can produce false liquidity

**Severity: CRITICAL | Exposure: Up to 100% of Stripe-held cash unavailable for bank spending**

**Exact files involved:**
- `command_center_finance_contract.md`, §1, `external_accounts_count: 0`
- Same file, §4, `Stale badge`
- Same file, §5, Rule 6
- `happel_digital_closing_kit.md`, §§1.3 and 3
- `client_terms_and_controls.md`, Part 2, §4

**The concrete trap:** The supplied Stripe JSON simultaneously shows:

```json
"charges_enabled": true,
"payouts_enabled": true,
"external_accounts_count": 0
```

This is a documented example, not proof of actual live account status. If representative of production, a warning pill is inadequate.

The dispute rule also instructs the dashboard to deduct disputed cents from `available_usd` immediately. If the Stripe balance already reflects the debit, the dashboard deducts it twice.

**Exact fix/patch:** Make verified payout destination and account requirements a precollection launch gate. Read Stripe's balance as authoritative. Record dispute exposure in a separate reconciliation table and derive actual financial effects from Stripe balance transactions, not manually adjusted balance snapshots.

### Risk 7: Texas sales tax and federal income-tax treatment are not integrated into billing

**Severity: HIGH | Illustrative exposure: Up to $31,680 on 100 fully taxable Texas Flagship client-years under the stated assumptions**

**Exact files involved:**
- `client_terms_and_controls.md`, Part 2, §3
- `Happel-Digital-Client-Service-Agreement.md`, §2
- `happel_digital_closing_kit.md`, §2.2
- `sde-financial-schema.md`, §1
- `compute_sde_rollup.py`, revenue aggregation

**The concrete trap:** Texas generally treats website creation, maintenance, and hosting as taxable data processing services, subject to the applicable 20% exemption from the taxable base.

At an illustrative combined rate of 8.25%, the effective rate on fully qualifying data processing receipts is 6.6%.

For one Flagship client:

- Setup: $2,500
- Twelve Care Plan payments: $1,080
- Combined receipts: $3,580
- Potential tax: **$236.28**
- Across 100 equivalent customers: **$23,628**

For clarity, the fully taxable 100-client Flagship scenario at this effective rate is **$23,628**, not $31,680. Collection obligation depends on nexus, sourcing, and service classification.

The separate federal problem is that a cash-method taxpayer's income-tax recognition can differ from the internal earned-revenue schedule. The tax reserve currently references earned profit without reconciling taxable advance payments.

**Exact fix/patch:** Add applicable-tax language to the agreement, collect service-location information, monitor state-specific nexus, separate sales-tax liabilities from recognized revenue, and calculate federal reserves from a CPA-reviewed taxable income bridge.

### Risk 8: The financial validator accepts unsupported earnings and rejects legitimate Stripe adjustments

**Severity: HIGH | Exposure: Entire reported SDE can become unreliable during QofE**

**Exact files involved:**
- `compute_sde_rollup.py`, `proof_is_valid()`, `seen_invoice_ids`, `eligible`, `rec_rev`, `status`
- `sde-financial-schema.md`, §§1-3
- `happel_digital_closing_kit.md`, §§2.2-2.3
- `command_center_finance_contract.md`, §5, Rule 1

**The concrete trap:**

- Any string starting with `https://` is accepted as proof.
- An expense classified as hosting can still become an add-back if the Boolean, rationale, and proof fields are populated.
- Multiple legitimate adjustments against the same invoice are rejected as duplicates.
- Missing revenue or expense files are silently skipped.
- The schema permits `upsell`, which the Python validator rejects.
- A recurring chargeback does not automatically reduce recurring revenue.
- An unresolved pricing warning cannot prevent `VERIFIED` status.

**Exact fix/patch:** Separate transaction identity from invoice references, implement category-restricted add-backs, validate evidence accessibility, fail on missing ledgers, enforce schema versioning, and require financial completeness controls before publishing any buyer-facing verified earnings.

## 2. **Stripe ACH (R01/R10), Card Chargeback & Webhook Reconciliation Gaps**

### A. ACH return handling is incomplete

**Locations:** `client_terms_and_controls.md`, Part 2, §§1-2; `Happel-Digital-Client-Service-Agreement.md`, §§2-3; `command_center_finance_contract.md`, §5.

Both client-facing agreements call the Stripe payment method **ACH Bank Transfer**. Stripe's `us_bank_account` PaymentIntent ordinarily represents ACH Direct Debit, where the merchant initiates collection under the customer's mandate.

That is not interchangeable with a customer-initiated ACH credit transfer.

**Replace both payment-method references with:**

> ACH Direct Debit through Stripe, subject to bank verification, authorization, processing time, and applicable return rights, or credit/debit card through Stripe.

| Return or failure | Missing control | Required response |
|---|---|---|
| R01, insufficient funds | No collection retry policy | Suspend fulfillment, notify customer, retry only within applicable authorization and network rules. |
| R02, account closed | No bank replacement workflow | Require a new payment method. Do not blindly retry. |
| R03, no account/unable to locate | No invalid-account workflow | Reverify bank details and obtain valid authorization. |
| R07, authorization revoked | No mandate revocation handling | Stop affected debit attempts and obtain fresh authorization if appropriate. |
| R10, consumer advises unauthorized | No extended exposure reserve | Freeze unpaid fulfillment, preserve mandate evidence, reconcile the return, and investigate authorization. |
| R29, corporate customer advises unauthorized | Assumes all business payments behave alike | Verify corporate authorization and handle the shorter applicable corporate return window. |

Standard administrative and insufficient-funds returns generally operate on shorter banking-day timelines. Consumer unauthorized ACH returns can generally be made within 60 calendar days after settlement under applicable network rules. Separate consumer protection timelines may also apply.

**Do not assume that Stripe's displayed `Succeeded` status extinguishes these rights.**

Also, ordinary ACH Direct Debit disputes generally do not have the same evidence-based representment process as card disputes. A signed contract helps support collection and authorization records, but it does not guarantee reversal of an ACH return.

### B. Establish a payment release matrix

**Location:** `happel_digital_closing_kit.md`, §3, Step 1, and `client_terms_and_controls.md`, Part 2, §2.

| Payment state | Onboarding | Irreversible purchases | DNS/handover | Spendable profit |
|---|---|---|---|---|
| Checkout completed, unpaid | No | No | No | No |
| ACH processing | No | No | No | No |
| Payment succeeded, availability pending | Limited administrative work | No, absent approval | No | No |
| Available, authorization verified | Yes | Approved client costs | Only after full balance and risk review | Only earned and unrestricted amounts |
| Returned or disputed | Suspend affected work as contractually permitted | No | No new handover unless legally required | No |

For Client #1, verify the actual Stripe payment and payer details manually before purchasing domains or Higgsfield credits.

Do not impose a universal 60-day delivery delay. Use low-cost verification, payment-method selection, and a reserve proportionate to actual exposure.

### C. Klarna, Link, and fee leakage

**Locations:**
- `client_terms_and_controls.md`, Part 2, §1
- `happel_digital_closing_kit.md`, §§1.1-1.2
- `happel_digital_pricing_tiers.md`, §2
- `command_center_finance_contract.md`, §5, Rule 7

The model prices only standard domestic cards and ACH. Stripe Payment Links can expose additional eligible methods depending on payment-method configuration, geography, account capabilities, and dynamic presentation.

| Method or charge | Documented assumption | Audit finding |
|---|---|---|
| Domestic card | 2.9% + $0.30 | Arithmetic is correct under that assumption. |
| ACH | 0.8%, capped at $5 | Correct setup calculations under that assumption, excluding ancillary fees. |
| Stripe Billing | 0.7% | Confirm actual account plan and separately billed fees. |
| Klarna/BNPL | Not modeled | Potentially materially higher processing cost and different refund/dispute economics. |
| Link | Mentioned but not modeled | Underlying funding source and applicable pricing matter. Link is not automatically a surcharge. |
| International cards | Not modeled | Possible additional processing and FX fees. |
| Stripe Invoicing | 0.4% | Excluded from the headline Payment Link model despite final invoice references. |
| ACH failures and disputes | Not modeled | Require distinct fee and loss categories. |
| Card disputes | Not modeled | Include applicable dispute and dispute-response fees. |

Illustration only: if an enabled payment method costs 5.99% + $0.30 rather than 2.9% + $0.30:

| Flagship payment | Fee |
|---|---:|
| Standard card, 50/50 | $73.10 |
| Illustrative higher-cost method, 50/50 | $150.35 |
| Unmodeled reduction | **$77.25** |

The existing ACH savings claim is also slightly imprecise. Using the documents' exact split-payment figures:

| Package | Card fees | ACH fees | Exact savings |
|---|---:|---:|---:|
| Starter | $44.10 | $10.00 | $34.10 |
| Growth | $58.60 | $10.00 | $48.60 |
| Flagship | $73.10 | $10.00 | $63.10 |

The published `$34-$68` range mixes payment structures. The maximum for comparable 50/50 structures is $63.10.

**Patch:** Explicitly confirm permitted methods on every live setup Payment Link. Disable unmodeled BNPL methods until their account-specific fees and dispute processes are approved. Inspect the live checkout presentation, not just the Dashboard configuration.

### D. Refund terms contain three exploitable ambiguities

**Locations:** Both client agreements, §3.

**Ambiguity 1: The 48-hour window.** The contract does not say what happens when the client cancels after 48 hours but before Stage 2 begins.

**Ambiguity 2: Stage 2 inception.** There is no objective timestamp for the event that supposedly converts a refundable deposit into a nonrefundable one.

**Ambiguity 3: 100% upfront payment.** The agreements describe the refundability of the 50% deposit but do not explain what happens to the additional 50% if the project is canceled before completion.

A fourth issue is that a blanket nonrefundable deposit covering unperformed work may face enforceability challenges if it operates as a penalty rather than reasonable compensation.

**Recommended replacement for §3, subject to counsel review:**

> Stage 2 begins when Provider sends written commencement confirmation and starts documented project-specific work. Before commencement, cancellation within 48 hours of payment qualifies for a refund less actual unrecovered processing fees, where permitted by law. For later cancellations, Provider may retain reasonable compensation for documented work performed, approved nonrecoverable costs, and any lawful agreed cancellation charge. Unearned amounts, including any unused prepaid launch balance, will be refunded. Nothing limits mandatory legal refund rights or remedies for Provider's material breach.

Specify a refund initiation deadline and distinguish it from the customer's bank posting time.

### E. Build a chargeback evidence packet before the first payment

**Locations:** Formal agreement, §§6-7; closing kit, §3, Step 2.

A Stripe receipt PDF is accounting evidence. It is not a complete dispute defense.

Create one directory per contract:

```text
receipts/contracts/<contract_id>/
    01_signed_agreement.pdf
    02_approved_scope_and_price.pdf
    03_checkout_and_payment_receipt.pdf
    04_payment_authorization_reference.txt
    05_stage2_commencement_email.pdf
    06_client_materials_and_requests.pdf
    07_preview_delivery_and_revision_log.pdf
    08_launch_acceptance.pdf
    09_dns_and_delivery_confirmation.pdf
    10_recurring_authorization_and_cancellation_log.pdf
```

Preserve agreement version, authorized signer, timestamps, project communications, proof of delivery, cancellation notices, and actual refund references.

For recurring payments, separately document authorization for the $90 monthly charge, its start date, frequency, cancellation procedure, and renewal terms. Do not store full card or bank credentials in these files.

**Refund control:** Before manually issuing a refund, check for pending ACH returns, open disputes, or existing refunds. Otherwise the customer may receive both a merchant refund and a bank reversal.

### F. Webhook and cron deduplication is structurally incorrect

**Location:** `command_center_finance_contract.md`, §5, Rule 1.

Current rule:

```text
stripe_event_key = invoice_id || payment_intent_id
```

This is not a reliable canonical financial identity.

- SQL `||` is commonly concatenation, not fallback.
- A payment initially identified by PaymentIntent can later acquire an invoice relationship.
- A single invoice may have partial payments, refunds, credits, and disputes.
- A Stripe event ID identifies an event delivery, not an economic transaction.
- A CSV cannot independently enforce a database unique constraint across competing writers.

**Exact architecture patch:**

| Layer | Unique identity | Purpose |
|---|---|---|
| Webhook inbox | Stripe account + livemode + event ID | Prevent duplicate event processing |
| Payment record | Stripe account + payment/charge ID | Track commercial payment |
| Invoice record | Stripe account + invoice ID | Track billed obligations |
| Financial movement | Stripe account + balance transaction ID | Book actual cash, fees, refunds, and adjustments |
| Subscription record | Stripe account + subscription ID | Compute active subscribed MRR |
| Revenue recognition | Contract + performance obligation + recognition entry ID | Compute earned revenue |
| Payout reconciliation | Stripe account + payout ID | Match Stripe movements to bank deposits |

**Single-writer rule:** Webhooks and cron write transactionally to the same database. Generate CSVs as deterministic exports from that database. Neither process independently appends financial rows to CSV.

### G. Missing webhook events and reconciliation behavior

**Location:** `command_center_finance_contract.md`, §5, Required Events.

| Missing coverage | Required effect |
|---|---|
| `payment_intent.payment_failed` | Record failed payments outside Checkout-specific handling. |
| `payment_intent.canceled` | Release stale payment expectations. |
| `charge.refunded` | Reconcile cumulative charge refunds. |
| `refund.created`, `refund.updated`, `refund.failed` | Track individual partial refunds and actual outcomes. |
| `invoice.payment_failed` | Record failed subscription collections and dunning. |
| `invoice.voided`, `invoice.marked_uncollectible` | Remove incorrect collection assumptions. |
| `customer.subscription.created`, `updated`, `deleted` | Maintain active, delinquent, canceled, and scheduled-cancellation states. |
| `charge.dispute.updated`, `charge.dispute.closed` | Track evidence deadlines and outcomes. |
| `charge.dispute.funds_withdrawn`, `charge.dispute.funds_reinstated` | Reconcile actual dispute debits
