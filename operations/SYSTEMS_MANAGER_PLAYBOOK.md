# Systems Manager Playbook — Lean DevOps, RevOps & Internal-Systems Engineering

**Owner:** Systems Manager (`#ops-systems`)
**Team blueprint:** `/workspace/operations/WORKFLOW.md`
**Authored:** Thursday, Dec 24, 2026 (ET)
**Status:** v1 — research-backed baseline. Revisit after the first hardening pass (Section 8).

**Mandate:** own shared machine tooling, automation scripts, data reliability, monitoring, and operational infrastructure across Wade's multi-venture team so repeat scrambles become permanent systems.

**Citation rule for this document:** every external claim below points to a source listed in Section 10 that was fetched and read on Dec 24, 2026. Anything marked **[Team standard]** is our own operating rule, chosen by us; it is not an external benchmark. No external benchmark numbers are used beyond those quoted from the listed sources.

---

## 1. Core Operating Principles & Benchmarks

| # | Principle | Grounding | What it means for us |
|---|---|---|---|
| P1 | **Toil is the enemy; engineer it away.** Toil is work that is manual, repetitive, automatable, tactical, has no enduring value, and scales linearly with growth. | Google SRE, *Eliminating Toil* [S1] | Keep a toil log. Google's SRE org targets keeping operational work below 50% of SRE time [S1]; we adopt the direction, not a measured quota. |
| P2 | **Third time, systematize.** The "Rule of Three" ("three strikes and you refactor") says similar code used three times should be extracted. | Rule of three [S14] | **[Team standard]** A manual task done for the third time (or a scramble that recurs) becomes a script, checklist, or routine, logged in the backlog. First occurrence: do it. Second: note it. Third: build it. |
| P3 | **Reliable enough, not maximally reliable.** Reliability past a point costs more than it returns; error budgets make the trade-off explicit. | Google SRE, *Embracing Risk* [S2] | Match reliability effort to each system's value: revenue-bearing pipelines and backups get checks and alerts; scratch research does not. |
| P4 | **Everything that defines the environment is code in version control.** Manual on-the-fly changes create "snowflake" configurations that cause hard-to-debug faults. | Martin Fowler, *Infrastructure as Code* [S13] | Setup scripts, dependency pins, and job definitions live in files under version control, never only in shell history or memory. |
| P5 | **Config and secrets come from the environment, not code.** | Twelve-Factor App, *Config* [S12]; OWASP Secrets Management [S10] | Scripts read credentials from environment variables / the secret store; never hardcode, never commit, never print. |
| P6 | **A backup is only real if it restores.** "Replication and redundancy are not recoverability." Deliver a recovery system, not a backup system. | Google SRE, *Data Integrity* [S17]; CISA 3-2-1 [S18] | Every backup has a recorded restore drill. Follow 3-2-1: 3 copies, 2 media types, 1 offsite [S18]. |
| P7 | **Detect silence, not just errors.** Heartbeat / dead-man's-switch monitoring catches jobs that never ran, hung, or died with the machine. | Healthchecks.io cron monitoring docs [S4] | Every scheduled or recurring job emits a success heartbeat; a missing heartbeat is an alert. |
| P8 | **Alert on symptoms, keep alerts actionable.** Paging alerts should align with symptoms and be actionable; low-priority noisy alerts cause fatigue. | Google SRE, *Being On-Call* [S11]; *Monitoring Distributed Systems* [S16] | Tier alerts (Section 5). No alert without an owner and a runbook step. |
| P9 | **Retries must be safe.** Idempotent operations let callers retry without duplicate side effects; backoff with jitter prevents synchronized retry storms. | AWS Builders' Library [S6], [S7]; AWS Builder Center idempotent pipelines [S22] | All jobs and pipelines are idempotent; remote calls use timeouts, bounded retries, exponential backoff + jitter. |
| P10 | **One source of truth, one definition per metric.** RevOps aligns teams around shared data and standardized definitions; "pipeline," "qualified lead," and "churn" should mean the same thing everywhere. | HubSpot, RevOps guide [S20] | One canonical dataset per venture for leads, pipeline, and financials, with a written data dictionary. |
| P11 | **Validate data with executable assertions.** Data tests are queries that return failing rows; contracts are version-controlled agreements between producers and consumers. | dbt data tests [S8]; Open Data Contract Standard [S19] | Every canonical dataset has a schema contract and automated checks (Section 4). |
| P12 | **Money math is exact.** Binary floating point cannot represent values like 1.1 exactly; decimal is preferred for accounting with strict equality invariants. | Python `decimal` docs [S21] | Financial and valuation arithmetic uses `Decimal` (or integer cents), never binary floats. Reconcile totals to source. |
| P13 | **Learn from failure without blame; turn it into action items.** Postmortems document impact, root causes, and preventive actions; blameless means fixing systems, not people. | Google SRE, *Postmortem Culture* [S5] | Every significant incident, data loss, or monitoring failure gets a short written postmortem with owned action items. |
| P14 | **Build each venture to be transferable.** Buyers verify revenue claims, ownership, and transferability of accounts; transfers include domain, hosting, third-party accounts, and files. | Flippa due diligence checklist [S23]; Flippa transfer guide [S24]; software acquisition tech DD checklist [S25] | Keep ventures isolated from day one (Section 6) so a sale is a hand-off, not an untangling project. |
| P15 | **Measure delivery health with DORA's five metrics, per application.** Throughput: change lead time, deployment frequency, failed-deployment recovery time. Instability: change fail rate, deployment rework rate. Speed and stability are not trade-offs. DORA warns against blending metrics across different contexts. | DORA metrics guide [S3] | Track per venture/product, never pooled across ventures. Start recording only when there is real deployment activity. |

