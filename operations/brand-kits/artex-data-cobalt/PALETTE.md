# ARTEX Data — Midnight Cobalt

**Status:** Approved canonical ARTEX Data parent brand standard (locked by Wade, Dec 24, 2026). Legacy Direction A (Oxblood & Iron) is archived at `/workspace/operations/brand-kits/archive-artex-direction-a/`.
**Sampled:** Thursday, Dec 24, 2026 (ET), from the ARTEX DATA Facebook cover and the Facebook Agent avatar.
**Owner:** Marketing Bot (`#brand-design`)

## Source samples

| Source | Region | HEX | OKLCH |
|---|---|---|---|
| Facebook Agent avatar | Dominant fill (Signal Cobalt) | `#4285F4` | `oklch(63.0% 0.180 260.0)` |
| Facebook cover | Left canvas median (Obsidian Navy) | `#0A101C` | `oklch(17.4% 0.027 263.5)` |
| Facebook cover | Wordmark bright-stroke median (Cool White) | `#EEEFEF` | `oklch(95.1% 0.001 197.1)` |
| Facebook cover | Underline centerline peak (Steel Rule) | `#627597` | `oklch(56.0% 0.058 261.9)` |
| Facebook cover | Underline core-band median (Steel Rule Core) | `#596F95` | `oklch(54.0% 0.065 261.1)` |
| Facebook cover | Right arc glow body (Architectural Beam) | `#324467` | `oklch(38.8% 0.064 262.9)` |
| Facebook cover | Softer glow beside the arcs (Beam Glow) | `#1A2537` | `oklch(26.3% 0.037 260.0)` |

## Palette

| Token | Name | HEX | OKLCH | Role |
|---|---|---|---|---|
| `signalCobalt` | Signal Cobalt | `#4285F4` | `oklch(63.0% 0.180 260.0)` | Primary brand blue. Dark-mode CTA fill, links, focus, mark. |
| `signalCobaltHover` | Signal Cobalt Hover | `#5B96F6` | `oklch(67.7% 0.155 259.7)` | Dark-mode CTA hover. |
| `deepCobalt` | Deep Cobalt | `#1B4FBF` | `oklch(46.7% 0.184 262.7)` | Light-mode primary CTA, links, and pressed depth. |
| `deepCobaltPressed` | Deep Cobalt Pressed | `#1746A8` | `oklch(42.8% 0.166 262.5)` | Light-mode CTA hover/pressed. |
| `steelRule` | Steel Rule | `#627597` | `oklch(56.0% 0.058 261.9)` | Architectural underline and dark-mode control border. |
| `steelRuleCore` | Steel Rule Core | `#596F95` | `oklch(54.0% 0.065 261.1)` | Light-mode underline. |
| `iceGlow` | Ice Glow | `#B9D0FA` | `oklch(85.5% 0.064 262.4)` | Dark-mode highlight text, chips, subtle tint. |
| `beamNavy` | Architectural Beam | `#324467` | `oklch(38.8% 0.064 262.9)` | Decorative arc linework. |
| `beamGlow` | Beam Glow | `#1A2537` | `oklch(26.3% 0.037 260.0)` | Decorative glow field. |
| `obsidianNavy` | Obsidian Navy | `#0A101C` | `oklch(17.4% 0.027 263.5)` | Dark canvas. Also the label color on Signal Cobalt. |
| `midnightSurface` | Midnight Surface | `#10192B` | `oklch(21.5% 0.038 263.3)` | Dark cards and panels. |
| `elevatedNavy` | Elevated Navy | `#152033` | `oklch(24.3% 0.040 260.9)` | Dark popovers and hover rows. |
| `slateHairline` | Slate Hairline | `#24344F` | `oklch(32.4% 0.053 260.5)` | Dark 1px structural divider. Decorative. |
| `coolWhite` | Cool White | `#EEEFEF` | `oklch(95.1% 0.001 197.1)` | Primary text on dark. |
| `mist` | Cool Mist | `#A7B4C9` | `oklch(76.7% 0.033 260.0)` | Secondary text on dark. |
| `alabaster` | Cool Alabaster | `#F6F8FC` | `oklch(97.9% 0.006 264.5)` | Light canvas for docs, decks, print, light UI. |
| `pureWhite` | Pure White | `#FFFFFF` | `oklch(100.0% 0.000 89.9)` | Light cards. Label on Deep Cobalt. |
| `lightHairline` | Cool Slate Hairline | `#D5DDEA` | `oklch(89.5% 0.020 260.2)` | Light 1px structural divider. Decorative. |
| `lightControl` | Control Slate | `#6E7F99` | `oklch(59.2% 0.045 258.8)` | Light-mode input and control border. |
| `deepInk` | Deep Ink | `#0A101F` | `oklch(17.6% 0.033 266.6)` | Primary text on light. |
| `slateInk` | Slate Ink | `#4A5870` | `oklch(45.8% 0.043 261.1)` | Secondary text on light. |

