<!-- Prepared by Marketing Bot for CloudAgent bc-99fb7d07-b595-574a-aa70-9b365ffa5179, branch cursor/artex-data-site-5179. Creative direction generated with gpt-6.3-astra; visuals generated with Higgsfield. -->

# ARTEX Data | Website Creative Direction and Implementation Specification

**Project:** Complete public website redesign  
**Owner:** Wade Happel, Founder and CEO  
**Implementation target:** CloudAgent  
**Production surface:** `https://artex-data.apps.grok.bot/`  
**Brand system:** Midnight Cobalt  
**Primary conversion:** Qualified custom demo requests  
**Secondary conversion:** Private walkthrough requests

---

## A. Creative concept

### Precision, made visible.

ARTEX Data should feel like an established operating studio with the visual confidence of a financial institution and the craftsmanship of an independent design practice. Build the experience around architectural photography, sculptural glass, controlled cobalt illumination, oversized typography, and real examples of work. The opening should create an immediate emotional impression of competence, permanence, and attention to detail. The subsequent sections should turn that impression into trust through specific outcomes, tangible previews, transparent onboarding, and direct founder access. The visitor should understand what ARTEX Data can do for their business before encountering the broader venture portfolio.

**Single focal point:** A commanding outcome-led headline paired with one unmistakable cobalt action, set against a cinematic, full-bleed architectural photograph.

> Get more calls  
> and bookings.

The website must not feel like a software dashboard, a collection of interchangeable cards, or a generic technology landing page.

### Creative priorities

1. **Visual hierarchy:** Establish one dominant message and action per viewport.
2. **8-point grid:** Use disciplined spacing throughout.
3. **Four-size typography:** Create contrast through weight, positioning, and composition rather than additional sizes.
4. **Full-bleed photography:** Make imagery structural to the design.
5. **Layered glass:** Create physical depth through restrained translucent surfaces.
6. **Ambient light:** Extend the photographic lighting naturally into surrounding surfaces.

Remove the existing theme toggle, capabilities directory, engineering architecture diagram, generic label strip, and introductory splash screen.

---

## B. Page architecture and final copy

### Pre-build layout contract

Implement a continuous single-page experience at `/`.

| Layout property | Desktop, 1440px | Mobile, 390px |
|---|---:|---:|
| Content width | 1248px | 342px |
| Horizontal margins | 96px | 24px |
| Foundation columns | 12 | 4 |
| Column gap | 24px | 16px |
| Standard section padding | 128px vertical | 64px vertical |
| Header height | 80px | 72px |
| Primary button height | 56px | 56px |
| Secondary button height | 56px | 56px |
| Minimum interactive target | 48px | 48px |

Use `max-width: 1248px` for content containers. Photography, atmospheric lighting, and section backgrounds extend to the viewport edges.

```css
.container {
  width: min(1248px, calc(100% - 48px));
  margin-inline: auto;
}

.layout-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 24px;
}

@media (max-width: 767px) {
  .layout-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }
}

button,
.button,
.tab,
.pill {
  white-space: nowrap;
}

section[id] {
  scroll-margin-top: 96px;
}
```

At widths from 768px through 1199px, use eight foundation columns, 24px gutters, and 32px horizontal margins. Collapse complex compositions before their content becomes cramped.

**Nonnegotiable layout constraints:**

- Every authored margin, padding, and gap uses the approved spacing scale.
- No isolated final grid cell. Span remaining columns where necessary.
- No fixed-height text cards.
- Trailing empty space inside a non-chart card must be at most 64px and at most 30% of its height.
- Mobile metrics remain a compact 2-column, 2-row composition.
- Each section has one unique heading.
- All buttons, pills, and tabs retain their complete labels.
- No horizontal document overflow.

---

### 01. Sticky header

**Purpose:** Establish brand authority and provide immediate access to work, process, and consultation.

**Final copy**

| Element | Copy |
|---|---|
| Logo | ARTEX DATA |
| Navigation | Our Work |
| Navigation | How It Works |
| Navigation | Ventures |
| Navigation | Founder |
| Header CTA | Request a Demo |
| Mobile menu | Menu |

**Layout**

- **1440px:** Three-column grid, `auto 1fr auto`. Logo left, navigation centered, CTA right. Navigation gap 32px. Display the existing `lockup-dark.svg` at 176px wide.
- **390px:** Two columns, `1fr auto`. Logo at 152px wide. A 48px-high Menu control opens a full-width navigation disclosure containing all links and the complete primary CTA.
- Header padding: 16px vertical, with controls vertically centered.

**Treatment:** Sticky at `top: 0`, `z-index: 50`. Obsidian Navy at 96% opacity, 24px backdrop blur, 1px Slate Hairline bottom border.

**Imagery:** Original Faceted Prism A lockup only. Do not recreate or alter the mark.

**Interaction:** Navigation links scroll to their corresponding sections. Active section indication uses a short cobalt underline. Mobile menu closes on selection, Escape, and outside interaction.

---

### 02. Full-bleed hero

**Purpose:** Replace the abstract studio introduction with an immediately understandable business outcome.

**Final copy**

**Eyebrow**

> ARTEX DATA / GRAND RAPIDS + DALLAS

**H1**

> Get more calls  
> and bookings.

**Body**

> We build and manage websites for local businesses. Make it easy for customers to find your hours, explore your services, and call or book from their phone.

**Primary CTA**

> Request Your Custom Demo

