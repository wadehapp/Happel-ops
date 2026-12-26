# Company-Wide GPT-6.3 Astra Workflow Sweep (Phase 1, Step 1)

- **Run timestamp:** 2026-12-25T16:05:57-05:00 (America/Detroit, ET), elapsed 102.8s
- **Model:** `gpt-6.3-astra` via `POST https://api.openai.com/v1/responses`, reasoning effort `medium`, `max_output_tokens` 6,500
- **Response ID:** `resp_052472ec20ce22aa006b2edab5c7b487d291fd079831b5e27e`
- **Response status:** `incomplete` (max_output_tokens). Output hit the 6,500 token cap near the end of Section 2.
- **Calls:** 1

## Usage receipt

| Metric | Value |
|---|---:|
| Input tokens | 28,552 |
| Cached input tokens | 0 |
| Cache write tokens (subset of input) | 28,549 |
| Output tokens (includes reasoning) | 6,500 |
| Reasoning tokens (subset of output) | 50 |
| Total tokens | 35,052 |
| Cost at plan rates ($8/1M input, $0.40/1M cached, $40/1M output) | $0.488416 |
| Cost if cache writes bill at $10/1M (rate in analyze_video_astra.py) | $0.545514 |
| Remaining balance from $8.51 (plan rates) | $8.021584 |
| Remaining balance from $8.51 (cache-write adjusted) | $7.964486 |

Balance is computed from token usage, not read from the OpenAI billing page. The API reported 28,549 of the 28,552 input tokens as cache writes. The plan rates do not price cache writes; the verified script prices them at $10/1M, so the conservative figure is the cache-write adjusted one. Either way the call is under the $0.65 ceiling.

## Files audited

Full files:
- `/workspace/operations/WORKFLOW.md`
- `/workspace/operations/HAPPEL_DIGITAL_WORKFLOW.md`
- `/workspace/operations/formatting-standards.md`
- `/workspace/operations/finance/happel_digital_pricing_tiers.md`
- `/workspace/operations/pipeline/fb_touch1_playbook.md`
- `/workspace/operations/pipeline/monday_dec28_launch_queue.md`
- `/workspace/operations/research/customer_feedback.md`
- `/workspace/operations/pipeline/monday_5min_close_script.md`
- `/workspace/operations/pipeline/weekend_wave_handoff.md`
- `/workspace/operations/pipeline/stage2_client_intake.md`
- `/workspace/operations/notes/2026-12-25-happel-digital-day1-goal.md`
- `/workspace/operations/notes/2026-12-25-stripe-and-finance-ownership.md`
- `/workspace/operations/qa-screenshots/demo_qa_audit_report.md`

Excerpts (core playbooks trimmed to operating sections so input stayed near 28.5K tokens):
- `/workspace/operations/sales-outreach-playbook.md (Section 11 only: locked cadence and Version B copy)`
- `/workspace/operations/BUILDER_PLAYBOOK.md (Section 9 only: model routing and visual QA handshake)`
- `/workspace/operations/SYSTEMS_MANAGER_PLAYBOOK.md (Sections 3.1 to 3.5 only: data reliability standards)`
- `/workspace/operations/marketing-brand-playbook.md (Sections 4.2 to 4.7 only: above-the-fold, conversion, handoff)`

Skipped: raw CSV/JSON inventories and logs, HTML/CSS dumps, and `brand-kits/happel-digital/ASTRA_DESIGN_PLAYBOOK.md`.

## Dash check

Astra output contained 0 em dashes and 2 en dashes, both inside quotes of source text. Both were rewritten as plain "to" phrasing. Verified after cleaning: 0 em dashes, 0 en dashes.

## Full Astra report

## Section 1: Ranked Top 10 Cross-Bot Blind Spots, Rule Contradictions & Monday Day-1 Close Bottlenecks

### 1. Critical | The agreement acceptance process does not enforce Wade's definition of a close

**Exact File Paths:**
- `/workspace/operations/pipeline/monday_5min_close_script.md`
- `/workspace/operations/pipeline/stage2_client_intake.md`
- `/workspace/operations/notes/2026-12-25-stripe-and-finance-ownership.md`

