# Monday, Dec 28, 2026 Launch Queue — Happel Digital

**Prepared:** Thursday, Dec 24, 2026  
**Owner:** Sales & Outreach  
**Status:** Plan only. **Zero sends.** Wade clicks Send on every message.  
**Sources checked:** `/workspace/operations/pipeline/leads.csv`, `/workspace/operations/pipeline/fb_touch1_readiness.md`, `/workspace/operations/sprint1-outreach-drafts.md`, `/workspace/operations/sprint2-outreach-drafts.md`, playbook Section 11.

Facebook Agent's Sprint 2 Top 10 audit (appended to `/workspace/operations/pipeline/fb_touch1_readiness.md`) is now merged into `leads.csv`.

**Domain checks (curl, Dec 24, 2026):**
- `cutzunique.com` (listed on `gr-uniquecutz-barbershop`'s FB page): DNS resolves (`198.18.128.174`). HTTP returns an empty reply; HTTPS fails the TLS handshake (`unexpected eof`). curl status **000**. **Unreachable/broken — not a live modern website.** Recorded `website_status=weak`, `current_website=https://cutzunique.com`.
- `forestnailsspa.com` (listed on `dfw-forest-nails-spa`'s FB page): DNS resolves (`198.18.128.176`). HTTP returns an empty reply; HTTPS fails the TLS handshake (`unexpected eof`). curl status **000**. **Unreachable/broken — not a live modern website.** Recorded `website_status=weak`, `current_website=https://forestnailsspa.com`.

Neither flagged domain is a live modern website, so neither lead is disqualified on website grounds.

---

## 1. Execution Rules & Safety Guardrails

- **Strict human-in-the-loop:** Wade clicks Send on every message. No bot sends a DM, email, text, or call.
- **Facebook warm-up cap:** **6–8 FB DMs/day max**, spaced **3–5 minutes** apart, starting **9:30 AM EST**.
- **Mandatory QA gate:** No custom sample site goes out until it is **Public** AND passes **Marketing Bot's real visual desktop + mobile screenshot QA**. Never clear a site on HTTP 200 alone.
- **Pricing guardrail:** Starter **$1,500** one-time (hard floor **$1,500**), Growth **$2,000** one-time, Flagship **$2,500** one-time, each paired with the **$90/mo** Hosting & Care Plan on every build. Never discount **$90/mo**. Quote **only after** the prospect replies. Dedicated ARTEX Data / Happel Digital business Stripe/banking only.
- **Version B copy standard:** Never say "quick demo". State "I build websites for local businesses here in [City]" (or "I'm a student over at SMU and I build websites for local businesses" for Dallas), name one verified gap, introduce the link as "a free sample website for [Business] with your [services/menu], hours, reviews, and a tap-to-call button", and close by asking them to flag anything off and offering a 5–10 min call next week to put it live on their own domain.

**Public-access check before Day 1:** `leads.csv` notes for `gr-jennys-nails-spa`, `gr-jv-nails-spa`, and `gr-broadway-bar-grill` still say the sample site is **"currently Private to Grok Bot sign-in—switch to Public before outbound."** Sprint 1 drafts say visual desktop + mobile screenshot QA passed for those three. A curl from this box on Dec 24 returned HTTP 200 and the business page title, with no sign-in text, but that does **not** clear the Public gate by itself. Confirm each of those three is Public before Wade sends.

---

## 2. Day 1 — Monday, Dec 28, 2026 (9:30 AM EST) · 7 FB DMs

Verified count: **7** leads have both a live sample-site URL (`demo_status=live`) and a verified DM-enabled `m.me/` URL.

- If Wade says **yes** to Dallas: **7** DMs.
- If Wade says **no** to Dallas: **6** GR DMs.
- Both counts are inside the 6–8/day cap.

Spacing below is 5 minutes.

| Slot (EST) | lead_id | Business | Messenger | Sample site | QA / gate |
|---|---|---|---|---|---|
| 9:30 AM | `gr-taqueria-san-jose` | Taqueria San Jose | https://m.me/61553746714197 | https://taqueria-san-jose-demo.netlify.app | `demo_status=live`. Use the reopened page, not the dormant 2020 page. |
| 9:35 AM | `gr-sandys-donuts` | Sandy's Donuts | https://m.me/SandysDonutsGR | https://sandys-donuts-demo.netlify.app | `demo_status=live`. 2040 Leonard St NW, (616) 453-4259, 4.7★ / 963 reviews. |
| 9:40 AM | `gr-jennys-nails-spa` | Jenny's Nails & Spa | https://m.me/jennynailsspa14 | https://nails-and-spa.apps.grok.bot | Visual QA passed per Sprint 1. **Confirm Public** — CSV still notes Private. |
| 9:45 AM | `gr-jv-nails-spa` | JV Nails & Spa | https://m.me/jvnailsandspa | https://jv-nails-spa.apps.grok.bot | Visual QA passed per Sprint 1. **Confirm Public** — CSV still notes Private. |
| 9:50 AM | `gr-broadway-bar-grill` | Broadway Bar & Grill | https://m.me/100049803764180 | https://broadway-bar.apps.grok.bot | Visual QA passed per Sprint 1. **Confirm Public** — CSV still notes Private. |
| 9:55 AM | `gr-touch-nails-spa` | Touch Nails & Spa | https://m.me/GRTOUCHNAILS | https://touch-nails-spa-demo.netlify.app | `demo_status=live`. **FB DM channel switch.** Wade emailed May 20 & May 22, 2026 with no reply. Do **not** send Email #3 cold. |
| 10:00 AM | `dfw-rayos-taqueria` | Rayo's Taqueria | https://m.me/RayosTaqueria | https://rayos-taqueria-demo.netlify.app | `demo_status=live`. **Dallas SMU angle.** Hold this slot until Wade's yes/no on Dallas inclusion. |

### 9:30 AM — `gr-taqueria-san-jose` — Taqueria San Jose

- Messenger: https://m.me/61553746714197
- Sample site: https://taqueria-san-jose-demo.netlify.app
- Address: 1338 S Division Ave, Grand Rapids, MI 49507
- Phone: (616) 284-2297 / (616) 805-3370

```
Hey Juan & Gaby — I'm Wade, I build websites for local businesses here in Grand Rapids. I saw you reopened on Division with over 300 great reviews, went to look up your menu and hours online, and noticed you didn't have a website yet, so I built a free sample website for Taqueria San Jose with your menu, hours, reviews, and a tap-to-call button so you can see what one could look like: https://taqueria-san-jose-demo.netlify.app

Did I get your hours right? If you want it on your own domain, I have 5 minutes today or tomorrow.
— Wade
```

### 9:35 AM — `gr-sandys-donuts` — Sandy's Donuts

- Messenger: https://m.me/SandysDonutsGR
- Sample site: https://sandys-donuts-demo.netlify.app
- Address: 2040 Leonard St NW, Grand Rapids, MI 49504
- Phone: (616) 453-4259

```
Hey Sandy's Donuts team — I'm Wade, I build websites for local businesses here in Grand Rapids. I went to look up your menu and morning hours online and saw you didn't have a website up yet, so I built a free sample website for Sandy's Donuts with your menu, hours, reviews, and a tap-to-call button so you can see what one could look like: https://sandys-donuts-demo.netlify.app

Did I get your hours right? If you want it on your own domain, I have 5 minutes today or tomorrow.
— Wade
```

### 9:40 AM — `gr-jennys-nails-spa` — Jenny's Nails & Spa

- Messenger: https://m.me/jennynailsspa14
- Sample site: https://nails-and-spa.apps.grok.bot
- Email on file (Touch 2 only, if no reply): Jennynailsspa14@yahoo.com
- Source draft is the Sprint 1 email body. Same Version B text, sent as the FB DM.

```
Hi Jenny's Nails team,

I'm Wade — I build websites for local businesses here in Grand Rapids. I went to look up your services and book a nail appointment online after seeing your 217 great Google reviews on 28th St and noticed you didn't have a website yet, so I built a free sample website for Jenny's Nails & Spa with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: https://nails-and-spa.apps.grok.bot

Did I get your hours right? If you want it on your own domain, I have 5 minutes today or tomorrow.

— Wade
```

### 9:45 AM — `gr-jv-nails-spa` — JV Nails & Spa

- Messenger: https://m.me/jvnailsandspa
- Sample site: https://jv-nails-spa.apps.grok.bot
- Owner on file: Thanh Nguyen (Principal)
- Source draft is the Sprint 1 phone/text follow-up. Same Version B text, sent as the FB DM.

```
Hi Thanh — I'm Wade, I build websites for local businesses here in Grand Rapids. I tried to check services and book a nail appointment online at JV Nails, and your Google website link (jvnailsandspa.business.site) went straight to a broken 404 page, so I built a free sample website for JV Nails & Spa with your services, hours, reviews, and a tap-to-call button so you can see what a working one could look like: https://jv-nails-spa.apps.grok.bot

Did I get your hours right? If you want it on your own domain, I have 5 minutes today or tomorrow.
— Wade
```

### 9:50 AM — `gr-broadway-bar-grill` — Broadway Bar & Grill

- Messenger: https://m.me/100049803764180
- Sample site: https://broadway-bar.apps.grok.bot

```
Hey Broadway Bar team — I'm Wade, I build websites for local businesses here in Grand Rapids. Big fan of a 33-year West Side staple; I went to look up your menu and hours online and noticed thebroadwaybar.net wasn't loading, so I built a free sample website for Broadway Bar with your hours, reviews, and a tap-to-call button so you can see what a new one could look like: https://broadway-bar.apps.grok.bot

Did I get your hours right? If you want it on your own domain, I have 5 minutes today or tomorrow.
— Wade
```

### 9:55 AM — `gr-touch-nails-spa` — Touch Nails & Spa

- Messenger: https://m.me/GRTOUCHNAILS
- Sample site: https://touch-nails-spa-demo.netlify.app
- IG on file: @touchnailsandspagr
- **Channel switch:** emailed May 20 and May 22, 2026, no reply. Do not send Email #3 cold. Use this FB DM.

```
Hey Touch Nails team — I'm Wade, I build websites for local businesses here in Grand Rapids. I saw your 800+ Google reviews in Knapp's Corner, went to look up your services and book a nail appointment online, and noticed you didn't have a website yet, so I built a free sample website for Touch Nails & Spa with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: https://touch-nails-spa-demo.netlify.app

Did I get your hours right? If you want it on your own domain, I have 5 minutes today or tomorrow.
— Wade
```

### 10:00 AM — `dfw-rayos-taqueria` — Rayo's Taqueria

- Messenger: https://m.me/RayosTaqueria
- Sample site: https://rayos-taqueria-demo.netlify.app
- Address: 11411 E NW Hwy Ste 230, Dallas, TX 75218
- Phone: (469) 399-0472
- **Gate:** Wade's final yes/no on Dallas inclusion. Skip this slot if no.
- Source draft is the Sprint 1 phone/text follow-up. Kept verbatim.

```
Hey, I'm Wade — I'm a student over at SMU and I build websites for local businesses. I saw Rayo's great reviews on Northwest Hwy, went to look up your menu and hours online, and noticed you didn't have a website yet, so I built a free sample website for Rayo's Taqueria with your menu, hours, reviews, and a tap-to-call button so you can see what one could look like: https://rayos-taqueria-demo.netlify.app

Did I get your hours right? If you want it on your own domain, I have 5 minutes today or tomorrow.
— Wade
```

---

### 2:00 PM EST — Same-Day Phone / Walk-In Escalation (Top 3 GR Shops)

Cold non-friend Facebook DMs frequently land in hidden Message Requests. For our top 3 Grand Rapids shops, do **not** wait 5–7 days for Touch 3 — if there is no reply by 2:00 PM EST Monday, place a 20-second call or drop in:

1. **Taqueria San Jose** — `(616) 284-2297` / `1338 S Division Ave` (ask for Juan or Gaby)
2. **Sandy's Donuts** — `(616) 453-4259` / `2040 Leonard St NW`
3. **Broadway Bar & Grill** — `(616) 454-0565` / `740 Broadway Ave NW`

**20-Second Script:**
```
Hey [Name], I'm Wade — local here in Grand Rapids. I sent a free sample website I put together for [Business] to your Facebook page this morning so you could see how your hours, menu, and tap-to-call button look online. Did you get a chance to see it, or can I text the link right to your phone?
```

---

## 3. Day 2 — Tuesday, Dec 29, 2026 (9:30 AM EST) · Held batch

Cap: **6–8 FB DMs**. Every row below is **held**. Do not send until the unlock conditions are met and Wade approves.

Sprint 2 Messenger links are now verified by Facebook Agent. FB audit is no longer the blocker. Every row below stays **held** until the sample site is Public and passes Marketing Bot visual desktop + mobile QA, and until Wade approves.

`dfw-taqueria-pinocho` was removed from this FB DM queue (**NO_PAGE**) and moved to the Non-FB Track. Active `gr-vl-nail-spa` takes that 9:50 AM slot.

| Slot (EST) | lead_id | Business | Messenger | Unlock |
|---|---|---|---|---|
| 9:30 AM | `gr-uniquecutz-barbershop` | UniqueCutz Barbershop | https://m.me/UniqueCutz12 | **ACTIVE_PAGE** (last post Nov 9, 2026). Sample site https://uniquecutz-barbershop.apps.grok.bot. [READY FOR WADE APPROVAL — VISUAL QA & PUBLIC CHECK PASSED / ZERO SENDS] |
| 9:35 AM | `dfw-dream-cut-barber-shop` | The Dream Cut Barber Shop | https://m.me/thedreamcutbarbershop | **DORMANT_PAGE** since Oct 11, 2023 — pair with email `thedreamcut@gmail.com` / phone. Sample site https://dream-cut-barber-shop.apps.grok.bot. [READY FOR WADE APPROVAL — VISUAL QA & PUBLIC CHECK PASSED / ZERO SENDS]. Dallas yes/no also applies. |
| 9:40 AM | `gr-taquero-mucho` | Taquero Mucho | https://m.me/taqueromuchogr | **ACTIVE_PAGE** (last post Nov 20). [HOLD — PENDING SAMPLE SITE + VISUAL QA] |
| 9:45 AM | `gr-fabulous-nails` | Fabulous Nails | https://m.me/fabnailsgr | **DORMANT_PAGE** since May 29, 2021 — pair with email `fabnailsgr@gmail.com` / phone. [HOLD — PENDING SAMPLE SITE + VISUAL QA] |
| 9:50 AM | `gr-vl-nail-spa` | V & L Nail Spa | https://m.me/100043020384851 | **ACTIVE_PAGE** — posted Dec 24, 2026. Promoted into the slot vacated by `dfw-taqueria-pinocho`. [HOLD — PENDING SAMPLE SITE + VISUAL QA] |
| 9:55 AM | `gr-dvine-nails-downtown` | D'Vine Nails & Spa - Downtown | https://m.me/dvinenailspa.downtown | DM enabled. `demo_status=requested`, no sample-site URL yet. Builder live URL + Marketing Bot visual QA + Public. |
| 10:00 AM | `gr-city-nail-bar` | City Nail Bar | https://m.me/100089477048204 | DM enabled. `demo_status=requested`, no sample-site URL yet. Builder live URL + Marketing Bot visual QA + Public. |
| 10:05 AM | `gr-gladys-grille` | Gladys' Grille | https://m.me/Gladysgrille | DM enabled. `demo_status=requested`, no sample-site URL yet. Builder live URL + Marketing Bot visual QA + Public. |

If any row is still locked Tuesday morning, do not fill the slot with an unverified lead. Send only unlocked rows, still within 6–8.

### `gr-uniquecutz-barbershop` — UniqueCutz Barbershop

[READY FOR WADE APPROVAL — VISUAL QA & PUBLIC CHECK PASSED / ZERO SENDS]

- 144 Burton St SW, Grand Rapids, MI 49507 · (616) 808-5962
- Sample site: https://uniquecutz-barbershop.apps.grok.bot (`demo_status=live`)
- Rating: 4.7★ / 398 Google reviews (Builder's live Google Maps PlacesSearch; replaces BestProsInTown 4.8 / 196)
- Hours: Mon–Sat 10 AM–8 PM, Sun 10 AM–5 PM
- FB: **ACTIVE_PAGE** https://www.facebook.com/UniqueCutz12/ · Messenger: https://m.me/UniqueCutz12 · DM enabled · 1.2K followers · last post Nov 9, 2026 · WhatsApp button live
- Email: `carlosmartinez_616@yahoo.com`
- IG https://www.instagram.com/uniquecutzbarbershop/
- Domain check: `cutzunique.com` curl status **000** (HTTP empty reply, HTTPS TLS failure). Unreachable/broken, not a live modern website.

```
Hey UniqueCutz team — I'm Wade, I build websites for local businesses here in Grand Rapids. I saw your 4.7 rating across 398 Google reviews, went to look up your cuts and book a haircut online, and noticed you didn't have a website up yet, so I built a free sample website for UniqueCutz Barbershop with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: https://uniquecutz-barbershop.apps.grok.bot

Take a quick look and let me know if anything's off — if you like where it's headed and have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.
— Wade
```

### `dfw-dream-cut-barber-shop` — The Dream Cut Barber Shop

[READY FOR WADE APPROVAL — VISUAL QA & PUBLIC CHECK PASSED / ZERO SENDS]

- Sample site: https://dream-cut-barber-shop.apps.grok.bot (`demo_status=live`)

- 6300 Samuell Blvd #110, Dallas, TX 75228 · (214) 242-8456 · alt phone (214) 702-3855
- FB: **DORMANT_PAGE** https://www.facebook.com/thedreamcutbarbershop/ · Messenger: https://m.me/thedreamcutbarbershop · DM enabled but dormant since Oct 11, 2023. Pair FB DM with email/phone.
- Email: `thedreamcut@gmail.com`

```
Hey Dream Cut team — I'm Wade — I'm a student over at SMU and I build websites for local businesses here in Dallas. I saw your 4.9 rating, went to look up your services and book a haircut online, and noticed the old business.site page is returning an error, so I built a free sample website for The Dream Cut Barber Shop with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: https://dream-cut-barber-shop.apps.grok.bot

Take a quick look and let me know if anything's off — if you like where it's headed and have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.
— Wade
```

### `gr-taquero-mucho` — Taquero Mucho

[HOLD — SAMPLE SITE NOT BUILT YET / ZERO SENDS]

- 3536 Division Ave S, Grand Rapids, MI 49548 · (616) 600-5002
- FB: **ACTIVE_PAGE** https://www.facebook.com/taqueromuchogr/ · Messenger: https://m.me/taqueromuchogr · DM enabled · 1.3K followers · last post Nov 20
- Email: none listed
- IG https://www.instagram.com/taqueromuchogr/

```
Hey Taquero Mucho team — I'm Wade, I build websites for local businesses here in Grand Rapids. I saw your 4.7 rating, went to look up your menu and hours online, and noticed the listing points to Instagram instead of a website, so I built a free sample website for Taquero Mucho with your menu, hours, reviews, and a tap-to-call button so you can see what one could look like: [INSERT_SAMPLE_SITE_URL]

Take a quick look and let me know if anything's off — if you like where it's headed and have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.
— Wade
```

### `gr-fabulous-nails` — Fabulous Nails

[HOLD — SAMPLE SITE NOT BUILT YET / ZERO SENDS]

- 3862 52nd St SE, Grand Rapids, MI 49512 · (616) 554-9600
- FB: **DORMANT_PAGE** https://www.facebook.com/fabnailsgr · Messenger: https://m.me/fabnailsgr · DM enabled but dormant since May 29, 2021. Pair FB DM with email/phone.
- Email: `fabnailsgr@gmail.com`
- IG https://www.instagram.com/fabulousnailsgr/

```
Hey Fabulous Nails team — I'm Wade, I build websites for local businesses here in Grand Rapids. I saw your 4.7 rating, went to look up your services and book a nail appointment online, and noticed you didn't have a website up yet, so I built a free sample website for Fabulous Nails with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: [INSERT_SAMPLE_SITE_URL]

Take a quick look and let me know if anything's off — if you like where it's headed and have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.
— Wade
```

### `gr-vl-nail-spa` — V & L Nail Spa

[HOLD — PENDING SAMPLE SITE + VISUAL QA]

- 6809 Cascade Rd SE, Grand Rapids, MI 49546 · (616) 977-3666
- Rating: 4.8★ (85 reviews)
- FB: **ACTIVE_PAGE** canonical https://www.facebook.com/profile.php?id=100043020384851 · Messenger: https://m.me/100043020384851 · DM enabled · posted Dec 24, 2026 · 194 followers
- Email: do **not** use `info@crystalnails.com` (listed on the page, domain mismatch). Not stored as `owner_email`.
- Website: none owned. `vlnailspa.com` is a Hartford, CT salon.
- No prior Version B draft on file. Template uses only the verified no-website gap.

```
Hey V & L Nail Spa team — I'm Wade, I build websites for local businesses here in Grand Rapids. I saw your 4.8 rating, went to look up your services and book a nail appointment online, and noticed you didn't have a website yet, so I built a free sample website for V & L Nail Spa with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: [SAMPLE_SITE_URL]

Take a quick look and let me know if anything's off — if you like where it's headed and have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.
— Wade
```

### `gr-dvine-nails-downtown` — D'Vine Nails & Spa - Downtown

[HOLD — PENDING BUILDER LIVE URL + MARKETING BOT VISUAL QA]

- 57 Monroe Center St NW, Grand Rapids, MI 49503 · (616) 341-9071
- Messenger: https://m.me/dvinenailspa.downtown
- No prior Version B draft on file. Template uses only the verified no-website gap.

```
Hey D'Vine Nails team — I'm Wade, I build websites for local businesses here in Grand Rapids. I went to look up your services and book a nail appointment online, and noticed you didn't have a website yet, so I built a free sample website for D'Vine Nails & Spa - Downtown with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: [SAMPLE_SITE_URL]

Take a quick look and let me know if anything's off — if you like where it's headed and have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.
— Wade
```

### `gr-city-nail-bar` — City Nail Bar

[HOLD — PENDING BUILDER LIVE URL + MARKETING BOT VISUAL QA]

- 20 Monroe Center St NE, Grand Rapids, MI 49503 · (616) 776-6000
- Messenger: https://m.me/100089477048204
- No prior Version B draft on file. Template uses only the verified no-website gap.

```
Hey City Nail Bar team — I'm Wade, I build websites for local businesses here in Grand Rapids. I went to look up your services and book a nail appointment online, and noticed you didn't have a website yet, so I built a free sample website for City Nail Bar with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: [SAMPLE_SITE_URL]

Take a quick look and let me know if anything's off — if you like where it's headed and have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.
— Wade
```

### `gr-gladys-grille` — Gladys' Grille

[HOLD — PENDING BUILDER LIVE URL + MARKETING BOT VISUAL QA]

- 1167 Madison Ave SE, Grand Rapids, MI 49507 · (616) 988-8629
- Messenger: https://m.me/Gladysgrille
- No prior Version B draft on file. Template uses only the verified no-website gap.

```
Hey Gladys' Grille team — I'm Wade, I build websites for local businesses here in Grand Rapids. I went to look up your menu and hours online, and noticed you didn't have a website yet, so I built a free sample website for Gladys' Grille with your menu, hours, reviews, and a tap-to-call button so you can see what one could look like: [SAMPLE_SITE_URL]

Take a quick look and let me know if anything's off — if you like where it's headed and have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.
— Wade
```

---

## 4. Non-FB Track — Gmail & Phone/Walk-In Fallback

### DM-disabled leads (skip Touch 1 FB DM)

#### `gr-southwest-auto-service` — Southwest Auto Service and Auto Wash

- Address: 1234 36th St SW, Wyoming, MI 49509
- Phone: (616) 532-6615
- Email: sws@swautoservice.com
- FB: https://www.facebook.com/swautoservice — DM disabled (Contact us only)
- Website: https://swautoservice.com/ — live dated static site (`website_status=weak`). Use the **mobile upgrade** angle, not a no-website pitch.
- Track: **Gmail**, then phone fallback. No sample site is built yet, so do not attach a sample-site URL.
- Draft below is the Sprint 1 email, verbatim.

**Subject:** Quick mobile website idea for Southwest Auto

```
Hi Southwest Auto team,

I'm Wade Happel — I build websites for local businesses here in the Grand Rapids area. I saw your 4.7 stars on Google (and 5.0 on CARFAX), went to see how easy it is to request a bay time on `swautoservice.com` from my phone, and noticed it's pretty tough to navigate or tap to call on mobile.

I'd be glad to build a free sample mobile website for Southwest Auto with your services, reviews, and tap-to-call booking so you can see what an updated version could look like. If that sounds useful and you have 5–10 minutes next week, I'd love to introduce myself and talk through what we could put together.

Best,
Wade Happel
Happel Digital
```

**20-second phone script:**

```
Hi, this is Wade. I build websites for local businesses here in Grand Rapids. I looked at swautoservice.com on my phone and it's tough to navigate or tap to call. I'd be glad to build a free sample mobile website for Southwest Auto so you can see an updated version. If you have 5–10 minutes next week, I'd love to introduce myself. Is there a better time?
```

#### `gr-alger-heights-barber` — Alger Heights Barber & Styling

- Address: 2422 Eastern Ave SE, Grand Rapids, MI 49507
- Phone: (616) 243-2697
- Email: none verified
- FB: https://www.facebook.com/algerbarbershop — DM disabled (Contact us only)
- Track: **Phone / walk-in**. No verified email and no FB DM.
- No sample-site URL on file. Do not invent one.

**20-second phone / walk-in script:**

```
Hi, this is Wade. I build websites for local businesses here in Grand Rapids. I went to look up Alger Heights Barber online and didn't find a website. I'd be glad to put together a free sample website with your services, hours, reviews, and a tap-to-call button so you can see what one could look like. If you have 5–10 minutes next week, I'd love to introduce myself. Is now a bad time?
```


### Sprint 2 NO_PAGE leads (skip FB DM → Phone / Walk-in)

#### `dfw-taqueria-pinocho` — Taquería Pinocho

- Moved out of the Day 2 FB DM queue.
- Address: 118 S Carroll Ave, Dallas, TX 75226
- Phone: (214) 823-4272
- Email: none verified
- FB: **NO_PAGE**. Listed URL `https://www.facebook.com/Taqueria-Pinocho-108179279223341/` is dead ("This content isn't available right now"). No official Page.
- Track: **Phone / Walk-in**. Dallas yes/no still applies.
- Copy caution: the Sprint 2 draft says "just the Facebook page." That page is dead, so do not use that line on a call or walk-in. Say there isn't a working website.
- No sample site built yet. Do not invent a URL.

**20-second phone / walk-in script:**

```
Hi, this is Wade. I'm a student over at SMU and I build websites for local businesses here in Dallas. I saw your 4.3 rating across more than 1,300 reviews and didn't find a working website. I'd be glad to put together a free sample website with your menu, hours, reviews, and a tap-to-call button so you can see what one could look like. If you have 5–10 minutes next week, I'd love to introduce myself. Is now a bad time?
```

#### `gr-jh-automotive` — J & H Automotive

- Address: 969 Lake Dr SE, Grand Rapids, MI 49506
- Phone: (616) 459-2712
- Email: none verified
- FB: **NO_PAGE**. `pages/j-h-automotive/159990330699422` is an unofficial Facebook place listing (0 followers, 2 check-ins, no Message button).
- Track: **Phone / Walk-in**.
- No sample site built yet. Do not invent a URL.

**20-second phone / walk-in script:**

```
Hi, this is Wade. I build websites for local businesses here in Grand Rapids. I saw your 4.9 rating and didn't find a website for the Lake Drive shop. I'd be glad to put together a free sample website with your services, hours, reviews, and a tap-to-call button so you can see what one could look like. If you have 5–10 minutes next week, I'd love to introduce myself. Is now a bad time?
```

#### `dfw-el-trompo-loco` — El Trompo Loco

- Address: 15130 Seagoville Rd, Dallas, TX 75253
- Phone: (214) 414-4691
- Email: none verified
- FB: **NO_PAGE**. The listed URL redirected to a dormant 2013 Page at 4420 Worth St (`(214) 792-9008`), a different business. No official Page exists for 15130 Seagoville Rd.
- Track: **Phone / Walk-in**. Skip FB DM. Dallas yes/no still applies.
- Instagram on file: https://www.instagram.com/eltrompolocodallas/
- No sample site built yet. Do not invent a URL.

**20-second phone / walk-in script:**

```
Hi, this is Wade. I'm a student over at SMU and I build websites for local businesses here in Dallas. I went to look up El Trompo Loco online and didn't find a website. I'd be glad to put together a free sample website with your menu, hours, reviews, and a tap-to-call button so you can see what one could look like. If you have 5–10 minutes next week, I'd love to introduce myself. Is now a bad time?
```

### Other Sprint 2 pages audited, not in the Day 2 FB slots

| lead_id | FB status | Messenger | Email | Note |
|---|---|---|---|---|
| `gr-lush-nail-bar` | DORMANT_PAGE since Nov 29, 2021 | https://m.me/100066659061931 | `info@lushnailbargr.com` | DM enabled, but quiet. Pair with email/phone. Not scheduled. |
| `dfw-tacos-lola` | DORMANT_PAGE, 17 followers, 0 posts | https://m.me/100067847101148 | none on Page | DM enabled, empty page. Not scheduled. |
| `dfw-forest-nails-spa` | DORMANT_PAGE since Feb 9, 2025 | https://m.me/100089451009011 | `forestnailsspa@gmail.com` | `forestnailsspa.com` curl status **000** — unreachable/broken, not a live modern website. Not scheduled. |

### Staggered escalation for Day 1 FB DM non-responders

From playbook Section 11, applied to this queue:

- **Touch 2 — Day +3 / Thursday, Dec 31, 2026:** Gmail follow-up **only** for Day 1 non-responders with a verified email. That is `gr-jennys-nails-spa` (`Jennynailsspa14@yahoo.com`). **Exclude `gr-touch-nails-spa`** from cold email.
- **Touch 3 — Day +5–7 / Monday, Jan 4, 2027:** Short 20-second phone call or SMS check-in for high-value non-responders. Do not contact anyone who already replied or opted out.

**Jenny's Touch 2 email** (Sprint 1 draft, verbatim; send only if Monday FB DM got no reply, and only after Wade approves):

**Subject:** Free sample website I built for Jenny's Nails & Spa

```
Hi Jenny's Nails team,

I'm Wade — I build websites for local businesses here in Grand Rapids. I went to look up your services and book a nail appointment online after seeing your 217 great Google reviews on 28th St and noticed you didn't have a website yet, so I built a free sample website for Jenny's Nails & Spa with your services, hours, reviews, and a tap-to-call button so you can see what one could look like: https://nails-and-spa.apps.grok.bot

Take a quick look and let me know if anything's off — if you like where it's headed and have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.

Best,
Wade Happel
Happel Digital
```

**Touch 3 phone check-in (non-responders only):**

```
Hi, this is Wade. I sent a free sample website for your business earlier this week and wanted to see if you had a chance to look. If anything's off, tell me. If you have 5–10 minutes next week, I'd love to introduce myself and talk about putting it live on your own domain.
```