## Usage rules

- Dark is the default. The cover's Obsidian Navy is the canvas; cards step up to Midnight Surface, popovers to Elevated Navy.
- Signal Cobalt is the brand blue. On dark surfaces it is safe for text and links (4.58:1 or better).
- **Do not put white text on Signal Cobalt** (3.56:1). Use Obsidian Navy labels on Signal Cobalt fills (5.34:1).
- **Do not use Signal Cobalt as text on light backgrounds** (3.35:1 on Cool Alabaster). Use Deep Cobalt (6.77:1) for light-mode links and CTAs, with white labels (7.20:1).
- Steel Rule is the underline and a control border. It is not body text. On Cool Alabaster it is 4.38:1, so large or UI use only there.
- Hairlines (`#24344F` dark, `#D5DDEA` light) are decorative dividers. Use the control-border tokens when a boundary identifies an input or button.
- Keep the cover grammar: wide-tracked uppercase wordmark, short steel-cobalt rule centered beneath it, quiet arc linework at the edge. No oxblood.

## Typography

| Role | Family | Spec |
|---|---|---|
| Display / wordmark | Plus Jakarta Sans | Weight 500, uppercase, tracking `+0.22em` to `+0.26em`. Closest match to the cover's geometric `ARTEX DATA`. |
| UI / body | Inter | 400–600. |
| Data / metrics | JetBrains Mono | 500. Tables, IDs, timestamps. |

```html
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap" rel="stylesheet" />
```

## WCAG 2.1 contrast

Computed with the WCAG 2.1 relative-luminance formula. Text threshold 4.5:1. Large text and UI threshold 3:1. **Zero failing intended pairs.**

