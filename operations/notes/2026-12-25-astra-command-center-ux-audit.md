# ARTEX Data Command Center | UX & Usability Audit

**Overall assessment:** The dashboard has a strong visual foundation, but it currently prioritizes presentation over operational efficiency. The biggest opportunity is to make it faster to understand financial health, trust the data, and execute outreach.

For a single founder opening this dashboard multiple times a day, the interface should answer three questions within five seconds:

1. **Where do I stand financially?**
2. **What needs my attention?**
3. **What should I do next?**

Keep the Midnight Cobalt palette, light mode, authentication, automatic refresh, financial metrics, SVG graphs, CRM functionality, and Ventures overview. This is a refinement of the existing product, not a redesign.

---

## 1. Top 5 Usability Friction Points

Ranked by impact on daily founder operations.

| Rank | Friction | Visible evidence | Recommended fix | Impact |
|---|---|---|---|---|
| **1** | Contradictory data freshness | Green `Live Last synced: 22:19:24` in the header, while `SYNC STALE` appears beside Stripe metrics. | Distinguish dashboard refresh status from Stripe data freshness. Show the actual age of each source when available. | **Critical** |
| **2** | CRM is too vertically expensive | The Broadway Bar & Grill record occupies most of the CRM viewport. Only one lead is substantially visible out of 12. | Introduce compact, expandable lead rows. Surface next action, contact status, deal value and primary action by default. | **Critical** |
| **3** | Marketing headline consumes operational space | `SEE WHAT MATTERS. OPERATE AT SCALE.` dominates both Portfolio views without communicating business information. | Replace it with a compact page title and actionable financial summary. | **High** |
| **4** | Financial metrics lack prioritization | Seven equally weighted cards show `$0.00`, with an empty eighth grid position and no distinction between pre-launch, unavailable or genuine zero values. | Establish primary and secondary KPI groups. Add explicit financial data states. | **High** |
| **5** | Charts consume too much space for too little information | Cash Flow and MRR has a large empty plot area. The Funds Graphs view shows isolated monthly bars, tiny legends and difficult-to-read annotations. | Adapt chart height and presentation to data density. Surface headline values and readable direct labels. | **High** |

### Most consequential issue: data trust

The dashboard can successfully refresh every 10 seconds while Stripe itself supplies outdated data. Those are different conditions, but the current interface makes them appear contradictory.

A founder should never have to determine whether `$0.00` means:

- No revenue yet.
- No available balance.
- An unsuccessful integration.
- An outdated financial snapshot.
- A simulated transaction environment.

Resolve that ambiguity before investing in additional visualization.

---

## 2. Plain-English Label & Copy Replacements

Use sentence case for section headings, controls and status indicators. Retain familiar financial abbreviations such as MRR where they improve scanning.

### Portfolio and financial metrics

| Before | After |
|---|---|
| SEE WHAT MATTERS. OPERATE AT SCALE. | Portfolio overview |
| STRIPE LIVE CASH AND FUNDS | Stripe balances |
| AVAILABLE | Available cash |
| PENDING | Pending funds |
| TOTAL STRIPE BALANCE | Total Stripe balance |
| SETTLED DEPOSITS | Settled deposits |
| ACTIVE CARE PLAN MRR | Care plan MRR |
| STRIPE FEES MTD | Stripe fees this month |
| OPEN DISPUTES | Amount in dispute |
| FUNDS GRAPHS | Financial trends |
| CASH FLOW AND MRR | Cash flow & MRR |
| PROFIT AND SDE MARGIN | Profit & owner earnings |
| BURN AND RUNWAY | Monthly burn & runway |
| CASH IN | Money in |
| CASH OUT | Money out |
| ENDING CASH | Closing balance |
| SDE MARGIN % | Owner earnings margin |
| RUNWAY MONTHS | Runway (months) |
| GCP trial expiry 2027-03-25 | Google Cloud trial ends Mar 25, 2027 |
| 2026-12 | Dec 2026 |

**Metric accuracy:** Use `Amount in dispute` if the existing field represents a monetary amount, as the screenshot suggests. If it represents a count, display `Open disputes` with an integer instead.

Keep SDE available in a tooltip or supporting definition:

> Seller's discretionary earnings (SDE): an estimate of earnings available to an owner-operator.

### Status and synchronization

| Before | After |
|---|---|
| Live Last synced: 22:19:24 | Dashboard updated at 10:19:24 PM |
| SYNC STALE | Stripe data is outdated |
| SYNC STALE, with known timestamp | Stripe last updated 2h ago |
| REFRESH | Refresh now |
| DRY_RUN | Test mode |
| DRY RUN ENABLED | Test mode: no messages will be sent |
| `$0.00` when confirmed pre-launch | `$0.00` with `No revenue yet` |
| `$0.00` when data is unavailable | `Unavailable` |
| `$0.00` during initial loading | Loading skeleton |

The dry-run replacements are recommended state treatments, not claims that those exact labels are visible in the supplied sheet.

### CRM and outreach

| Before | After |
|---|---|
| HAPPEL DIGITAL / CRM | CRM · Happel Digital |
| P1 | High priority |
| DRAFT_READY | Draft ready |
| BATCH B | Batch B |
| VERIFIED CONTACT | Contact details |
| Owner name not verified | Owner not verified |
| No verified email | Email not verified |
| LIVE DEMO / TRACKING | Demo & tracking |
| NEXT ACTION | Next step |
| Awaiting Wade send approval for FB DM (bespoke redesign + visual desktop/mobile QA passed) | Review and approve Facebook message |
| Owner: wade | Assigned to Wade |
| COPY & OPEN DM | Copy message & open chat |
| OPEN LIVE DEMO | View demo |
| COPY | Copy details |
| OUTREACH DRAFT | Review draft |
| TOUCH 1 → FB / IG DM | Step 1: Social message |
| TOUCH 2 → GMAIL | Step 2: Email |
| TOUCH 3 → TEXT / CALL PITCH | Step 3: Text or call |
| MARK TOUCH 1 SENT | Mark message as sent |
| EMAIL READY (2) | Review 2 ready emails |
| SYNC REPLIES | Check replies |
| CLEAR FILTERS | Reset filters |
| 12 of 12 leads | 12 leads |

Only use `Copy details` if that is what the current Copy button actually copies. Otherwise name the specific content, such as `Copy phone` or `Copy demo link`.

**Copy principle:** Keep database enums, automation notes, source identifiers and internal workflow metadata in expandable details, not in the default reading path.

---

## 3. Layout, Visual Hierarchy & Spacing Fixes

### A. Portfolio desktop | 1440 × 900

**Target:** Show the complete KPI summary, meaningful financial context and at least one readable chart within the first viewport.

#### Recommended layout

```text
┌───────────────────────────────────────────────────────────────────────────┐
│ ARTEX DATA     Portfolio    CRM    Ventures      Updated 10:19:24 PM  ↻   │
├───────────────────────────────────────────────────────────────────────────┤
│ Portfolio overview                                     Auto-refresh: 10s │
│                                                                           │
│ Stripe balances                                  ⚠ Stripe data outdated  │
│                                                                           │