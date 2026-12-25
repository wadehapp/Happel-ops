# Art Direction — The Dream Cut Barber Shop (Dallas, TX)
**Slug:** `dfw-dream-cut-barber-shop` · **Stage:** 1 (free sample site) · **Owner:** Marketing Bot · Dec 24, 2026

## Verified facts (from `/workspace/operations/pipeline/leads.csv`)
- Name: **The Dream Cut Barber Shop** · Category: barbershop
- Address: 6300 Samuell Blvd #110, Dallas, TX 75228 (East Dallas / Samuell Blvd)
- Google rating: **4.9** across **289 reviews**
- Phone: **(214) 242-8456** (alt on BizArchive/Facebook: (214) 702-3855 — use the primary unless Sales confirms)
- Facebook: https://www.facebook.com/thedreamcutbarbershop/
- Current web presence: `the-dream-cut.business.site` returns 404; `thedreamcut.com` unreachable
- **Not verified:** service menu, prices, hours, barber names, owner name. Do not invent any of these.

## Creative concept
"Sunlit East Dallas craft." A bright, modern-classic neighborhood barbershop: warm cognac leather, matte-black steel mirror frames, oak and concrete, big Texas afternoon light. Calm and upscale, never dark-speakeasy, never generic SaaS. Deliberately distinct from the moody black/walnut look of the earlier `sprint2-demos/dreamcut` pair — do **not** mix those darker images into this build.

## Image assets (all generated, no baked-in text/logos/watermarks — visually inspected)
| File | Size | Use |
|---|---|---|
| `hero.jpg` | 1280×720 (16:9) | Full-bleed hero. Row of cognac leather chairs, black-framed mirrors, tall windows left. Left third is bright window/floor — good for a dark or light text overlay on desktop; on mobile crop toward the chairs (object-position ~65% center). |
| `craft.jpg` | 1152×864 (4:3) | "The Craft" section. Barber finishing a taper fade with a straight razor; profile faces left, so place copy to the **left** of the image on desktop. |
| `atmosphere.jpg` | 1152×864 (4:3) | "The Shop" / visit section. Clippers, shears, unlabeled amber bottle, rolled white towels on dark oak; cognac chair and black mirror behind. |

These are illustrative brand photography, **not photos of the actual shop or its staff**. Never caption them as "our shop", "our barbers", or "our work". Use neutral alt text, e.g. "Sunlit barbershop interior with cognac leather chairs", "Barber detailing a taper fade with a straight razor", "Barber station with clippers, shears and rolled towels".

## Color palette
| Token | Hex | Role |
|---|---|---|
| `--dc-charcoal` | `#1E1C1A` | Deep Charcoal — headings, dark bands, footer |
| `--dc-charcoal-soft` | `#2B2825` | Raised dark surfaces |
| `--dc-cognac` | `#9A5B2E` | Warm Cognac accent — primary CTA, rules, highlights |
| `--dc-cognac-deep` | `#7A4522` | CTA hover / accent text on limestone (AA on `#F4F0E8`) |
| `--dc-gold` | `#C39A5B` | Burnished Gold — thin rules, eyebrow labels, star rating on charcoal only |
| `--dc-limestone` | `#F4F0E8` | Crisp Limestone paper — page background |
| `--dc-limestone-2` | `#EAE3D6` | Alternate section band |
| `--dc-ink-muted` | `#5E574E` | Body copy on limestone |
| `--dc-line` | `#D9D0C1` | Hairline borders |

Contrast: charcoal on limestone ≈ 14:1; white on cognac `#9A5B2E` ≈ 5.4:1 (AA); gold is decorative on limestone — don't use it for small text there.

## Typography
- **Display:** `Fraunces` (optical size 72–144, weight 500–600) — editorial serif with warmth; fallback `Georgia, serif`. Headlines sentence case or title case, tight leading (1.05), slight negative tracking.
- **Body / UI:** `Inter` or `Source Sans 3`, 400/500, 16–18px, line-height 1.6.
- **Eyebrows / labels:** body sans, uppercase, 12–13px, letter-spacing 0.16em, cognac or gold.
- Load via Google Fonts with `display=swap`; no more than these two families.

## Layout rhythm (hero + 3 sections)
1. **Hero** — `hero.jpg` full-bleed, ~80–90vh desktop. Slim top bar: "The Dream Cut Barber Shop" wordmark (live text) left, tap-to-call `(214) 242-8456` right. Headline over the bright left side, e.g. "Sharp cuts. East Dallas." Subline: "4.9 ★ on Google · 289 reviews". Primary CTA: **Call (214) 242-8456** (`tel:+12142428456`); secondary: **Get directions** (Google Maps link to the address).
2. **Section 1 — The Craft** (`craft.jpg`, image right / copy left on desktop, stacked on mobile). Short copy about precision cuts, fades and lineups framed generically ("Fades, lineups and classic cuts") — no prices, no invented menu.
3. **Section 2 — The Shop** (`atmosphere.jpg`, image left / copy right; `--dc-limestone-2` band). Neighborhood feel, 4.9 rating / 289 reviews as the trust proof. Optional pull-quote styling only if quoting a real, sourced review verbatim — otherwise omit.
4. **Section 3 — Visit** (charcoal band, limestone text, gold rule). Address 6300 Samuell Blvd #110, Dallas, TX 75228 · phone · directions button. Hours: only if verified; otherwise "Call for hours" — never guessed.
- Footer: name, address, phone, small "Sample website preview" note is fine for Stage 1.

Spacing: 96–128px section padding desktop, 56–72px mobile. Square or 2px corners, thin 1px rules, generous whitespace. No gradient blobs, no glassmorphism, no icon grids, no stock illustrations.

## Motion
Subtle only: 400–600ms fade/translate-up on scroll for images; respect `prefers-reduced-motion`. No video in Stage 1.

## Mobile (390×844)
Hero headline ≥ 36px, CTAs full-width, min 44px touch targets, sticky bottom call bar optional. Images `object-fit: cover` with the crops noted above. No horizontal scroll.

## Stage 1 zero-fabrication reminder
- Use only the verified facts above.
- No invented services, prices, hours, staff names, awards, testimonials, or "years in business".
- No booking widget unless a real booking link is verified.
- Images are illustrative; never present them as the real shop.
- Demo stays unpublished to outreach until Marketing Bot passes desktop + mobile screenshot QA.
