# Happel Digital — Brand Usage Specification

**Status:** APPROVED (Thursday, Dec 24, 2026)
**Portfolio Role:** Operating Company — AN ARTEX DATA COMPANY
**Emblem:** Cornerstone H
**Tagline:** Fast, mobile-first websites for local businesses. Built before you pay.

---

## 1. Logo Assets & Clear-Space Rules

| File (`logos/`) | Use Case |
|---|---|
| `emblem-color.svg` | Primary mark on light chalk/white backgrounds |
| `emblem-badge.svg` | Circular social avatar, app icon, and nav bar badge |
| `emblem-white.svg` | Dark surfaces, hero overlays, and field/drone video watermark (85% opacity, top-right) |
| `emblem-mono.svg` | Single-color print, invoices, legal docs, and stamps |
| `lockup-horizontal.svg` | Website header, proposals, and slide covers |
| `lockup-endorsed.svg` | Formal proposals, invoices, and investor decks with `AN ARTEX DATA COMPANY` |
| `favicon.svg` / `favicon-32.png` / `apple-touch-icon-180.png` | Browser tabs & mobile home-screen icons |

- **Clear space:** Maintain at least `0.5×` the emblem height on all four sides.
- **Minimum size:** Digital emblem `≥ 16px`, circular badge `≥ 24px`, horizontal lockup `≥ 140px` wide.

---

## 2. Verified Color System (WCAG 2.1/2.2 AA/AAA)

| Semantic Token | Name | Hex | OKLCH | Verified Contrast |
|---|---|---|---|---|
| `--brand-surface-base` | Warm Chalk | `#FAF8F5` | `oklch(98.0% 0.005 78.3)` | Light base |
| `--brand-ink-primary` | Shop Ink | `#171615` | `oklch(20.1% 0.003 67.7)` | **17.05:1 (AAA)** |
| `--brand-ink-muted` | Warm Slate | `#5A554E` | `oklch(45.2% 0.013 76.5)` | **6.97:1 (AA+)** |
| `--brand-border-default` | Mortar Rule | `#DDD7CE` | `oklch(88.1% 0.014 78.3)` | 1px hairline rule |
| `--brand-accent-primary` | Heritage Brick | `#96281B` | `oklch(45.0% 0.148 30.4)` | **7.57:1 (AAA)** · White CTA **8.03:1 (AAA)** |
| `[dark] --brand-surface-base` | Shop Ink | `#171615` | `oklch(20.1% 0.003 67.7)` | Dark base |
| `[dark] --brand-ink-primary` | Warm Chalk | `#FAF8F5` | `oklch(98.0% 0.005 78.3)` | **17.05:1 (AAA)** |
| `[dark] --brand-ink-muted` | Stone Mist | `#B0A99F` | `oklch(73.8% 0.016 77.0)` | **7.76:1 (AAA)** |
| `[dark] --brand-accent-primary` | Kiln Red | `#E36252` | `oklch(65.4% 0.164 29.4)` | **5.28:1 (AA)** |

---

## 3. Typography & High-Trust Web Header Rules
- **Display:** `Barlow Condensed` 700/800, uppercase, tight tracking (`-0.01em`), line-height `0.95`.
- **UI & Body:** `Inter` 400/500/600, body `16px / 24px`, max measure `55–72ch`.
- **Data / Tables:** `JetBrains Mono` 500 with `font-variant-numeric: tabular-nums`.
- **64px Web Header:** Stark white `#FFFFFF` bar, 1px bottom border `#DDD7CE`, left = 28px circular badge + `HAPPEL DIGITAL` (`13px`, 700, `+0.12em`), right = sharp rectangular `0px`-radius bordered CTA (`SEE YOUR DEMO`, min height `44px`).
- **Endorsement Placement:** Display `AN ARTEX DATA COMPANY` in `JetBrains Mono` 11px (`+0.12em`) in the website footer, sales proposals, and invoices.

---

## 4. Do / Don't Guardrails
- **DO** use stark contrast, crisp 0–2px corners, real-world field photography, and verified facts.
- **DO** keep primary mobile CTAs at `≥ 44×44px` touch target size.
- **DON'T** add SaaS purple, pastel gradients, drop shadows on buttons, rounded pill CTAs, or AI sparkle icons.
- **DON'T** stretch, recolor, or place the colored emblem on clashing low-contrast backgrounds (use `emblem-white.svg` on dark or photo surfaces).