**Contradiction / Failure Mode:**

- Close script: "Once you reply 'Agreed' to the PDF"
- Intake: "1-Page Client Terms Sent & Signed" referencing `client_terms_and_controls.md`.
- Finance ownership: "1-page client-ready Service Agreement PDF finalized."
- Wade's actual success criterion requires a signed agreement.

Three different acceptance standards exist. No supplied document establishes a tested mobile signing process, identifies where the executed agreement is saved, or confirms that the finalized PDF matches the internal terms. A prospect can verbally commit and pay without satisfying Monday's signature requirement.

**Owner Bot:** Accountant. Supporting: Sales & Outreach, Systems Manager.

**Exact Diff-Ready Fix:** Replace agreement acceptance instructions in both pipeline documents with:

```md
### Mandatory Close Gate: Executed Agreement

- Canonical client-facing agreement:
  /workspace/operations/finance/Happel-Digital-Client-Service-Agreement.pdf
- Internal reference only:
  /workspace/operations/finance/client_terms_and_controls.md
- Accountant verifies both documents agree on scope, payment,
  cancellation, domain ownership and renewal before Monday.
- Before 9:00 AM ET Monday, test the complete mobile signing,
  return and document retrieval process.
- Wade personally sends the agreement and requests a signed copy.
- A verbal yes or standalone "Agreed" reply does not satisfy
  the Day-1 signed-agreement KPI.
- Save the executed agreement under:
  /workspace/operations/clients/<lead_id>/agreement-signed.pdf
- No Closed-Won designation or Stage 2 work until both the
  executed agreement and successful deposit are verified.
```

### 2. Critical | ACH processing can turn an apparent Monday win into unpaid work

**Exact File Paths:**
- `/workspace/operations/pipeline/monday_5min_close_script.md`
- `/workspace/operations/pipeline/stage2_client_intake.md`
- `/workspace/operations/notes/2026-12-25-stripe-and-finance-ownership.md`
- `/workspace/operations/finance/happel_digital_pricing_tiers.md`

**Contradiction / Failure Mode:**

- Close script: "takes card or bank ACH" and "my team starts your edits today."
- Post-close checklist: "Confirm Stripe payment succeeded."
- Intake: "50% Deposit Invoice Paid."
- Pricing sheet: "50% at launch sign-off, or 100% upfront."
- Later pricing lock: "strictly the locked website setup ... 50/50."

ACH submission is not necessarily successful payment. The documents also leave competing payment structures and invoice versus Payment Link instructions active. Four live links are documented, but the supplied materials do not establish that their customer-facing checkout experience has been tested.

**Owner Bot:** Accountant. Supporting: Systems Manager.

**Exact Diff-Ready Fix:** Replace conflicting billing rules with:

```md
### Monday Payment Protocol

Phase 1 is strictly 50/50. Disable the 100% upfront option
in all Monday scripts and operating instructions.

Starter:  $1,500 setup | $750 deposit  | $750 balance
Growth:   $2,000 setup | $1,000 deposit | $1,000 balance
Flagship: $2,500 setup | $1,250 deposit | $1,250 balance

Use the corresponding live Stripe Payment Link listed in
monday_5min_close_script.md. Do not create a competing invoice.

Before Monday 9:00 AM ET, Accountant verifies all four live
checkout pages on mobile and desktop: correct account, branding,
amount, currency, payment type and subscription frequency.

Card is the preferred option for an immediate start.
ACH remains available. A submitted or processing payment is
not a successful deposit. Verify Stripe payment status directly.

- Processing: payment pending. No Stage 2. No paid-close KPI.
- Succeeded: match payment ID, client and amount.
- Failed: notify Wade and prepare a replacement payment request.

Collect the remaining 50% at final approval before DNS cutover.
Send the separate $90/mo subscription link on website launch
day only. Never bundle it into either setup payment.
```

### 3. Critical | The Monday launch queue is materially obsolete against the hardened QA report

