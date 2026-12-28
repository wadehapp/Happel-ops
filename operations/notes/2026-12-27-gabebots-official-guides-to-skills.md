# @gabe.bots TikTok Breakdown: Auto-Ingesting Official Grok Bot Guides into Shared Skills

- **Source:** https://www.tiktok.com/t/ZPFpsPKkC/ (Creator: `@gabe.bots` / `@HeyYoGB`)
- **Date Logged:** Sunday, Dec 27, 2026

## Core Workflow Shown
1. **Two Official Sources:** `learn.grok.com/catalog` and `grok.com/guides/bot` (official SpaceXSI / Grok Bot setup and role guides across Sales, Marketing, Support, Operations, and Admins).
2. **One Weekly Automation:** A manager bot (Chief of Staff) runs a Friday routine that checks the sitemaps of both sites first and skips silently if nothing is new.
3. **Convert to Shared Skills:** When new guides appear, the bot distills them into modular shared skills (e.g., `gbe-ops-skill-test-cases`, `gbe-ops-output-review-before-handoff`, `gbe-ops-corrections-to-standing-rules`, `gbe-ops-durable-skill-targets`, `gbe-cos-bot-maturity-ladder`) and saves them to the shared workspace skill library so every bot can access them.

## Technical Assessment for ARTEX Data Fleet
- **What is strong:** Checking sitemaps first with a silent skip keeps usage near zero when nothing changed, and using official docs as ground truth avoids X hype.
- **What to push back on:** Blindly accumulating 119+ skills bloats every bot's skill catalog in system context and wastes tokens every turn.
- **Recommended Implementation:** Fold a weekly Friday sitemap diff of `learn.grok.com` and `grok.com/guides/bot` into **Optimizer Bot** (which already owns SpaceXSI/Grok Bot update tracking), with a strict relevance filter so only genuinely new, high-leverage guides get turned into lean shared skills (no bloat, silent skip if unchanged).
