import {
  ALLOWED_VENTURES,
  emptyFinanceSnapshot,
  emptySdeRollup,
  GCP_TRIAL_EXPIRES_DATE,
  type BurnAndRunway,
  type CashFlowPoint,
  type FinanceSnapshot,
  type FinanceVenture,
  type MarginPoint,
  type MonthlyRollup,
  type SdeRollup,
  type SettledTransaction,
  type StripeLive,
} from "./finance-types";
import { isUsdString } from "./usd";

const VENTURE_SET = new Set<string>(ALLOWED_VENTURES);
const PCT_PATTERN = /^-?\d+\.\d{2}$/;
const MONTH_PATTERN = /^\d{4}-\d{2}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class FinanceValidationError extends Error {
  status = 400;
  constructor(message: string) {
    super(message);
    this.name = "FinanceValidationError";
  }
}

function fail(message: string): never {
  throw new FinanceValidationError(message);
}

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail(`${label} must be an object`);
  return value as Record<string, unknown>;
}

function usd(value: unknown, label: string): string {
  if (!isUsdString(value)) fail(`${label} must be a 2-decimal USD string`);
  return value;
}

function usdOr(value: unknown, label: string, fallback = "0.00"): string {
  if (value === undefined || value === null || value === "") return fallback;
  return usd(value, label);
}

function pct(value: unknown, label: string): string {
  if (typeof value !== "string" || !PCT_PATTERN.test(value)) fail(`${label} must be a 2-decimal string`);
  return value;
}

function pctOr(value: unknown, label: string, fallback = "0.00"): string {
  if (value === undefined || value === null || value === "") return fallback;
  return pct(value, label);
}

function text(value: unknown, label: string, allowEmpty = true): string {
  if (typeof value !== "string") fail(`${label} must be a string`);
  if (!allowEmpty && !value.trim()) fail(`${label} is required`);
  return value;
}

function optionalNullableString(value: unknown, label: string): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") fail(`${label} must be a string or null`);
  return value;
}

function bool(value: unknown, label: string): boolean {
  if (typeof value !== "boolean") fail(`${label} must be a boolean`);
  return value;
}

function int(value: unknown, label: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    fail(`${label} must be a non-negative integer`);
  }
  return value;
}

function venture(value: unknown, label: string): FinanceVenture {
  if (typeof value !== "string" || !VENTURE_SET.has(value)) {
    fail(`${label} must be one of ${ALLOWED_VENTURES.join(", ")}`);
  }
  return value as FinanceVenture;
}

function parseSde(value: unknown, label: string): SdeRollup {
  const row = asRecord(value, label);
  const flag = row.concentration_flag;
  if (flag !== undefined && typeof flag !== "string" && typeof flag !== "boolean") {
    fail(`${label}.concentration_flag must be a string or boolean`);
  }
  const months = row.months_logged;
  if (months !== undefined && (typeof months !== "number" || !Number.isInteger(months) || months < 0)) {
    fail(`${label}.months_logged must be a non-negative integer`);
  }
  return {
    gross_revenue_usd: usd(row.gross_revenue_usd, `${label}.gross_revenue_usd`),
    recurring_revenue_usd: usd(row.recurring_revenue_usd, `${label}.recurring_revenue_usd`),
    recurring_pct: pctOr(row.recurring_pct, `${label}.recurring_pct`),
    cogs_usd: usdOr(row.cogs_usd, `${label}.cogs_usd`),
    operating_expenses_usd: usdOr(row.operating_expenses_usd, `${label}.operating_expenses_usd`),
    sde_usd: usd(row.sde_usd, `${label}.sde_usd`),
    sde_margin_pct: pctOr(row.sde_margin_pct, `${label}.sde_margin_pct`),
    audit_status: text(row.audit_status, `${label}.audit_status`),
    concentration_flag: typeof flag === "boolean" ? (flag ? "true" : "false") : typeof flag === "string" ? flag : "none",
    months_logged: typeof months === "number" ? months : undefined,
  };
}