**Exact File Paths:**
- `/workspace/operations/pipeline/monday_dec28_launch_queue.md`
- `/workspace/operations/pipeline/weekend_wave_handoff.md`
- `/workspace/operations/qa-screenshots/demo_qa_audit_report.md`
- `/workspace/operations/notes/2026-12-25-happel-digital-day1-goal.md`
- `/workspace/operations/notes/2026-12-25-stripe-and-finance-ownership.md`

**Contradiction / Failure Mode:**

- Launch queue: "5/9 PASS | 4 BLOCKED."
- Finance ownership: "9 sample websites live and passing QA."
- Weekend handoff: "17 total live demos."
- Hardened QA report: "14/17 PASS | 3 BLOCKED."
- Launch queue: Dallas requires "Wade's final yes/no."
- Day-1 goal: "Included both Dallas leads alongside Grand Rapids."

The queue still holds two rebuilt, passing sites, `gr-taqueria-san-jose` and `gr-touch-nails-spa`, plus passing weekend builds. It omits nine of the fourteen QA-passing candidates from its five-slot Monday schedule. Meanwhile, the older Facebook checklist still includes failed sites.

**Owner Bot:** Sales & Outreach. Supporting: Marketing Bot, Builder, Executive Assistant.

**Exact Diff-Ready Fix:** Replace the launch queue's readiness summary and obsolete holds with:

```md
### Monday Canonical Outreach Inventory

Source of QA truth:
 /workspace/operations/qa-screenshots/demo_qa_audit_report.md

Current snapshot: 14 PASS, 3 BLOCKED, 17 audited.

PASS candidates:
- gr-taqueria-san-jose
- gr-touch-nails-spa
- gr-jennys-nails-spa
- gr-jv-nails-spa
- gr-broadway-bar-grill
- gr-dvine-nails-downtown
- gr-uniquecutz-barbershop
- gr-taquero-mucho
- gr-fabulous-nails
- dfw-dream-cut-barber-shop
- gr-lush-nail-bar
- gr-serenity-nails-spa
- dfw-taqueria-el-aguila-real
- dfw-los-portales-taqueria

BLOCKED. Zero sample-site sends:
- gr-sandys-donuts
- dfw-rayos-taqueria
- dfw-forest-nails-spa

Dallas market inclusion is approved. Remove the obsolete
market-level yes/no gate. Individual sends still require Wade.

Before Monday 9:00 AM ET, Sales reconciles each PASS candidate
against leads.csv, the exact audited URL, verified channel,
current business facts and personalized outreach draft.

Marketing confirms signed-out Public access and actual desktop
and mobile visual approval. A PASS is not automatic permission
to send or proof of channel readiness.

Publish one deduplicated Monday execution queue to Wade.
Never fill a slot using a blocked or unverified sample.
```

### 4. Critical | Four competing outreach cadences undermine the approved same-day close strategy

**Exact File Paths:**
- `/workspace/operations/notes/2026-12-25-happel-digital-day1-goal.md`
- `/workspace/operations/pipeline/monday_dec28_launch_queue.md`
- `/workspace/operations/pipeline/fb_touch1_playbook.md`
- `/workspace/operations/sales-outreach-playbook.md`
- `/workspace/operations/HAPPEL_DIGITAL_WORKFLOW.md`

**Contradiction / Failure Mode:**

- Approved Dec 25 decision: "Messenger DM 9:30 AM ... Gmail midday ... phone/text afternoon."
- Launch queue: "Day +3 / Thursday, Dec 31" and "Monday, Jan 4."
- Sales playbook: direct touch on "Day 2 to 3".
- Launch queue separately authorizes Monday phone escalation for only three shops.
- Facebook playbook limits Monday to eight cold Page DMs.

The approved same-day cadence is not consistently executable from the operating documents. Fourteen QA-passing sites do not authorize fourteen Facebook DMs. The queue also schedules five consecutive morning DMs despite the playbook's four-message batch ceiling.

**Owner Bot:** Sales & Outreach. Supporting: Executive Assistant, Facebook Agent.

