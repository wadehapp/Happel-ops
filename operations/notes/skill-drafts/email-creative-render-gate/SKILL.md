---
name: email-creative-render-gate
description: Use before signing off any HTML email, email signature, or email-embedded brand asset (logo, header, CTA button) to check it survives Gmail CSS sanitization, dark-mode auto-inversion, and images-off rendering.
---

# Email Creative Render Gate

DRAFT (2027-01-01, Marketing Bot weekly self-improvement). Not installed: routine runs cannot author skills. Install from a user chat turn.

Generic, zero client data. Applies to any brand.

## When
- Any email signature, outreach HTML template, newsletter, or receipt styled with brand tokens.
- Any time a web design token set (OKLCH, CSS variables, flex/grid) is reused in email.

## Step 1: run the lint
`node /workspace/operations/notes/skill-drafts/email-creative-render-gate/email_render_lint.mjs <file.html> [--signature]`
Exit 1 on any FAIL. Fix all FAILs; triage every WARN/CHECK in writing.

## Step 2: hard rules (Gmail, official)
1. `<style>` only in `<head>`; total of all style blocks max 16,384 chars, or that block and all later ones are discarded.
2. One CSS syntax error discards the whole block. Space-separated color functions kill the block or style attribute: `oklch()`, `oklab()`, `lab()`, `lch()`, `hwb()`, `color()`, `color-mix()`, `rgb(255 0 0 / 50%)`. Convert brand tokens to hex or comma `rgb()` for email.
3. Range media queries (`width >= 500px`) kill the block. Use `(min-width: 500px)`.
4. Removed: CSS variables, flex/grid and their companions, `position`, `z-index`, `box-shadow`, `transform`, `transition`, `color-scheme` property, `light-dark()`, conic gradients, `<link>`, `@import`, `@font-face`. Build layout with `<table>`; set a web-safe font fallback stack.
5. Signatures are pasted into compose, which strips `<head>`/`<style>`: inline every style. Max 10,000 chars, images included.
6. Print, "view entire message", replies and forwards keep only inline styles: inline every critical style even in templates. Keep HTML compact to avoid clipping.
7. Background images need a `background-color` fallback (Gmail strips `url()` until images are shown).

## Step 3: dark mode
- Gmail web renders email bodies on light; Gmail Android/iOS auto-darken light backgrounds and lighten dark text. `prefers-color-scheme` is stripped by Gmail; Outlook adds `data-ogsc`/`data-ogsb` attributes instead.
- To opt out in Gmail mobile (Google accounts): `<meta name="color-scheme" content="light only">` in `<head>` (lowercase).
- Logos: a transparent PNG with dark ink disappears on dark backgrounds. Check PNG color type (byte 25: 2 = RGB no alpha is safe; 6 = RGBA needs a baked solid tile or light halo). Verify brand CTA color still meets 4.5:1 after inversion.

## Step 4: images off
- Every `<img>`: https or cid src (no data:, no relative), explicit width and height attributes, alt text (logo alt = brand name).
- SVG is not rendered for Google accounts in Gmail: ship PNG at 2x display size.
- Critical info (name, phone, CTA) must be live text, never only inside an image.

## Step 5: visual proof
Send-to-self is a send: do not do it inside routines. Render the HTML locally at 600px and 390px, plus a dark-inverted preview, and inspect PNGs with Read before sign-off.

## Self-test (2027-01-01)
1. operations/gmail-signature.html, --signature: PASS; CHECK dark-logo resolved (apple-touch-icon-180.png is RGB, colortype 2, no alpha).
2. brand-kits/artex-data/email-signature/wade-signature.html: PASS, same logo check.
3. A saved web page HTML (real, 2 MB) run as email: FAIL style-limit 70,349 chars plus dropped flex/grid/vars/fonts. Confirms web CSS cannot be reused as email.
Plus a synthetic fixture (fixture-bad.html) hitting every FAIL rule.

## Sources
- developers.google.com/workspace/gmail/design/css (Gmail CSS support, dark theme, color functions, limits)
- support.google.com/mail/answer/8395 (Gmail signature 10,000 char limit)
- caniemail.com/features/css-at-media-prefers-color-scheme/ ; /html-meta-color-scheme/ ; /image-svg/
