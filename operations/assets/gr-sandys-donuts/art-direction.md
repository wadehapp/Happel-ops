# Sandy's Donuts — Stage 1 Demo Art Direction

**Lead:** `gr-sandys-donuts` · **For:** Builder · **From:** Marketing Bot · Dec 25, 2026
**Direction:** Warm golden-morning neighborhood donut bakery. Buttermilk cream, toasted flour, espresso and cinnamon. Editorial food photography, not a generic restaurant template.
**Replaces:** legacy `sandys-donuts-demo.netlify.app` (QA-BLOCKED: hardcoded unverified menu prices, stock photos).

---

## 1. Verified facts (from `/workspace/operations/pipeline/leads.csv` + brief) — use only these

| Field | Verified value |
|---|---|
| Business name | Sandy's Donuts |
| Category | Donut bakery / restaurant |
| Address | 2040 Leonard St NW, Grand Rapids, MI 49504 (West Side Grand Rapids) |
| Phone | (616) 453-4259 → `tel:+16164534259` |
| Rating | 4.7★ · 963 Google reviews |
| Facebook | https://www.facebook.com/SandysDonutsGR |
| Instagram | https://www.instagram.com/sandysdonuts.gr/ |

**Not verified — do not publish:** donut menu or varieties, prices, hours, staff or owner names, bios, testimonials/review quotes, founding year, awards. `sandysdonuts.com` is a different Sandy's Donuts in Fargo, ND — do not link it.

---

## 2. Image assets

| File | Ratio / size | Use | Neutral alt text |
|---|---|---|---|
| `hero.jpg` | 16:9 · 1280×720 | Full-bleed hero background | Wire cooling racks of glazed, chocolate-frosted and old-fashioned donuts on a wooden bakery counter in golden morning sunlight |
| `craft.jpg` | 4:3 · 1152×864 | "Fresh Daily" / craft section | Baker's hands dipping a golden yeast donut into vanilla glaze over a wire rack on a flour-dusted wooden board |
| `atmosphere.jpg` | 4:3 · 1152×864 | "Morning Stop" section | Two ceramic mugs of black coffee beside a stoneware plate with a glazed twist and a cake donut on a walnut table by a sunlit window |

All three are AI-generated illustrative photography, visually inspected: no text, letters, signage, menu boards, price tags, logos, printed boxes or watermarks. They are **not photos of Sandy's Donuts' actual shop, products or staff**. Never caption them as such ("Our donuts", "Our bakers"). Use the neutral alt text above; do not name specific donut varieties as menu items. Swap in the shop's real photos at Stage 2. Serve from the demo's own origin — never from Unsplash/Pexels or any external stock CDN.

**Cropping / overlays**
- `hero.jpg`: left ~35% is a darker warm shadow (wood shelving, cream tile). Put the headline block on the **left** in Buttermilk Cream (`#FAF4E8`) over a left-to-right scrim `rgba(43,29,20,0.80) → rgba(43,29,20,0.10)`. On mobile, `object-position: 70% center` and a bottom-up scrim `rgba(43,29,20,0.88) → transparent`.
- `craft.jpg`: keep the hands and donut in frame; safe center crop.
- `atmosphere.jpg`: safe center crop; works as a 1:1 square on mobile.
- Serve WebP/AVIF derivatives with JPG fallback; `hero.jpg` gets `fetchpriority="high"`, the other two `loading="lazy"`.

---

## 3. Color palette

| Token | Name | Hex | Role |
|---|---|---|---|
| `--sd-cream` | Buttermilk Cream | `#FAF4E8` | Page background, text on dark |
| `--sd-flour` | Toasted Flour | `#EFE5D3` | Alternate section background, hairlines |
| `--sd-espresso` | Espresso Roast | `#2B1D14` | Primary ink, dark band/footer, hero scrim |
| `--sd-cinnamon` | Cinnamon Glaze | `#A64B2A` | Primary CTA fill, links, eyebrows on light |
| `--sd-honey` | Warm Honey | `#C78A3B` | Decorative accents; text **on espresso only** |

