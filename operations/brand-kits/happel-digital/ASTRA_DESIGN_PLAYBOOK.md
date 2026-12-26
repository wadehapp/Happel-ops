SCOPE: Happel Digital local-business demos and client websites ONLY. Do NOT treat as global baseline rules for internal tools, dashboards, or other ARTEX Data ventures.

# Happel Digital Website Design Playbook (from GPT-6.3 Astra)

**Scope:** Happel Digital local-business demos and client websites only. Applies to salons, nail bars, restaurants, taquerias, bakeries, donut shops, barbershops, bars, and home services. Does not apply to dashboards, internal tools, software products, or unrelated ventures.

**Design objective:** Make every website feel commissioned for one specific business. The photography, typography, composition, and color should communicate the character of that business before the visitor reads a paragraph.

Build an editorial experience with a clear commercial purpose. Do not build a generic conversion template and decorate it afterward.

## What changed between the two Lush Nail Bar versions

- **The photograph became the architecture.** The earlier version confines an excellent interior photograph to the right 54% of the viewport. The winning version lets the interior fill the entire width. The emerald wall, pendant lights, marble counter, and plants become part of the composition rather than an image beside a sales pitch.
- **The business name became the dominant visual element.** The earlier version uses a relatively small, heavy serif heading. The winning version uses approximately 153px display typography at 1440px, with contrasting roman and italic letterforms. The name functions as a visual identity.
- **The masthead became a designed component.** The earlier version has a small rectangular brand marker, compact business name, and phone button. The winning version introduces a distinctive stacked wordmark, centered navigation, generous horizontal spacing, and a restrained phone action.
- **Information stopped competing for attention.** The earlier hero places a category label, headline, bordered review badge, street address, and two buttons together. The winning hero separates identity, action, and supporting evidence into distinct visual zones. The rating moves to the bottom edge, and the address moves to Visit.
- **The mobile layout received its own composition.** At 390px, the winning version preserves the pendant lights, green wall, manicure counter, and chairs. The complete business name remains readable, the review information stacks cleanly, and only one Call button appears.
- **The page establishes a visual rhythm immediately.** At both desktop and mobile sizes, the first viewport reveals the beginning of the next section. The warm neutral surface and deliberate whitespace signal that the visitor is entering a considered editorial sequence.

The lesson is not that every business needs a centered photographic hero. The lesson is that **photography determines composition, typography establishes identity, and actions follow a deliberate hierarchy.**

---

## 0. Binary Render Gate & Anti-Generic Checks (On-Demand, Happel Digital Sites Only)

Apply these concrete, testable checks on every Happel Digital demo or client site (loaded only for website builds, never as global bot rules):

### A. 5-Point Binary Render Gate (Verify Rendered `1440px` Desktop & `390px` Mobile)
1. **Zero horizontal overflow** at `1440px` or `390px`.
2. **Zero text overlap or clipping** across hero, nav, and cards.
3. **Primary CTA visible above the fold** at `1440 x 900`.
4. **At most ONE filled primary button** on the first screen.
5. **Strict token lock:** Every color, font size, and spacing value comes from the site's locked two-font and color token system (no ad hoc colors or drifting sizes).

### B. 6 Concrete Anti-Generic Design Checks
1. **Local-specific copy first:** Lead with verifiable facts only this business can say (exact street/neighborhood, founding year, signature item, real hours) instead of interchangeable filler phrases.
2. **No nested-card clutter:** Avoid cards inside cards, pill-bordered uppercase eyebrow tags, left-colored accent borders on text boxes, heavy drop shadows, and gratuitous 3-stat counter strips.
3. **One dominant focal point per screen:** Let the real photograph and clear business name carry the viewport instead of competing gradients and buttons.
4. **Clean iconography:** Zero decorative emojis, never put icons on every button, and commit to at most one uniform icon weight.
5. **Disciplined typography & punctuation:** No random faint uppercase monospace labels and zero em dashes or en dashes.
6. **Real photos + Messenger preview card:** Use vetted real photos from the business's public Facebook Page or site first (AI imagery strictly as fallback), and set a real `1200x630` `og:image` from the shop's own hero photo plus static/SSR HTML text so Touch 1 Facebook Messenger link previews render sharp instead of a blank grey box.

---

## 1. Visual Hierarchy and Hero Architecture

### 1.1 Choose the hero before writing the layout

Inspect the available photography first. Select the hero architecture based on the image, business category, and customer's primary intent.

| Condition | Architecture |
|---|---|
| Exceptional interior with depth, recognizable materials, and usable negative space | Full-bleed photographic hero |
| Strong food, product, or craft photograph with a controllable focal point | Full-bleed or asymmetric photographic hero |
| Busy image with no reliable text-safe region | Split hero |
| Subject occupies the center and must remain unobstructed | Split hero or offset text alignment |
| Service business where visitors need immediate clarity about the work performed | Split hero with direct service proposition |
| Weak, unrelated, or unverified photography | Replace photography before committing to the layout |

Prefer full-bleed when the atmosphere of the place is a primary selling point. Prefer split when the visitor needs to understand a service quickly or when overlaying text would compromise the photograph.

**A split hero is not inherently generic.** It becomes generic when its columns, typography, copy length, badges, and buttons could be transferred unchanged to another business.

For split heroes:

- Start with `44fr 56fr` or `42fr 58fr`.
- Give the photograph the larger column unless the business requires substantial explanatory content.
- Limit the copy block to `480px`.
- Use one dominant action and one quieter text link.
- Avoid surrounding every piece of information with borders or pills.
- Stack at `740px`, or earlier if the heading becomes cramped.

### 1.2 Establish one primary reading path

The visitor should process the hero in this order:

1. Business identity or primary service.
2. Category and location.
3. The next useful action.
4. Verified supporting evidence.
5. Secondary navigation and controls.

For an atmospheric business, use this structure:

```text
MASTHEAD
Wordmark             Navigation             Phone

HERO
                     Location
                   Business name
                     Category
                    Primary CTA

Verified rating                      Photo controls
```

