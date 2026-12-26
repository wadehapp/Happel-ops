# Monday, Dec 28, 2026 Launch Queue: Happel Digital

**Refreshed:** Friday, Dec 25, 2026 (ET)
**Owner:** Sales & Outreach
**Status:** Plan only. **Zero sends.** Wade approves and personally sends every external message.
**Source of QA Truth:** `/workspace/operations/qa-screenshots/demo_qa_audit_report.md` (`14/17 PASS` | `3 BLOCKED`)
**Pipeline Source:** `/workspace/operations/pipeline/leads.csv`

### Monday Canonical Outreach Inventory

- **QA PASS (14/17, eligible for Monday Dec 28 routing):**
  - Active-Page FB DM Batch 1 (9:30 AM ET, 4 leads): `gr-taqueria-san-jose`, `gr-touch-nails-spa`, `gr-broadway-bar-grill`, `gr-uniquecutz-barbershop`
  - Active-Page FB DM Batch 2 (1:30 PM ET, 4 leads): `gr-taquero-mucho`, `gr-jennys-nails-spa`, `dfw-taqueria-el-aguila-real`, `gr-serenity-nails-spa`
  - Non-FB Gmail + Phone Track (Midday & 2:00 PM ET, 6 leads): `dfw-dream-cut-barber-shop`, `gr-fabulous-nails`, `gr-lush-nail-bar`, `dfw-los-portales-taqueria`, `gr-jv-nails-spa`, `gr-dvine-nails-downtown`
- **QA BLOCKED (3/17, zero sample-site sends until Published + Marketing Bot Visual QA PASS):**
  - `gr-sandys-donuts` (legacy Netlify host)
  - `dfw-rayos-taqueria` (legacy Netlify host)
  - `dfw-forest-nails-spa` (private Grok Bot login wall, needs Wade Public toggle)

Dallas market inclusion is approved alongside Grand Rapids. Individual sends still require Wade.

**DNS Proxy Verification Note:** Box `curl` checks on `cutzunique.com`, `serenitynailsnorthland.com`, and `forestnailsspa.com` resolved to `198.18.0.0/15` proxy space and returned status `000`. A failed box connection test does not prove a domain is offline; outreach copy uses safe, verified wording ("I had trouble opening the website listed on your page") rather than asserting the site is dead.

---

## 1. Monday Dec 28 Override: Same-Day Close Cadence & Guardrails

All times ET. Respect each prospect's local business hours.

- **09:30 AM ET (Batch 1 FB DMs):** Wade sends up to 4 eligible active-Page Facebook DMs, spaced 3 to 5 minutes apart.
- **Midday (Gmail Touch 2 & Non-FB Track):** Wade sends eligible Gmail touches from `wadehapp10@gmail.com` to verified addresses for morning nonresponders and dormant-Page QA-PASS leads. Check Sent and all inbound channels immediately before each contact. Preserve all lead-specific exclusions, including **no cold email to `gr-touch-nails-spa`**.
- **01:30 PM ET (Batch 2 FB DMs):** Wade sends up to 4 additional eligible active-Page Facebook DMs (8 cold Page DMs/day hard cap), maintaining at least 90 minutes between batches.
- **02:00 PM ET Onward (Direct Phone Calls):** Wade personally calls eligible morning nonresponders and phone-first QA-PASS leads with verified numbers. Use SMS only where permitted and appropriate.
- **Stop Rules:** Stop scheduled outreach immediately on any human reply, opt-out, or explicit refusal. Any Facebook friction triggers an immediate 24-hour stop. Log every completed touch immediately to `leads.csv` (`stage=outreach_sent`, UTC `last_contacted_at`).
- **Pricing Guardrail:** Starter **$1,500** one-time (hard floor **$1,500**), Growth **$2,000** one-time, Flagship **$2,500** one-time, strictly 50/50 setup billing, paired with the separate **$90/mo** Hosting & Care Plan starting on launch day only. Never discount **$90/mo**. Quote only after a human reply or live phone pickup.
- **Monday Version B Copy Rules:** Never say "quick demo" or ask for "next week" by default. Never invent a personal visit, booking attempt, or preference. Never promise a menu, prices, or booking features that the Stage 1 sample does not contain. Zero em dashes or en dashes.
- **Pre-Send Public Gate:** Confirm signed-out Public access on all 14 `.apps.grok.bot` URLs before Wade clicks Send.