| Theme | Foreground | Background | Ratio | Grade | Use |
|---|---|---|---|---|---|
| dark | `#EEEFEF` | `#0A101C` | 16.51:1 | AAA | Primary text / wordmark on canvas |
| dark | `#EEEFEF` | `#10192B` | 15.24:1 | AAA | Primary text on cards |
| dark | `#EEEFEF` | `#152033` | 14.17:1 | AAA | Primary text on popovers |
| dark | `#EEEFEF` | `#1A2537` | 13.37:1 | AAA | Primary text on beam glow |
| dark | `#A7B4C9` | `#0A101C` | 9.07:1 | AAA | Secondary text on canvas |
| dark | `#A7B4C9` | `#10192B` | 8.37:1 | AAA | Secondary text on cards |
| dark | `#A7B4C9` | `#152033` | 7.79:1 | AAA | Secondary text on popovers |
| dark | `#4285F4` | `#0A101C` | 5.34:1 | AA | Links, accent text, focus on canvas |
| dark | `#4285F4` | `#10192B` | 4.93:1 | AA | Links and accent text on cards |
| dark | `#4285F4` | `#152033` | 4.58:1 | AA | Links and accent text on popovers |
| dark | `#B9D0FA` | `#0A101C` | 12.20:1 | AAA | Highlight text / chips on canvas |
| dark | `#B9D0FA` | `#10192B` | 11.26:1 | AAA | Highlight text on cards |
| dark | `#B9D0FA` | `#152033` | 10.47:1 | AAA | Highlight text on popovers |
| dark | `#0A101C` | `#4285F4` | 5.34:1 | AA | CTA label on Signal Cobalt |
| dark | `#0A101C` | `#5B96F6` | 6.47:1 | AA | CTA label on Signal Cobalt hover |
| dark | `#EEEFEF` | `#1B4FBF` | 6.25:1 | AA | White label on Deep Cobalt (dark UI alt button) |
| dark | `#627597` | `#0A101C` | 4.09:1 | AA UI | Steel rule / control border on canvas |
| dark | `#627597` | `#10192B` | 3.77:1 | AA UI | Steel rule / control border on cards |
| dark | `#627597` | `#152033` | 3.51:1 | AA UI | Steel rule / control border on popovers |
| dark | `#4285F4` | `#0A101C` | 5.34:1 | AA UI | Focus ring on canvas |
| light | `#0A101F` | `#F6F8FC` | 17.85:1 | AAA | Primary text on light canvas |
| light | `#0A101F` | `#FFFFFF` | 18.97:1 | AAA | Primary text on white cards |
| light | `#4A5870` | `#F6F8FC` | 6.76:1 | AA | Secondary text on light canvas |
| light | `#4A5870` | `#FFFFFF` | 7.19:1 | AAA | Secondary text on white cards |
| light | `#1B4FBF` | `#F6F8FC` | 6.77:1 | AA | Links and accent text on light canvas |
| light | `#1B4FBF` | `#FFFFFF` | 7.20:1 | AAA | Links and accent text on white cards |
| light | `#FFFFFF` | `#1B4FBF` | 7.20:1 | AAA | CTA label on Deep Cobalt |
| light | `#FFFFFF` | `#1746A8` | 8.47:1 | AAA | CTA label on Deep Cobalt pressed |
| light | `#627597` | `#FFFFFF` | 4.66:1 | AAA | Steel rule on white |
| light | `#627597` | `#F6F8FC` | 4.38:1 | AA UI | Steel rule on alabaster (large/UI only) |
| light | `#6E7F99` | `#F6F8FC` | 3.83:1 | AA UI | Control border on light canvas |
| light | `#6E7F99` | `#FFFFFF` | 4.07:1 | AA UI | Control border on white cards |
| light | `#1B4FBF` | `#F6F8FC` | 6.77:1 | AA UI | Focus ring on light canvas |

Restricted combinations, not used as text pairs:

- White on Signal Cobalt `#4285F4`: 3.56:1.
- Signal Cobalt on Cool Alabaster `#F6F8FC`: 3.35:1.

## Portfolio child ventures

Happel Digital, ParcelMark, and Deadstock inherit the Midnight Navy + Cobalt parent shell: same canvas, surfaces, hairlines, wordmark tracking, and steel rule. Each keeps its existing vertical accent, used only for its own badge, status, and section marker — never as the parent CTA.

| Venture | Dark-shell accent | On Obsidian Navy | On Midnight Surface | Light accent | On Cool Alabaster | White label |
|---|---|---|---|---|---|---|
| Happel Digital | Kiln Red `#E36252` | 5.56:1 | 5.13:1 | Heritage Brick `#96281B` | 7.55:1 | 8.03:1 |
| ParcelMark | Signal Emerald `#47B390` | 7.36:1 | 6.79:1 | Surveyor Pine `#1B4D3E` | 9.07:1 | 9.64:1 |
| Deadstock | Safety Amber `#EC8C3E` | 7.60:1 | 7.01:1 | Shop-Floor Rust `#9C430E` | 6.13:1 | 6.52:1 |

## Files

- `tokens.json` — W3C DTCG tokens, primitives, dark and light semantics, OKLCH, WCAG notes
- `tokens.css` — dark-first variables, `[data-theme="light"]` override
- `logos/lockup-dark.svg`, `logos/lockup-light.svg`, `logos/cover-banner.svg`
- `preview-sheet.png` — 1400×920 studio board
