# ARTEX Data Command Center
## Visual Craft Overhaul Specification

**Design direction:** Midnight Cobalt, refined financial operating system  
**Product benchmark:** Mercury's financial hierarchy, Linear's interaction restraint, Stripe Dashboard's data presentation  
**Implementation target:** One cohesive React/Tailwind PR, with no changes to underlying business logic

---

# 0. Design diagnosis and creative direction

The existing dashboard has a strong foundation. The Midnight Cobalt identity is distinctive, the information architecture is straightforward, and the underlying functionality is appropriate for a founder's command center.

The primary issue is **visual prioritization, not visual identity.**

Across the seven screenshots, nearly every element receives the same visual weight:

- Revenue figures compete with card borders.
- Secondary metrics occupy almost as much space as primary metrics.
- CRM actions compete with one another instead of communicating the next action.
- Financial charts visually exaggerate an absence of activity.
- Status indicators resemble actionable buttons.
- Ventures uses a noticeably different visual language from Portfolio and CRM.
- Mobile reproduces desktop components at smaller sizes rather than optimizing information density.

The redesign should feel like an expensive, purpose-built financial product, not a collection of individually styled developer components.

### The five governing design principles

| Principle | Implementation |
|---|---|
| Numbers before containers | Larger financial typography, quieter surfaces, fewer competing borders |
| Color communicates meaning | Cobalt for interaction, emerald for positive status, amber for attention, rose for genuine issues |
| Depth through luminosity | Layer navy surfaces and subtle highlights instead of outlining every element |
| One obvious next action | Establish a primary action within each interaction context |
| Empty data is a designed state | Treat pre-launch financial data as an intentional product experience |

### What stays unchanged

- ARTEX Data branding and Midnight Cobalt identity
- Dark-first presentation and light mode toggle
- Password authentication and sign-out functionality
- Automatic 10-second data refresh
- Manual refresh
- Stripe balance calculations and freshness logic
- All seven financial KPIs
- All three SVG Funds Graphs and their underlying datasets
- CRM search, filters, lead management, reply checking and approval workflows
- Three-step outreach cadence
- View demo, Review draft and Copy Sign Link
- Existing Ventures data and navigation
- Existing permissions and business rules

---

# 1. Design Token & Surface Depth System

## 1.1 Midnight Cobalt color system

The current dark theme uses a relatively bright navy card surface against a very dark background. Combined with strong borders and gradients, this makes the interface feel more boxed than necessary.

The revised palette introduces a tighter luminosity range, slightly more saturated cobalt, and more neutral typography.

### Core surface tokens

| Token | Dark mode | Light mode | Usage |
|---|---|---|---|
| Canvas | `#090F1C` | `#F6F8FC` | Application background |
| Navigation | `#0B1220` | `#FFFFFF` | Global header |
| Panel | `#101A2C` | `#FFFFFF` | Primary cards and charts |
| Elevated | `#152137` | `#FFFFFF` | Drawers, menus, active surfaces |
| Inset | `#0C1525` | `#F4F7FB` | Inputs, chart interiors, secondary areas |
| Subtle | `#121E32` | `#F8FAFD` | Secondary metric strips |
| Hover | `#192740` | `#EEF3FA` | Interactive row hover |
| Selected | `#172D51` | `#EAF1FF` | Selected items |
| Primary text | `#F3F6FC` | `#101828` | Page titles, financial values |
| Secondary text | `#B7C4D9` | `#475467` | Body copy, navigation |
| Muted text | `#91A3BE` | `#586981` | Metadata, labels, chart axes |
| Disabled text | `#647691` | `#8492A8` | Disabled controls only |

### Cobalt accent system

| Token | Dark mode | Light mode | Usage |
|---|---|---|---|
| Primary action | `#2864E8` | `#2459D9` | Filled primary buttons |
| Primary hover | `#2258D8` | `#1D4FC7` | Button hover |
| Primary pressed | `#1D4BC0` | `#1944B0` | Button pressed |
| Interactive text | `#78A9FF` | `#2054CB` | Links, active navigation |
| Accent visual | `#528DFF` | `#3269E8` | Charts, decorative accents |
| Accent subtle | `rgba(82,141,255,.11)` | `rgba(50,105,232,.08)` | Selected states |
| Accent focus ring | `rgba(100,157,255,.75)` | `rgba(36,89,217,.65)` | Keyboard focus |

