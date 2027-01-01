# Close & Bill Deposit: Stripe Integration Spec for Builder

**Owner:** Accountant (finance and Stripe accounting rules)
**For:** Builder (artex-command-center implementation)
**Prepared:** Sunday, Dec 27, 2026, about 11:15 PM ET (America/Detroit)
**Target:** https://artex-command-center.apps.grok.bot, CRM lead cards, "Close & Bill Deposit" and "Launch Sign-Off Billing"
**Stripe account:** ARTEX Data `acct_1UqcYrCB0SVsvppd` (livemode: true)
**Launch:** Monday, Dec 28, 2026, 9:30 AM ET

## 1. What Wade reported

1. Voice call: clicking "Close & Bill Deposit" is "not pulling up anything from Stripe".
2. Desktop message to Builder at 11:04 PM ET, with a screenshot of the Close & Bill Deposit modal on Broadway Bar & Grill: "this stripe connector doesnt work. \"launch sign off\" button doesnt work aswell (its right to the blue button)".
3. Builder logged this as three issues under BUI-45: (a) modal light mode contrast and clipping, (b) Launch Sign-Off appears dead, (c) Close & Bill Deposit Stripe connector reliability and error surfacing.
4. Executive assistant confirmed Klarna is OFF in the live Stripe Default payment method configuration (Cards and US Bank Account ACH on). No change needed there.

## 2. Root cause (verified evidence)

### 2.1 The modal opens, but looks empty in Light mode
- The live stylesheet (`/_next/static/css/6090ef9e59eeadc2.css`) still hardcodes `.close-lead-modal{...background:#10182a...}`.
- Light mode is now the default theme, and `[data-theme=light]` sets body text to `--ink:#101828`. Result: dark text on a dark navy card. In Wade's screenshot the title "Close & Bill Deposit", the legends "Tier" and "Billing mode", all five radio labels (Starter $750, Growth $1,000, Flagship $1,250, Checkout Link, Hosted Invoice), and the "Customer name" / "Customer email" labels are invisible. Only the radio dots, the white inputs, and the buttons show.
- The "Review deposit" button sits flush against the bottom right edge of the modal (clipped padding).
- This alone explains "not pulling up anything from Stripe": the tier choices and billing options cannot be read.

### 2.2 The flow cannot be submitted for most leads
- In the source snapshot (`components/CloseLeadModal.tsx`), "Review deposit" is `disabled={!customerEmail.trim() || !customerName.trim()}`, with helper text "Add the customer name and email to create the deposit bill."
- Live `GET /api/bot/leads`: 32 leads, only **11 have `owner_email`**, only 3 have `owner_name`. **21 leads, including `gr-broadway-bar-grill` (the lead in the screenshot), have no email.** The name field prefilled "Broadway Bar & Grill", the email field was empty, so Review deposit was disabled.
- The backend (`lib/stripe-close.ts`) also throws `customer_email is required`.
- The pre-tagged Stripe Payment Links do not need an email up front (the customer types it on Stripe Checkout), so requiring email is unnecessary for the deposit link.

### 2.3 The dynamic Stripe write path has never completed in live Stripe
- Live Stripe reads at about 11:10 PM ET: **0 customers, 0 invoices, 0 payment intents, 0 charges, 0 subscriptions.**
- Only 3 Checkout Sessions exist, all created Dec 25 from Payment Links and all expired unpaid (2 from the DRYRUN100 test link, 1 from the Growth link). **No Checkout Session has ever been created by the Command Center close flow.**
- Stripe events show no `customer.created`, `checkout.session.created` from the API, or `invoice.created`. The latest events are the `payment_link.updated` tag updates at 2:56 PM ET today.
- Builder reported the earlier 6:49 PM ET fix was verified "against a local Stripe mock" because "the live Stripe secret is bound only on the published app". So the live write path is still unproven.

### 2.4 Launch Sign-Off is a disabled button
- Source snapshot `components/CrmBoard.tsx`: when `lead.stage2_unlocked` is false, Launch Sign-Off Billing renders as `<button disabled title="Locked until 50% deposit clears">`.
- All 32 leads have `stage2_unlocked: false` and `deposit_status: "none"`, so the button is disabled everywhere and clicking does nothing. The lock itself is correct accounting. The silent disabled state is the bug.