Keep the street address, opening hours, extensive service descriptions, and secondary contact details below the hero unless they are essential to the customer's immediate decision.

A restaurant may prioritize its menu. A home service provider may prioritize calling. A nail salon may prioritize planning a visit or booking.

### 1.3 Establish the page grid

Use shared layout tokens throughout the site.

```css
:root {
  --gutter: clamp(24px, 5.55vw, 110px);
  --page-max: 1500px;
  --editorial-max: 1370px;
  --contact-max: 1120px;
  --ease: cubic-bezier(.22, .61, .36, 1);
}

*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
}

.wrap {
  width: min(
    calc(100% - var(--gutter) * 2),
    var(--page-max)
  );
  margin-inline: auto;
}

@media (max-width: 740px) {
  :root {
    --gutter: clamp(22px, 6vw, 40px);
  }
}

@media (max-width: 350px) {
  :root {
    --gutter: 18px;
  }
}
```

At 1440px, the default gutter is approximately 80px. At 390px, it is approximately 23px.

Align the masthead, hero metadata, editorial sections, and footer to the same outer grid. Intentional full-bleed photographs are the primary exception.

### 1.4 Size the masthead intentionally

| Element | Desktop | Mobile |
|---|---:|---:|
| Masthead minimum height | 98px | 79px |
| Display wordmark | 40px to 48px | 34px to 41px |
| Navigation text | 14px | 14px to 16px |
| Navigation gap | 30px to 62px | 12px to 24px |
| Phone action height | 47px to 52px | 44px minimum |
| Menu target | Not required | 44px minimum |

Use `grid-template-columns: 1fr auto 1fr` for a centered desktop navigation. Place the wordmark at the start and the action at the end.

Do not construct a fake logo from an arbitrary colored square, generic icon, and business name. Use the authentic logo when available. Otherwise create a deliberate typographic wordmark.

### 1.5 Hero height

Use `min-height`, never a fixed viewport height that clips content when text wraps.

```css
.hero {
  position: relative;
  display: grid;
  isolation: isolate;
  min-height: clamp(570px, 73svh, 850px);
  overflow: hidden;
  background: var(--anchor-dark);
  color: var(--on-dark);
}

.hero-content {
  position: relative;
  align-self: center;
  justify-self: center;
  width: min(calc(100% - 40px), 1300px);
  padding-block: 80px 116px;
  text-align: center;
}

@media (min-width: 1800px) {
  .hero {
    min-height: min(48vw, 1030px);
  }
}

@media (max-width: 740px) {
  .hero {
    min-height: clamp(540px, 71svh, 720px);
  }

  .hero-content {
    padding-block: 62px 100px;
  }
}

@media (max-width: 480px) {
  .hero {
    min-height: clamp(555px, 72svh, 685px);
  }

  .hero-content {
    width: calc(100% - 26px);
  }
}
```

Reference behavior:

| Viewport | Hero minimum | Masthead | Combined |
|---|---:|---:|---:|
| 1440 × 900 | 657px | 98px | 755px |
| 1280 × 720 | 570px | 98px | 668px |
| 390 × 844 | 608px | 79px | 687px |

Use `svh` because mobile browser chrome changes the visible viewport. The composition should remain stable while scrolling.

Do not force every hero to occupy `100vh`. A visible continuation of the page encourages exploration.

### 1.6 Focal-point photography

Never assume `object-position: center` is correct.

For every hero photograph:

1. Identify the essential subject.
2. Locate its center as percentages of the original image width and height.
3. Identify the complete subject boundary, not just its center.
4. Choose an initial `object-position`.
5. Inspect the rendered crop at desktop, tablet, and mobile sizes.
6. Adjust each breakpoint independently.

```css
.hero-photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--focus-desktop, 50% 50%);
  z-index: -3;
}

@media (max-width: 740px) {
  .hero-photo {
    object-position: var(--focus-mobile, 50% 50%);
  }
}
```

Example starting positions:

| Subject | Desktop | Mobile |
|---|---|---|
| Lush manicure interior | `51% 54%` | `51% 50%` |
| Food concentrated on the right | `57% 55%` | `72% 52%` |
| Barber working left of center | `43% 48%` | `34% 46%` |
| Pint glass in lower center | `50% 58%` | `50% 68%` |

These are starting values, not universal presets.

**Understand the crop mathematically.** For an image of width `W` and height `H` inside a container `Cw × Ch`:

```text
scale = max(Cw / W, Ch / H)

visible source width  = Cw / scale
visible source height = Ch / scale

source crop left = (W - visible source width) × positionX
source crop top  = (H - visible source height) × positionY
```

Use positions as fractions from `0` to `1`.

A 1280 × 720 photograph covering a 390 × 608 hero exposes approximately 462 source pixels horizontally, only 36% of the original width. A visually successful desktop image can therefore fail completely on mobile.

**Portrait crop acceptance criteria:**

- A drink retains its rim and recognizable body.
- A food image shows the actual dish, not just garnishes or table texture.
- A haircut image retains the subject's head and relevant working area.
- An interior retains recognizable furniture, equipment, or architectural features.
- A home service image shows the work, equipment, or finished result.

If the subject cannot survive the crop, provide an art-directed mobile source using `<picture>`. Do not compensate with an increasingly aggressive overlay.

### 1.7 Hero headline scale

For short business names:

```css
.hero h1 {
  margin: 15px 0 8px;
  font-family: var(--display);
  font-size: clamp(94px, 10.65vw, 184px);
  font-weight: 400;
  line-height: 1.04;
  letter-spacing: -.052em;
  text-wrap: balance;
}

@media (max-width: 740px) {
  .hero h1 {
    font-size: clamp(58px, 13.8vw, 103px);
    margin: 20px 0 14px;
  }
}

@media (max-width: 480px) {
  .hero h1 {
    font-size: clamp(55px, 15.3vw, 74px);
  }
}

@media (max-width: 350px) {
  .hero h1 {
    font-size: 15vw;
  }
}
```

For longer business names or service propositions, start with:

