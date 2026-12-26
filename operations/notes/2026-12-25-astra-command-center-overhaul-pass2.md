# Pass 2 Visual Polish Fix List

## P0 | High-impact visual fixes

### 01. Lock CRM action columns to a shared right edge

**Views:** 4. CRM Collapsed Desktop, 5. CRM Expanded Desktop

**Issue:** Southwest Auto Service and Auto Wash has no `View demo` action, causing `Copy Sign Link`, `Review draft`, and the expansion chevron to shift left. The wider `Start outreach` button also disrupts the rightmost column on The Dream Cut Barber Shop. This is the most conspicuous alignment defect in the desktop CRM.

**Fix:**

- Replace content-dependent action positioning with a fixed-track CSS grid.
- Reserve the demo column even when the action is unavailable.
- Give every primary action the same width.
- Lock expansion chevrons to an identical horizontal coordinate.
- Preserve the existing right-aligned monetary column.

```css
.lead-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 112px 372px;
  align-items: center;
  column-gap: 16px;
  padding: 16px 12px 16px 20px;
}

.lead-actions {
  display: grid;
  grid-template-columns: 96px 112px 108px 32px;
  gap: 8px;
  align-items: center;
  justify-content: end;
}

.lead-demo { grid-column: 1; }
.lead-sign-link { grid-column: 2; }
.lead-primary { grid-column: 3; }
.lead-expand { grid-column: 4; }

.lead-primary {
  width: 100%;
  white-space: nowrap;
}
```

**Acceptance:** Every primary button, sign-link action, monetary value, and chevron aligns vertically across all rows, regardless of available actions or button copy.

### 02. Fix overflowing mobile CRM primary button

**View:** 8. CRM Mobile

**Issue:** `Review 10 emails` visibly extends beyond both sides of its blue button background. The button looks broken rather than compact.

**Fix:**

- Remove constrained widths and inherited mobile button width overrides.
- Prevent flex shrinking.
- Increase horizontal padding and minimum height.
- Keep the primary action right-aligned.

```css
.crm-header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.crm-header-actions .primary {
  flex: 0 0 auto;
  width: max-content;
  min-width: 136px;
  min-height: 40px;
  padding-inline: 14px;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
}
```

### 03. Eliminate hard-clipped CRM descriptions

**Views:** 4. CRM Collapsed Desktop, 5. CRM Expanded Desktop, 8. CRM Mobile

**Issue:** Several descriptions terminate mid-word or mid-character without an ellipsis. JV Nails & Spa, Jenny's Nails & Spa, and the first mobile lead are particularly obvious. The mobile description ends at `FB D` despite unused space beneath the monetary column.

**Fix:**

- Apply truncation to the actual text element, not its parent.
- Set `min-width: 0` on all intermediate grid and flex children.
- Use a single line with an ellipsis on desktop.
- Give mobile descriptions their own full-width grid row.
- Allow two lines on mobile when necessary.

```css
.lead-identity,
.lead-description {
  min-width: 0;
}

.lead-description {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 640px) {
  .lead-description {
    grid-column: 1 / -1;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    white-space: normal;
    line-height: 18px;
    overflow: hidden;
  }
}
```

### 04. Rebuild the expanded CRM drawer information hierarchy

**View:** 5. CRM Expanded Desktop

**Issue:** The expanded drawer consumes nearly the entire remaining viewport before the outreach workflow begins. Ten metadata fields are distributed across two excessively wide columns, producing unnecessary vertical travel and large horizontal dead zones.

**Fix:**

- Replace the two-column desktop metadata layout with a three-column grid.
- Use compact label/value pairs.
- Group related fields together.
- Move long-form notes and source information into a separate compact section.
- Keep the first actionable outreach content visible within the initial viewport.

**Recommended layout:**

| Column 1 | Column 2 | Column 3 |
|---|---|---|
| Contact | Phone | Email |
| Location | Stage | Priority |
| Demo URL | Tracking | Assigned to |

Below the grid:

- **Next action:** Approve Facebook DM outreach.
- **Source:** Yellow Pages, Wanderlog, Facebook, Messenger.

```css
.lead-drawer {
  padding: 20px;
}

.lead-metadata {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px 24px;
  align-items: start;
}

.metadata-field {
  display: grid;
  align-content: start;
  gap: 4px;
  min-width: 0;
}

.metadata-label {
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
}

.metadata-value {
  font-size: 14px;
  line-height: 20px;
}
```

