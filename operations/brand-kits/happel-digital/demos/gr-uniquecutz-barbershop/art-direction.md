# UniqueCutz Barbershop — Stage 1 Demo Art Direction

**Lead:** `gr-uniquecutz-barbershop` · **For:** Builder · **From:** Marketing Bot · Dec 24, 2026
**Direction:** Warm Midwest neighborhood barbershop. Editorial, grounded, real. No generic SaaS template look.

---

## 1. Verified facts (from `/workspace/operations/pipeline/leads.csv`) — use only these

| Field | Verified value |
|---|---|
| Business name | UniqueCutz Barbershop |
| Category | Barbershop |
| Address | 144 Burton St SW, Grand Rapids, MI 49507 |
| Phone | (616) 808-5962 |
| Rating | 4.8 across 196 reviews (source: BestProsInTown) |
| Web presence | Facebook (`facebook.com/UniqueCutz12`) and Instagram (`instagram.com/uniquecutzbarbershop`) only; no owned website listed |

**Not verified — do not publish:** services/menu, prices, hours, owner or barber names, staff bios, testimonials/review quotes, booking platform, founding year, awards. `uniquecutz.com` is unconfirmed as this shop; `uniquecutzbarbershop.com` is a different shop in Margate. Do not link either.

---

## 2. Image assets

| File | Ratio / size | Use | Alt text |
|---|---|---|---|
| `hero.jpg` | 16:9 · 1280×720 | Full-bleed hero background | Warm neighborhood barbershop interior with black leather barber chairs, walnut stations and exposed brick in golden afternoon light |
| `craft.jpg` | 4:3 · 1152×864 | "The Craft" section | Barber shaping a clean skin fade with cordless clippers |
| `atmosphere.jpg` | 4:3 · 1152×864 | "The Shop" / station detail section | Barbershop station with matte black clippers, shears, boar-bristle brush and rolled white towels on a walnut counter |

All three are AI-generated illustrative photography: no text, logos, signage or watermarks (checked visually, including zoomed crops of hands, frames and mirrors). They are **not photos of UniqueCutz's actual shop, staff or clients**. Never caption them as such ("Our shop", "Meet our barbers", "Our work"). Use neutral alt text as above. Swap in the shop's real photos at Stage 2.

**Cropping / overlays**
- `hero.jpg`: the right third is bright storefront glass. Put the headline block on the **left** (darker brick/walnut side) over a left-to-right gradient `rgba(42,29,21,0.82) → rgba(42,29,21,0.15)`. On mobile, use a bottom-up gradient `rgba(42,29,21,0.88) → transparent` and `object-position: 35% center`.
- `craft.jpg`: keep the barber's hands and the fade line in frame; avoid cropping tighter than `object-position: 55% 45%`.
- `atmosphere.jpg`: safe center crop; works as a 1:1 square on mobile.
- Serve WebP/AVIF derivatives with JPG fallback; `hero.jpg` gets `fetchpriority="high"`, the other two `loading="lazy"`.

---

## 3. Color palette

| Token | Name | Hex | Role |
|---|---|---|---|
| `--uc-espresso` | Warm Espresso | `#2A1D15` | Dark sections, footer, hero overlay, primary ink on cream |
| `--uc-walnut` | Walnut | `#5C3A26` | Secondary dark surface, card borders on dark, headings accent |
| `--uc-brick` | Heritage Brick | `#96281B` | Primary CTA fill, small rules, active states |
| `--uc-brass` | Brass | `#B08D57` | Decorative rules, eyebrow labels **on espresso only** |
| `--uc-brass-light` | Light Brass | `#C9A46A` | Eyebrow/labels on espresso where more lift is needed |
| `--uc-cream` | Warm Cream | `#F7F1E6` | Page paper background, text on dark |
| `--uc-sand` | Sand Rule | `#E3D6C3` | 1px hairlines on cream |
| `--uc-muted` | Warm Taupe | `#6E5A48` | Muted body text on cream |

**Verified contrast (WCAG 2.x):**
- Espresso on Cream **14.54:1** (AAA) · Walnut on Cream **8.94:1** (AAA)
- Heritage Brick text on Cream **7.14:1** (AAA) · White on Heritage Brick CTA **8.03:1** (AAA)
- Brass on Espresso **5.29:1** (AA) · Light Brass on Espresso **7.01:1** (AAA) · Taupe on Cream **5.80:1** (AA)
- **Brass on Cream is 2.75:1 — never use brass for text on cream.** Decorative lines only.

Corners: `0–2px` radius. No drop shadows on buttons, no pill CTAs, no gradients other than the photo scrims above.

---

## 4. Typography pairing

- **Display:** `Fraunces` (variable, optical size high), weight 600, sentence case or title case. Editorial serif with warmth; feels like a neighborhood shop, not a tech startup. Hero `clamp(44px, 7vw, 88px)`, line-height `0.98`, tracking `-0.015em`.
- **Body / UI:** `Inter` 400/500, `17px / 27px`, max measure `62ch`.
- **Eyebrows / labels:** `Inter` 600, `12px`, uppercase, tracking `+0.16em`, Brass on espresso or Heritage Brick on cream.
- **Phone number / rating figures:** `Inter` 600 with `font-variant-numeric: tabular-nums`.
- Fallback stacks: `"Fraunces", Georgia, serif` and `"Inter", system-ui, sans-serif`.

---

## 5. Layout rhythm — hero + 3 sections

1. **Header (64px, Cream):** wordmark `UniqueCutz Barbershop` set in Fraunces (text only, no invented logo), right side `Call (616) 808-5962` as a Heritage Brick rectangular button, `tel:+16168085962`.
2. **Hero (full-bleed `hero.jpg`, ~88vh desktop / ~78vh mobile):**
   - Eyebrow: `BARBERSHOP · GRAND RAPIDS, MI`
   - H1: `UniqueCutz Barbershop`
   - Sub: `144 Burton St SW, Grand Rapids`
   - Proof chip: `★ 4.8 · 196 reviews`
   - CTAs: primary `Call (616) 808-5962`, secondary outline `Get directions` (Google Maps link to the verified address).
3. **Section 1 — The Craft (`craft.jpg`, image left / text right on desktop, stacked on mobile):** short, generic craft copy about fades and clean cuts with no claims about specific services, prices or staff. Example: *"Clean lines, sharp fades, and time taken on every cut."*
4. **Section 2 — The Shop (`atmosphere.jpg`, text left / image right, Walnut or Espresso band with Cream text):** neighborhood welcome tone, no invented history. Example: *"A neighborhood barbershop on Burton Street SW."*
5. **Section 3 — Visit (Cream):** address, tap-to-call phone, rating, links to the shop's Facebook and Instagram. Optional embedded map. **No hours** unless the owner confirms them.
6. **Footer (Espresso):** name, address, phone, social links. Small Happel Digital sample-site note only if the standing demo convention requires it.

**Mobile:** single column, CTAs full-width, min touch target `44×44px`, sticky bottom `Call` bar allowed.

---

## 6. Stage 1 zero-fabrication reminder

- Publish only the verified facts in Section 1.
- No invented prices, hours, services list, staff names, testimonials, "years in business", or awards. If a section needs that content, leave a clearly marked placeholder for the owner (e.g. *"Services & prices — confirm with owner"*) that is hidden on the public demo, or omit the section.
- Do not present generated images as the shop's real photos or people.
- Demo stays private/unlisted until Marketing Bot's desktop + mobile screenshot QA passes.
