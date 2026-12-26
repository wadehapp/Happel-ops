# Developer Forum Research: GPT-6.3 Astra, Claude & Cursor Frontend Design Rules (Dec 25, 2026)

## 1. Keep Always-On Rules Short & Trigger Visual Rules On-Demand (`r/ClaudeCode`, Dec 24, 2026)
- Developers found that bloated resident rule files cause bots to ignore earlier rules and bottleneck execution.
- Winning pattern: keep always-on instructions under ~120 lines (hard boundaries + one-line triggers) and load visual/design rules strictly on-demand when doing website work. (Directly validates our decision to keep `ASTRA_DESIGN_PLAYBOOK.md` strictly scoped to Happel Digital websites only, not Builder's global rules.)

## 2. GPT-6.3 Astra 5-Point Binary Render Gate (`AI Native Operators` & `Enixes/astra-frontend-design`, Dec 2026)
- Judge the **rendered screenshots at `1440px` and `390px`**, never the code alone. Fail and fix automatically if any of 5 binary checks fail:
  1. Any horizontal overflow at `1440px` or `390px`.
  2. Any text overlap or clipping.
  3. Primary CTA falls below the first screen (`1440 x 900`).
  4. More than **one** primary (filled) button appears on the first screen.
  5. Any color, type size, or spacing value drifts outside the project's locked design tokens.
- Use a separate short **review pass** (or short scroll video check) after building so UI drift does not sneak in (`r/ClaudeAI`, Dec 22, 2026).

## 3. Avoid Generic Public "Design Skill" Clichés (`r/ClaudeAI`, Dec 24, 2026)
- Public AI design skills rotate into new clichés fast (2025's purple gradients became 2026's cream background + serif headings + terracotta).
- Best practice: write lean project-specific briefs containing only what the model cannot know: the business's real photos, verified facts, locked color/type tokens, and desired mood.

## 4. Technical Launch Gate That Makes Messenger Links Pop (`r/cursor`, Dec 23, 2026)
- 63.6% of AI-built Vite/React launches return empty JS shells to crawlers and grey preview boxes on social shares.
- Require clean static/SSR HTML text + a real `1200x630` `og:image` (using the business's own real hero photo) + `LocalBusiness` JSON-LD so every Touch 1 Facebook Messenger link preview renders sharp and trustworthy.

## Key Sources
- `github.com/Enixes/astra-frontend-design` (GPT-6 Astra frontend design skill & `DESIGN.template.md`)
- `ainativeoperators.ai/blog/gpt-6-3-astra-design` (GPT-6.3 Astra 1440/390 render-gate workflow)
- `community.openai.com` (GPT-6.3 Astra Codex UI review thread, Dec 12, 2026)
- `r/ClaudeCode` ("I cut my CLAUDE.md down to 118 lines", Dec 24, 2026) & `r/ClaudeAI` ("How I use Claude to build UI that doesn't look like AI slop", Dec 22, 2026; "purple gradients to cream backgrounds", Dec 24, 2026)
- `r/cursor` (`landing-page-builder` skill & Vite/React `og:image`/crawler audit, Dec 23, 2026)