**Secondary CTA**

> Book a 10-Min Walkthrough

**Supporting line**

> See your website preview before you approve the work.

**Layout**

- **1440px:** Full-width image behind a 12-column grid. Text occupies columns 1 through 7. Luminous architectural subject occupies the right side. Hero minimum height 688px, excluding header.
- **390px:** Four-column grid with content spanning all four columns. Image remains full bleed. Create a darker mobile crop with the illuminated structure visible above and to the right of the headline. Minimum height 656px, increasing naturally if copy wraps.
- Eyebrow to heading: 24px.
- Heading to body: 24px.
- Body to buttons: 32px.
- Button gap: 16px desktop, 8px mobile.
- Supporting line: 16px beneath buttons.
- Body maximum width: 536px.
- Stack both buttons at full content width on mobile.

Maintain the intentional two-line desktop headline. Permit natural three-line wrapping on narrow screens rather than shrinking the type.

**Glass treatment:** No enclosing hero card. The photograph and headline should dominate. Secondary CTA receives a dark frosted surface, Steel Rule border, and Cool White label. Primary CTA remains solid cobalt.

**Imagery:** `hero-editorial.jpg`, with a left-to-right readability gradient.

```css
.hero::before {
  background:
    linear-gradient(
      90deg,
      rgba(10,16,28,.98) 0%,
      rgba(10,16,28,.90) 34%,
      rgba(10,16,28,.48) 64%,
      rgba(10,16,28,.12) 100%
    ),
    linear-gradient(
      0deg,
      rgba(10,16,28,.88),
      transparent 32%
    );
}
```

Increase the mobile overlay opacity behind all text. Do not place white copy directly over bright glass reflections.

**Interaction:** A slow light drift animates the image. The headline and primary action are readable immediately, without an introductory animation or loading gate.

---

### 03. Proof strip

**Purpose:** Substantiate the offer before asking visitors to explore individual previews.

**Accessible section heading:** Studio at a glance

**Final copy**

| Metric | Supporting label |
|---|---|
| 17 | Live previews |
| 2 | Local markets |
| 48 hours | To launch |
| Founder-led | Operating studio |

**Layout**

- **1440px:** Four equal columns within one continuous glass panel. Position the panel 32px across the transition between the hero and subsequent canvas.
- **390px:** Exactly two columns and two rows. Use 16px internal padding per cell. Avoid an oversized vertical stack.
- Metric values use 28px Plus Jakarta Sans. Supporting labels use 14px JetBrains Mono.
- Value-to-label gap: 8px.
- Desktop cell padding: 24px.

**Glass treatment:** One shared frosted surface with subtle internal dividers. Avoid four separate floating cards.

**Imagery:** The lower edge of the hero photograph remains visible behind the panel.

**Interaction:** Static values. No numerical counters, pulsing status dots, or simulated live activity.

---

### 04. Active engine: Happel Digital

`#work`

**Purpose:** Demonstrate the practical value of the studio through real preview builds. This is the primary sales section and deserves the most visual space after the hero.

**Final copy**

**Eyebrow**

> HAPPEL DIGITAL / LOCAL BUSINESS WEBSITES

**H2**

> A better first impression on every phone.

**Body**

> A customer looking for your menu, opening hours, or next available appointment should find it in seconds. Happel Digital builds your website for you and keeps it running with a managed Hosting and Care Plan.

**Supporting copy**

> Built for restaurants, taquerias, nail salons, barbershops, auto service businesses, and more.

**Showcase label**

> Recent preview builds

**Disclosure**

> These are live previews built for local businesses. They are examples of our work, not paid client projects.

**Showcase content**

| Business | Location | Marker |
|---|---|---|
| Taqueria San Jose | Grand Rapids, MI | Live preview |
| Sandy's Donuts | Grand Rapids, MI | Live preview |
| Rayo's Taqueria | Dallas, TX | Live preview |
| Forest Nails and Spa | Dallas, TX | Live preview |
| UniqueCutz Barbershop | Grand Rapids, MI | Live preview |

**Card action**

> View live preview

**Section CTA**

> Request Your Custom Demo

**Layout**

- **1440px:** Introductory copy spans eight of twelve columns. Below it, a horizontal showcase displays exactly three equal-width preview cards, 24px apart.
- **390px:** Single visible preview card in an accessible horizontal snap carousel. Each card occupies the full 342px content width. Additional previews are available through swipe and explicit controls.
- Intro to showcase: 48px desktop, 32px mobile.
- Preview image to caption: 24px.
- Caption elements: 8px gaps.
- Card padding: 24px desktop, 16px mobile.
- Carousel navigation: 48px square arrow controls and a textual position indicator, such as `1 / 5`.

**Visual treatment**

Each card presents an actual mobile screenshot inside a slim, realistic device frame. Use dark brushed edges, soft contact shadows, restrained corner radii, and a subtle cobalt halo.

Place the device on a Midnight Surface stage with faint directional illumination. Let the real website colors appear inside the device screen. Do not recolor the websites.

Use a small Kiln Red marker beside the Happel Digital eyebrow only.

**Asset integrity**

Obtain verified preview URLs or screenshot assets from the existing project or owner. Capture real mobile pages at 390px width. Do not invent addresses, fabricate screenshots, or generate substitute customer websites.

If a verified URL is unavailable, show the approved screenshot without a live-link action. Missing screenshots are a prelaunch content dependency.

