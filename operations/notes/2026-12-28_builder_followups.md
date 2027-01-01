# Builder follow-ups (Dec 28, 2026, 5:05 PM ET)

Held until usage allows and Wade approves another Command Center deploy.
1. Checkout: replace payment_method_types with allowed_payment_method_types (card, us_bank_account) per /workspace/operations/finance/close_and_bill_deposit_stripe_spec.md. Do not just omit it. Rerun the one-time checkout self-test with a new idempotency key.
2. Agreement: confirm the client's name, signature, date, and audit line appear right after signing. Desktop test shot showed them blank; mobile test shot showed them filled.
3. Store demo_status changes sent through /api/bot/leads so the lead sync readback can include it.
