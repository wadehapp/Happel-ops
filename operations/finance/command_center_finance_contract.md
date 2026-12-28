# ARTEX Command Center Finance & Funds Graph Data Contract (v2)

**Owner:** Accountant (`#ops-daily` / `/workspace/operations/finance/`)  
**Consumers:** Builder (`artex-command-center.apps.grok.bot`), Systems Manager (cron sync)  
**Canonical JSON Output:** `/workspace/operations/finance/dashboard_summary.json`  
**Precision Rule:** All monetary fields are strings formatted to 2 decimal places (`Decimal`, `ROUND_HALF_UP`). Never emit IEEE-754 floats for currency.

## Required Top-Level Sections

### 1. `stripe_live` (Synced from `acct_1UqcYrCB0SVsvppd`)
```json
{
  "account_id": "acct_1UqcYrCB0SVsvppd",
  "synced_at_utc": "2026-12-25T18:20:00Z",
  "charges_enabled": true,
  "payouts_enabled": true,
  "external_accounts_count": 0,
  "balance": {
    "available_usd": "0.00",
    "pending_usd": "0.00",
    "total_stripe_usd": "0.00"
  },
  "metrics": {
    "settled_deposits_usd": "0.00",
    "settled_setup_final_usd": "0.00",
    "active_care_plan_mrr_usd": "0.00",
    "active_care_plan_clients": 0,
    "stripe_fees_mtd_usd": "0.00",
    "open_disputes_count": 0,
    "open_disputes_usd": "0.00"
  },
  "recent_transactions": [
    {
      "payment_intent_id": "pi_...",
      "invoice_id": "in_...",
      "created_utc": "2026-12-28T15:00:00Z",
      "venture": "happel_digital",
      "tier": "growth",
      "revenue_type": "setup_one_time",
      "gross_usd": "1000.00",
      "fee_usd": "5.00",
      "net_usd": "995.00",
      "payment_method": "us_bank_account",
      "status": "succeeded"
    }
  ]
}
```

### 2. `portfolio_totals` & `by_venture` (Existing Hardened SDE Rollup)
- Preserve all existing keys emitted by `/workspace/operations/finance/export_dashboard_json.py` (`gross_revenue_usd`, `recurring_revenue_usd`, `recurring_pct`, `cogs_usd`, `operating_expenses_usd`, `sde_usd`, `sde_margin_pct`, `audit_status`, `concentration_flag`).
- Allowed ventures: `happel_digital`, `parcelmark`, `deadstock`, `artex_deal_systems`, `amazon_fba_private_label`, `shared_ops`. Any unknown venture fails the export.

### 3. `funds_graphs` (Time-Series Arrays for Command Center Charts)
- `cash_flow_series`: Array of `{ "month": "YYYY-MM", "cash_in_usd", "cash_out_usd", "net_cash_usd", "ending_cash_usd", "mrr_usd" }` for the Funds & Runway chart.
- `margin_series`: Array of `{ "month": "YYYY-MM", "gross_revenue_usd", "sde_usd", "sde_margin_pct", "recurring_pct" }` for the Profit & SDE Margin chart.
- `burn_and_runway`: `{ "monthly_fixed_burn_usd", "net_cash_balance_usd", "runway_months", "gcp_trial_expires_date": "2027-03-25" }`.

### 4. Strict Display Guardrails (Non-Negotiable)
- **Zero fake cash:** Unclosed pipeline (`leads.csv`) must never be added to `balance`, `gross_revenue_usd`, `sde_usd`, or `cash_flow_series`.
- **Idempotency:** Sync deduplicates strictly on `payment_intent_id` / `invoice_id` before appending to `revenue_ledger.csv`.
- **Stale badge:** If `synced_at_utc` is older than 60 minutes (or `external_accounts_count == 0`), the Command Center must render a visible warning pill.

---

### 5. Live Stripe Webhook Mapping & Zero Double-Counting Rules (`POST /api/webhooks/stripe`, v2.1)

**Webhook URL:** `https://artex-command-center.apps.grok.bot/api/webhooks/stripe`  
**Required Events:**
- `checkout.session.completed`
- `checkout.session.async_payment_succeeded` (required for ACH Direct Debit settlement)
- `checkout.session.async_payment_failed` (clears failed ACH from pending)
- `payment_intent.succeeded`
- `invoice.paid`
- `charge.dispute.created` and `charge.dispute.closed`