```css
.hero h1.is-long {
  max-width: 15ch;
  margin-inline: auto;
  font-size: clamp(58px, 7.6vw, 122px);
  line-height: 1.03;
}

@media (max-width: 740px) {
  .hero h1.is-long {
    font-size: clamp(40px, 10.8vw, 70px);
  }
}
```

Use a maximum of two headline lines on desktop and three on mobile. Prefer two balanced lines over one undersized line.

### 1.8 Scrims and overlays

Use a combination of vertical and radial gradients. Darken the regions behind typography and bottom metadata without flattening the entire image.

```css
.hero-shade {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background:
    linear-gradient(
      180deg,
      rgb(0 0 0 / .13) 0%,
      rgb(0 0 0 / .12) 22%,
      rgb(0 0 0 / .23) 60%,
      rgb(0 0 0 / .12) 72%,
      rgb(0 0 0 / .64) 100%
    ),
    radial-gradient(
      ellipse 58% 70% at 50% 48%,
      rgb(0 0 0 / .45),
      rgb(0 0 0 / .16) 75%,
      rgb(0 0 0 / .09)
    );
}
```

On mobile, widen the radial gradient to approximately `86% 47%` and increase the bottom gradient opacity to `.72` when metadata overlaps bright photography.

Tint the scrim slightly toward the business's anchor color when appropriate.

**Contrast is measured against the actual composited photograph**, not the declared overlay color. Check the brightest pixels behind each text region on every slide.

Target:

- Hero headline: at least `3:1`, preferably `4.5:1`.
- Category, location, ratings, and controls: at least `4.5:1`.
- Small uppercase metadata: preferably `7:1`.

A text shadow is supplementary. It cannot substitute for sufficient contrast.

### 1.9 Hero metadata and controls

Place verified ratings at the bottom left and image navigation at the bottom right.

- Desktop bottom offset: `34px`.
- Mobile bottom offset: `25px` to `26px`.
- Desktop circular controls: `46px`.
- Mobile circular controls: `44px`.
- Rating stars: `16px` desktop, `14px` mobile.
- Rating count: `13px` desktop, `12px` mobile.
- Hide numeric slide counters below `480px`.

Use a carousel only when at least two photographs genuinely improve the presentation. Prefer manual navigation. Do not introduce automatic rotation by default.

If ratings are unavailable, remove the rating component entirely. Never fabricate social proof to balance a composition.

---

## 2. Typography and Editorial Craft

### 2.1 Select type for the business

Use one expressive display family and one clean working sans. Two families are sufficient.

| Category | Display family | Working sans |
|---|---|---|
| Nail bars and refined salons | Cormorant Garamond | DM Sans |
| Contemporary restaurants | Fraunces | Manrope |
| Traditional taquerias | Alegreya | Source Sans 3 |
| Bakeries and donut shops | Fraunces | DM Sans |
| Traditional barbershops | Oswald | IBM Plex Sans |
| Contemporary barbershops | Archivo Black | Manrope |
| Neighborhood bars | Libre Baskerville | Work Sans |
| Home services | Barlow Condensed | Inter |

These are starting pairings. Existing brand typography takes precedence when suitable.

Do not give every business a luxury fashion serif. A barbershop can be editorial through condensed typography, strong alignment, and documentary photography.

Load the actual weights and italic styles used. Avoid browser-generated fake italics and synthetic bold.

### 2.2 Type scale

| Element | Size | Weight | Line height | Tracking |
|---|---|---:|---:|---:|
| Display H1 | `clamp(94px, 10.65vw, 184px)` | 400 | 1.04 | `-.052em` |
| Editorial H2 | `clamp(53px, 5.35vw, 88px)` | 400 | 1.01 | `-.045em` |
| Visit H2 | `clamp(60px, 6.2vw, 100px)` | 400 | 1.02 | `-.045em` |
| H3 | `clamp(25px, 2.3vw, 36px)` | 500 | 1.18 | `-.018em` |
| Body | `clamp(16px, 1.17vw, 18px)` | 400 | 1.75 | `0` |
| Navigation | `14px` | 500 | 1.4 | `.015em` |
| Eyebrow | `11px` | 550 | 1.5 | `.21em` |
| Button | `14px` | 550 | 1.3 | `0` |
| Footer | `13px` | 450 | 1.6 | `.02em` |

These display values are calibrated for a high-contrast serif. For heavier slab, condensed, or geometric faces, reduce negative tracking to `-.015em` through `-.035em` and begin with 75% to 90% of the serif size.

```css
h1, h2, h3, p, figure {
  margin: 0;
}

h1, h2, h3 {
  font-family: var(--display);
  text-wrap: balance;
}

p {
  font-family: var(--sans);
  text-wrap: pretty;
}

.story-copy {
  max-width: 435px;
}

.story-copy p {
  max-width: min(385px, 52ch);
  font-size: clamp(16px, 1.17vw, 18px);
  line-height: 1.8;
}
```

Use `45ch` to `65ch` for general reading text. Editorial descriptions can be narrower, approximately `35ch` to `48ch`.

Do not stretch a two-sentence paragraph across an entire desktop container.

### 2.3 Italic accents

Use italics as an intentional change of voice within a display heading.

```html
<h1>Lush <em>Nail Bar</em></h1>
<h2>A little room<br>to <em>unwind.</em></h2>
```

Rules:

- Emphasize one meaningful word or phrase.
- Use the real italic font file.
- Preserve the surrounding heading's weight unless contrast is intentional.
- Do not italicize every heading automatically.
- Do not combine italics, gradients, underlines, and accent colors on the same phrase.
- Omit italic treatment when the type family or business identity does not support it.

### 2.4 Eyebrows and editorial details

Use eyebrows to establish context, not to repeat the heading.

```css
.eyebrow {
  font-family: var(--sans);
  font-size: 11px;
  font-weight: 550;
  line-height: 1.5;
  letter-spacing: .21em;
  text-transform: uppercase;
}

.section-kicker {
  display: flex;
  align-items: center;
  gap: 15px;
  color: var(--accent);
}

.section-kicker::before {
  content: "";
  width: 37px;
  height: 1px;
  background: currentColor;
}
```