function parseTransaction(value: unknown, index: number): SettledTransaction {
  const row = asRecord(value, `recent_transactions[${index}]`);
  const paymentIntent = text(row.payment_intent_id, `recent_transactions[${index}].payment_intent_id`);
  const invoiceId = text(row.invoice_id, `recent_transactions[${index}].invoice_id`);
  if (!paymentIntent && !invoiceId) {
    fail(`recent_transactions[${index}] needs payment_intent_id or invoice_id`);
  }
  return {
    payment_intent_id: paymentIntent,
    invoice_id: invoiceId,
    created_utc: text(row.created_utc, `recent_transactions[${index}].created_utc`, false),
    venture: venture(row.venture, `recent_transactions[${index}].venture`),
    tier: text(row.tier, `recent_transactions[${index}].tier`),
    revenue_type: text(row.revenue_type, `recent_transactions[${index}].revenue_type`),
    gross_usd: usd(row.gross_usd, `recent_transactions[${index}].gross_usd`),
    fee_usd: usd(row.fee_usd, `recent_transactions[${index}].fee_usd`),
    net_usd: usd(row.net_usd, `recent_transactions[${index}].net_usd`),
    payment_method: text(row.payment_method, `recent_transactions[${index}].payment_method`),
    status: text(row.status, `recent_transactions[${index}].status`),
    customer_business_name:
      typeof row.customer_business_name === "string" ? row.customer_business_name : undefined,
    customer_phone: typeof row.customer_phone === "string" ? row.customer_phone : undefined,
    balance_transaction_id: optionalNullableString(
      row.balance_transaction_id,
      `recent_transactions[${index}].balance_transaction_id`,
    ),
    payment_stage: optionalNullableString(row.payment_stage, `recent_transactions[${index}].payment_stage`),
  };
}

function dedupeTransactions(rows: SettledTransaction[]): SettledTransaction[] {
  const seenPayments = new Set<string>();
  const seenInvoices = new Set<string>();
  const unique: SettledTransaction[] = [];
  for (const row of rows) {
    const paymentKey = row.payment_intent_id.trim();
    const invoiceKey = row.invoice_id.trim();
    if (paymentKey && seenPayments.has(paymentKey)) continue;
    if (invoiceKey && seenInvoices.has(invoiceKey)) continue;
    if (paymentKey) seenPayments.add(paymentKey);
    if (invoiceKey) seenInvoices.add(invoiceKey);
    unique.push(row);
  }
  return unique;
}

function parseStripeLive(value: unknown): StripeLive {
  const row = asRecord(value, "stripe_live");
  const balance = asRecord(row.balance, "stripe_live.balance");
  const metrics = asRecord(row.metrics, "stripe_live.metrics");
  if (!Array.isArray(row.recent_transactions)) fail("stripe_live.recent_transactions must be an array");
  const synced = row.synced_at_utc;
  if (synced !== null && typeof synced !== "string") fail("stripe_live.synced_at_utc must be a string or null");
  return {
    account_id: text(row.account_id, "stripe_live.account_id"),
    synced_at_utc: synced,
    charges_enabled: bool(row.charges_enabled, "stripe_live.charges_enabled"),
    payouts_enabled: bool(row.payouts_enabled, "stripe_live.payouts_enabled"),
    external_accounts_count: int(row.external_accounts_count, "stripe_live.external_accounts_count"),
    payout_bank_last4: typeof row.payout_bank_last4 === "string" ? row.payout_bank_last4 : "",
    balance: {
      available_usd: usd(balance.available_usd, "stripe_live.balance.available_usd"),
      pending_usd: usd(balance.pending_usd, "stripe_live.balance.pending_usd"),
      total_stripe_usd: usd(balance.total_stripe_usd, "stripe_live.balance.total_stripe_usd"),
    },
    metrics: {
      settled_deposits_usd: usd(metrics.settled_deposits_usd, "stripe_live.metrics.settled_deposits_usd"),
      settled_setup_final_usd: usd(metrics.settled_setup_final_usd, "stripe_live.metrics.settled_setup_final_usd"),
      active_care_plan_mrr_usd: usd(metrics.active_care_plan_mrr_usd, "stripe_live.metrics.active_care_plan_mrr_usd"),
      active_care_plan_clients: int(metrics.active_care_plan_clients, "stripe_live.metrics.active_care_plan_clients"),
      stripe_fees_mtd_usd: usd(metrics.stripe_fees_mtd_usd, "stripe_live.metrics.stripe_fees_mtd_usd"),
      open_disputes_count: int(metrics.open_disputes_count, "stripe_live.metrics.open_disputes_count"),
      open_disputes_usd: usd(metrics.open_disputes_usd, "stripe_live.metrics.open_disputes_usd"),
      pending_ach_usd: usdOr(metrics.pending_ach_usd, "stripe_live.metrics.pending_ach_usd"),
      pending_ach_count:
        metrics.pending_ach_count === undefined || metrics.pending_ach_count === null
          ? 0
          : int(metrics.pending_ach_count, "stripe_live.metrics.pending_ach_count"),
    },
    recent_transactions: dedupeTransactions(row.recent_transactions.map(parseTransaction)),
  };
}