**Interaction:** Active cards lift 4px on hover. Previous and next controls move one preview at a time. No autoplay. Verified preview links open in a new tab with an accessible announcement.

---

### 05. Private onboarding

`#process`

**Purpose:** Make the commercial relationship clear, predictable, and reassuring without introducing public payment functionality.

**Final copy**

**Eyebrow**

> HOW IT WORKS

**H2**

> See the work before you commit.

**Body**

> We discuss your business, show you a working preview, and agree on the scope together. Pricing is quoted privately after our conversation.

**Steps**

| Number | Heading | Description |
|---|---|---|
| 01 | Review your live preview. | See how your business looks on a phone and explore the pages your customers will use. |
| 02 | Approve scope on a short walkthrough. | Review the details, discuss changes, and confirm what is included. |
| 03 | Receive your private Stripe payment link. | Once you approve the scope, we send your payment link directly to you. |
| 04 | Launch in 48 hours. | We put your approved website live so customers can find you, call, or book. |

**CTA**

> Book a 10-Min Walkthrough

**Layout**

- **1440px:** Four equal step columns with a thin horizontal connection rule aligned to their numbered markers.
- **390px:** One continuous vertical timeline, not four boxed metric cards. Use a 48px marker column and a flexible text column.
- Step gap: 24px desktop, 32px mobile.
- Section introduction to timeline: 48px.
- Timeline to CTA: 32px.

**Glass treatment:** One broad translucent band, with individual steps unboxed. Numbers use Ice Glow and JetBrains Mono at 14px. Step titles use bold 16px Inter.

**Imagery:** A very dark crop of `ambient-horizon.jpg`, softened beneath an Obsidian Navy overlay.

**Interaction:** The connecting rule reveals once as the section enters view. The walkthrough CTA opens the consultation form in walkthrough mode.

**Commercial boundary:** The reference to Stripe is explanatory text only. There is no public payment link, embedded payment product, price, invoice, or transaction control.

---

### 06. Operating portfolio

`#ventures`

**Purpose:** Establish ARTEX Data as the parent operating studio without distracting from its active local-business offering.

**Final copy**

**Eyebrow**

> ARTEX DATA / OPERATING PORTFOLIO

**H2**

> Three ventures. One operating studio.

**Body**

> ARTEX Data operates across local business websites, property records, and retail inventory.

**Venture entries**

**Happel Digital**

> Done-for-you websites and managed website care for local service businesses in Grand Rapids and Dallas.

**Link:** Explore our work

**ParcelMark**

> Structured county parcel, sales, and property-record data for spatial analysis and real-estate research.

**Deadstock**

> Inventory discovery, normalization, and commerce tools for under-indexed retail and surplus stock.

**Layout**

- **1440px:** Two-column composition spanning six foundation columns each. Editorial image on the left, heading and three vertically arranged venture entries on the right. Gap 48px between visual and copy.
- **390px:** One column. Heading and introduction first, image second, venture entries third.
- Venture rows: 24px vertical padding and 16px internal gaps.
- Use thin horizontal dividers, not three large unrelated cards.

**Glass treatment:** The prism image has a 24px radius, narrow reflective border, and cropped light bloom. Text remains on the solid canvas.

**Imagery:** `studio-craft.jpg`.

Use venture accents only as 8px markers:

- Happel Digital: Kiln Red.
- ParcelMark: Signal Emerald.
- Deadstock: Safety Amber.

**Interaction:** The Happel Digital link returns to `#work`. The other venture entries remain informational unless verified destinations exist. No invented product links.

---

### 07. Founder and trust

`#founder`

**Purpose:** Make accountability tangible through a named founder, actual operating locations, and a direct contact channel.

**Final copy**

**Eyebrow**

> FOUNDER AND CEO

**H2**

> Wade Happel

**Body**

> Wade Happel founded ARTEX Data and leads the studio between Grand Rapids, Michigan and Dallas, Texas.

> Have a question about your website or want to discuss a project? Contact Wade directly.

**Contact link**

> wade@artexdata.co

**Location labels**

> Grand Rapids, Michigan  
> Dallas, Texas

**Layout**

- **1440px:** Two columns, seven foundation columns for founder copy and five for the contact panel.
- **390px:** One column, contact panel immediately below the biography.
- Section padding: 96px desktop, 64px mobile.
- Contact panel padding: 32px desktop, 24px mobile.

**Glass treatment:** Restrained Elevated Navy contact panel with a fine upper reflection and architectural line detail.

**Imagery:** A large, low-opacity outline derived from the approved Faceted Prism A mark. Do not generate a founder portrait. Use genuine founder photography only if supplied and approved.

**Interaction:** The email link opens the visitor's mail application. Include a keyboard-accessible copy-email control with the confirmation text `Email copied.`

---

### 08. Final conversion

`#contact`

**Purpose:** Convert visitors after proof, process, and founder credibility have been established.

**Final copy**

**Eyebrow**

> YOUR CUSTOM DEMO

**H2**

> See what your business could look like online.

**Body**

> Tell us a little about your business. We will contact you to discuss your website and the next steps for your custom preview.

**Primary CTA**

> Request Your Custom Demo

**Secondary CTA**

> Book a 10-Min Walkthrough

**Supporting line**

> Private consultation. No payment details required.

**Layout**

- **1440px:** Full-bleed visual band with centered content spanning eight of twelve columns. Buttons form a centered two-column row.
- **390px:** One column with full-width stacked buttons.
- Vertical padding: 128px desktop, 96px mobile.
- Heading to body: 16px.
- Body to controls: 32px.

