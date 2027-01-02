"use client";

import { useMemo, useState, type MouseEvent } from "react";
import type { CashFlowPoint, MarginPoint } from "@/lib/finance-types";
import { baselineCashFlow, baselineMargin } from "@/lib/finance-types";
import { formatMonthLabel } from "@/lib/plain-copy";
import { formatUsdString, usdToCents } from "@/lib/usd";

type SeriesKind = "usd" | "pct";

type ChartSeries = {
  key: string;
  label: string;
  color: string;
  kind: SeriesKind;
  fill?: boolean;
  values: number[];
};

type ChartModel = {
  id: string;
  title: string;
  months: string[];
  series: ChartSeries[];
  empty: boolean;
};

const WIDTH = 360;
const HEIGHT = 168;
const PAD_L = 42;
const PAD_R = 12;
const PAD_T = 12;
const PAD_B = 28;

function visibleCash(points: CashFlowPoint[]): CashFlowPoint[] {
  return points.length > 0 ? points : [baselineCashFlow()];
}

function visibleMargin(points: MarginPoint[]): MarginPoint[] {
  return points.length > 0 ? points : [baselineMargin()];
}

function allZero(values: number[]): boolean {
  return values.every((value) => value === 0);
}

function monthUnion(cash: CashFlowPoint[], margin: MarginPoint[]): string[] {
  return Array.from(new Set([...cash.map((point) => point.month), ...margin.map((point) => point.month)])).sort();
}

function cashByMonth(points: CashFlowPoint[]): Map<string, CashFlowPoint> {
  return new Map(points.map((point) => [point.month, point]));
}

function marginByMonth(points: MarginPoint[]): Map<string, MarginPoint> {
  return new Map(points.map((point) => [point.month, point]));
}

function bounds(values: number[]): { min: number; max: number } {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  if (min === 0 && max === 0) return { min: 0, max: 100 };
  const pad = Math.max((max - min) * 0.12, 20);
  return { min: min - (min < 0 ? pad : 0), max: max + pad };
}

function pctBounds(values: number[]): { min: number; max: number } {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  if (min === 0 && max === 0) return { min: 0, max: 10000 };
  return { min: Math.min(min, 0), max: Math.max(max, 100) + Math.max(max * 0.08, 40) };
}

function xFor(index: number, count: number, rightPad = PAD_R): number {
  const inner = WIDTH - PAD_L - rightPad;
  if (count <= 1) return PAD_L + inner / 2;
  return PAD_L + (index / (count - 1)) * inner;
}

function yFor(value: number, min: number, max: number): number {
  const span = Math.max(max - min, 1);
  return PAD_T + ((max - value) / span) * (HEIGHT - PAD_T - PAD_B);
}

function ticks(min: number, max: number, count = 3): number[] {
  const span = Math.max(max - min, 1);
  return Array.from({ length: count }, (_, index) => min + (span * index) / (count - 1));
}

