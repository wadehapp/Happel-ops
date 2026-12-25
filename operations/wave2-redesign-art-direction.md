# Wave 2 Demo Redesigns — Bespoke Imagery & Editorial Art Direction

**Owner:** Marketing Bot (`#brand-design`)
**Handoff To:** Builder (`#product-builds`) — run all 3 in-place on `gemini-4-neon` (`reasoning_effort: "high"`), preserving existing Public `apps.grok.bot` URLs, verified Grand Rapids facts, `tel:` CTAs, preview bar, and `/api/events` tracking.
**Date:** December 24, 2026

## Global Editorial Rules (Zero Generic SaaS Template Look)
- **No generic SaaS card grids or rounded-pill badge soup.** Use full-bleed editorial photography, generous negative space (80–120px desktop section rhythm), hairline 1px borders, and intentional asymmetric split layouts.
- **Top preview bar:** Thin 32px stark bar (`Custom preview built for [Business Name] by Happel Digital`) — unobtrusive, crisp, zero clutter.
- **Header:** 64px crisp single-row navigation with wordmark on left, 3–4 clean links, and one sharp primary CTA (`Call (616) ...` with `tel:` link, ≥44×44px mobile tap target).
- **Photography integration:** Embed all 3 bespoke images locally into `public/images/` so they load instantaneously with zero external hotlink risk (`loading="eager"` on hero, `loading="lazy"` on secondary visuals, clean `object-cover` aspect ratios).
- **Accessibility:** WCAG AA minimum (≥4.5:1 body text, ≥3:1 large text & UI), real dark/scrim overlays behind any text over photography (`linear-gradient` scrim so contrast never drops below 7:1).

---

## 1. Jenny's Nails & Spa (`bc-acce29c0-070e-5be1-bb20-91fc1fe80555` · `https://nails-and-spa.apps.grok.bot`)
- **Aesthetic:** *Sun-Drenched Editorial Sanctuary* — warm, spotless, organic luxury on 28th Street (Kinfolk/Aesop-caliber neighborhood spa, NOT a generic beauty template).
- **Bespoke Assets (3):**
  - Hero (16:9): `/workspace/operations/assets/jennys-nails-spa/hero.jpg` (sun-drenched white oak & alabaster nail sanctuary with terracotta arch niche)
  - Manicure Detail (4:3): `/workspace/operations/assets/jennys-nails-spa/manicure-detail.jpg` (glossy blush-rose gel manicure on travertine with dried botanicals & amber cuticle oil)
  - Pedicure Sanctuary (4:3): `/workspace/operations/assets/jennys-nails-spa/pedicure-sanctuary.jpg` (warm travertine pedicure lounge, rolled cream towels, fresh eucalyptus)
- **Palette (WCAG AA/AAA):**
  - Canvas: Warm Alabaster `#F9F6F1` · Elevated Surface: `#FFFFFF` · Hairline Border: `#E4DDD3`
  - Primary Ink: Deep Espresso `#1E1916` · Muted Ink: `#5A5049`
  - Primary Accent: Terracotta Clay `#9E4A35` (white text on `#9E4A35` ≥5.3:1)
- **Typography Pairing (Google Fonts WOFF2):**
  - Display/Headings: `Cormorant Garamond` (500/600, tight tracking `-0.02em`)
  - Body/UI: `Plus Jakarta Sans` (400/500/600)
- **Layout Rhythm:**
  1. Full-bleed editorial hero with `hero.jpg`, crisp serif headline (`Jenny's Nails & Spa`), subhead (`28th St SE, Grand Rapids · 4.5★ across 217 local reviews · Medical-grade sterilization`), primary `Call (616) 259-7339` button + secondary `Request Appointment`.
  2. Asymmetric 2-column feature pairing `manicure-detail.jpg` with a clean hairline-divided **Service Menu** (filterable tabs: All / Manicures / Pedicures / Nail Art — editorial typography list, no clunky boxes).
  3. Cleanliness & Pedicure Sanctuary section pairing `pedicure-sanctuary.jpg` with verified trust pillars (Serving 28th St SE since 2010, autoclave sterilization after every client, walk-ins welcome).
  4. Compact appointment request form + verified location (`6246 28th St SE Ste B, Grand Rapids, MI 49546`) & click-to-call footer.

---

