# Sales & Outreach Playbook: Early Cash Engine (#sales-pipeline)

**Owner:** Sales & Outreach bot, for Wade (bernard)
**Prepared:** Thursday, Dec 24, 2026 (ET)
**Operating rules:** /workspace/operations/WORKFLOW.md
**Scope:** Track A is local SMB web/digital (Happel Digital, Grand Rapids). Track B is independent hardware stores (Deadstock). Track C is commercial real estate brokers (EstateScout).

> **Ground rules for this document**
> - Every benchmark below names its source, its date, and how it was measured. Where a number could not be verified, the playbook says so instead of guessing.
> - Every external email, DM, call script, or walk-in leave-behind is a **draft for Wade's approval**. Nothing goes out without it.
> - Zero attachment: any tactic, template, offer, or brand name that misses its kill threshold gets replaced (see §8).
> - Templates use [BRACKETS] for facts that must be verified per prospect. Never send a template with an unfilled or unverified bracket.

---

## 0. Executive summary

1. **Cold email reply rates are low single digits, and the published numbers disagree because they count differently.** Instantly's 2026 report (data from Jan 1 to Dec 18, 2025) puts the average reply rate at **3.43%**, the top quartile at **5.5%+**, and the top 10% at **10.7%+**. Woodpecker's median campaign replies at **1.5%**. Belkins' 2026 study of 7.5M emails sent in 2025 reports **0.45%**, but it counts replies per email sent in strict net-new outreach. Compare our numbers only against a benchmark that uses the same denominator.
2. **Small companies and owners reply most.** Belkins found 0–10 employee companies reply at **0.72%** vs **0.22%** for 10,000+ employee enterprises, and founders/owners reply at **0.57%**, the highest of any seniority group. All three of our tracks sell to owner-operators, which is the most responsive segment in that data.
3. **Small, slow, clean beats big and fast.** Woodpecker: campaigns of 0–50 prospects reply at a **2.7%** median vs **1.2%** at 1,001–5,000. Mailboxes sending 1–20 emails/day reply at **2.0%** vs **0.5%** at 101–200/day. Campaigns under a 2% bounce rate reply at **1.6%** vs **1.0%** for campaigns bouncing over 20%.
4. **Keep it short, ask about interest first, and follow up.** Lavender found 25–50 words best for cold openers. Instantly says elite senders average under 80 words, use one CTA, and lead with the problem. Gong (304,174 emails) found interest-based CTAs book the most meetings from *cold* email, while a specific day/time ask works best *after* the prospect is engaged. Instantly: 58% of replies come on step 1 and 42% from follow-ups, and the sweet spot is 4–7 touches spaced 3–4 days apart.
5. **Deliverability is a hard constraint.** Gmail requires SPF or DKIM for all senders and tells senders to keep the spam rate under **0.10%** and never reach **0.30%**. Outlook requires SPF, DKIM, and DMARC for domains sending 5,000+/day to consumer Outlook addresses. Smartlead: the median bounce rate is **1.54%**, and above **2%** you should pause and clean the list. Instantly: warm new domains starting at 5–10 emails/day and ramp over 4–6 weeks.
6. **For local SMBs, showing beats telling.** The existing Happel Digital motion is a spec/preview site plus a 7-day takedown. Walk-in guidance says to bring a mockup of *their* business, go at a slow hour, and show before pitching. **26 of the 42 leads have no phone listed**, so for most of them the realistic channels are a walk-in, Facebook/Instagram DM, or mail.
7. **Hardware stores:** talk about cash sitting on the shelf, not "AI" or "analytics." Owners already manage obsolete stock by hand (colored-dot markdowns, 25/50/75/90% discount ladders). Deadstock's ask should be a **data pilot**: "send me one export, and I'll send back your dead and slow list."
8. **CRE brokers:** lead with a specific parcel and a sourced signal, not a product pitch. Brokers and investors already mine county GIS/assessor data for long-held, estate, and absentee owners. EstateScout's edge is doing that ranking for Kent County, so the outreach should show one real sample Deal Report.
9. **Sprint 1 readiness:** the **42-lead list is not on the box**. It is in Wade's Google Drive as **Happel_Digital_GR_Leads.xlsx** (42 rows, all "No contact yet"). The Happel Digital demos, tracker, email playbook, and contracts are on **Wade's MacBook Pro**. Four demo URLs are live. See §9.

---

## 1. Modern B2B outbound architecture (what the top operators do)

### 1.1 Operators and agencies reviewed
| Operator | What we took from them | Source |
|---|---|---|
| **Growth Engine X / Eric Nowoslawski** | Campaign ideation from narrow segments, one-variable-at-a-time test planning with the win condition set in advance, lead-list grading before sending, and deliverability audits that start with domain records, inbox health, and bounces. (Nowoslawski founded Growth Engine X and now works on product-led growth at Clay.) | [S20] |
| **Belkins** | Large-sample reply-rate benchmarks by company size, seniority, industry, timing, and month. | [S2] |
| **ColdIQ** | Signal-led and inbound-led outbound. One ColdIQ guide describes generating a finished website per prospect company and attaching a verified email, which is the same "show the work first" idea as the spec-site motion. | [S21] |
| **SalesBread** | Ultra-personalized LinkedIn outreach: 45% connection acceptance, 19.98% reply rate since 2019, 27.4% over the last 12 months, and 48.14% of replies positive (their own agency data). | [S8] |
| **Josh Braun** | "Poke the bear": replace leading questions with a neutral question that makes the prospect rethink their current setup. | [S11] |
| **Clay** | Signals: job changes, new hires, job postings, news/fundraising, topic intent, web intent. Useful for Track C triggers (broker moves firms, new listings) but not required for Sprint 1. | [S19] |
| **Instantly / Smartlead / Woodpecker** | Platform-scale benchmarks for reply rate, sequence length, bounce rate, and sends per mailbox. | [S1][S3][S4] |