**Glass treatment:** A single restrained glass inset over the horizon, using the shared glass tokens. Padding 48px desktop, 24px mobile. Content-driven height only.

**Imagery:** `ambient-horizon.jpg`, with the luminous horizon positioned behind the lower portion of the panel.

**Interaction:** Both actions open the shared inquiry experience with the appropriate intent selected.

#### Shared inquiry experience

Implement one accessible native dialog with two intent states. On mobile, use a full-width bottom sheet with independently scrollable content and a visible close control.

| Intent | Heading | Introduction | Submit label |
|---|---|---|---|
| Demo | Request Your Custom Demo | Tell us about your business so we can discuss your custom website preview. | Send Demo Request |
| Walkthrough | Book a 10-Min Walkthrough | Share your details and we will contact you to arrange a time. | Request Walkthrough |

**Form fields**

| Label | Input | Requirement |
|---|---|---|
| Your name | Text, `autocomplete="name"` | Required |
| Business name | Text, `autocomplete="organization"` | Required |
| Phone or email | Text, accepting either format | Required |
| City | Text, `autocomplete="address-level2"` | Required |
| Current website (optional) | URL, `autocomplete="url"` | Optional |

Use visible labels, 48px minimum field heights, 16px input text, and 16px field gaps.

- **Desktop:** Two-column form grid. Name and business share a row. Contact and city share a row. Website and submit each span both columns.
- **Mobile:** One-column form grid.
- Desktop dialog maximum width: 640px.
- Dialog padding: 32px desktop, 24px mobile.

**Validation messages**

> Please enter your name.

> Please enter your business name.

> Enter a phone number or email address.

> Please enter your city.

> Enter a valid website address or leave this field blank.

**Submission behavior**

Reuse the existing inquiry endpoint if functional. Otherwise, implement a server-side inquiry handler delivering submissions to `wade@artexdata.co`. Include the selected intent, submitted fields, and submission timestamp. Validate server-side, rate-limit requests, and keep delivery credentials private.

Never report success before the server confirms acceptance. Prevent duplicate submissions while pending.

**Pending label:** Sending...

**Demo confirmation**

> Your demo request is in.

> We will contact you to learn more about your business and discuss your live preview.

**Walkthrough confirmation**

> Your walkthrough request is in.

> We will contact you to arrange a convenient time for your 10-minute walkthrough.

**Error state**

> We could not send your request. Please try again or email wade@artexdata.co.

**Confirmation action:** Close

Do not imply that a meeting is scheduled until a time has actually been agreed. Do not collect payment information.

---

### 09. Footer

**Purpose:** Close the experience with quiet brand confidence and practical navigation.

**Final copy**

- ARTEX DATA
- Grand Rapids, MI / Dallas, TX
- Our Work
- How It Works
- Ventures
- Founder
- Contact
- wade@artexdata.co
- © [Current year] ARTEX Data.

**Layout**

- **1440px:** Three columns, `1fr auto 1fr`. Brand left, navigation centered, contact right. Copyright occupies a separate full-width row.
- **390px:** One outer column with a two-column navigation subgrid. Contact spans both navigation columns if placed within that grid.
- Padding: 64px desktop, 48px mobile.
- Row gap: 32px.

**Treatment:** Solid Obsidian Navy, Slate Hairline top rule. No additional glass, decorative cards, or promotional actions.

**Imagery:** Original logo lockup at 160px wide.

**Interaction:** Restrained underline on link hover and keyboard focus.

---

## C. Design tokens

Use these properties as the single source of truth. Do not introduce additional hex colors, font sizes, or spacing values for individual components.

```css
:root {
  color-scheme: dark;

  /* Midnight Cobalt */
  --canvas: #0A101C;
  --surface: #10192B;
  --surface-raised: #152033;
  --cobalt: #4285F4;
  --cobalt-hover: #5B96F6;
  --cobalt-deep: #1B4FBF;
  --steel: #627597;
  --ice: #B9D0FA;
  --beam: #324467;
  --beam-glow: #1A2537;
  --hairline: #24344F;
  --text: #EEEFEF;
  --text-muted: #A7B4C9;

  /* Venture markers only */
  --kiln: #E36252;
  --emerald: #47B390;
  --amber: #EC8C3E;

  /* Glass */
  --glass-bg: rgba(16, 25, 43, 0.88);
  --glass-raised: rgba(21, 32, 51, 0.92);
  --glass-border: rgba(185, 208, 250, 0.22);
  --glass-blur: 24px;
  --glass-shadow:
    0 24px 64px rgba(10, 16, 28, 0.42),
    inset 0 1px 0 rgba(185, 208, 250, 0.10);

  /* Lighting */
  --ambient-right:
    radial-gradient(
      ellipse at 84% 32%,
      rgba(66, 133, 244, 0.16),
      transparent 60%
    );
  --ambient-lower:
    radial-gradient(
      ellipse at 50% 100%,
      rgba(27, 79, 191, 0.18),
      transparent 68%
    );

  /* Spacing */
  --s1: 8px;
  --s2: 16px;
  --s3: 24px;
  --s4: 32px;
  --s6: 48px;
  --s8: 64px;
  --s12: 96px;
  --s16: 128px;

  /* Geometry */
  --radius-control: 8px;
  --radius-card: 16px;
  --radius-feature: 24px;
  --radius-pill: 999px;

  /* Type */
  --display: "Plus Jakarta Sans", sans-serif;
  --body: "Inter", sans-serif;
  --mono: "JetBrains Mono", monospace;

  --label-size: 14px;
  --label-leading: 20px;
  --label-tracking: 0.06em;

  --body-size: 16px;
  --body-leading: 26px;
  --body-tracking: 0;

  --section-size: 28px;
  --section-leading: 36px;
  --section-tracking: -0.035em;

  --hero-size: 72px;
  --hero-leading: 80px;
  --hero-tracking: -0.055em;
}

@media (max-width: 767px) {
  :root {
    --label-leading: 20px;
    --label-tracking: 0.04em;
    --body-leading: 24px;
    --body-tracking: 0;
    --section-leading: 34px;
    --section-tracking: -0.03em;
    --hero-size: 48px;
    --hero-leading: 52px;
    --hero-tracking: -0.05em;
  }
}
```