function formatAxisUsd(cents: number): string {
  const dollars = cents / 100;
  const sign = dollars < 0 ? "-" : "";
  const abs = Math.abs(dollars);
  if (abs >= 10000) return `${sign}$${Math.round(abs / 1000)}k`;
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}k`;
  if (Number.isInteger(abs)) return `${sign}$${abs}`;
  return `${sign}$${abs.toFixed(0)}`;
}

function formatAxisPct(hundredths: number): string {
  return `${(hundredths / 100).toFixed(0)}%`;
}

function shortMonth(month: string): string {
  const label = formatMonthLabel(month);
  return label.replace(/ \d{4}$/, "");
}

function monotonePath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  const dx: number[] = [];
  const dy: number[] = [];
  const slope: number[] = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const deltaX = points[index + 1].x - points[index].x;
    dx.push(deltaX);
    dy.push(points[index + 1].y - points[index].y);
    slope.push(deltaX === 0 ? 0 : (points[index + 1].y - points[index].y) / deltaX);
  }

  const tangent = [slope[0]];
  for (let index = 1; index < points.length - 1; index += 1) {
    if (slope[index - 1] * slope[index] <= 0) tangent.push(0);
    else tangent.push((slope[index - 1] + slope[index]) / 2);
  }
  tangent.push(slope[slope.length - 1]);

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const x1 = points[index].x + dx[index] / 3;
    const y1 = points[index].y + (tangent[index] * dx[index]) / 3;
    const x2 = points[index + 1].x - dx[index] / 3;
    const y2 = points[index + 1].y - (tangent[index + 1] * dx[index]) / 3;
    path += ` C ${x1} ${y1} ${x2} ${y2} ${points[index + 1].x} ${points[index + 1].y}`;
  }
  return path;
}

function areaPath(points: Array<{ x: number; y: number }>, baselineY: number): string {
  if (points.length === 0) return "";
  const line = monotonePath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
}

function seriesPoints(
  values: number[],
  min: number,
  max: number,
  rightPad = PAD_R,
): Array<{ x: number; y: number }> {
  return values.map((value, index) => ({
    x: xFor(index, values.length, rightPad),
    y: yFor(value, min, max),
  }));
}

function LineChartCard({ chart }: { chart: ChartModel }) {
  const [hover, setHover] = useState<number | null>(null);
  const usdSeries = chart.series.filter((item) => item.kind === "usd");
  const pctSeries = chart.series.filter((item) => item.kind === "pct");
  const usdBounds = useMemo(() => bounds(usdSeries.flatMap((item) => item.values)), [usdSeries]);
  const pctScale = useMemo(() => pctBounds(pctSeries.flatMap((item) => item.values)), [pctSeries]);
  const active = hover ?? chart.months.length - 1;
  const zeroY = yFor(0, usdBounds.min, usdBounds.max);
  const rightPad = pctSeries.length > 0 ? 34 : PAD_R;
  const plotRight = WIDTH - rightPad;
  const fillSeries = chart.series.find((item) => item.fill) ?? usdSeries[0];
  const fillPoints = fillSeries
    ? seriesPoints(
        fillSeries.values,
        fillSeries.kind === "pct" ? pctScale.min : usdBounds.min,
        fillSeries.kind === "pct" ? pctScale.max : usdBounds.max,
        rightPad,
      )
    : [];

  function onMove(event: MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * WIDTH;
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    for (let index = 0; index < chart.months.length; index += 1) {
      const distance = Math.abs(xFor(index, chart.months.length, rightPad) - x);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    }
    setHover(nearest);
  }

  const tooltipLeft = `${(xFor(active, chart.months.length, rightPad) / WIDTH) * 100}%`;
  const tooltipShift = active > chart.months.length / 2 ? "translateX(calc(-100% - 10px))" : "translateX(10px)";

  return (
    <article className="chart-card line-chart-card" data-funds-graph={chart.id} data-empty={chart.empty ? "true" : "false"}>
      <div className="chart-head">
        <h3>{chart.title}</h3>
        {chart.empty ? <p className="line-chart-note">Pre-launch baseline</p> : null}
        <div className="chart-inline-legend line-chart-legend">
          {chart.series.map((item) => (
            <span className="chart-inline-metric" key={item.key}>
              <span className="chart-inline-dot" style={{ background: item.color }} />
              <span className="chart-inline-label">{item.label}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="line-chart">
        <svg
          className="chart-svg line-chart-svg"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`${chart.title} by month`}
          data-chart-svg={chart.id}
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id={`fill-${chart.id}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={fillSeries?.color ?? "var(--chart-1)"} stopOpacity="0.28" />
              <stop offset="100%" stopColor={fillSeries?.color ?? "var(--chart-1)"} stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks(usdBounds.min, usdBounds.max).map((tick) => {
            const y = yFor(tick, usdBounds.min, usdBounds.max);
            return (
              <g key={`usd-${tick}`}>
                <line x1={PAD_L} x2={plotRight} y1={y} y2={y} className="line-chart-grid" />
                <text x={PAD_L - 6} y={y + 3} textAnchor="end" className="chart-axis line-chart-axis">
                  {formatAxisUsd(tick)}
                </text>
              </g>
            );
          })}
          {pctSeries.length > 0
            ? ticks(pctScale.min, pctScale.max).map((tick) => {
                const y = yFor(tick, pctScale.min, pctScale.max);
                return (
                  <text key={`pct-${tick}`} x={WIDTH - 4} y={y + 3} textAnchor="end" className="chart-axis line-chart-axis">
                    {formatAxisPct(tick)}
                  </text>
                );
              })
            : null}
          <line x1={PAD_L} x2={plotRight} y1={zeroY} y2={zeroY} className="chart-zero" />
          {fillPoints.length > 0 ? <path d={areaPath(fillPoints, zeroY)} fill={`url(#fill-${chart.id})`} /> : null}
          {chart.series.map((item) => {
            const scale = item.kind === "pct" ? pctScale : usdBounds;
            const points = seriesPoints(item.values, scale.min, scale.max, rightPad);
            return (
              <g key={item.key}>
                <path
                  d={monotonePath(points)}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {points.map((point, index) => (
                  <circle
                    key={`${item.key}-${chart.months[index]}`}
                    cx={point.x}
                    cy={point.y}
                    r={hover === index || chart.months.length === 1 ? 3.2 : 2.2}
                    fill={item.color}
                  />
                ))}
              </g>
            );
          })}
          {hover !== null ? (
            <line
              x1={xFor(hover, chart.months.length, rightPad)}
              x2={xFor(hover, chart.months.length, rightPad)}
              y1={PAD_T}
              y2={HEIGHT - PAD_B}
              className="chart-crosshair"
            />
          ) : null}
          {chart.months.map((month, index) => (
            <text
              key={month}
              x={xFor(index, chart.months.length, rightPad)}
              y={HEIGHT - 8}
              textAnchor="middle"
              className="chart-axis line-chart-axis"
            >
              {chart.months.length > 6 && index % 2 === 1 ? "" : shortMonth(month)}
            </text>
          ))}
        </svg>
        {hover !== null ? (
          <div className="line-chart-tooltip" style={{ left: tooltipLeft, transform: tooltipShift }}>
            <strong>{formatMonthLabel(chart.months[active])}</strong>
            {chart.series.map((item) => (
              <span key={item.key}>
                <i style={{ background: item.color }} />
                {item.label}
                <b className="num">
                  {item.kind === "pct" ? `${(item.values[active] / 100).toFixed(2)}%` : formatUsdString(centsToUsdSafe(item.values[active]))}
                </b>
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

function centsToUsdSafe(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const dollars = Math.floor(abs / 100);
  const remainder = abs % 100;
  return `${negative ? "-" : ""}${dollars}.${String(remainder).padStart(2, "0")}`;
}

export function FundsCharts({
  cashFlow,
  margin,
}: {
  cashFlow: CashFlowPoint[];
  margin: MarginPoint[];
}) {
  const cashPoints = visibleCash(cashFlow);
  const marginPoints = visibleMargin(margin);
  const months = monthUnion(cashPoints, marginPoints);
  const cashMap = cashByMonth(cashPoints);
  const marginMap = marginByMonth(marginPoints);

  const cashChart: ChartModel = {
    id: "cash-flow",
    title: "Cash flow",
    months,
    empty: allZero(
      months.flatMap((month) => {
        const point = cashMap.get(month) ?? baselineCashFlow(month);
        return [usdToCents(point.cash_in_usd), usdToCents(point.cash_out_usd), usdToCents(point.net_cash_usd), usdToCents(point.ending_cash_usd)];
      }),
    ),
    series: [
      {
        key: "cash_in_usd",
        label: "Money in",
        color: "var(--chart-1)",
        kind: "usd",
        fill: true,
        values: months.map((month) => usdToCents((cashMap.get(month) ?? baselineCashFlow(month)).cash_in_usd)),
      },
      {
        key: "cash_out_usd",
        label: "Money out",
        color: "var(--chart-negative)",
        kind: "usd",
        values: months.map((month) => usdToCents((cashMap.get(month) ?? baselineCashFlow(month)).cash_out_usd)),
      },
      {
        key: "net_cash_usd",
        label: "Net cash",
        color: "var(--chart-4)",
        kind: "usd",
        values: months.map((month) => usdToCents((cashMap.get(month) ?? baselineCashFlow(month)).net_cash_usd)),
      },
      {
        key: "ending_cash_usd",
        label: "Closing balance",
        color: "var(--chart-2)",
        kind: "usd",
        values: months.map((month) => usdToCents((cashMap.get(month) ?? baselineCashFlow(month)).ending_cash_usd)),
      },
    ],
  };

  const marginChart: ChartModel = {
    id: "margin",
    title: "Margin and SDE",
    months,
    empty: allZero(
      months.flatMap((month) => {
        const point = marginMap.get(month) ?? baselineMargin(month);
        return [
          usdToCents(point.gross_revenue_usd),
          usdToCents(point.sde_usd),
          usdToCents(point.sde_margin_pct),
          usdToCents(point.recurring_pct),
        ];
      }),
    ),
    series: [
      {
        key: "gross_revenue_usd",
        label: "Gross revenue",
        color: "var(--chart-1)",
        kind: "usd",
        fill: true,
        values: months.map((month) => usdToCents((marginMap.get(month) ?? baselineMargin(month)).gross_revenue_usd)),
      },
      {
        key: "sde_usd",
        label: "Owner earnings",
        color: "var(--chart-4)",
        kind: "usd",
        values: months.map((month) => usdToCents((marginMap.get(month) ?? baselineMargin(month)).sde_usd)),
      },
      {
        key: "sde_margin_pct",
        label: "SDE margin",
        color: "var(--chart-2)",
        kind: "pct",
        values: months.map((month) => usdToCents((marginMap.get(month) ?? baselineMargin(month)).sde_margin_pct)),
      },
      {
        key: "recurring_pct",
        label: "Recurring share",
        color: "var(--chart-3)",
        kind: "pct",
        values: months.map((month) => usdToCents((marginMap.get(month) ?? baselineMargin(month)).recurring_pct)),
      },
    ],
  };

  const revenueChart: ChartModel = {
    id: "mrr-revenue",
    title: "MRR and revenue",
    months,
    empty: allZero(
      months.flatMap((month) => [
        usdToCents((cashMap.get(month) ?? baselineCashFlow(month)).mrr_usd),
        usdToCents((marginMap.get(month) ?? baselineMargin(month)).gross_revenue_usd),
      ]),
    ),
    series: [
      {
        key: "mrr_usd",
        label: "MRR",
        color: "var(--chart-4)",
        kind: "usd",
        fill: true,
        values: months.map((month) => usdToCents((cashMap.get(month) ?? baselineCashFlow(month)).mrr_usd)),
      },
      {
        key: "gross_revenue_usd",
        label: "Gross revenue",
        color: "var(--chart-1)",
        kind: "usd",
        values: months.map((month) => usdToCents((marginMap.get(month) ?? baselineMargin(month)).gross_revenue_usd)),
      },
    ],
  };

  return (
    <div className="chart-grid chart-grid-funds line-chart-row">
      <LineChartCard chart={cashChart} />
      <LineChartCard chart={marginChart} />
      <LineChartCard chart={revenueChart} />
    </div>
  );
}