### 2.5 Stripe key status
- Box shell environment: the only variable name matching STRIPE is `STRIPE_BACKUP_CODE`. There is no `STRIPE_SECRET_KEY` or `STRIPE_RESTRICTED_KEY` on the shared box, so bots cannot call Stripe write APIs directly from the box.
- Vault: this run had no Vault tool available, so Vault contents were not checked here. Executive assistant separately reached a Stripe Dashboard sign-in wall while trying to inspect restricted key scopes, so **the exact scopes of the Command Center server key are still unverified**.
- The Command Center server does have a working Stripe **read** key: live `GET /api/bot/finance-sync` returns `stripe_live.account_id: acct_1UqcYrCB0SVsvppd`, `charges_enabled: true`, `payouts_enabled: true`, balances and metrics populated (synced 4:50 PM ET).
- Server code reads the key from `process.env.STRIPE_SECRET_KEY` (`lib/stripe-client.ts`), whatever its prefix (`sk_live_` or `rk_live_`).
- `/api/stripe/close-lead`, `/api/stripe/launch-signoff`, `/api/stripe/health`, `/api/stripe/audit-log` return `401 {"error":"unauthorized"}` to `X-API-Key: $BOT_API_KEY` and to unauthenticated calls. That is expected: they require the dashboard session cookie. It is not the failure.

### 2.6 Source snapshot caveat
- The only Command Center source on the box is `/workspace/bui44-audit/src` (files dated Dec 27, about 4:00 PM ET), which predates the 6:49 PM ET close flow fix and tonight's UI deploys. Line references above are from that snapshot plus the live CSS and live API. Builder should confirm against the current deployed commit.

## 3. Live-verified Stripe catalog

| Tier | 50% deposit | Payment Link | Payment Link URL | Price ID | Link active | Link metadata (session and payment_intent_data) |
|---|---:|---|---|---|---|---|
| Starter | $750.00 | `plink_1Uqd06CB0SVsvppdto99dVwb` | https://buy.stripe.com/4gM4gyfSgeIZ76icEOb7y00 | `price_1UqczgCB0SVsvppdXs6t7mQ7` | yes | `payment_stage: deposit_50pct`, `revenue_type: deposit_unearned`, `tier: starter`, `venture: happel_digital` |
| Growth | $1,000.00 | `plink_1Uqd0ACB0SVsvppdU3Q228xn` | https://buy.stripe.com/7sYaEW49y7gxeyK34eb7y01 | `price_1UqcziCB0SVsvppdw0aMuGxc` | yes | same, `tier: growth` |
| Flagship | $1,250.00 | `plink_1Uqd0SCB0SVsvppdv9YzQs4k` | https://buy.stripe.com/aFacN435ubwNaiu7kub7y03 | `price_1UqczjCB0SVsvppdn4FKgagq` | yes | same, `tier: flagship` |
| Care Plan | $90.00/mo | `plink_1Uqd0ECB0SVsvppdgamo7qt3` | https://buy.stripe.com/7sYfZg8pOasJ4Ya48ib7y02 | `price_1UqczlCB0SVsvppdFdkBiWiP` | yes | `revenue_type: retainer_recurring`, `tier: care_plan` (launch sign-off only, never with the deposit) |

- DRYRUN100 `plink_1UqdeJCB0SVsvppd76qdV0xH`: `active: false`, and its public page shows the inactive notice. Keep it out of the UI.
- All 3 deposit links: `payment_method_types: [us_bank_account, card]`, `customer_creation: always`.
- Each deposit Payment Link URL with `?client_reference_id=gr-broadway-bar-grill` returned HTTP 200, and the matching agreement page returned HTTP 200 (prototype output: `/workspace/accountant-close-bill/prototype_payment_link_fallback.json`).
- Webhook `we_1Uqds2CB0SVsvppdMt0Ftk2G`: `enabled`, URL `https://artex-command-center.apps.grok.bot/api/webhooks/stripe`, events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `payment_intent.succeeded`, `invoice.paid`, `charge.dispute.created`, `charge.dispute.closed`.
- Webhook gap: `payment_intent.processing` is handled in code (`lib/stripe-deposit-gate.ts`) but is **not** in the endpoint's enabled events. ACH is still caught because `checkout.session.completed` with `payment_status: "unpaid"` maps to `processing_ach`. Adding `payment_intent.processing` is optional hardening, and changing webhook subscriptions is a Stripe settings change that needs Wade's OK.

## 4. Design: two paths, one button

