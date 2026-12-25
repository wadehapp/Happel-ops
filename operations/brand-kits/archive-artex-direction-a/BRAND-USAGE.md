# ARTEX Data — Brand Usage Specification

**Status:** APPROVED (Thursday, Dec 24, 2026)
**Portfolio Role:** Official Parent Company
**Emblem:** Keystone A Forged Prism
**Tagline:** Industrial-grade data and software for real-world operators.

---

## 1. Logo Assets & Clear-Space Rules

| File (`logos/`) | Use Case |
|---|---|
| `emblem-color.svg` | Primary mark on light chalk/white backgrounds |
| `emblem-badge.svg` | Circular social avatar, app icon, and nav bar badge |
| `emblem-white.svg` | Dark surfaces, hero overlays, and field/drone video watermark (85% opacity, top-right) |
| `emblem-mono.svg` | Single-color print, invoices, legal docs, and stamps |
| `lockup-horizontal.svg` | Website header, proposals, and slide covers |
| `favicon.svg` / `favicon-32.png` / `apple-touch-icon-180.png` | Browser tabs & mobile home-screen icons |

- **Clear space:** Maintain at least `0.5×` the emblem height on all four sides.
- **Minimum size:** Digital emblem `≥ 16px`, circular badge `≥ 24px`, horizontal lockup `≥ 140px` wide.

---

## 2. Verified Color System (WCAG 2.1/2.2 AA/AAA)

| Semantic Token | Name | Hex | OKLCH | Verified Contrast |
|---|---|---|---|---|
| `--brand-surface-base` | Chalk Paper | `#F7F6F2` | `oklch(97.3% 0.005 95.1)` | Light base |
| `--brand-ink-primary` | Iron Charcoal | `#141413` | `oklch(19.1% 0.002 0)` | **17.05:1 (AAA)** |
| `--brand-ink-muted` | Muted Stone | `#57554F` | `oklch(44.9% 0.010 91.6)` | **6.89:1 (AA+)** |
| `--brand-border-default` | Hairline Rule | `#D6D3CB` | `oklch(86.7% 0.011 89.7)` | 1px hairline rule |
| `--brand-accent-primary` | Deep Oxblood | `#8C1D18` | `oklch(42.0% 0.147 28.1)` | **8.43:1 (AAA)** · White CTA **9.11:1 (AAA)** |
| `[dark] --brand-surface-base` | Iron Charcoal | `#141413` | `oklch(19.1% 0.002 0)` | Dark base |
| `[dark] --brand-ink-primary` | Chalk Paper | `#F7F6F2` | `oklch(97.3% 0.005 95.1)` | **17.05:1 (AAA)** |
| `[dark] --brand-ink-muted` | Mist Stone | `#A8A59C` | `oklch(72.2% 0.013 91.6)` | **7.49:1 (AAA)** |
| `[dark] --brand-accent-primary` | Signal Oxblood | `#E0524B` | `oklch(62.8% 0.179 26.4)` | **4.81:1 (AA)** |

---

## 3. Typography & High-Trust Web Header Rules
- **Display:** `Barlow Condensed` 700/800, uppercase, tight tracking (`-0.01em`), line-height `0.95`.
- **UI & Body:** `Inter` 400/500/600, body `16px / 24px`, max measure `55–72ch`.
- **Data / Tables:** `JetBrains Mono` 500 with `font-variant-numeric: tabular-nums`.
- **64px Web Header:** Stark white `#FFFFFF` bar, 1px bottom border `#D6D3CB`, left = 28px circular badge + `ARTEX DATA, INC.` (`13px`, 700, `+0.12em`), right = sharp rectangular `0px`-radius bordered CTA (`PARTNER WITH US`, min height `44px`).
- **Parent Endorsement:** Operating companies display `AN ARTEX DATA COMPANY` in footers, invoices, and investor decks linking back to ARTEX Data.

---

## 4. Do / Don't Guardrails
- **DO** use stark contrast, crisp 0–2px corners, real-world field photography, and verified facts.
- **DO** keep primary mobile CTAs at `≥ 44×44px` touch target size.
- **DON'T** add SaaS purple, pastel gradients, drop shadows on buttons, rounded pill CTAs, or AI sparkle icons.
- **DON'T** stretch, recolor, or place the colored emblem on clashing low-contrast backgrounds (use `emblem-white.svg` on dark or photo surfaces).
