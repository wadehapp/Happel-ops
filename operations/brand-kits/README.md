# ARTEX Data — Approved Portfolio Brand Kits

**Locked:** Thursday, December 24, 2026 (ET)
**Owner:** Marketing Bot (`#brand-design`)
**Consumers:** Builder (`#product-builds`), Sales & Outreach (`#sales-pipeline`), Executive Assistant

All four brand identities below were approved by Wade and share one unified industrial-modern design system under **ARTEX Data** (replacing legacy *Halvard Holdings*).

---

## 1. Portfolio Master Index

| Folder | Brand | Role | Primary Accent | Dark Accent | Emblem |
|---|---|---|---|---|---|
| [`artex-data/`](./artex-data/) | **ARTEX Data** | Parent Company (Direction A) | Deep Oxblood `#8C1D18` | Signal Oxblood `#E0524B` | Keystone A Forged Prism |
| [`parcelmark/`](./parcelmark/) | **ParcelMark** *(replaces EstateScout)* | CRE Parcel Intelligence | Surveyor Pine `#1B4D3E` | Signal Emerald `#47B390` | Corner Monument |
| [`deadstock/`](./deadstock/) | **Deadstock** | Hardware Store Inventory | Shop-Floor Rust `#9C430E` | Safety Amber `#EC8C3E` | Slotted Warehouse Bin |
| [`happel-digital/`](./happel-digital/) | **Happel Digital** | Local SMB Cash Engine | Heritage Brick `#96281B` | Kiln Red `#E36252` | Cornerstone H |

---

## 2. Shared Portfolio DNA & Endorsement Rules
- **Shared Header Grammar:** Every portfolio site uses a crisp `64px` stark white header (`#FFFFFF`), 1px bottom hairline border, circular brand badge + wide-tracked uppercase wordmark on the left, and a sharp rectangular (`0px` radius, `≥44px` touch target) bordered CTA on the right.
- **Endorsement Lockup:** Operating companies (**ParcelMark**, **Deadstock**, **Happel Digital**) include `AN ARTEX DATA COMPANY` in `JetBrains Mono` (11px, `+0.12em` tracking) in footers, sales proposals, invoices, and investor decks.
- **Zero SaaS Fluff:** No purple/indigo accents, no pastel gradients, no pill buttons, no AI sparkles.

---

## 3. Shared Font-Loading Snippet (WOFF2 Google Fonts)

Paste into `<head>` for any Grok Build / Next.js / Vite app (or self-host the WOFF2 subsets for production):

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
1. **Builder:** Copy `<brand>/tokens.css` straight into your app's global stylesheet (or consume `<brand>/tokens.json` in DTCG 2025.10 format). Drop `logos/favicon.svg`, `logos/favicon-32.png`, and `logos/apple-touch-icon-180.png` into `public/`.
2. **Sales & Outreach:** Use `logos/lockup-endorsed.svg` on proposals and one-pagers, `logos/emblem-white.svg` as a top-right watermark on field videos, and `logos/preview-sheet.png` when sharing brand previews.
