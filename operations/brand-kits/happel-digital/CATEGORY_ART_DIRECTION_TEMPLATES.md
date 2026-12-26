# Happel Digital Category Art-Direction & Image-Generation Templates (GPT-6.3 Astra Audit)

- **Generated:** 2026-12-25 21:06 UTC
- **Model:** `gpt-6.3-astra` (batched multimodal audit of 3 category archetypes: Nail Salon, Taqueria, Barbershop)
- **Usage:** `6418` input tokens (`0` cached), `2400` output tokens (`0` reasoning), estimated cost `$0.1473`
- **Scope:** Happel Digital local-business demos and client sites only. Reusable `$0` studio reference alongside `ASTRA_DESIGN_PLAYBOOK.md`.

---

## 1. Archetype Audit (What Works vs. Exact Flaws Spotted in These 6 Screenshots)

### A. Nail Salon (`gr-touch-nails-spa`)

**Verdict: Strongest editorial direction. Preserve the restraint, improve category recognition and conversion density.**

| Viewport | What works | Exact flaw and correction |
|---|---|---|
| Desktop | Travertine wall creates genuine negative space. Charcoal typography, sage CTA and architectural lighting feel cohesive. | Interior reads more like a luxury furniture showroom than a nail salon. Generate recognizable manicure stations with discreet task lamps, hand cushions and coordinated stools. |
| Desktop | Headline stays entirely within the quiet architectural plane. | Small sage eyebrow loses prominence against textured stone. Darken to `#344D41`. Preserve the terracotta accent rule. |
| Mobile | Separate Alabaster content panel eliminates image contrast problems. Both actions remain above the fold. | Approximately half the photograph is empty wall, despite typography moving below it. Crop toward the manicure stations using `object-position: 85% 55%`. |
| Mobile | Full-width sage button establishes clear priority. | Three visible Call buttons compete unnecessarily. Hide the sticky CTA until the inline Call button leaves the viewport. Reduce space below Directions to 32px. |

**Category signature:** Sunlit precision, tactile materials and recognizable manicure equipment. Luxury should come from material quality, not empty expensive interiors.

### B. Taqueria (`gr-taqueria-san-jose`)

**Verdict: Strongest desktop appetite appeal. Weakest mobile image composition.**

| Viewport | What works | Exact flaw and correction |
|---|---|---|
| Desktop | Terracotta plate, lime, cilantro and directional sunlight create immediate appetite appeal. Dark wood supports ivory typography. | Headline extends beyond the specified 45% negative-space boundary toward the plate. Reserve 55% for copy or constrain headline width to 46vw. |
| Desktop | Rust CTA reinforces the food palette. | Outlined review badge resembles a third interactive control. Remove its border unless it links to verified reviews. |
| Mobile | Warm lighting and saturated ingredients survive the portrait crop. | Blurred background and lime wedges dominate the upper half. The actual tacos sit behind the headline, address and rating. Generate a dedicated portrait composition with tacos above the copy. |
| Mobile | Both actions technically fit above the fold. | Directions finishes approximately 15px above the hero boundary, immediately followed by another Call CTA. Shorten the hero, use full-width actions and delay sticky CTA visibility. |

**Category signature:** Food first, location second, action third. The most appetizing ingredient detail must remain unobstructed on both viewports.

### C. Barbershop (`gr-uniquecutz-barbershop`)

**Verdict: Strongest atmospheric storytelling. Highest factual and mobile contrast risk.**

| Viewport | What works | Exact flaw and correction |
|---|---|---|
| Desktop | Repeating leather chairs, walnut, brick and golden storefront light create convincing neighborhood character. | Mirrors, reflections and station equipment remain visible behind both headline lines. Generate a quieter left wall and move reflective surfaces rightward. |
| Desktop | Dark espresso and oxblood distinguish the shop from the salon. | Thin Directions outline competes with chair highlights. Give it a translucent espresso fill and solid ivory border. |
| Mobile | Two-line business name and full-width actions remain legible and comfortably above the fold. | Gold eyebrow crosses illuminated brick and mirror reflections. Replace with ivory and extend the scrim upward. |
| Mobile | Leather chair provides category recognition. | Crop emphasizes brick and mirrors above the fold while the chair is buried beneath copy. Reframe around one complete, recognizable chair. Remove the empty cream strip above the sticky CTA. |

**Critical handoff blocker:** Both screenshots display **4.7 · 398 Google reviews**. The supplied spec verifies **4.8 · 196 reviews from BestProsInTown**. Reconcile against verified evidence or remove the rating. Never substitute review platforms.

**Cross-archetype finding:** All three demos share nearly identical conversion structures. Retain the functional system, but differentiate composition: editorial split panel for nails, food-led photography for taquerias, chair-led environmental portraiture for barbershops.

## 2. Reusable Image-Generation Framing & Negative-Space Rules by Category

Coordinates below are percentages from the image's top-left corner. Focal points identify the primary subject center, not CSS `object-position`.

### Generation matrix

