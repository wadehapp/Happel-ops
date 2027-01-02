export const ALLOWED_VENTURES = [
  "happel_digital",
  "parcelmark",
  "deadstock",
  "artex_deal_systems",
  "shared_ops",
] as const;

export type FinanceVenture = (typeof ALLOWED_VENTURES)[number];

export type SdeRollup = {
  gross_revenue_usd: string;
  recurring_revenue_usd: string;
  recurring_pct: string;
  cogs_usd: string;
  operating_expenses_usd: string;
  sde_usd: string;
  sde_margin_pct: string;
  audit_status: string;
  concentration_flag: string;
  months_logged?: number;
};

export type StripeBalance = {
  available_usd: string;
  pending_usd: string;
  total_stripe_usd: string;
};

export type StripeMetrics = {
  settled_deposits_usd: string;
  settled_setup_final_usd: string;
  active_care_plan_mrr_usd: string;
  active_care_plan_clients: number;
  stripe_fees_mtd_usd: string;
  open_disputes_count: number;
  open_disputes_usd: string;
  pending_ach_usd: string;
  pending_ach_count: number;
};

export type SettledTransaction = {
  payment_intent_id: string;
  invoice_id: string;
  created_utc: string;
  venture: FinanceVenture;
  tier: string;
  revenue_type: string;
  gross_usd: string;
  fee_usd: string;
  net_usd: string;
  payment_method: string;
  status: string;
  customer_business_name?: string;
  customer_phone?: string;
  balance_transaction_id?: string | null;
  payment_stage?: string | null;
};

export type StripeLive = {
  account_id: string;
  synced_at_utc: string | null;
  charges_enabled: boolean;
  payouts_enabled: boolean;
  external_accounts_count: number;
  payout_bank_last4: string;
  balance: StripeBalance;
  metrics: StripeMetrics;
  recent_transactions: SettledTransaction[];
};

export type CashFlowPoint = {
  month: string;
  cash_in_usd: string;
  cash_out_usd: string;
  net_cash_usd: string;
  ending_cash_usd: string;
  mrr_usd: string;
};

export type MarginPoint = {
  month: string;
  gross_revenue_usd: string;
  sde_usd: string;
  sde_margin_pct: string;
  recurring_pct: string;
};

export type BurnAndRunway = {
  monthly_fixed_burn_usd: string;
  net_cash_balance_usd: string;
  runway_months: string;
  gcp_trial_expires_date: string;
};

export type FundsGraphs = {
  cash_flow_series: CashFlowPoint[];
  margin_series: MarginPoint[];
  burn_and_runway: BurnAndRunway;
};

export type MonthlyRollup = {
  month: string;
  venture: FinanceVenture;
  gross_revenue: string;
  unearned_advances: string;
  recurring_revenue: string;
  recurring_pct: string;
  cogs: string;
  gross_profit: string;
  gross_margin_pct: string;
  operating_expenses: string;
  net_operating_income: string;
  verified_addbacks: string;
  sde: string;
  sde_margin_pct: string;
  top_client_share_pct: string;
  concentration_flag: string;
  reconciled_pct: string;
  audit_status: string;
};

export type FinanceSnapshot = {
  schema_version: string;
  generated_at_utc: string | null;
  stripe_live: StripeLive;
  portfolio_totals: SdeRollup;
  by_venture: Record<FinanceVenture, SdeRollup>;
  funds_graphs: FundsGraphs;
  monthly_rollups: MonthlyRollup[];
  dry_run_tag: string | null;
};

export function baselineMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

export function baselineCashFlow(month = baselineMonth()): CashFlowPoint {
  return {
    month,
    cash_in_usd: ZERO_USD,
    cash_out_usd: ZERO_USD,
    net_cash_usd: ZERO_USD,
    ending_cash_usd: ZERO_USD,
    mrr_usd: ZERO_USD,
  };
}

export function baselineMargin(month = baselineMonth()): MarginPoint {
  return {
    month,
    gross_revenue_usd: ZERO_USD,
    sde_usd: ZERO_USD,
    sde_margin_pct: ZERO_USD,
    recurring_pct: ZERO_USD,
  };
}