On mobile, reduce eyebrow size to `10px` and tracking to `.16em` through `.19em`. Maintain strong contrast.

Use hairlines to frame a location or introduce an editorial section. Do not add ornaments to every heading.

### 2.5 Prevent awkward wrapping

Mobile typography must be composed, not merely reduced.

```css
h1, h2, h3 {
  text-wrap: balance;
  overflow-wrap: normal;
  hyphens: none;
}

.wordmark {
  min-width: 0;
  max-width: 100%;
}

.keep-together {
  white-space: nowrap;
}

.header-inner > *,
.story > *,
.visit-inner > * {
  min-width: 0;
}
```

Keep short semantic units together:

```html
<h1>Lush <em>Nail&nbsp;Bar</em></h1>
<h2>Come <em>visit.</em></h2>
```

Use non-breaking spaces selectively for short business suffixes, city names, and meaningful word pairs. Never apply `white-space: nowrap` to an entire long headline.

At `320px`, `350px`, `375px`, and `390px`:

- No isolated final word caused by an accidental wrap.
- No wordmark collision with Call or menu controls.
- No two-letter fragment forced onto its own line.
- No splitting the business name inside a word.
- No heading extending beyond the visible container.

If a heading fails, first improve its wording or line grouping. Then adjust the font size. Do not compress letter spacing until the glyphs collide.

---

## 3. Color, Surface and Contrast System

### 3.1 Derive the palette from the business

Every site needs three primary color roles:

1. **Warm neutral ground:** The surface surrounding editorial content.
2. **Deep anchor:** The business's visual foundation, used for strong typography, actions, and a substantial Visit or Contact band.
3. **Restrained accent:** A color drawn from a recognizable material, ingredient, or brand detail.

Do not begin with an arbitrary popular palette.

### 3.2 Palette extraction method

**Step 1: Inspect three to five photographs.**

Identify recurring materials and colors:

- Walls, stone, wood, furniture, packaging.
- Equipment, uniforms, ingredients, finishes.
- Existing logo, signage, and established brand colors.

Ignore temporary lighting casts, distracting objects, and colors that appear in only one unrelated detail.

**Step 2: Derive the ground.**

Start from the lightest recurring warm material. Reduce saturation and raise lightness.

A useful OKLCH starting range:

```css
--paper: oklch(97.5% .012 85);
```

Target lightness of `96%` to `99%` and chroma of `.006` to `.025`. Adjust hue to reflect the business.

**Step 3: Derive the anchor.**

Choose a recurring dark material or brand hue. Deepen it until light text achieves strong contrast.

Start around `24%` to `34%` OKLCH lightness with chroma between `.03` and `.12`.

**Step 4: Derive the accent.**

Select one distinctive secondary material or ingredient. Create two tonal variants of the same hue:

- A dark variant for use on light surfaces.
- A light variant for use on anchor surfaces.

**Step 5: Validate every functional pairing.**

Adjust lightness before changing hue. A sampled photograph color is inspiration, not automatically an accessible interface color.

### 3.3 Worked palettes

| Role | Lush Nail Bar | Taqueria | Barbershop | Bakery |
|---|---|---|---|---|
| Ground | `#F9F7F1` | `#FCF5E8` | `#F4F0E8` | `#FFF8EE` |
| Secondary ground | `#EEEAE0` | `#F1E3CC` | `#E8E1D6` | `#F4E7D6` |
| Anchor | `#123E32` | `#642A21` | `#242D32` | `#59362B` |
| Deep anchor | `#0D3027` | `#481F19` | `#172125` | `#40251F` |
| Body ink | `#183A30` | `#36241E` | `#20272B` | `#382620` |
| Muted ink | `#4D5C53` | `#615047` | `#505B60` | `#68544B` |
| Dark accent | `#806333` | `#93411F` | `#80582F` | `#94422F` |
| Light accent | `#E5C48C` | `#F5BA79` | `#E3BD88` | `#F2B68E` |

**Lush:** Pale marble informs the ground, the fluted green wall provides the anchor, and brass pendants provide the accent.

**Taqueria:** Warm tortilla and plaster tones inform the ground, dried chile provides the anchor, and roasted orange provides the accent.

**Barbershop:** Natural paper and stone inform the ground, dark steel provides the anchor, and worn leather provides the accent.

**Bakery:** Flour and parchment inform the ground, dark chocolate provides the anchor, and baked fruit or caramel provides the accent.

These are independent examples. Do not transfer Lush's emerald and brass identity to an unrelated category.

### 3.4 Allocate color by surface

As a starting distribution for non-photographic surfaces:

- 65% to 75% neutral ground.
- 20% to 30% deep anchor.
- 5% or less accent.

Use accent color for selected hairlines, small icons, active states, and occasional editorial details.

Avoid filling multiple consecutive sections with unrelated pastel colors. A coherent page generally needs one neutral ground, one secondary neutral, and one decisive anchor band.

### 3.5 Contrast requirements

| Element | Minimum | Preferred |
|---|---:|---:|
| Body text | 4.5:1 | 7:1 |
| Small text below 14px | 4.5:1 | 7:1 |
| Large text | 3:1 | 4.5:1 |
| Button text | 4.5:1 | 7:1 |
| Essential icons and control boundaries | 3:1 | 4.5:1 |
| Focus indicator | 3:1 | 4.5:1 |

Large text means at least `24px` at normal weight or approximately `18.67px` at bold weight.

For Lush, `#4D5C53` on `#F9F7F1` provides approximately `6.6:1` contrast. It reads as secondary without becoming faint.

Never use:

- Light sage body text on pale sage backgrounds without measurement.
- Gold or amber eyebrows directly over brick, food, or bright wood.
- Low-opacity white footer text that disappears against dark surfaces.
- The same accent value on both light and dark grounds.

Use explicit color tokens instead of applying opacity to entire text containers.

### 3.6 Hairlines and borders

```css
:root {
  --rule: #d2d2c5;
  --rule-dark: rgb(255 255 255 / .27);
}

.editorial-divider {
  border-top: 1px solid var(--rule);
}

.anchor-band .editorial-divider {
  border-color: var(--rule-dark);
}
```

