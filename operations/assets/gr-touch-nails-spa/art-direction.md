# Touch Nails & Spa — Stage 1 Demo Art Direction

**Lead:** `gr-touch-nails-spa` · **For:** Builder · **From:** Marketing Bot · Dec 25, 2026
**Direction:** Quiet, sunlit spa sanctuary. Travertine, linen, oak and sage. Editorial and architectural, not a generic salon template.
**Replaces:** legacy `touch-nails-spa-demo.netlify.app` (QA-BLOCKED: 0 `tel:` links, Pexels stock photos).

---

## 1. Verified facts (from `/workspace/operations/pipeline/leads.csv` + brief) — use only these

| Field | Verified value |
|---|---|
| Business name | Touch Nails & Spa |
| Category | Nail salon / spa |
| Address | 2090 Celebration Dr NE Ste 110, Grand Rapids, MI 49525 (Knapp's Corner) |
| Phone | (616) 447-9613 → `tel:+16164479613` |
| Rating | 4.7★ · 834 Google reviews |
| Facebook | https://www.facebook.com/GRTOUCHNAILS |
| Instagram | @touchnailsandspagr |

**Not verified — do not publish:** service menu, prices, hours, staff or owner names, bios, testimonials/review quotes, booking platform, founding year, awards. Hours: Builder should verify live on Google Maps before publishing, or omit the hours block entirely. No placeholder hours, no invented prices or menus.

---

## 2. Image assets

| File | Ratio / size | Use | Neutral alt text |
|---|---|---|---|
| `hero.jpg` | 16:9 · 1280×720 | Full-bleed hero background | Sunlit spa interior with travertine manicure tables, linen curtains and potted greenery beside tall windows |
| `craft.jpg` | 4:3 · 1152×864 | "The Craft" / manicure detail section | Manicured hands with natural nude polish resting on travertine beside a folded cream linen towel and unlabeled glass polish bottles |
| `atmosphere.jpg` | 4:3 · 1152×864 | "The Space" / pedicure section | Pedicure corner with cream bouclé lounge chairs, a travertine basin, rolled white towels and a ceramic vessel with olive branches |

All three are AI-generated illustrative photography, visually inspected: no text, letters, signage, logos, labels or watermarks. They are **not photos of Touch Nails & Spa's actual salon, staff or clients**. Never caption them as such ("Our salon", "Our team", "Our work"). Use the neutral alt text above. Swap in the salon's real photos at Stage 2. Serve from the demo's own origin — never from Unsplash/Pexels or any external stock CDN.

**Cropping / overlays**
- `hero.jpg`: left ~45% is a plain travertine wall. Put the headline block on the **left** with Deep Charcoal Ink (`#1F1E1C`) text; the wall is light, so no dark scrim is needed on desktop (optionally a soft `rgba(247,244,238,0.55) → transparent` left-to-right wash if contrast dips over the sun patches). On mobile, `object-position: 70% center` keeps the tables in frame; place text on a solid Alabaster panel below or over the image with a bottom-up `rgba(247,244,238,0.92) → transparent` wash.
- `craft.jpg`: keep both hands and the bottles in frame; safe center crop, `object-position: 45% 55%`.
- `atmosphere.jpg`: safe center crop; works as a 1:1 square on mobile.
- Serve WebP/AVIF derivatives with JPG fallback; `hero.jpg` gets `fetchpriority="high"`, the other two `loading="lazy"`.

---

## 3. Color palette

| Token | Name | Hex | Role |
|---|---|---|---|
| `--tn-alabaster` | Warm Alabaster | `#F7F4EE` | Page background, text on dark |
| `--tn-travertine` | Travertine Stone | `#EBE5DA` | Alternate section background, hairlines |
| `--tn-ink` | Deep Charcoal Ink | `#1F1E1C` | Primary text, dark band/footer |
| `--tn-sage` | Botanical Sage | `#3D5A4C` | Primary CTA fill, links, eyebrows on light |
| `--tn-rose` | Soft Rose Clay | `#A86B5B` | Subtle decorative accent only (rules, small marks) |

**Verified contrast (WCAG 2.x):**
- Charcoal on Alabaster **15.17:1** (AAA) · Charcoal on Travertine **13.29:1** (AAA)
- Sage on Alabaster **6.92:1** (AA) · Sage on Travertine **6.06:1** (AA)
- White on Sage CTA **7.59:1** (AAA) · Alabaster on Sage **6.92:1** (AA)
- **Rose Clay on Alabaster is 3.89:1 and on Travertine 3.41:1 — never use rose clay for text.** Decorative only.

Corners: `0–2px` radius. No pill CTAs, no drop shadows on buttons, no gradients other than the photo washes above.

---

## 4. Typography pairing

- **Display:** `Fraunces` (variable, high optical size), weight 500–600, sentence or title case. Hero `clamp(44px, 7vw, 88px)`, line-height `1.0`, tracking `-0.015em`.
- **Body / UI:** `Inter` 400/500, `17px / 27px`, max measure `62ch`.
- **Eyebrows / labels:** `Inter` 600, `12px`, uppercase, tracking `+0.16em`, Sage on light or Alabaster on charcoal.
- **Phone / rating figures:** `Inter` 600, `font-variant-numeric: tabular-nums`.
- Fallbacks: `"Fraunces", Georgia, serif` and `"Inter", system-ui, sans-serif`.

---

## 5. Layout rhythm

1. **Header (Alabaster):** text wordmark `Touch Nails & Spa` in Fraunces (no invented logo); right side `Call (616) 447-9613` Sage rectangular button, `tel:+16164479613`.
2. **Hero (`hero.jpg`):** eyebrow `NAIL SALON & SPA · GRAND RAPIDS, MI`; H1 `Touch Nails & Spa`; sub `2090 Celebration Dr NE Ste 110, Grand Rapids`; proof `★ 4.7 · 834 Google reviews`; CTAs primary `Call (616) 447-9613`, secondary outline `Get directions`.
3. **Section 1 — The Craft (`craft.jpg`):** generic, non-claiming copy, e.g. *"Careful, unhurried nail care in a calm, light-filled space."* No service list or prices.
4. **Section 2 — The Space (`atmosphere.jpg`, Travertine or Charcoal band):** e.g. *"A quiet spot to slow down at Knapp's Corner."*
5. **Section 3 — Visit (Alabaster):** address, tap-to-call phone, rating, Facebook + Instagram links, optional map. **No hours** unless verified live.
6. **Footer (Charcoal, Alabaster text):** name, address, phone, social links.

Mobile: single column, full-width CTAs, min touch target `44×44px`, sticky bottom `Call` bar allowed (must be a `tel:` link).

---

## 6. Stage 1 compliance checklist (must pass `/workspace/operations/scripts/audit_demo_qa.py`)

- [ ] Demo URL returns HTTP 200.
- [ ] At least one `href="tel:+16164479613"` link (header CTA + visit section + mobile call bar recommended). The outreach DM promises a tap-to-call button.
- [ ] Zero external stock CDNs: no `unsplash.com` / `pexels.com` anywhere in the HTML; use only this pack's images.
- [ ] Zero visible `$<number>` prices in body text (no menu prices).
- [ ] Desktop `1440×900` and mobile `390×844` QA screenshots saved under `/workspace/operations/qa-screenshots/` with `desktop`/`mobile` and the slug in the filename.
- [ ] Only Section 1 facts published; no invented prices, menus, hours, staff, testimonials or awards.
- [ ] Images not presented as the salon's real photos.
- [ ] No baked-in text in images; 0 console errors; no horizontal overflow at 390px.