**Exact Diff-Ready Fix:** Replace Section 11.1 of the sales playbook, Section 6 of the Facebook playbook and the queue's staggered escalation instructions with:

```md
### Monday Dec 28 Override: Same-Day Close Cadence

All times ET. Respect each prospect's local business hours.

09:30 AM: Wade sends up to four eligible Facebook Page DMs,
spaced 3 to 5 minutes apart.

Midday: Wade sends eligible Gmail follow-ups to verified
addresses for morning nonresponders. Check Sent and all
inbound channels immediately before each contact.

01:30 PM: Wade sends up to four additional eligible Facebook
Page DMs, maintaining at least 90 minutes between batches.

02:00 PM onward: Wade personally calls eligible morning
nonresponders. Prioritize active businesses with verified
numbers. Use SMS only where permitted and appropriate.

Remaining QA-passed candidates: use verified alternative
channels where eligible or defer. No Facebook cap override.
No automatic substitution of blocked sites.

Preserve all lead-specific exclusions, including no cold
email to gr-touch-nails-spa.

Stop scheduled outreach immediately on any human reply,
opt-out or explicit refusal. Transition to live conversation
or suppression as appropriate.

Any Facebook friction triggers the existing 24-hour stop.
Log every completed touch immediately. Wade approves and
personally executes every external contact.
```

### 5. Critical | Reply monitoring can leave buying signals unattended for almost seven hours

**Exact File Paths:**
- `/workspace/operations/WORKFLOW.md`
- `/workspace/operations/HAPPEL_DIGITAL_WORKFLOW.md`
- `/workspace/operations/pipeline/fb_touch1_playbook.md`
- `/workspace/operations/sales-outreach-playbook.md`
- `/workspace/operations/pipeline/monday_5min_close_script.md`

**Contradiction / Failure Mode:**

- Global workflow: "9:00 AM and 4:00 PM ET."
- Facebook workflow Section 2: "9:00 AM and 4:00 PM EST."
- Facebook workflow Section 7: "stay quiet on empty hourly checks."
- Facebook playbook: "hourly weekday Messenger reply check."
- Close script accepts replies from "Messenger, Gmail, or live phone pickup."

A prospect responding at 9:35 AM could wait until 4:00 PM under the twice-daily rule. Even hourly monitoring is weak for a same-day close. No equivalent end-to-end response SLA is specified for Gmail, Instagram or incoming calls.

**Owner Bot:** Facebook Agent. Supporting: Executive Assistant, Sales & Outreach, Systems Manager.

**Exact Diff-Ready Fix:** Replace all Monday monitoring instructions with:

```md
### Monday Live Response Desk

Coverage: 9:15 AM to 7:00 PM ET.

Before 9:15 AM, Systems Manager verifies authenticated inbox
access, actual monitoring schedules and priority alert delivery.
If automation is unavailable, EA assigns manual coverage.

Facebook Agent: monitor Messenger and any active Instagram
outreach inbox every 15 minutes during launch coverage.

Executive Assistant: monitor authorized Gmail inboxes every
15 minutes. Wade surfaces texts and missed calls immediately.

On human reply:
1. Alert Wade and priority-message Sales & Outreach and EA.
2. Include lead ID, exact reply, channel and received time.
3. Sales suspends scheduled touches and prepares a reply,
   call opportunity or close packet within five minutes
   of detection.
4. EA escalates any unacknowledged buying signal after
   five minutes.
5. Wade personally replies or calls.

Automated greetings are not human replies.
No automatic external responses.
Report access failures immediately, not at the next digest.
```

### 6. High | Positive replies, objections and actual sales are incorrectly routed through the same funnel

**Exact File Paths:**
- `/workspace/operations/WORKFLOW.md`
- `/workspace/operations/research/customer_feedback.md`
- `/workspace/operations/pipeline/monday_5min_close_script.md`
- `/workspace/operations/HAPPEL_DIGITAL_WORKFLOW.md`

**Contradiction / Failure Mode:**

