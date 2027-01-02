# ARTEX Data Fleet Recurring Issues & Blocked Approvals Log

Maintained automatically by Optimizer Bot's weekday EOD routine (zero extra bot wakes).
Any issue or approval blocker that occurs 2+ times within a rolling 7-day window triggers ONE concrete proposed rule drafted for Wade's approval before anything is applied.

## Incident Log
| Date (EST) | Bot | Issue Signature | Category (Failed Task / Error / Blocked Approval) | Brief Root Cause | Proposed Rule Status |
|---|---|---|---|---|---|
| 2026-12-26 | Systems Manager | Published demo stays Private behind Grok Build sign-in (Forest Nails) | Failed Task | Auto-Publish can ship an update without a Publish card and leave the app Private; only the owner can set Who can access to Public. Later resolved: logged-out GET of forest-nails returned 200 on 2027-01-01. | Pattern proposed 2027-01-01, awaiting Wade |
| 2026-12-31 | Executive assistant | Published demo stays Private behind Grok Build sign-in (Loop Plumbing) | Failed Task | loop-plumbing was published but remained Private, so logged-out visitors were sent to sign-in. Only the owner can switch it to Public. Still Private on 2027-01-01 (logged-out GET returned 401). | Pattern proposed 2027-01-01, awaiting Wade |
| 2026-12-31 | Builder | New Dallas demos built but not Public, logged-out checks blocked | Blocked Approval | Built demos waited on Wade to publish and choose Public. Same owner-only visibility gate as Loop Plumbing. Still not public on 2027-01-01 for dallas-auto-body-repair (logged-out GET returned 401). | Pattern proposed 2027-01-01, awaiting Wade |
| 2026-12-31 | Executive assistant | Stripe key permission check blocked by missing Mac Screen Recording access | Blocked Approval | Read-only Stripe key permission check could not finish because the Mac had not granted Grok Bot Screen Recording. Single occurrence in the window. | Logged only, below 2 in 7 days |
