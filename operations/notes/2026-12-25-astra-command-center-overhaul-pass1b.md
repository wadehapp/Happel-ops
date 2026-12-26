## 3.2 Financial Trends (Funds Graphs)

**Design objective:** Make Financial Trends feel like a financial reporting instrument, not a collection of chart controls. Eliminate duplicate metric rows, excessive empty plotting space and misleading zero-value visualizations.

### 3.2.1 Chart panel anatomy

Retain both existing financial charts:

1. Cash flow & MRR
2. Profit & owner earnings

Use the same reusable `FinancialChartPanel` component for both.

| Property | Specification |
|---|---|
| Container width | 100%, max-width 1200px |
| Background | `var(--panel)` |
| Border | 1px solid `var(--border)` |
| Radius | 14px |
| Internal padding | 24px |
| Gap between panels | 16px |
| Section heading | 18px / 24px, 600, `--ink` |
| Chart title | 16px / 24px, 600, `--ink` |
| Title to legend | 16px |
| Legend to plot | 20px |
| Pre-launch plot height | 180px |
| Funded plot height | 260px |
| Bottom padding | 20px |

Use a small `SDE` annotation beside Profit & owner earnings, styled at 11px / 16px, 500, `--ink-muted`. Provide the full definition on hover and keyboard focus.

Remove all internal chart frames, separate legend containers and decorative header backgrounds.

### 3.2.2 Unified inline metric legend

**Delete the existing value-chip row and separate colored legend row entirely.** Replace both with one horizontal metric rail.

```text
Cash flow & MRR

● Money in  $0.00    ● Money out  $0.00    ● Net cash  $0.00    ● Closing balance  $0.00    ● MRR  $0.00
```

Each metric contains exactly three elements:

```text
[8px series dot] [metric label] [formatted value]
```

| Element | Specification |
|---|---|
| Rail | `display:flex; align-items:center; flex-wrap:nowrap` |
| Metric gap | 28px |
| Internal gap | 8px |
| Dot | 8px diameter, fully rounded |
| Label | 12px / 18px, 500, `--ink-secondary` |
| Value | 14px / 20px, 600, `--ink` |
| Numeric styling | `font-variant-numeric: tabular-nums` |
| Background | Transparent |
| Border | None |
| Padding | 0 |
| Minimum rail height | 24px |

The legend displays the latest reporting period by default. Hovering or keyboard-navigating a month updates all visible values together. Leaving the plot restores the latest period.

Do not render colored value text. Series identity belongs to the dot and chart geometry.

#### Series mapping

| Cash flow & MRR | Color | Geometry |
|---|---|---|
| Money in | `--primary` | Rounded column |
| Money out | `--danger` | Rounded column |
| Net cash | `--success` | Solid line |
| Closing balance | `--accent` | Solid line with area |
| MRR | `--warning` | Dashed line |

| Profit & owner earnings | Color | Geometry |
|---|---|---|
| Gross revenue | `--primary` | Rounded column |
| Owner earnings | `--success` | Rounded column |
| Owner earnings margin | `--warning` | Solid line |
| Recurring share | `--accent` | Dashed line |

Render percentage series against a dedicated percentage axis. Never plot percentages against the dollar scale.

At widths where the rail cannot fit, allow horizontal scrolling inside the rail only. Do not shrink labels, wrap individual metrics or create a second legend.

---

### 3.2.3 SVG state A: Pre-launch baseline

The current screenshot shows multiple colored marks clustered at `$0.00`, implying activity where none exists.

Replace this with an intentional zero-data presentation.

#### State detection

Use the pre-launch state only when:

- Financial data has loaded successfully.
- No qualifying financial activity exists.
- All displayed monetary series are zero.

Do not infer pre-launch from the number of available months alone. A funded business with one reporting month or a zero closing balance is not pre-launch.

#### Visual composition

```text
Cash flow & MRR

● Money in $0.00    ● Money out $0.00    ● Net cash $0.00    ● Closing balance $0.00    ● MRR $0.00


                      Pre-launch baseline · Activity populates automatically after your first deposit

$0.00  ──────────────────────────────────────────────────────────────────────────────────────────────

                                                       Dec 2026
```

