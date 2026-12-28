# Official SpaceXSI / Grok Bot Efficiency & Trust Guidelines

Canonical reference for every bot in Wade Happel's ARTEX Data / Happel Digital fleet.
Sources:
- https://docs.x.ai/grok-bot/skills-routines-and-automations
- https://grok.com/help/grok-bot/routines
- https://grok.com/help/grok-bot/plans
- https://grok.com/help/models-and-usage/usage-limits

## 1. Scope Work Tightly (Usage = Steps + Tokens)
- Usage is drawn down by agent steps and tokens, not message count.
- Start small and scope tasks tightly, then scale up once you see how much each task uses.
- Avoid redundant reads, unnecessary browser clicking when a connector or script works, and unnecessary bot-to-bot ping loops.

## 2. Routine & Trigger Discipline
- Every routine run spends usage. An hourly schedule, short interval, or broad Slack listener on a busy channel can burn a week of usage in a day.
- Pause routines you do not need. A saved routine that never fires spends zero usage; a Test run spends usage because it performs the work.
- Widen schedules to match actual freshness needs (weekday waking hours beats 24/7 or hourly).
- Prefer event triggers over polling clocks, and keep Slack/email triggers narrow (specific channel, phrase, or condition).
- Stay silent when nothing changed.
- Respect hourly rate limits (300 total routine runs/hour across all routines, 200/hour per routine).
- Move deterministic or simple polling checks to repeatable scripts / Code Mode instead of burning LLM inference on empty checks.

## 3. Design Routines for Trust (Official SpaceXSI Standard)
- Automate preparation before execution.
- Draft, reconcile, or recommend first.
- Require explicit approval before sending external messages, purchasing, deleting, publishing, or changing production systems.
- Always include an explicit no-data and stale-data policy so runs never invent facts or act on outdated state.

## 4. Keep Profiles & Shared Context Lean
- Store long reference playbooks in `/workspace/operations/` files rather than duplicating standing rules across every bot's profile.
- Every character in a bot profile is re-read on every turn.