| Category / asset | Camera and lighting | Focal point (X,Y) | Composition requirement |
|---|---|---|---|
| Nails `hero.jpg` | 28mm, eye level, 5° downward, diffused morning daylight | 76%, 56% | Quiet travertine wall across left 50%. Two identifiable manicure stations on right. |
| Nails `craft.jpg` | 85mm macro, 40° downward, soft window light | 52%, 48% | Natural polished fingertips entirely inside central 60%. Linen and stone framing only. |
| Nails `atmosphere.jpg` | 35mm, seated eye level, filtered side light | 58%, 55% | Complete pedicure chair and basin. Preserve chair silhouette and floor contact. |
| Taqueria `hero.jpg` | 50mm, 32° downward, warm directional backlight | 75%, 58% | Dark matte wood across left 55%. Sharp front taco, visible filling, secondary lime accents. |
| Taqueria `craft.jpg` | 50mm, 60° downward, warm grazing light | 50%, 52% | Complete comal rim, visible tortilla texture, controlled steam. |
| Taqueria `atmosphere.jpg` | 35mm, eye level, late afternoon sunlight | 55%, 58% | Adobe textures and dining table. Keep salsa bowls inside central 70%. |
| Barber `hero.jpg` | 35mm, chest height, 5° downward, golden side light | 72%, 55% | One dominant leather chair. Dark uninterrupted left 50%. Windows confined to far right. |
| Barber `craft.jpg` | 85mm, profile angle, soft directional side light | 53%, 45% | Fade transition, clipper blade and working hand fully visible. |
| Barber `atmosphere.jpg` | 50mm, 45° downward, warm practical light | 50%, 50% | Three distinctive tools on walnut. Separate silhouettes, restrained reflections. |

### Mandatory framing contract

- **Desktop hero:** Generate 16:9. Reserve X 8% to 50%, Y 22% to 78% for typography. Extend to X 55% for long restaurant names.
- **Dark mobile hero:** Generate `hero-mobile.jpg` at 4:5 or 9:16 using the same visual brief. Subject center X 50%, Y 26%. Reserve bottom 50% for dark, low-detail copy space.
- **Light mobile hero:** Use a 16:10 image above a solid content panel. Center manicure equipment, not the empty desktop wall.
- **Supporting images:** Generate 4:3 with essential details inside the central 65%. Validate square crops. Keep typography outside these images.
- **Zero-cost fallback:** If a portrait generation is unavailable, crop the existing hero into a shallow image and place typography on a solid category-colored panel. Do not force a landscape image into an unsuitable portrait overlay.

**Append to every generation prompt:**

> Editorial local-business photography. Physically plausible materials, natural imperfections, restrained styling. No lettering, signage, logos, watermarks, artificial HDR, duplicated objects, distorted hands, impossible reflections or distracting highlights inside the designated text-safe zone.

## 3. Color-Token, Contrast & Scrim Standards

### Approved solid-color pairs

Approximate WCAG contrast ratios for solid colors, not measurements of the supplied screenshots.

| Archetype | Foreground | Background | Ratio |
|---|---|---|---:|
| Light Editorial body | `#1F1E1C` | `#F7F4EE` | 15.2:1 |
| Light Editorial eyebrow | `#344D41` | `#F7F4EE` | 8.4:1 |
| Nail CTA | `#FFFFFF` | `#405B4E` | 7.4:1 |
| Taqueria body | `#FFF8ED` | `#231A15` | 16.2:1 |
| Taqueria CTA | `#FFFFFF` | `#AD361D` | 6.3:1 |
| Barbershop body | `#FFF8ED` | `#2A1D15` | 15.4:1 |
| Barbershop CTA | `#FFFFFF` | `#962B1D` | 7.9:1 |

**Acceptance thresholds:** Normal text 4.5:1 minimum, large text 3:1 minimum, essential control boundaries 3:1 minimum. Target 7:1 for addresses, ratings and eyebrows over photography. Test the rendered composite, not just palette tokens.

### Directional scrim recipes

```css
/* Light Editorial desktop */
linear-gradient(90deg,
  rgba(247,244,238,.72) 0%,
  rgba(247,244,238,.55) 40%,
  rgba(247,244,238,0) 65%)

/* Dark Moody desktop */
linear-gradient(90deg,
  rgba(var(--scrim-rgb),.92) 0%,
  rgba(var(--scrim-rgb),.80) 40%,
  rgba(var(--scrim-rgb),.35) 65%,
  rgba(var(--scrim-rgb),.08) 100%)

/* Dark Moody mobile */
linear-gradient(0deg,
  rgba(var(--scrim-rgb),.98) 0%,
  rgba(var(--scrim-rgb),.90) 38%,
  rgba(var(--scrim-rgb),.76) 55%,
  rgba(var(--scrim-rgb),.12) 80%,
  transparent 100%)
```

- Taqueria: `--scrim-rgb: 35,26,21`.
- Barbershop: `--scrim-rgb: 42,29,21`.
- Nails mobile: solid `#F7F4EE` copy panel. No photographic text overlay.
- Dark secondary CTA: ivory border, espresso fill at 70% opacity.
- If contrast fails, strengthen the local scrim or move copy onto a solid panel. Never darken the entire food or chair photograph to rescue one text line.

## 4. Drop-In `art-direction.md` Template Upgrade & 8-Point Zero-Cost Pre-Handoff Checklist

### Required template addition

```md
## Composition and conversion contract

Archetype:
Category recognition object:
Distinctive material and lighting signature:
Forbidden visual clichés:

### Image framing
Asset filename:
Aspect ratio:
Lens / camera height / angle:
Lighting direction:
Primary subject:
Focal point X%, Y%:
Desktop text-safe rectangle:
Mobile text-safe rectangle:
Desktop object-position:
Mobile object-position:
Protected crop details:
Mobile fallback composition:
Neutral alt text:
Illustrative image disclosure:

### Contrast
Body foreground / background / ratio:
Eyebrow
