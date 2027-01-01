# Narrow-Harness Spec: Sterile Monochrome Legal Agreement Surfaces (`artex-command-center`)

**Target Repo / Branch:** `bernard-zjqw2/artex-command-center` (`cursor/artex-command-center-b9d8`, CloudAgent `bc-0b608bf6-26c0-5642-b32f-4f9b84e6b9d8`)
**Scope (strict):** Legal agreement surfaces ONLY:
1. Public `/sign` agreement and e-sign page.
2. In-app Agreement & E-Sign modal document view.
3. Printable / PDF agreement template (`@media print` styles).

**Out of scope (do NOT touch):** Portfolio, CRM, Ventures, Finances, Login, Sidebar, API auth, or signing-link private-code logic.

## 1. Strict Monochrome Color System (Zero Color Accents)
Force all legal document containers to ignore app dark-mode/cobalt theme tokens and render strictly in black, white, and neutral gray:
- Outer page / modal backdrop sheet container: `#F5F5F5` (neutral light gray)
- Document paper surface: `#FFFFFF` (pure white), 1px solid `#D4D4D4` border, `border-radius: 0` or `2px` max, no drop shadows or glass blur
- Primary body ink & headings: `#111111` (near-black)
- Secondary text & legal metadata: `#444444`
- Muted labels, timestamps, audit footer: `#666666`
- Hairline dividers & table borders: `#D4D4D4` (1px solid)
- Form inputs & signature pad: `#FFFFFF` fill, `1px solid #888888` border, `#111111` text, `outline: 2px solid #111111` on focus (no blue browser focus ring)
- Primary CTA button (Sign / Countersign / Download PDF): `#111111` background, `#FFFFFF` text, `#000000` hover
- Secondary button (Clear / Print / Close): `#FFFFFF` background, `#111111` text, `1px solid #111111` border
- Status badges (Executed / Pending / Countersigned): `#FFFFFF` or `#F2F2F2` background, `#111111` text, `1px solid #111111` border (zero green, blue, amber, or red pills)
- Zero cobalt blue (`#2563EB` / `#3B82F6`), zero brand gradients, zero colored icons, zero dark glass, zero decorative flourishes.

## 2. US Commercial Contract Typography & Layout
Grounded in standard US commercial contract conventions:
- Document max-width: `816px` (8.5in letter proportion), centered with generous padding (`56px 64px` desktop, `24px 18px` mobile at `390px`).
- Document title block: uppercase centered or left-aligned title (`SERVICE AGREEMENT`), effective date, agreement reference ID, and parties summary table separated by a crisp `1px solid #111111` rule.
- Body typography: `Georgia, "Times New Roman", Times, serif` at `15px` (12pt equivalent), `line-height: 1.55`, left-aligned prose.
- Metadata, tables, and form labels: clean neutral sans-serif (`-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif`) with `font-variant-numeric: tabular-nums` on all fee and payment schedule columns.
- Numbered clauses: decimal hierarchy (`1.`, `1.1`, `1.2`) with bold section headings (`#111111`), clean hanging spacing, zero em dashes or en dashes in copy.

## 3. Formal Signature Block & E-Sign Controls
- Preceded by standard attestation line: `IN WITNESS WHEREOF, the parties have executed this Agreement as of the date set forth below.`
- Two-column grid on desktop (`1440px`), stacked single column on mobile (`390px`), `break-inside: avoid` for print.
- Each party block contains:
  1. Party full legal name (bold uppercase)
  2. Signature line (`By: _______________________`) or typed/drawn monochrome signature in `#111111`
  3. Printed Name (`Name:`)
  4. Title (`Title:`)
  5. Date (`Date:`)
- Electronic audit trail line below blocks in `11px` `#666666` neutral gray (timestamp, signer email/name, document hash or reference ID).

## 4. Printable / PDF Stylesheet (`@media print`)
- `@page { size: letter; margin: 1in; }`
- Force `#FFFFFF` background and `#000000` ink across all elements.
- Hide non-document UI chrome (modal backdrop, close buttons, submit buttons, navigation).
- `break-inside: avoid` on signature blocks, fee tables, and section headers (`break-after: avoid`).

## 5. Binary Done Checks
1. Zero non-monochrome pixels (no blue, green, amber, red, or dark glass) anywhere on `/sign`, Agreement modal document view, or print view.
2. `npm run build` exits 0.
3. Rendered screenshots at `1440x900` and `390x844` for both `/sign` and the in-app Agreement modal are visually inspected via `Read` and confirm crisp legibility, zero clipping, zero horizontal overflow, and strictly black/white/neutral gray styling.
