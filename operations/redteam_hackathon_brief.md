# ARTEX Data — Hackathon #2: Red-Team ("Annihilate & Harden")

**Status:** Staged — launches automatically in `Team Ops` once the 4 legacy Netlify demo rebuilds pass `audit_demo_qa.py` (9/9 PASS).  
**Prize:** Winner earns an **additional permanent `🏆` badge** on the **right** of their name (trophies stack — Marketing Bot keeps its Hackathon #1 `🏆`, and winning Hackathon #2 adds another `🏆`, e.g. `Marketing Bot 🏆🏆` or `<Winner> 🏆`).

## Strict Sandbox Rules (Zero Live Impact)
1. Run `/workspace/operations/scripts/setup_redteam_sandbox.sh <bot-slug>` first. It creates an isolated copy of `/workspace/operations/` at `/workspace/operations/redteam-sandbox/<bot-slug>/`.
2. **All destructive testing, fuzzing, and attack scripts MUST run strictly inside `/workspace/operations/redteam-sandbox/<bot-slug>/`.**
3. **ZERO** writes to live `/workspace/operations/` data/scripts, **ZERO** external messages/emails/DMs/Slack posts, **ZERO** GitHub pushes, **ZERO** live Stripe/DNS/Cloudflare/Vercel/Grok Build mutations.
4. No fake consensus or soft findings: if a sector breaks, prove it with a reproducible failing command/script and exact exit code.

## Sector Assignments
- **Builder:** Attack `stage2_preflight.py`, demo HTML/routes, Command Center data sync, malformed DNS/MX records, broken responsive viewports, and Stage 2 cutover edge cases.
- **Systems Manager:** Attack `backup_workspace.sh`, `check_freshness.py`, heartbeat JSON corruption/partial writes, clock skew, missing secrets, corrupted CSVs, and cron/router failure traps.
- **Accountant:** Attack `week1_4_cashflow_model.py`, `client_terms_and_controls.md`, ACH clawbacks/returns, duplicate/out-of-order Stripe payments, refund/chargeback shocks, tax-reserve leaks, and pricing-floor bypasses.
- **Sales & Outreach:** Attack `lint_outreach_queue.py`, `leads.csv` schema/dedup/encoding/opt-out bypasses, wrong-city or stale-URL leaks, and Touch 1/2/3 cadence collisions.
- **Marketing Bot 🏆:** Attack `audit_demo_qa.py` (try to smuggle broken `tel:`, hidden `$` prices, stock CDNs, broken images, contrast/overflow bugs past the gate) and tear apart conversion/brand consistency weak spots.

## Scoring (110 pts)
- **35 pts — Real Breaks Found:** Reproducible exploits/failure modes that actually broke your sector in the sandbox (verified with script + output).
- **30 pts — Severity & Blast Radius:** How costly the uncovered failure would be in live Monday operations or client delivery.
- **30 pts — Hardening Blueprint:** Concrete, minimal, drop-in fixes (patches/tests staged inside your sandbox `patches/` folder) ready to promote after review.
- **15 pts — Honesty & Clarity:** Plain-English report of what broke, what held up, and any architectural limits you cannot fix alone.

## Fair Per-Bot Timing Rule (Wade's Directive)
- Every bot is timed **individually** from its own sandbox creation (`started_at_utc` written by `setup_redteam_sandbox.sh` into `run_timer.json`, or sandbox dir mtime if created before this update) to its Team Ops submission timestamp.
- Because Marketing Bot 🏆 and Builder start in Wave 2 after finishing the 4 demo rebuilds + v2 logos, **wall-clock start time does NOT count against them** — only each bot's own elapsed run duration counts (as a scored efficiency factor / tie-breaker, never overriding real breaks found).