- Global workflow: "Positive / Closed-Won" routes directly to Stage 2.
- Global workflow: "Any Rejection / Objection / Non-Converting Reply" routes to terminal Customer Research.
- Customer Research: "rejections, objections, questions, or any reply."
- Close script requires a signed agreement and successful deposit.

A prospect asking "How much?" could be treated as research rather than an active sales opportunity. A positive reply could prematurely initiate onboarding. An explicit refusal could trigger another unwanted message. Customer Research and Accountant are also absent from the global roster despite their operational responsibilities.

**Owner Bot:** Executive Assistant. Supporting: Customer Research, Sales & Outreach.

**Exact Diff-Ready Fix:** Replace the terminal funnel branch and Customer Research activation rule with:

```md
### Prospect Reply Routing

Sales & Outreach owns every open sales conversation.

- Silence: follow approved cadence. Never trigger research.
- Automated greeting: no human response. No research.
- Positive interest, price question or requested information:
  Sales owns immediate reply and same-day call opportunity.
- Soft objection or stall: Sales retains ownership.
  Customer Research may classify the exact quote and prepare
  one optional discovery question. No parallel outreach.
- Explicit rejection: close the opportunity and log feedback.
  No further sales contact unless the prospect reopens.
- Opt-out: immediately suppress across all channels.
  Never request additional feedback.
- Verbal yes: agreement and deposit pending. No Stage 2.
- Signed agreement plus successful deposit: Closed-Won.
  Trigger Accountant and Builder handoff.

Customer Research logs observed objections, not inferred
motives. Sales and Customer Research coordinate one draft
through Wade. Wade alone sends it.

Add to the global roster:
- Accountant: Stripe, collections, reconciliation and finance
  reporting. Internal reporting channel: #ops-daily.
- Customer Research: objection analysis and feedback.
  Internal reporting channel: #sales-pipeline.
```

### 7. High | The supposedly locked outreach copy still asks prospects to wait until next week

**Exact File Paths:**
- `/workspace/operations/HAPPEL_DIGITAL_WORKFLOW.md`
- `/workspace/operations/sales-outreach-playbook.md`
- `/workspace/operations/pipeline/monday_dec28_launch_queue.md`
- `/workspace/operations/pipeline/fb_touch1_playbook.md`
- `/workspace/operations/marketing-brand-playbook.md`
- `/workspace/operations/WORKFLOW.md`

**Contradiction / Failure Mode:**

- Facebook workflow: "I put together a quick demo for you."
- Sales playbook: "never say 'demo'."
- Sales playbook and older drafts: "next week."
- Updated Monday drafts: "I have 5 minutes today or tomorrow."
- Marketing playbook: "See your free demo."
- Stage 1 permits general service categories, but several drafts promise "your menu."

Some drafts also imply Wade personally attempted to book appointments or is a fan of the business. The documents do not establish those personal experiences. UniqueCutz's draft claims no website despite a listed domain with an inconclusive connection failure. False familiarity or inaccurate website claims create unnecessary cold-DM distrust.

**Owner Bot:** Sales & Outreach. Supporting: Marketing Bot, Facebook Agent.

**Exact Diff-Ready Fix:** Replace the standardized outreach close and conflicting Happel Digital copy instructions with:

```md
### Monday Version B: Canonical Outreach Copy

Hi [Business] team, I'm Wade. I build websites for local
businesses in [Grand Rapids / Dallas].

I noticed [one verified, specific observation], so I put
together a free sample website for [Business] with
[features actually visible on this sample]:

[ONE VERIFIED PUBLIC URL]

Did I get your hours right? If you'd like to talk about
putting it on your own domain, I have five minutes today.

Wade

Rules:
- Never say "quick demo" or ask for next week by default.
- Free describes the sample, not production or hosting.
- Never invent a personal visit, booking attempt or preference.
- A failed connection test does not prove a site is offline.
  Recheck independently or omit the claim.
- Never promise a menu, pricing, booking or photos that the
  Stage 1 sample does not actually contain.
- Quote prices only following a human reply or live pickup.
- Offer specific available call times after a positive reply.
```

### 8. High | The close script commits Builder to incompatible delivery deadlines and ambiguous scope