---

## 2. Shared Box & Tooling Standards

### 2.1 Observed box state (inspected Dec 24, 2026, ~4:40 PM ET)

| Item | Observed |
|---|---|
| Disk | `/workspace` on 125G volume, ~1% used |
| Memory / CPU | 15 GiB RAM, 8 CPUs |
| Present | Python 3.13.5 (stdlib `sqlite3` module 3.46.1), Node v24.24.0, npm, pnpm, bun, uv, git 2.47.3, jq, curl, flock, pdftotext, gh CLI |
| Missing | `sqlite3` CLI, `cron`/`crontab`, `restic`, `rclone`, `aws` CLI; no systemd (not PID 1) |
| Git | `gh` not logged in to any GitHub host; no global git config; `/workspace` is not a git repository |
| Python libs | `pydantic` not installed; `pip3 list` returned no packages |
| Scheduling | No cron daemon available. Recurring work must use the agent platform's Routines, or be triggered by other events. |
| `/workspace` contents | `operations/WORKFLOW.md`; `calendar-cleanup/backup-before-cleanup.json` (calendar snapshot, keys: primary, smu, springMasters, takenAt); `halvard-handoff.txt`; `blue-harbor-investment-memo.md` (labelled fictional practice case); `brand-research/`; `builder-research/` (Kent County parcels geodatabase zip + extract); `systems-research/sources/` (research copies saved while writing this playbook) |
| Other playbooks | None present in `/workspace/operations/` at inspection time. |

### 2.2 Durable vs ephemeral paths

Per the box's persistence rules, a box replacement loses `dist`, `build`, `out`, `coverage`, `target`, dot-caches (e.g. `.cache`, `.next`), `/workspace/browser-cdp`, and `/workspace/screenshots`.

- **[Team standard]** Durable systems (scripts, contracts, runbooks, canonical data, logs that matter) never live in those paths.
- **[Team standard]** Even durable box paths should not be the only copy of anything a venture depends on. Keep an offsite copy (e.g. Google Drive) per 3-2-1 [S18]. The handoff notes say the ventures' real project work lives on Wade's Mac, so the box is shared tooling, not the system of record for product code.

### 2.3 Proposed directory layout **[Team standard — proposal, not yet created]**

```
/workspace/operations/
  WORKFLOW.md                  # team charter (existing)
  SYSTEMS_MANAGER_PLAYBOOK.md  # this file
  systems/
    README.md                  # inventory: every script/job, owner, venture, schedule, heartbeat
    bin/                       # shared, versioned scripts (one purpose each)
    lib/                       # shared helpers: logging, locking, retry, validation
    ventures/
      estatescout/             # venture-scoped jobs, contracts, data (isolated)
      deadstock/
      happel-digital/
      cobalt/
      shared/                  # genuinely shared tooling only; never venture data
    contracts/                 # schema / data contracts (YAML or JSON Schema)
    runbooks/                  # one runbook per recurring job or failure mode
    incidents/                 # incident logs and postmortems
    backups/                   # backup manifests + restore-drill records (not the only copy)
    logs/                      # structured run logs (JSON lines)
```

