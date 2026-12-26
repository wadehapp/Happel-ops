# ARTEX TEAM Meeting Notes: GPT-6.3 Astra Visual & Video Plan (Dec 25, 2026)

- **Participants (Replied 5/5):** Sales & Outreach, Marketing Bot, Accountant, Systems Manager, Builder
- **Pending (0/5):** None
- **Verified Baseline:** `/workspace/operations/scripts/analyze_video_astra.py` + shared skill `analyze-video-with-gpt-6-3-astra` live on box (`resp_021f74e2863941d6006b2ec985315887d2b652d7b7e964ac5b`: 2-sec MP4 frames+audio analyzed in `6.8s`, `1,345` input / `141` output tokens, `$0.0164` estimated cost, uploaded file auto-deleted).
- **Model Boundary:** Code, text, call transcripts, and static desktop/mobile PNG screenshot QA stay at `$0` marginal cost on included models (`claude-opus-5-6`, `gemini-4-neon`, `audit_demo_qa.py`). Paid `gpt-6.3-astra` (`$8/1M` input, `$40/1M` output/reasoning) is reserved strictly for temporal video, motion, interactive flows, and native video+audio.

## Consensus High-Leverage Visual/Video Uses
1. **Interactive Flow & Motion QA (Targeted, On-Demand):** 10 to 30 second screen recordings of mobile scroll, sticky nav, tap-to-call, checkout flows, and Flagship (`$2,500`) motion hero loops where static PNGs and DOM checks are blind.
2. **Stage 2 Paying-Client Intake Videos:** Parsing short client-recorded phone walkthroughs of their shop, signage, or requested edits into structured build checklists for Builder.
3. **Warm-Deal Walkthrough Loom QA (Post-Client #1):** Reviewing 15 to 45 second mobile/voice Loom walkthroughs for warm Flagship (`$2,500`) or `ARTEX Deal Systems` prospects before Wade sends them.

## Unanimous Pushback (Do NOT Spend Credits On)
- Cold Touch 1/2/3 prospecting or batch-analyzing local business Reels/TikToks before a prospect replies.
- Blanket Stage 1 static spec-demo sweeps across all 17 Monday demos (`audit_demo_qa.py` v2 + static PNG QA handle this for `$0.00`).
- Any recurring cron or scheduled Astra loops.

## Disagreements / Open Tradeoffs for Wade
1. **Pre-Revenue Spend Cap:** Accountant proposed `$5.00/day` and `$15.00` total team cap until Client #1 settles (then 2% of settled monthly gross revenue); Systems Manager proposed `$2.00/day` and `$25.00/month` hard circuit breaker in the CLI.
2. **Pre-Launch Pilot on 5 Sites:** Sales & Outreach and Marketing Bot pushed for `$0.00` spend before Client #1 closes; Accountant allowed strictly deal-adjacent 10 to 30 second walkthrough audits on Monday's live demos if Wade wants to test Astra on 5 priority sites first (~`$0.50` to `$1.00` total).

## Technical Hardening Queue (Systems Manager, pending Wade's cap lock)
- Add `flock`-protected append-only usage/cost ledger (`/workspace/operations/finance/astra_usage_log.csv` or `.jsonl`), hard daily spend circuit breaker, `--dry-run` + `ffprobe` 30 to 60s / 25 MB pre-check, default `--reasoning low` and `--max-output-tokens 1024`, `delete_failed` alert to `#ops-systems`, and a 30-day `OPENAI_API_KEY` rotation reminder (`2027-01-19`, 5 days before Jan 24 expiry).
