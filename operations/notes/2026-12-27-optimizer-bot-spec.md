# Optimizer Bot Research & Spec

- **Date:** December 27, 2026
- **Source Request:** TikTok by `@thetimchao` (https://www.tiktok.com/@thetimchao/video/7721909481679916319) + Wade's directive to check Grok Bot forum/pages before building.

## Findings from Grok Bot Forum, Docs & Community
1. **Official starter catalog:** No official first-party "Optimizer Bot" starter template exists yet in `SearchBotTemplates`.
2. **Community / Engineer Precedents:**
   - User-built templates exist in community guides (Routine Auditor, Usage Auditor, Grok Bot Usage Optimizer, Usage Saver, Prompt Densifier).
   - Proven 7-point read-only team audit pattern (`thegrokbotguide.com`): inventory all routines, flag high-frequency schedules, narrow broad Slack/email triggers, merge duplicate jobs, tighten vague prompts, replace browser clicking with connectors/scripts, and rank top changes read-only.
   - Real engineer usage data (`NathanAMeeks` & `geokao`):
     - Bot-to-bot messaging can silently burn 50%+ of daily usage when unchecked.
     - Trimming duplicated rules across bot profiles cut total profile size ~50% (saving every turn).
     - Moving simple polling checks to standalone box cron scripts spends zero bot tokens.
3. **Recent Grok Bot Platform Updates (Nov to Dec 2026):**
   - Nov 26, 2026: Harness optimizations shipped (+11% plan usage, up to +50% on routines by removing inference on simple repetitive steps).
   - Dec 15, 2026: Code Mode for routines turns repeatable routines into scripts (2x faster, ~30% fewer tokens on complex tasks).
   - Dec 22, 2026: Holiday 2x weekly limits active through Jan 4, 2027.

## Anti-Pattern Guardrail
- Never put Optimizer Bot on a frequent timer or let it fan out messages to all 8+ bots on every check, or the optimizer itself becomes a usage leak. Keep it on-demand (or optional lightweight weekly review) and read-only by default.