Rules:
- Venture folders never read or write another venture's data. Cross-venture reporting reads exported, clearly labelled snapshots.
- Every file in `bin/` is listed in `README.md` with owner and purpose. Unlisted scripts are treated as unmanaged.

### 2.4 Version control **[Team standard]**

- Put `/workspace/operations/systems/` under git as soon as it exists, with local commits as the audit trail (Fowler: version all the things, for audit and reproducibility [S13]).
- Remote hosting (GitHub) requires a login that does not exist today; a remote is a decision for Wade.

### 2.5 Shared script / CLI standards **[Team standard, grounded in cited sources]**

Every shared script must:

1. **Declare usage** and support `--help`.
2. **Support `--dry-run`** for anything that writes, deletes, sends, or overwrites; dry-run prints intended changes.
3. **Use meaningful exit codes:** 0 success; non-zero on any failure, including partial failure. Heartbeat pings are sent only on success (the Healthchecks example uses `job && curl ...` so the ping only fires on exit code 0 [S4]).
4. **Log structurally** to stderr or a JSON-lines log: timestamp with zone, job name, venture, run id, counts in/out/rejected, duration, exit status. Never log secret values.
5. **Be idempotent:** rerunning with the same inputs yields the same final state (upsert by stable key, write-to-temp-then-rename, or replace a defined partition) [S7], [S22].
6. **Lock against overlap:** use `flock` (present on the box) so two runs cannot write the same output concurrently.
7. **Set timeouts** on every remote or cross-process call [S6].
8. **Retry only transient failures**, with bounded attempts, exponential backoff and jitter [S6]. Never retry validation errors.
9. **Validate inputs before writing outputs;** on contract failure, stop and keep the previous good output (Section 4).
10. **Read config and secrets from the environment** [S12], [S10].
11. **Pin dependencies** (lockfiles: `uv.lock`, `package-lock.json`/`pnpm-lock.yaml`) so environments are reproducible [S13].
12. **Emit a heartbeat on success** if the job is scheduled or recurring (Section 5).
13. **Scope to one venture** and take the venture as an explicit argument; refuse to run if the target path does not match the venture.

### 2.6 Reproducible environment **[Team standard]**

- Keep a single bootstrap script (e.g. `systems/bin/bootstrap.sh`) that installs required tools idempotently and verifies versions, so a fresh box can be rebuilt from files [S13].
- Record installed tool versions in `systems/README.md`.

---

## 3. Data Reliability & RevOps Pipeline Standards

### 3.1 Single source of truth **[Team standard, grounded in [S20]]**

- For each venture, exactly one canonical store per domain: leads/CRM, pipeline, revenue/financials, product data.
- Each canonical dataset has a named owner bot, a written data dictionary (field, type, definition, allowed values, source), and a changelog.
- Metric definitions are written once and reused by Sales, EA briefs, and the M&A desk [S20].
- Derived reports are regenerated from the canonical store; they are never edited by hand.

### 3.2 Schema contracts **[Team standard, grounded in [S19], [S8]]**

- Each canonical dataset and each ingested source has a contract file: columns, types, nullability, uniqueness, allowed values, freshness expectation, owner. ODCS describes contracts as machine-readable, version-controlled agreements capturing structure, behaviour and service levels [S19].
- Contracts live in version control and change through review; a breaking change requires a version bump and a check of downstream consumers.

### 3.3 Data-quality checks (run on every load) **[Team standard, grounded in dbt's built-in tests [S8]]**

| Check | What it catches | Implementation sketch |
|---|---|---|
| **Schema / drift** | Added, removed, renamed columns; type changes | Compare incoming header/types to contract; fail on mismatch |
| **Completeness** | Missing required values | not-null checks on required fields |
| **Uniqueness** | Duplicate keys from reruns or duplicate source events | unique check on stable business key |
| **Referential integrity** | Orphan records (e.g. deal without lead) | relationships check against parent table |
| **Validity** | Bad statuses, out-of-range numbers | accepted-values and range checks |
| **Freshness** | Stale source or stalled pipeline | compare latest record/file timestamp to expected cadence |
| **Reconciliation** | Silent row loss or inflation | row counts and control totals vs source; flag deltas |
| **Volume sanity** | Big-bang or creeping loss | compare counts to previous run; flag large drops |