- **Monday FB DM A/B Test (Wade Approved Dec 25, 2026: 4 vs. 4 Split):**
  - **Arm A (`ab_arm: inline_link`, 4 leads):** Version B plain-English copy with live `*.apps.grok.bot` link inline in Touch 1.
  - **Arm B (`ab_arm: screenshot_first`, 4 leads):** Attach a crisp `390px` mobile hero screenshot (`/workspace/operations/qa-screenshots/<lead_id>/mobile-hero-390.png`, refreshed after Builder's real-photo rebuilds) with **zero cold URL in Message 1**, inviting a quick reply to send the live link (`Touch 1b` sends the live link immediately on any reply).
  - **Time-of-Day Balance:** 2 Arm A + 2 Arm B in Batch 1 (`9:30 AM ET`) and 2 Arm A + 2 Arm B in Batch 2 (`1:30 PM ET`). Track `ab_arm` on every reply in `leads.csv`.

---

## 2. Day 1: Monday, Dec 28, 2026 (8 Active-Page FB DMs: 4 at 9:30 AM + 4 at 1:30 PM ET)

### Batch 1: 9:30 AM to 9:45 AM ET (4 Active-Page Grand Rapids P1 Leads)

### 9:30 AM: `gr-taqueria-san-jose` (Taqueria San Jose, Grand Rapids, MI)
- **A/B Arm:** `ab_arm: inline_link` (Arm A, Batch 1)
- **Messenger:** https://m.me/61553746714197 (active reopened Page, 1K followers)
- **Phone:** (616) 284-2297 | **Email:** none
- **Sample Site (QA PASS):** https://taqueria-san-jose.apps.grok.bot
- **Verified Gap:** No website listed on Google or Facebook.

```
Hi Taqueria San Jose team, I'm Wade. I build websites for local businesses here in Grand Rapids.

I saw your Division Ave shop has 312 Google reviews at 4.6 stars and no website listed yet, so I put together a free sample website for Taqueria San Jose with your hours, location, reviews, and a tap-to-call button:

https://taqueria-san-jose.apps.grok.bot

Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today.

Wade
```

### 9:35 AM: `gr-touch-nails-spa` (Touch Nails & Spa, Grand Rapids, MI)
- **A/B Arm:** `ab_arm: screenshot_first` (Arm B, Batch 1; zero cold URL in Touch 1)
- **Attachment (Touch 1):** `/workspace/operations/qa-screenshots/gr-touch-nails-spa/mobile-hero-390.png` (`390px` mobile hero screenshot, refresh after Builder real-photo swap)
- **Messenger:** https://m.me/GRTOUCHNAILS (active Page, DM enabled)
- **Phone:** (616) 447-9613 | **Email Exclusion:** DO NOT COLD EMAIL (`touchnailandspa@gmail.com` emailed May 20 and May 22, 2026 with no reply; channel switch to FB DM only).
- **Sample Site (QA PASS, send in Touch 1b on reply):** https://touch-nails-spa.apps.grok.bot
- **Verified Gap:** 834 Google reviews (4.7 stars) on Celebration Dr with no standalone website.

```
Hi Touch Nails & Spa team, I'm Wade. I came across your Celebration Dr salon on Google.

I build websites for local businesses here in Grand Rapids, and noticed you have 834 reviews at 4.7 stars without a standalone website yet, so I put together a free sample website for Touch Nails & Spa with your service categories, hours, reviews, and a tap-to-call button (attached a quick mobile screenshot).

Want me to send over the live link so you can tap through it?

Wade
```
- **Touch 1b (Send Immediately on Reply):** "Here is the live link: https://touch-nails-spa.apps.grok.bot  Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today." 

### 9:40 AM: `gr-broadway-bar-grill` (Broadway Bar & Grill, Grand Rapids, MI)
- **A/B Arm:** `ab_arm: inline_link` (Arm A, Batch 1)
- **Messenger:** https://m.me/100049803764180 (canonical active Page, DM enabled)
- **Phone:** (616) 454-0565 | **Email:** none
- **Sample Site (QA PASS):** https://broadway-bar.apps.grok.bot
- **Verified Gap:** 553 Google reviews (4.5 stars) on Broadway Ave NW; listed domain `thebroadwaybar.net` did not load.

```
Hi Broadway Bar & Grill, I'm Wade, a website builder here in Grand Rapids.

I noticed your Broadway Ave spot has 553 Google reviews and I had trouble opening the website listed on your page, so I put together a free sample website for Broadway Bar & Grill with your hours, location, reviews, and a tap-to-call button:

https://broadway-bar.apps.grok.bot

Did I get your hours right? If you'd like to talk about using your existing domain, I have five minutes today.

Wade
```

### 9:45 AM: `gr-uniquecutz-barbershop` (UniqueCutz Barbershop, Grand Rapids, MI)
- **A/B Arm:** `ab_arm: screenshot_first` (Arm B, Batch 1; zero cold URL in Touch 1)
- **Attachment (Touch 1):** `/workspace/operations/qa-screenshots/gr-uniquecutz-barbershop/mobile-hero-390.png` (`390px` mobile hero screenshot, refresh after Builder real-photo swap)
- **Messenger:** https://m.me/UniqueCutz12 (active Page, 1.2K followers, DM enabled)
- **Phone:** (616) 808-5962 | **Email (Midday Touch 2 if no reply):** `carlosmartinez_616@yahoo.com`
- **Sample Site (QA PASS, send in Touch 1b on reply):** https://uniquecutz-barbershop.apps.grok.bot
- **Verified Gap:** 398 Google reviews (4.7 stars) on Burton St SW; `cutzunique.com` failed to load on check (use safe phrasing).

```
Hi UniqueCutz, I'm Wade. I noticed your Burton St shop has 398 Google reviews at 4.7 stars.

I build websites for local businesses here in Grand Rapids and had trouble opening the website linked on your page, so I put together a free sample website for UniqueCutz Barbershop with your service categories, hours, reviews, and a tap-to-call button (attached a quick mobile screenshot).

Want me to drop the live link here so you can check it out on your phone?

Wade
```
- **Touch 1b (Send Immediately on Reply):** "Here is the live link: https://uniquecutz-barbershop.apps.grok.bot  Did I get your hours right? If you'd like to talk about using your existing domain, I have five minutes today." 

---

### Batch 2: 1:30 PM to 1:45 PM ET (4 Active-Page Grand Rapids & Dallas Leads, 90+ Min Gap)

### 1:30 PM: `gr-taquero-mucho` (Taquero Mucho, Grand Rapids, MI)
- **A/B Arm:** `ab_arm: screenshot_first` (Arm B, Batch 2; zero cold URL in Touch 1)
- **Attachment (Touch 1):** `/workspace/operations/qa-screenshots/gr-taquero-mucho/mobile-hero-390.png` (`390px` mobile hero screenshot, refresh after Builder real-photo swap)
- **Messenger:** https://m.me/taqueromuchogr (active Page, 1.3K followers, DM enabled)
- **Phone:** (616) 600-5002 | **Email:** none
- **Sample Site (QA PASS, send in Touch 1b on reply):** https://taquero-mucho.apps.grok.bot
- **Verified Gap:** 223 Google reviews (4.7 stars) on Division Ave S with no standalone business website.

```
Hi Taquero Mucho, Wade here. I came across your Division Ave location on Google.

I build websites for local businesses in Grand Rapids and saw you have 223 reviews at 4.7 stars without a standalone website yet, so I put together a free sample website for Taquero Mucho with your hours, location, reviews, and a tap-to-call button (attached a mobile screenshot).

Want me to send over the live link so you can take a quick look?

Wade
```
- **Touch 1b (Send Immediately on Reply):** "Here is the live link: https://taquero-mucho.apps.grok.bot  Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today." 

### 1:35 PM: `gr-jennys-nails-spa` (Jenny's Nails & Spa, Grand Rapids, MI)
- **A/B Arm:** `ab_arm: inline_link` (Arm A, Batch 2)
- **Messenger:** https://m.me/jennynailsspa14 (active Page, DM enabled)
- **Phone:** (616) 259-7339 | **Email (Midday/Next-Day Touch 2 if no reply):** `Jennynailsspa14@yahoo.com`
- **Sample Site (QA PASS):** https://nails-and-spa.apps.grok.bot
- **Verified Gap:** 217 Google reviews (4.5 stars) on 28th St SE with no website listed.

```
Hi Jenny's Nails & Spa, I'm Wade. I build websites for Grand Rapids businesses.

I noticed your 28th St salon has 217 Google reviews at 4.5 stars and no website listed yet, so I put together a free sample website for Jenny's Nails & Spa with your service categories, hours, reviews, and a tap-to-call button:

https://nails-and-spa.apps.grok.bot

Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today.

Wade
```

### 1:40 PM: `dfw-taqueria-el-aguila-real` (Taqueria El Aguila Real, Dallas, TX)
- **A/B Arm:** `ab_arm: inline_link` (Arm A, Batch 2)
- **Messenger:** https://m.me/100057238436642 (verified Dallas active Page, 1.1K followers, last post Dec 11, 2026)
- **Phone:** (214) 613-6676 | **Email (Touch 2 if no reply):** `luzsandoval225@gmail.com`
- **Sample Site (QA PASS):** https://aguila-real.apps.grok.bot
- **Verified Gap:** 80 Google reviews (4.7 stars) on Schooldell Dr in Dallas with no website listed.

```
Hi Taqueria El Aguila Real team, I'm Wade. I'm a student over at SMU and I build websites for local businesses here in Dallas.

I noticed your Schooldell Dr location has 4.7 stars on Google and no website listed yet, so I put together a free sample website for Taqueria El Aguila Real with your hours, location, reviews, and a tap-to-call button:

https://aguila-real.apps.grok.bot

Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today.

Wade
```

### 1:45 PM: `gr-serenity-nails-spa` (Serenity Nails & Spa, Grand Rapids, MI)
- **A/B Arm:** `ab_arm: screenshot_first` (Arm B, Batch 2; zero cold URL in Touch 1)
- **Attachment (Touch 1):** `/workspace/operations/qa-screenshots/gr-serenity-nails-spa/mobile-hero-390.png` (`390px` mobile hero screenshot, refresh after Builder real-photo swap)
- **Messenger:** https://m.me/serenitynailsnorthland (active Page, 702 followers, DM enabled)
- **Phone:** (616) 447-8822 | **Email (Touch 2 if no reply):** `serenitynailsnorthland@gmail.com`
- **Sample Site (QA PASS, send in Touch 1b on reply):** https://serenity-nails.apps.grok.bot
- **Verified Gap:** 103 Google reviews (4.7 stars) on Northland Dr NE; listed domain `serenitynailsnorthland.com` failed to load on check (use safe phrasing).

```
Hi Serenity Nails & Spa, I'm Wade. I noticed your Northland Dr salon has a 4.7-star Google rating across 103 reviews.

I build websites for local businesses in Grand Rapids and had trouble opening the website listed for your shop, so I put together a free sample website for Serenity Nails & Spa with your service categories, hours, reviews, and a tap-to-call button (attached a quick mobile screenshot).

Want me to send over the live link so you can tap through it on your phone?

Wade
```
- **Touch 1b (Send Immediately on Reply):** "Here is the live link: https://serenity-nails.apps.grok.bot  Did I get your hours right? If you'd like to talk about using your existing domain, I have five minutes today." 

---

### 2:00 PM ET: Same-Day Phone / Walk-In Escalation (Morning Nonresponders + Phone-First QA-PASS Leads)

Respect each prospect's local business hours (Dallas is CT, 1 hour behind ET; 2:00 PM ET = 1:00 PM CT). Stop immediately if they already replied on Messenger or Gmail.

- **Morning FB Nonresponders to Call First:** `gr-taqueria-san-jose` `(616) 284-2297`, `gr-broadway-bar-grill` `(616) 454-0565`, `gr-uniquecutz-barbershop` `(616) 808-5962`, `gr-touch-nails-spa` `(616) 447-9613`.
- **Phone-First QA-PASS Leads (FB DM Deferred to Day 2):** `gr-jv-nails-spa` `(616) 447-1499` (Thanh Nguyen), `gr-dvine-nails-downtown` `(616) 341-9071` (57 Monroe Center St NW, downtown walk-in eligible).
- **20-Second Opener (from `monday_5min_close_script.md`):**
  "Hi, is the owner available? This is Wade, I'm local here in [Grand Rapids / Dallas at SMU]. I made a free sample website for [Business] and sent the link to your [Facebook page / email]. Did you get a chance to see it?"

---

## 3. Day 2 & QA-BLOCKED Hold Queue (Tuesday, Dec 29, 2026+)

### Day 2 Eligible FB DM Queue (QA PASS, Deferred to Respect Day 1 8-DM Cap)
- `gr-jv-nails-spa` (`https://jv-nails-spa.apps.grok.bot`, `https://m.me/jvnailsandspa`)
- `gr-dvine-nails-downtown` (`https://dvine-nails.apps.grok.bot`, `https://m.me/dvinenailspa.downtown`)
- Any Monday Gmail/Phone nonresponders from Section 4 whose Facebook Pages are DM-enabled.

### QA-BLOCKED Holds (3/17: Zero Sample-Site Sends Until Published + Visual QA PASS)
- `gr-sandys-donuts`: Legacy `sandys-donuts-demo.netlify.app` (FAIL: legacy host, unverified prices, leaked gmail, missing visual QA PNGs). Needs Wade Publish click on `.apps.grok.bot` rebuild + Marketing Bot visual QA PASS.
- `dfw-rayos-taqueria`: Legacy `rayos-taqueria-demo.netlify.app` (FAIL: legacy host, stock photos, unverified prices, missing visual QA PNGs). Needs Wade Publish click on `.apps.grok.bot` rebuild + Marketing Bot visual QA PASS.
- `dfw-forest-nails-spa`: `https://forest-nails.apps.grok.bot` (FAIL: private Grok Bot login wall, 0 visible `tel:` links, missing visual QA PNGs). Needs Wade Public toggle + Marketing Bot visual QA PASS.

---

## 4. Non-FB Track (Midday Gmail + 2:00 PM Phone) for Remaining 6 QA-PASS Leads

These 6 QA-PASS leads either have dormant/tiny Facebook Pages or are deferred from Monday's 8-DM Facebook cap. Send Gmail touches at **Midday ET** from `wadehapp10@gmail.com` after checking Sent, and follow up by phone starting **2:00 PM ET (1:00 PM CT for Dallas)**.

### 4.1 `dfw-dream-cut-barber-shop` (The Dream Cut Barber Shop, Dallas, TX)
- **Channel:** Gmail Midday + Phone 2:00 PM ET / 1:00 PM CT (FB Page dormant since Oct 2023)
- **To:** `thedreamcut@gmail.com` | **Phone:** (214) 242-8456 (alt `(214) 702-3855`)
- **Sample Site (QA PASS):** https://dream-cut-barber-shop.apps.grok.bot
- **Verified Gap:** 289 Google reviews (4.9 stars); `the-dream-cut.business.site` returns HTTP 404.

```
Subject: Free sample website for The Dream Cut Barber Shop

Hi The Dream Cut team,

I'm Wade, a student over at SMU, and I build websites for local businesses here in Dallas. I saw your Samuell Blvd shop has 289 Google reviews at 4.9 stars and your old Google business.site link returns a 404 page, so I put together a free sample website for The Dream Cut Barber Shop with your service categories, hours, reviews, and a tap-to-call button:

https://dream-cut-barber-shop.apps.grok.bot

Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today.

Wade Happel
Happel Digital (ARTEX Data)
```

### 4.2 `gr-fabulous-nails` (Fabulous Nails, Grand Rapids, MI)
- **Channel:** Gmail Midday + Phone 2:00 PM ET (FB Page dormant since May 2021)
- **To:** `fabnailsgr@gmail.com` | **Phone:** (616) 554-9600
- **Sample Site (QA PASS):** https://fabulous-nails.apps.grok.bot
- **Verified Gap:** 123 Google reviews (4.7 stars) on 52nd St SE with no website listed.

```
Subject: Free sample website for Fabulous Nails

Hi Fabulous Nails team,

I'm Wade, and I build websites for local businesses here in Grand Rapids. I noticed your 52nd St salon has 123 Google reviews at 4.7 stars and no website listed yet, so I put together a free sample website for Fabulous Nails with your service categories, hours, reviews, and a tap-to-call button:

https://fabulous-nails.apps.grok.bot

Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today.

Wade Happel
Happel Digital (ARTEX Data)
```

### 4.3 `gr-lush-nail-bar` (Lush Nail Bar, Grand Rapids, MI)
- **Channel:** Gmail Midday + Phone 2:00 PM ET (FB Page dormant since Nov 2021)
- **To:** `info@lushnailbargr.com` | **Phone:** (616) 323-3277
- **Sample Site (QA PASS):** https://lush-nail-bar.apps.grok.bot
- **Verified Gap:** 86 Google reviews (4.8 stars) on 28th St SE with no website listed.

```
Subject: Free sample website for Lush Nail Bar

Hi Lush Nail Bar team,

I'm Wade, and I build websites for local businesses here in Grand Rapids. I noticed your 28th St salon has 86 Google reviews at 4.8 stars and no website listed yet, so I put together a free sample website for Lush Nail Bar with your service categories, hours, reviews, and a tap-to-call button:

https://lush-nail-bar.apps.grok.bot

Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today.

Wade Happel
Happel Digital (ARTEX Data)
```

### 4.4 `dfw-los-portales-taqueria` (Los Portales Taqueria, Dallas, TX)
- **Channel:** Gmail Midday + Phone 2:00 PM ET / 1:00 PM CT (8-follower Page; Gmail + Phone higher yield)
- **To:** `losportalestx@gmail.com` | **Phone:** (469) 858-7930
- **Sample Site (QA PASS):** https://los-portales.apps.grok.bot
- **Verified Gap:** 79 Google reviews (4.5 stars) on S Lancaster Rd in Dallas with no website listed.

```
Subject: Free sample website for Los Portales Taqueria

Hi Los Portales Taqueria team,

I'm Wade, a student over at SMU, and I build websites for local businesses here in Dallas. I noticed your S Lancaster Rd spot has 79 Google reviews at 4.5 stars and no website listed yet, so I put together a free sample website for Los Portales Taqueria with your hours, location, reviews, and a tap-to-call button:

https://los-portales.apps.grok.bot

Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today.

Wade Happel
Happel Digital (ARTEX Data)
```

### 4.5 `gr-jv-nails-spa` (JV Nails & Spa, Grand Rapids, MI)
- **Channel:** Phone First at 2:00 PM ET (no email; FB DM deferred to Tue Dec 29 under 8-DM cap)
- **Owner:** Thanh Nguyen | **Phone:** (616) 447-1499
- **Sample Site (QA PASS):** https://jv-nails-spa.apps.grok.bot
- **Verified Gap:** 295 Google reviews (4.3 stars) on E Beltline Ave NE; `jvnailsandspa.business.site` returns HTTP 404.

```
Phone opener: Hi, is Thanh available? This is Wade, I build websites for local businesses here in Grand Rapids. I noticed JV Nails & Spa on East Beltline has 295 Google reviews and the old Google business.site link shows a 404 page, so I built a free sample website for your salon. Mind if I text or message you the link to take a quick look?

Link to share if they say yes: https://jv-nails-spa.apps.grok.bot
```

### 4.6 `gr-dvine-nails-downtown` (D'Vine Nails & Spa - Downtown, Grand Rapids, MI)
- **Channel:** Phone / Downtown Walk-In at 2:00 PM ET (no email; FB DM deferred to Tue Dec 29 under 8-DM cap)
- **Address:** 57 Monroe Center St NW, Grand Rapids, MI 49503 | **Phone:** (616) 341-9071
- **Sample Site (QA PASS):** https://dvine-nails.apps.grok.bot
- **Verified Gap:** 141 Google reviews (4.7 stars) downtown on Monroe Center with no website listed.

```
Phone opener: Hi, is the owner available? This is Wade, I build websites for local businesses here in Grand Rapids. I noticed D'Vine Nails & Spa downtown has 141 Google reviews at 4.7 stars and no website listed yet, so I put together a free sample website for your salon. Mind if I send the link over so you can take a quick look?

Link to share if they say yes: https://dvine-nails.apps.grok.bot
```

---

## 5. Midday Gmail Follow-Up Template (Morning FB DM Nonresponders with Verified Email)

Use ONLY for `gr-uniquecutz-barbershop` (`carlosmartinez_616@yahoo.com`) at Midday ET if no Messenger reply by 12:00 PM ET (never cold-email `gr-touch-nails-spa`).

```
Subject: Free sample website for UniqueCutz Barbershop

Hi UniqueCutz team,

I sent a quick note on your Facebook page earlier today, and wanted to drop the link here too in case email is easier. I'm Wade, and I build websites for local businesses here in Grand Rapids. I put together a free sample website for UniqueCutz Barbershop with your service categories, hours, reviews, and a tap-to-call button:

https://uniquecutz-barbershop.apps.grok.bot

Did I get your hours right? If you'd like to talk about putting it on your own domain, I have five minutes today.

Wade Happel
Happel Digital (ARTEX Data)
```
