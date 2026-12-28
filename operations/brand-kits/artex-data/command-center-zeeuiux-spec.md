# ARTEX Command Center: @zeeuiux 6-Rule Design Audit and Change Spec

- **Date:** Sunday, December 27, 2026 (ET)
- **Author:** Marketing Bot
- **Target branch:** `cursor/artex-command-center-b9d8`
- **Live app:** https://artex-command-center.apps.grok.bot
- **Status:** GREEN LIGHT received from Executive assistant. This spec is ready for immediate CloudAgent implementation on `cursor/artex-command-center-b9d8`.
- **Scope guard:** Visual layer only. Do not change finance math, `POST /api/bot/finance-sync` payloads, the 10-second auto-refresh, password auth, CRM actions, the `/sign` agreement flow, or the light/dark toggle behavior.
- **Copy guard:** Zero em dashes and zero en dashes in any UI copy. Use periods, commas, colons, or plain hyphens in compound words.

## Evidence Base (What This Audit Is Grounded In)

| Source | Date (ET) | What it shows |
|---|---|---|
| `/workspace/operations/qa-screenshots/command-center-ux-audit/command_center_4view_sheet.png` | Dec 25, 6:42 PM | Portfolio desktop 1440x900, Funds Graphs desktop 1440, CRM desktop 1440x900, Portfolio mobile 390x844 |
| `/workspace/operations/qa-screenshots/command-center-astra-overhaul/` | Dec 25, 7:07 PM to 7:23 PM | Contains only `pass1_prompt.txt`, `pass1b_prompt.txt`, `pass2_prompt.txt`. **No screenshots were saved in this folder.** |
| Live compiled stylesheet `/_next/static/css/b8849c272cffe8b7.css` (local copy pulled Dec 27, 1:00 PM at `/workspace/cc-watcher-probe/`) | Dec 27, 1:00 PM | Current deployed CSS. It contains the pass2 fixes (CRM fixed action tracks `96px 112px 108px 32px`, compact empty chart plot `116px`, venture card row structure, 3-column mobile filters), so the deployed build is post-pass2. |
| Read-only headless captures of public `/login` and `/sign?tier=growth` at 1440x900 and 390x844 | Dec 27, 1:05 PM | Current login and agreement surfaces. Saved in `/workspace/tmp/cc-zee/`. |
| `/workspace/operations/notes/2026-12-25-astra-command-center-overhaul-pass2.md`, `tokens.css`, `PALETTE.md` | Dec 24 to Dec 25 | Pass2 layout contract and Midnight Cobalt brand kit |

**Honesty note:** The newest saved dashboard screenshots predate pass2. Dashboard findings below combine those screenshots (layout, hierarchy, header treatment) with the current deployed CSS (exact sizes, spacing, colors after pass2). The CloudAgent must capture fresh `1440px` and `390px` baseline screenshots of Portfolio, Funds Graphs, CRM, Ventures, `/login`, and `/sign` on the branch before changing anything, and compare against them after.

---

## 1. Current-State Visual Audit

### 1.1 Strengths to preserve (do not regress)

1. **Midnight Cobalt identity:** dark canvas, cobalt accents, Faceted Prism A mark and ARTEX DATA lockup in the header, prism splash boot sequence (`#artex-boot-splash`), prism favicon set (`?v=prism1`).
2. **Live finance and SVG Funds Graphs:** Available, Pending, Total Stripe balance, Settled deposits, Active Care Plan MRR, Stripe fees MTD, Open disputes, plus the 3 SVG Funds Graphs (Cash Flow and MRR, Profit and SDE Margin, Burn and Runway) with legends, callouts, and tabular numerals (`font-variant-numeric: tabular-nums` is already on `.kpi-value` and `.num`).
3. **Pass2 functional layout fixes:** fixed CRM action columns, ellipsis on descriptions, 3-column expanded drawer metadata, compact empty charts, compressed mobile pipeline strip, 3-up mobile filters, aligned venture cards.
4. **Mobile responsiveness:** mobile nav row, 2-column KPI grid, stacked finance strip, mobile lead card rows.
5. **Readable base contrast on flat panels:** current ink `#f3f6fc` on panel `#101a2c` is `16.08:1`; muted `#91a3be` on panel is `6.79:1`.
6. **Light mode toggle** and the public `/sign` agreement page.

### 1.2 Gaps against each of the 6 rules