### 1.2 Domain and inbox infrastructure rules
| Rule | Detail | Source |
|---|---|---|
| Authentication | All senders to Gmail: SPF **or** DKIM. Senders of 5,000+/day to Gmail: SPF **and** DKIM **and** DMARC (p=none is acceptable), with From-domain alignment. Outlook.com: domains sending 5,000+/day need SPF, DKIM, and DMARC (at least p=none, aligned). Non-compliant mail goes to Junk. **Our standard: set up SPF, DKIM, and DMARC on every sending domain regardless of volume.** | [S5][S6] |
| Spam complaints | Gmail: keep the Postmaster spam rate **below 0.10%** and never reach **0.30%**. | [S5] |
| Bounce rate | Keep it **below 2%**. Smartlead median 1.54%, top 25% ≤0.73%, top 10% ≤0.28%. Above 5% is treated as critical. Verify every list before sending. | [S4][S1] |
| Warmup | New domains: start at **5–10 emails/day** and ramp gradually over **4–6 weeks**. | [S1] |
| Volume per mailbox | Mailboxes sending 1–20/day had a 2.0% median reply rate vs 0.5% at 101–200/day. **Our cap: ≤20 cold emails per mailbox per day.** | [S3] |
| Inboxes per domain | A common agency practice is **≤3 inboxes per secondary domain**, at roughly 15–20 cold emails per inbox per day. This comes from an inbox vendor, so treat it as practitioner guidance, not a measured benchmark. | [S7] |
| Protect the primary domain | Send cold outreach from secondary domains, never from the main business domain. This is standard practice. It follows from Instantly's advice to spread volume across domains so no single domain carries the risk. | [S1] |
| Consistency | Keep daily volume steady. Instantly reports 15–20% higher replies for teams that keep domain health stable and send consistently. Rest domains that get heavy use. | [S1] |
| Tracking | Belkins stopped tracking opens because the tracking pixel was hurting deliverability. **Our default: no open tracking and no link tracking on first touches.** Put at most one link in a first email. | [S2] |
| Catch-all addresses | Higher bounce risk. Verify them or skip them. | [S1] |

**Sprint 1 implication:** the 42-lead list is tiny and mostly has no email. Cold-email infrastructure (secondary domains, warmup) is **not** the bottleneck for Track A. It matters for Tracks B and C once prospect lists exist. Until a secondary domain has been warmed, send low-volume, hand-written 1:1 emails from Wade's approved business mailbox, and only after Wade approves each one.

### 1.3 Signal-based and pain-qualified prospecting
- **Pain-qualified segments first.** Instantly credits micro-segmentation and problem-focused messaging for elite results [S1]. Happel Digital already has a qualification filter: 4.0+ stars, 100+ reviews, no or bad website, identifiable owner, visible bookable revenue, within 50 miles of Grand Rapids (Mac: _business/playbook/this-week-action-plan.md).
- **Trigger events.** Clay lists new hires, job changes, job postings, news/fundraising, and web intent [S19]. Local equivalents we can verify by hand:
  - Track A: a business that recently opened, moved, rebranded, or changed owners; a Google listing with no website; a "closed" label on Yelp for a business that is still operating (Phở 616 pivoted to catering).
  - Track B: season transitions (post-holiday clearance in January, spring load-in), a POS or co-op change, a new owner or next-generation takeover.
  - Track C: new planning/zoning agenda items, ownership transfers into estates or trusts, long holds. These are the signals EstateScout already scores.
- **"Poke the bear."** Ask a neutral question that exposes a gap in how they do things today, instead of a leading "would you like more customers?" [S11]. Examples:
  - SMB: "When someone searches '[service] Grand Rapids' on their phone, where do they end up if you don't have a site?"
  - Hardware: "How do you decide which items have earned their shelf space this year?"
  - CRE: "How are you deciding which owners to call first this quarter?"

### 1.4 Email structure and length
- **Opener length:** 25–50 words is Lavender's optimum [S10]. Under 80 words is what Instantly's elite senders average [S1]. **Our rule: 40–90 words for a first touch, and shorter is better.**
- **Structure:** Context = {Observation} + {Insight/Problem} [S10]. Then one proof point, one low-friction ask, and a plain signature.
- **Subject lines:** Woodpecker found 20–29 characters and 3–4 words perform best [S3]. Happel Digital's house style uses lowercase subjects. Keep subjects plain and specific, with no clickbait.
- **One CTA only** [S1].
- **CTA type:** use an interest CTA on cold first touches ("Worth a look?", "Want me to send it?"). Switch to a specific day/time once they reply with interest [S9]. *Note:* the existing Happel Digital email playbook uses a specific day choice ("Tuesday or Thursday afternoon") in the first email. Gong's data argues for an interest CTA on cold touches, so test both (§8).
- **Follow-ups:** 4–7 touches total, 3–4 days apart. Each follow-up adds a new angle or piece of value, never "just checking in." Step 2 should read like a reply in the same thread [S1]. Restate the context, because prospects don't remember you [S10].

### 1.5 Multi-channel sequencing (adapted to owner-operators)
Owners of small local businesses often ignore cold email but will look at something real in front of them [S12]. Recommended pattern per prospect:

| Day | Channel | Action |
|---|---|---|
| 0 | Best available channel (walk-in > email > DM > phone) | First touch with the proof asset (preview site, audit, sample brief, sample Deal Report) |
| 1 | Walk-in or phone (Track A) | Show the asset. If the owner is out, leave a printout and card and get the owner's name and best time [S12] |
| 3 | Same thread | Follow-up that reads like a reply and adds one new observation |
| 7 | Second channel | DM, call, or second visit |
| 10–14 | Email or in person | Final note / takedown notice, then stop |

LinkedIn fits Tracks B and C better than Track A. SalesBread's personalized LinkedIn outreach reports roughly 20–27% reply rates [S8]. Loom teardowns are a reasonable "show, don't tell" asset. **No verified benchmark for Loom reply lift was found**, so treat video as a test, not a proven lever.

---
## 2. Track A: Local SMB web/digital services (early cash engine)

### 2.1 What works for local SMB closers
- **Show their own business, not a portfolio.** Walk in with a one-page mockup that uses their real name, services, and reviews. Open with one specific problem you found, such as missing hours on Google or a site that is hard to use on a phone, not "do you need a website?" [S12]
- **Timing and gatekeepers.** Visit mid-morning or early afternoon on a weekday, never during a lunch rush. The person at the counter usually isn't the decision-maker, so get the owner's name and when they're in [S12]. Happel Digital's own notes plan walk-ins on Tue/Wed in specific windows per prospect.
- **Follow up within 24 hours** of a walk-in with a one-page proposal that includes the price, what's included, and a deposit. Half up front is described as common [S12].
- **Pick businesses with demand.** Don't sell to struggling businesses. A busy shop wants to look more professional [S12]. This matches Happel Digital's 100+ reviews / 4.0+ stars filter.
- **Anecdotes, not benchmarks:** one Reddit user quoted by Locasly reported delivering 10 printed mockups a week and averaging 1.5–2 sales per 10 [S12]. That is a single person's report. Use it only as a rough sanity check.
- **Counterpoint:** one guide advises showing a clearly labeled example site for a fictional business in the same trade, rather than building a spec site with the prospect's name and photos before they agree [S13]. Our spec demos use the prospect's real business name. Keep demos unlisted, add a takedown date, and take them down on schedule. Don't present a demo as the business's official site.

