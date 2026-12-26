# TEST-CLIENT-01 End-to-End Dry-Run Onboarding Packet (Dec 25, 2026)

**Status:** Synthetic dry-run only. Zero external messages sent. Live `/workspace/operations/pipeline/leads.csv` untouched (32/32 real leads).

## 1. Touch 1 Version B Outreach Preview (Zero Em/En Dashes)
```
Hey Test Owner, I build websites for local businesses here in Grand Rapids. I noticed TEST-CLIENT-01 Grand Rapids Test Barbershop has 4.8 stars on Google but no working website link on your page, so I put together a free sample website for TEST-CLIENT-01 Grand Rapids Test Barbershop with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: https://test-client-01.example.invalid

Take a quick look on your phone and let me know if anything looks off. If you like it, happy to hop on a 5 to 10 min call next week to put it live on your own domain.
```

## 2. 5-Minute Close Script & Post-Call Email Handoff (Starter Tier: $1,500 Setup / $750 50% Deposit + $90/mo Launch Day)
- **Script source:** `/workspace/operations/pipeline/monday_5min_close_script.md`
- **Attachment verified:** `/workspace/operations/finance/Happel-Digital-Client-Service-Agreement.pdf`
- **Payment link slot:** `[AWAITING @Accountant STRIPE TEST-MODE / 100%-OFF TEST LINK]` (Never self-charge Live Mode `https://buy.stripe.com/4gM4gyfSgeIZ76icEOb7y00`)
- **Care Plan guardrail:** Separate `$90/mo` subscription link is NEVER bundled into the 50% deposit; sent only at launch sign-off.

## 3. Sandbox Pipeline Lifecycle Verified (`pipeline.py validate` PASS)
- `draft_ready` (`estimated`) -> `outreach_sent` (`2026-12-28T14:30:00Z`) -> `replied` (`quoted`) -> `won` (`closed_setup_fee_cents=150000`, `closed_mrr_cents=9000`, `financial_status=collected`).
- **3 Real Pre-Launch Traps Caught & Fixed by Dry Run:**
  1. `financial_status` must be `collected` (not `deposit_paid`).
  2. `stage` must be `outreach_sent` and `won` (not `contacted` or `closed_won`).
  3. `last_contacted_at` must be ISO-8601 UTC (`...Z`).
  All fixed in `/workspace/operations/pipeline/monday_5min_close_script.md`.
- Sandbox CSV and snapshots removed immediately after validation; live `/workspace/operations/pipeline/leads.csv` verified 32/32 real rows, 0 synthetic rows.
