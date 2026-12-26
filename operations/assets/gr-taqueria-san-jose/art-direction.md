# Taqueria San Jose — Stage 1 Demo Art Direction

**Lead:** `gr-taqueria-san-jose` · **For:** Builder · **From:** Marketing Bot · Dec 25, 2026
**Direction:** Warm, sunlit Grand Rapids neighborhood taqueria. Editorial food photography, adobe and terracotta tones, grounded and real. No generic template look, no stock-photo feel.

---

## 1. Verified facts (from `/workspace/operations/pipeline/leads.csv`) — use only these

| Field | Verified value |
|---|---|
| Business name | Taqueria San Jose |
| Category | Restaurant (taqueria) |
| Address | 1338 S Division Ave, Grand Rapids, MI 49507 |
| Phone | (616) 284-2297 · `tel:+16162842297` |
| Alt phone | (616) 805-3370 · `tel:+16168053370` |
| Rating | 4.6★ · 312 Google reviews |
| Owners | Juan & Gaby Barajas |
| Status | Reopened June 2025 |
| Web presence | Facebook `https://www.facebook.com/profile.php?id=61553746714197` (Messenger `https://m.me/61553746714197`); no owned website |

**Not verified — do not publish:** menu items, prices, hours, staff bios beyond the owner names above, testimonials/review quotes, delivery apps, founding year, awards. Do not describe the generated images as specific dishes the restaurant serves or sells.

---

## 2. Image assets

| File | Ratio / size | Use | Alt text (neutral) |
|---|---|---|---|
| `hero.jpg` | 16:9 · 1280×720 | Full-bleed hero background | Carne asada tacos with diced onion and cilantro on a terracotta plate, with lime wedges on a dark wood table |
| `craft.jpg` | 4:3 · 1152×864 | "From the Comal" section | Corn tortillas warming on a cast-iron comal with roasted chiles and charred scallions |
| `atmosphere.jpg` | 4:3 · 1152×864 | "Visit" / neighborhood section | Sunlit taqueria dining corner with lime-washed walls, terracotta tile and bowls of red and green salsa on a wood table |

All three are AI-generated illustrative photography: no text, letters, logos, signage, menu boards, prices or watermarks (checked visually at full frame and in zoomed 3×2 tile crops). They are **not photos of Taqueria San Jose's actual restaurant, food, owners or staff**. Never caption them as such ("Our kitchen", "Our tacos", "Meet Juan & Gaby"). Use the neutral alt text above. Swap in the restaurant's real photos at Stage 2.

**Cropping / overlays**
- `hero.jpg`: the left ~45% is dark, empty wood. Put the headline block on the **left** over a left-to-right gradient `rgba(35,26,21,0.85) → rgba(35,26,21,0.10)`. On mobile, use a bottom-up gradient `rgba(35,26,21,0.90) → transparent` and `object-position: 70% center` so the tacos stay in frame.
- `craft.jpg`: keep the tortillas and comal rim in frame; safe center crop, `object-position: 50% 55%`.
- `atmosphere.jpg`: safe center crop; the salsa bowls sit lower-left, so avoid cropping the bottom on mobile.
- Self-host all images from the demo's own origin. Serve WebP/AVIF derivatives with JPG fallback; `hero.jpg` gets `fetchpriority="high"`, the other two `loading="lazy"`.

---

## 3. Color palette

| Token | Name | Hex | Role |
|---|---|---|---|
| `--sj-cream` | Warm Adobe Cream | `#F8F2E7` | Page paper background, text on dark |
| `--sj-clay` | Sunbaked Clay | `#EDE3D2` | Alternate light section surface, card fill |
| `--sj-comal` | Roasted Comal | `#231A15` | Ink / primary text, dark bands, footer, hero overlay |
| `--sj-terracotta` | Terracotta Chile | `#B43E24` | Primary CTA fill, small rules, active states |
| `--sj-agave` | Agave Green | `#2F5D46` | Secondary accent, eyebrow labels on cream, secondary links |

