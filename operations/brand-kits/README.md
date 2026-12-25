# ARTEX Data — Approved Portfolio Brand Kits

**Locked:** Thursday, December 24, 2026 (ET)
**Owner:** Marketing Bot (`#brand-design`)
**Consumers:** Builder (`#product-builds`), Sales & Outreach (`#sales-pipeline`), Executive Assistant

All four brand identities below are approved by Wade under **ARTEX Data** (replacing legacy *Halvard Holdings*). The parent brand standard is **Midnight Cobalt** (dark-first Obsidian Navy + Signal Cobalt, replacing Direction A Oxblood & Iron, which is archived at [`archive-artex-direction-a/`](./archive-artex-direction-a/)).

---

## 1. Portfolio Master Index

| Folder | Brand | Role | Primary / Light Accent | Dark Accent | Mark / Lockup |
|---|---|---|---|---|---|
| [`artex-data/`](./artex-data/) | **ARTEX Data** | Parent Company (**Midnight Cobalt** — Approved Canonical) | Deep Cobalt `#1B4FBF` | Signal Cobalt `#4285F4` (Obsidian Navy `#0A101C` canvas) | Wide-tracked `ARTEX DATA` + Steel Rule `#627597` |
| [`parcelmark/`](./parcelmark/) | **ParcelMark** *(replaces EstateScout)* | CRE Parcel Intelligence | Surveyor Pine `#1B4D3E` | Signal Emerald `#47B390` | Corner Monument |
| [`deadstock/`](./deadstock/) | **Deadstock** | Hardware Store Inventory | Shop-Floor Rust `#9C430E` | Safety Amber `#EC8C3E` | Slotted Warehouse Bin |
| [`happel-digital/`](./happel-digital/) | **Happel Digital** | Local SMB Cash Engine | Heritage Brick `#96281B` | Kiln Red `#E36252` | Cornerstone H |

*Archived:* [`archive-artex-direction-a/`](./archive-artex-direction-a/) holds the retired Direction A (Oxblood & Iron) parent kit for reference only.

---

## 2. Shared Portfolio DNA & Endorsement Rules
- **Parent Shell (Midnight Cobalt):** Dark-first default (`#0A101C` Obsidian Navy canvas, `#10192B` Midnight Surface cards, `#24344F` Slate Hairlines, `#4285F4` Signal Cobalt primary CTA with `#0A101C` navy label—never white text on `#4285F4`) plus `[data-theme="light"]` override (`#F6F8FC` Cool Alabaster, `#1B4FBF` Deep Cobalt CTA with `#FFFFFF` label).
- **Child Venture Accents:** Operating companies (**ParcelMark**, **Deadstock**, **Happel Digital**) inherit the Midnight Cobalt shell inside shared ARTEX apps and keep their vertical accents strictly for badges, statuses, and section markers—never as the parent CTA.
- **Endorsement Lockup:** Operating companies include `AN ARTEX DATA COMPANY` in `JetBrains Mono` (11px, `+0.12em` tracking) in footers, sales proposals, invoices, and investor decks.
- **Zero SaaS Fluff:** No purple/indigo accents, no pastel gradients, no pill buttons, no AI sparkles.

---

## 3. Shared Font-Loading Snippets (WOFF2 Google Fonts)

**ARTEX Data Parent & Command Center:**
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap"
  rel="stylesheet"
/>
```

**Child Venture Standalone Sites (ParcelMark, Deadstock, Happel Digital):**
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap"
  rel="stylesheet"
/>
```

---

## 4. Quick-Start for Builder & Sales
1. **Builder:** Copy `artex-data/tokens.css` straight into the Command Center global stylesheet (or consume `artex-data/tokens.json` in DTCG 2025.10 format). Use `artex-data/logos/lockup-dark.svg` and `lockup-light.svg` for headers.
2. **Sales & Outreach:** Use `<venture>/logos/lockup-endorsed.svg` on proposals and one-pagers, `<venture>/logos/emblem-white.svg` as a top-right watermark on field videos, and `preview-sheet.png` when sharing brand previews.