export function recomputePendingAch(snapshot: FinanceSnapshot): FinanceSnapshot {
  const pending = snapshot.stripe_live.recent_transactions.filter((row) => row.status === "processing");
  const cents = pending.reduce((sum, row) => {
    const negative = row.gross_usd.startsWith("-");
    const raw = negative ? row.gross_usd.slice(1) : row.gross_usd;
    const [dollars, fraction] = raw.split(".");
    const value = BigInt(dollars || "0") * 100n + BigInt(fraction || "0");
    return sum + (negative ? -value : value);
  }, 0n);
  const negative = cents < 0n;
  const abs = negative ? -cents : cents;
  snapshot.stripe_live.metrics.pending_ach_usd = `${negative ? "-" : ""}${abs / 100n}.${(abs % 100n).toString().padStart(2, "0")}`;
  snapshot.stripe_live.metrics.pending_ach_count = pending.length;
  return snapshot;
}

export function withVisibleFundsGraphs(snapshot: FinanceSnapshot): FinanceSnapshot {
  const month = snapshot.funds_graphs.cash_flow_series[0]?.month
    || snapshot.funds_graphs.margin_series[0]?.month
    || snapshot.monthly_rollups[0]?.month
    || baselineMonth();
  return {
    ...snapshot,
    funds_graphs: {
      cash_flow_series:
        snapshot.funds_graphs.cash_flow_series.length > 0
          ? snapshot.funds_graphs.cash_flow_series
          : [baselineCashFlow(month)],
      margin_series:
        snapshot.funds_graphs.margin_series.length > 0
          ? snapshot.funds_graphs.margin_series
          : [baselineMargin(month)],
      burn_and_runway: snapshot.funds_graphs.burn_and_runway,
    },
  };
}

export const ZERO_USD = "0.00";
export const GCP_TRIAL_EXPIRES_DATE = "2027-03-25";

export function emptySdeRollup(): SdeRollup {
  return {
    gross_revenue_usd: ZERO_USD,
    recurring_revenue_usd: ZERO_USD,
    recurring_pct: ZERO_USD,
    cogs_usd: ZERO_USD,
    operating_expenses_usd: ZERO_USD,
    sde_usd: ZERO_USD,
    sde_margin_pct: ZERO_USD,
    audit_status: "pre_launch",
    concentration_flag: "none",
  };
}

export function emptyFinanceSnapshot(): FinanceSnapshot {
  const byVenture = Object.fromEntries(ALLOWED_VENTURES.map((venture) => [venture, emptySdeRollup()])) as Record<
    FinanceVenture,
    SdeRollup
  >;
  const month = baselineMonth();
  return {
    schema_version: "2.0",
    generated_at_utc: null,
    stripe_live: {
      account_id: "",
      synced_at_utc: null,
      charges_enabled: false,
      payouts_enabled: false,
      external_accounts_count: 0,
      payout_bank_last4: "",
      balance: {
        available_usd: ZERO_USD,
        pending_usd: ZERO_USD,
        total_stripe_usd: ZERO_USD,
      },
      metrics: {
        settled_deposits_usd: ZERO_USD,
        settled_setup_final_usd: ZERO_USD,
        active_care_plan_mrr_usd: ZERO_USD,
        active_care_plan_clients: 0,
        stripe_fees_mtd_usd: ZERO_USD,
        open_disputes_count: 0,
        open_disputes_usd: ZERO_USD,
        pending_ach_usd: ZERO_USD,
        pending_ach_count: 0,
      },
      recent_transactions: [],
    },
    portfolio_totals: emptySdeRollup(),
    by_venture: byVenture,
    funds_graphs: {
      cash_flow_series: [baselineCashFlow(month)],
      margin_series: [baselineMargin(month)],
      burn_and_runway: {
        monthly_fixed_burn_usd: ZERO_USD,
        net_cash_balance_usd: ZERO_USD,
        runway_months: ZERO_USD,
        gcp_trial_expires_date: GCP_TRIAL_EXPIRES_DATE,
      },
    },
    monthly_rollups: [],
    dry_run_tag: null,
  };
}