**Rule 1: Visual Hierarchy**
- In the Portfolio screenshots the largest text is the slogan `SEE WHAT MATTERS. OPERATE AT SCALE.` It is a marketing line, not a decision metric, so the eye lands on decoration first.
- Seven finance KPI cards render at near-equal weight (all `$0.00`), so no single number is the focal point.
- The amber outlined `SYNC STALE` badge sits at the right of the `STRIPE LIVE CASH AND FUNDS` header and competes with the header status `Live last synced`, a contradiction already flagged in the Dec 25 UX audit.
- Current CSS still spreads KPI emphasis thin: `.kpi-card-primary .kpi-value` is `34px`, `.kpi-value` is `30px`, `.kpi-value-secondary` is `22px`, `.pipeline-value` is `20px`. The primary value is only `4px` larger than its neighbors.
- CRM desktop: the page title `CRM` is the largest element, while the lead's next action and deal value carry the real decision weight.

**Rule 2: 8-Point Grid**
Off-grid spacing in the current deployed CSS (counts are occurrences):
- Gaps: `12px` (27), `6px` (23), `10px` (16), `14px` (6), `2px`, `4px`, `3px`, `20px` (2), `28px` (1), `40px` (1).
- Padding: `20px` (5), `12px`, `14px`, `18px`, `10px 12px`, `11px 14px`, `22px 18px`, `20px 22px`, `22px 24px`, `32px 28px` (login card), `2px 8px`.
- Margins: `12px`, `14px`, `6px`, `4px`, `2px`.
- Component padding: `.card` `18px`; current cards `20px`; `.lead-expand` `16px 20px 20px`; `.pipeline-cell` `12px 16px`; mobile `.pipeline-cell` `10px 14px`; mobile `.lead-row` `14px`.
- Header: `.app-header-row` desktop `padding: 0 32px` is on grid, but mobile `min-height: 52px` and `padding: 0 12px` are off grid. Nav links use `padding: 0 12px`.
- Page gutters: desktop `32px` (on grid), tablet `24px` (on grid), mobile `16px` (on grid). Gutters are fine; internal card spacing is not.
- Radii sprawl: `8px`, `10px`, `12px`, `14px`, `16px`, `999px`.

**Rule 3: Strict 4-Size Type Scale**
The deployed CSS declares at least 20 distinct font sizes: `10px`, `11px`, `12px`, `13px`, `13.5px`, `14px`, `15px`, `16px`, `17px`, `1.05rem` (`16.8px`), `1.15rem` (`18.4px`), `1.2rem` (`19.2px`), `20px`, `22px`, `24px`, `26px`, `28px`, `30px`, `34px`, plus `clamp(1.55rem, 2.6vw, 2.05rem)`.
- Most frequent sizes are the smallest ones: `12px` (21), `13px` (17), `11px` (13). Buttons, nav, labels, pills, chart axes, and sync status all sit at `11px` to `13px`.
- No focal metric exists: the largest number is `34px` desktop and `26px` mobile.
- `/sign` body copy is `15px`; `/login` heading is `1.2rem`.

**Rule 4: Full-Bleed Header/Hero**
- `.app-header` is a flat solid `var(--nav)` (`#0b1220`) bar with `backdrop-filter: none`.
- The page canvas is a flat `#090f1c`. The stylesheet has zero `background-image` declarations and zero radial gradients.
- `/login` is a flat `#0A101C` field with a solid `#10182A` card. `/sign` is a flat `#0A101C` page.
- Nothing edge-to-edge carries brand atmosphere, so the dashboard reads as a generic admin template.

**Rule 5: Layered Glass**
- `backdrop-filter: blur(16px)` appears twice in the stylesheet, but the later `.app-header` rule overrides it to `none`. No visible glass surface remains.
- KPI, chart, and venture cards are opaque `var(--panel)` (`#101a2c`) with `border-subtle` and a soft shadow. There is no depth layering over any visual.
- The login card is opaque `#10182A`.

**Rule 6: Ambient Light**
- No ambient wash, glow, or hero-derived lighting exists. Cards rely on `inset 0 1px 0` highlights only.
- The deployed palette drifted from the brand kit: canvas `#090f1c` vs brand Obsidian Navy `#0A101C`; panel `#101a2c` vs Midnight Surface `#10192B`; primary `#2864e8` vs Signal Cobalt `#4285F4`; display font remapped to Inter instead of Plus Jakarta Sans.
- Chart series colors (blue, coral, green, amber in the Funds Graphs screenshot) are not tied to the brand ramp, so charts feel separate from the shell.

---

## 2. The 6 @zeeuiux Concrete Design Constraints (In Order)

### Rule 1: Visual Hierarchy

