# Rayo's Taqueria — Stage 1 Demo Art Direction

**Lead:** `dfw-rayos-taqueria` · **For:** Builder · **From:** Marketing Bot · Dec 25, 2026
**Direction:** Moody, firelit East Dallas taqueria. Dark mesquite and charred wood, crimson birria tones, intimate evening light. Editorial, not a template.

---

## 1. Verified facts (from `/workspace/operations/pipeline/leads.csv`) — use only these

| Field | Verified value |
|---|---|
| Business name | Rayo's Taqueria |
| Category | Restaurant (taqueria) |
| Address | 11411 E NW Hwy Ste 230, Dallas, TX 75218 (East Dallas / White Rock) |
| Phone | (469) 399-0472 · `tel:+14693990472` |
| Rating | 4.7★ · 114 Google reviews |
| Web presence | Facebook `https://www.facebook.com/RayosTaqueria` (Messenger `https://m.me/RayosTaqueria`); existing Netlify demo only, no owned website |

**Not verified — do not publish:** menu items, prices, hours, owner or staff names, testimonials/review quotes, delivery apps, founding year, awards. Note: the Facebook page lists ZIP 75252, which appears to be a typo; use **75218** from `leads.csv`. The pipeline notes call Rayo's a "birria spot", which is why the imagery leans birria, but do not publish a menu or claim specific dishes are served.

---

## 2. Image assets

| File | Ratio / size | Use | Alt text (neutral) |
|---|---|---|---|
| `hero.jpg` | 16:9 · 1280×720 | Full-bleed hero background | Crispy red birria tacos beside a bowl of consomé with cilantro and onion, with lime wedges on dark slate |
| `craft.jpg` | 4:3 · 1152×864 | "On the Plancha" section | Slow-braised beef being ladled onto red-dipped corn tortillas on a hot flat-top griddle |
| `atmosphere.jpg` | 4:3 · 1152×864 | "Visit" / neighborhood section | Evening taqueria counter with amber pendant lights, stoneware plates, limes and bowls of red and green salsa |

All three are AI-generated illustrative photography: no text, letters, logos, signage, menu boards, prices or watermarks (checked visually at full frame and in zoomed 3×2 tile crops). They are **not photos of Rayo's Taqueria's actual restaurant, food or staff**. Never caption them as such ("Our birria", "Our counter"). Use the neutral alt text above. Swap in the restaurant's real photos at Stage 2.

**Cropping / overlays**
- `hero.jpg`: the left ~45% is deep dark slate. Put the headline block on the **left** over a left-to-right gradient `rgba(27,20,17,0.85) → rgba(27,20,17,0.10)`. On mobile, use a bottom-up gradient `rgba(27,20,17,0.92) → transparent` and `object-position: 72% center` so the tacos and consomé stay in frame.
- `craft.jpg`: keep the ladle and tortillas in frame; `object-position: 55% 50%`.
- `atmosphere.jpg`: the salsa tray sits right of center; on mobile use `object-position: 65% center` or a safe center crop.
- Self-host all images from the demo's own origin. Serve WebP/AVIF derivatives with JPG fallback; `hero.jpg` gets `fetchpriority="high"`, the other two `loading="lazy"`.

---

## 3. Color palette

| Token | Name | Hex | Role |
|---|---|---|---|
| `--ry-mesquite` | Deep Mesquite | `#1B1411` | Dark-warm primary hero/band, footer, hero overlay, ink on cream |
| `--ry-adobe` | Charred Adobe | `#261C17` | Secondary dark surface, cards on dark |
| `--ry-cream` | Warm Tortilla Cream | `#F4ECE0` | Light editorial surface, text on dark |
| `--ry-crimson` | Birria Crimson | `#B83324` | Primary CTA fill, small rules, active states |
| `--ry-brass` | Marigold Brass | `#D4963A` | Decorative rules and eyebrow labels **on dark only** |

**Verified contrast (WCAG 2.x):**
- Warm Tortilla Cream on Deep Mesquite **15.52:1** (AAA) · on Charred Adobe **14.21:1** (AAA)
- Deep Mesquite on Warm Tortilla Cream **15.52:1** (AAA) · White on Deep Mesquite **18.19:1** (AAA)
- Birria Crimson text on Warm Tortilla Cream **5.07:1** (AA) · White on Birria Crimson CTA **5.94:1** (AA)
- Marigold Brass on Deep Mesquite **7.12:1** (AAA) · on Charred Adobe **6.52:1** (AA)
- **Marigold Brass on Warm Tortilla Cream is 2.18:1 — never use brass for text on cream.** Decorative lines only.
- **Birria Crimson on Deep Mesquite is 3.06:1 — not for text on dark.** Use it only as a button fill with a white label.

Corners: `0–2px` radius. No pill CTAs, no drop shadows on buttons, no gradients other than the photo scrims above.

---

## 4. Typography pairing

- **Display:** `Fraunces` (variable, high optical size), weight 600. Hero `clamp(44px, 7vw, 88px)`, line-height `0.98`, tracking `-0.015em`.
- **Body / UI:** `Inter` 400/500, `17px / 27px`, max measure `62ch`.
- **Eyebrows / labels:** `Inter` 600, `12px`, uppercase, tracking `+0.16em`, Marigold Brass on dark or Birria Crimson on cream.
- **Phone / rating figures:** `Inter` 600, `font-variant-numeric: tabular-nums`.
- Fallbacks: `"Fraunces", Georgia, serif` and `"Inter", system-ui, sans-serif`. No stock image CDNs.

---

## 5. Layout rhythm

1. **Header (Deep Mesquite or Cream):** wordmark `Rayo's Taqueria` in Fraunces (text only, no invented logo); `Call (469) 399-0472` Birria Crimson button with white label, `tel:+14693990472`.
2. **Hero (`hero.jpg`):** eyebrow `TAQUERIA · EAST DALLAS, TX`; H1 `Rayo's Taqueria`; sub `11411 E NW Hwy Ste 230, Dallas`; proof chip `★ 4.7 · 114 Google reviews`; CTAs `Call (469) 399-0472` + outline `Get directions`.
3. **Section 1 — On the Plancha (`craft.jpg`):** generic, warm copy about slow-braised birria and tortillas crisped on the plancha. No menu items or prices.
4. **Section 2 — Evening Counter (`atmosphere.jpg`, Deep Mesquite band, Cream text):** neighborhood welcome tone for East Dallas / White Rock. No invented history.
5. **Section 3 — Visit (Cream):** address, tap-to-call phone, rating, Facebook link. **No hours, no menu, no prices** unless the owner confirms them.
6. **Footer (Deep Mesquite):** name, address, phone, Facebook. Mobile: sticky bottom `Call` bar allowed, min touch target `44×44px`.

---

## 6. Stage 1 compliance checklist (must pass `/workspace/operations/scripts/audit_demo_qa.py`)

- [ ] Demo URL returns **HTTP 200**.
- [ ] **`tel:` links ≥ 1** (`href="tel:+14693990472"`).
- [ ] **Zero external stock CDNs** — no `unsplash.com` or `pexels.com` anywhere in the HTML; use only this pack's self-hosted images.
- [ ] **Zero visible `$` prices** (`\$\d+` pattern) in body text; no menu with prices.
- [ ] **Desktop `1440×900` + mobile `390×844` QA screenshots** saved under `/workspace/operations/qa-screenshots/` with `desktop`/`mobile` and the slug in the filename.
- [ ] Only verified facts from Section 1 published; no invented menu, prices, hours, staff or testimonials.
- [ ] Generated images not presented as the restaurant's real photos.