| SVG element | Specification |
|---|---|
| SVG width | 100% |
| SVG height | 180px |
| Left gutter | 72px |
| Right gutter | 16px |
| Baseline position | 112px from SVG top |
| Baseline stroke | `var(--border)` |
| Baseline width | 1px |
| Y-axis label | `$0.00`, 12px, 500, `--ink-muted` |
| Y-axis label alignment | End, 12px before baseline start |
| Month label | 12px, 500, `--ink-muted` |
| Month label position | Centered beneath baseline at y=150 |
| Callout position | Horizontally centered over plot at y=80 |
| Callout text | 13px / 20px, `--ink-muted` |
| Callout emphasis | First phrase 500, `--ink-secondary` |

Exact callout:

**Pre-launch baseline** · Activity populates automatically after your first deposit

Render the callout as SVG `<text>` with two `<tspan>` elements, or an absolutely positioned HTML overlay.

Remove completely:

- Zero-height bars rendered with artificial minimum heights.
- Overlapping colored series dots.
- Empty area gradients.
- Additional horizontal gridlines.
- Vertical gridlines.
- Interactive crosshairs.
- Redundant `$0.00` tooltips.
- Dashed placeholder borders.

Keep the legend visible. The zero values are useful financial information.

If multiple inactive reporting months exist, retain the actual month range at the axis endpoints rather than inventing a single date.

### 3.2.4 SVG state B: Single funded month

A single real financial observation requires a distinct rendering treatment.

| Element | Specification |
|---|---|
| Plot height | 220px |
| Month position | Horizontal center |
| Columns | 24px wide, 6px gap |
| Nonzero line-series markers | 4px radius |
| Marker outline | 2px `--panel` |
| Horizontal gridlines | 4 |
| Connecting paths | None |
| Area gradients | None |
| Tooltip | Enabled |

Do not fabricate adjacent observations to produce a trend line.

Suppress zero-value markers. When nonzero series overlap, expose their exact values through the shared tooltip rather than artificially shifting their plotted positions.

### 3.2.5 SVG state C: Multi-month funded

Once two or more reporting months contain a meaningful time series, render the complete chart.

#### Plot geometry

| Property | Specification |
|---|---|
| SVG height | 260px |
| Top gutter | 12px |
| Bottom gutter | 32px |
| Left gutter | 72px |
| Right gutter | 16px |
| Right gutter with percentage axis | 56px |
| Horizontal gridlines | 5 target ticks, including zero |
| Gridline stroke | 1px `--border-subtle` |
| Zero baseline | 1px `--border` |
| Vertical gridlines | None |
| Axis spine | None |
| Axis labels | 12px / 16px, 500, `--ink-muted` |
| Tick label offset | 12px |
| X-axis label density | Maximum 12 visible labels |
| Minimum label separation | 72px |

Use calendar-month positions. Missing months remain missing observations, not fabricated zeros.

Calculate the monetary domain from every visible monetary series, include zero and allow negative values below the baseline. Apply approximately 10% headroom before rounding to readable ticks.

Use compact axis formatting:

```text
$0
$500
$1k
$2.5k
$10k
```

Preserve full precision in the legend and tooltip.

#### Series rendering

| Element | Specification |
|---|---|
| Column width | 12px to 28px, responsive to month spacing |
| Column gap | 4px |
| Column radius | 4px on the outer end |
| Column opacity | 0.85 |
| Primary line stroke | 2.5px |
| Secondary line stroke | 2px |
| Dashed line | `stroke-dasharray="5 4"` |
| Line joins | Round |
| Line caps | Round |
| Default markers | Hidden |
| Active markers | 4px radius with 2px `--panel` outline |

Use straight line segments or monotone interpolation that cannot overshoot observed values. Do not use decorative smoothing.

#### Area treatment

Apply a single restrained vertical gradient beneath Closing balance.

```jsx
<linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.16} />
  <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
</linearGradient>
```

Close the area path against the zero baseline, not the bottom of the SVG.

No additional overlapping area fills. No glow filters.

#### Hover and inspection

- Vertical crosshair: 1px `--border`, dashed `3 3`.
- Tooltip background: `--elevated`.
- Tooltip border: 1px `--border`.
- Tooltip radius: 10px.
- Padding: 12px 14px.
- Month heading: 13px, 600, `--ink`.
- Metric rows: 12px, `--ink-secondary`.
- Values: right-aligned, tabular, `--ink`.
- Snap to the nearest reporting month.
- Support arrow-key inspection and Escape to dismiss.

Provide an accessible data table equivalent for both charts.

---

