# ParcelMark — Brand Usage Specification

**Status:** APPROVED (Thursday, Dec 24, 2026)
**Portfolio Role:** Operating Company — AN ARTEX DATA COMPANY
**Emblem:** Corner Monument
**Tagline:** Off-market commercial & industrial parcel intelligence for CRE brokers.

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
| `--brand-surface-base` | Survey Bone | `#F5F7F6` | `oklch(97.4% 0.002 165.1)` | Light base |
| `--brand-ink-primary` | Pine Charcoal | `#111816` | `oklch(20.1% 0.011 175.8)` | **16.74:1 (AAA)** |
| `--brand-ink-muted` | Moss Slate | `#4A5954` | `oklch(45.0% 0.020 173.2)` | **6.85:1 (AA+)** |
| `--brand-border-default` | Survey Rule | `#CCD5D1` | `oklch(86.5% 0.011 167.8)` | 1px hairline rule |
| `--brand-accent-primary` | Surveyor Pine | `#1B4D3E` | `oklch(38.2% 0.060 170.3)` | **8.96:1 (AAA)** · White CTA **9.64:1 (AAA)** |
| `[dark] --brand-surface-base` | Pine Charcoal | `#111816` | `oklch(20.1% 0.011 175.8)` | Dark base |
| `[dark] --brand-ink-primary` | Survey Bone | `#F5F7F6` | `oklch(97.4% 0.002 165.1)` | **16.74:1 (AAA)** |
| `[dark] --brand-ink-muted` | Sage Mist | `#96ABA4` | `oklch(72.3% 0.025 173.5)` | **7.42:1 (AAA)** |
| `[dark] --brand-accent-primary` | Signal Emerald | `#47B390` | `oklch(69.5% 0.112 168.5)` | **6.96:1 (AA+)** |

---

## 3. Typography & High-Trust Web Header Rules
- **Display:** `Barlow Condensed` 700/800, uppercase, tight tracking (`-0.01em`), line-height `0.95`.
- **UI & Body:** `Inter` 400/500/600, body `16px / 24px`, max measure `55–72ch`.
- **Data / Tables:** `JetBrains Mono` 500 with `font-variant-numeric: tabular-nums`.
- **64px Web Header:** Stark white `#FFFFFF` bar, 1px bottom border `#CCD5D1`, left = 28px circular badge + `PARCELMARK` (`13px`, 700, `+0.12em`), right = sharp rectangular `0px`-radius bordered CTA (`REQUEST ACCESS`, min height `44px`).
- **Endorsement Placement:** Display `AN ARTEX DATA COMPANY` in `JetBrains Mono` 11px (`+0.12em`) in the website footer, sales proposals, and invoices.

---

## 4. Do / Don't Guardrails
- **DO** use stark contrast, crisp 0–2px corners, real-world field photography, and verified facts.
- **DO** keep primary mobile CTAs at `≥ 44×44px` touch target size.
- **DON'T** add SaaS purple, pastel gradients, drop shadows on buttons, rounded pill CTAs, or AI sparkle icons.
- **DON'T** stretch, recolor, or place the colored emblem on clashing low-contrast backgrounds (use `emblem-white.svg` on dark or photo surfaces).