**Exact File Paths:**
- `/workspace/operations/pipeline/monday_5min_close_script.md`
- `/workspace/operations/pipeline/stage2_client_intake.md`
- `/workspace/operations/finance/happel_digital_pricing_tiers.md`
- `/workspace/operations/BUILDER_PLAYBOOK.md`
- `/workspace/operations/WORKFLOW.md`

**Contradiction / Failure Mode:**

- Close script: "live preview in 48 hours."
- Close script: "within 3 to 5 business days."
- Intake: production website "within 48 to 72 hours".
- Price objection response: "pay the rest only after you approve the live site."
- Billing rules: final payment "before DNS cutover."
- Care description alternates between "monthly text/hours/photo updates" and "up to two quick content updates a month."

The delivery clock has no consistent starting event. Client photos, domain access and approvals may not yet exist. Wade risks promising booking functionality outside the selected package or a launch before receiving final payment. The provided agreement itself is unavailable for scope verification.

**Owner Bot:** Builder. Supporting: Accountant, Sales & Outreach, Marketing Bot.

**Exact Diff-Ready Fix:** Replace delivery promises and the scope portion of the call script with:

```md
### Scope, Delivery and Launch Standard

Before quoting, confirm the selected package and explain
only the deliverables included in that package.

Starter: one-page site, up to five sections, call/SMS,
map, verified copy, domain setup, SSL and managed hosting.

Growth: quote the published Growth scope.
Flagship: quote the published Flagship scope.
Do not promise additional integrations or custom features
without written scope approval.

Client-facing delivery language:
"Once I have your signed agreement, deposit and the details
we need from you, I'll aim to have a review link ready
within 48 hours and your site ready to launch in three to
five business days, subject to your approval and access."

Delivery targets require Builder confirmation.
Client delays pause the delivery clock.

Launch sequence:
1. Builder completes the production preview.
2. Marketing clears desktop and mobile QA.
3. Client approves the preview.
4. Accountant verifies the final 50% payment.
5. Wade authorizes DNS cutover.
6. Wade sends the separate $90/mo Care Plan link on launch day.

Accountant must reconcile the Care Plan update allowance,
cancellation notice, domain renewal and ownership language
with the signed agreement before Sales quotes those terms.
```

### 9. High | Two incompatible CRM write contracts can lose or double-count the first paying client

**Exact File Paths:**
- `/workspace/operations/pipeline/monday_5min_close_script.md`
- `/workspace/operations/pipeline/stage2_client_intake.md`
- `/workspace/operations/SYSTEMS_MANAGER_PLAYBOOK.md`
- `/workspace/operations/notes/2026-12-25-stripe-and-finance-ownership.md`

**Contradiction / Failure Mode:**

- Close script: `stage=won`, `closed_setup_fee_cents`, `closed_mrr_cents=9000`, `financial_status=collected`.
- Intake: `stage=closed_won`, `est_setup_fee_cents`, `est_mrr_cents=9000`.
- Systems standard: "exactly one canonical store per domain" and defined allowed values.

Both instructions cannot be assumed compatible with the actual pipeline schema. Neither the CSV header nor the `pipeline.py` implementation is supplied, so declaring either spelling correct would be speculation. Both workflows also risk reporting active MRR at deposit rather than launch.

**Owner Bot:** Systems Manager. Supporting: Sales & Outreach, Accountant, Builder.

**Exact Diff-Ready Fix:** Replace both post-close CRM instructions with:

```md
### Canonical Close Write Contract

Systems Manager must inspect the actual leads.csv schema,
pipeline.py accepted values and Command Center consumers
before Monday 9:00 AM ET.

Publish one validated close-write contract at:
 /workspace/operations/pipeline/close_write_contract.md

The contract must define:
- One accepted Closed-Won stage value.
- One actual contracted setup amount field, in integer cents.
- Deposit received amount and Stripe payment identifier.
- Outstanding setup balance.
- Executed agreement reference.
- Contracted Care Plan amount versus active subscription MRR.
- Payment status, next action and timestamps.

Sales performs exactly one validated upsert per close.
Use lead_id and Stripe payment ID for deduplication.

Do not substitute estimated fields for closed amounts.
Do not classify partially collected setup fees as paid in full.
Active MRR remains zero until subscription activation.

Test Starter, Growth and Flagship against a nonproduction
fixture, including a repeated payment event and pending ACH.
Verify CRM, finance dashboard and EA reporting agree.

If the write fails, preserve payment and signature evidence,
alert Systems Manager and EA, and reconcile manually.
Never request a second deposit because a CRM write failed.
```