### Typography assignments

| Role | Typeface | Weight | Desktop | Mobile |
|---|---|---:|---:|---:|
| Eyebrows and metadata | JetBrains Mono | 500 | 14px | 14px |
| Body | Inter | 400 | 16px | 16px |
| Controls and card titles | Inter | 600 | 16px | 16px |
| Section headings and metrics | Plus Jakarta Sans | 700 | 28px | 28px |
| Hero | Plus Jakarta Sans | 700 | 72px | 48px |

Navigation and compact supporting text may use 14px Inter. Preserve the original logo typography embedded in the approved SVG.

Self-host WOFF2 font files where available. Preload the hero display weight and regular body weight. Use `font-display: swap`.

### Shared component styling

```css
.glass {
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-card);
  box-shadow: var(--glass-shadow);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  padding: 16px 24px;
  gap: 8px;
  border-radius: var(--radius-control);
  font: 600 16px/24px var(--body);
  white-space: nowrap;
  text-decoration: none;
}

.button-primary {
  color: var(--canvas);
  background: var(--cobalt);
}

.button-primary:hover {
  background: var(--cobalt-hover);
}

.button-secondary {
  color: var(--text);
  background: rgba(10, 16, 28, 0.88);
  border: 1px solid var(--steel);
  backdrop-filter: blur(16px);
}

@supports not (backdrop-filter: blur(1px)) {
  .glass {
    background: var(--surface);
  }
}
```

Never place white labels on Signal Cobalt. Use Obsidian Navy for primary action labels in every state.

---

## D. Motion direction

The motion language should suggest physical precision rather than spectacle.

| Element | Behavior | Timing |
|---|---|---|
| Hero photograph | Light drift or subtle scale from 1.02 to 1.05 | 24s alternating |
| Primary button | Background shift and 2px lift | 180ms |
| Preview cards | 4px lift and shadow refinement | 240ms |
| Section reveals | 16px upward translation to resting position | 480ms |
| Timeline | Connection rule expands once | 600ms |
| Dialog | Opacity and 8px vertical entrance | 220ms |
| Mobile menu | Opacity transition | 180ms |

Use `cubic-bezier(.22, 1, .36, 1)` for entrances. Restrict animated properties to transforms and opacity where practical.

Do not animate the hero headline into visibility. Scroll reveals must progressively enhance already-visible markup. Content remains readable if JavaScript fails.

**Splash recommendation:** Remove the existing splash entirely. The first meaningful frame must be the finished hero.

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }

  [data-reveal] {
    opacity: 1 !important;
    transform: none !important;
  }
}
```

---

## E. Accessibility

Target WCAG 2.2 AA across every public state.

### Contrast

Approximate contrast ratios for the locked palette:

| Foreground | Background | Ratio |
|---|---|---:|
| Cool White | Obsidian Navy | 16.5:1 |
| Cool Mist | Obsidian Navy | 9.1:1 |
| Cool White | Midnight Surface | 15.2:1 |
| Cool Mist | Midnight Surface | 8.4:1 |
| Cool White | Elevated Navy | 14.1:1 |
| Obsidian Navy | Signal Cobalt | 5.34:1 |
| Obsidian Navy | Signal Cobalt Hover | 6.5:1 |
| Steel Rule | Obsidian Navy | 4.1:1 |

Validate actual composited backgrounds rather than relying exclusively on token ratios. Maintain at least 4.5:1 for normal text and 3:1 for meaningful boundaries and large text.

### Interaction requirements

- Provide a `Skip to content` link.
- Use `header`, `nav`, `main`, `section`, and `footer` landmarks.
- Exactly one H1. Give each content section a unique H2.
- Use genuine buttons for actions and anchors for navigation.
- Give every interactive control a visible keyboard focus state.
- Keep focus inside the open dialog and restore it to its triggering control on close.
- Announce form errors and confirmations with appropriate live regions.
- Ensure carousel controls are usable without gestures.
- Support 200% text zoom and reflow without clipping.
- Never rely solely on color to convey status.

```css
:focus-visible {
  outline: 3px solid var(--ice);
  outline-offset: 4px;
}