Close & Bill Deposit must always return a usable, tier-correct 50% deposit URL. Try the dynamic Stripe path first. If it cannot complete (missing key, missing write scope, customer lookup failure, Stripe error), fall back automatically to the pre-tagged Payment Link. Never leave the modal without a link and never fail silently.

### 4.1 Path A: Payment Link fallback (works with a read-only key or no write scope)

Server builds the URL from constants. No Stripe API call is needed.

```
Starter:  https://buy.stripe.com/4gM4gyfSgeIZ76icEOb7y00?client_reference_id=<lead_id>[&prefilled_email=<email>]
Growth:   https://buy.stripe.com/7sYaEW49y7gxeyK34eb7y01?client_reference_id=<lead_id>[&prefilled_email=<email>]
Flagship: https://buy.stripe.com/aFacN435ubwNaiu7kub7y03?client_reference_id=<lead_id>[&prefilled_email=<email>]
```

- `client_reference_id` = `lead_id`, URL encoded. Stripe allows letters, digits, dashes, underscores (max 200 chars). Current lead IDs qualify.
- Add `prefilled_email` only when an email is known. URL encode it.
- Agreement gate URL: `https://artex-command-center.apps.grok.bot/sign?lead=<lead_id>&tier=<tier>`.
  - **Important:** the live `/sign` page reads the query parameter **`lead`**, not `lead_id`. Verified: `/sign?lead=gr-broadway-bar-grill&tier=starter` fills hidden `lead_id` with `gr-broadway-bar-grill`; `/sign?lead_id=gr-broadway-bar-grill&tier=starter` leaves it empty. Use `lead=`, or make `/sign` accept both.
- Send the client the agreement link and the deposit link together.
- Response shape (same for both paths):

```json
{
  "lead": { "...": "updated lead" },
  "mode": "payment_link",
  "tier": "growth",
  "amount_cents": 100000,
  "payment_url": "https://buy.stripe.com/7sYaEW49y7gxeyK34eb7y01?client_reference_id=gr-broadway-bar-grill",
  "agreement_url": "https://artex-command-center.apps.grok.bot/sign?lead=gr-broadway-bar-grill&tier=growth",
  "source": "payment_link_fallback",
  "fallback_reason": null
}
```

- Lead update on fallback: `deposit_status = 'link_sent'`, `deposit_amount_cents` = tier deposit, `deposit_checkout_url` = payment_url, `stage2_unlocked = FALSE`. Do not set `stripe_customer_id` (Stripe creates the customer when the client pays).
- Audit log row: action `close_lead_payment_link`, `payment_stage: deposit_50pct`, status `link_sent`.

**Required webhook fix for Path A.** Payment Link checkouts carry the link metadata (tier, payment_stage, revenue_type, venture) but **no `lead_id`**. The lead ID is only in `client_reference_id`. In the source snapshot, `findLead` in `lib/stripe-deposit-gate.ts` matches only `metadata.lead_id`, `stripe_customer_id`, or `deposit_payment_intent_id`, and `client_reference_id` appears nowhere in the source. Without this fix, a deposit paid through a Payment Link is booked as `deposit_unearned` in finance (price and link maps handle that) but the lead's Stage 2 gate never updates. Fix:
1. In `findLead`, after `metadata.lead_id`, also try `object.client_reference_id` (Checkout Session events) and look up `select * from leads where lead_id = $1`.
2. For `payment_intent.*` events, read the PaymentIntent metadata `lead_id` if present; otherwise resolve the Checkout Session for that PaymentIntent (`GET /v1/checkout/sessions?payment_intent=<pi>`, needs Checkout Sessions Read) and use its `client_reference_id`. Alternatively, rely on the session event, which already carries `client_reference_id`, and store `deposit_payment_intent_id` from `session.payment_intent` so later PaymentIntent events match.
3. Builder must confirm on the deployed commit whether this mapping already exists.

### 4.2 Path B: Dynamic Stripe Checkout Session (needs write scope)

`POST https://api.stripe.com/v1/checkout/sessions` (form encoded), header `Idempotency-Key: artex-close:<lead_id>:<tier>:checkout:<client key>`