function parseCashFlow(value: unknown, index: number): CashFlowPoint {
  const row = asRecord(value, `cash_flow_series[${index}]`);
  const month = text(row.month, `cash_flow_series[${index}].month`, false);
  if (!MONTH_PATTERN.test(month)) fail(`cash_flow_series[${index}].month must be YYYY-MM`);
  return {
    month,
    cash_in_usd: usd(row.cash_in_usd, `cash_flow_series[${index}].cash_in_usd`),
    cash_out_usd: usd(row.cash_out_usd, `cash_flow_series[${index}].cash_out_usd`),
    net_cash_usd: usd(row.net_cash_usd, `cash_flow_series[${index}].net_cash_usd`),
    ending_cash_usd: usd(row.ending_cash_usd, `cash_flow_series[${index}].ending_cash_usd`),
    mrr_usd: usd(row.mrr_usd, `cash_flow_series[${index}].mrr_usd`),
  };
}

function parseMargin(value: unknown, index: number): MarginPoint {
  const row = asRecord(value, `margin_series[${index}]`);
  const month = text(row.month, `margin_series[${index}].month`, false);
  if (!MONTH_PATTERN.test(month)) fail(`margin_series[${index}].month must be YYYY-MM`);
  return {
    month,
    gross_revenue_usd: usd(row.gross_revenue_usd, `margin_series[${index}].gross_revenue_usd`),
    sde_usd: usd(row.sde_usd, `margin_series[${index}].sde_usd`),
    sde_margin_pct: pct(row.sde_margin_pct, `margin_series[${index}].sde_margin_pct`),
    recurring_pct: pct(row.recurring_pct, `margin_series[${index}].recurring_pct`),
  };
}

function parseBurn(value: unknown): BurnAndRunway {
  const row = asRecord(value, "burn_and_runway");
  const expiry = text(row.gcp_trial_expires_date, "burn_and_runway.gcp_trial_expires_date", false);
  if (!DATE_PATTERN.test(expiry)) fail("burn_and_runway.gcp_trial_expires_date must be YYYY-MM-DD");
  return {
    monthly_fixed_burn_usd: usd(row.monthly_fixed_burn_usd, "burn_and_runway.monthly_fixed_burn_usd"),
    net_cash_balance_usd: usd(row.net_cash_balance_usd, "burn_and_runway.net_cash_balance_usd"),
    runway_months: pct(row.runway_months, "burn_and_runway.runway_months"),
    gcp_trial_expires_date: expiry || GCP_TRIAL_EXPIRES_DATE,
  };
}

function parseByVenture(value: unknown): Record<FinanceVenture, SdeRollup> {
  const row = asRecord(value, "by_venture");
  for (const key of Object.keys(row)) {
    if (!VENTURE_SET.has(key)) fail(`unknown venture: ${key}`);
  }
  const parsed = {} as Record<FinanceVenture, SdeRollup>;
  for (const key of ALLOWED_VENTURES) {
    parsed[key] = row[key] === undefined ? emptySdeRollup() : parseSde(row[key], `by_venture.${key}`);
  }
  return parsed;
}

