# Happel Digital — Post-Deposit Closing Kit & Financial Checklist (Client #1)

**Venture:** Happel Digital (parent: ARTEX Data) · **Owner:** Mergers & Acquisitions (`#pe-valuations`)
**Prepared:** 2026-12-24 (America/Detroit)
**Governing schema:** `/workspace/operations/sde-financial-schema.md` v1.0 · **Rollup:** `/workspace/operations/finance/compute_sde_rollup.py` · **Dashboard export:** `/workspace/operations/finance/export_dashboard_json.py`
**Companion model:** `/workspace/operations/finance/gcp_credit_roi_model.md` (Stripe fee math from `run_gcp_roi_model.py`)
**Status:** Template only. The ledgers are untouched and still header-only (PRE_REVENUE). Every CSV row below is an **EXAMPLE** and must not be pasted into a ledger until a real payment settles.

---

## 1. Stripe Billing Structure for Client #1

### 1.1 Setup fee ($1,500–$2,500): recommended 50% deposit + 50% at launch sign-off

Matches the Stage 2 rule in `HAPPEL_DIGITAL_WORKFLOW.md`: onboarding (client photos, menu/pricing, custom domain, retainer) starts only after the client closes **and pays a deposit**.

| Step | Charge | Tool | When |
|---|---|---|---|
| 1 | 50% deposit | **Stripe Payment Link** (one-time price) | Before Stage 2 onboarding begins |
| 2 | Remaining 50% | Second **Stripe Payment Link** | At launch sign-off, before DNS/domain handover |
| Alternative | 100% upfront | One Payment Link | Acceptable if the client prefers; saves one $0.30 fixed fee |

