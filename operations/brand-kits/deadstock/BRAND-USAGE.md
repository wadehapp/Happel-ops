# Deadstock — Brand Usage Specification

**Status:** APPROVED (Thursday, Dec 24, 2026)
**Portfolio Role:** Operating Company — AN ARTEX DATA COMPANY
**Emblem:** Slotted Warehouse Bin
**Tagline:** Turn dusty hardware store shelves back into working capital.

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
| `--brand-surface-base` | Shop Chalk | `#F8F6F2` | `oklch(97.4% 0.006 84.6)` | Light base |
| `--brand-ink-primary` | Cast Iron | `#181512` | `oklch(19.8% 0.008 67.4)` | **16.85:1 (AAA)** |
| `--brand-ink-muted` | Steel Dust | `#59524A` | `oklch(44.3% 0.016 71.1)` | **7.13:1 (AAA)** |
| `--brand-border-default` | Shelf Rule | `#DBD5CC` | `oklch(87.5% 0.014 78.3)` | 1px hairline rule |
| `--brand-accent-primary` | Shop-Floor Rust | `#9C430E` | `oklch(49.4% 0.133 45.4)` | **6.04:1 (AA+)** · White CTA **6.52:1 (AA+)** |
| `[dark] --brand-surface-base` | Cast Iron | `#181512` | `oklch(19.8% 0.008 67.4)` | Dark base |
| `[dark] --brand-ink-primary` | Shop Chalk | `#F8F6F2` | `oklch(97.4% 0.006 84.6)` | **16.85:1 (AAA)** |
| `[dark] --brand-ink-muted` | Warm Steel | `#AEA59B` | `oklch(72.7% 0.018 70.5)` | **7.49:1 (AAA)** |
| `[dark] --brand-accent-primary` | Safety Amber | `#EC8C3E` | `oklch(72.9% 0.148 56.3)` | **7.26:1 (AAA)** |

---

## 3. Typography & High-Trust Web Header Rules
- **Display:** `Barlow Condensed` 700/800, uppercase, tight tracking (`-0.01em`), line-height `0.95`.
- **UI & Body:** `Inter` 400/500/600, body `16px / 24px`, max measure `55–72ch`.
- **Data / Tables:** `JetBrains Mono` 500 with `font-variant-numeric: tabular-nums`.
- **64px Web Header:** Stark white `#FFFFFF` bar, 1px bottom border `#DBD5CC`, left = 28px circular badge + `DEADSTOCK` (`13px`, 700, `+0.12em`), right = sharp rectangular `0px`-radius bordered CTA (`AUDIT YOUR SHELVES`, min height `44px`).
- **Endorsement Placement:** Display `AN ARTEX DATA COMPANY` in `JetBrains Mono` 11px (`+0.12em`) in the website footer, sales proposals, and invoices.

---

## 4. Do / Don't Guardrails
- **DO** use stark contrast, crisp 0–2px corners, real-world field photography, and verified facts.
- **DO** keep primary mobile CTAs at `≥ 44×44px` touch target size.
- **DON'T** add SaaS purple, pastel gradients, drop shadows on buttons, rounded pill CTAs, or AI sparkle icons.
- **DON'T** stretch, recolor, or place the colored emblem on clashing low-contrast backgrounds (use `emblem-white.svg` on dark or photo surfaces).