dbt's model: a test is a query returning failing rows; zero failing rows means pass [S8]. We use the same idea in plain SQL/Python.

Google SRE notes that common user-visible data loss involved deletion or loss of referential integrity from software bugs, and the hardest cases were low-grade corruption discovered weeks to months later [S17]. Volume-sanity and reconciliation checks exist to catch creeping loss early.

### 3.4 Idempotent pipelines **[Team standard, grounded in [S22], [S7]]**

- Use stable business keys and upserts, not blind appends.
- Write to a temporary location and publish atomically (rename) when complete.
- Advance checkpoints/watermarks only after the write is confirmed; prefer replayable windows plus deduplication [S22].
- Keep raw inputs immutable (landed as received, timestamped); transformations are rebuildable from raw.

### 3.5 Deterministic financial & pipeline arithmetic **[Team standard, grounded in [S21]]**

- Use Python `decimal.Decimal` constructed from strings, or integer cents. Never use binary floats for money.
- State rounding rules explicitly and apply them once, at presentation.
- Every reported figure carries: source, as-of date, and status (verified / seller-provided / assumption / NOT PROVIDED). The M&A practice memo already uses this pattern.
- Recompute totals independently and reconcile; a figure that cannot be traced to a source is not reported.
- Keep an audit trail: input snapshot hash, script version (git commit), run timestamp, output.

---

## 4. Backup, Restore & Recovery

- **3-2-1** [S18]: 3 copies of important data (1 primary + 2 backups), on 2 different media types, with 1 copy offsite.
- **Backups vs archives** [S17]: a backup must be loadable back into the application; an archive may not be. Test that ours are backups.
- **Recovery over backup** [S17]: define what must be recoverable, practise restores, and record results. Buyers ask when a restore was last tested and how long it took [S25].
- **Defense in depth** [S17]: soft deletion (recoverable deletes), then backups, then regular validation.
- **[Team standard]** Before any destructive or bulk-change operation, take a timestamped snapshot (the existing `calendar-cleanup/backup-before-cleanup.json` follows this pattern) and verify it is readable.
- **[Team standard]** Restore drill cadence: run a restore drill for each critical dataset on a regular schedule chosen by the team, and log date, dataset, duration, and result. An untested backup is recorded as "unverified."

---

## 5. Monitoring, Alerting & Incident Response

### 5.1 Dead-man's switches for jobs