Use `1px` decorative dividers. Decorative rules may be subtle. A border required to identify an interactive control must meet the applicable `3:1` contrast requirement.

Do not turn every service, menu item, testimonial, or contact detail into a bordered card.

Use hairlines to establish relationships:

- Between rows in a service or price list.
- Between two columns of practical information.
- Above a footer's legal and copyright line.
- Between an editorial heading and a compact list of details.

Use approximately `16px` to `24px` of space on either side of a horizontal rule in a list. Use `32px` to `48px` around a rule separating larger content groups.

Avoid combining a border, background tint, shadow, and rounded corners on the same element. Select one method of separation.

A change of surface color generally provides enough separation between full-width sections. Do not add a hairline simply because a section ends.

## 4. Section Rhythm and Balance

### 4.1 Establish a page rhythm

A local-business website should feel like a sequence of deliberately composed spreads, not a collection of independently designed components.

Alternate visual density, image placement, and reading length.

A reliable homepage sequence:

| Section | Composition | Visual role |
|---|---|---|
| Hero | Dominant photograph, short copy, primary action | Establish identity |
| Introduction | Narrow editorial text or compact split | Explain the business |
| Services or menu | Structured rows or restrained grid | Help visitors choose |
| Story or specialty | Large photograph and editorial copy | Establish character |
| Selected work or products | Image-led sequence | Show the offering |
| Visit or Contact | Balanced practical information | Enable the visit |
| Footer | Compact anchor surface | Close the page |

Not every business needs all seven sections. A taqueria with a short menu may need five. A salon with multiple service categories may need eight.

Remove a section if it repeats information without answering a new visitor question.

Avoid three consecutive sections with the same heading position, background color, column count, and image treatment.

### 4.2 Alternate editorial image and text bands

Use alternating image placement to create movement down the page.

For example:

1. Introduction: photograph left, copy right.
2. Services: full-width editorial list.
3. Specialty: copy left, photograph right.
4. Visit: two practical information columns.

Do not alternate mechanically if the result interrupts the reading order. Two strong editorial photographs are preferable to four weak ones added for symmetry.

Recommended desktop proportions:

| Composition | Image | Text | Typical use |
|---|---:|---:|---|
| Balanced split | 50% | 50% | Story, introduction |
| Image-led split | 56% | 44% | Salon interior, signature dish |
| Strong image-led split | 60% | 40% | Craft, atmosphere, process |
| Text-led split | 44% | 56% | Service explanation, business history |

Calculate proportions after subtracting the column gap. Use fractional grid units rather than percentage widths that already total `100%`.

```css
.editorial-split {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(40px, 5vw, 80px);
}

.editorial-split > * {
  min-width: 0;
}

.editorial-copy {
  max-width: 480px;
}
```

The example produces approximately a 56:44 split.

For a reversed composition, place the text first in the visual grid and reverse the track proportions. Keep the underlying reading order logical.

Use `align-items: center` when a photograph accompanies a short editorial passage. Use `align-items: start` when both columns contain headings, lists, or independently scanned information.

### 4.3 Control section padding with a scale

Select three vertical spacing values for the entire site.

```css
:root {
  --section-sm: clamp(40px, 4.5vw, 72px);
  --section-md: clamp(56px, 7vw, 112px);
  --section-lg: clamp(72px, 9vw, 144px);
  --gutter: clamp(20px, 5vw, 80px);
}

.section-compact {
  padding-block: var(--section-sm);
}

.section-standard {
  padding-block: var(--section-md);
}

.section-feature {
  padding-block: var(--section-lg);
}
```

| Scale | At 390px | At 1280px | At 1440px |
|---|---:|---:|---:|
| Compact | 40px | 58px | 65px |
| Standard | 56px | 90px | 101px |
| Feature | 72px | 115px | 130px |

Values are rounded to the nearest pixel.

Use compact spacing for utility bands, short introductions, and supporting information. Use standard spacing for most sections. Reserve feature spacing for one or two important editorial moments.

**Watch adjoining sections on the same ground.**

A section with `112px` of bottom padding followed by another with `112px` of top padding creates `224px` of uninterrupted space. This often looks like missing content.

When two sections share a surface, assign the shared space to one section or reduce the adjoining padding.

```css
.section-standard + .section-standard.same-ground {
  padding-block-start: 0;
}
```

Do not reduce spacing solely to fit another section into a desktop screenshot. The relevant measurement is the distance between meaningful content groups.

### 4.4 Set content widths independently

The outer container establishes alignment. The inner content width establishes readability.

| Element | Recommended maximum |
|---|---:|
| Main page container | 1200px to 1280px |
| Editorial split | 1120px to 1200px |
| Visit or Contact grid | 1120px |
| Single-column introduction | 680px to 760px |
| Long-form body copy | 60ch to 68ch |
| Copy beside a photograph | 420px to 500px |
| Hero copy | 520px to 640px |
| Compact CTA copy | 480px to 560px |

```css
.container {
  width: min(
    1240px,
    calc(100% - 2 * var(--gutter))
  );
  margin-inline: auto;
}

.container-narrow {
  max-width: 1120px;
}

.prose {
  max-width: 65ch;
}
```

Keep the header, major section headings, and footer aligned to a shared outer grid.

A heading may extend beyond the width of its supporting paragraph. A paragraph should not extend across the entire container simply because the space is available.

### 4.5 Balance the Visit or Contact section

The most common desktop failure is a short address block on one side and a tall stack of hours, directions, phone numbers, and buttons on the other.

The result is a large empty rectangle beneath one column.

Start with two equal columns inside a `1120px` container. Use a `64px` gap and a central hairline.

```css
.visit-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 64px;
  align-items: start;
  width: min(
    1120px,
    calc(100% - 2 * var(--gutter))
  );
  margin-inline: auto;
}

.visit-grid::before {
  content: "";
  position: absolute;
  inset-block: 0;
  inset-inline-start: 50%;
  width: 1px;
  background: var(--rule);
}

.visit-column {
  display: grid;
  align-content: start;
  gap: 24px;
}
```

