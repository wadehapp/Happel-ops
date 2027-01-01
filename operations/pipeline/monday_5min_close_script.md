# Happel Digital Monday 5-Minute Close Call Script (Dec 28, 2026)

**Goal:** Turn any Monday prospect reply (Messenger, Gmail, or live phone pickup) into a signed 1-page Service Agreement and a paid 50% Stripe deposit on the spot so Stage 2 starts immediately.

**Required Files & Live Links (Stripe Account: ARTEX Data, `acct_1UqcYrCB0SVsvppd`, Apple Pay + Card + ACH Enabled; Klarna Off):**
- **1-Tap Mobile Agreement Link (Primary, Tokenized):** Pull each prospect's exact tokenized link via **Copy Client Sign Link** inside the ARTEX Command Center Agreement & E-Sign modal (never hand-build a bare `/sign?tier=...` URL, since private signing codes are required to load the client's business name and agreement record; auto-routes straight to the matching Stripe 50% deposit link on sign).
- **1-Page Service Agreement PDF (Fallback):** `/workspace/operations/finance/Happel-Digital-Client-Service-Agreement.pdf` (must be signed/confirmed before Stage 2 work begins)
- **Starter 50% Deposit ($750 of $1,500):** `https://buy.stripe.com/4gM4gyfSgeIZ76icEOb7y00`
- **Growth 50% Deposit ($1,000 of $2,000):** `https://buy.stripe.com/7sYaEW49y7gxeyK34eb7y01`
- **Flagship 50% Deposit ($1,250 of $2,500):** `https://buy.stripe.com/aFacN435ubwNaiu7kub7y03`
- **Monthly Hosting & Care Plan ($90/mo, Launch Day ONLY):** `https://buy.stripe.com/7sYfZg8pOasJ4Ya48ib7y02`

