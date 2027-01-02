# ARTEX Data — Brand Usage Specification

**Status:** APPROVED (Friday, Dec 25, 2026)
**Portfolio Role:** Official Parent Company
**System:** ARTEX Data — Midnight Cobalt
**Emblem:** Faceted Prism A
**Tagline:** See what matters. Operate at scale.

---

## 1. Logo Assets & Clear-Space Rules

| File | Use Case |
|---|---|
| `/brand/lockup-dark.svg` | Command Center header on midnight navy |
| `/brand/lockup-light.svg` | Command Center header on cool alabaster |
| `logos/emblem-color.svg` | Primary mark |
| `logos/emblem-badge.svg` | Circular social avatar and app icon |
| `logos/emblem-white.svg` | Dark surfaces and field video watermark |
| `logos/emblem-mono.svg` | Single-color print |
| `logos/lockup-horizontal.svg` | Website header, proposals, and slide covers |
| `/icon.svg` / `/favicon.ico` / `/apple-touch-icon.png` / `/icon-192.png` / `/icon-512.png` | Browser tabs, Dock, and home-screen icons |

- **Clear space:** Maintain at least `0.5×` the emblem height on all four sides.
- **Minimum size:** Digital emblem `≥ 16px`, circular badge `≥ 24px`, horizontal lockup `≥ 140px` wide.

---

## 2. Verified Color System

| Semantic Token | Name | Hex | Role |
|---|---|---|---|
| `--artex-obsidian-navy` | Obsidian Navy | `#0A101C` | Dark page base |
| `--artex-midnight-surface` | Midnight Surface | `#10192B` | Dark surface |
| `--artex-signal-cobalt` | Signal Cobalt | `#4285F4` | Dark accent; CTA fill with `#0A101C` text |
| `--artex-deep-cobalt` | Deep Cobalt | `#1B4FBF` | Light accent; CTA fill with `#FFFFFF` text |
| `--artex-steel-rule` | Steel Rule | `#627597` | Dark control border and wordmark rule |
| `--artex-alabaster` | Alabaster | `#F6F8FC` | Light page base |
| `--artex-cool-white` | Cool White | `#EEEFEF` | Dark ink |
| `--artex-deep-ink` | Deep Ink | `#0A101F` | Light ink |

Never place white text on Signal Cobalt `#4285F4`. Dark primary buttons use Obsidian Navy `#0A101C` text. Light primary buttons use Deep Cobalt `#1B4FBF` with white text.

Child venture dark accents: Happel Digital `#E36252`, ParcelMark `#47B390`, Deadstock `#EC8C3E`.

---

## 3. Typography & Header Rules
- **Display / wordmark:** `Plus Jakarta Sans` 500/600, uppercase, tracking `0.22em–0.24em`.
- **UI & Body:** `Inter` 400/500/600, body `16px / 24px`.
- **Data / Tables:** `JetBrains Mono` 500 with `font-variant-numeric: tabular-nums`.
- **Header:** Faceted Prism A lockup, wide-tracked `ARTEX DATA` wordmark, short Steel Rule `#627597`. Theme lives in Account → Settings.
- **Parent Endorsement:** Operating companies display `AN ARTEX DATA COMPANY` in footers, invoices, and investor decks.

---

## 4. Do / Don't Guardrails
- **DO** keep sharp `2px` corners, `1px` hairlines, and verified contrast on every button, badge, and input.
- **DO** keep primary mobile CTAs at `≥ 44×44px` touch target size.
- **DON'T** put white text on Signal Cobalt, or Signal Cobalt text on light backgrounds.
- **DON'T** add SaaS purple, pastel gradients, drop shadows on buttons, rounded pill CTAs, or AI sparkle icons.