function parseMonthlyRollup(value: unknown, index: number): MonthlyRollup {
  const row = asRecord(value, `monthly_rollups[${index}]`);
  const month = text(row.month, `monthly_rollups[${index}].month`, false);
  if (!MONTH_PATTERN.test(month)) fail(`monthly_rollups[${index}].month must be YYYY-MM`);
  const flag = row.concentration_flag;
  return {
    month,
    venture: venture(row.venture, `monthly_rollups[${index}].venture`),
    gross_revenue: usd(row.gross_revenue, `monthly_rollups[${index}].gross_revenue`),
    unearned_advances: usdOr(row.unearned_advances, `monthly_rollups[${index}].unearned_advances`),
    recurring_revenue: usd(row.recurring_revenue, `monthly_rollups[${index}].recurring_revenue`),
    recurring_pct: pct(row.recurring_pct, `monthly_rollups[${index}].recurring_pct`),
    cogs: usd(row.cogs, `monthly_rollups[${index}].cogs`),
    gross_profit: usd(row.gross_profit, `monthly_rollups[${index}].gross_profit`),
    gross_margin_pct: pct(row.gross_margin_pct, `monthly_rollups[${index}].gross_margin_pct`),
    operating_expenses: usd(row.operating_expenses, `monthly_rollups[${index}].operating_expenses`),
    net_operating_income: usd(row.net_operating_income, `monthly_rollups[${index}].net_operating_income`),
    verified_addbacks: usd(row.verified_addbacks, `monthly_rollups[${index}].verified_addbacks`),
    sde: usd(row.sde, `monthly_rollups[${index}].sde`),
    sde_margin_pct: pct(row.sde_margin_pct, `monthly_rollups[${index}].sde_margin_pct`),
    top_client_share_pct: pct(row.top_client_share_pct, `monthly_rollups[${index}].top_client_share_pct`),
    concentration_flag: typeof flag === "string" ? flag : "OK",
    reconciled_pct: pct(row.reconciled_pct, `monthly_rollups[${index}].reconciled_pct`),
    audit_status: text(row.audit_status, `monthly_rollups[${index}].audit_status`),
  };
}

function parseDryRunTag(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") fail("dry_run_tag must be a string or null");
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export function parseFinanceSnapshot(input: unknown): FinanceSnapshot {
  const row = asRecord(input, "payload");
  if (!Array.isArray(asRecord(row.funds_graphs, "funds_graphs").cash_flow_series)) {
    fail("funds_graphs.cash_flow_series must be an array");
  }
  if (!Array.isArray(asRecord(row.funds_graphs, "funds_graphs").margin_series)) {
    fail("funds_graphs.margin_series must be an array");
  }
  const graphs = asRecord(row.funds_graphs, "funds_graphs");
  const rollups = row.monthly_rollups === undefined ? [] : row.monthly_rollups;
  if (!Array.isArray(rollups)) fail("monthly_rollups must be an array");
  const generated = row.generated_at_utc;
  if (generated !== undefined && generated !== null && typeof generated !== "string") {
    fail("generated_at_utc must be a string or null");
  }
  return {
    schema_version: typeof row.schema_version === "string" ? row.schema_version : "2.0",
    generated_at_utc: typeof generated === "string" ? generated : null,
    stripe_live: parseStripeLive(row.stripe_live),
    portfolio_totals: parseSde(row.portfolio_totals, "portfolio_totals"),
    by_venture: parseByVenture(row.by_venture),
    funds_graphs: {
      cash_flow_series: (graphs.cash_flow_series as unknown[]).map(parseCashFlow),
      margin_series: (graphs.margin_series as unknown[]).map(parseMargin),
      burn_and_runway: parseBurn(graphs.burn_and_runway),
    },
    monthly_rollups: rollups.map(parseMonthlyRollup),
    dry_run_tag: parseDryRunTag(row.dry_run_tag),
  };
}

export function isCleanZeroSnapshot(snapshot: FinanceSnapshot): boolean {
  const empty = emptyFinanceSnapshot();
  return (
    snapshot.dry_run_tag === null &&
    snapshot.stripe_live.recent_transactions.length === 0 &&
    snapshot.stripe_live.metrics.pending_ach_count === 0 &&
    snapshot.stripe_live.metrics.pending_ach_usd === "0.00" &&
    snapshot.stripe_live.balance.available_usd === empty.stripe_live.balance.available_usd &&
    snapshot.stripe_live.balance.pending_usd === empty.stripe_live.balance.pending_usd &&
    snapshot.stripe_live.balance.total_stripe_usd === empty.stripe_live.balance.total_stripe_usd &&
    snapshot.portfolio_totals.gross_revenue_usd === empty.portfolio_totals.gross_revenue_usd &&
    snapshot.portfolio_totals.sde_usd === empty.portfolio_totals.sde_usd &&
    snapshot.funds_graphs.cash_flow_series.every(
      (point) =>
        point.cash_in_usd === "0.00" &&
        point.cash_out_usd === "0.00" &&
        point.net_cash_usd === "0.00" &&
        point.ending_cash_usd === "0.00" &&
        point.mrr_usd === "0.00",
    ) &&
    snapshot.funds_graphs.margin_series.every(
      (point) => point.gross_revenue_usd === "0.00" && point.sde_usd === "0.00",
    )
  );
}