**Acceptance:** The metadata section occupies approximately 160px to 190px rather than the current roughly 340px.

### 05. Remove duplicate drawer actions and step headings

**View:** 5. CRM Expanded Desktop

**Issue:** The expanded lead presents `View demo` and `Review draft` in both its parent row and drawer. `Copy message & open chat` competes with `Copy message`. The outreach sequence is introduced twice, first as an inline step list and again as three column headings.

**Fix:**

- Retain `View demo`, `Copy sign link`, and `Review draft` in the parent row only.
- Remove their duplicates from the drawer.
- Remove the inline `Step 1 · Step 2 · Step 3` navigation if all three outreach columns remain visible simultaneously.
- Keep one set of step headings inside the actual workflow.
- Make the active step visually dominant.
- Move the copy-only alternative into a secondary icon button beside the relevant message.

**Final workflow headings:**

1. `Facebook / Instagram`
2. `Email`
3. `Text / Call`

**Primary action:** `Copy message & open chat`

**Secondary action:** Copy icon with `Copy message` tooltip.

```css
.outreach-workflow {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--border-default);
}

.outreach-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.outreach-step-title {
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  margin-bottom: 12px;
}
```

### 06. Fix the Ventures card vertical rhythm

**View:** 6. Ventures Desktop

**Issue:** Happel Digital's metrics and priorities begin approximately 21px lower than ParcelMark and Deadstock. The three cards share outer edges but not their internal baselines. The inactive cards also distribute three priority bullets across an excessively tall area, creating enormous gaps.

**Fix:**

- Build each venture card from the same structural rows.
- Reserve consistent summary space across all three cards.
- Top-align priority lists instead of stretching their children.
- Push only the footer to the bottom.
- Never use `space-between` or equal-height fractional rows inside a priority list.

```css
.venture-card {
  display: grid;
  grid-template-rows:
    auto
    auto
    auto
    1fr
    auto;
  gap: 20px;
  padding: 20px;
}

.venture-summary {
  min-height: 60px;
  font-size: 14px;
  line-height: 20px;
}

.venture-priorities {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 10px;
}

.venture-priorities li {
  flex: 0 0 auto;
}

.venture-footer {
  align-self: end;
}
```

**Acceptance:** All three cards share identical header, metric, priorities, and footer baselines. No priority bullet is separated from the next by more than 12px plus wrapped text height.

### 07. Replace repetitive Ventures data with meaningful hierarchy

**View:** 6. Ventures Desktop

**Issue:** Happel Digital repeats the same financial figures in its summary, metrics, and priority list. ParcelMark and Deadstock repeat their zero state through the badge, description, metrics, and three separate bullets. The result feels like raw database output rather than an executive dashboard.

**Fix:**

Use one concise operational summary per venture.

**Happel Digital**

> 32 leads in outreach, with 9 live demos and 13 drafts ready for approval.

**ParcelMark and Deadstock**

> No leads have been assigned to this venture yet.

Reorder the metric grid to prioritize actionable financial information:

| Pipeline | Est. MRR |
|---|---|
| $58,500 | $2,880 |
| Revenue | Leads |
| $0.00 | 32 |

- Explicitly distinguish estimated MRR from realized recurring revenue.
- Remove redundant financial sentences from priorities.
- Replace inactive venture priority lists with a single quiet empty state: `No active priorities`.
- Keep Happel Digital priorities focused on actual next actions.

**Recommended active priorities:**

- `Approve 13 outreach drafts`
- `Prepare 3 queued demos`
- `Follow up with 16 researched leads`
- `Switch outreach channel for Touch Nails & Spa`

### 08. Compress the mobile CRM pipeline summary

**View:** 8. CRM Mobile

**Issue:** The pipeline summary occupies approximately 277px, nearly one-third of the entire viewport. The full-width pipeline value cell alone consumes over 100px while leaving most of its horizontal space unused.

**Fix:**

- Retain the two-by-two count grid.
- Reduce count-cell height to approximately 68px.
- Convert pipeline value into a compact horizontal footer.
- Place the setup value and estimated monthly value on the same baseline where space permits.
- Preserve the 16px outside gutter.

