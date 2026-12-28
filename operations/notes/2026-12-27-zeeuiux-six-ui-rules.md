# Six UI/UX Design Rules (from @zeeuiux Reel)

- **Date:** December 27, 2026
- **Source:** Zeeshan Ahmed (`@zeeuiux`), https://www.instagram.com/reel/DhbUZHMgvhZ/
- **Owner / Audience:** Marketing Bot (creative briefs, visual direction, design specs) and Happel Digital demo builds

## Core Principle
Never prompt or spec a design with vague words like "make it modern." Specify these six concrete, sequential visual constraints instead:

1. **Visual Hierarchy:** Pick the single most important element, metric, or primary CTA on the screen and make it the unmistakable focal point. Push secondary metadata downward so the eye lands on one thing first.
2. **8-Point Grid:** Lock every margin, padding, and gap to multiples of 8 (`8px`, `16px`, `24px`, `32px`, `48px`, `64px`) so every section has consistent breathing room.
3. **Strict 4-Size Type Scale:** Cut font-size sprawl down to four locked sizes across the entire page (for example: `14px` labels/meta, `16px` body, `28px` section headers, `72px` hero headline or key number).
4. **Full-Bleed Hero:** Replace flat, boxed solid-color hero sections with an edge-to-edge, real, high-resolution hero image that immediately puts the visitor inside the business or product.
5. **Layered Glass (Glassmorphism):** Float high-value detail cards or trust overlays on translucent frosted-glass surfaces (`backdrop-filter: blur(...)`, subtle hairline border) over the full-bleed hero to create real depth without hiding the visual. Keep contrast WCAG-compliant.
6. **Ambient Light:** Derive the UI surface tint, dark/light atmosphere, and subtle accent glow directly from the real lighting and palette of the hero photography so the entire page feels cohesive instead of pasted together.

## Guardrails for Happel Digital Demos
- Always pair these six rules with our **Two-Stage Spec-Demo Rule** (verified public facts only, zero invented prices/menus, zero stock photos) and **Zero AI Dashes** (no em dashes or en dashes in copy).
- Apply `ASTRA_DESIGN_PLAYBOOK.md` render gates (`1440px` desktop + `390px` mobile) alongside these six rules.

## Pre-Build Layout Contract & Gate

Required before every CloudAgent handoff, alongside the six rules above. Run `/workspace/operations/scripts/qa_layout_gate.mjs --url <preview_url> --routes <touched routes>` before publish; it must exit `0` at `1440x900` and `390x844`. Then visually inspect the rendered `1440px` and `390px` PNGs via `Read` (mandatory; text summaries are not sign-off).

- **Grid columns:** Exact column counts at `1440px` and `390px` (mobile KPI grids are 2x2, never a 1-column stack of 4 or more metric cards taller than `550px`).
- **Controls:** `white-space: nowrap` on all buttons, tabs, and pills.
- **Touch targets:** `>= 44px` tall for mobile buttons, nav links, tabs, and form controls at `390px`.
- **Card density:** Trailing dead void inside any non-chart card `<= 64px` (and `<= 30%` of card height).
- **Balanced grids:** Zero orphan last-row grid cells unless the last item spans the remaining columns.
- **Sticky headers:** Opaque background, alpha `>= 0.92`, on sticky or fixed top headers.
- **Header pills:** Zero truncated status pills or badges.
- **Headings:** Zero duplicate headings within the same section or card.