Use white text on filled cobalt buttons. Keep textual links sufficiently bright in dark mode rather than using the same cobalt as chart strokes or button backgrounds.

### Semantic status colors

| Semantic | Dark foreground | Dark background | Light foreground | Light background |
|---|---|---|---|---|
| Emerald | `#55D9A4` | `rgba(52,211,153,.10)` | `#08764E` | `#E8F8F0` |
| Amber | `#F4BF63` | `rgba(245,173,66,.11)` | `#925306` | `#FFF4DC` |
| Rose | `#FB8D9E` | `rgba(251,113,133,.11)` | `#B42342` | `#FDECF0` |
| Cobalt | `#8AB5FF` | `rgba(82,141,255,.12)` | `#2459C7` | `#EAF1FF` |
| Neutral | `#B7C4D9` | `rgba(148,163,184,.10)` | `#475467` | `#EDF1F6` |

**Important:** A zero financial balance is neutral, not negative. Never make `$0.00` rose or amber simply because revenue has not started.

---

## 1.2 Production-ready CSS design tokens

Use semantic CSS custom properties rather than scattered Tailwind slate and blue utility classes.

```css
:root,
[data-theme="dark"] {
  color-scheme: dark;

  /* Surfaces */
  --canvas: #090f1c;
  --nav: #0b1220;
  --panel: #101a2c;
  --elevated: #152137;
  --inset: #0c1525;
  --subtle: #121e32;
  --hover: #192740;
  --selected: #172d51;

  /* Typography */
  --ink: #f3f6fc;
  --ink-secondary: #b7c4d9;
  --ink-muted: #91a3be;
  --ink-disabled: #647691;

  /* Cobalt */
  --primary: #2864e8;
  --primary-hover: #2258d8;
  --primary-pressed: #1d4bc0;
  --accent: #78a9ff;
  --accent-visual: #528dff;
  --accent-soft: rgba(82, 141, 255, .11);
  --focus: rgba(100, 157, 255, .75);

  /* Borders */
  --border: rgba(158, 179, 216, .13);
  --border-subtle: rgba(158, 179, 216, .08);
  --border-strong: rgba(158, 179, 216, .22);
  --border-control: rgba(158, 179, 216, .32);
  --inner-highlight: rgba(255, 255, 255, .045);

  /* Status */
  --success: #55d9a4;
  --success-soft: rgba(52, 211, 153, .10);
  --warning: #f4bf63;
  --warning-soft: rgba(245, 173, 66, .11);
  --danger: #fb8d9e;
  --danger-soft: rgba(251, 113, 133, .11);

  /* Charts */
  --chart-grid: rgba(158, 179, 216, .09);
  --chart-baseline: rgba(158, 179, 216, .22);

  /* Elevation */
  --shadow-panel:
    inset 0 1px 0 var(--inner-highlight),
    0 2px 5px rgba(0, 0, 0, .08);

  --shadow-raised:
    inset 0 1px 0 rgba(255, 255, 255, .055),
    0 8px 24px rgba(0, 0, 0, .16);

  --shadow-floating:
    0 16px 48px rgba(0, 0, 0, .30),
    0 3px 8px rgba(0, 0, 0, .14);
}

[data-theme="light"] {
  color-scheme: light;

  --canvas: #f6f8fc;
  --nav: #ffffff;
  --panel: #ffffff;
  --elevated: #ffffff;
  --inset: #f4f7fb;
  --subtle: #f8fafd;
  --hover: #eef3fa;
  --selected: #eaf1ff;

  --ink: #101828;
  --ink-secondary: #475467;
  --ink-muted: #586981;
  --ink-disabled: #8492a8;

  --primary: #2459d9;
  --primary-hover: #1d4fc7;
  --primary-pressed: #1944b0;
  --accent: #2054cb;
  --accent-visual: #3269e8;
  --accent-soft: rgba(50, 105, 232, .08);
  --focus: rgba(36, 89, 217, .65);

  --border: rgba(16, 24, 40, .10);
  --border-subtle: rgba(16, 24, 40, .065);
  --border-strong: rgba(16, 24, 40, .16);
  --border-control: rgba(16, 24, 40, .26);
  --inner-highlight: rgba(255, 255, 255, .8);

  --success: #08764e;
  --success-soft: #e8f8f0;
  --warning: #925306;
  --warning-soft: #fff4dc;
  --danger: #b42342;
  --danger-soft: #fdecf0;

  --chart-grid: rgba(16, 24, 40, .07);
  --chart-baseline: rgba(16, 24, 40, .18);

  --shadow-panel:
    0 1px 2px rgba(16, 24, 40, .035),
    0 3px 8px rgba(16, 24, 40, .025);

  --shadow-raised:
    0 2px 4px rgba(16, 24, 40, .04),
    0 8px 24px rgba(16, 24, 40, .065);

  --shadow-floating:
    0 16px 40px rgba(16, 24, 40, .12),
    0 3px 8px rgba(16, 24, 40, .06);
}
```

