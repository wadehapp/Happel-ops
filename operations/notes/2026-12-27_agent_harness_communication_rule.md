# Standing Rule: Narrow Agent Harness Communication (Dec 27, 2026)

**Directive from Wade:**
"This needs to be how you communicate to the agents. Translate what I say to that language every time. Keep each agent harness narrow: Give each loop only the tools and binary 'done checks' its specific job needs rather than broad, fuzzy prompts."

## Required Translation Format for Every Agent Brief
1. **Single narrow scope:** One concrete outcome and target per loop (no sprawling or multi-goal prompts).
2. **Exact inputs and allowed tools only:** Name the exact files, URLs, credentials, or tools required for that job, and explicitly state what is out of bounds.
3. **Binary pass/fail done checks:** Define objective, verifiable checks (HTTP status, test pass, screenshot criteria, exact field values, file output) that must all pass before the agent reports done.
4. **Hard stop conditions:** State exact blockers where the agent stops immediately instead of guessing or improvising.