::selection {
  color: var(--canvas);
  background: var(--ice);
}
```

### Image alternatives

| Asset | Alt treatment |
|---|---|
| `lockup-dark.svg` | `ARTEX Data` |
| `hero-editorial.jpg` | Empty alt, decorative |
| `studio-craft.jpg` | `Faceted glass prism reflecting cobalt light.` |
| `ambient-horizon.jpg` | Empty alt, decorative |
| Taqueria San Jose preview | `Mobile website preview for Taqueria San Jose in Grand Rapids.` |
| Sandy's Donuts preview | `Mobile website preview for Sandy's Donuts in Grand Rapids.` |
| Rayo's Taqueria preview | `Mobile website preview for Rayo's Taqueria in Dallas.` |
| Forest Nails and Spa preview | `Mobile website preview for Forest Nails and Spa in Dallas.` |
| UniqueCutz Barbershop preview | `Mobile website preview for UniqueCutz Barbershop in Grand Rapids.` |

Decorative reflections, device frames, and the founder-section watermark must be hidden from assistive technology.

---

## F. Image art direction

Produce three cohesive editorial photographs in Higgsfield. Treat them as a commissioned architectural photography series shot under the same lighting conditions.

The visual signature is physical glass, authentic reflections, controlled black levels, and directional cobalt light. Avoid abstract stock imagery, floating interface panels, circuitry, neon grids, excessive particles, and futuristic cityscapes.

### Visual 01: Hero

**File:** `hero-editorial.jpg`  
**Master:** 3200 × 1800px  
**Aspect ratio:** 16:9

**Exact generation prompt**

```text
Ultra photorealistic architectural editorial photograph for a
premium institutional operating studio. A monumental arrangement
of dark smoked architectural glass planes and a precision-cut
transparent faceted prism structure, photographed at night inside
a minimal modern architectural space. Sculptural geometric edges
catch a controlled luminous midnight cobalt light from the upper
right. Deep obsidian navy shadows, subtle ice blue edge reflections,
dark brushed metal details, believable optical refraction, natural
light falloff, restrained atmospheric depth, premium architectural
photography, physically realistic materials.

The luminous architectural subject is strongly weighted to the
rightmost 45 percent of the frame. The entire left third is calm
and almost uniformly dark navy, providing clean negative space.
Keep the left half visually quiet. Strong dimensional composition,
deliberate asymmetry, elegant diagonal geometry, subtle glass
reflections, deep blacks with preserved shadow detail.

Midnight Cobalt palette: #0A101C, #10192B, #152033, #1B4FBF,
#4285F4, restrained #B9D0FA highlights. Shot on a professional
full-frame camera, 35mm architectural lens, premium commercial
editorial art direction, crisp material detail, cinematic exposure,
natural photographic realism. Widescreen 16:9 composition.

Zero text, zero letters, zero numbers, zero typography, zero logos,
zero watermarks, zero people, zero faces, zero signage, zero
screens, zero interface elements. No cyberpunk, no purple,
no neon rainbow, no science fiction, no artificial lens flares.
```

**Crop direction:** Preserve the luminous right-hand edge on desktop. Produce an art-directed mobile crop prioritizing the upper right geometry with dark space behind the copy.

---

### Visual 02: Operating studio craftsmanship

**File:** `studio-craft.jpg`  
**Master:** 2400 × 1800px  
**Aspect ratio:** 4:3

**Exact generation prompt**

```text
Luxury architectural material study photographed in the same
midnight cobalt lighting environment as a premium institutional
studio campaign. Close editorial photograph of a perfectly
precision-cut optical glass prism resting on a dark matte navy
architectural work surface. Several thin smoked glass planes
align beside it with immaculate craftsmanship. Fine bevels,
subtle refraction, realistic contact shadows, restrained
architectural geometry and delicate cool blue light transmitted
through the glass onto the tabletop.

One carefully composed sculptural subject, tactile materials,
quiet confidence, visual precision, high-end industrial design
photography. Directional cobalt illumination from the upper right,
controlled ice blue reflections, rich obsidian shadows, subtle
brushed metal surface detail, believable physical scale and
weight. Full-frame camera, 65mm lens, moderate depth of field,
sharp central prism edges, natural optical imperfections,
cinematic editorial realism. Horizontal 4:3 composition.

Strict Midnight Cobalt palette: #0A101C, #10192B, #152033,
#1B4FBF, #4285F4, restrained #B9D0FA highlights.

Zero text, zero letters, zero numbers, zero logos, zero watermarks,
zero people, zero faces, zero hands, zero signage, zero screens.
No decorative symbols, no recognizable brand marks, no bright
background, no purple, no fantasy crystal, no excessive bloom.
```

**Crop direction:** Keep the prism slightly off-center. Preserve enough surrounding surface to distinguish the object from the background.

---

### Visual 03: Ambient horizon

**File:** `ambient-horizon.jpg`  
**Master:** 3200 × 1800px  
**Aspect ratio:** 16:9

**Exact generation prompt**

```text
Minimal cinematic architectural landscape photographed at night,
a vast dark navy reflective architectural floor meeting a
horizontal plane of smoked glass in the distance. A restrained
thin cobalt light emerges along the distant horizon and softly
diffuses across the surface. Subtle atmospheric haze, realistic
dark reflections, fine material texture, deep dimensional space,
quiet premium editorial photography.

Composition is extremely minimal and spacious. Keep the central
and upper portions of the frame dark and calm, with very low
visual detail. Place the luminous horizon in the lower third.
Soft pools of midnight blue light recede toward the edges.
No dominant object. Controlled cinematic exposure, rich shadow
detail, physically natural reflections, sophisticated commercial
architectural lighting. Full-frame camera, 50mm lens, widescreen
16:9 composition.