At the maximum width, each column has `528px` of usable space. The divider sits `32px` from either column.

A practical distribution:

| Left column | Right column |
|---|---|
| Visit heading | Hours heading |
| Business name and address | Verified weekly schedule |
| Phone number | Confirmed appointment or ordering policy |
| Get Directions button | Call or Book button |
| Confirmed parking or entrance details | Relevant scheduling note |

Keep headings on the same baseline. Use matching spacing between headings and their first content groups.

If the section has one large overarching heading, place it above the grid rather than inside one column.

**When one column is too short:**

1. Move a relevant information group from the taller column.
2. Group the address, telephone, and directions together.
3. Add confirmed practical details, such as parking, accessibility, entrance location, or pickup instructions.
4. Add a restrained storefront photograph or accurate map if it materially helps the visit.
5. Reduce the overall section height if there is insufficient content for two substantial columns.

For a map beside a compact information block, start with a `4 / 3` aspect ratio and a desktop height of approximately `300px` to `380px`.

For a short address block beside a photograph, vertical centering may be appropriate. For address and hours columns, top alignment is usually better.

As a visual QA target, keep the occupied heights of two information columns within approximately `20%` of each other. This is a diagnostic, not a requirement to manufacture content.

Never use invented amenities, filler paragraphs, oversized icons, or excessive vertical gaps to balance the composition.

### 4.6 Stack intentionally on mobile

Switch editorial splits and practical information grids to one column at approximately `800px`. Move the breakpoint earlier if real content becomes cramped.

```css
@media (max-width: 800px) {
  .editorial-split,
  .visit-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
  }

  .editorial-copy {
    max-width: none;
  }

  .visit-grid::before {
    display: none;
  }

  .visit-column + .visit-column {
    padding-block-start: 32px;
    border-block-start: 1px solid var(--rule);
  }
}
```

Recommended mobile reading order:

| Section | First | Second | Third |
|---|---|---|---|
| Introduction | Heading | Short copy | Photograph |
| Specialty | Photograph | Heading and copy | Action |
| Services | Heading | Service list | Booking action |
| Visit | Address and directions | Phone and hours | Map |
| Home services | Service area | Contact action | Supporting details |

Do not preserve the desktop left-to-right sequence automatically. A map should not force a mobile visitor to scroll another `400px` to find the address.

Keep DOM order appropriate for screen readers and keyboard navigation. Use grid placement for desktop presentation rather than extensive mobile `order` overrides.

### 4.7 Recompose photographs for mobile

A desktop crop is not a mobile art direction decision.

Check the actual focal subject at `390px`, `360px`, and `320px`. A centered crop can preserve the background while removing the reason the photograph was selected.

```css
.hero-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 50%;
}

@media (max-width: 600px) {
  .hero-media img {
    object-position: var(--mobile-focus, 50% 45%);
  }
}
```

Starting positions for common composition problems:

| Photograph | Starting mobile position | Preserve |
|---|---|---|
| Tacos with garnish on the right | `38% 55%` | Tortillas, filling, plate |
| Barber working against brick | `62% 42%` | Hands, tools, haircut |
| Pint glass near the center | `50% 38%` | Rim, foam, body, base |
| Nail detail in the lower frame | `50% 65%` | Finished nails and hand |
| Pastry tray | `45% 55%` | Product texture and shape |

These values assume the subject occupies the corresponding part of the source image. Adjust them against the actual photograph.

For CSS background images, use the equivalent `background-position`.

When copy sits near the bottom of a photograph, start with a directional overlay:

```css
.hero-media::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgb(0 0 0 / .08) 10%,
    rgb(0 0 0 / .18) 42%,
    rgb(0 0 0 / .76) 100%
  );
  pointer-events: none;
}
```

Position the media container and place the hero copy above the overlay. Measure contrast behind the actual text.

If a portrait crop cannot retain the complete focal subject, supply a separate mobile image using `<picture>`. Do not sacrifice the pint glass, haircut, or signature dish to preserve a particular hero height.

## 5. Mobile CTA and Scroll Hygiene

### 5.1 One primary Call button in the initial viewport

On a call-led mobile website, the first viewport contains exactly **one primary Call button**.

The default location is the hero.

| Element | Initial mobile state |
|---|---|
| Header logo | Visible |
| Navigation toggle | Visible |
| Header Call button | Hidden |
| Hero Call button | Visible |
| Hero secondary action | Optional |
| Sticky bottom Call bar | Hidden |

Never show a header Call button, hero Call button, and sticky bottom Call bar simultaneously.

Do not solve the problem by changing one label to "Call Now" and another to "Give Us a Call." They remain the same action.

For a booking-led business, apply the same hierarchy to the primary booking action. A secondary telephone link should not compete visually with it.

```css
.mobile-call-bar {
  display: none;
}

@media (max-width: 800px) {
  .header-call {
    display: none;
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }

  .hero-actions .button-primary {
    min-height: 52px;
  }
}
```

A secondary action may be Get Directions, View Menu, View Services, or another genuinely distinct next step.

Use one filled button and one restrained outline or text action. Do not give both equal visual weight.

### 5.2 Control the initial mobile hero height

At `390px`, inspect the first screen before scrolling.

The visitor should see:

- Business identity.
- A recognizable product, service, or environment.
- A readable headline.
- A short supporting statement if needed.
- The primary action.

Start with a mobile header height of `64px` to `72px` and a hero content padding of `24px` to `32px`.

Avoid a fixed `100vh` hero beneath a separate header. This frequently pushes the primary button below the first viewport.

```css
@media (max-width: 800px) {
  .hero {
    min-height: min(680px, calc(100svh - 64px));
    display: grid;
    align-items: end;
    padding-block: 32px;
  }

  .hero-content {
    display: grid;
    gap: 16px;
  }
}
```

Allow the hero to grow when text wraps or a visitor enlarges the font. Do not clip content to maintain a target height.

If the primary action falls below the fold on a short phone, first shorten the headline, supporting copy, or unnecessary spacing. Do not introduce another Call button to compensate.