**Verified contrast (WCAG 2.x):**
- Roasted Comal on Adobe Cream **15.32:1** (AAA) · Roasted Comal on Sunbaked Clay **13.43:1** (AAA)
- Adobe Cream on Roasted Comal **15.32:1** (AAA) · White on Roasted Comal **17.07:1** (AAA)
- Terracotta Chile text on Adobe Cream **5.16:1** (AA) · White on Terracotta Chile CTA **5.75:1** (AA)
- Agave Green on Adobe Cream **6.79:1** (AA) · Agave Green on Sunbaked Clay **5.95:1** (AA) · White on Agave Green **7.57:1** (AAA)
- **Terracotta Chile on Sunbaked Clay is 4.52:1 — large text (≥24px, or ≥18.66px bold) only; use Roasted Comal for body text on clay.**
- **Terracotta Chile on Roasted Comal is 2.97:1 and Agave Green on Roasted Comal is 2.26:1 — never use either for text on the dark band.** On dark, use Adobe Cream text; terracotta only as a button fill with white label.

Corners: `0–2px` radius. No pill CTAs, no drop shadows on buttons, no gradients other than the photo scrims above.

---

## 4. Typography pairing

- **Display:** `Fraunces` (variable, high optical size), weight 600. Hero `clamp(44px, 7vw, 88px)`, line-height `0.98`, tracking `-0.015em`.
- **Body / UI:** `Inter` 400/500, `17px / 27px`, max measure `62ch`.
- **Eyebrows / labels:** `Inter` 600, `12px`, uppercase, tracking `+0.16em`, Agave Green on cream or Adobe Cream on dark.
- **Phone / rating figures:** `Inter` 600, `font-variant-numeric: tabular-nums`.
- Fallbacks: `"Fraunces", Georgia, serif` and `"Inter", system-ui, sans-serif`. Self-host or load via Google Fonts CSS only; no stock image CDNs.

---

## 5. Layout rhythm

1. **Header (Cream):** wordmark `Taqueria San Jose` in Fraunces (text only, no invented logo); right side `Call (616) 284-2297` Terracotta button, `tel:+16162842297`.
2. **Hero (`hero.jpg`):** eyebrow `TAQUERIA · GRAND RAPIDS, MI`; H1 `Taqueria San Jose`; sub `1338 S Division Ave, Grand Rapids`; proof chip `★ 4.6 · 312 Google reviews`; CTAs `Call (616) 284-2297` + outline `Get directions` (Maps link to the verified address).
3. **Section 1 — From the Comal (`craft.jpg`):** generic, warm copy about handmade tortillas and cooking on the comal. No menu items or prices.
4. **Section 2 — Neighborhood (`atmosphere.jpg`, Roasted Comal band, Adobe Cream text):** `Reopened June 2025` and `Owned by Juan & Gaby Barajas` are verified and may be used; no invented history.
5. **Section 3 — Visit (Cream):** address, tap-to-call primary and alt phone, rating, Facebook link. **No hours, no menu, no prices** unless the owners confirm them.
6. **Footer (Roasted Comal):** name, address, phone, Facebook. Mobile: sticky bottom `Call` bar allowed, min touch target `44×44px`.

---

## 6. Stage 1 compliance checklist (must pass `/workspace/operations/scripts/audit_demo_qa.py`)

- [ ] Demo URL returns **HTTP 200**.
- [ ] **`tel:` links ≥ 1** (`href="tel:+16162842297"`; alt `tel:+16168053370` optional).
- [ ] **Zero external stock CDNs** — no `unsplash.com` or `pexels.com` anywhere in the HTML; use only this pack's self-hosted images.
- [ ] **Zero visible `$` prices** (`\$\d+` pattern) in body text; no menu with prices.
- [ ] **Desktop `1440×900` + mobile `390×844` QA screenshots** saved under `/workspace/operations/qa-screenshots/` with `desktop`/`mobile` and the slug in the filename.
- [ ] Only verified facts from Section 1 published; no invented menu, prices, hours, staff or testimonials.
- [ ] Generated images not presented as the restaurant's real photos.