### Tailwind v4 token bridge

```css
@theme inline {
  --color-canvas: var(--canvas);
  --color-nav: var(--nav);
  --color-panel: var(--panel);
  --color-elevated: var(--elevated);
  --color-inset: var(--inset);
  --color-subtle: var(--subtle);
  --color-hover: var(--hover);
  --color-selected: var(--selected);

  --color-ink: var(--ink);
  --color-secondary: var(--ink-secondary);
  --color-muted: var(--ink-muted);

  --color-primary: var(--primary);
  --color-accent: var(--accent);
  --color-accent-soft: var(--accent-soft);

  --color-hairline: var(--border);
  --color-divider: var(--border-subtle);
  --color-control: var(--border-control);

  --color-success: var(--success);
  --color-success-soft: var(--success-soft);
  --color-warning: var(--warning);
  --color-warning-soft: var(--warning-soft);
  --color-danger: var(--danger);
  --color-danger-soft: var(--danger-soft);

  --radius-panel: 14px;
  --radius-control: 8px;
  --radius-inset: 10px;
}
```

For Tailwind v3, register the same semantic variables under `theme.extend.colors`, `borderRadius` and `boxShadow`.

---

## 1.3 Surface hierarchy and border treatment

The application should have four recognizable levels of depth.

| Level | Component | Treatment |
|---|---|---|
| L0 | Application canvas | Flat midnight navy |
| L1 | KPI cards, chart panels, Ventures | Panel background, hairline border, inner highlight |
| L2 | Expanded CRM content, selected records | Elevated or inset background |
| L3 | Menus, tooltips, dialogs | Elevated background, floating shadow |

### Standard panel

```css
.panel {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: var(--shadow-panel);
}
```

### Inset content

```css
.inset-panel {
  background: var(--inset);
  border-radius: 10px;
}
```

### Interactive panel

```css
.interactive-panel {
  transition:
    background-color 150ms ease,
    border-color 150ms ease,
    box-shadow 180ms ease,
    transform 180ms ease;
}

@media (hover: hover) {
  .interactive-panel:hover {
    border-color: var(--border-strong);
    box-shadow: var(--shadow-raised);
    transform: translateY(-1px);
  }
}
```

Only apply elevation to genuinely interactive components. Financial KPI cards should not jump on hover if clicking them does nothing.

### Border rules

- No double borders between adjacent surfaces.
- No borders around ordinary status pills.
- No rectangular outlines around chart legends.
- No borders around avatars.
- No separate perimeter border around every CRM record.
- Use dividing lines to separate related information within a shared surface.
- Use whitespace instead of borders whenever the grouping is already obvious.

---

## 1.4 Typography system

### Font recommendation

Use **Inter Variable** throughout the application.

The existing monospaced financial figures communicate technical precision, but they make the interface feel more like an engineering console than a premium financial dashboard.

Use Inter with tabular numerals for financial values. Reserve monospace for identifiers, technical references and genuinely machine-oriented data.

```css
body {
  font-family:
    "Inter Variable",
    Inter,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;

  font-size: 14px;
  line-height: 20px;
  font-weight: 400;
  color: var(--ink);
  background: var(--canvas);

  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.numeric {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: "tnum" 1, "lnum" 1;
  white-space: nowrap;
}
```

### Exact type scale

