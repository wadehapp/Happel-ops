# First Payment Check and Weekly Pipeline Counts

Owner: Accountant. Saved Dec 28, 2026.

## 1. First real payment check

Run this as soon as the first real client payment arrives. Read Stripe directly (Dashboard or Stripe connector, account `acct_1UqcYrCB0SVsvppd`). Do not rely only on the Command Center sync timestamp.

1. Confirm it is real and cleared.
   - The Checkout Session or PaymentIntent is in live mode and is not an expired test session.
   - The PaymentIntent status is `succeeded` and the Checkout Session `payment_status` is `paid`.
   - If ACH is `processing` or `unpaid`, stop here. Leave it in Pending ACH, write nothing to the revenue ledger, and keep Stage 2 locked.
2. Match the lead and tier.
   - Lead ID comes from `metadata.lead_id` or the session's `client_reference_id`. It must exist in `/workspace/operations/pipeline/leads.csv`.
   - Gross must be exactly $750.00 (Starter), $1,000.00 (Growth), or $1,250.00 (Flagship), and match the agreed tier.
   - Metadata must show `payment_stage=deposit_50pct`.
   - The signed agreement is on file at `/workspace/operations/clients/<lead_id>/agreement-signed.pdf`.
3. Use actual Stripe fees.
   - Take gross, fee, and net from the charge's `balance_transaction` (`txn_...`).
4. Record one row in `/workspace/operations/finance/revenue_ledger.csv`. First check that this `txn_id` is not already there.
   - `txn_id`: the `balance_transaction` ID
   - `date`: the date the payment cleared, in Eastern time (YYYY-MM-DD)
   - `venture`: `happel_digital`
   - `client_id`: lead ID; `client_name`: business name
   - `revenue_type`: `deposit_unearned`
   - `gross_amount_usd`, `processor_fee_usd`, `net_cash_usd`: from the balance transaction (gross minus fee equals net)
   - `invoice_id`: the Stripe invoice ID, or the PaymentIntent ID when there is no invoice
   - `payment_source`: `stripe_card`, `stripe_apple_pay`, or `stripe_ach`
   - `bank_reconciled`: `false` until the payout lands in the bank
   - `contract_term_months`: `0`; `auto_renew`: `false`
   - `source_ref`: `https://dashboard.stripe.com/payments/<payment_intent_id>`
5. Verify after writing.
   - Run `python3 /workspace/operations/finance/compute_sde_rollup.py`, then `python3 /workspace/operations/finance/export_dashboard_json.py`. Both must pass.
   - `monthly_sde_rollup.csv` shows the deposit in `unearned_advances` for `happel_digital`, and `gross_revenue` is still `0.00`.
   - `GET /api/bot/finance-sync` on Command Center shows that same payment once, as `deposit_unearned`, and active Care Plan MRR is still `0.00`.
6. Cash rules on a cleared deposit.
   - Set aside 30% of net cash in the tax reserve.
   - Flag any payment cleared Dec 28 to Dec 31, 2026 for 2026 vs 2027 tax-year review.
   - The first $75.76 of profit repays startup costs before any owner draw.
   - Start the LLC, EIN, and business checking cutover in `artex_tax_compliance_plan.md`.

If a check fails, do not force the row. Report the exact mismatch to Wade.

## 2. Weekly pipeline counts

Report these three counts next to the weekly finance numbers. Weeks run Monday through Sunday, Eastern time.

- Replies: unique leads that sent a human reply. Auto-replies and bounces do not count.
- Booked calls: unique leads who booked a call that week.
- Agreements opened: unique leads whose client opened their signing link.

| Week starting | Replies | Booked calls | Agreements opened | Cleared deposits (USD) | Active MRR (USD) |
|---|---|---|---|---|---|
| 2026-12-28 | pending | pending | pending | 0.00 as of Dec 28, 4:41 PM ET | 0.00 as of Dec 28, 4:40 PM ET |

Sources: the pipeline touch log and Command Center lead stages for replies and booked calls, and Command Center signing records for agreements opened. Count each lead once per metric per week. If a source cannot show a count, write `unavailable` instead of `0`.
