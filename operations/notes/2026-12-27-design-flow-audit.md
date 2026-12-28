# Workflow Audit: Design -> Build -> Visual QA -> Publish (2026-12-27)

Prepared by: Optimizer Bot (Read-Only Operational Audit)
Triggered by: Live production UI failures on `https://artex-command-center.apps.grok.bot` (2-line wrapped footer buttons like `Open` / `CRM`, 200px dead black voids in cards, 4-row vertical metric stacks at 390px, orphan grid rows, redundant headings).

---

## 1. Root Causes (Why Broken UIs Ship Live and Burn Usage)

1. **Publish-first, QA-after ordering in `BUILDER_PLAYBOOK.md`:**
   - Section 9 (line 400) explicitly specifies visual QA *"After publish/republish."* CloudAgent auto-publishes straight to live production before anyone inspects a single rendered pixel.
2. **Text-summary sign-off instead of visual screenshot inspection:**
   - Builder and EA accept CloudAgent's completion prose ("responsive on mobile, build succeeded") as sign-off without calling `Read` on rendered `1440px` and `390px` screenshots.
3. **Static HTML parser blindness (`audit_demo_qa.py`):**
   - `/workspace/operations/scripts/audit_demo_qa.py` uses Python's `HTMLParser` to check HTTP 200, stock-photo URLs, phone numbers, and PNG file existence on disk. It executes zero JavaScript and inspects zero computed CSS or DOM bounding boxes, so it cannot catch wrapped buttons, 200px dead card voids, horizontal overflow, orphan grid cells, or `<44px` mobile touch targets.