| Role | Size / line height | Weight | Letter spacing |
|---|---|---:|---:|
| Page title | 28 / 36px | 650 | `-0.035em` |
| Hero KPI | 34 / 42px | 620 | `-0.045em` |
| Standard KPI | 30 / 38px | 600 | `-0.035em` |
| Secondary KPI | 22 / 28px | 600 | `-0.03em` |
| Pipeline KPI | 22 / 28px | 620 | `-0.03em` |
| Section heading | 17 / 24px | 600 | `-0.02em` |
| Panel heading | 16 / 22px | 600 | `-0.015em` |
| CRM business name | 15 / 22px | 600 | `-0.015em` |
| Body | 14 / 21px | 400 | `-0.005em` |
| Navigation | 13 / 20px | 500 | `-0.005em` |
| KPI label | 13 / 18px | 500 | `0` |
| Metadata | 12 / 18px | 450 | `0` |
| Button | 13 / 18px | 550 | `-0.005em` |
| Status pill | 11 / 16px | 550 | `0` |
| Section kicker | 11 / 16px | 600 | `0.08em` |
| Chart axis | 11 / 16px | 450 | `0` |

Use uppercase only for small optional section kickers. Remove uppercase page titles, overly tracked business names and uppercase navigation.

### Financial value formatting

- Always preserve full monetary precision in financial summaries.
- Use tabular figures for changing values and aligned columns.
- Do not make the dollar sign smaller than the amount.
- Use muted decimal coloring only if it maintains sufficient contrast.
- Do not animate values from zero on initial load or every refresh.
- Use compact number formatting only on constrained chart axes, with exact values available through tooltips and accessible descriptions.

---

## 1.5 Spacing and geometry

Use a consistent 4px-based spacing system.

| Element | Desktop | Mobile |
|---|---:|---:|
| Content max width | 1200px | 100% |
| Page gutter | 32px minimum | 16px |
| Header height | 64px | 52px + 44px tabs |
| Page top padding | 32px | 20px |
| Page title to first section | 24px | 20px |
| Section gap | 32px | 24px |
| Section title to content | 14px | 12px |
| KPI card gap | 16px | 12px |
| KPI card padding | 20px | 14px |
| Chart padding | 24px | 16px |
| CRM row padding | 18px 20px | 16px |
| Panel radius | 14px | 12px |
| Button radius | 8px | 8px |
| Pill radius | 999px | 999px |

```tsx
<main
  className="
    mx-auto w-full
    max-w-[1264px]
    px-4 sm:px-6 lg:px-8
    pt-5 lg:pt-8
    pb-16
  "
>
  {children}
</main>
```

At 1440px, the usable content area remains exactly 1200px, with approximately 120px of whitespace on either side. This preserves the strongest existing layout decision.

---

# 2. Top Navigation & Live Status Bar Craft

## 2.1 Desktop navigation at 1440px

The current header contains several competing bordered rectangles and places the navigation behind the sync cluster in the visual hierarchy.

Reorganize the header into three clear groups.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ ARTEX DATA    Portfolio    CRM    Ventures        ● Live  5:56:09 PM    ↻   ☾   WA⌄ │
└────────────────────────────────────────────────────────────────────────────┘
```

### Structure

| Group | Contents |
|---|---|
| Left | Existing ARTEX logo and wordmark |
| Center-left | Portfolio, CRM, Ventures |
| Right | Sync status, refresh, theme toggle, account menu |

Move Sign out into the account dropdown while preserving immediate access through the avatar menu.

### Header specifications

```css
.app-header {
  position: sticky;
  top: 0;
  z-index: 40;
  height: 64px;

  background: var(--nav);
  border-bottom: 1px solid var(--border-subtle);
}
```

| Element | Specification |
|---|---|
| Horizontal padding | 32px |
| Wordmark width | Approximately 156px |
| Logo to navigation gap | 40px |
| Navigation gap | 4px |
| Right group gap | 12px |
| Avatar | 30px circle |
| Header icon size | 17px |
| Icon button | 34px square |
| Icon stroke | 1.75px |

Use the same ARTEX mark, wordmark and navigation implementation on all three views.

The alternate branding and uppercase navigation in the Ventures screenshot should be removed.

---

## 2.2 Navigation tabs

Use a subtle Linear-style active pill rather than a full-width bottom indicator on desktop.

### Inactive

```css
.nav-tab {
  height: 34px;
  padding: 0 14px;
  border-radius: 8px;

  display: inline-flex;
  align-items: center;

  font-size: 13px;
  font-weight: 500;
  color: var(--ink-secondary);

  transition:
    background-color 150ms ease,
    color 150ms ease;
}