```css
@media (max-width: 640px) {
  .pipeline-count {
    padding: 12px 14px;
    min-height: 68px;
  }

  .pipeline-count .label {
    font-size: 12px;
    line-height: 16px;
  }

  .pipeline-count .value {
    margin-top: 4px;
    font-size: 20px;
    line-height: 24px;
  }

  .pipeline-financials {
    grid-column: 1 / -1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px 14px;
    min-height: 60px;
  }
}
```

**Target:** Approximately 196px to 208px total height, recovering 69px to 81px of first-screen space.

### 09. Remove the orphaned mobile CRM filter

**View:** 8. CRM Mobile

**Issue:** `All ventures` sits alone beneath two half-width dropdowns, leaving the bottom-right quadrant empty. The filter section looks accidentally wrapped and consumes an entire unnecessary row.

**Fix:**

- Keep search full-width.
- Place all three filters on a shared second row.
- Use shorter default labels on mobile.
- Preserve the existing full labels inside dropdown options.

```css
@media (max-width: 640px) {
  .crm-filters {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  .crm-search {
    grid-column: 1 / -1;
  }

  .crm-filters select {
    width: 100%;
    min-width: 0;
    height: 42px;
    padding: 0 24px 0 10px;
    font-size: 14px;
    text-overflow: ellipsis;
  }
}
```

**Default mobile labels:** `Stages`, `Batches`, `Ventures`.

**Alternative for longer selected values:** Collapse filters into a full-width `Filters` control with an active-filter count and a bottom sheet.

### 10. Rebalance mobile CRM lead cards

**View:** 8. CRM Mobile

**Issue:** The first lead's identity, badges, amount, description, and actions compete for space. The `Review draft` button and expansion chevron are practically touching. The description has a different left edge from the badges, while the monetary stack sits awkwardly between identity lines.

**Fix:**

Use four intentional rows:

1. Lead name and financial stack.
2. Status badges.
3. Full-width next action.
4. Action toolbar.

```css
@media (max-width: 640px) {
  .lead-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px 12px;
    padding: 14px;
    align-items: start;
  }

  .lead-badges,
  .lead-description,
  .lead-actions {
    grid-column: 1 / -1;
  }

  .lead-actions {
    display: grid;
    grid-template-columns:
      minmax(0, 1fr)
      minmax(0, 1.2fr)
      auto
      36px;
    gap: 6px;
    align-items: center;
    margin-top: 4px;
  }

  .lead-primary {
    width: auto;
    min-height: 38px;
    padding-inline: 10px;
  }

  .lead-expand {
    width: 36px;
    height: 40px;
  }
}
```

- Shorten `Sign Link` to `Copy link`.
- Keep `Demo` as the mobile label.
- Preserve the fixed primary action and chevron columns when Demo is unavailable.
- Maintain at least 8px of visible separation between the primary button background and the chevron glyph.

### 11. Reduce the oversized empty financial charts

**Views:** 1. Portfolio Dark Desktop, 2. Financial Trends Desktop, 3. Portfolio Light Desktop

**Issue:** Each empty financial chart consumes approximately 335px to communicate five zero values and a single baseline. The repeated empty chart treatment is particularly wasteful in the Financial Trends view. Two empty charts consume almost the entire viewport, and the third barely begins.

**Fix:**

- Introduce an explicit compact empty-chart variant.
- Reduce empty-chart height to 224px to 240px.
- Preserve full chart height when real data exists.
- Center the empty-state message within the plotting region rather than the entire card.
- Reduce unused space below the date axis.
- Remove redundant axis labels when there is no meaningful time series.

```css
.chart-card[data-empty="true"] {
  min-height: 224px;
  padding: 20px;
}

.chart-card[data-empty="true"] .chart-plot {
  height: 116px;
  margin-top: 16px;
}

.chart-empty-message {
  display: grid;
  place-items: center;
  text-align: center;
  font-size: 14px;
  line-height: 20px;
}
```

**Acceptance:** The Financial Trends desktop view exposes all three chart headings, legends, and most of the third empty state within 900px.

### 12. Stop repeating identical financial empty-state copy

**Views:** 1. Portfolio Dark Desktop, 2. Financial Trends Desktop, 3. Portfolio Light Desktop, 7. Portfolio Mobile

**Issue:** Four identical `No revenue yet` labels and repeated `Pre-launch baseline` messages create substantial visual noise. The copy also conflates pending funds, settled deposits, recurring revenue, and available balances.

**Fix:**

Use one shared Stripe state message in the section header.

**When synchronization