### 10. High | Finance treats future setup revenue as cash collected at close

**Exact File Paths:**
- `/workspace/operations/finance/happel_digital_pricing_tiers.md`
- `/workspace/operations/pipeline/monday_5min_close_script.md`
- `/workspace/operations/pipeline/stage2_client_intake.md`
- `/workspace/operations/WORKFLOW.md`
- `/workspace/operations/SYSTEMS_MANAGER_PLAYBOOK.md`

**Contradiction / Failure Mode:**

- Pricing sheet labels `$1,443.80 / $1,929.20 / $2,412.14` as "Net Cash at Close (50/50 Split)."
- Monday deposits are only `$750 / $1,000 / $1,250`.
- Intake correctly specifies "Log 50% unearned deposit."
- Close checklist sets `financial_status=collected`.

The pricing sheet calculates the economics of both setup installments, not cash received Monday. EA could overstate available operating funds, Accountant could overstate collections, and M&A could inherit inflated financial metrics.

The same sheet's Starter blended margin is also incorrect: `$2,457.32 ÷ $2,580 = 95.24%` is correct, but Growth and Flagship should be independently reconciled against the displayed totals rather than trusted as verified.

**Owner Bot:** Accountant. Supporting: Mergers & Acquisitions, Executive Assistant, Systems Manager.

**Exact Diff-Ready Fix:** Replace the split-payment cash row and insert the following finance definitions:

```md
### Phase 1 Cash Recognition

Card estimates use 2.9% + $0.30 per successful charge.
Processor fees are estimates until reconciled against Stripe.

| Metric | Starter | Growth | Flagship |
|---|---:|---:|---:|
| Contracted setup | $1,500 | $2,000 | $2,500 |
| Gross deposit | $750 | $1,000 | $1,250 |
| Estimated deposit card fee | $22.05 | $29.30 | $36.55 |
| Deposit net of card fee | $727.95 | $970.70 | $1,213.45 |
| Outstanding setup balance | $750 | $1,000 | $1,250 |
| Active MRR before launch | $0 | $0 | $0 |
| Contracted monthly care | $90 | $90 | $90 |
| Full setup contribution after both payments and assumed setup COGS | $1,443.80 | $1,929.20 | $2,412.14 |

The deposit is initially unearned. Record actual processor
fees separately. Stripe success is not a bank settlement.

EA and Accountant report signed contract value, successful
deposits, outstanding balances, settled bank cash and active
MRR separately. M&A uses reconciled figures only.

No future installment or projected annual Care Plan revenue
counts as Monday cash available for operations.
```

## Section 2: Compact Vertical-Specific Objection Taxonomy & Zero-Pressure Discovery Follow-Up Framework

**Owner:** Customer Research Bot

**Canonical files:**
- `/workspace/operations/research/customer_feedback.md`
- `/workspace/operations/research/objections.csv`

**Evidence status:** The feedback document currently contains no real prospect findings. The following are discovery hypotheses, not observed Grand Rapids or Dallas customer behavior.

### A. Separate surface stalls from actual blockers