**Overview / Portfolio (Command view)**
- **#1 focal element:** one hero metric, **Available cash** (label: `AVAILABLE CASH`), rendered at `72px` desktop / `48px` mobile, weight `600`, tabular numerals, color `--ink` on glass. It sits left-aligned inside the full-bleed hero band.
- **Why Available cash:** it is the settled money the founder can actually use. If the finance payload exposes a clearer portfolio net cash figure, keep the same slot and label it with the exact payload meaning. Never relabel pending funds as available.
- **Supporting line under the focal metric (`16px`):** `Pending $X` and `Settled deposits $X`, separated by a middle dot or a `16px` gap. No badges in this line.
- **Single primary action:** `Refresh data` is not primary. The Overview has no destructive or revenue action, so the single primary action is **`Review CRM pipeline`** (links to CRM), styled as the only filled button in the hero (`--zee-cta-fill`, see Rule 6). All other hero controls (`Refresh`, theme toggle, account) stay ghost or icon-only.
- **Secondary KPI row (demoted):** Pending, Total Stripe balance, Settled deposits, Active Care Plan MRR as four glass KPI cards at `28px` values. Stripe fees MTD and Open disputes move into the existing compact `.finance-strip` at `16px` values with `14px` labels.
- **Demote the slogan:** remove `SEE WHAT MATTERS. OPERATE AT SCALE.` from the dashboard. Replace the kicker with `PORTFOLIO` at `14px` uppercase, tracking `0.08em`, color `--zee-ice`.
- **Demote status chrome:** merge `Live last synced HH:MM:SS` and the Stripe freshness state into one `14px` status chip in the header. Show `Sync stale` only inside that chip, in `--warning`, never as a separate amber outlined box.
- **CRM:** page title drops to `28px`. Inside each lead row the business name is `16px` weight `600`, deal value `16px` weight `600` tabular, next action `14px`. Exactly one filled primary button per row (already the pass2 pattern).
- **Ventures:** venture name `28px` is not needed; use `16px` weight `600` for card titles and `28px` only for the page heading. Each card gets one lead metric at `28px` (Pipeline value), other metrics at `16px`.
- **Funds Graphs:** chart titles `16px` weight `600`; the latest value callout per chart may use `28px`.

### Rule 2: 8-Point Grid

Add to the global token block:

```css
:root {
  --space-1: 8px;
  --space-2: 16px;
  --space-3: 24px;
  --space-4: 32px;
  --space-6: 48px;
  --space-8: 64px;

  --header-h-desktop: 64px;
  --header-h-mobile: 64px;
  --mobile-nav-h: 48px;
  --hero-h-desktop: 384px;   /* 48 x 8 */
  --hero-h-mobile: 320px;    /* 40 x 8 */
  --gutter-desktop: 32px;
  --gutter-tablet: 24px;
  --gutter-mobile: 16px;
  --card-pad-desktop: 24px;
  --card-pad-mobile: 16px;
  --grid-gap: 16px;
  --section-gap: 32px;
  --radius-card: 16px;
  --radius-control: 8px;
  --radius-chip: 8px;
}
```

Rules:
- Every `margin`, `padding`, `gap`, and positional offset in layout must be one of `0`, `8`, `16`, `24`, `32`, `48`, `64px`.
- Exceptions allowed only for: `1px` hairlines, `2px` focus rings, icon glyph sizes, and the `44px` minimum touch target height (accessibility, not spacing). Control heights: buttons and inputs `48px` desktop and mobile.
- Replacement map: `2px`, `3px`, `4px`, `6px` gaps become `8px`; `10px`, `11px`, `12px`, `14px` become `8px` or `16px` (use `8px` inside a control, `16px` between sibling elements); `18px`, `20px`, `22px` padding becomes `16px` or `24px`; `28px` section margin becomes `32px`; `40px` header gap becomes `32px`.
- Card padding: `24px` desktop, `16px` mobile. KPI grid gap `16px`. Section gap `32px` desktop, `24px` mobile.
- Header: `64px` tall at all widths, horizontal padding `32px` desktop, `16px` mobile. Mobile nav row `48px`.
- `390px` mobile: `16px` side gutters, content width `358px`. Hero content inset `16px`. Glass KPI cards stack 1 column for the focal metric, then 2 columns for secondary KPIs with `16px` gap (card width `(358 - 16) / 2 = 171px`).
- Radii: cards and glass panels `16px`, controls `8px`, chips `8px`. Remove `10px`, `12px`, `14px` radii. Pills may keep `999px` only for status dots.
- CRM fixed action tracks from pass2 (`96px 112px 108px 32px`, row `112px 372px`) are alignment tracks, not spacing, and stay unchanged. Only their gaps and padding snap to `8px`/`16px`.