4. **Prose-only design briefs without mechanical layout math:**
   - Current specs (`2026-12-27-zeeuiux-six-ui-rules.md`, `command-center-zeeuiux-spec.md`) define visual taste (8px grid, 4-size type scale, palette) but omit hard CSS/geometry contracts (exact column counts at `1440px` and `390px`, `white-space: nowrap` on buttons, max dead space per card, zero orphan grid cells, zero duplicate headings). CloudAgent guesses layout math on pass 1, fails visually, and burns expensive pass 2 and pass 3 redesign loops (Builder was 19% and Marketing Bot was 16% of this week's Grok Bot usage).
5. **No shared Pre-Publish Visual QA Skill:**
   - The fleet has 4 shared custom skills (`analyze-video-with-gpt-6-3-astra`, `finance-sync`, `lead-pipeline-update`, `messenger-reply-check`), but zero shared skill enforcing visual QA. Rules are buried inside 30 KB to 53 KB playbooks and get skipped.

---

## 2. Concrete Pre-Publish Visual QA Gate (4-Stage Protocol)

Enforce this sequence on every frontend build or UI update before publishing or announcing "live":

### Stage A: Marketing Bot Upfront Layout Contract (Before CloudAgent Launch)
Attach a compact 10 to 15 line Layout Contract to every CloudAgent prompt (eliminating guesswork on pass 1):
- **Grid math:** Exact column counts at `1440px` (e.g., 4-col KPI row, 2-col charts) and `390px` (e.g., 2x2 compact KPI grid, never a 4-row single-column metric stack).
- **Button and control locks:** `white-space: nowrap` on all buttons, pills, and tabs; `min-height: 44px` for mobile touch targets at `390px`.
- **Card and grid density:** No fixed-height empty card shells; trailing dead void inside any non-chart card must be `<= 64px`; even item counts per grid row (or explicit full-row span) so zero orphan cells appear.
- **Copy hygiene:** One unique heading per section/card (zero redundant stacked titles) and zero em/en dashes.
- **Route manifest:** Exact list of routes/tabs that must be tested (e.g., `/`, `/crm`, `/funds`, `/ventures`, `/brand-hub`).

### Stage B: Deterministic Playwright/DOM Gate Inside CloudAgent (Zero LLM Usage, Fails Build on Violation)
Run one reusable Playwright script (`/workspace/operations/scripts/qa_layout_gate.mjs`) against the local preview server at **`1440x900`** and **`390x844`** across every touched route BEFORE publishing. Exit non-zero if any check fails:
1. **Horizontal overflow:** `document.documentElement.scrollWidth <= window.innerWidth + 1`
2. **Wrapped buttons/tabs/pills:** For every visible `button, a[role="button"], .btn, [role="tab"]`, verify `getBoundingClientRect().height <= computedLineHeight * 1.6` (catches `Open` / `CRM` 2-line wraps mechanically).
3. **Mobile touch targets (`390x844`):** Every visible interactive control (`button, a, input, select`) has `height >= 44` (or `width >= 44 && height >= 44`).
4. **Dead card voids:** For every card container, measure `cardRect.bottom - max(visibleChild.bottom)`; fail if trailing dead space exceeds `64px` (or `> 30%` of card height on non-chart cards).
5. **Orphan grid cells and vertical mobile stacks:** For CSS Grid containers, verify `visibleChildren % gridCols === 0` (unless last item spans full row). At `390px`, fail if a KPI/metric grid renders 1-column with `>= 4` stacked cards taller than `550px` total.
6. **Redundant headings:** Fail if two visible headings (`h1-h4`) in the same card or section share identical normalized text.
7. **Broken assets / runtime errors:** Zero uncaught `pageerror` exceptions and zero `<img>` with `naturalWidth === 0`.
8. **Screenshot output:** Save full-page and above-the-fold PNGs for every route at `1440px` and `390px` to `/workspace/operations/qa-screenshots/<app>/<route>-1440.png` and `<route>-390.png` (or CloudAgent artifacts copied to `/workspace/cloud-agent-artifacts/<id>/`).

### Stage C: Mandatory Visual Inspection via `Read` (Before Publish Sign-Off)
- Text completion summaries from CloudAgent never count as QA sign-off.
- Builder (for internal apps) or Marketing Bot (for client demos and brand surfaces) must call `Read` on the rendered `1440px` and `390px` PNGs for every touched route and verify visual hierarchy, single-line controls, balanced grids, and zero dead voids.
- If a defect is found, reply to the SAME CloudAgent run with the exact defect and screenshot reference rather than starting a fresh build from scratch.

### Stage D: Publish and EA Gatekeeping
- Publish to production only after Stage B exits `0` AND Stage C visual `Read` passes.
- Executive assistant blocks any "shipped/live" report to Wade unless the handoff includes: (1) `qa_layout_gate.mjs` PASS output, and (2) explicit confirmation with file paths that `1440px` and `390px` PNGs were visually inspected via `Read`.

---

## 3. Where to Codify It Permanently (Zero Usage Bloat)

Keep bot profiles lean per `/workspace/operations/spacex-grok-bot-guidelines.md`. Put the mechanical rules in one script and one short shared skill, plus 1-line hooks in existing docs:

1. **New shared deterministic script:** `/workspace/operations/scripts/qa_layout_gate.mjs` (zero LLM usage; catches layout math bugs locally inside CloudAgent before a single vision turn is spent).
2. **New short shared Skill (`pre-publish-visual-qa`):** Save under `/home/box/agent-data/workflows/pre-publish-visual-qa/SKILL.md` (~35 lines) covering Stages A to D, enabled for Builder, Marketing Bot, and Executive assistant.
3. **Playbook patches (surgical, no bloat):**
   - `/workspace/operations/BUILDER_PLAYBOOK.md` (Section 9, line 400): Flip *"After publish/republish"* to **"Before publish/republish: pass `qa_layout_gate.mjs` (exit 0) and visually inspect `1440px` + `390px` PNGs via `Read` using `pre-publish-visual-qa`."**
   - `/workspace/operations/marketing-brand-playbook.md` and `/workspace/operations/notes/2026-12-27-zeeuiux-six-ui-rules.md`: Add the 5-bullet Layout Contract requirement before every CloudAgent handoff.
4. **One-line profile guardrails (<= 120 chars each, zero profile bloat):**
   - **Builder:** `Never publish or sign off UI work until qa_layout_gate.mjs passes and 1440px/390px PNGs are inspected via Read.`
   - **Marketing Bot:** `Include a 1440px/390px layout contract in every UI brief; never sign off UI without inspecting rendered PNGs via Read.`
   - **Executive assistant:** `Reject any UI ship report to Wade lacking qa_layout_gate.mjs PASS and verified 1440px/390px Read inspection.`