## 4. CRM Visual Hierarchy, Pipeline Summary Strip & Button Noise Elimination

**Design objective:** Transform CRM from a stack of bordered lead cards into a high-density operating workspace. Users should immediately understand pipeline health, identify the next action and inspect a lead without navigating away.

### 4.1 Desktop page composition

Retain the shared application header and 1200px content container.

```text
CRM · Happel Digital                                      Check replies    Review 10 emails

[ Total leads  |  High priority  |  Draft ready  |  Ready to email  |  Pipeline value ]

[ Search business, owner, phone, city ] [ All stages ] [ All batches ] [ All ventures ] Reset

┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ Lead information                                      Deal value              Actions    │
│                                                                                          │
│ ● Broadway Bar & Grill    High priority   Draft ready   $2,000 + $90/mo   ...             │
│   Awaiting send approval for Facebook outreach                                           │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ● JV Nails & Spa          High priority   Draft ready   $2,500 + $90/mo   ...             │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

| Property | Specification |
|---|---|
| Main content top padding | 32px |
| Page heading | 24px / 32px, 600, `--ink` |
| Venture context | 16px / 24px, 500, `--ink-secondary` |
| Heading to summary | 20px |
| Summary to filters | 16px |
| Filters to lead list | 16px |
| Outer list radius | 14px |

Move `Review 10 ready emails` into the heading action group as `Review 10 emails`.

Keep `Check replies` as a quiet secondary action with a refresh icon.

Remove the isolated `32 leads` line. That information now lives in the pipeline strip.

### 4.2 Pipeline summary strip

Create one unified `PipelineSummary` component immediately above the filter bar.

```text
 Total leads        High priority        Draft ready        Ready to email        Pipeline value
 32                 12                   8                  10                    $22,900
                                                                                  + $1,080/mo
```

Values above illustrate layout only. Populate every metric from the same CRM dataset and filter scope.

#### Container

| Property | Specification |
|---|---|
| Layout | CSS Grid |
| Columns | `1fr 1fr 1fr 1fr 1.25fr` |
| Minimum height | 88px |
| Background | `var(--subtle)` |
| Border | 1px solid `var(--border-subtle)` |
| Radius | 12px |
| Internal cell padding | 16px 20px |
| Dividers | 1px solid `var(--border)` |
| Divider inset | 16px top and bottom |

#### Metric styling

| Element | Specification |
|---|---|
| Label | 12px / 16px, 500, `--ink-muted` |
| Label to value | 6px |
| Count | 24px / 28px, 600, `--ink` |
| Pipeline value | 22px / 28px, 600, `--ink` |
| Monthly recurring estimate | 12px / 16px, 500, `--ink-secondary` |
| Numeric styling | Tabular figures |

Use a 6px semantic dot before the label where helpful:

- Total leads: no dot.
- High priority: `--warning`.
- Draft ready: `--accent`.
- Ready to email: `--success`.
- Pipeline value: no dot.

No individual tile backgrounds, colored borders or icon containers.

#### Calculation rules

| Metric | Definition |
|---|---|
| Total leads | Unique leads matching the current filters |
| High priority | Matching leads with high-priority designation |
| Draft ready | Matching leads with a reviewable draft |
| Ready to email | Matching leads satisfying existing email eligibility rules |
| Pipeline value | Sum of eligible estimated setup fees, with estimated MRR shown separately |

Never combine setup fees and recurring monthly revenue into one currency total.

Update the strip when search, stage, batch or venture filters change. Preserve the same aggregation rules across CRM and Ventures.

### 4.3 Filter bar

Replace the current collection of equally emphasized outlined controls with a single aligned toolbar.

```css
.crm-filters {
  display: grid;
  grid-template-columns: minmax(280px, 1fr) 180px 180px 180px auto;
  align-items: center;
  gap: 12px;
}
```

| Control | Specification |
|---|---|
| Search | Leading 16px search icon, flexible width |
| Selects | 40px height |
| Background | `--inset` |
| Border | 1px `--border` |
| Radius | 8px |
| Text | 14px / 20px, `--ink` |
| Placeholder | `--ink-muted` |
| Horizontal padding | 12px |
| Focus | 2px `--primary` outline, 2px offset |
| Reset | Borderless text action, `--ink-secondary` |

Show `Reset` only when a filter differs from its default. Reserve its layout space to prevent toolbar movement.

### 4.4 Three-tier action hierarchy

The current four identical outlined buttons per lead create the strongest visual noise in the application.

Replace them with exactly three interaction tiers.

#### Tier 1: Primary next action

One cobalt-filled action per lead.

| Property | Specification |
|---|---|
| Default label | Review draft |
| Height | 34px |
| Padding | 0 14px |
| Background | `--primary` |
| Text | `--canvas`, subject to contrast verification |
| Typography | 13px / 18px, 600 |
| Radius | 8px |
| Border | None |
| Hover | `--accent` |
| Transition | 150ms ease |

The primary action must reflect the actual workflow state.

| Lead state | Primary action |
|---|---|
| Draft ready | Review draft |
| Approved for outreach | Start outreach |
| Reply received | Review reply |
| Follow-up due | Follow up |
| No actionable task | No filled button |

Do not show a disabled cobalt button when no valid action exists.

#### Tier 2: Quiet secondary actions

```text
↗ View demo       ⧉ Copy Sign Link
```

- Transparent background.
- No persistent border.
- 16px line icons.
- 13px / 18px, 500.
- `--ink-secondary` default.
- `--ink` on hover.
- `--hover` hover background.
- 8px horizontal padding.
- 32px height.
- 6px radius.

Hide `View demo` when no demo exists. Hide `Copy Sign Link` when no valid signing URL exists.

After a successful copy, change the label to `Copied` with a `--success` check icon for 1600ms. Announce success through an `aria-live` region.

#### Tier 3: Disclosure toggle

Replace both `Expand` and `Collapse` buttons with one icon control.

| Property | Specification |
|---|---|
| Icon | ChevronDown |
| Icon size | 18px |
| Hit target | 36px square |
| Default color | `--ink-muted` |
| Hover background | `--hover` |
| Expanded color | `--accent` |
| Expanded rotation | 180deg |
| Transition | 160ms ease |

Use `aria-expanded`, `aria-controls` and a lead-specific accessible label.

**Final desktop action order:**

```text
[↗ View demo]   [⧉ Copy Sign Link]   [ Review draft ]   [⌄]
```

Only `Review draft` receives a persistent filled background.

### 4.5 Collapsed lead rows

#### Single list container

```css
.crm-lead-list {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 14px;
  overflow: hidden;
}