| Surface stall | Possible underlying blocker | First discovery question |
|---|---|---|
| "Too busy." | Timing, low priority, insufficient value | "No worries. Is it mostly a busy week, or is a website just not something you're looking for?" |
| "Send me info." | Trust, price screening, another decision-maker | "Sure. Would the price, what's included, or an example be most helpful?" |
| "I'll think about it." | Price, uncertainty, approval | "Of course. Is there anything specific you're still unsure about?" |
| "Maybe later." | Cash flow, timing, polite decline | "Would another month be better, or should I leave it with you?" |
| "We're good." | Existing solution, insufficient value, rejection | "Understood. Thanks for getting back to me." |
| "Who is this?" | Cold outreach skepticism | "I'm Wade Happel with Happel Digital. Would you like a little more about me before opening anything?" |
| "We already have someone." | Existing vendor, satisfaction, switching costs | "Got it. Are you happy with what they're doing for you?" |
| "Not interested" or "Stop." | Explicit refusal | **No discovery question. Suppress further outreach.** |

### B. Vertical-specific discovery questions

Use these in both Grand Rapids and Dallas. Choose **one** question matching the prospect's actual response. Never send the entire list.

#### 1. Nail salons

| Likely real blocker | Zero-pressure follow-up Wade could send |
|---|---|
| Setup price shock | "Is it the setup cost itself, or are you unsure whether it would bring in enough appointments?" |
| $90/month lock-in | "Is it the monthly cost, or are you more concerned about being tied to it?" |
| Cold Facebook DM trust | "Would you rather see a screenshot of the salon page here before opening a link?" |
| Existing Facebook, Google or booking app | "Are new clients already finding your services and booking easily through what you use now?" |
| Partner or spouse approval | "Would a short breakdown of the price and what's included make it easier to look over together?" |
| Timing | "Would it be easier to revisit this after the holiday appointments settle down?" |

#### 2. Taquerias

| Likely real blocker | Zero-pressure follow-up Wade could send |
|---|---|
| Setup price shock | "Is the upfront cost the main issue, or would you need to see how it could help with orders first?" |
| $90/month lock-in | "Is it paying every month that gives you pause, or wondering what you'd actually get for it?" |
| Cold Facebook DM trust | "Would it help if I sent a picture of the sample here instead of asking you to open a link?" |
| Existing Facebook, Google or ordering app | "Can customers already find your current menu and the right number to order from without messaging you?" |
| Partner or spouse approval | "Would it help to have everything in one short message you can show whoever helps run the restaurant?" |
| Timing | "Is there a quieter time between lunch and dinner you'd prefer, or should I leave it for now?" |

#### 3. Barbershops

| Likely real blocker | Zero-pressure follow-up Wade could send |
|---|---|
| Setup price shock | "Is the price more than you had in mind, or are you already getting as many bookings as you want?" |
| $90/month lock-in | "Are you concerned about another monthly bill or having to depend on someone to change the site?" |
| Cold Facebook DM trust | "Would you rather I show you the sample right here in Messenger first?" |
| Existing Facebook, Google or Booksy | "Does your current setup already make it easy for someone new to find the right barber and book?" |
| Partner or spouse approval | "Is this something you decide yourself, or would someone else at the shop want to see it too?" |
| Timing | "Would another day work better when you're not between cuts?" |

#### 4. Grills, bars and neighborhood restaurants

| Likely real blocker | Zero-pressure follow-up Wade could send |
|---|---|
| Setup price shock | "Is it more than you'd want to spend, or are you unsure what it would add beyond your regular customers?" |
| $90/month lock-in | "Is the concern the monthly bill or whether menu and hours changes would actually get handled?" |
| Cold Facebook DM trust | "Would you feel better seeing a screenshot here before clicking anything?" |
| Existing Facebook or Google | "Do people still call asking about hours, specials or the menu, or does Facebook cover that pretty well?" |
| Partner or spouse approval | "Would a short note with the sample and exact costs help you run it by the other owner?" |
| Timing | "Would a quieter weekday be better, or is this just not a priority right now?" |

#### 5. Auto shops

| Likely real

> **Truncation note (Executive Assistant):** The API response stopped at the `max_output_tokens` cap of 6,500, partway through the Auto shops table in Section 2. Section 1 (all 10 ranked findings) is complete. Section 2 is complete for the surface-stall table, nail salons, taquerias, barbershops, and grills, bars and neighborhood restaurants. The Auto shops rows were cut off and are omitted rather than reconstructed. No second Astra call was made, to stay within the one-call scope and the $0.65 ceiling.