### Rule 3: Strict 4-Size Type Scale

Lock the whole app, including `/login`, `/sign`, splash fallback text, charts, tables, and modals, to exactly these sizes:

| Token | Desktop | Mobile | Line height | Weight | Tracking | Use |
|---|---|---|---|---|---|---|
| `--fs-meta` | `14px` | `14px` | `20px` | `500` | `0.01em` (uppercase labels `0.08em`) | Labels, meta, badges, pills, table captions, chart axis and legend text, sync status, footer |
| `--fs-body` | `16px` | `16px` | `24px` | `400` (nav and buttons `500`, emphasis `600`) | `0` | Body, nav, inputs, buttons, table cells, lead names, CRM deal values, chart titles |
| `--fs-section` | `28px` | `28px` | `36px` | `600` | `-0.02em` | Page headings, section headers, secondary KPI values |
| `--fs-focal` | `72px` | `48px` | `72px` desktop, `56px` mobile | `600` | `-0.03em` | The single focal metric only (Available cash on Overview). One instance per view. |

```css
:root {
  --fs-meta: 14px;    --lh-meta: 20px;
  --fs-body: 16px;    --lh-body: 24px;
  --fs-section: 28px; --lh-section: 36px;
  --fs-focal: 72px;   --lh-focal: 72px;
}
@media (max-width: 640px) {
  :root { --fs-focal: 48px; --lh-focal: 56px; }
}
.num, .kpi-value, .focal-metric, .pipeline-value, .lead-deal {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: "tnum" 1, "lnum" 1;
}
```

- At any viewport only 4 sizes render: `14`, `16`, `28`, and either `72` (desktop) or `48` (mobile).
- **Prohibited sizes:** `10px`, `11px`, `12px`, `13px`, `13.5px`, `15px`, `17px`, `18px`, `20px`, `22px`, `24px`, `26px`, `30px`, `34px`, all `rem` sizes other than the tokens above, and `clamp()` font sizes.
- SVG chart text: set `font-size` in CSS pixels through classes (`.chart-axis`, `.chart-value`, `.chart-callout-copy` to `14px`), and make sure the SVG `viewBox` scales so rendered text does not drop below `14px` at `390px`. If a chart cannot fit `14px` labels on mobile, reduce tick count instead of font size.
- Fonts: keep Inter for UI. Restore Plus Jakarta Sans only for the focal metric and page headings if it is already loaded; otherwise Inter everywhere. Do not add a new font request.
- `/sign` agreement text: `16px` body, `24px` line height (currently `15px`).

### Rule 4: Full-Bleed Header/Hero

**Asset**
- Final path in repo: `public/brand/hero-command-center.jpg` (served as `/brand/hero-command-center.jpg`), with `public/brand/hero-command-center-mobile.jpg`.
- Source of truth on the box: `/workspace/operations/brand-kits/artex-data/hero-command-center.jpg` and `/workspace/operations/brand-kits/artex-data/hero-command-center-mobile.jpg`.
- **Current asset status:** no suitable hero exists yet. `/workspace/artex_fb_cover.jpg` (`1280x720`) and `logos/cover-banner.svg` carry the baked-in `ARTEX DATA` wordmark and are `1280px` wide, so they cannot be the hero. A bespoke text-free image must be produced (see Section 4).
- Desktop master: `1920x480`, JPEG quality `82`, target under `220 KB`. Also export `3840x960` only if file size stays under `450 KB`.
- Mobile crop: `780x640` (renders at `390x320`), focal point on the cobalt light arc at the right third, JPEG under `90 KB`.
- Format fallback: also export AVIF or WebP if the build pipeline supports it; JPEG stays the base.

**Art-direction prompt (for the bespoke generation, text-free):**