.crm-lead-row + .crm-lead-row {
  border-top: 1px solid var(--border-subtle);
}
```

Remove:

- Individual lead-card borders.
- Individual lead-card corner radii.
- 8px gaps between leads.
- Boxed status badges.
- Full-width row shadows.

#### Desktop row geometry

| Property | Specification |
|---|---|
| Minimum row height | 96px |
| Padding | 16px 20px |
| Grid columns | `minmax(0, 1fr) 160px 410px` |
| Column gap | 20px |
| Alignment | Center |
| Default background | Transparent |
| Hover background | `--hover` |
| Expanded background | `--selected` |
| Background transition | 140ms ease |

At 1200px container width, the lead identity receives approximately 550px of usable width.

```text
● Broadway Bar & Grill   High priority   Draft ready       $2,000         ↗ View demo   ⧉ Copy Sign Link   [Review draft]   ⌄
  Awaiting approval for Facebook outreach                  + $90/mo
```

#### Lead identity

- Status dot: 7px diameter, aligned with the company-name baseline.
- Company name: 15px / 22px, 600, `--ink`.
- Pills: inline after company name, 8px gap.
- Supporting note: 13px / 20px, 400, `--ink-secondary`.
- Name to supporting note: 6px.
- Supporting note left alignment: company name, not status dot.
- Clamp supporting note to one line on desktop.
- Display the complete note inside the expanded drawer.

Use the status dot for workflow state, not priority:

| Status | Dot |
|---|---|
| Active or ready | `--success` |
| Awaiting approval | `--warning` |
| Blocked | `--danger` |
| Inactive | `--ink-muted` |

Always pair status colors with readable text.

#### Translucent pills

| Pill | Background | Text |
|---|---|---|
| High priority | `color-mix(in srgb, var(--warning) 12%, transparent)` | `--warning` |
| Medium priority | `--subtle` | `--ink-secondary` |
| Draft ready | `--accent-soft` | `--accent` |
| Blocked | `color-mix(in srgb, var(--danger) 12%, transparent)` | `--danger` |
| Approved | `color-mix(in srgb, var(--success) 12%, transparent)` | `--success` |

Shared pill styling:

```css
.lead-pill {