Why Payment Links over Stripe Invoices: Stripe Invoicing Starter adds **0.4% per paid one-time invoice** on top of card fees (Plus: 0.5%). Payment Links carry standard Payments pricing only (no separate Payment Links fee is listed on Stripe's pricing page). If a client requires a formal invoice document, use Stripe Invoicing and record the extra 0.4% in `processor_fee_usd`.

**Exact fees (card: 2.9% + $0.30; from `run_gcp_roi_model.py`):**

| Setup fee | 100% upfront card fee | 100% net | 50% + 50% card fees | 50/50 net | Invoice add-on (0.4%) if invoiced in full | ACH fee (0.8%, $5 cap) |
|---|---|---|---|---|---|---|
| $1,500.00 | $43.80 | $1,456.20 | $22.05 + $22.05 = $44.10 | $1,455.90 | $6.00 | $5.00 |
| $2,000.00 | $58.30 | $1,941.70 | $29.30 + $29.30 = $58.60 | $1,941.40 | $8.00 | $5.00 |
| $2,500.00 | $72.80 | $2,427.20 | $36.55 + $36.55 = $73.10 | $2,426.90 | $10.00 | $5.00 |

The 50/50 split costs $0.30 more in total than paying upfront, because the $0.30 fixed fee applies to each charge.

### 1.2 Recurring $90/mo care retainer: Stripe Subscription

- Create a **Stripe Subscription** for a $90.00/month "Hosting & Care Retainer" price, **auto-renew = true**.
- `contract_term_months`: `1` for month-to-month (default), or `12` only if the client signs a 12-month commitment. Record what the signed agreement says.
- **Start date = launch date.** The first retainer charge happens at launch, not at deposit.
- **Never bundle** the setup fee and the retainer into one charge. Setup and retainer must be separate charges (separate Payment Link vs. subscription invoice) so `setup_one_time` and `retainer_recurring` stay separable for MRR and recurring-% math.
- Fees per $90 charge: card $2.91 + Stripe Billing 0.7% ($0.63) = **$3.54**; net **$86.46**. Annual: gross $1,080.00, fees $42.48, net $1,037.52.
- Always record the **actual fee from the Stripe balance transaction**, which can differ from the formula for international cards, Link, or ACH.

### 1.3 Dedicated accounts (zero commingling)

- One dedicated business checking account and one Stripe account for ARTEX Data / Happel Digital. Stripe payouts go only to that business checking account.
- All tool, API, domain, and hosting spend goes on a business card or business checking (`payment_source` = `business_card` or `business_checking`). Personal cards/accounts are not allowed.
- Save every Stripe receipt/invoice PDF and payout report under `/workspace/operations/finance/receipts/` (create the folder on first use).

---

## 2. Day-1 Ledger Tagging Rules

### 2.1 Venture key: use `happel_digital`

`export_dashboard_json.py` builds `by_venture` only for `happel_digital`, `parcelmark`, `deadstock`, `shared_ops`. `pipeline/leads.csv` currently tags these leads `cash_engine`. **Ledger `venture` must be `happel_digital`**; `client_id` still equals the pipeline `lead_id` exactly. Rows tagged `cash_engine` would count in portfolio totals but be missing from the Happel Digital venture breakdown.

### 2.2 `revenue_ledger.csv` rules

Columns (exact order): `txn_id,date,venture,client_id,client_name,revenue_type,gross_amount_usd,processor_fee_usd,net_cash_usd,invoice_id,payment_source,bank_reconciled,contract_term_months,auto_renew,source_ref`

- One row per settled payment or refund. `txn_id` = `REV-YYYYMM-NNN`.
- `revenue_type`: `setup_one_time` for deposit and launch balance; `retainer_recurring` for each $90 charge; `refund` with negative gross if money is returned.
- `net_cash_usd` = `gross_amount_usd` − `processor_fee_usd`, and must equal the Stripe net for that charge.
- `contract_term_months` = `0` for setup rows; `1` or `12` for retainer rows.
- `bank_reconciled` = `false` until the Stripe payout containing the charge lands in business checking and matches the bank statement.
- `source_ref` = path to the saved Stripe receipt/invoice PDF (or Stripe dashboard URL). No proof means unverified.

**EXAMPLE rows — Client #1 = `gr-jennys-nails-spa` (Jenny's Nails & Spa; `est_setup_fee_cents` 200000 = $2,000.00, `est_mrr_cents` 9000 = $90.00). Dates are placeholders.**

```csv
txn_id,date,venture,client_id,client_name,revenue_type,gross_amount_usd,processor_fee_usd,net_cash_usd,invoice_id,payment_source,bank_reconciled,contract_term_months,auto_renew,source_ref
REV-YYYYMM-001,YYYY-MM-DD,happel_digital,gr-jennys-nails-spa,Jenny's Nails & Spa,setup_one_time,1000.00,29.30,970.70,<stripe_payment_id_deposit>,stripe,false,0,false,/workspace/operations/finance/receipts/<deposit_receipt>.pdf
REV-YYYYMM-002,YYYY-MM-DD,happel_digital,gr-jennys-nails-spa,Jenny's Nails & Spa,setup_one_time,1000.00,29.30,970.70,<stripe_payment_id_balance>,stripe,false,0,false,/workspace/operations/finance/receipts/<balance_receipt>.pdf
REV-YYYYMM-003,YYYY-MM-DD,happel_digital,gr-jennys-nails-spa,Jenny's Nails & Spa,retainer_recurring,90.00,3.54,86.46,<stripe_invoice_id_retainer_1>,stripe,false,1,true,/workspace/operations/finance/receipts/<retainer_invoice_1>.pdf
```

Row 001 = 50% deposit; row 002 = 50% launch balance; row 003 = first retainer on launch date. If Client #1 pays $1,500 or $2,500 instead, use the half amounts $750.00 (fee $22.05) or $1,250.00 (fee $36.55).

### 2.3 `expense_ledger.csv` rules

Columns (exact order): `exp_id,date,venture,vendor,category,amount_usd,is_cogs,sde_addback_eligible,addback_rationale,payment_source,bank_reconciled,receipt_ref`

| Spend | venture | category | is_cogs | sde_addback_eligible |
|---|---|---|---|---|
| Client domain, client hosting | `happel_digital` | `cogs_hosting_domains` | `true` | `false` (required operating cost, never an add-back) |
| Fulfillment contractor | `happel_digital` | `cogs_contractor` | `true` | `false` |
| Production AI tokens / image generation for demos and client sites | `happel_digital` if only Happel; `shared_ops` if cross-venture | `ai_api_tokens` | `false` | `false` |
| Higgsfield and other SaaS | `shared_ops` if cross-venture | `software_saas` | `false` | `false` |
| Owner compensation | relevant venture | `owner_comp` | `false` | `true` only with rationale + receipt |
| Documented one-time non-recurring cost | relevant venture | `one_time_nonrecurring` | `false` | `true` only with rationale + receipt |

Add-back disqualification: `compute_sde_rollup.py` counts an add-back only if `sde_addback_eligible == true` **and** `addback_rationale` is non-empty **and** `receipt_ref` is non-empty. Hosting, domains, production API tokens, and contractors are never add-backs. Stripe processor fees are not expense rows; they live in `processor_fee_usd` and the rollup adds them to COGS.

**EXAMPLE expense rows (amounts are placeholders, not verified bills):**

```csv
exp_id,date,venture,vendor,category,amount_usd,is_cogs,sde_addback_eligible,addback_rationale,payment_source,bank_reconciled,receipt_ref
EXP-YYYYMM-001,YYYY-MM-DD,happel_digital,<domain registrar>,cogs_hosting_domains,<actual>,true,false,,business_card,false,/workspace/operations/finance/receipts/<domain_receipt>.pdf
EXP-YYYYMM-002,YYYY-MM-DD,shared_ops,Google Cloud,ai_api_tokens,<actual>,false,false,,business_card,false,/workspace/operations/finance/receipts/<gcp_invoice>.pdf
EXP-YYYYMM-003,YYYY-MM-DD,shared_ops,Higgsfield,software_saas,<actual>,false,false,,business_card,false,/workspace/operations/finance/receipts/<higgsfield_receipt>.pdf
```

GCP usage covered by free tier or trial credit is $0 cash; log only amounts actually charged.

---

## 3. Client #1 Close-to-Audit Checklist

1. **Deposit paid** via Stripe Payment Link (50%). Confirm status "Succeeded" in Stripe. Stage 2 onboarding may begin only now.
2. **Save proof:** download the Stripe payment receipt/invoice PDF to `/workspace/operations/finance/receipts/`.
3. **Log deposit row** in `revenue_ledger.csv`: `setup_one_time`, `venture=happel_digital`, `client_id` = pipeline `lead_id`, actual gross/fee/net from Stripe, `contract_term_months=0`, `bank_reconciled=false`, `source_ref` = PDF path.
4. **Update pipeline:** in `pipeline/leads.csv` set stage to closed and record `closed_setup_fee_cents` (coordinate with Sales & Outreach; respect the pipeline lock).
5. **Launch balance paid** at sign-off: save PDF, log second `setup_one_time` row.
6. **Retainer subscription starts on launch date:** save first subscription invoice PDF, log `retainer_recurring` row with `contract_term_months` 1 or 12 and `auto_renew=true`. Record `closed_mrr_cents` in the pipeline.
7. **Log expenses** as incurred (client domain/hosting as `cogs_hosting_domains`, AI tokens, SaaS) with receipts.
8. **Run export:** `python3 /workspace/operations/finance/export_dashboard_json.py` (it reruns `compute_sde_rollup.py`). Expect `audit_status=INCOMPLETE` while any row is unreconciled.
9. **Payout check:** match Stripe payout(s) to the business checking deposit.
10. **Monthly close by the 5th:** reconcile every row against bank and Stripe statements; flip `bank_reconciled=true` only on matched rows; rerun the export.
11. **Audit:** `audit_status=VERIFIED` only when 100% of rows are `bank_reconciled=true` and every row has `source_ref`/`receipt_ref`. Check `concentration_flag`: with one client, top-client share is 100% and will flag `HIGH_CONCENTRATION_GT_20PCT` until the client base grows. That is expected and must not be hidden.
12. **Report:** M&A reviews the rollup and prepares the `#pe-valuations` milestone note for posting under the standing reporting rules. (No Slack post was made during this sprint.)