.nav-tab:hover {
  background: var(--hover);
  color: var(--ink);
}
```

### Active

```css
.nav-tab[aria-current="page"] {
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 600;
}
```

No heavy border, glow or gradient.

---

## 2.3 Live-sync status cluster

Replace the current bordered `Live Updated 5:56:09 PM Refresh now` panel with a calm inline status.

**Recommended appearance:**

```text
● Live   5:56:09 PM   ↻
```

- Emerald dot: 6px
- Live label: 12px, 500 weight
- Local timestamp: 12px, tabular numerals
- Refresh icon: 16px
- Refresh target: 32px desktop, 44px mobile
- No enclosing border
- No background at rest
- No permanently visible explanatory text

### Quiet pulse

```css
.live-dot {
  position: relative;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--success);
}

.live-dot::after {
  content: "";
  position: absolute;
  inset: -3px;
  border-radius: inherit;
  background: var(--success);
  animation: live-pulse 3s ease-in-out infinite;
}

@keyframes live-pulse {
  0%, 100% {
    opacity: .06;
    transform: scale(.85);
  }

  50% {
    opacity: .18;
    transform: scale(1);
  }
}
```

### Sync states

| State | Treatment | Visible copy |
|---|---|---|
| Connected | Emerald dot | Live |
| Automatic refresh | Preserve existing presentation | Live |
| Manual refresh | Rotate refresh icon | Refreshing |
| Recent failure | Amber dot | Sync delayed |
| Disconnected | Rose dot | Offline |

The tooltip on the timestamp should communicate:

> Last successful refresh at 5:56:09 PM. Refreshes automatically every 10 seconds.

Use the actual successful refresh timestamp, not the time at which a request was initiated.

**Critical behavior:** Automatic refresh must never cause page flashing, loading skeletons, scroll repositioning, chart redraw animations or CRM drawer collapse.

---

## 2.4 Stripe freshness indicator

The amber outlined rectangle in the Portfolio screenshots resembles a warning action that demands immediate intervention.

Replace it with an inline status positioned opposite the Stripe balances section heading.

```text
Stripe balances                                  ◷ Stripe data outdated
```

### Styling

```css
.freshness-indicator {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  font-size: 12px;
  font-weight: 500;
  color: var(--warning);
}
```

- Icon: `Clock3` or equivalent, 14px.
- No border.
- No filled background.
- No uppercase text.
- Never use button styling unless it actually performs an action.
- Last successful Stripe sync details available through an accessible tooltip or disclosure.

### Copy states

| Condition | Copy |
|---|---|
| Fresh | Stripe synced 2 min ago |
| Stale | Stripe data outdated |
| Missing timestamp | Stripe sync pending |
| Error | Stripe sync unavailable |

Preserve the existing freshness thresholds.

The global live indicator and Stripe freshness indicator communicate different systems. A healthy 10-second application refresh must not imply that Stripe data itself is fresh.

---

# 3. Portfolio & Financial Trends Overhaul

## 3.1 Desktop Portfolio composition

The objective is to make the Portfolio page answer three questions immediately:

1. How much cash is available?
2. How much recurring revenue exists?
3. What is changing financially?

### Proposed visual composition

```text
Portfolio overview

Stripe balances                                      ◷ Stripe data outdated

╭──────────────────╮ ╭──────────────────╮ ╭──────────────────╮ ╭──────────────────╮
│ Available cash   │ │ Pending funds    │ │ Care plan MRR    │ │ Settled deposits │
│                  │ │                  │ │                  │ │                  │
│ $0.00            │ │ $0.00            │ │ $0.00            │ │ $0.00            │
│ Available now    │ │ Awaiting payout  │ │ Monthly recurring│ │ All time         │
╰──────────────────╯ ╰──────────────────╯ ╰──────────────────╯ ╰──────────────────╯

╭──────────────────────────────────────────────────────────────────────────────╮
│ Total Stripe balance       │ Stripe fees this month   │ Amount in dispute    │
│ $0.00                      │ $0.00                    │ $0.00                │
╰──────────────────────────────────────────────────────────────────────────────╯

Financial trends

╭──────────────────────────────────────────────────────────────────────────────╮
│ Cash flow & MRR                                                            │
│                                                                            │
│ ● Money in $0.00   ● Money out $0.00   ● Net cash $0.00   ...             │
│                                                                            │
│                         Pre-launch baseline                                │
│                Activity will appear after your first deposit.               │
│                                                                            │
│ $0.00 ──────────────────────────────────────────────────────────────────── │
╰──────────────────────────────────────────────────────────────────────────────╯
```

Supporting descriptions should reflect the real metric definitions. For example, use `All time` only if settled deposits actually represent the all