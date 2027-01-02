"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CollectionsHealth } from "@/components/CollectionsHealth";
import { RollingCurrency, RollingNumber } from "@/components/RollingOdometer";
import { StripeAuditLog } from "@/components/StripeAuditLog";
import { StripeLivePanel } from "@/components/StripeLivePanel";
import type { LivePipelineCounts } from "@/lib/dashboard-types";
import type { BurnAndRunway, CashFlowPoint, FinanceSnapshot } from "@/lib/finance-types";
import { baselineCashFlow, withVisibleFundsGraphs } from "@/lib/finance-types";
import { formatMonthLabel } from "@/lib/plain-copy";
import { formatUsdString, isZeroUsd, usdToCents } from "@/lib/usd";
import { ventureDisplayName } from "@/lib/venture";

function carePlanContext(mrr: string, clients: number): string {
  if (isZeroUsd(mrr) || clients === 0) return "0 active Care Plans";
  return "Active recurring plans";
}

function pendingAchContext(count: number): string {
  const noun = count === 1 ? "payment" : "payments";
  return `${count} ${noun} awaiting bank settlement, excluded from settled cash and SDE`;
}

export function FinancePanels({
  snapshot,
  pipeline,
}: {
  snapshot: FinanceSnapshot;
  pipeline?: LivePipelineCounts;
}) {
  const visible = withVisibleFundsGraphs(snapshot);
  const stripe = visible.stripe_live;
  const simulation = Boolean(visible.dry_run_tag);
  const testMode = visible.portfolio_totals.audit_status === "DRY_RUN";
  const bankLast4 = stripe.payout_bank_last4;
  const pendingAchUsd = stripe.metrics.pending_ach_usd ?? "0.00";
  const pendingAchCount = stripe.metrics.pending_ach_count ?? 0;
  const wonLeads = pipeline?.wonLeads ?? 0;
  const activeLeads = pipeline?.activeLeads ?? 0;

  return (
    <>
      <section className="zee-hero">
        <div className="zee-hero__scrim" aria-hidden="true" />
        <div className="zee-hero__inner zee-cash-hero">
          <div className="focal-metric-wrap">
            <p className="zee-focal-label">AVAILABLE CASH</p>
            <p className="focal-metric num">
              <RollingCurrency value={stripe.balance.available_usd} />
            </p>
          </div>
          <p className="zee-support">
            Pending ACH <RollingCurrency value={pendingAchUsd} />
            <span aria-hidden="true"> · </span>
            Pending <RollingCurrency value={stripe.balance.pending_usd} />
            <span aria-hidden="true"> · </span>
            Settled deposits <RollingCurrency value={stripe.metrics.settled_deposits_usd} />
          </p>
          <Link className="btn-primary zee-cta" href="/crm">
            Review CRM pipeline
          </Link>
          <div className="live-kpi-pills">
            {simulation ? <span className="status-pill status-pill-warning simulation-pill">SIMULATION</span> : null}
            {testMode && !simulation ? <span className="status-pill status-pill-warning">Test mode</span> : null}
          </div>
        </div>
      </section>

      <div className="page page-overlap">
        <div className="live-kpi-grid" aria-label="Live portfolio KPIs">
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Available Cash</span>
            <span className="kpi-value num">
              <RollingCurrency value={stripe.balance.available_usd} />
            </span>
            <span className="kpi-context">Stripe available balance</span>
          </article>
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Gross Revenue</span>
            <span className="kpi-value num">
              <RollingCurrency value={visible.portfolio_totals.gross_revenue_usd} />
            </span>
            <span className="kpi-context">Portfolio gross to date</span>
          </article>
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Active MRR</span>
            <span className="kpi-value num">
              <RollingCurrency value={stripe.metrics.active_care_plan_mrr_usd} />
            </span>
            <span className="kpi-context">Active Care Plan recurring</span>
          </article>
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Care Plan Clients</span>
            <span className="kpi-value num">
              <RollingNumber value={stripe.metrics.active_care_plan_clients} />
            </span>
            <span className="kpi-context">
              {carePlanContext(stripe.metrics.active_care_plan_mrr_usd, stripe.metrics.active_care_plan_clients)}
            </span>
          </article>
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Pipeline Won</span>
            <span className="kpi-value num">
              <RollingNumber value={wonLeads} />
            </span>
            <span className="kpi-context">Cleared deposits and signed deals</span>
          </article>
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Active Leads</span>
            <span className="kpi-value num">
              <RollingNumber value={activeLeads} />
            </span>
            <span className="kpi-context">Open pipeline leads</span>
          </article>
        </div>
        <div className="finance-grid finance-grid-primary">
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Pending ACH</span>
            <span className="kpi-value num">
              <RollingCurrency value={pendingAchUsd} />
            </span>
            <span className="kpi-context">{pendingAchContext(pendingAchCount)}</span>
          </article>
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Total Stripe balance</span>
            <span className="kpi-value num">
              <RollingCurrency value={stripe.balance.total_stripe_usd} />
            </span>
            <span className="kpi-context">Available plus pending</span>
          </article>
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Settled deposits</span>
            <span className="kpi-value num">
              <RollingCurrency value={stripe.metrics.settled_deposits_usd} />
            </span>
            <span className="kpi-context">Cleared all time</span>
          </article>
          <article className="kpi-card kpi-card-primary glass">
            <span className="kpi-label">Care plan MRR</span>
            <span className="kpi-value num">
              <RollingCurrency value={stripe.metrics.active_care_plan_mrr_usd} />
            </span>
            <span className="kpi-context">
              {carePlanContext(stripe.metrics.active_care_plan_mrr_usd, stripe.metrics.active_care_plan_clients)}
            </span>
          </article>
        </div>
        <div className="finance-strip">
          <div className="finance-strip-item">
            <span className="kpi-label">Stripe fees this month</span>
            <span className="kpi-value-secondary num">
              <RollingCurrency value={stripe.metrics.stripe_fees_mtd_usd} />
            </span>
          </div>
          <div className="finance-strip-item">
            <span className="kpi-label">Amount in dispute</span>
            <span className="kpi-value-secondary num">
              <RollingCurrency value={stripe.metrics.open_disputes_usd} />
            </span>
            {bankLast4 ? <span className="kpi-context">LMCU •••• {bankLast4}</span> : null}
          </div>
        </div>
      </div>
    </>
  );
}

