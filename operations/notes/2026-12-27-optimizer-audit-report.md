# Optimizer Bot Fleet Usage & Workflow Audit (2026-12-27)

Benchmarked against `/workspace/operations/spacex-grok-bot-guidelines.md` and SpaceXSI Grok Bot best practices.
Scope: Read-only audit. No routines, profiles, or skills were modified, and no teammate bots were woken.

## 1. Verified Usage Summary (Dec 24 to Dec 27, 2026 UTC)

- **Plan:** Super
- **Weekly usage limit:** 51.2% used (shared with the other apps on the plan; of that 51.2%, Grok Bot used 18.8%)
- **Resets:** Thursday, Dec 31, 2026 at 3:11 PM EST
- **Additional usage credits left:** $0 (once included usage runs out, Grok Bot stops working until credits are added in Settings > Usage)

### Shares by Bot and Routine (All Grok Bot Usage This Week)
- **Executive assistant:** 29% (28% not from a routine, 1% Smart Gmail Inbox Triage [event-triggered], <1% Weekday Morning Brief [~5 runs/week], <1% Ops Systems Slack Alert Router [event-triggered], <1% deleted routines)
- **Builder · Builder (#product-builds):** 19% (all not from a routine)
- **Marketing Bot 🏆:** 16% (all not from a routine)
- **Sales & Outreach 🏆:** 13% (all not from a routine)
- **Systems Manager:** 9% (8% not from a routine, 1% Command Center finance sync heartbeat [~224 runs/week], <1% Daily workspace backup to GitHub [~7 runs/week])
- **Accountant:** 5% (5% not from a routine, <1% built-in check-ins)
- **Facebook Agent:** 5% (4% not from a routine, 1% Happel Digital hourly weekday Messenger reply check [~60 runs/week])
- **Mergers & Aquisitions:** 4%
- **Customer Research Bot:** <1%
- **Other / deleted / group chats:** <1%

### Shares by Day (UTC)
- Thu, Dec 24: 17%
- Fri, Dec 25: 79% (heavy interactive setup and chat burst)
- Sat, Dec 26: 3%
- Sun, Dec 27: 1%

## 2. Benchmark Against SpaceXSI Guidelines

1. **Scope Work Tightly (Usage = Steps + Context):** Non-routine chat work drove the vast majority of this week's usage (79% on Friday alone across Executive assistant, Builder, Marketing Bot, and Sales & Outreach). Keeping heavy requests pointed at specific files/sources reduces unnecessary steps.
2. **Routine & Trigger Discipline:** Executive assistant's event-triggered Gmail and Slack routines are strong examples. The two clear schedule drags are Systems Manager's `Command Center finance sync heartbeat` (~224 runs/week, 24/7) and Facebook Agent's `Happel Digital hourly weekday Messenger reply check` (~60 runs/week). Both look small this week only because Friday's interactive burst dominated; on quiet weeks they become the baseline drain.
   - **Critical Facebook Agent finding:** The last saved Messenger check (Dec 25, 6:54 PM EST) logged the signed-in account as `"Dan Buccan"` rather than Wade, saw only ~2-year-old chats, and hit a PIN prompt on Message Requests. The 60-run/week routine may currently be monitoring the wrong inbox.
3. **Design Routines for Trust:** Good rails exist (Command Center, `pipeline.py` with locked writes, finance contract with Stripe webhook dedup rules). However, the fleet has only 1 shared custom skill (`analyze-video-with-gpt-6-3-astra`), while repeatable playbooks live in 32 KB to 53 KB workspace docs rather than concise shared Skills with explicit stale-data and validation rules.
4. **Keep Profiles & Shared Context Lean:** Bot profiles are lean overall (0 to 1,764 characters; no bloated duplicated rules taxing every turn). The gaps are under-specification rather than bloat:
   - `Mergers & Aquisitions` has an empty profile description (0 chars; 4% weekly usage).
   - `Accountant` has a one-sentence vague description (142 chars) and split finance-sync ownership with Systems Manager.
   - Only `Customer Research Bot`, `Facebook Agent`, and `Optimizer Bot` define explicit anti-jobs.
   - `Happel Digital` and `ARTEX TEAM` each have 6 bots (4 overlap), and the kickoff formatting rule @-mentions every participating bot, waking all of them at once.

## 3. Top 3 Highest-Impact Changes (Ranked, Read-Only Proposals)

1. **Move finance sync and Messenger checks off high-frequency schedules**
   - **What changes:** Replace Systems Manager's ~224/week finance heartbeat with Stripe webhook delivery plus a zero-usage local file watcher (with an infrequent safety check). Cut Facebook Agent's ~60/week Messenger check to a few fixed weekday windows after verifying the browser is signed into Wade's account and can open Message Requests.
   - **Why:** Eliminates the two heaviest recurring polling routines before they dominate quiet weeks, and fixes a likely broken/wrong-account Messenger check.
   - **Tradeoff:** The finance contract displays a stale warning after 60 minutes, so the webhook/watcher path must stay verified before slowing the heartbeat. Fewer Messenger checks mean replies between windows wait longer.

2. **Convert the top three repeated playbooks into short shared Skills**
   - **What changes:** Save concise shared Skills for finance sync, Messenger reply check/handoff, and lead pipeline updates, each with explicit inputs, validation, output format, stale-data policy, and approval boundaries.
   - **Why:** Stops bots from reinterpreting massive 32 KB to 53 KB workspace docs on repeated runs and enforces SpaceXSI's Manual -> Skill -> Routine workflow.
   - **Tradeoff:** Small upfront effort to draft and test each skill, and each skill must stay concise so it does not add context weight when loaded.

3. **Fill profile gaps, add anti-jobs, and stop waking entire group rooms**
   - **What changes:** Populate Mergers & Aquisitions' profile from the charter, tighten Accountant's profile and clarify single finance-sync ownership, add a short "does not touch" list to every bot, and update kickoff formatting so only the bots needed for that step are @-mentioned.
   - **Why:** Closes role drift and prevents multiplying usage across all 6 room members on every roundtable kickoff.
   - **Tradeoff:** Unmentioned bots will not see kickoffs automatically and will need a targeted handoff when their step arrives.
