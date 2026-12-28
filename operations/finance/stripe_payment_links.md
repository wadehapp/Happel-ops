# Happel Digital Live Stripe Payment Links (ARTEX Data)

**Stripe Account:** ARTEX Data (`acct_1UqcYrCB0SVsvppd`, Live Mode)  
**Created:** 2026-12-25 (America/Detroit)  
**Governing terms:** `/workspace/operations/finance/client_terms_and_controls.md` (`wade@artexdata.co`)  
**Account status at creation:** `charges_enabled: true`, `payouts_enabled: true`, `card_payments: active`, `us_bank_account_ach_payments: active`

## Live Payment Links (ACH + Card Enabled)

| Tier | Charge Type | Amount | Payment Link URL | Product ID | Price ID | Link ID |
|---|---|---:|---|---|---|---|
| **Starter (50% Deposit)** | 50% Deposit (`deposit_unearned` / `deposit_50pct`) | **$750.00** | https://buy.stripe.com/4gM4gyfSgeIZ76icEOb7y00 | `prod_VsNlYQAbgKEM1h` | `price_1UqczgCB0SVsvppdXs6t7mQ7` | `plink_1Uqd06CB0SVsvppdto99dVwb` |
| **Growth (50% Deposit)** | 50% Deposit (`deposit_unearned` / `deposit_50pct`) | **$1,000.00** | https://buy.stripe.com/7sYaEW49y7gxeyK34eb7y01 | `prod_VsNlTe3tQyYjuE` | `price_1UqcziCB0SVsvppdw0aMuGxc` | `plink_1Uqd0ACB0SVsvppdU3Q228xn` |
| **Flagship (50% Deposit)** | 50% Deposit (`deposit_unearned` / `deposit_50pct`) | **$1,250.00** | https://buy.stripe.com/aFacN435ubwNaiu7kub7y03 | `prod_VsNlugQqjd2fsE` | `price_1UqczjCB0SVsvppdn4FKgagq` | `plink_1Uqd0SCB0SVsvppdv9YzQs4k` |
| **Monthly Care Plan** | Recurring (`retainer_recurring`) | **$90.00/mo** | https://buy.stripe.com/7sYfZg8pOasJ4Ya48ib7y02 | `prod_VsNlJrhyXNfzOY` | `price_1UqczlCB0SVsvppdFdkBiWiP` | `plink_1Uqd0ECB0SVsvppdgamo7qt3` |

## Billing & Cash Controls
- All 4 links collect required business name, individual name, and phone number, and enable only **US Bank Account (ACH)** and **Card** (`us_bank_account`, `card`).
- All 3 deposit links set `customer_creation: always` so each paying client gets a Stripe Customer record for the final 50% launch balance and recurring Care Plan.
- Never bundle the $90/mo Care Plan into the setup deposit. Send the Care Plan link only at launch sign-off, and run `week1_4_cashflow_model.py --check-cutover` before DNS cutover.
- **Payout bank linked (verified Dec 25, 2026, 1:15 PM EST):** USD bank account ending in `1566` confirmed added to `acct_1UqcYrCB0SVsvppd`, live payments active, and Stripe default business account (Treasury) enabled for settlement payouts.

## Pre-Launch Cleanup (Verified 2026-12-27 EST)
- Temporary `DRYRUN100` test Payment Link (`plink_1UqdeJCB0SVsvppd76qdV0xH`) deactivated (`active: false`).
- All 3 live 50% deposit links updated with `payment_stage: deposit_50pct` and `revenue_type: deposit_unearned` on both Checkout Session `metadata` and `payment_intent_data.metadata`.