Strict Midnight Cobalt palette: obsidian navy #0A101C, midnight
surface #10192B, deep cobalt #1B4FBF, restrained optical
highlights #4285F4 and #B9D0FA.

Zero text, zero letters, zero numbers, zero typography, zero
logos, zero watermarks, zero people, zero faces, zero signage,
zero interface elements. No stars, no planets, no skyline,
no futuristic tunnel, no purple, no bright white light source.
```

### Production image pipeline

- Retain original JPG masters.
- Export AVIF and WebP variants at 640px, 960px, 1440px, 1920px, and 2560px where source resolution permits.
- Deliver the hero using a responsive `<picture>` element with `fetchpriority="high"`.
- Do not lazy-load the hero.
- Lazy-load subsequent images and preview screenshots.
- Set explicit image dimensions to prevent layout shift.
- Keep the primary desktop hero delivery under approximately 450KB and mobile under 220KB where visual quality permits.

### Social sharing image

**File:** `/og-image.jpg`  
**Dimensions:** 1200 × 630px, sRGB JPEG

Derive the social image from the approved hero master. Do not generate lettering inside Higgsfield.

1. Crop the photograph to 1200 × 630px, preserving the bright architectural subject on the right.
2. Apply the hero readability gradient.
3. Composite the original `lockup-dark.svg` at `x: 64px`, `y: 64px`, width 208px.
4. Add the approved headline in postproduction, left-aligned at `x: 64px`, vertically centered in the lower half.

   > Get more calls  
   > and bookings.

5. Use Plus Jakarta Sans, 72px, weight 700, Cool White.
6. Keep all essential content at least 64px from the image edges.
7. Export as an optimized JPEG under 500KB.

No simulated buttons, browser chrome, pricing, or additional promotional text.

---

## G. Social metadata

Use `https://artex-data.apps.grok.bot` consistently for the current deployment. Do not mix public metadata origins.

Render the following directly in the initial server-generated HTML response. Do not inject social metadata exclusively through client-side JavaScript.

```html
<title>ARTEX Data | Websites for Local Businesses</title>

<meta
  name="description"
  content="Done-for-you websites for local businesses in Grand Rapids and Dallas. See your live preview, approve the scope, and launch in 48 hours."
>

<link
  rel="canonical"
  href="https://artex-data.apps.grok.bot/"
>

<meta property="og:type" content="website">
<meta property="og:site_name" content="ARTEX Data">

<meta
  property="og:title"
  content="ARTEX Data | Get More Calls and Bookings"
>

<meta
  property="og:description"
  content="Done-for-you websites for local businesses in Grand Rapids and Dallas. See your live preview before you approve the work."
>

<meta
  property="og:url"
  content="https://artex-data.apps.grok.bot/"
>

<meta
  property="og:image"
  content="https://artex-data.apps.grok.bot/og-image.jpg"
>

<meta
  property="og:image:secure_url"
  content="https://artex-data.apps.grok.bot/og-image.jpg"
>

<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">

<meta
  property="og:image:alt"
  content="ARTEX Data. Get more calls and bookings. Architectural glass illuminated in midnight cobalt."
>

<meta name="twitter:card" content="summary_large_image">

<meta
  name="twitter:title"
  content="ARTEX Data | Get More Calls and Bookings"
>

<meta
  name="twitter:description"
  content="Done-for-you websites for local businesses in Grand Rapids and Dallas. See your live preview before you approve the work."
>
```

Also add `<meta name="twitter:image" content="https://artex-data.apps.grok.bot/og-image.jpg">` and `<meta name="twitter:image:alt" content="ARTEX Data. Get more calls and bookings. Architectural glass illuminated in midnight cobalt.">`. Publish the new preview image under the new filename `og-image.jpg` (not the old `og.jpg`) so platform caches refresh. In Next.js, set `metadataBase: new URL("https://artex-data.apps.grok.bot")` in the root layout.

Note: the Astra response reached its output limit at this point. Sections H and I below were completed by Marketing Bot to finish the spec.

---

## H. Acceptance checklist for CloudAgent

Run before publish, on the preview deployment:

1. **No checkout:** Zero checkout forms, carts, prices, Stripe embeds, Stripe.js, or public payment links anywhere on the site. The only Stripe mention is step 03 explanatory copy in How It Works.
2. **Six UI rules:** One focal point (hero H1 plus "Request Your Custom Demo"); every margin, padding, and gap a multiple of 8; only 14px, 16px, 28px, and 72px (48px hero on mobile) font sizes in authored UI; full-bleed hero image; glass surfaces with verified contrast; ambient cobalt washes derived from the hero lighting.
3. **Pre-Build Layout Contract:**
   - Grid columns: Hero text 7 of 12 columns at 1440px, 4 of 4 at 390px. Proof strip 4 columns at 1440px, 2x2 at 390px. Preview showcase 3 columns at 1440px, 1 snap card at 390px. Onboarding 4 columns at 1440px, 1 vertical timeline at 390px. Portfolio 2 columns (6 + 6) at 1440px, 1 at 390px. Founder 7 + 5 columns at 1440px, 1 at 390px. Final CTA 8 centered columns at 1440px, 1 at 390px. Footer 3 columns at 1440px, 1 at 390px.
   - `white-space: nowrap` on all buttons, tabs, and pills.
   - Touch targets at least 44px tall at 390px (spec uses 48px).
   - Trailing dead void inside any non-chart card at most 64px and at most 30% of card height.
   - Zero orphan last-row grid cells unless the last item spans the remaining columns.
   - Sticky header background alpha at least 0.92 (spec uses 0.96).
   - Header pills and badges never truncated.
   - One unique heading per section or card.
   - Routes: `/` (single page, anchors `#work`, `#process`, `#ventures`, `#founder`, `#contact`).