**Hard Billing Rules:**
1. Quote pricing only after the prospect replies or picks up.
2. Hard floor is **$1,500** setup (any discount requires Wade's written approval). Never discount **$90/mo**.
3. Collect **50% deposit + signed 1-page Service Agreement** before Stage 2 edits begin.
4. Collect the **final 50% balance** at launch sign-off before DNS cutover.
5. **Never bundle the $90/mo Care Plan into the setup deposit.** Send the `$90/mo` Stripe subscription link only on launch day.

---

## The 5-Minute Call Structure

### Minute 0 to 1: Open & Confirm They Saw the Sample Site
> "Hey [Name], this is Wade. Thanks for jumping on. Did you get a chance to pull up the sample website I built for [Business Name] on your phone?"

- **If yes:** "Awesome. What stood out to you first, and is there anything on the hours, services, or photos that is off?"
- **If no (cold pickup, 15 seconds max):** "Hi [Name], Wade Happel with Happel Digital here in [Grand Rapids / Dallas]. Are you with a customer right now, or do you have 20 seconds? I build websites for local shops and mocked up a free sample for [Business Name]. Can I text or email you the preview to look at after your shift, or check back at [specific time]?"

### Minute 1 to 2: Capture Their 2 to 3 Edits (Lock Ownership)
> "Easy fix. Once I have your signed agreement, deposit, and the details we need from you, I will aim to have a review link ready within 48 hours and your site ready to launch on your own domain [domain.com] in 3 to 5 business days, subject to your approval and domain access."

*(Take notes directly for `/workspace/operations/pipeline/stage2_client_intake.md` so Builder starts immediately after deposit.)*

### Minute 2 to 3: Present Exact Tier Pricing Clearly
Match the lead's assigned tier from `/workspace/operations/pipeline/leads.csv`:
- **Starter ($1,500 setup, $750 today):** "To finalize your edits, connect your domain, and launch the site, it is **$1,500 one-time**, split 50/50: **$750 today** to kick off your edits and **$750 when you approve the finished site** before we switch your domain live. After launch, hosting, SSL, uptime monitoring, and minor monthly text, photo, or hours updates (up to 30 minutes a month) are **$90 a month**."
- **Growth ($2,000 setup, $1,000 today):** Same structure, **$1,000 today** and **$1,000 at launch sign-off**, plus **$90/mo** starting on launch day.
- **Flagship ($2,500 setup, $1,250 today):** Same structure, **$1,250 today** and **$1,250 at launch sign-off**, plus **$90/mo** starting on launch day.

### Minute 3 to 4: Handle Top 4 Live Objections (Calm, Zero Pressure)
- **"That is more than I expected / Can you do it cheaper?"**
  > "Totally fair. Everything is built custom for [Business Name] with your real photos, mobile tap-to-call, and domain setup, not a generic template. You only put 50% down today and pay the remaining 50% only after you approve the finished preview, right before we switch your domain live. If you want to keep it lean, our Starter package is **$1,500 total** ($750 today, $750 at launch)."
- **"I already get business from Facebook / Google."**
  > "That is actually why I reached out. You already earned [4.7 stars / 120+ reviews], so people are searching for you right now. When they click Website on Google and hit a dead link or no site, some of them call the next shop down the street. This just captures the customers already looking for you."
- **"I need to think about it / talk to my partner."**
  > "Completely understand. I will send you the 1-page Service Agreement and the sample link right now so your partner can see the exact site on their phone. Want me to check back tomorrow at 11:00 AM, or does Thursday work better?"
- **"What is the $90/month for?"**
  > "You own your domain and never get locked in. The $90/mo starts only on launch day and covers hosting, security, uptime monitoring, and minor monthly text, photo, or hours updates (up to 30 minutes a month) so you never have to touch a website builder. Exact cancellation and ownership terms are right on the 1-page agreement."

### Minute 4 to 5: Close on the Line (Signed Agreement + Live Stripe Deposit Link)
> "If that sounds good, I will send you our 1-page Service Agreement link right now so you can sign right on your phone, and it takes you straight to the Stripe deposit page for **[$750 / $1,000 / $1,250]** (it shows our parent company name, ARTEX Data, so you know it is us). You can tap Apple Pay or use a card to start your edits right away, or use ACH bank transfer if you prefer and we start as soon as it clears."

### Mandatory Close Gate: Executed Agreement & Monday Payment Protocol
- **Canonical client-facing agreement:** `/workspace/operations/finance/Happel-Digital-Client-Service-Agreement.pdf` (internal reference only: `/workspace/operations/finance/client_terms_and_controls.md`).
- **Mobile signing & storage:** Client signs on mobile via iPhone/Android PDF Markup, e-sign, or photo of signed page and emails it back to `wade@artexdata.co`. Save executed copy at `/workspace/operations/clients/<lead_id>/agreement-signed.pdf`. A verbal yes or standalone `"Agreed"` reply does **not** satisfy the Day-1 signed-agreement KPI.
- **Strictly 50/50 Phase 1 Billing:** Disable `100%` upfront in Monday scripts. Use only the 3 live 50% deposit Payment Links above; never create a competing invoice.
- **Apple Pay / Card vs. ACH Gate:** Apple Pay (one-tap on iPhone, iPad, or Mac) and card clear immediately (`Succeeded`) and unlock Stage 2 right away. ACH Direct Debit remains available (`0.8%` fee capped at `$5`), but `processing` stays pending for 3 to 5 business days (no Stage 2 build, no paid-close KPI until `Succeeded`). Stage 2 starts only when both executed agreement (`/sign` record or `/workspace/operations/clients/<lead_id>/agreement-signed.pdf`) and Stripe `Succeeded` deposit are verified.

---

## Instant Send Templates (Stage for Wade's Approval Immediately After Call)

**Email Subject:** `Next steps for [Business Name] website (1-page agreement + deposit link)`
**Attachment:** `/workspace/operations/finance/Happel-Digital-Client-Service-Agreement.pdf`

> Hi [Name],
>
> Great talking with you just now. Here is everything to get the [Business Name] website finalized and live on your own domain:
>
> 1. **Sample site link:** [DEMO_URL]
> 2. **Sign the 1-page Service Agreement on your phone:** [TOKENIZED_CLIENT_SIGN_LINK_FROM_COMMAND_CENTER] (PDF copy also attached if you prefer to sign and reply with it)
> 3. **50% Kickoff Deposit ([$750 / $1,000 / $1,250], 1-tap Apple Pay or card for immediate start, or ACH bank transfer):** [EXACT_STRIPE_DEPOSIT_LINK]
>
> As soon as both are in, we will knock out the updates we discussed ([edit 1], [edit 2]) and send your final review link before switching your domain live. The separate $90/mo Hosting & Care Plan link only goes out on launch day once you sign off.
>
> Best,
> Wade Happel
> Happel Digital | ARTEX Data

---

## Post-Close Handoff Checklist (Zero Lag)
1. Confirm Stripe deposit status is `Succeeded` (never `processing` ACH) on `acct_1UqcYrCB0SVsvppd` AND signed PDF is saved at `/workspace/operations/clients/<lead_id>/agreement-signed.pdf`.
2. Update `/workspace/operations/pipeline/leads.csv` via `pipeline.py upsert` (`stage=won`, `closed_setup_fee_cents`, `closed_mrr_cents=9000`, `financial_status=collected`).
3. Fill `/workspace/operations/pipeline/stage2_client_intake.md` with their edits and domain registrar details, and wake `@Builder · Builder (#product-builds)` with `priority: true`.
4. Notify `@Accountant` to log the deposit and verify business checking payout linkage before settlement.
5. Post the win in `#sales-pipeline` (`C0D00RDE77G`).

---

### Scope, Delivery and Launch Standard

- **Package Scope Guardrail:** Confirm the selected package (Starter, Growth, or Flagship) before quoting and explain only the deliverables listed in `/workspace/operations/finance/Happel-Digital-Client-Service-Agreement.md`. Do not promise booking systems, custom integrations, or extra pages outside the selected tier without written scope approval.
- **Delivery Clock Rule:** The clock starts only once the signed agreement, cleared 50% deposit (Stripe status `Succeeded`), and required client assets/domain access are in hand. Client delays pause the delivery clock. Target is a review link within **48 hours** and production launch within **3 to 5 business days** (subject to Builder confirmation).
- **6-Step Launch Sequence:**
  1. Builder completes the production preview.
  2. Marketing clears desktop and mobile QA.
  3. Client approves the finished preview.
  4. Accountant verifies the final 50% payment (`Succeeded`).
  5. Wade authorizes DNS cutover.
  6. Wade sends the separate `$90/mo` Care Plan Stripe link on launch day.