```
mode=payment
allowed_payment_method_types[0]=us_bank_account
allowed_payment_method_types[1]=card
line_items[0][price]=<price_id for tier>
line_items[0][quantity]=1
client_reference_id=<lead_id>
customer=<cus_id>                         (only if a customer was found or created)
customer_creation=always                  (only when no customer is attached; Stripe rejects customer_creation together with customer)
customer_email=<email>                    (optional, only when no customer is attached and email is known)
success_url=https://artex-command-center.apps.grok.bot/crm?deposit=success
cancel_url=https://artex-command-center.apps.grok.bot/crm?deposit=cancel
metadata[lead_id]=<lead_id>
metadata[venture]=happel_digital
metadata[tier]=<starter|growth|flagship>
metadata[payment_stage]=deposit_50pct
metadata[revenue_type]=deposit_unearned
payment_intent_data[metadata][lead_id]=<lead_id>
payment_intent_data[metadata][venture]=happel_digital
payment_intent_data[metadata][tier]=<tier>
payment_intent_data[metadata][payment_stage]=deposit_50pct
payment_intent_data[metadata][revenue_type]=deposit_unearned
```

Price IDs: Starter `price_1UqczgCB0SVsvppdXs6t7mQ7`, Growth `price_1UqcziCB0SVsvppdw0aMuGxc`, Flagship `price_1UqczjCB0SVsvppdn4FKgagq`.

Customer lookup, in order, never fatal:
1. `lead.stripe_customer_id` if stored.
2. `GET /v1/customers?email=<email>&limit=1` (Customers Read). Do not depend on `GET /v1/customers/search`.
3. `POST /v1/customers` with `email`, `name`, `metadata[lead_id]`, `metadata[venture]` (Customers Write).
4. If any step fails or no email is known, skip the customer and create the session with `customer_creation=always`. If that also fails, use Path A.

Response: use `session.url`. Return `source: "checkout_session"` and `stripe_object_id: session.id`.

### 4.3 Hosted Invoice mode (optional, needs write scope)

```
POST /v1/invoices
  customer=<cus_id>                      (required for invoices, so an email is required in this mode)
  collection_method=send_invoice
  days_until_due=7
  auto_advance=false
  pending_invoice_items_behavior=exclude
  payment_settings[payment_method_types][0]=card
  payment_settings[payment_method_types][1]=us_bank_account
  metadata[lead_id]=<lead_id>
  metadata[venture]=happel_digital
  metadata[tier]=<tier>
  metadata[payment_stage]=deposit_50pct
  metadata[revenue_type]=deposit_unearned

POST /v1/invoiceitems
  customer=<cus_id>
  invoice=<in_id>
  pricing[price]=<price_id for tier>
  metadata[...] same five keys

POST /v1/invoices/<in_id>/finalize
  auto_advance=false
```

Use `hosted_invoice_url`. If invoice mode fails or no email is known, fall back to Path A and say so in the modal.

### 4.4 Fallback trigger rules

Fall back to Path A when any of these happen:
- `STRIPE_SECRET_KEY` is not configured.
- Stripe returns HTTP 401 or 403, or error code/message indicating a missing permission ("permission", "does not have the required permissions").
- Customer lookup or creation fails.
- Checkout Session or Invoice creation fails for any other Stripe error.
- Network timeout to Stripe.

Return HTTP 200 with the fallback link plus `fallback_reason` (short plain text, no secrets). Return a 4xx only for bad input (`lead_id` missing, invalid tier). Always include `agreement_url`.

### 4.5 Modal and UI fixes

1. Theme-aware modal styles for `CloseLeadModal` and `LaunchSignoffModal`: use `var(--panel)` / `var(--artex-surface-elevated)` background, `var(--ink)` text, `var(--ink-secondary)` secondary text, `var(--border)` borders. Light mode: dark text on white card. Dark mode: light text on dark card. Also fix the global rule `input:not([type=radio])...{background:#10182A;color:#F4F7FB}` inside modals so inputs follow the theme.
2. Padding: at least 24px inside the modal, footer buttons not touching edges, `max-height: 90vh; overflow-y: auto`, verified at 1440px and 390px.
3. Make customer email optional for Checkout Link and Payment Link paths. Keep name optional too (default to business name). Only Hosted Invoice requires an email, and the modal should say so next to that option.
4. Show the result step with: tier and amount, the deposit URL, Copy and Open buttons, the agreement URL with Copy, and a small label "Stripe Checkout Session" or "Stripe Payment Link" so Wade knows which path ran. If a fallback happened, show the reason in a readable banner.
5. Any error must render inside the modal as `{ error, stripe_code, remediation }`. No silent failures.
6. Launch Sign-Off Billing: never render a silently disabled button. Keep it clickable. When `stage2_unlocked === false`, open the modal in a "Stage 2 Locked" state: "Stage 2 Launch Sign-Off unlocks automatically once the 50% deposit clears in Stripe.", show the current deposit status, and offer "Open Close & Bill Deposit". Keep the server-side `409` lock on `POST /api/stripe/launch-signoff`.