const TREND_WIDTH = 720;
const TREND_HEIGHT = 240;
const TREND_PAD_L = 52;
const TREND_PAD_R = 16;
const TREND_PAD_T = 16;
const TREND_PAD_B = 32;

function trendBounds(values: number[]): { min: number; max: number } {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  if (min === 0 && max === 0) return { min: 0, max: 10000 };
  const pad = Math.max((max - min) * 0.12, 2000);
  return { min: min - (min < 0 ? pad : 0), max: max + pad };
}

function trendX(index: number, count: number): number {
  const inner = TREND_WIDTH - TREND_PAD_L - TREND_PAD_R;
  if (count <= 1) return TREND_WIDTH - TREND_PAD_R;
  return TREND_PAD_L + (index / (count - 1)) * inner;
}

function trendY(value: number, min: number, max: number): number {
  const span = Math.max(max - min, 1);
  return TREND_PAD_T + ((max - value) / span) * (TREND_HEIGHT - TREND_PAD_T - TREND_PAD_B);
}

function formatTrendAxis(cents: number): string {
  const dollars = cents / 100;
  const sign = dollars < 0 ? "-" : "";
  const abs = Math.abs(dollars);
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(abs >= 10000 ? 0 : 1)}k`;
  return `${sign}$${Math.round(abs)}`;
}

function FinancialTrendsChart({
  cashFlow,
  burn,
}: {
  cashFlow: CashFlowPoint[];
  burn: BurnAndRunway;
}) {
  const points = cashFlow.length > 0 ? cashFlow : [baselineCashFlow()];
  const burnCents = usdToCents(burn.monthly_fixed_burn_usd);
  const cashOut = points.map((point) => usdToCents(point.cash_out_usd));
  const useFixedBurn = cashOut.every((value) => value === 0) && burnCents !== 0;
  const series = [
    { key: "revenue", label: "Revenue", color: "#1B4FBF", dash: undefined, values: points.map((point) => usdToCents(point.cash_in_usd)) },
    { key: "burn", label: "Monthly Burn", color: "#C2410C", dash: "10 6", values: useFixedBurn ? points.map(() => burnCents) : cashOut },
    { key: "net", label: "Net", color: "#0F766E", dash: "2 5", values: points.map((point) => usdToCents(point.net_cash_usd)) },
  ];
  const bounds = useMemo(() => trendBounds(series.flatMap((item) => item.values)), [series]);
  const zeroY = trendY(0, bounds.min, bounds.max);
  const ticks = [bounds.min, 0, bounds.max].filter((value, index, all) => all.indexOf(value) === index);

  return (
    <article className="chart-card financial-trends-card" data-funds-graph="financial-trends">
      <div className="chart-head financial-trends-head">
        <h2>Financial trends</h2>
        <span className="runway-pill">Runway {burn.runway_months} mo</span>
        <div className="chart-inline-legend financial-trends-legend">
          {series.map((item) => (
            <span className="chart-inline-metric" key={item.key}>
              <span className="chart-inline-dot" style={{ background: item.color }} />
              <span className="chart-inline-label">{item.label}</span>
            </span>
          ))}
        </div>
      </div>
      <p className="financial-trends-burn">
        Monthly burn <RollingCurrency value={burn.monthly_fixed_burn_usd} />
        <span aria-hidden="true"> · </span>
        Net cash <RollingCurrency value={burn.net_cash_balance_usd} />
      </p>
      <svg
        className="chart-svg financial-trends-svg"
        viewBox={`0 0 ${TREND_WIDTH} ${TREND_HEIGHT}`}
        role="img"
        aria-label="Financial trends by month"
      >
        {ticks.map((tick) => {
          const y = trendY(tick, bounds.min, bounds.max);
          return (
            <g key={tick}>
              <line x1={TREND_PAD_L} x2={TREND_WIDTH - TREND_PAD_R} y1={y} y2={y} className="line-chart-grid" />
              <text x={TREND_PAD_L - 8} y={y + 4} textAnchor="end" className="chart-axis line-chart-axis">
                {formatTrendAxis(tick)}
              </text>
            </g>
          );
        })}
        <line x1={TREND_PAD_L} x2={TREND_WIDTH - TREND_PAD_R} y1={zeroY} y2={zeroY} className="chart-zero" />
        {series.map((item) => {
          const plotted = item.values.map((value, index) => ({
            x: trendX(index, item.values.length),
            y: trendY(value, bounds.min, bounds.max),
          }));
          const line = [{ x: TREND_PAD_L, y: zeroY }, ...plotted];
          const path = line.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
          return (
            <g key={item.key}>
              <path d={path} fill="none" stroke={item.color} strokeWidth="2.5" strokeDasharray={item.dash} strokeLinecap="round" strokeLinejoin="round" />
              {plotted.map((point, index) => (
                <circle key={`${item.key}-${points[index]?.month ?? index}`} cx={point.x} cy={point.y} r="3.4" fill={item.color} />
              ))}
            </g>
          );
        })}
        {points.map((point, index) => (
          <text
            key={point.month}
            x={trendX(index, points.length)}
            y={TREND_HEIGHT - 8}
            textAnchor="middle"
            className="chart-axis line-chart-axis"
          >
            {formatMonthLabel(point.month).replace(/ \d{4}$/, "")}
          </text>
        ))}
      </svg>
    </article>
  );
}

export function FinancesPanels({ snapshot }: { snapshot: FinanceSnapshot }) {
  const visible = withVisibleFundsGraphs(snapshot);
  const stripe = visible.stripe_live;

  function statusTone(status: string): string {
    if (status === "succeeded") return "success";
    if (status === "processing") return "warning";
    if (status === "failed") return "danger";
    return "neutral";
  }

  function statusLabel(status: string): string {
    if (status === "succeeded") return "Succeeded";
    if (status === "processing") return "Processing";
    if (status === "failed") return "Failed";
    return status;
  }

  return (
    <div className="page">
      <section className="section" id="funds-graphs">
        <FinancialTrendsChart cashFlow={visible.funds_graphs.cash_flow_series} burn={visible.funds_graphs.burn_and_runway} />
      </section>

        <section className="section">
          <h2>Recent transactions</h2>
          <div className="table-wrap">
            {stripe.recent_transactions.length === 0 ? (
              <div className="empty-state">
                <p>No transactions yet</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Venture</th>
                    <th>Type</th>
                    <th>Gross</th>
                    <th>Fee</th>
                    <th>Net</th>
                    <th>Method</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stripe.recent_transactions.map((row) => (
                    <tr key={`${row.payment_intent_id}-${row.invoice_id}`}>
                      <td className="num">{row.created_utc.slice(0, 10)}</td>
                      <td>{ventureDisplayName(row.venture)}</td>
                      <td>{row.revenue_type}</td>
                      <td className="num">{formatUsdString(row.gross_usd)}</td>
                      <td className="num">{formatUsdString(row.fee_usd)}</td>
                      <td className="num">{formatUsdString(row.net_usd)}</td>
                      <td>{row.payment_method}</td>
                      <td>
                        <span className={`status-pill status-pill-${statusTone(row.status)}`}>{statusLabel(row.status)}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <StripeLivePanel />

        <CollectionsHealth />

        <StripeAuditLog />
    </div>
  );
}
