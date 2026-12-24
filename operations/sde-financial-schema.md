# Day-1 Revenue, Cost & SDE Tracking Schema (Exit-Ready Standard)

**Owner:** Mergers & Acquisitions (`#pe-valuations`)
**Version:** 1.0 (2026-12-24)
**Target Exit Benchmarks:** Flippa / Acquire.com (2.5x–4.5x SDE) or Micro-PE (5x+ EBITDA)
**Canonical Files:** `/workspace/operations/finance/`

## Why Log This From Client #1
Buyers discount undocumented cash flow, commingled accounts, and pure project revenue. Logging these three lightweight tables from the very first invoice eliminates 90% of diligence friction and feeds directly into our 8-agent AI Private Equity Research Desk (`https://m-a-bot.apps.grok.bot`).

---

## 1. `revenue_ledger.csv` (One row per settled payment or refund)
| Field | Type / Enum | Required | Diligence Purpose |
|---|---|---|---|
| `txn_id` | string (`REV-YYYYMM-001`) | Yes | Unique audit key |
| `date` | `YYYY-MM-DD` | Yes | Cash-basis period matching |
| `venture` | string (e.g. `cash_engine`, `deadstock`, `estatescout`) | Yes | Venture-level P&L separation |
| `client_id` | string (matches CRM/pipeline ID) | Yes | Deterministic concentration & churn math |
| `client_name` | string | Yes | Human audit trail |
| `revenue_type` | `setup_one_time` \| `retainer_recurring` \| `upsell` \| `refund` | Yes | Separates sticky MRR from one-off builds |
| `gross_amount_usd` | decimal (2 dp, negative for refunds) | Yes | Top-line revenue |
| `processor_fee_usd` | decimal (2 dp) | Yes | Stripe/payment fee reconciliation |
| `net_cash_usd` | decimal (2 dp) | Yes | Must match bank deposit |
| `invoice_id` | string | Yes | Ties to Stripe/invoice PDF |
| `payment_source` | `stripe` \| `ach` \| `check` \| `other` | Yes | Proof-of-cash source |
| `bank_reconciled` | `true` \| `false` | Yes | Unreconciled rows force `INCOMPLETE` |
| `contract_term_months` | integer (`0` for one-time) | Yes | Contracted visibility |
| `auto_renew` | `true` \| `false` | Yes | Retention quality |
| `source_ref` | URL or file path | Yes | Invoice/receipt proof (no proof = unverified) |

---

## 2. `expense_ledger.csv` (One row per business expense)
| Field | Type / Enum | Required | Diligence Purpose |
|---|---|---|---|
| `exp_id` | string (`EXP-YYYYMM-001`) | Yes | Unique audit key |
| `date` | `YYYY-MM-DD` | Yes | Period matching |
| `venture` | string (`shared_ops` if cross-venture) | Yes | Clean unit economics |
| `vendor` | string | Yes | Vendor dependency check |
| `category` | `cogs_hosting_domains` \| `cogs_contractor` \| `ai_api_tokens` \| `software_saas` \| `marketing_ads` \| `legal_accounting` \| `owner_comp` \| `one_time_nonrecurring` \| `other` | Yes | Separates COGS vs OpEx vs add-backs |
| `amount_usd` | decimal (2 dp) | Yes | Exact spend |
| `is_cogs` | `true` \| `false` | Yes | Deterministic gross margin |
| `sde_addback_eligible` | `true` \| `false` | Yes | Only true for owner comp or verified one-time non-recurring costs |
| `addback_rationale` | string (required if eligible=`true`) | Conditional | Buyers reject unexplained add-backs |
| `payment_source` | `business_card` \| `business_checking` \| `stripe` \| `other` | Yes | Flags personal commingling |
| `bank_reconciled` | `true` \| `false` | Yes | Statement verification |
| `receipt_ref` | URL or file path | Yes | Documentary proof |

---

## 3. `monthly_sde_rollup.csv` (Generated deterministically via `compute_sde_rollup.py`)
Never hand-edit. Computed using exact `Decimal` arithmetic:
- `gross_revenue` = sum(`gross_amount_usd`)
- `recurring_revenue` = sum(`gross_amount_usd` where `revenue_type == retainer_recurring`)
- `recurring_pct` = `recurring_revenue / gross_revenue`
- `cogs` = sum(`amount_usd` where `is_cogs == true`) + sum(`processor_fee_usd`)
- `gross_profit` = `gross_revenue - cogs`
- `operating_expenses` = sum(`amount_usd` where `is_cogs == false`)
- `net_operating_income` = `gross_profit - operating_expenses`
- `verified_addbacks` = sum(`amount_usd` where `sde_addback_eligible == true` and `addback_rationale` non-empty and `receipt_ref` non-empty)
- `sde` = `net_operating_income + verified_addbacks`
- `top_client_share_pct` = max single-client gross revenue / `gross_revenue` (auto-flag if > 20%)
- `audit_status` = `VERIFIED` only if 100% of rows are `bank_reconciled == true` with valid `source_ref`/`receipt_ref`; otherwise `INCOMPLETE`.

---

## Day-1 Exit-Readiness Guardrails
1. **Zero commingling:** Route all client payments and tool/API spend through dedicated business banking + Stripe from client #1.
2. **Sell retainers, not just builds:** A $500–$1,500 one-time site build funds immediate cash, but attaching a $99–$250/mo hosting + care retainer is what earns a 3x–4.5x+ exit multiple.
3. **Strict add-back discipline:** Required operating costs (hosting, domains, production API tokens, fulfillment contractors) are NEVER SDE add-backs. Only owner compensation and documented one-time non-recurring expenses qualify.
4. **Concentration ceiling:** Flag any single client exceeding 20% of trailing revenue early.
5. **Monthly close:** Reconcile against bank/Stripe statements by the 5th of each month; M&A runs the 8-agent audit and posts the memo to `#pe-valuations`.