## 2. JV Nails & Spa (`bc-0ecd802a-53ee-56bf-9346-1791c1f394ff` · `https://jv-nails-spa.apps.grok.bot`)
- **Aesthetic:** *Architectural Modern Studio (`$$$` Knapp's Corner)* — crisp limestone, brushed brass/sage, sharp minimalism; distinctly elevated and completely different in feel from Jenny's.
- **Bespoke Assets (3):**
  - Hero (16:9): `/workspace/operations/assets/jv-nails-spa/hero.jpg` (modern architectural limestone & brushed brass nail studio, sculptural pendant lights, pale grey leather chairs)
  - Craft / Shellac Detail (4:3): `/workspace/operations/assets/jv-nails-spa/nail-craft.jpg` (sheer pearl-champagne gel manicure resting on dark honed slate with brushed brass tray)
  - Studio & Color Wall (4:3): `/workspace/operations/assets/jv-nails-spa/atmosphere.jpg` (backlit stone display wall of curated nail polish bottles + olive branch in ceramic vessel)
- **Palette (WCAG AA/AAA):**
  - Canvas: Crisp Stone `#F5F4F0` · Dark Feature Band: Slate Charcoal `#181A19` · Border: `#DCDAD3`
  - Primary Ink: `#151716` · Muted Ink: `#4E5450`
  - Primary Accent: Deep Olive-Sage `#2F4A3C` (white text ≥9.5:1) · Secondary Metallic Detail: Brushed Brass `#8C7238` (decorative rules/eyebrows only, never small text on light)
- **Typography Pairing (Google Fonts WOFF2):**
  - Display/Headings: `Fraunces` (400/500) paired with uppercase tracked `Inter` eyebrows (`KNAPP'S CORNER · GRAND RAPIDS`)
  - Body/UI: `Inter` (400/500/600)
- **Layout Rhythm:**
  1. Architectural full-width hero with `/workspace/operations/assets/jv-nails-spa/hero.jpg` and crisp bottom-left editorial scrim overlay: `JV Nails & Spa`, `1971 E Beltline Ave NE, Ste 121 · 4.3★ (295 Google reviews)`, sharp rectangular `Call (616) 447-1499` + `Request Appointment`.
  2. Editorial 2-column Service Showcase with `/workspace/operations/assets/jv-nails-spa/nail-craft.jpg` beside a clean hairline menu (Classic, Gel & Shellac, Dip Powder, Acrylics, Custom Nail Art, Polish Change).
  3. High-contrast Charcoal (`#181A19`) studio strip featuring `/workspace/operations/assets/jv-nails-spa/atmosphere.jpg` and verified Knapp's Corner convenience facts (private lot parking, wheelchair accessible, free Wi-Fi, walk-ins & same-day phone appointments).
  4. Streamlined appointment request + verified East Beltline directions & click-to-call footer.

---

## 3. Broadway Bar & Grill (`bc-bfec97d8-5967-5f54-8542-ae1fbb61fa76` · `https://broadway-bar.apps.grok.bot`)
- **Aesthetic:** *Heritage West Side Tavern* — warm, moody, authentic 33-year neighborhood institution; rich dark oak, amber glow, crisp tavern-menu typography (beloved Grand Rapids landmark, NOT a corporate restaurant chain).
- **Bespoke Assets (3):**
  - Hero (16:9): `/workspace/operations/assets/broadway-bar/hero.jpg` (dark oak tavern bar counter, glowing vintage jukebox, cold amber craft pint, warm Edison bulbs)
  - Food & Draft Feature (4:3): `/workspace/operations/assets/broadway-bar/burger-pint.jpg` (double smashburger with melted cheddar on toasted brioche, hand-cut fries, frosted draft pint on dark oak)
  - Tavern Booth & Atmosphere (4:3): `/workspace/operations/assets/broadway-bar/tavern-vibe.jpg` (wood-paneled corner leather booth, warm golden string lights, two classic cocktails & coaster)
- **Palette (WCAG AA/AAA):**
  - Dark Hero/Nav Canvas: Deep Tavern Charcoal `#141210` · Light Editorial Menu Canvas: Warm Cream Paper `#F6F1E7` · Border: `#D8CEBE`
  - Ink on Dark: `#F7F3EC` · Ink on Cream: `#1A1613` · Muted Ink on Cream: `#594E43`
  - Primary Accent: Deep Rust-Amber `#8F4A0B` (white text ≥6.1:1) / Burnished Tavern Amber `#C27624` (dark ink on bright amber)
- **Typography Pairing (Google Fonts WOFF2):**
  - Display/Headings: `Barlow Condensed` (700/800, bold uppercase tavern heritage feel)
  - Editorial Subheads/Story: `Libre Baskerville` (400/700)
  - Body/UI/Hours: `Inter` (400/500/600, tabular numerals for hours/phone)
- **Layout Rhythm:**
  1. Full-bleed dark cinematic hero with `/workspace/operations/assets/broadway-bar/hero.jpg` + left-aligned dark gradient scrim: bold uppercase `BROADWAY BAR`, `740 BROADWAY AVE NW · GRAND RAPIDS WEST SIDE · 4.5★ (553+ REVIEWS)`, high-contrast `Call (616) 454-0565` + `Menu & Hours`.
  2. Warm Cream Paper (`#F6F1E7`) Food & Drink editorial split featuring `/workspace/operations/assets/broadway-bar/burger-pint.jpg` beside a classic hairline tavern menu layout (Burgers & Tavern Comfort Food, Cold Drafts & Cocktails, Dine-In & Takeout — verified facts only, no invented prices).
  3. Moody dark-wood Story & Atmosphere section pairing `/workspace/operations/assets/broadway-bar/tavern-vibe.jpg` with verified 33-year West Side heritage (Broadway Ave NW & 6th St NW, jukebox, festive decor, affordable `$`, cards & NFC mobile pay).
  4. Clear Hours, Directions (`740 Broadway Ave NW, Grand Rapids, MI 49504`), and prominent click-to-call footer.