### 2.2 Foot-in-the-door offers, ranked for Sprint 1
| Offer | When to use | Asset needed | Notes |
|---|---|---|---|
| **Spec/preview site + 7-day takedown** (existing Happel Digital motion) | Prospect has no site or is Facebook-only, and a demo exists | Live Netlify demo | Strongest "show" asset. Only 4 demos are live today (§9). |
| **Printed mockup / screenshot walk-in** | No email or phone on file (26 of 42 leads) | One-page printout + card | Cheapest asset to produce for leads without a demo. |
| **Google Business Profile / mobile / speed mini-audit** | Prospect has a weak site or an incomplete listing | 3-bullet audit with screenshots | Use only verified observations. Never invent scores. |
| **60-second Loom teardown** | Prospect has an email or DM channel | Screen recording | Untested for us. Run as an A/B test. |

### 2.3 Pricing structures (locked Happel Digital tiers)
| Tier | Price | Notes |
|---|---|---|
| Starter | $1,500 one-time | Hard floor $1,500. |
| Growth | $2,000 one-time | |
| Flagship | $2,500 one-time | |
| Hosting & Care Plan | $90/mo | Attached to every build. Never discount $90/mo. |

- Quote only after the prospect replies.
- Older range pricing and the retired middle-tier name are no longer used.
- Do not offer a setup fee below the $1,500 hard floor, and do not discount the $90/mo Care Plan. Don't change prices without Wade.
- Existing contract drafts on the Mac: master-services-agreement.md, statement-of-work-template.md, care-plan-agreement.md. The README says to have a Michigan small-business attorney review them before first use.