### 5.3 Reveal the bottom bar only when needed

A sticky bottom bar is optional. It earns its place on a long page where visitors may decide to call after reviewing services, products, or photographs.

The bar may appear only when:

1. The viewport is `800px` wide or narrower.
2. The complete hero action group has scrolled above the usable viewport.
3. No equivalent in-page primary action is visible.
4. The footer has not entered the viewport.
5. No navigation drawer, dialog, or mobile form interaction is active.

Hide it again when any of those conditions stops being true.

```css
@media (max-width: 800px) {
  .mobile-call-bar:not([hidden]) {
    position: fixed;
    z-index: 40;
    inset-inline: 0;
    bottom: 0;
    display: flex;
    padding: 10px 20px
      calc(10px + env(safe-area-inset-bottom));
    background: var(--ground);
    border-top: 1px solid var(--rule);
  }

  .mobile-call-bar .button {
    width: 100%;
    min-height: 48px;
  }
}

.mobile-call-bar[hidden] {
  display: none;
}
```

Render the bar with the `hidden` attribute initially. Do not render it visible and wait for JavaScript to remove it.

A compact visibility controller:

```js
const bar = document.querySelector(".mobile-call-bar");
const heroActions = document.querySelector(".hero-actions");
const header = document.querySelector(".site-header");
const footer = document.querySelector("footer");
const mobile = matchMedia("(max-width: 800px)");

const otherCalls = [
  ...document.querySelectorAll("[data-inline-call]")
];

function visible(el, top, bottom) {
  const rect = el.getBoundingClientRect();
  return rect.height > 0 &&
    rect.bottom > top &&
    rect.top < bottom;
}

function syncCallBar() {
  if (!bar || !heroActions || !footer) return;

  const top = Math.max(
    0,
    header?.getBoundingClientRect().bottom ?? 0
  );

  const bottom = window.innerHeight;
  const passedHero =
    heroActions.getBoundingClientRect().bottom <= top;

  const blocked =
    document.body.classList.contains("menu-open") ||
    document.querySelector("dialog[open]") ||
    document.activeElement?.matches(
      "input, textarea, select, [contenteditable=true]"
    );

  bar.hidden = !mobile.matches ||
    !passedHero ||
    visible(footer, top, bottom) ||
    otherCalls.some(el => visible(el, top, bottom)) ||
    Boolean(blocked);
}

window.addEventListener("scroll", syncCallBar, {
  passive: true
});

window.addEventListener("resize", syncCallBar);
window.addEventListener("pageshow", syncCallBar);
document.addEventListener("focusin", syncCallBar);
document.addEventListener("focusout", () => {
  requestAnimationFrame(syncCallBar);
});

syncCallBar();
```

Add `data-inline-call` to equivalent Call actions in the page content, not to the sticky bar itself. Run `syncCallBar()` when menus and dialogs open or close and after layout-changing images or fonts load.

Reserve sufficient bottom clearance for the fixed bar. A `48px` button with `10px` of padding above and below requires at least `68px`, plus the device safe area.

Never cover the final service row, a form submission button, map controls, or footer contact information.

### 5.4 Prevent sticky-header occlusion

Every navigation target must land below the sticky header.

A visitor tapping Services should see the Services heading, not the second line of the introduction.

```css
:root {
  --header-height: 80px;
  --anchor-gap: 16px;
}

html {
  scroll-padding-top: var(--header-height);
}

main [id],
footer[id] {
  scroll-margin-top: var(--anchor-gap);
}

@media (max-width: 800px) {
  :root {
    --header-height: 64px;
    --anchor-gap: 12px;
  }

  html {
    scroll-padding-bottom:
      calc(80px + env(safe-area-inset-bottom));
  }
}
```

The two top offsets are additive. In this example, the total desktop clearance is `96px`, and the mobile clearance is `76px`.

Do not apply the full header height to both properties.

If the header changes height because of wrapping, responsive typography, or a persistent announcement, measure the actual height:

```js
const siteHeader = document.querySelector(".site-header");

if (siteHeader) {
  new ResizeObserver(() => {
    document.documentElement.style.setProperty(
      "--header-height",
      `${siteHeader.getBoundingClientRect().height}px`
    );
  }).observe(siteHeader);
}
```

Test direct hash URLs, mobile menu links, keyboard focus, browser back navigation, and links activated after the header has changed height.

Close the mobile menu before scrolling to its destination. A temporarily expanded drawer is not the resting header height.

### 5.5 Eliminate horizontal overflow

The acceptable amount of unintended horizontal scrolling between `320px` and `390px` is `0px`.

Start with predictable sizing:

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

img,
video,
iframe,
svg {
  max-width: 100%;
}

img,
video {
  height: auto;
}

.grid > *,
.flex > * {
  min-width: 0;
}

