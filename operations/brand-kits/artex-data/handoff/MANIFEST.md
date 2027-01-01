# ARTEX Data Digital Asset Handoff Manifest

Exported by Marketing Bot on Dec 28, 2026 for Builder integration into the ARTEX Command Center UI.
All files in `/workspace/operations/brand-kits/artex-data/handoff/` are verified non-empty.

## Exported Assets

| Filename | Format & Dimensions | Size | Light / Dark Usage | Intended UI Placement |
| --- | --- | --- | --- | --- |
| `ambient-horizon.jpg` | 2720x1536 JPG | 335,985 B | Dark mode / dark-surface cards only (opaque JPEG) | Bottom CTA band or dark-mode section backdrop (requires dark gradient scrim over bright center horizon for WCAG AA text contrast) |
| `apple-touch-icon-180.png` | 180x180 PNG | 19,630 B | Both (square app icon) | iOS home screen / Apple touch icon |
| `cover-banner.svg` | SVG (viewBox 0 0 1640 624) | 5,587 B | Dark mode | Wide brand banner or modal cover header |
| `favicon-32.png` | 32x32 PNG | 1,646 B | Both (square app icon) | 32px PNG fallback favicon |
| `favicon.svg` | SVG (viewBox 0 0 32 32) | 2,035 B | Both light and dark (transparent background) | Browser tab SVG favicon, compact collapsed-sidebar mark, and inline icon slot |
| `hero-editorial-mobile.jpg` | 780x1688 JPG | 95,023 B | Dark mode / dark-surface cards only (opaque JPEG) | Mobile vertical hero or tall dark-mode card background (prism top band, dark navy copy zone below) |
| `hero-editorial.jpg` | 2720x1536 JPG | 494,088 B | Dark mode / dark-surface cards only (opaque JPEG) | Desktop hero banner or full-bleed dark-mode feature header (quiet dark left side for headline text) |
| `icon-192x192.png` | 192x192 PNG | 21,529 B | Both (square app icon) | PWA manifest icon (192px) and small badge slots |
| `icon-512x512.png` | 512x512 PNG | 114,824 B | Both (square app icon) | PWA manifest icon (512px) and high-DPI brand emblem |
| `lockup-dark.svg` | SVG (viewBox 0 0 850 180) | 3,880 B | Dark mode (transparent background) | Command Center dark-mode sidebar header, top bar, and dark surfaces |
| `lockup-light.svg` | SVG (viewBox 0 0 850 180) | 3,888 B | Light mode (transparent background) | Command Center light-mode sidebar header, top bar, and light document headers |
| `og-image.jpg` | 1200x630 JPG | 81,513 B | Dark mode (opaque JPEG with lockup + headline) | Public Open Graph / social share card (1200x630); not for in-app UI backgrounds |
| `studio-craft.jpg` | 2352x1760 JPG | 476,984 B | Dark mode / dark-surface cards only (opaque JPEG) | Ventures / studio feature card, empty-state spotlight, or dark-mode executive banner |

## Explicit Flags & Gaps (Hard Stop Check)

- **No light-mode raster variants for Higgsfield imagery:** `hero-editorial.jpg`, `hero-editorial-mobile.jpg`, `studio-craft.jpg`, and `ambient-horizon.jpg` are opaque Midnight Cobalt dark-surface JPEGs (generated via Higgsfield Seedream 5.5). They do NOT have transparent or light-mode raster variants. In Light mode (Command Center default), restrict them to intentional dark-surface hero/feature panels or dark-mode themes rather than bare light-mode backgrounds.
- **Inline login lockup SVG:** The standalone `ARTEX` (without `DATA`) horizontal login lockup (`[Faceted Prism A] ARTEX`) lives as inline SVG + critical CSS inside `/workspace/operations/brand-kits/artex-data/command-center-login-animation-astra-spec.md` (currently being shipped directly to `/login` on `bc-0b608bf6-26c0-5642-b32f-4f9b84e6b9d8`).
- **Lossless 2K PNG masters:** If Builder needs uncompressed PNG masters or custom crops of the 3 Higgsfield visuals, they remain available at `/workspace/operations/brand-kits/artex-data/website-overhaul/{hero-editorial-master.png,studio-craft-master.png,ambient-horizon-master.png}`.
- **Zero placeholders substituted:** Every exported file is a verified final asset from the canonical ARTEX Data brand kit or the Dec 28 website overhaul.

## Color-Intensity Revision Note (Dec 28, 2026)

- Updated all 5 Higgsfield JPEGs (`hero-editorial.jpg`, `hero-editorial-mobile.jpg`, `studio-craft.jpg`, `ambient-horizon.jpg`, `og-image.jpg`) in this handoff folder to the restrained institutional obsidian + muted steel-sapphire color grade (50% to 60% lower blue saturation than the initial pass, eliminating the bright Steam-blue cast). All transparent SVGs and square PNG icons remain canonical and unchanged.
- Before/after comparison: `/workspace/operations/brand-kits/artex-data/website-overhaul-restrained/before-after-comparison.png`
- Restrained CSS token sheet: `/workspace/operations/brand-kits/artex-data/website-overhaul-restrained/restrained-palette-tokens.css`