4. **Gate:** `node /workspace/operations/scripts/qa_layout_gate.mjs --url <preview_url> --routes /` must exit 0 at 1440x900 and 390x844.
5. **Visual QA:** Capture 1440px and 390px full-page PNGs and inspect them visually. Text summaries are not sign-off.
6. **Copy rules:** Zero em dashes and zero en dashes in page copy, metadata, alt text, and form states. The words "AI", "chatbot", "automation", and "agents" do not appear in client-facing copy or metadata. No invented testimonials, ratings, client counts, prices, or awards. Preview builds are labeled "Live preview", never "client".
7. **Form:** Demo and walkthrough intents submit to the existing inquiry endpoint or a server handler delivering to wade@artexdata.co. Success is shown only after server confirmation. No payment fields.
8. **Social preview QA:** Fetch raw HTML as `facebookexternalhit/1.1`. All OG tags in raw `<head>`, absolute https URLs on `artex-data.apps.grok.bot`, `og:image` returns 200 image/jpeg at 1200x630, declared dimensions match.
9. **Performance:** Hero delivered via responsive `<picture>` with `fetchpriority="high"`, explicit width and height on every image, no layout shift.

---

## I. Verified asset manifest (Marketing Bot, Dec 27, 2026)

All files live in `/workspace/operations/brand-kits/artex-data/website-overhaul/`. Generated with Higgsfield Seedream 5.5 at 2k from the exact Astra prompts in Section F. Every image was visually inspected: zero text, zero letters, zero logos, zero people, zero visible artifacts, cohesive Midnight Cobalt palette.

| File | Dimensions | Format | Use |
|---|---|---|---|
| `hero-editorial.jpg` | 2720 x 1536 (16:9) | JPEG q90, 494 KB | Full-bleed hero, desktop. Dark quiet left third for the headline, luminous faceted glass prism on the right. |
| `hero-editorial-master.png` | 2720 x 1536 | PNG master | Source for responsive AVIF/WebP exports. |
| `hero-editorial-mobile.jpg` | 780 x 1688 (390 x 844 at 2x) | JPEG q88 | Art-directed mobile hero: prism in the top band, fading into Obsidian Navy so the headline and CTAs sit on dark ground. |
| `studio-craft.jpg` | 2352 x 1760 (4:3) | JPEG q90, 477 KB | Operating portfolio section, left column. Optical glass block on a dark studio surface with cobalt refraction. |
| `studio-craft-master.png` | 2352 x 1760 | PNG master | Source master. |
| `ambient-horizon.jpg` | 2720 x 1536 (16:9) | JPEG q90, 336 KB | Onboarding band (darkened) and final conversion band. Thin cobalt horizon low in frame, calm dark upper area for the glass CTA panel. |
| `ambient-horizon-master.png` | 2720 x 1536 | PNG master | Source master. |
| `og-image.jpg` | 1200 x 630 | JPEG q90, 82 KB | Social preview. Derived from the hero: readability gradient, original `lockup-dark.svg` composited top left, headline "Get more calls and bookings." in Plus Jakarta Sans 700, steel rule underline. |
| `lockup-dark.svg` | 850 x 180 viewBox | SVG | Copy of the approved Faceted Prism A lockup used for compositing. |
| `previews/taqueria-san-jose-390.png` | 390 x 844 | PNG | Real mobile capture of https://taqueria-san-jose.apps.grok.bot for the showcase device frame. |
| `previews/sandys-donuts-390.png` | 390 x 844 | PNG | Real mobile capture of https://sandys-donuts.apps.grok.bot. |
| `previews/rayos-taqueria-390.png` | 390 x 844 | PNG | Real mobile capture of https://rayos-taqueria.apps.grok.bot. |
| `previews/forest-nails-390.png` | 390 x 844 | PNG | Real mobile capture of https://forest-nails.apps.grok.bot. |
| `previews/uniquecutz-barbershop-390.png` | 390 x 844 | PNG | Real mobile capture of https://uniquecutz-barbershop.apps.grok.bot. |

Implementation notes from visual inspection:

- Hero: the left 40 percent is near-uniform dark navy, so the specified left-to-right gradient is sufficient for Cool White text. Keep `object-position` right-weighted on tablet widths so the prism is not cropped away.
- Mobile hero: use `hero-editorial-mobile.jpg` with the copy anchored in the lower dark half. Do not place copy over the prism.
- Ambient horizon: the horizon line sits around 62 percent of the frame height with a bright core at center. Place the final CTA glass panel above the horizon line or add an Obsidian Navy overlay of at least 40 percent behind text, then verify 4.5:1 contrast on the rendered pixels.
- Studio craft: foreground glass sheets on the left are darker and slightly soft. Crop from the right if a tighter composition is needed, keeping the central glass block.
- Showcase captures are real screenshots of live preview builds taken Dec 27, 2026. If a preview is later unpublished or set private, drop that card rather than substituting a generated image.
- Serve production images as optimized WebP/AVIF with JPEG fallback. The JPEG files above are delivery-ready fallbacks.