- Heartbeat monitoring is a dead man's switch: the job pings on completion; a missing ping raises an alert. It detects machine down, scheduler not running, non-zero exit, and abnormally long runs [S4].
- Send the ping only on success (`job && curl ...`) [S4]. Optionally send start and failure signals and attach output [S4].
- Set grace time above the job's expected duration [S4].
- Use more than one notification channel for important jobs [S4].
- **Constraint today:** no heartbeat service is configured and no cron exists on the box. Until one is chosen (Wade's decision if it involves an account or spend), **[Team standard]** each job writes a local run-status record (last success time, exit code, counts) and a periodic check flags stale records.

### 5.2 What to monitor

- Four golden signals for services: latency, traffic, errors, saturation [S16].
- For our pipelines, the equivalents **[Team standard]**: run duration, runs/records processed, failed runs and rejected records, disk/quota saturation.
- Page on symptoms (job failed, data stale, output missing), use causes for debugging [S16].

### 5.3 Severity tiers **[Team standard — internal definitions, not an external standard]**

| Tier | Definition | Response |
|---|---|---|
| **SEV-1** | Data loss/corruption in a canonical dataset; secret exposure; anything that sends externally without approval; revenue-bearing system down | Stop affected jobs, preserve evidence, notify EA/Wade promptly, postmortem required |
| **SEV-2** | Scheduled job missed or failed; contract violation blocking a pipeline; backup failed | Fix same day, log incident, postmortem if repeated |
| **SEV-3** | Degraded but usable: warnings, drift detected early, stale non-critical data | Ticket for next working session |
| **SEV-4** | Cosmetic / informational | Backlog |

Alerting design: separate urgent pages from next-day tickets. The SRE workbook recommends paging on fast error-budget burn and ticketing slower burns [S15]; we apply the same split by tier.

### 5.4 Incident handling

- Assign a clear commander for multi-party incidents, keep one living incident document, and hand off command explicitly [S26].
- Have clear escalation paths and defined procedures [S11].
- Test recovery and rollback procedures before relying on them; Google found untested rollback procedures lengthened an outage [S27].

### 5.5 Runbooks **[Team standard]**

One runbook per recurring job or known failure, containing: purpose, owner, venture, trigger/schedule, inputs and outputs, how to run (incl. dry-run), how to verify success, common failures and fixes, rollback, heartbeat/status location.

### 5.6 Blameless postmortems [S5]

- Write one after: user-visible breakage beyond a threshold, **data loss of any kind**, manual intervention such as rollback, long resolution, or **a monitoring failure** (incident found manually) [S5].
- Define the triggers before incidents happen [S5].
- Template: summary; impact; timeline (ET); detection (how found, and whether monitoring caught it); root causes; what went well/poorly; action items with owner and due date; systemic fix that prevents recurrence.
- Review: was root cause deep enough, is the action plan appropriate [S5]?

---

## 6. Multi-Venture Isolation & Exit-Readiness Checklist

Ventures (from `halvard-handoff.txt`): EstateScout, Deadstock, Happel Digital (cash engine), Cobalt, under Halvard Holdings.

Why it matters: a studio shares resources across ventures [S28], which is efficient but creates entanglement. Buyers verify ownership and whether revenue and accounts can transfer to a new owner [S23]; transfer includes domain, hosting, third-party accounts and files [S24]; tech diligence flags production in personally owned accounts, hand-built infrastructure, committed secrets, builds only one person can run, untested backups, and key-person risk [S25].

**Per-venture checklist [Team standard, mapped to the cited buyer expectations]:**

- [ ] **Identity:** separate domain(s), email identities, and brand assets; inventory recorded.
- [ ] **Code:** own repository, dependency manifest/lockfile, README with build/run/deploy steps a new owner can follow [S25].
- [ ] **Accounts & hosting:** cloud, hosting, analytics, payment, and API accounts owned by the venture/company, not an individual or another venture; ownership list kept [S25], [S23].
- [ ] **Data stores:** separate database/files per venture; no shared tables across ventures; exports possible in open formats.
- [ ] **Credentials:** separate credentials per venture, stored in the environment/secret store, never committed; rotation possible on transfer [S10], [S25].
- [ ] **Billing:** costs attributable per venture (hosting is part of gross margin) [S25].
- [ ] **Financials:** separate books/records per venture; deterministic, source-traceable figures [S21], [S23].
- [ ] **SOPs & runbooks:** operating procedures, incident history, backup and restore-drill records available [S25].
- [ ] **Shared tooling boundary:** shared scripts are generic and parameterized by venture; venture data and secrets are never baked into shared code.
- [ ] **Transfer dry run:** list everything a buyer would need (domain, hosting, third-party services, files) [S24] and confirm each item is venture-scoped.
- [ ] **Third-party terms:** note vendors whose terms affect transfer or change of control [S25], [S23].

---

## 7. Top Failure Modes & Anti-Patterns

| Failure mode | Why it happens | Countermeasure |
|---|---|---|
| **Silent job failure** | Job never ran, hung, or scheduler died; nobody is watching | Heartbeat / dead-man's switch; success-only ping; staleness check [S4] |
| **Schema drift** | Upstream source changes columns/types without notice | Contract + schema check on ingest; fail closed, keep last good output [S19], [S8] |
| **Duplicate records on rerun** | Non-idempotent appends; retries after partial failure | Stable keys + upserts; atomic publish [S22] |
| **Snowflake scripts / environments** | Manual edits, unversioned one-off scripts, hand-run steps | Everything in files under version control; bootstrap script [S13] |
| **Alert fatigue** | Noisy, non-actionable, low-priority alerts | Symptom-based, actionable alerts; tiered pages vs tickets [S11], [S15] |
| **Untested backups** | Backups treated as done once written; replication mistaken for backup | Restore drills; "replication is not recoverability" [S17] |
| **Creeping data loss** | Low-grade corruption found weeks later | Volume sanity, reconciliation, regular validation [S17] |
| **Secret sprawl / leakage** | Hardcoded or shared secrets across services | Centralize, least privilege, rotate, keep out of code and logs [S10] |
| **Bus factor of one / tribal knowledge** | Knowledge only in one person's (or bot's) head | Runbooks, README inventory, reproducible setup; DD flags single-person systems [S25] |
| **Retry storms** | Synchronized retries against an overloaded dependency | Timeouts, bounded retries, exponential backoff + jitter [S6] |
| **Float rounding in financials** | Binary floating point | Decimal / integer cents; reconciliation [S21] |
| **Mixed-venture data, accounts, billing** | Shared studio resources without boundaries | Per-venture isolation checklist (Section 6) [S23], [S25] |
| **Repeat scramble with no system** | Fixing symptoms | Toil log + third-time rule; force-function root cause [S1], [S14] |
| **Blame culture** | Incidents hidden | Blameless postmortems with action items [S5] |