**Strict Deduplication, Classification & Single-Count Rules (Webhook + `sync_finance_dashboard.py`):**
1. **Canonical Identity Layers (Never Collapse Event vs. Movement vs. Invoice):**
   - **Webhook Inbox Dedup Key:** `(stripe_account_id, livemode, stripe_event_id)` prevents duplicate delivery processing.
   - **Financial Movement Key (Primary Ledger Key):** `(stripe_account_id, balance_transaction_id)` is the canonical unique key for booked cash, Stripe fees, refunds, and dispute debits/reinstatements so one invoice can legitimately carry both a charge and a later partial refund or dispute without collision.
   - **Commercial Fallback Key (Before Balance Transaction Enrichment):** `(stripe_account_id, payment_intent_id)` or `(stripe_account_id, invoice_id)`, reconciled and linked to `balance_transaction_id` on sync.
2. **Classify Strictly by `metadata.payment_stage` + `revenue_type` (NEVER by Event Type Alone):**
   - Every Payment Link, Checkout Session, and final 50% Stripe Invoice must carry explicit validated metadata:
     - `venture = happel_digital | parcelmark | deadstock | artex_deal_systems | amazon_fba_private_label`
     - `tier = starter | growth | flagship | care_plan`
     - `payment_stage = deposit_50pct | final_50pct | care_monthly`
     - `revenue_type = deposit_unearned | setup_one_time | retainer_recurring`
   - **Crucial Fix for Final 50% Invoices:** When `invoice.paid` fires, inspect `invoice.subscription` and `metadata.payment_stage`:
     - If `payment_stage == "final_50pct"` (or `invoice.subscription` is `null` and price is not `price_1UqczlCB0SVsvppdFdkBiWiP`), book strictly as **`settled_setup_final_usd` (`revenue_type=setup_one_time`)**, NEVER as recurring Care Plan MRR.
     - Book `retainer_recurring` ONLY when `invoice.subscription` is non-null AND price matches `price_1UqczlCB0SVsvppdFdkBiWiP` (`$90.00/mo`).
   - Ignore `payment_intent.succeeded` whenever `payment_intent.invoice` is non-null so invoiced payments (both final 50% invoices and subscription invoices) never double-count against `invoice.paid`.
3. **50% Deposits & ACH Processing Hold (`deposit_50pct`):**
   - When `checkout.session.completed` fires with `payment_status = "unpaid"` (standard for ACH Direct Debit), record under `pending_usd` ONLY. Do NOT unlock Stage 2, do NOT increment `settled_deposits_usd`, and do NOT count toward paid-close KPI until `payment_intent.succeeded` or `checkout.session.async_payment_succeeded` confirms `Succeeded`.
   - Record settled 50% deposits in `settled_deposits_usd` as gross unearned customer advances (`revenue_type=deposit_unearned`) until launch delivery converts the setup contract to earned `setup_one_time` revenue.
4. **Canonical Price ID & Metadata Mapping:**
   - `price_1UqczgCB0SVsvppdXs6t7mQ7` ($750.00) -> `venture=happel_digital`, `tier=starter`, `payment_stage=deposit_50pct`, `revenue_type=deposit_unearned`
   - `price_1UqcziCB0SVsvppdw0aMuGxc` ($1,000.00) -> `venture=happel_digital`, `tier=growth`, `payment_stage=deposit_50pct`, `revenue_type=deposit_unearned`
   - `price_1UqczjCB0SVsvppdn4FKgagq` ($1,250.00) -> `venture=happel_digital`, `tier=flagship`, `payment_stage=deposit_50pct`, `revenue_type=deposit_unearned`
   - `price_1UqczlCB0SVsvppdFdkBiWiP` ($90.00/mo) -> `venture=happel_digital`, `tier=care_plan`, `payment_stage=care_monthly`, `revenue_type=retainer_recurring`
   - Final 50% invoices -> `metadata.payment_stage = "final_50pct"`, `revenue_type = "setup_one_time"` -> `settled_setup_final_usd`
5. **Dry-Run & Zero-Dollar Filter:** Any event with `metadata.dry_run = "true"` or `amount_total = 0` (such as `DRYRUN100`) must be routed strictly to dry-run logs and NEVER added to live revenue, MRR, or SDE.
6. **Disputes (`charge.dispute.created` / `closed`) Without Double-Deduction:**
   - Record dispute exposure in a dedicated disputes reconciliation table (`open_disputes_count`, `open_disputes_usd`) and surface a red alert pill.
   - **Never manually subtract disputed cents from `available_usd`:** Treat Stripe's Balance API (`balance.available` / `balance.pending`) and `balance_transaction` entries as authoritative so disputed holds already reflected in Stripe's balance are never deducted twice.
7. **Exact Math & Fees:** Store all Stripe amounts as integer cents in Postgres and format to 2-decimal strings (`Decimal(cents) / 100`, `ROUND_HALF_UP`). Reconcile exact `fee_usd` and `net_usd` from Stripe's expanded `balance_transaction.fee` on the same `balance_transaction_id` key.