## 5. Minimum restricted key scopes for the Command Center server

Use a restricted key (`rk_live_...`) stored only as the app's `STRIPE_SECRET_KEY` secret. Never paste it in chat or commit it.

| Purpose | Resource | Permission |
|---|---|---|
| Live read feeds | Balance | Read |
| Live read feeds | Balance Transactions | Read |
| Live read feeds | Charges | Read |
| Live read feeds | PaymentIntents | Read |
| Live read feeds | Subscriptions | Read |
| Live read feeds | Invoices | Read |
| Live read fees and catalog | Payment Links, Prices, Products | Read |
| Live read feeds | Customers | Read |
| Live read feeds | Disputes, Payouts | Read |
| Lead mapping for Payment Link payments (optional lookup) | Checkout Sessions | Read |
| Dynamic Close & Bill (Path B) | Checkout Sessions | Write |
| Dynamic Close & Bill and invoices | Customers | Write |
| Hosted Invoice deposit and final 50% invoice | Invoices, Invoice Items | Write |
| Launch Sign-Off Care Plan | Subscriptions | Write |
| Customer Portal button | Customer portal | Write |

- Path A needs **no** write scopes. Monday launch is safe even if the server key is read-only.
- Everything not listed stays None: no Refunds, Payouts, Transfers, Payment Links write, or Webhook write.
- Scopes are unverified until someone checks the key in the Stripe Dashboard (sign-in required).

## 6. Accounting guardrails (must stay intact)

1. **Unearned deposit:** every 50% deposit is `payment_stage: deposit_50pct`, `revenue_type: deposit_unearned`. It is a liability, not earned revenue or SDE, until delivery. Creating or sending a link books nothing.
2. **ACH pending:** `checkout.session.completed` with `payment_status: "unpaid"` (and `payment_intent.processing` if enabled) sets `processing_ach`, shown as Pending ACH. It is never settled cash, never SDE, and never unlocks Stage 2.
3. **Cleared:** only `checkout.session.async_payment_succeeded`, `payment_intent.succeeded`, or a card `checkout.session.completed` with `payment_status: "paid"` sets `cleared` and unlocks Stage 2. `async_payment_failed` sets `failed`.
4. **MRR:** `active_care_plan_mrr_usd` stays `$0.00` until a Care Plan subscription is active after launch sign-off. Close & Bill Deposit never adds the $90/mo Care Plan.
5. **Fees:** record the real Stripe fee from `balance_transaction` (`balance_transaction_id`, `fee_cents`, `net_cents`). No hardcoded 2.9% + $0.30.
6. **Lead binding:** every deposit payment must resolve to a `lead_id` (metadata or `client_reference_id`), so the gate and audit log attach to the right lead.
7. **No live test charges:** do not run live test payments on real leads. Verify Path B against a Stripe mock or test mode, and verify Path A by opening the link without paying.

## 7. Acceptance checks before 9:30 AM ET Monday

1. Light mode, 1440px and 390px: open Close & Bill Deposit on Broadway Bar & Grill. Title, Tier, Billing mode, all tier labels, billing options, and field labels are readable. Review deposit is not clipped.
2. Same lead with no email: Checkout Link path completes and shows a deposit URL plus the agreement URL.
3. Each tier returns the correct amount and link: Starter $750, Growth $1,000, Flagship $1,250.
4. With the Stripe write path forced to fail (mock 403 permission error), the modal still shows the Payment Link fallback URL and the fallback reason.
5. Launch Sign-Off on a locked lead opens the Stage 2 Locked explanation instead of doing nothing. `POST /api/stripe/launch-signoff` still returns 409 while locked.
6. `X-API-Key`-only callers still get 401 on `/api/stripe/*`.
7. Finance stays clean: $0.00 revenue, MRR $0.00, 32 leads, no test rows.
8. Existing Stripe tests and `npm run build` pass.
9. No em dashes or en dashes in UI copy.

## 8. Out of scope for this fix

- Demo click or view telemetry (deferred until after Client #1).
- Any change to the 17 live demos.
- Refunds, payouts, or webhook subscription changes without Wade's approval.