**Verified contrast (WCAG 2.x):**
- Espresso on Cream **14.88:1** (AAA) · Espresso on Flour **13.05:1** (AAA)
- Cinnamon on Cream **5.24:1** (AA) · White on Cinnamon CTA **5.74:1** (AA) · Cream on Cinnamon **5.24:1** (AA)
- **Cinnamon on Flour is 4.59:1 — use espresso text on flour backgrounds, or keep cinnamon text at ≥18.66px bold.**
- Honey on Espresso **5.53:1** (AA). **Honey on Cream is 2.69:1 and on Flour 2.36:1 — never use honey for text on light backgrounds.** Cinnamon on Espresso is 2.84:1 — don't use.

Corners: `0–2px` radius. No pill CTAs, no drop shadows on buttons, no gradients other than the photo scrims above.

---

## 4. Typography pairing

- **Display:** `Fraunces` (variable, high optical size), weight 600, sentence or title case. Hero `clamp(44px, 7vw, 88px)`, line-height `0.98`, tracking `-0.015em`.
- **Body / UI:** `Inter` 400/500, `17px / 27px`, max measure `62ch`.
- **Eyebrows / labels:** `Inter` 600, `12px`, uppercase, tracking `+0.16em`, Cinnamon on cream or Honey on espresso.
- **Phone / rating figures:** `Inter` 600, `font-variant-numeric: tabular-nums`.
- Fallbacks: `"Fraunces", Georgia, serif` and `"Inter", system-ui, sans-serif`.

---

## 5. Layout rhythm

1. **Header (Cream):** text wordmark `Sandy's Donuts` in Fraunces (no invented logo); right side `Call (616) 453-4259` Cinnamon rectangular button, `tel:+16164534259`.
2. **Hero (`hero.jpg`):** eyebrow `DONUT BAKERY · WEST SIDE GRAND RAPIDS`; H1 `Sandy's Donuts`; sub `2040 Leonard St NW, Grand Rapids`; proof `★ 4.7 · 963 Google reviews`; CTAs primary `Call (616) 453-4259`, secondary outline `Get directions`.
3. **Section 1 — Fresh Daily (`craft.jpg`):** generic copy, e.g. *"Fresh donuts, made for early mornings on the West Side."* No menu list, varieties with prices, or prices.
4. **Section 2 — Morning Stop (`atmosphere.jpg`, Espresso band with Cream text):** e.g. *"Coffee and a donut to start the day on Leonard Street NW."*
5. **Section 3 — Visit (Cream):** address, tap-to-call phone, rating, Facebook + Instagram links, optional map. **No hours** unless verified live with the owner.
6. **Footer (Espresso):** name, address, phone, social links.

Mobile: single column, full-width CTAs, min touch target `44×44px`, sticky bottom `Call` bar allowed (must be a `tel:` link).

---

## 6. Stage 1 compliance checklist (must pass `/workspace/operations/scripts/audit_demo_qa.py`)

- [ ] Demo URL returns HTTP 200.
- [ ] At least one `href="tel:+16164534259"` link (header CTA + visit section + mobile call bar recommended).
- [ ] Zero external stock CDNs: no `unsplash.com` / `pexels.com` anywhere in the HTML; use only this pack's images.
- [ ] Zero visible `$<number>` prices in body text (no donut prices, no menu with prices).
- [ ] Desktop `1440×900` and mobile `390×844` QA screenshots saved under `/workspace/operations/qa-screenshots/` with `desktop`/`mobile` and the slug in the filename.
- [ ] Only Section 1 facts published; no invented prices, menus, hours, staff, testimonials or awards.
- [ ] Images not presented as the shop's real photos or products.
- [ ] No baked-in text in images; 0 console errors; no horizontal overflow at 390px.