> Wide cinematic architectural photograph, 1920x480 panoramic crop. A dark obsidian navy interior (#0A101C) of smooth glass and polished dark stone, with a single curved architectural glass wall on the right third catching a soft cobalt blue light (#4285F4) that fades into steel blue (#324467) and deep beam glow (#1A2537). A faint horizontal horizon line of cool light across the lower third, subtle reflections on a dark still water floor. Left two thirds remain calm, dark, and low detail so large white numerals stay legible. No text, no letters, no logos, no people, no UI, no charts. Premium, quiet, editorial, photoreal, fine grain, no neon, no purple, no warm orange.

**Layout**
- The hero band spans the full viewport width directly beneath the `64px` header (or behind a transparent header, see below), height `384px` desktop, `320px` mobile.
- Header becomes transparent over the hero: `background: transparent`, and gains the glass treatment only after scroll (`.app-header.is-scrolled`).
- Hero content: kicker `PORTFOLIO`, focal metric, supporting line, primary action, and the status chip, all inside the `1264px` max content width with the standard gutters.
- The four secondary glass KPI cards overlap the bottom edge of the hero by `48px` desktop (`32px` mobile) to create the layered depth.
- CRM and Ventures: use a shorter full-bleed hero band, `192px` desktop and `160px` mobile, same image with `object-position: 70% 50%`, carrying the page title and one summary figure (CRM: pipeline value at `28px`).
- `/login`: full-bleed hero as the page background (`background-size: cover`), login card becomes glass.
- `/sign`: short full-bleed hero band `160px` behind the agreement title only. Keep the agreement text on a solid surface for reading comfort.

```css
.zee-hero {
  position: relative;
  isolation: isolate;
  width: 100%;
  min-height: var(--hero-h-desktop);
  background-color: #0A101C; /* fallback before image loads or if image fails */
  overflow: hidden;
}
.zee-hero__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 70% 50%;
  z-index: -2;
}
.zee-hero__scrim {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(90deg, rgba(10,16,28,0.88) 0%, rgba(10,16,28,0.64) 48%, rgba(10,16,28,0.24) 100%),
    linear-gradient(180deg, rgba(10,16,28,0.32) 0%, rgba(10,16,28,0.00) 40%, rgba(10,16,28,0.80) 100%);
}
.zee-hero__inner {
  width: min(1264px, 100%);
  margin: 0 auto;
  padding: 48px var(--gutter-desktop) 64px;
}
.zee-hero--compact { min-height: 192px; }
@media (max-width: 640px) {
  .zee-hero { min-height: var(--hero-h-mobile); }
  .zee-hero__img { object-position: 62% 50%; }
  .zee-hero__inner { padding: 32px var(--gutter-mobile) 48px; }
  .zee-hero--compact { min-height: 160px; }
}
```

Markup: use `<picture>` with the mobile source under `(max-width: 640px)`, `fetchpriority="high"`, explicit `width` and `height`, empty `alt=""` (decorative). No external CDN or stock image URLs.

**Fallback if the image is not yet in the repo:** render the hero with `background-color: #0A101C` plus the Rule 6 ambient radial washes only. This keeps the layout identical so the image can drop in later with no layout change. Do not substitute the wordmark cover.

### Rule 5: Layered Glass (Glassmorphism)

```css
:root, [data-theme="dark"] {
  --glass-fill: rgba(10, 16, 28, 0.64);
  --glass-fill-strong: rgba(10, 16, 28, 0.76);   /* chips and small text over brighter hero areas */
  --glass-border: rgba(185, 208, 250, 0.18);
  --glass-border-strong: rgba(185, 208, 250, 0.28);
  --glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --glass-shadow: 0 16px 40px rgba(0, 0, 0, 0.32);
  --glass-blur: blur(16px) saturate(140%);
  --glass-text: #F3F6FC;
  --glass-text-secondary: #B7C4D9;
  --glass-text-muted: #A7B4C9;
}
[data-theme="light"] {
  --glass-fill: rgba(255, 255, 255, 0.72);
  --glass-fill-strong: rgba(255, 255, 255, 0.84);
  --glass-border: rgba(16, 24, 40, 0.12);
  --glass-border-strong: rgba(16, 24, 40, 0.20);
  --glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.90);
  --glass-shadow: 0 16px 40px rgba(16, 24, 40, 0.10);
  --glass-text: #101828;
  --glass-text-secondary: #475467;
  --glass-text-muted: #4A5870;
}

.glass {
  background: var(--glass-fill);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-card);
  box-shadow: var(--glass-highlight), var(--glass-shadow);
  color: var(--glass-text);
}
.glass-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 0 16px;
  border-radius: var(--radius-chip);
  background: var(--glass-fill-strong);
  -webkit-backdrop-filter: var(--glass-blur);
  backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-border);
  font-size: var(--fs-meta);
  line-height: var(--lh-meta);
  color: var(--glass-text-secondary);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass, .glass-chip { background: rgba(10, 16, 28, 0.92); }
  [data-theme="light"] .glass, [data-theme="light"] .glass-chip { background: rgba(255, 255, 255, 0.96); }
}
@media (prefers-reduced-transparency: reduce) {
  .glass, .glass-chip { -webkit-backdrop-filter: none; backdrop-filter: none; background: rgba(10, 16, 28, 0.94); }
}
```

Apply glass to: the focal metric panel (optional, may sit directly on the scrim), the four secondary KPI cards overlapping the hero, the header status chip, the hero primary action's neighboring ghost controls, the scrolled header, and the `/login` card.

Keep solid (not glass): Funds Graphs cards, CRM lead list, Ventures cards, tables, drawers, modals, and the `/sign` agreement body. Glass is reserved for elements that float over the hero, so it stays meaningful and text-heavy areas stay calm.

**WCAG contrast verification (computed, alpha-composited):**

| Text | Surface | Ratio | Result |
|---|---|---|---|
| `#f3f6fc` ink | glass `0.64` over Obsidian `#0A101C` | `16.70:1` | AAA |
| `#b7c4d9` secondary | glass `0.64` over Beam Glow `#1A2537` | `9.56:1` | AAA |
| `#91a3be` current muted | glass `0.64` over Beam Navy `#324467` | `5.73:1` | AA |
| `#91a3be` current muted | glass `0.64` over Deep Cobalt `#1B4FBF` | `5.25:1` | AA |
| `#91a3be` current muted | glass `0.64` over Signal Cobalt `#4285F4` | `4.00:1` | **FAIL** |
| `#A7B4C9` brand mist | glass `0.64` over Signal Cobalt `#4285F4` | `4.92:1` | AA |
| `#f3f6fc` ink | glass `0.64` over Signal Cobalt `#4285F4` | `9.47:1` | AAA |
| `#101828` light ink | light glass `0.72` over Steel Rule `#627597` | `12.41:1` | AAA |
| `#475467` light secondary | light glass `0.72` over Steel Rule `#627597` | `5.38:1` | AA |
| `#ffffff` | live primary button `#2864e8` | `5.15:1` | AA |
| `#ffffff` | Signal Cobalt `#4285F4` | `3.56:1` | **FAIL** |
| `#0A101C` | Signal Cobalt `#4285F4` | `5.34:1` | AA |

Requirements that follow:
- On glass, use `--glass-text-muted: #A7B4C9` (brand mist) instead of the current `#91a3be`, so muted labels pass even over the brightest cobalt area.
- The hero scrim must keep the left content zone dark. Do not place glass with `14px` labels over an unscrimmed cobalt highlight.
- Never put white text on Signal Cobalt `#4285F4`. Primary buttons on dark use either the current `#2864e8` with white text (`5.15:1`) or Signal Cobalt `#4285F4` with Obsidian `#0A101C` text (`5.34:1`). Pick one and apply it to every primary button, including `/login` and `/sign`.
- Verify contrast on real renders by sampling the pixels behind each glass card in the `1440px` and `390px` screenshots, not only by token math.

### Rule 6: Ambient Light

Derive every surface and glow from the Midnight Cobalt hero: obsidian left field, steel blue beam on the right, ice highlight.

```css
:root, [data-theme="dark"] {
  /* Surface elevation ramp, brand kit values */
  --canvas: #0A101C;          /* Obsidian Navy */
  --nav: #0A101C;
  --panel: #10192B;           /* Midnight Surface */
  --elevated: #152033;        /* Elevated Navy */
  --inset: #0C1525;
  --border-hairline: #24344F; /* Slate Hairline, decorative */

  /* Ambient light from the hero */
  --ambient-beam: #324467;    /* Architectural Beam */
  --ambient-glow: #1A2537;    /* Beam Glow */
  --ambient-cobalt: #4285F4;  /* Signal Cobalt */
  --ambient-ice: #B9D0FA;     /* Ice Glow */
  --zee-ice: #B9D0FA;

  --ambient-hero-wash:
    radial-gradient(60% 120% at 82% 38%, rgba(66, 133, 244, 0.22) 0%, rgba(50, 68, 103, 0.14) 38%, rgba(10, 16, 28, 0) 72%),
    radial-gradient(40% 80% at 12% 100%, rgba(26, 37, 55, 0.60) 0%, rgba(10, 16, 28, 0) 70%);
  --ambient-focal-glow:
    radial-gradient(closest-side, rgba(185, 208, 250, 0.14) 0%, rgba(66, 133, 244, 0.08) 45%, rgba(10, 16, 28, 0) 100%);
  --ambient-page-wash:
    radial-gradient(80% 40% at 50% 0%, rgba(26, 37, 55, 0.55) 0%, rgba(10, 16, 28, 0) 100%);

  /* CTA: choose one pairing app-wide */
  --zee-cta-fill: #4285F4;
  --zee-cta-text: #0A101C;   /* 5.34:1 */
  --zee-cta-hover: #5B96F6;

  /* Chart harmony */
  --chart-1: #4285F4;  /* cash in, primary series */
  --chart-2: #B9D0FA;  /* net cash, ending cash */
  --chart-3: #627597;  /* cash out, neutral comparison */
  --chart-4: #47B390;  /* MRR, positive (existing success family) */
  --chart-negative: #F07171; /* keep existing negative/burn semantics */
  --chart-grid: rgba(185, 208, 250, 0.10);
}
[data-theme="light"] {
  --ambient-hero-wash:
    radial-gradient(60% 120% at 82% 38%, rgba(27, 79, 191, 0.12) 0%, rgba(185, 208, 250, 0.18) 40%, rgba(246, 248, 252, 0) 72%);
  --ambient-page-wash:
    radial-gradient(80% 40% at 50% 0%, rgba(185, 208, 250, 0.28) 0%, rgba(246, 248, 252, 0) 100%);
  --chart-1: #1B4FBF;
  --chart-2: #627597;
  --chart-3: #6E7F99;
  --chart-grid: rgba(16, 24, 40, 0.08);
}
.zee-hero::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: var(--ambient-hero-wash);
  pointer-events: none;
}
.focal-metric-wrap { position: relative; }
.focal-metric-wrap::before {
  content: "";
  position: absolute;
  inset: -32px;
  background: var(--ambient-focal-glow);
  pointer-events: none;
  z-index: -1;
}
body { background-color: var(--canvas); background-image: var(--ambient-page-wash); background-repeat: no-repeat; }
```

- Light mode keeps the hero image but adds a light scrim (`rgba(246,248,252,0.72)` to `rgba(246,248,252,0.40)`) so dark text stays legible; alternatively use the same dark hero band in both themes if the light scrim muddies the photo. Decide on the render, and record which was chosen.
- Venture accents (Happel Digital `#E36252`, ParcelMark `#47B390`, Deadstock `#EC8C3E`) stay as identity markers only, never as ambient light.
- Keep semantic warning, success, and danger colors for status only.
- Ambient layers must never reduce text contrast below `4.5:1`.

---

## 3. Component-by-Component Implementation Checklist for CloudAgent

**Branch:** `cursor/artex-command-center-b9d8`. One PR. Visual layer only.

### 3.0 Baseline
- [ ] Check out `cursor/artex-command-center-b9d8`.
- [ ] Capture baseline screenshots at `1440x900` and `390x844` for Portfolio, Funds Graphs, CRM collapsed, CRM expanded, Ventures, `/login`, `/sign?tier=growth`, dark and light.
- [ ] Record current finance values shown so post-change values can be compared exactly.

### 3.1 Global tokens (`app/globals.css` or the single global stylesheet)
- [ ] Add `--space-*`, `--fs-*`, `--lh-*`, glass, ambient, radius, header, hero, and gutter tokens from Section 2.
- [ ] Restore brand canvas `#0A101C`, panel `#10192B`, elevated `#152033` in dark mode.
- [ ] Replace every prohibited font size and off-grid spacing listed in Sections 1.2 and 2.

### 3.2 Header and navigation
- [ ] Header `64px` at all widths, padding `32px` desktop, `16px` mobile. Transparent over hero; `.is-scrolled` applies `.glass`.
- [ ] Keep Faceted Prism A lockup at `32px` height desktop; mobile emblem `32px` (currently `28px`, acceptable as icon size).
- [ ] Nav links `16px`, padding `0 16px`, active state keeps accent soft background.
- [ ] Merge live sync and Stripe freshness into one `.glass-chip` at `14px`.
- [ ] Mobile nav row `48px`, labels `14px`.

### 3.3 Overview hero and KPI strip
- [ ] Add `.zee-hero` with `<picture>` image, scrim, ambient wash, and fallback background.
- [ ] Remove slogan `SEE WHAT MATTERS. OPERATE AT SCALE.`
- [ ] Focal metric `AVAILABLE CASH` at `--fs-focal`, tabular numerals, with supporting `Pending` and `Settled deposits` line at `16px`.
- [ ] One primary action `Review CRM pipeline`.
- [ ] Four secondary glass KPI cards overlapping hero bottom by `48px` desktop, `32px` mobile; values `28px`, labels `14px`.
- [ ] Fees MTD and Open disputes in the compact finance strip at `16px`.
- [ ] Remove the standalone amber `SYNC STALE` box.

### 3.4 SVG Funds Graphs
- [ ] Solid `--panel` cards, `24px` padding desktop, `16px` mobile, `16px` radius, `16px` grid gap.
- [ ] Chart titles `16px` weight `600`; axis, legend, tooltip, callout copy `14px`.
- [ ] Apply `--chart-*` harmony tokens and `--chart-grid`. Keep series meaning and legend toggles unchanged.
- [ ] Keep pass2 compact empty state (`data-empty="true"`, plot `116px` is a plot dimension, allowed) and the single shared Stripe state message.
- [ ] Confirm all 3 graphs render with identical data before and after.

### 3.5 Pipeline / CRM table and filters
- [ ] Compact hero band `192px` / `160px` with `CRM` title `28px` and pipeline value.
- [ ] Keep pass2 fixed action tracks, ellipsis, drawer 3-column metadata, mobile 4-row cards, and 3-up mobile filters.
- [ ] Snap filter gaps, row padding, pill padding to `8px`/`16px`; inputs and selects `48px` tall, text `16px`.
- [ ] Lead name `16px` weight `600` (currently `15px`), next action `14px` (currently `13px`), pills `14px` (currently `12px`), buttons `16px` (currently `13px`).
- [ ] Pipeline strip values `28px` or `16px` only (currently `20px`).

### 3.6 Ventures
- [ ] Keep pass2 row structure and aligned baselines.
- [ ] Card padding `24px`, internal gaps `16px`, summary `16px`, priorities `14px` or `16px` (currently `13px`).

### 3.7 `/login`, splash, and `/sign` continuity
- [ ] `/login`: full-bleed hero background, glass card, card padding `32px` (currently `32px 28px`), heading `28px`, labels and inputs `16px`, button `48px`.
- [ ] Splash: unchanged choreography and prism mark; splash background `#0A101C` matches hero fallback so there is no flash.
- [ ] `/sign`: short hero band behind title, title `28px`, agreement body `16px`/`24px` on solid surface, no change to agreement text, tier selection, e-sign checkbox, or deposit handoff.

### 3.8 Binary render gate (`1440px` desktop and `390px` mobile)
Every item must pass. Any fail means not done.
- [ ] Exactly 4 rendered font sizes per viewport (`14`, `16`, `28`, plus `72` desktop or `48` mobile), verified with a computed-style scan of all visible text nodes including SVG text.
- [ ] No layout `margin`, `padding`, or `gap` outside `0, 8, 16, 24, 32, 48, 64px` (allowed exceptions listed in Rule 2), verified with a computed-style scan.
- [ ] Full-bleed hero spans edge to edge with no side gaps at `1440px` and `390px`; fallback background shows if image is blocked.
- [ ] Glass cards show visible blur and hairline over the hero; text contrast sampled from screenshots is `>= 4.5:1` for every text element on glass and on the scrim, dark and light.
- [ ] Exactly one focal metric and one filled primary action visible in the Overview first viewport.
- [ ] No horizontal scroll at `390px`.
- [ ] Finance values, 3 SVG Funds Graphs, CRM rows and actions, 10-second refresh, auth, theme toggle, and `/sign` behave exactly as baseline.
- [ ] Zero em dashes or en dashes in rendered copy (scan page text for U+2014 and U+2013).
- [ ] Save after screenshots next to baselines for Executive assistant review.

---

## 4. Asset Readiness and Launch Note

- **Launch status:** Executive assistant gave the GREEN LIGHT. This spec targets branch `cursor/artex-command-center-b9d8` and is ready for the CloudAgent to implement now.
- **Hero image status:** `/workspace/operations/brand-kits/artex-data/hero-command-center.jpg` does **not** exist yet. No text-free Midnight Cobalt banner exists in the brand kit: `/workspace/artex_fb_cover.jpg` (`1280x720`) and `logos/cover-banner.svg` both contain the `ARTEX DATA` wordmark, and the splash and v2 concept files are icons and logo marks.
- **Recommendation:** produce the bespoke text-free `1920x480` hero and `780x640` mobile crop from the Rule 4 prompt before or alongside the CloudAgent run, and copy them to `public/brand/` on the branch. Until then, the CloudAgent should build the hero with the specified `#0A101C` plus ambient wash fallback so layout, glass, and hierarchy work land without waiting, and the image drops in later with no layout change.
- **Spend:** this audit and spec used `$0.00` of OpenAI/Astra credits. Any image generation should be approved separately if it incurs cost.