---

## 8. Immediate Audit & Hardening Backlog (based on the Dec 24, 2026 inspection)

Priority order is our judgment **[Team standard]**. Nothing below has been executed; this task only created this playbook (plus research copies under `/workspace/systems-research/`).

| # | Finding | Risk | Proposed action |
|---|---|---|---|
| B1 | `/workspace` is not under version control; no git identity configured; `gh` not logged in | No audit trail or rollback for shared docs/scripts; snowflake risk [S13] | Initialize git for `operations/` (local). Remote hosting needs Wade's decision/login. |
| B2 | No scheduler: `cron`/`crontab` absent, no systemd | Scheduled automation cannot rely on cron | Use platform Routines for recurring checks; document which jobs exist and how they are triggered. |
| B3 | No monitoring or heartbeat mechanism; no job inventory | Silent failures undetectable [S4] | Create `systems/README.md` inventory + per-job run-status records; decide later whether to adopt an external heartbeat service (account/spend → Wade). |
| B4 | No backup tooling (`restic`, `rclone` absent) and no offsite copy process evident on the box | Loss of box data on replacement; 3-2-1 not met [S18] | Define critical datasets; set up timestamped snapshots plus an offsite copy (e.g. Google Drive, if authorized); record restore drills. |
| B5 | `calendar-cleanup/backup-before-cleanup.json` is a single pre-change snapshot | Good practice, but one copy on the box | Keep; add offsite copy; confirm it is readable/restorable. |
| B6 | Venture work reportedly lives on Wade's Mac in separate folders; the box holds shared research and handoffs | Box and Mac can diverge; unclear system of record | Document system of record per venture and per dataset. |
| B7 | Loose top-level files (`halvard-handoff.txt`, `blue-harbor-investment-memo.md`) and per-bot research folders with no shared convention | Inconsistent locations; mixed purposes | Propose (not impose) a layout; agree with EA before moving anything owned by others. |
| B8 | `builder-research/` holds a ~40 MB Kent County parcels zip plus a 214 MB extracted copy | Duplicate storage; dataset provenance/version unknown | Record source, date, and checksum; keep raw immutable; dedupe only with owner agreement. |
| B9 | No data contracts, data dictionary, or canonical pipeline/lead store on the box (42 Happel Digital leads and pipeline referenced in docs) | Inconsistent metric definitions; weak audit trail for M&A [S20] | Create contracts and dictionary for leads/pipeline once the source data location is confirmed. |
| B10 | No shared script library, logging, or runbook conventions exist yet | Each bot improvises | Create `systems/` layout and a script template implementing Section 2.5. |
| B11 | `sqlite3` CLI and `pydantic` absent | Minor; stdlib `sqlite3` works | Install only if needed, via bootstrap script with pinned versions. |
| B12 | Secrets: `ICLOUD_APP_PASSWORD` is provided as an environment variable (value not inspected) | Acceptable pattern if never written to files/logs [S10], [S12] | Add a periodic scan for secrets accidentally written into `/workspace` files. |
| B13 | No incident log or postmortem folder | Repeat incidents not converted into systems [S5] | Create `systems/incidents/` and adopt the Section 5.6 template. |
| B14 | No per-venture isolation inventory (domains, accounts, repos, billing) | Exit/transfer friction [S23], [S24], [S25] | Build the Section 6 inventory per venture with EA and M&A. |