### 2.4 Discovery / call-booking script (15 minutes, Wade runs the call)
1. **Frame (30 sec):** "Thanks for taking 15 minutes. I'll ask a few questions about how customers find you, show you the preview, and if it fits I'll tell you the price. Fair?"
2. **Current state:** "How do new customers usually find you today? Calls, walk-ins, Facebook, Google?"
3. **Gap (poke the bear):** "When someone new searches [service] near [neighborhood] on their phone, what do they see for you right now?"
4. **Value:** "What would a few more [bookings/jobs/orders] a month be worth to you?" (Let them say the number. Don't supply one.)
5. **Show:** walk through their preview on a phone-sized screen. Ask: "What would you change?"
6. **Decision:** "Who else weighs in on something like this?" / "Is this something you'd want live this month?"
7. **Next step:** book the proposal review with a specific day and time (Gong: specific CTAs work once the prospect is engaged [S9]), or send the proposal within 24 hours.

### 2.5 Objection handling (SMB)
General written-objection rules: answer in two or three sentences, ask one question, make it easy to say no, and stop immediately on any opt-out [S14].

| Objection | What it usually means | Draft response (for Wade's approval) |
|---|---|---|
| **"I have a guy" / "My nephew built it"** | They already have someone, or they're avoiding a decision | "Makes sense. Is the site doing what you want on phones and on Google right now? If it is, I'll leave you to it. If not, I'm happy to show you the preview I made so you can compare." |
| **"Send me info"** | Often a polite exit, sometimes real interest [S14] | "Sure. The easiest thing to look at is the preview itself: [PREVIEW URL]. What matters more to you, getting found on Google or making it easy to book?" |
| **"No budget" / "Too expensive"** | Not a priority, wrong timing, or sticker shock | "Understood. Would spreading it out help, or is it more about timing? There's a smaller one-page option if that fits better." (Only offer payment structures Wade has approved.) |
| **"I get all my business from Facebook / word of mouth"** | They don't see the gap | "That's great, and it shows people like you. When someone hears about you and looks you up, where do they land? I made a page that puts your reviews, hours, and booking in one spot. Want to see it?" |
| **"Not interested"** | No, or not now | "Thanks for letting me know. I won't follow up. Have a good one." Then stop [S14]. |
| **"Come back later / bad timing"** | Seasonal or busy | "No problem. When's a better time to check back?" Come back exactly when they said [S14]. |
| **"How did you get my info?"** | Suspicion | "Your business is listed publicly on [Google/Yelp/Facebook]. I'm Wade, a local web designer in Grand Rapids." Stop if they ask to be left alone. |

### 2.6 Track A templates (drafts for Wade's approval)

**A1. Cold email / DM: preview drop, interest CTA (test variant)**
> Subject: [business name] preview
>
> Hi [Owner first name, if verified],
>
> I'm Wade, a web designer here in Grand Rapids. [Business] has [review count] reviews at [star rating] stars, but [no website / only a Facebook page].
>
> I built a preview of what your own site could look like: [PREVIEW URL]. It's up until [TAKEDOWN DATE].
>
> Worth a look?
>
> Wade Happel
> Happel Digital · Grand Rapids · [phone]
> [Business postal address] · Not interested? Reply "no thanks" and I won't contact you again.

**A2. Existing house version: specific day ask (control variant, from the Mac email playbook)**
> Subject: [business] is leaving money on the table
>
> Hey [First name], Wade Happel. [Business] is [specific local strength]. [Hard proof]. And no website. Anyone who googles "[search]" lands on Yelp, Birdeye, anywhere but you.
>
> Built a working preview of what [Business] should look like online. Up for 7 days at: [PREVIEW URL]
>
> If you want it live, what's your Tuesday or Thursday afternoon look like for a 15-minute call? After [DATE], the link comes down.
>
> — Wade · Happel Digital · Grand Rapids · [phone]

**A3. Day-3 follow-up (same thread, reads like a reply)**
> Quick follow-up on the preview I made for [Business]: [PREVIEW URL]. One thing I noticed: [verified observation, e.g., "your Google listing doesn't show hours"]. Want me to walk you through it for 10 minutes?

**A4. Day-7 final / takedown**
> Last note from me. I'm taking the [Business] preview down on [DATE]. If you want to keep it, reply and we'll find a time. If not, no problem at all.

**A5. Walk-in opener (spoken, Wade)**
> "Hi, is [Owner] around? I'm Wade, a web designer here in Grand Rapids. I noticed [Business] doesn't have a website, so I made a preview of one. Could I show it to [Owner] for a minute?"
> If the owner is out: "Could I leave this printout and my card? When is [Owner] usually in?"

**A6. Facebook/Instagram DM (short)**
> Hi [Owner/Business], I'm Wade, a local web designer. I made a preview site for [Business] using your public photos and reviews: [PREVIEW URL]. Want me to send a couple of details?

**A7. Mini-audit email (for leads with a weak site or incomplete listing)**
> Subject: [business] on google
>
> Hi [Name], I looked up [Business] on my phone and noticed [verified issue 1] and [verified issue 2]. I put together a short fix list. Want me to send it over?
>
> Wade · Happel Digital · Grand Rapids · [phone] · [postal address] · Reply "no thanks" to opt out.

---

## 3. Track B: Independent hardware stores (Deadstock)

### 3.1 Product facts (from the Halvard handoff and the Mac repo)
- Deadstock reads a store's sales and inventory export and produces a short weekly brief: what is dead, what is slow, and what is about to run out, plus action lists (mark down, transfer, stop reordering, reorder). It is a monthly subscription per store.
- Target: owners of 1–20 independently owned hardware stores. "They read email, not dashboards."
- Status: the core is built and tested on a **simulated** store. It still needs data from a real store. **The first sales goal is one real store's export, not revenue.**

### 3.2 Market context (verified)
- Do it Best's $153M acquisition of True Value created a combined organization of about 5,000 dealers and 8,000 stores. Ace has converted 1,718 dealers since 1998, 918 of them former True Value operators. Hardware Retailing forecast a 5–6% decline in industry store count over five years (Licensing International, Mar 19, 2025) [S15].
- Hardware Connection's 2026 year in review (80 retailer interviews, Dec 22, 2026): owners report margin pressure, and some are adopting improved inventory management systems and AI to cut repetitive work. One owner: "We choose to automate certain parts of our business so we can spend more time building relationships with customers." [S16]
- Dead-stock pain, in owners' own words (HBS Dealer, Apr 6, 2024) [S17]:
  - One owner flags "items not sold in two years or more, and items turning 1x a year or less" for removal, and targets obsolete inventory under 4.5% of total inventory.
  - Markdown ladder: "25% – 50% – 75% – and finally 90% off retail with 30 days separating each discount tier."
  - Another store uses colored dots on bin labels to test whether a discount gets an item moving.
  - Some slow items are kept on purpose ("emergency-solvers", high-end category anchors). **Deadstock messaging must respect that not every slow SKU is dead.**

### 3.3 POS context
Independent hardware stores commonly run Paladin, Epicor Eagle, or RockSolid, and co-op affiliation shapes the POS choice [S18]. Deadstock works from **export files** and doesn't connect to store systems (PLAN.md), so the pitch is "send an export," not "integrate your POS." Ask which POS they use so we know what export to expect.

### 3.4 Buying cycle and seasonality (hypotheses to validate, not measured facts)
- January is post-holiday clearance and year-end inventory review season, a natural moment for a "what's dead on your shelves" conversation. Validate this with the first conversations.
- Spring load-in is when reorder decisions matter most.
- Owners are often on the floor. Phone calls and in-person visits during slower hours are likely to beat cold email. Validate.

### 3.5 Channels
1. **Phone to the store, ask for the owner.** Live calls only. No autodialers, prerecorded, or AI-voice messages (TCPA consent rules [S24]).
2. **In-person visit** with a printed sample brief (from the simulated store, clearly labeled as a sample).
3. **Email** to a published store address, low volume and personalized.
4. **LinkedIn** for multi-store owners.

### 3.6 Messaging angles that don't sound like generic SaaS
- "Cash sitting on the shelf" instead of "inventory optimization platform."
- "A one-page weekly list: mark down, stop reordering, reorder." They read email, not dashboards.
- "You approve every action." Keep the owner in control.
- Respect judgment calls: "It flags candidates. You decide what stays because it saves someone's Saturday."

### 3.7 Track B templates (drafts for Wade's approval)

**B1. Cold email: data-pilot ask**
> Subject: dead stock at [store]
>
> Hi [Owner first name],
>
> I'm Wade, a Grand Rapids student building a tool for independent hardware stores. It reads a sales and inventory export and sends back a one-page weekly list: what's dead, what's slow, and what's about to run out.
>
> I'm looking for one or two West Michigan stores to test it on real data. If you send one export, I'll send back your dead and slow list within [X] days, free, and you tell me if it's useful.
>
> Would that be worth a try?
>
> Wade Happel · [phone] · [postal address]
> Reply "no thanks" and I won't contact you again.

**B2. Phone opener**
> "Hi, is the owner around? ... Hi [Name], I'm Wade from Grand Rapids. Quick question: how do you decide which items haven't earned their shelf space this year? ... I'm building a weekly one-page list from your sales and inventory export that flags dead and slow items. Could I run it on one of your exports and show you what it finds? No cost, and you decide if it's useful."

**B3. Follow-up (day 4)**
> Hi [Name], following up on the dead-stock list offer. For context, it separates items that haven't sold in [X] from slow movers you may keep on purpose, like emergency items. Want me to run it on one export?

**B4. In-person leave-behind line**
> "Sample brief (from a simulated store). Your version would come from your own export."

**B5. Objection responses**
| Objection | Draft response |
|---|---|
| "My POS already has reports." | "Good, then the export should be easy. The difference is it turns those reports into a short weekly action list. Want to compare it against what you pull now?" |
| "I know my inventory." | "Most owners I read about do, and they still review slow movers by hand. Would a second set of eyes on one export be useful, or not really?" |
| "I don't want to share data." | "Understood. You choose exactly which file to send, and it's only used to make your brief." (Confirm the actual data terms with Wade before saying this.) |

---

## 4. Track C: Commercial real estate brokers (EstateScout)

### 4.1 Product facts (from the Halvard handoff and Mac REAL_DATA.md)
- EstateScout ranks **17,799** commercial and industrial parcels in Kent County, MI by public evidence that an owner may sell. It gives a daily list, a 2D/3D map, a one-page Deal Report, and a cash-flow/offer calculator. **159 parcels** are marked worth pursuing.
- Signals include long hold (taxable value vs SEV), out-of-state owner, absentee owner, estate owner, trust, multiple parcels under one owner, vacant land, city development sites, and planning/zoning items. Every signal shows its source.
- Limits: real sale prices are on file for about 2% of parcels, and value estimates are typically about 21% off. Kent County commercial sales were requested Dec 22. **Outreach must not promise accurate valuations or off-market comps we don't have.** Say "ranked by public ownership signals" instead.

### 4.2 What gets a broker's attention (verified context)
- Brokers preview the best deals to a short list of 50–100 buyers before going public. Commission-driven brokers are motivated to find sellers and deals others don't have (Cauble Group, Dec 2020) [S22].
- County GIS/assessor data is how practitioners build owner lists. One search narrowed a county to 187 matching owners, then filtered for long holds (10+ years) [S22]. Tax records carry an owner mailing address even when ownership sits behind an LLC [S22].
- EstateScout-style signals map directly onto those filters: long hold, estate, absentee, out-of-state.
- Prospecting scripts that work prove, in the first ten seconds, that the caller knows the specific property. Ask an easy question, and expect most deals to come from the third or fourth touch (Plotzy, Sep 5, 2026) [S23].
- Buildout's broker survey: the average broker scored 64/100 on tech maturity, and only 15% reached "Leader." Brokers use tech less for finding new prospects than for managing existing contacts [S25]. Implication: position EstateScout as a prioritized call list, not another database.
- Brokers spend heavy time cold calling owners. One CRE principal said he spent about 90% of his time cold calling early on (Propmodo) [S26].

### 4.3 Channels
1. **Email** with one real sample Deal Report (redacted if needed), personalized to the broker's submarket or property type.
2. **Phone**, live, referencing a specific parcel or signal.
3. **LinkedIn** connection with a short note.
4. **In person** at local brokerage offices (Grand Rapids), with Wade's approval.

### 4.4 Track C templates (drafts for Wade's approval)

**C1. Cold email: sample Deal Report**
> Subject: kent county owner signals
>
> Hi [Broker first name],
>
> I'm Wade, a Grand Rapids student. I built a tool that ranks Kent County's 17,799 commercial and industrial parcels by public signs an owner may sell: long holds, estate or trust ownership, out-of-state owners, and planning agenda items. Each signal links to its source.
>
> Here's a sample one-page Deal Report for [PARCEL/AREA]: [LINK or attachment].
>
> Would a ranked list like this be useful for deciding which owners to call first?
>
> Wade Happel · [phone] · [postal address]
> Reply "no thanks" and I won't contact you again.

**C2. Phone opener**
> "Hi [Name], Wade Happel from Grand Rapids. I'll be brief. I've ranked Kent County commercial parcels by public ownership signals, like long holds and estate ownership, and I have a sample report for [submarket]. How are you deciding which owners to call first right now? ... Would it be worth 10 minutes to see the list?"

**C3. Follow-up (day 4, new angle)**
> Hi [Name], one more data point: [N] parcels in [submarket] are flagged for [signal, e.g., estate ownership] in the current ranking. Want the short list for your submarket?

**C4. LinkedIn note**
> Hi [Name], I built a ranked list of Kent County commercial parcels by public seller signals. Happy to share a sample Deal Report for [submarket] if useful.

**C5. Objection responses**
| Objection | Draft response |
|---|---|
| "I already have CoStar / a data service." | "Makes sense. This doesn't replace it. It ranks owners by public signals so you know who to call first. Want to see how it ranks your submarket?" |
| "How accurate are the values?" | Be honest: "Value estimates are still being calibrated against county sales. The ranking signals are the main output today." (Use current accuracy figures from Builder/REAL_DATA.md only.) |
| "Send me info." | "Sure. Here's one sample Deal Report: [link]. Is [submarket] the area you focus on?" |

---
## 5. Verified cold-outreach benchmarks (2025–2026)

| Metric | Figure | Definition / sample | Source (date) |
|---|---|---|---|
| Average reply rate | **3.43%** | All replies, follow-ups included ÷ all emails sent. Billions of interactions, Jan 1–Dec 18, 2025 | Instantly 2026 report (updated Jan 12, 2026) [S1] |
| Top quartile / top 10% reply rate | **5.5%+ / 10.7%+** | Same definition | [S1] |
| Median campaign reply rate | **1.5%** | Middle campaign, 56,614 campaigns | Woodpecker, via RevenueFlow (updated Sep 21, 2026) [S3] |
| Reply rate, strict net-new | **0.45%** average; Feb peak 0.54%; **Dec low 0.35%** | Unique replies ÷ emails sent, 7,530,489 emails in 2025 | Belkins 2026 study (updated Jun 26, 2026) [S2] |
| Appointments from email | 1,200+ appointments from 7.5M emails | ≈1 appointment per 6,300 emails sent (my arithmetic) | [S2] |
| Small companies (0–10 employees) | **0.72%** vs 0.22% for 10,000+ | Belkins definition | [S2] |
| Founders/owners | **0.57%** vs C-level 0.42%, VPs 0.32% | Belkins definition | [S2] |
| Industry | Food & Beverage **3.47%**; Construction, Financial Services, Healthcare, Legal 0.56–0.60% | Belkins definition | [S2] |
| Campaign size | 0–50 prospects **2.7%** vs 1,001–5,000 **1.2%** (median) | Independent companies | [S3] |
| Sends per mailbox per day | 1–20/day **2.0%** vs 101–200/day **0.5%** | Median per mailbox | [S3] |
| Sequence contribution | **58%** of replies on step 1; **42%** from follow-ups; sweet spot **4–7** touches, **3–4 days** apart | Instantly | [S1] |
| Step-2 framing | Follow-ups that feel like replies outperform formal follow-ups by ~30% | Instantly | [S1] |
| Email length | **25–50 words** optimal for openers; elite senders **<80 words** | Lavender (Jan 8, 2023); Instantly (2026) | [S10][S1] |
| Subject lines | Best at **20–29 characters**, **3–4 words** | Woodpecker | [S3] |
| CTA | Interest CTA best for **cold** email; specific day/time CTA best once **in the deal** | Gong Labs, 304,174 emails (published May 27, 2020, modified Mar 6, 2026) | [S9] |
| Send timing | Wednesday highest (Instantly). Wednesday/Thursday 8 AM–noon (Belkins) | | [S1][S2] |
| Bounce rate | Median **1.54%**; keep **<2%**; >5% critical | 850M+ emails | Smartlead [S4] |
| Spam complaints | **<0.10%** target, never **≥0.30%** | Gmail Postmaster | [S5] |
| LinkedIn (personalized) | 45% acceptance; **19.98%** reply since 2019; **27.4%** last 12 months; 48.14% of replies positive | SalesBread agency data | [S8] |

**Gaps, stated plainly:**
- **Positive reply rate** and **meeting-booked rate** split by SMB vs mid-market: no primary benchmark with a clear definition was found. Belkins' company-size cut (above) is the closest proxy. Don't quote a positive-reply benchmark until one is sourced.
- **Meeting rate:** Belkins' 1,200 appointments / 7.5M emails is agency-wide, not SMB-specific.
- **Timing note:** Belkins' December low (0.35%) and the holidays mean replies in the week of Dec 24 may run below normal. Walk-ins and calls may matter more, but many businesses also close around the holidays.

---

## 6. Deliverability & compliance pre-flight checklist

Run this before any batch of outbound email. Wade approves every send regardless.

**Infrastructure**
- [ ] Sending domain has **SPF**, **DKIM**, and **DMARC** published. The From domain aligns with SPF or DKIM. [S5][S6]
- [ ] Cold outreach does not go from the primary business domain once volume grows. Secondary domains are warmed from 5–10/day over 4–6 weeks. [S1]
- [ ] ≤3 inboxes per secondary domain (practitioner guidance). [S7]
- [ ] ≤20 cold emails per mailbox per day, with steady daily volume. [S3][S1]
- [ ] Open and link tracking off for first touches. At most one link. [S2]

**List quality**
- [ ] Every address verified. Catch-alls flagged or skipped. [S1]
- [ ] Duplicates removed. The 42-lead sheet has one duplicate pair: Ball Park Barber Shop and Gas Light Village Barber Shop share a phone and address.
- [ ] Bounce rate monitored. **Pause at >2%** and clean the list. [S4]
- [ ] Spam complaints watched. Stay **<0.10%**. [S5]

**CAN-SPAM (US commercial email, B2B included)** [S27][S14]
- [ ] Accurate From name and header. No deceptive subject lines.
- [ ] A valid physical postal address in the email.
- [ ] A clear way to opt out (a reply-based "no thanks" is acceptable if honored).
- [ ] Opt-outs honored within **10 business days**. We honor them immediately, across all channels.
- [ ] Wade is responsible for anything sent on his behalf.

**Phone / SMS**
- [ ] Live manual calls only. No autodialed, prerecorded, or AI-voice calls or texts without the required consent. [S24]
- [ ] Honor "don't call" requests immediately and log them.

**Content honesty**
- [ ] Every claim about the prospect (reviews, rating, "no website") re-verified on the day of sending.
- [ ] Demo links open correctly (checked Dec 24, 2026: see §9).
- [ ] No invented results, testimonials, or client counts. There are no paying clients yet (Halvard handoff).

**Approval**
- [ ] Draft placed for Wade's approval with recipient, channel, and exact text.
- [ ] Send logged in the tracker (date, channel, variant).

---

## 7. Weekly KPI scorecard

Track by track, reviewed Sunday evening (per the workflow cadence). Definitions are fixed so weeks compare cleanly.

| KPI | Definition | Track A target (first 2 weeks) | Track B / C target |
|---|---|---|---|
| Prospects touched | Unique prospects contacted on any channel | 15–20 of the 42 | 10–20 each once lists exist |
| Contact data completeness | % of touched prospects with a verified channel | 100% of touched | 100% |
| Reply rate | Unique human replies ÷ prospects touched | Track by channel. Email: compare with Woodpecker's small-campaign median of 2.7% [S3] | Same |
| Positive reply rate | Positive replies ÷ prospects touched | Record baseline | Record baseline |
| Conversations / owner contacts (walk-in, phone) | Owner reached ÷ attempts | Record baseline | Record baseline |
| Calls booked | Discovery calls scheduled | ≥1 in first 2 weeks (stretch goal from Happel Digital's own plan) | ≥2 pilot/demo conversations |
| Show rate | Calls held ÷ calls booked | Record | Record |
| Proposals sent / pilots started | Count | ≥1 | ≥1 real-data pilot (Deadstock) |
| Closes / cash collected | Count and $ | First sale | n/a for pilots |
| Bounce rate | Bounces ÷ emails sent | <2% [S4] | <2% |
| Opt-outs / complaints | Count | Log all. Any spam complaint triggers a review | Same |

---

## 8. Kill / pivot thresholds (zero attachment)

These are **operating rules we set**, not published benchmarks. Review them at each Sunday review.

| Situation | Threshold | Action |
|---|---|---|
| A template/variant gets no positive replies | **40 prospects touched** on the same variant with 0 positive replies | Kill the variant. Rewrite the angle or change the channel. |
| Email underperforms walk-ins/DMs for Track A | After 20 email touches vs 20 walk-in/DM touches, one channel has ≥2x the positive-reply rate | Shift effort to the winning channel. |
| Interest CTA vs specific-day CTA | After ~20 sends per variant | Keep the one with more positive replies. If tied, keep the interest CTA (Gong [S9]). |
| Preview-site offer vs mini-audit offer | After ~15 prospects each | Keep the offer with more calls booked. |
| Deliverability | Bounce rate >2%, or any spam complaint spike | Pause sending, clean the list, check authentication. [S4][S5] |
| Follow-ups | No reply after the final touch (day 10–14) | Stop. Move to a 60–90 day nurture only if the prospect didn't opt out. |
| Track B pilot | 20 owner conversations with 0 exports offered | Change the offer (e.g., in-store walkthrough, co-op angle) or the segment. |
| Track C | 20 broker touches with 0 sample-report requests | Change the hook (submarket short list, specific parcel) or the broker segment. |
| Pricing | 3+ "too expensive" losses in a row | Bring Wade a pricing test proposal (e.g., lower setup + monthly). Don't change prices unilaterally. |

---

## 9. Sprint 1 Readiness & Local Assets

Read-only inspection on Dec 24, 2026. Nothing was modified, and no messages were sent.

### 9.1 The box (/workspace)
| Path | What it is | Relevance |
|---|---|---|
| /workspace/operations/WORKFLOW.md | Team charter | Sales & Outreach owns the 42 local leads, Deadstock, and EstateScout prospecting |
| /workspace/halvard-handoff.txt | Halvard Holdings team handoff (Dec 24, 2026) | Says Happel Digital has five demo sites and a list of 42 leads, none contacted. Gives the Mac folder paths. |
| /workspace/blue-harbor-investment-memo.md | Fictional PE practice case | Not relevant to sales |
| /workspace/calendar-cleanup/ | Calendar backup | Not relevant |

**No lead lists, Deadstock files, or EstateScout files are on the box.**

### 9.2 Google Drive (Wade's business Drive)
| File | Location | Contents | Readiness |
|---|---|---|---|
| **Happel_Digital_GR_Leads.xlsx** (Drive ID 1WeaE8rfbpWD5Z0eYqeSPENHCyvaqJPuS, last modified Apr 7, 2026) | https://docs.google.com/spreadsheets/d/1WeaE8rfbpWD5Z0eYqeSPENHCyvaqJPuS | **42 leads**, sheet "GR Leads - No Website". Columns: Business Name, Phone Number, Street Address, Category, Description, Emailed, Visited in Person, Closed, Status, Interaction Notes, Goals. A copy was downloaded read-only to /workspace/sales-research/ for counting. | **All 42: Emailed = No, Visited = No, Closed = No, Status = Target, Notes = "No contact yet."** |

Breakdown of the 42:
- **By category:** Barbershop 10 · Nail Salon 10 · Landscaping 10 · Restaurant 7 · Restaurant/Bar 1 · Auto Repair 4.
- **Phone:** only **15** have a usable phone number. **26** say "Not listed." **1** is masked ("(616) 530-xxxx", Southwest Auto Service).
- **Email:** the sheet has **no email column**.
- **Addresses:** 15 rows have only "Grand Rapids, MI" with no street address.
- **Possible duplicate:** Ball Park Barber Shop and Gas Light Village Barber Shop share the phone (616) 454-5905 and the address 1212 Fulton St W. Verify whether they are the same business.
- **Touch Nails & Spa** appears in this list and in the Mac tracker, where email 1 was sent on 2026-05-19 with no reply logged. The Drive sheet still says "No contact yet," so **the two records disagree**. Check Gmail sent mail before contacting Touch again.

**Implication:** most of the 42 need a walk-in, a DM, or a found phone/email before outreach. Enrichment (finding owner names, public emails, social handles) is the first Sprint 1 task.

### 9.3 Wade's MacBook Pro (connected; read-only)
| Path | Contents | Readiness |
|---|---|---|
| ~/Documents/Claude/Projects/Claude Design/ | Happel Digital workspace: CLAUDE.md (pricing, phases), _business/ (contracts, email playbook with 11 lifecycle templates, intake, feedback), _queue/build-queue.md, project folders | Ready as reference |
| …/_business/playbook/sales-funnel-tracker.csv | 7 prospects: Touch Nails & Spa (follow_up_1, email 1 sent 5/19, no reply), Taqueria San Jose (demo_built), SwaniganCan Handyman (prospect, demo pending), Sandy's Donuts, Unique Cutz, Mighty's Landscape, Phở 616 Catering (prospects) | Partially overlaps the 42. Merge into one tracker. |
| …/_business/playbook/this-week-action-plan.md | Qualification filter and sourcing channels (last refreshed 2026-05-22) | Useful |
| …/_prospects/*/intake-research.md | Research for 6 prospects (mightys-landscape, pho-616-catering, rayos-taqueria, sandys-donuts, taqueria-san-jose, unique-cutz) | Useful for personalization |
| …/*/outreach.md | Draft outreach for 6 prospects (touch-nails-spa, taqueria-san-jose, sandys-donuts, unique-cutz, mightys-landscape, pho-616-catering) | Drafts. Re-verify facts before reuse. |
| ~/Developer/deadstock/ | Deadstock repo. PROGRESS.md: M0–M4 merged, M5 built on a branch and not merged. Simulated store only. | Demo-able on sample data. Needs a real store export. |
| ~/Documents/EstateScout/ | EstateScout app and data. REAL_DATA.md describes live public parcel data. data/leads_kent.csv has 8 lead rows, all marked [SAMPLE]. | Demo-able. Valuation accuracy caveat (§4.1). |
| No Deadstock or EstateScout prospect lists (hardware stores or brokers) were found. | | Build lists in Sprint 1/2 |

### 9.4 Demo site status (HTTP check, Dec 24, 2026)
| URL | Status |
|---|---|
| https://touch-nails-spa-demo.netlify.app | **200 live** |
| https://taqueria-san-jose-demo.netlify.app | **200 live** |
| https://sandys-donuts-demo.netlify.app | **200 live** |
| https://rayos-taqueria-demo.netlify.app | **200 live**, but titled "Rayo's Taqueria — Birria Tacos in **Dallas, TX**". Confirm with Wade whether this is a GR prospect before using it. |
| https://unique-cutz-demo.netlify.app | 404 |
| https://mightys-landscape-demo.netlify.app | 404 |
| https://pho-616-catering-demo.netlify.app | 404 |
| https://swanigancan.netlify.app | 404 |

The handoff says "five demo sites." Four demo URLs respond today, and one of them shows a Dallas location. Builder should confirm which demos are meant to be live.

### 9.5 Recommended Sprint 1 sequence (all outbound drafted for Wade's approval)
1. **Unify the tracker:** merge the 42-lead Drive sheet with the Mac sales-funnel-tracker.csv. Resolve the Touch Nails status by checking Gmail.
2. **Enrich the 42:** for each lead, verify it is still open, has no website, and note owner name, public email, Facebook/Instagram, phone, and street address. Flag duplicates and closed businesses.
3. **Segment:** (a) demo live → preview-drop sequence; (b) no demo but reachable → mini-audit or printed mockup; (c) no contact channel → walk-in list grouped by neighborhood and category.
4. **Draft the first batch** (5–10 prospects) using A1/A2 variants for an A/B test, and put it in front of Wade for approval.
5. **Tracks B and C:** build a starter list of West Michigan independent hardware stores and Grand Rapids CRE brokers from public sources. Prepare one labeled sample Deadstock brief and one sample EstateScout Deal Report with Builder.

---

## 10. Sources

| ID | Source | URL | Date |
|---|---|---|---|
| S1 | Instantly, Cold Email Benchmark Report 2026 | https://instantly.ai/cold-email-benchmark-report-2026 | Updated Jan 12, 2026 |
| S2 | Belkins, What are B2B cold email response rates? (2026 study) | https://belkins.io/blog/cold-email-response-rates | Updated Jun 26, 2026 |
| S3 | RevenueFlow, B2B Cold Email Benchmarks 2026 (cites Instantly and Woodpecker platform data) | https://www.revenueflow.com/blog/b2b-cold-email-benchmarks-2026 | Jan 4, 2026, updated Sep 21, 2026 |
| S4 | Smartlead, cold email bounce rate benchmarks | https://www.smartlead.ai/benchmarks/cold-email-bounce-rate | Accessed Dec 24, 2026 |
| S5 | Google, Email sender guidelines (Gmail Help) | https://support.google.com/a/answer/81126?hl=en | Accessed Dec 24, 2026 |
| S6 | Microsoft, Outlook's new requirements for high-volume senders | https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%e2%80%99s-new-requirements-for-high%e2%80%90volume-senders/4399730 | Apr 2, 2025 |
| S7 | Puzzle Inbox, How many inboxes per domain for cold email? (vendor guidance) | https://puzzleinbox.com/compare/how-many-inboxes-per-domain-cold-email | 2026 |
| S8 | SalesBread, 2026 LinkedIn Outreach Stats | https://salesbread.com/linkedin-outreach-stats/ | Sep 11, 2026 |
| S9 | Gong Labs, Cold email CTA that books more meetings | https://www.gong.io/blog/this-surprising-cold-email-cta-will-help-you-book-a-lot-more-meetings | Published May 27, 2020, modified Mar 6, 2026 |
| S10 | Lavender, The shorter, the better for your cold email | https://lavender.ai/blog/best-length-cold-email | Jan 8, 2023 |
| S11 | Josh Braun, How to poke the bear | https://joshbraun.com/how-to-poke-the-bear/ | Aug 12, 2021 |
| S12 | Locasly, Sell websites door to door to local businesses | https://locasly.com/how-to/how-to-sell-websites-door-to-door-local-businesses | Oct 31, 2026 |
| S13 | We.Inc, How to sell websites to local businesses: a playbook | https://we.inc/blog/how-to-sell-websites-to-local-businesses | 2026 |
| S14 | JoinValley, Sales objection handling: replies to cold email and LinkedIn (summarizes FTC CAN-SPAM opt-out timing) | https://www.joinvalley.co/blog/objection-handling | Dec 17, 2026 |
| S15 | Licensing International, Hardware's new retail landscape | https://licensinginternational.org/news/hardwares-new-retail-landscape/ | Mar 19, 2025 |
| S16 | The Hardware Connection, Taking stock: 2026 year in review | https://thehardwareconnection.com/taking-stock-2026-year-in-review/ | Dec 22, 2026 |
| S17 | HBS Dealer, Inside the mind of the merchant | https://hbsdealer.com/inside-mind-merchant | Apr 6, 2024 |
| S18 | Rundoo, Hardware store POS systems: 5 best compared (vendor guide) | https://rundoo.ai/insights/best-pos-for-hardware-stores/ | Jun 22, 2026, updated Dec 12, 2026 |
| S19 | Clay Docs, Signals in Clay | https://university.clay.com/docs/signals | Accessed Dec 24, 2026 |
| S20 | Genesys, Eric Nowoslawski's cold outbound skills | https://genesysgrowth.com/free-tools/skills/experts/eric-nowoslawski | Updated Dec 23, 2026 |
| S21 | ColdIQ, playbooks and guides | https://coldiq.com/guides | Accessed Dec 24, 2026 |
| S22 | The Cauble Group, Off-market commercial real estate: what, why, and how | https://www.tylercauble.com/blog/off-market-commercial-real-estate | Dec 29, 2020 |
| S23 | Plotzy, Commercial real estate prospecting scripts | https://www.plotzy.ai/blog/commercial-real-estate-prospecting-scripts | Sep 5, 2026 |
| S24 | FCC, Robocalls rules for callers | https://www.fcc.gov/robocalls-rules-callers | Accessed Dec 24, 2026 |
| S25 | Buildout, Survey scores brokers' appetite for CRE tech | https://www.buildout.com/blog-posts/survey-scores-brokers-appetite-for-cre-tech | Accessed Dec 24, 2026 |
| S26 | Propmodo, "I spent 90% of my time cold calling" | https://propmodo.com/i-spent-90-of-my-time-cold-calling-how-ai-changed-that | Accessed Dec 24, 2026 |
| S27 | FTC, CAN-SPAM Act: A Compliance Guide for Business | https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business | Page body did not render in fetch. Requirements cross-checked via [S14]. |

**Internal sources (read-only):** /workspace/operations/WORKFLOW.md; /workspace/halvard-handoff.txt; Google Drive Happel_Digital_GR_Leads.xlsx; Mac ~/Documents/Claude/Projects/Claude Design (CLAUDE.md, _business/, _prospects/, _business/playbook/sales-funnel-tracker.csv); Mac ~/Developer/deadstock (PLAN.md, PROGRESS.md); Mac ~/Documents/EstateScout/REAL_DATA.md.

---

## 11. Locked Monday Dec 28 Execution Cadence & Copy Standard (Updated Dec 25, 2026)

### 11.1 Monday Dec 28 Override: Same-Day Close Cadence
All times ET. Respect each prospect's local business hours. Dallas market inclusion is approved alongside Grand Rapids; individual sends still require Wade.

- **09:30 AM ET (Batch 1 FB DMs):** Wade sends up to 4 eligible active-Page Facebook DMs, spaced 3 to 5 minutes apart.
- **Midday (Gmail Follow-Up & Non-FB Track):** Wade sends eligible Gmail touches from `wadehapp10@gmail.com` to verified addresses for morning nonresponders and dormant-Page QA-PASS leads. Check Sent and all inbound channels immediately before each contact.
- **01:30 PM ET (Batch 2 FB DMs):** Wade sends up to 4 additional eligible active-Page Facebook DMs (8 cold Page DMs/day hard cap), maintaining at least 90 minutes between batches.
- **02:00 PM ET Onward (Direct Phone Calls):** Wade personally calls eligible morning nonresponders with verified numbers. Use SMS only where permitted and appropriate.
- **Remaining QA-PASS Candidates:** Route through verified Gmail/phone channels where eligible or defer to Tuesday Dec 29. No Facebook cap override. No automatic substitution of QA-blocked sites.
- **Exclusions & Stop Rules:** Preserve all lead-specific exclusions, including no cold email to `gr-touch-nails-spa`. Stop scheduled outreach immediately on any human reply, opt-out, or explicit refusal. Any Facebook friction triggers the existing 24-hour stop. Log every completed touch immediately to `/workspace/operations/pipeline/leads.csv` with `stage=outreach_sent` and UTC `last_contacted_at`.

### 11.2 Monday Version B: Canonical Outreach Copy
Approved by Wade across all local SMB web outreach (replacing "quick demo", "next week", and unverified familiarity):

```text
Hi [Business] team, I'm Wade. I build websites for local businesses in [Grand Rapids / Dallas].

I noticed [one verified, specific observation], so I put together a free sample website for [Business] with [features actually visible on this sample]:

[ONE VERIFIED PUBLIC URL]

Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today.

Wade
```

Copy Rules:
- Never say "quick demo" or ask for "next week" by default.
- "Free" describes the sample, not production setup or hosting.
- Never invent a personal visit, booking attempt, or preference.
- A failed connection test does not prove a site is offline; recheck independently or omit the dead-site claim ("I had trouble opening the website listed on your page").
- Never promise a menu, pricing, booking, or photos that the Stage 1 sample does not actually contain.
- Quote prices only following a human reply or live pickup. Offer specific available call times after a positive reply.
- Zero em dashes or en dashes anywhere in outbound copy.

### 11.3 Pre-Send QA & Slack Reporting Gates
- **Visual QA Gate:** Source of QA truth is `/workspace/operations/qa-screenshots/demo_qa_audit_report.md`. Never clear a custom sample site on HTTP 200 HTML checks alone; Marketing Bot must pass real desktop + mobile screenshot QA and confirm signed-out Public access before lifting the outreach hold.
- **Slack Gate (`WORKFLOW.md` Section 6):** Post one concise `**[Sales & Outreach]**: ` milestone update to `#sales-pipeline` (`C0D00RDE77G`) after every completed batch, pipeline update, or blocker. External outreach remains strict human-in-the-loop (zero sends without Wade's approval).