address,
.contact-link {
  overflow-wrap: anywhere;
}
```

Check the following common causes:

- `width: 100vw` inside a padded container.
- Fixed-width images, maps, or booking widgets.
- Two `50%` grid columns plus a gap.
- Button groups with `flex-wrap: nowrap`.
- Long email addresses and unbroken navigation labels.
- Decorative elements positioned beyond the viewport.
- Negative margins inherited from desktop layouts.
- Headings with fixed font sizes and forced line breaks.

Use `width: 100%` for ordinary full-width components. Use `minmax(0, 1fr)` for flexible grid tracks.

At narrow widths, allow action groups to stack:

```css
@media (max-width: 390px) {
  .hero-actions {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  .hero-actions .button {
    width: 100%;
    white-space: normal;
  }
}
```

Run this check in the browser console:

```js
document.documentElement.scrollWidth -
  document.documentElement.clientWidth
```

The expected result is `0`.

Do not use `overflow-x: hidden` on the page as the primary repair. Find the offending component and correct its dimensions. Clip intentional decorative overflow locally.

### 5.6 Tap targets and interaction spacing

| Element | Minimum project target | Preferred |
|---|---:|---:|
| Primary mobile CTA | 48px high | 52px to 56px |
| Secondary button | 44px high | 48px |
| Navigation toggle | 44px square | 48px square |
| Icon-only action | 44px square | 48px square |
| Mobile menu row | 48px high | 52px to 56px |
| Form control | 48px high | 52px |

Maintain at least `8px` between adjacent independent tap targets. Use `12px` to `16px` between stacked primary and secondary actions.

A `20px` icon can sit inside a `48px` button. The icon itself does not need to fill the target.

Use at least `16px` text in mobile form fields. Provide visible keyboard focus and preserve native telephone, email, and directions link behavior.

## 6. Pre-Ship Visual QA Checklist and Hard Anti-Patterns

### 6.1 Required viewport pass

Review the rendered website, not just the design canvas. Refresh at each width and scroll from the first pixel to the footer.

| Width | Suggested height | Primary inspection |
|---|---:|---|
| 1440px | 900px | Overall composition, image quality, section balance |
| 1280px | 800px | Container widths, heading wraps, desktop density |
| 768px | 1024px | Breakpoint behavior, stacking, navigation |
| 390px | 844px | Hero crop, CTA hierarchy, scroll behavior |

Also run narrow-screen stress tests at `360px` and `320px`. Include a short mobile viewport such as `390px` by `667px`.

Complete the following checks at every applicable width.

### 6.2 Composition and spacing

- [ ] The first screen identifies the business and its category.
- [ ] The most important photograph has a recognizable focal subject.
- [ ] Headings wrap intentionally without isolated final words where avoidable.
- [ ] Major content edges align to a consistent outer grid.
- [ ] Paragraph widths remain readable on large screens.
- [ ] Adjacent sections do not create accidental double padding.
- [ ] Consecutive sections vary in composition or visual density.
- [ ] Visit and Contact columns are visually balanced at `1440px` and `1280px`.
- [ ] The desktop Visit divider is centered between the columns.
- [ ] At `768px`, no split layout survives solely because the desktop breakpoint was set too late.
- [ ] Mobile stacking preserves the information hierarchy.
- [ ] There are no unexplained empty rectangles, oversized cards, or unfinished-looking gaps.

### 6.3 Photography and business identity

**A photograph of the wrong business is a release blocker.**

Review every image at full size, including story photographs, gallery thumbnails, background images, maps, social sharing images, and mobile-specific sources.

- [ ] Every photograph shows the correct business or a clearly category-appropriate subject.
- [ ] Every identifiable storefront belongs to the business being represented.
- [ ] No image contains another business's signage, logo, uniforms, packaging, or branded menu.
- [ ] Windows, mirrors, wall lettering, awnings, and background signs have been inspected.
- [ ] Generic category photography is not presented as the owner's actual premises, staff, or completed work.
- [ ] No stock photograph is presented as a customer's result or verified portfolio entry.
- [ ] Image usage rights are confirmed.
- [ ] Desktop and mobile crops retain the primary subject.
- [ ] A food photograph shows the intended dish rather than mostly garnish.
- [ ] A barber photograph shows the haircut or process rather than mostly wall.
- [ ] A beverage photograph preserves the intended glass silhouette.
- [ ] No unintended stretching, pixelation, or severe compression is visible.

For a donut shop, a photograph containing a different storefront name such as "DREAM DONUTS" fails even if the lighting, pastry display, and color palette are excellent.

Replace the photograph. Do not attempt to solve a business identity error with a disclaimer.

### 6.4 Color and readability

- [ ] Normal body text meets `4.5:1` contrast at minimum.
- [ ] Small labels, captions, and footer text meet `4.5:1` contrast.
- [ ] Large display text meets `3:1` at minimum.
- [ ] Essential icons and control boundaries meet `3:1`.
- [ ] Every photographic text overlay has been checked against its actual background.
- [ ] Gold, brass, or amber eyebrows remain legible over brick, wood, and food.
- [ ] Muted body copy remains readable on secondary sage, cream, or tinted grounds.
- [ ] Footer contact details are not faint or dependent on low-opacity white.
- [ ] Hover, focus, and active states remain distinguishable.
- [ ] Contrast has been rechecked after the mobile crop changes.

If an eyebrow fails contrast, change its color, reposition it, strengthen the local overlay, or remove it. Do not retain unreadable text for palette consistency.

### 6.5 Mobile actions and scrolling

- [ ] Exactly one primary Call button appears in the initial mobile viewport on a call-led site.
- [ ] The mobile header Call button is hidden.
- [ ] The sticky bottom bar is hidden on initial load.
- [ ] No combination of header, hero, and bottom bar produces three Call buttons.
- [ ] The bottom bar appears only after the hero action group has completely scrolled away.
- [ ] The bottom bar disappears when the hero actions return.
- [ ] The bottom bar disappears beside an equivalent in-page primary action.
- [ ] The bottom bar disappears when the footer enters the viewport.
- [ ] The bottom bar does not obstruct navigation, dialogs, forms, or the mobile keyboard.
- [ ] Every anchor destination clears the sticky header.
- [ ] The first line of every destination heading is fully visible.
- [ ] Keyboard focus is never hidden beneath fixed interface elements.
- [ ] Horizontal overflow measures `0px` across `320px` to `390px` viewports without relying on `overflow-x: hidden`.
- [ ] All interactive tap targets are at least `44px` tall (`48px` for the primary Call CTA).

*Note on mobile Call CTA placement:* Either one single Call button in the hero (with header Call hidden) OR one single Call button in the header (as in Astra's Lush Nail Bar build, with no hero Call button) is acceptable, provided strictly ONE primary Call CTA appears on the first mobile screen.

### 6.6 Standing Happel Digital Stage 1 Anti-Patterns (Hard Ship Blockers)

- [ ] Zero internal demo labels visible to prospects (never show "Stage 1 sample preview", "Illustrative photograph", or "Custom preview built by Happel Digital").
- [ ] Zero placeholder phone numbers (such as `(616) 555-0100`), invented menu prices, fabricated reviews, or guessed business hours.
- [ ] Zero wrong-business photos (verify storefront signage and category fit on every photo).
- [ ] Zero em dashes or en dashes anywhere in visible copy or metadata.