---

## 9. Operating Cadence for Systems Manager **[Team standard]**

- **Daily:** check job run-status records / heartbeats; triage failures by severity.
- **Weekly:** review toil log; apply the third-time rule; review backup status; update inventory.
- **Monthly:** restore drill for critical datasets; secrets scan; per-venture isolation review feeding the M&A monthly exit-readiness audit.
- **After any SEV-1/SEV-2 or monitoring failure:** postmortem with owned action items.

---

## 10. Sources (all fetched and read on Dec 24, 2026)

- [S1] Google SRE Book — Eliminating Toil: https://sre.google/sre-book/eliminating-toil/
- [S2] Google SRE Book — Embracing Risk (error budgets): https://sre.google/sre-book/embracing-risk/
- [S3] DORA — Software delivery performance metrics: https://dora.dev/guides/dora-metrics-four-keys/
- [S4] Healthchecks.io — How to Monitor Cron Jobs: https://healthchecks.io/docs/monitoring_cron_jobs/
- [S5] Google SRE Book — Postmortem Culture: Learning from Failure: https://sre.google/sre-book/postmortem-culture/
- [S6] AWS Builders' Library — Timeouts, retries, and backoff with jitter: https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/
- [S7] AWS Builders' Library — Making retries safe with idempotent APIs: https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-apis/
- [S8] dbt Developer Hub — Add data tests to your DAG: https://docs.getdbt.com/docs/build/data-tests
- [S10] OWASP Cheat Sheet Series — Secrets Management: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- [S11] Google SRE Book — Being On-Call: https://sre.google/sre-book/being-on-call/
- [S12] The Twelve-Factor App — Config: https://www.12factor.net/config
- [S13] Martin Fowler — Infrastructure as Code: https://martinfowler.com/bliki/InfrastructureAsCode.html
- [S14] Wikipedia — Rule of three (computer programming): https://en.wikipedia.org/wiki/Rule_of_three_(computer_programming)
- [S15] Google SRE Workbook — Alerting on SLOs: https://sre.google/workbook/alerting-on-slos/
- [S16] Google SRE Book — Monitoring Distributed Systems: https://sre.google/sre-book/monitoring-distributed-systems/
- [S17] Google SRE Book — Data Integrity: What You Read Is What You Wrote: https://sre.google/sre-book/data-integrity/
- [S18] CISA — Data Backup Options (3-2-1 rule): https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf
- [S19] Bitol — Open Data Contract Standard (ODCS): https://bitol.io/odcs/
- [S20] HubSpot — Why your B2B company should explore a revenue operations strategy: https://blog.hubspot.com/sales/revenue-operations
- [S21] Python documentation — decimal: https://docs.python.org/3/library/decimal.html
- [S22] AWS Builder Center — Idempotency in Data Engineering: How to Make Data Pipelines Safe to Rerun: https://builder.aws.com/content/3KRPncjQ8wxZEvkwfQDZsbWrsNb/idempotency-in-data-engineering-how-to-make-data-pipe
- [S23] Flippa — Due diligence checklist: https://flippa.com/blog/due-diligence-checklist/
- [S24] Flippa Help Center — How to transfer a website: https://support.flippa.com/hc/en-us/articles/360000986936-How-to-transfer-a-website
- [S25] Arrive First — Software Acquisition Technology Due Diligence Checklist: https://arrivefirst.com/insights/software-acquisition-technology-due-diligence-checklist
- [S26] Google SRE Book — Managing Incidents: https://sre.google/sre-book/managing-incidents/
- [S27] Google SRE Book — Emergency Response: https://sre.google/sre-book/emergency-response/
- [S28] Ross Dawson — How venture studios build many companies at once: https://rossdawson.com/venture-studios/guide/

Internal: `/workspace/operations/WORKFLOW.md`; `/workspace/halvard-handoff.txt`.

**Research gaps, stated plainly:** I did not find or verify a primary source specifically on multi-venture *technical* separation for studio operators; Section 6 is therefore built from buyer-side due-diligence and transfer guidance [S23]–[S25] plus the studio model's shared-resources description [S28]. No severity-tier standard was adopted from an external source; Section 5.3 tiers are ours.
