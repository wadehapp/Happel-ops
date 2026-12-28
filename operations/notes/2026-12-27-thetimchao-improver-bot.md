# TikTok Note: @thetimchao — "How to improve your grokbot" (Improver Bot)

- **Source:** https://www.tiktok.com/t/ZPFpc45gx/ (`@thetimchao`, 46s)
- **Date Logged:** Dec 27, 2026
- **Core Concept:**
  - **Layer 1 (Daily Check):** Review every bot daily for what went wrong, failed tasks, and blocked approvals.
  - **Layer 2 (Pattern Recognition):** Track recurring problems; any issue happening 2 to 3 times in a week gets prioritized.
  - **Rule Generation + Human Approval:** Draft one concrete rule to prevent the recurring issue and send it to Wade for approval before it goes live.
- **ARTEX Data Implementation (Zero Bloat / Fleet-Optimized):**
  - Folded into **Optimizer Bot**'s existing daily EOD check instead of creating a separate 10th bot or waking all 8 bots daily.
  - Optimizer Bot reads teammate transcripts directly (`ReadTranscript` / `SearchTranscripts`) with zero extra bot wakes, logs issues to `/workspace/operations/recurring-issues-log.md`, and drafts one proposed rule for Wade's approval whenever the same issue hits 2+ occurrences in 7 days.
