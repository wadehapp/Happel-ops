import { withTransaction, type SqlFn } from "./db";
import {
  emptyFinanceSnapshot,
  recomputePendingAch,
  type FinanceSnapshot,
  type FinanceVenture,
  type SettledTransaction,
} from "./finance-types";
import { parseFinanceSnapshot } from "./finance-validate";
import { resolveBalanceTransaction, type BalanceFee } from "./stripe-balance";
import { applyDepositGate } from "./stripe-deposit-gate";
import { closeDealAfterFinalPayment } from "./stripe-final-payment";
import { addUsd, asCentsBig, centsBigToUsd, pctFromCents, usdToCentsBig } from "./usd";

const CARE_PLAN_PRICE = "price_1UqczlCB0SVsvppdFdkBiWiP";
const CARE_PLAN_LINK = "plink_1Uqd0ECB0SVsvppdgamo7qt3";
const CARE_PLAN_CENTS = 9000n;
const DEFAULT_ACCOUNT = "acct_1UqcYrCB0SVsvppd";

type CatalogEntry = {
  priceId: string;
  amountCents: bigint;
  tier: string;
  revenueType: string;
  paymentStage: string;
};

const PRICE_MAP: Record<string, CatalogEntry> = {
  price_1UqczgCB0SVsvppdXs6t7mQ7: {
    priceId: "price_1UqczgCB0SVsvppdXs6t7mQ7",
    amountCents: 75000n,
    tier: "starter",
    revenueType: "deposit_unearned",
    paymentStage: "deposit_50pct",
  },
  price_1UqcziCB0SVsvppdw0aMuGxc: {
    priceId: "price_1UqcziCB0SVsvppdw0aMuGxc",
    amountCents: 100000n,
    tier: "growth",
    revenueType: "deposit_unearned",
    paymentStage: "deposit_50pct",
  },
  price_1UqczjCB0SVsvppdn4FKgagq: {
    priceId: "price_1UqczjCB0SVsvppdn4FKgagq",
    amountCents: 125000n,
    tier: "flagship",
    revenueType: "deposit_unearned",
    paymentStage: "deposit_50pct",
  },
  [CARE_PLAN_PRICE]: {
    priceId: CARE_PLAN_PRICE,
    amountCents: CARE_PLAN_CENTS,
    tier: "care_plan",
    revenueType: "retainer_recurring",
    paymentStage: "care_plan_monthly",
  },
};

const PAYMENT_LINK_MAP: Record<string, CatalogEntry> = {
  plink_1Uqd06CB0SVsvppdto99dVwb: PRICE_MAP.price_1UqczgCB0SVsvppdXs6t7mQ7,
  plink_1Uqd0ACB0SVsvppdU3Q228xn: PRICE_MAP.price_1UqcziCB0SVsvppdw0aMuGxc,
  plink_1Uqd0SCB0SVsvppdv9YzQs4k: PRICE_MAP.price_1UqczjCB0SVsvppdn4FKgagq,
  [CARE_PLAN_LINK]: PRICE_MAP[CARE_PLAN_PRICE],
};

const HANDLED = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
  "payment_intent.processing",
  "payment_intent.succeeded",
  "payment_intent.payment_failed",
  "invoice.paid",
  "charge.updated",
  "charge.dispute.created",
  "charge.dispute.closed",
]);

type StripeEvent = {
  id: string;
  type: string;
  created?: number;
  account?: string;
  livemode?: boolean;
  data?: { object?: Record<string, unknown> };
};

export type WebhookProcessResult =
  | { received: true; duplicate: true }
  | { received: true; ignored: true }
  | { received: true; dry_run: true }
  | { received: true };

type Classification = {
  priceId: string;
  venture: FinanceVenture;
  tier: string;
  revenueType: string;
  paymentStage: string;
  recurring: boolean;
  bookAs: "deposit" | "setup_final" | "retainer" | "ignore";
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function asString(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "id" in value && typeof (value as { id: unknown }).id === "string") {
    return (value as { id: string }).id;
  }
  return "";
}

function metadataOf(object: Record<string, unknown>): Record<string, unknown> {
  return asRecord(object.metadata);
}

function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

function createdUtc(event: StripeEvent, object: Record<string, unknown>): string {
  const created = typeof object.created === "number" ? object.created : event.created;
  if (typeof created === "number" && Number.isFinite(created)) {
    return new Date(created * 1000).toISOString();
  }
  return new Date().toISOString();
}

function priceIdOf(object: Record<string, unknown>): string {
  const meta = asString(metadataOf(object).price_id) || asString(metadataOf(object).price);
  if (meta) return meta;
  const direct = asString(object.price) || asString(asRecord(object.price).id);
  if (direct) return direct;
  const lines = asRecord(object.lines);
  const data = Array.isArray(lines.data) ? lines.data : [];
  const first = asRecord(data[0]);
  const pricing = asRecord(first.pricing);
  const priceDetails = asRecord(pricing.price_details);
  return (
    asString(first.price) ||
    asString(asRecord(first.price).id) ||
    asString(priceDetails.price) ||
    asString(asRecord(priceDetails.price).id)
  );
}

function catalogOf(object: Record<string, unknown>): { priceId: string; mapped: CatalogEntry | undefined } {
  const priceId = priceIdOf(object);
  if (priceId && PRICE_MAP[priceId]) return { priceId, mapped: PRICE_MAP[priceId] };
  const link = asString(object.payment_link);
  const mapped = link ? PAYMENT_LINK_MAP[link] : undefined;
  return { priceId: priceId || mapped?.priceId || "", mapped };
}

function classify(object: Record<string, unknown>, eventType: string): Classification {
  const { priceId, mapped } = catalogOf(object);
  const meta = metadataOf(object);
  const metaStage = asString(meta.payment_stage);
  const stage = metaStage || mapped?.paymentStage || "";
  const revenueType = asString(meta.revenue_type) || mapped?.revenueType || "";
  const subscription = asString(object.subscription);
  const ventureRaw = asString(meta.venture);
  const venture: FinanceVenture =
    ventureRaw === "parcelmark" ||
    ventureRaw === "deadstock" ||
    ventureRaw === "artex_deal_systems" ||
    ventureRaw === "shared_ops"
      ? ventureRaw
      : "happel_digital";

  if (eventType === "invoice.paid") {
    if (stage === "final_50pct" || (!subscription && priceId !== CARE_PLAN_PRICE && mapped?.paymentStage !== "care_plan_monthly")) {
      return {
        priceId,
        venture,
        tier: asString(meta.tier) || mapped?.tier || "standard",
        revenueType: "setup_one_time",
        paymentStage: "final_50pct",
        recurring: false,
        bookAs: "setup_final",
      };
    }
    if (subscription && (priceId === CARE_PLAN_PRICE || mapped?.paymentStage === "care_plan_monthly" || stage === "care_plan_monthly" || stage === "care_monthly")) {
      return {
        priceId: priceId || CARE_PLAN_PRICE,
        venture,
        tier: "care_plan",
        revenueType: "retainer_recurring",
        paymentStage: "care_plan_monthly",
        recurring: true,
        bookAs: "retainer",
      };
    }
    return {
      priceId,
      venture,
      tier: asString(meta.tier) || mapped?.tier || "standard",
      revenueType: revenueType || "setup_one_time",
      paymentStage: stage,
      recurring: false,
      bookAs: "ignore",
    };
  }

  const deposit =
    metaStage === "deposit_50pct" ||
    revenueType === "deposit_unearned" ||
    mapped?.paymentStage === "deposit_50pct";
  const carePlan = mapped?.paymentStage === "care_plan_monthly" || stage === "care_plan_monthly" || stage === "care_monthly";
  return {
    priceId,
    venture,
    tier: mapped?.tier || asString(meta.tier) || "standard",
    revenueType: deposit ? "deposit_unearned" : carePlan ? "retainer_recurring" : revenueType || mapped?.revenueType || "setup_one_time",
    paymentStage: deposit ? "deposit_50pct" : carePlan ? "care_plan_monthly" : stage,
    recurring: carePlan && !deposit,
    bookAs: deposit ? "deposit" : carePlan ? "retainer" : stage === "final_50pct" ? "setup_final" : "deposit",
  };
}

function isDryRun(object: Record<string, unknown>): boolean {
  if (asString(metadataOf(object).dry_run) === "true") return true;
  return object.amount_total === 0 || object.amount_total === "0";
}

function recomputeRollup(row: FinanceSnapshot["portfolio_totals"]): void {
  const gross = usdToCentsBig(row.gross_revenue_usd);
  const recurring = usdToCentsBig(row.recurring_revenue_usd);
  const sde = gross - usdToCentsBig(row.cogs_usd) - usdToCentsBig(row.operating_expenses_usd);
  row.sde_usd = centsBigToUsd(sde);
  row.recurring_pct = pctFromCents(recurring, gross);
  row.sde_margin_pct = pctFromCents(sde, gross);
  if (row.audit_status === "pre_launch" && gross > 0n) row.audit_status = "live";
}

function upsertMonthSeries(snapshot: FinanceSnapshot, amountCents: bigint, recurring: boolean): void {
  const month = currentMonth();
  const cash = snapshot.funds_graphs.cash_flow_series;
  const margin = snapshot.funds_graphs.margin_series;
  let cashPoint = cash.find((point) => point.month === month);
  if (!cashPoint) {
    const previous = cash.at(-1);
    cashPoint = {
      month,
      cash_in_usd: "0.00",
      cash_out_usd: "0.00",
      net_cash_usd: "0.00",
      ending_cash_usd: previous?.ending_cash_usd ?? snapshot.funds_graphs.burn_and_runway.net_cash_balance_usd,
      mrr_usd: snapshot.stripe_live.metrics.active_care_plan_mrr_usd,
    };
    cash.push(cashPoint);
  }
  cashPoint.cash_in_usd = addUsd(cashPoint.cash_in_usd, amountCents);
  const net = usdToCentsBig(cashPoint.cash_in_usd) - usdToCentsBig(cashPoint.cash_out_usd);
  cashPoint.net_cash_usd = centsBigToUsd(net);
  cashPoint.ending_cash_usd = addUsd(cashPoint.ending_cash_usd, amountCents);
  cashPoint.mrr_usd = snapshot.stripe_live.metrics.active_care_plan_mrr_usd;

  let marginPoint = margin.find((point) => point.month === month);
  if (!marginPoint) {
    marginPoint = {
      month,
      gross_revenue_usd: "0.00",
      sde_usd: "0.00",
      sde_margin_pct: "0.00",
      recurring_pct: "0.00",
    };
    margin.push(marginPoint);
  }
  marginPoint.gross_revenue_usd = addUsd(marginPoint.gross_revenue_usd, amountCents);
  marginPoint.sde_usd = addUsd(marginPoint.sde_usd, amountCents);
  const monthGross = usdToCentsBig(marginPoint.gross_revenue_usd);
  const monthSde = usdToCentsBig(marginPoint.sde_usd);
  marginPoint.sde_margin_pct = pctFromCents(monthSde, monthGross);
  if (recurring) {
    const priorRecurring = (usdToCentsBig(marginPoint.recurring_pct) * monthGross) / 10000n;
    marginPoint.recurring_pct = pctFromCents(priorRecurring + amountCents, monthGross);
  } else {
    const priorRecurring = (usdToCentsBig(marginPoint.recurring_pct) * (monthGross - amountCents)) / 10000n;
    marginPoint.recurring_pct = pctFromCents(priorRecurring, monthGross);
  }

  snapshot.funds_graphs.burn_and_runway.net_cash_balance_usd = addUsd(
    snapshot.funds_graphs.burn_and_runway.net_cash_balance_usd,
    amountCents,
  );
}

function findTransactionIndex(snapshot: FinanceSnapshot, paymentIntentId: string, invoiceId: string): number {
  return snapshot.stripe_live.recent_transactions.findIndex(
    (row) =>
      (paymentIntentId && row.payment_intent_id === paymentIntentId) || (invoiceId && row.invoice_id === invoiceId),
  );
}

function writeTransaction(snapshot: FinanceSnapshot, tx: SettledTransaction): void {
  const index = findTransactionIndex(snapshot, tx.payment_intent_id, tx.invoice_id);
  if (index >= 0) {
    const next = [...snapshot.stripe_live.recent_transactions];
    next[index] = { ...next[index], ...tx };
    snapshot.stripe_live.recent_transactions = next;
  } else {
    snapshot.stripe_live.recent_transactions = [tx, ...snapshot.stripe_live.recent_transactions].slice(0, 25);
  }
  recomputePendingAch(snapshot);
}

function feeFields(amountCents: bigint, fee: BalanceFee | null, settled: boolean): { feeCents: bigint; netCents: bigint; balanceTransactionId: string | null } {
  if (!settled || !fee?.id || fee.netCents === null) {
    return { feeCents: 0n, netCents: amountCents, balanceTransactionId: fee?.id || null };
  }
  const feeCents = fee.feeCents;
  const netCents = fee.netCents ?? amountCents - feeCents;
  return { feeCents, netCents, balanceTransactionId: fee.id };
}

function applySettlement(
  snapshot: FinanceSnapshot,
  input: {
    amountCents: bigint;
    fee: BalanceFee | null;
    paymentIntentId: string;
    invoiceId: string;
    venture: FinanceVenture;
    tier: string;
    revenueType: string;
    paymentStage: string;
    paymentMethod: string;
    createdUtc: string;
    recurring: boolean;
    bookAs: Classification["bookAs"];
    customerBusinessName?: string;
    customerPhone?: string;
  },
): void {
  if (input.amountCents === 0n) return;
  const fees = feeFields(input.amountCents, input.fee, true);
  const earned = input.revenueType !== "deposit_unearned";

  snapshot.stripe_live.balance.available_usd = addUsd(snapshot.stripe_live.balance.available_usd, input.amountCents);
  snapshot.stripe_live.balance.total_stripe_usd = addUsd(snapshot.stripe_live.balance.total_stripe_usd, input.amountCents);

  if (input.bookAs === "setup_final") {
    snapshot.stripe_live.metrics.settled_setup_final_usd = addUsd(
      snapshot.stripe_live.metrics.settled_setup_final_usd,
      input.amountCents,
    );
  } else if (input.bookAs === "deposit") {
    snapshot.stripe_live.metrics.settled_deposits_usd = addUsd(
      snapshot.stripe_live.metrics.settled_deposits_usd,
      input.amountCents,
    );
  }

  if (fees.feeCents > 0n) {
    snapshot.stripe_live.metrics.stripe_fees_mtd_usd = addUsd(
      snapshot.stripe_live.metrics.stripe_fees_mtd_usd,
      fees.feeCents,
    );
  }

  if (earned) {
    snapshot.portfolio_totals.gross_revenue_usd = addUsd(snapshot.portfolio_totals.gross_revenue_usd, input.amountCents);
    if (input.recurring) {
      snapshot.portfolio_totals.recurring_revenue_usd = addUsd(
        snapshot.portfolio_totals.recurring_revenue_usd,
        input.amountCents,
      );
    }
    recomputeRollup(snapshot.portfolio_totals);

    const ventureRow = snapshot.by_venture[input.venture];
    ventureRow.gross_revenue_usd = addUsd(ventureRow.gross_revenue_usd, input.amountCents);
    if (input.recurring) {
      ventureRow.recurring_revenue_usd = addUsd(ventureRow.recurring_revenue_usd, input.amountCents);
    }
    recomputeRollup(ventureRow);
    upsertMonthSeries(snapshot, input.amountCents, input.recurring);
  }

  writeTransaction(snapshot, {
    payment_intent_id: input.paymentIntentId,
    invoice_id: input.invoiceId,
    created_utc: input.createdUtc,
    venture: input.venture,
    tier: input.tier,
    revenue_type: input.revenueType,
    gross_usd: centsBigToUsd(input.amountCents),
    fee_usd: centsBigToUsd(fees.feeCents),
    net_usd: centsBigToUsd(fees.netCents),
    payment_method: input.paymentMethod,
    status: "succeeded",
    customer_business_name: input.customerBusinessName,
    customer_phone: input.customerPhone,
    balance_transaction_id: fees.balanceTransactionId,
    payment_stage: input.paymentStage || null,
  });

  snapshot.stripe_live.synced_at_utc = new Date().toISOString();
  snapshot.dry_run_tag = null;
}

function applyFeeUpdate(snapshot: FinanceSnapshot, paymentIntentId: string, invoiceId: string, amountCents: bigint, fee: BalanceFee): void {
  if (!fee.id || fee.netCents === null) return;
  const index = findTransactionIndex(snapshot, paymentIntentId, invoiceId);
  if (index < 0) return;
  const row = snapshot.stripe_live.recent_transactions[index];
  if (row.status !== "succeeded") return;
  const previousFee = usdToCentsBig(row.fee_usd);
  const fees = feeFields(amountCents || usdToCentsBig(row.gross_usd), fee, true);
  if (fees.feeCents > previousFee) {
    snapshot.stripe_live.metrics.stripe_fees_mtd_usd = addUsd(
      snapshot.stripe_live.metrics.stripe_fees_mtd_usd,
      fees.feeCents - previousFee,
    );
  }
  const next = [...snapshot.stripe_live.recent_transactions];
  next[index] = {
    ...row,
    fee_usd: centsBigToUsd(fees.feeCents),
    net_usd: centsBigToUsd(fees.netCents),
    balance_transaction_id: fees.balanceTransactionId,
  };
  snapshot.stripe_live.recent_transactions = next;
}

async function loadSnapshot(tx: SqlFn): Promise<FinanceSnapshot> {
  const rows = await tx<{ payload: FinanceSnapshot | string; dry_run_tag: string | null }>(
    "select payload, dry_run_tag from finance_snapshots order by id desc limit 1",
  );
  if (!rows[0]) return emptyFinanceSnapshot();
  const raw = typeof rows[0].payload === "string" ? JSON.parse(rows[0].payload) : rows[0].payload;
  const snapshot = parseFinanceSnapshot(raw);
  snapshot.dry_run_tag = rows[0].dry_run_tag;
  recomputePendingAch(snapshot);
  return snapshot;
}

async function saveSnapshot(tx: SqlFn, snapshot: FinanceSnapshot): Promise<void> {
  recomputePendingAch(snapshot);
  await tx(
    `insert into finance_snapshots (synced_at_utc, dry_run_tag, account_id, payload)
     values ($1, $2, $3, $4::jsonb)`,
    [
      snapshot.stripe_live.synced_at_utc,
      snapshot.dry_run_tag,
      snapshot.stripe_live.account_id || null,
      JSON.stringify(snapshot),
    ],
  );
}

async function markEvent(tx: SqlFn, eventId: string, status: string, key: string | null): Promise<void> {
  await tx("update stripe_webhook_events set status = $2, stripe_event_key = $3 where event_id = $1", [
    eventId,
    status,
    key,
  ]);
}

async function movementAlreadyBooked(
  tx: SqlFn,
  accountId: string,
  balanceTransactionId: string,
  paymentIntentId: string,
  invoiceId: string,
): Promise<boolean> {
  if (balanceTransactionId) {
    const byBt = await tx<{ id: string }>(
      `select id::text as id from stripe_financial_movements
       where stripe_account_id = $1 and balance_transaction_id = $2 limit 1`,
      [accountId, balanceTransactionId],
    );
    if (byBt.length > 0) return true;
  }
  if (invoiceId) {
    const byInvoice = await tx<{ id: string }>(
      `select id::text as id from stripe_financial_movements
       where stripe_account_id = $1 and invoice_id = $2 limit 1`,
      [accountId, invoiceId],
    );
    if (byInvoice.length > 0) return true;
  }
  if (paymentIntentId && !invoiceId) {
    const byPi = await tx<{ id: string }>(
      `select id::text as id from stripe_financial_movements
       where stripe_account_id = $1 and payment_intent_id = $2
         and (invoice_id is null or invoice_id = '')
       limit 1`,
      [accountId, paymentIntentId],
    );
    if (byPi.length > 0) return true;
  }
  return false;
}

async function recordMovement(
  tx: SqlFn,
  input: {
    accountId: string;
    balanceTransactionId: string;
    paymentIntentId: string;
    invoiceId: string;
    amountCents: bigint;
    feeCents: bigint;
    paymentStage: string;
    revenueType: string;
    tier: string;
    venture: string;
  },
): Promise<void> {
  await tx(
    `insert into stripe_financial_movements (
       stripe_account_id, balance_transaction_id, payment_intent_id, invoice_id,
       amount_cents, fee_cents, net_cents, payment_stage, revenue_type, tier, venture, status
     ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'booked')`,
    [
      input.accountId,
      input.balanceTransactionId || null,
      input.paymentIntentId || null,
      input.invoiceId || null,
      input.amountCents.toString(),
      input.feeCents.toString(),
      (input.amountCents - input.feeCents).toString(),
      input.paymentStage || null,
      input.revenueType || null,
      input.tier || null,
      input.venture || null,
    ],
  );
}

async function updateMovementFees(
  tx: SqlFn,
  accountId: string,
  paymentIntentId: string,
  invoiceId: string,
  fee: BalanceFee,
  amountCents: bigint,
): Promise<void> {
  if (!fee.id || fee.netCents === null) return;
  if (invoiceId) {
    await tx(
      `update stripe_financial_movements
       set balance_transaction_id = $3, fee_cents = $4, net_cents = $5
       where stripe_account_id = $1 and invoice_id = $2`,
      [accountId, invoiceId, fee.id, fee.feeCents.toString(), (fee.netCents ?? amountCents - fee.feeCents).toString()],
    );
    return;
  }
  if (!paymentIntentId) return;
  await tx(
    `update stripe_financial_movements
     set balance_transaction_id = $3, fee_cents = $4, net_cents = $5
     where stripe_account_id = $1 and payment_intent_id = $2 and (invoice_id is null or invoice_id = '')`,
    [accountId, paymentIntentId, fee.id, fee.feeCents.toString(), (fee.netCents ?? amountCents - fee.feeCents).toString()],
  );
}

async function recomputeMrr(tx: SqlFn, snapshot: FinanceSnapshot): Promise<void> {
  const rows = await tx<{ count: string }>(
    "select count(*)::text as count from stripe_care_subscriptions where active = true",
  );
  const count = Number(rows[0]?.count ?? 0);
  snapshot.stripe_live.metrics.active_care_plan_clients = count;
  snapshot.stripe_live.metrics.active_care_plan_mrr_usd = centsBigToUsd(BigInt(count) * CARE_PLAN_CENTS);
}

async function refreshPending(tx: SqlFn, snapshot: FinanceSnapshot): Promise<void> {
  const rows = await tx<{ total: string | null }>(
    "select coalesce(sum(amount_cents), 0)::text as total from stripe_pending_payments",
  );
  snapshot.stripe_live.balance.pending_usd = centsBigToUsd(BigInt(rows[0]?.total ?? "0"));
}

async function refreshDisputes(tx: SqlFn, snapshot: FinanceSnapshot): Promise<void> {
  const rows = await tx<{ count: string; total: string | null }>(
    `select count(*)::text as count, coalesce(sum(amount_cents), 0)::text as total
     from stripe_disputes where status = 'open'`,
  );
  snapshot.stripe_live.metrics.open_disputes_count = Number(rows[0]?.count ?? 0);
  snapshot.stripe_live.metrics.open_disputes_usd = centsBigToUsd(BigInt(rows[0]?.total ?? "0"));
}

function customerDetails(object: Record<string, unknown>): { name: string; phone: string } {
  const details = asRecord(object.customer_details);
  return {
    name: asString(details.name) || asString(details.business_name) || asString(object.customer_name),
    phone: asString(details.phone) || asString(object.customer_phone),
  };
}

async function saveEnrichment(
  tx: SqlFn,
  paymentIntentId: string,
  name: string,
  phone: string,
  metadata: Record<string, unknown>,
): Promise<void> {
  if (!paymentIntentId) return;
  await tx(
    `insert into stripe_payment_enrichment (payment_intent_id, customer_business_name, customer_phone, metadata, updated_at)
     values ($1, $2, $3, $4::jsonb, NOW())
     on conflict (payment_intent_id) do update set
       customer_business_name = excluded.customer_business_name,
       customer_phone = excluded.customer_phone,
       metadata = excluded.metadata,
       updated_at = NOW()`,
    [paymentIntentId, name || null, phone || null, JSON.stringify(metadata)],
  );
}

function applyEnrichmentToSnapshot(snapshot: FinanceSnapshot, paymentIntentId: string, name: string, phone: string): void {
  snapshot.stripe_live.recent_transactions = snapshot.stripe_live.recent_transactions.map((row) =>
    row.payment_intent_id === paymentIntentId
      ? { ...row, customer_business_name: name || row.customer_business_name, customer_phone: phone || row.customer_phone }
      : row,
  );
}

async function loadEnrichment(tx: SqlFn, paymentIntentId: string): Promise<{ name: string; phone: string }> {
  if (!paymentIntentId) return { name: "", phone: "" };
  const rows = await tx<{ customer_business_name: string | null; customer_phone: string | null }>(
    "select customer_business_name, customer_phone from stripe_payment_enrichment where payment_intent_id = $1",
    [paymentIntentId],
  );
  return { name: rows[0]?.customer_business_name ?? "", phone: rows[0]?.customer_phone ?? "" };
}

function classifiedFromExisting(existing: SettledTransaction | null, classified: Classification): Classification {
  if (!existing) return classified;
  const incomingKnown =
    classified.revenueType === "deposit_unearned" ||
    classified.paymentStage === "deposit_50pct" ||
    classified.revenueType === "retainer_recurring" ||
    classified.bookAs === "setup_final";
  if (incomingKnown) return classified;
  if (existing.revenue_type === "deposit_unearned" || existing.payment_stage === "deposit_50pct") {
    return {
      ...classified,
      tier: existing.tier || classified.tier,
      revenueType: "deposit_unearned",
      paymentStage: "deposit_50pct",
      recurring: false,
      bookAs: "deposit",
    };
  }
  return {
    ...classified,
    tier: existing.tier || classified.tier,
    revenueType: existing.revenue_type || classified.revenueType,
    paymentStage: existing.payment_stage || classified.paymentStage,
  };
}

function paymentMethodOf(object: Record<string, unknown>, fallback: string): string {
  const types = object.payment_method_types;
  if (Array.isArray(types) && typeof types[0] === "string") return types[0];
  return asString(object.payment_method) || fallback;
}

async function markPendingPayment(tx: SqlFn, paymentIntentId: string, amountCents: bigint): Promise<void> {
  if (!paymentIntentId || amountCents <= 0n) return;
  await tx(
    `insert into stripe_pending_payments (payment_intent_id, amount_cents)
     values ($1, $2)
     on conflict (payment_intent_id) do update set amount_cents = excluded.amount_cents`,
    [paymentIntentId, amountCents.toString()],
  );
}

async function clearPendingPayment(tx: SqlFn, paymentIntentId: string): Promise<void> {
  if (!paymentIntentId) return;
  await tx("delete from stripe_pending_payments where payment_intent_id = $1", [paymentIntentId]);
}

function upsertOpenTransaction(
  snapshot: FinanceSnapshot,
  input: {
    amountCents: bigint;
    paymentIntentId: string;
    invoiceId: string;
    classified: Classification;
    paymentMethod: string;
    createdUtc: string;
    status: "processing" | "failed";
    customerBusinessName?: string;
    customerPhone?: string;
  },
): void {
  const existingIndex = findTransactionIndex(snapshot, input.paymentIntentId, input.invoiceId);
  const existing = existingIndex >= 0 ? snapshot.stripe_live.recent_transactions[existingIndex] : null;
  if (existing?.status === "succeeded") return;
  const classified = classifiedFromExisting(existing, input.classified);
  writeTransaction(snapshot, {
    payment_intent_id: input.paymentIntentId,
    invoice_id: input.invoiceId,
    created_utc: existing?.created_utc || input.createdUtc,
    venture: classified.venture,
    tier: classified.tier,
    revenue_type: classified.revenueType,
    gross_usd: centsBigToUsd(input.amountCents || usdToCentsBig(existing?.gross_usd || "0.00")),
    fee_usd: "0.00",
    net_usd: centsBigToUsd(input.amountCents || usdToCentsBig(existing?.gross_usd || "0.00")),
    payment_method: input.paymentMethod || existing?.payment_method || "us_bank_account",
    status: input.status,
    customer_business_name: input.customerBusinessName || existing?.customer_business_name,
    customer_phone: input.customerPhone || existing?.customer_phone,
    balance_transaction_id: null,
    payment_stage: classified.paymentStage || existing?.payment_stage || null,
  });
  snapshot.stripe_live.synced_at_utc = new Date().toISOString();
}

async function bookCash(
  tx: SqlFn,
  snapshot: FinanceSnapshot,
  input: {
    accountId: string;
    object: Record<string, unknown>;
    amountCents: bigint;
    paymentIntentId: string;
    invoiceId: string;
    classified: Classification;
    paymentMethod: string;
    createdUtc: string;
    fee: BalanceFee;
  },
): Promise<"applied" | "duplicate_charge"> {
  if (await movementAlreadyBooked(tx, input.accountId, input.fee.id, input.paymentIntentId, input.invoiceId)) {
    applyFeeUpdate(snapshot, input.paymentIntentId, input.invoiceId, input.amountCents, input.fee);
    await updateMovementFees(tx, input.accountId, input.paymentIntentId, input.invoiceId, input.fee, input.amountCents);
    return "duplicate_charge";
  }
  const enrichment = await loadEnrichment(tx, input.paymentIntentId);
  const existingIndex = findTransactionIndex(snapshot, input.paymentIntentId, input.invoiceId);
  const existing = existingIndex >= 0 ? snapshot.stripe_live.recent_transactions[existingIndex] : null;
  const classified = classifiedFromExisting(existing, input.classified);
  const fees = feeFields(input.amountCents, input.fee, true);
  applySettlement(snapshot, {
    amountCents: input.amountCents,
    fee: input.fee,
    paymentIntentId: input.paymentIntentId,
    invoiceId: input.invoiceId,
    venture: classified.venture,
    tier: classified.tier,
    revenueType: classified.revenueType,
    paymentStage: classified.paymentStage,
    paymentMethod: input.paymentMethod,
    createdUtc: input.createdUtc,
    recurring: classified.recurring,
    bookAs: classified.bookAs,
    customerBusinessName: enrichment.name,
    customerPhone: enrichment.phone,
  });
  await recordMovement(tx, {
    accountId: input.accountId,
    balanceTransactionId: fees.balanceTransactionId || "",
    paymentIntentId: input.paymentIntentId,
    invoiceId: input.invoiceId,
    amountCents: input.amountCents,
    feeCents: fees.feeCents,
    paymentStage: classified.paymentStage,
    revenueType: classified.revenueType,
    tier: classified.tier,
    venture: classified.venture,
  });
  return "applied";
}

function paymentIntentIdOf(eventType: string, object: Record<string, unknown>): string {
  if (eventType.startsWith("payment_intent.")) return asString(object.id);
  if (eventType === "charge.updated") return asString(object.payment_intent);
  return asString(object.payment_intent);
}

function amountCentsOf(eventType: string, object: Record<string, unknown>): bigint {
  if (eventType.startsWith("checkout.session.")) return asCentsBig(object.amount_total);
  if (eventType.startsWith("payment_intent.")) return asCentsBig(object.amount_received || object.amount);
  if (eventType === "invoice.paid") return asCentsBig(object.amount_paid);
  if (eventType.startsWith("charge.")) return asCentsBig(object.amount);
  return 0n;
}

export async function processStripeEvent(event: StripeEvent): Promise<WebhookProcessResult> {
  if (!event.id || !event.type) throw new Error("invalid stripe event");
  const object = asRecord(event.data?.object);
  const accountId = event.account?.trim() || DEFAULT_ACCOUNT;
  const livemode = Boolean(event.livemode);
  const paymentIntentId = paymentIntentIdOf(event.type, object);
  const invoiceId = event.type === "invoice.paid" ? asString(object.id) : asString(object.invoice);
  const amountCents = amountCentsOf(event.type, object);
  const settledEvent =
    event.type === "checkout.session.async_payment_succeeded" ||
    event.type === "payment_intent.succeeded" ||
    event.type === "invoice.paid" ||
    event.type === "charge.updated" ||
    (event.type === "checkout.session.completed" && asString(object.payment_status) === "paid");
  const fee = settledEvent ? await resolveBalanceTransaction(object, paymentIntentId) : { id: "", feeCents: 0n, netCents: null };

  return withTransaction(async (tx) => {
    const inserted = await tx<{ event_id: string }>(
      `insert into stripe_webhook_events (
         event_id, event_type, payment_intent_id, invoice_id, amount_cents, status, payload,
         stripe_account_id, livemode
       ) values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9)
       on conflict (event_id) do nothing
       returning event_id`,
      [
        event.id,
        event.type,
        paymentIntentId || null,
        invoiceId || null,
        amountCents.toString(),
        "received",
        JSON.stringify(event),
        accountId,
        livemode,
      ],
    );
    if (inserted.length === 0) return { received: true, duplicate: true };

    const inbox = await tx<{ event_id: string }>(
      `select event_id from stripe_webhook_events
       where stripe_account_id = $1 and livemode = $2 and event_id = $3`,
      [accountId, livemode, event.id],
    );
    if (inbox.length === 0) return { received: true, duplicate: true };

    if (!HANDLED.has(event.type)) {
      await markEvent(tx, event.id, "ignored", null);
      return { received: true, ignored: true };
    }

    if (isDryRun(object)) {
      await markEvent(tx, event.id, "dry_run", null);
      return { received: true, dry_run: true };
    }

    const snapshot = await loadSnapshot(tx);
    const classified = classify(object, event.type);
    const gateAmount = Number(amountCents);

    if (event.type === "checkout.session.completed") {
      const unpaid = asString(object.payment_status) === "unpaid";
      const details = customerDetails(object);
      const sessionMeta = { ...metadataOf(object) };
      const referenceId = asString(object.client_reference_id);
      if (referenceId && !asString(sessionMeta.lead_id)) sessionMeta.lead_id = referenceId;
      if (referenceId) sessionMeta.client_reference_id = referenceId;
      await saveEnrichment(tx, paymentIntentId, details.name, details.phone, sessionMeta);
      if (unpaid) {
        await markPendingPayment(tx, paymentIntentId, amountCents);
        await refreshPending(tx, snapshot);
        upsertOpenTransaction(snapshot, {
          amountCents,
          paymentIntentId,
          invoiceId: "",
          classified,
          paymentMethod: paymentMethodOf(object, "us_bank_account"),
          createdUtc: createdUtc(event, object),
          status: "processing",
          customerBusinessName: details.name,
          customerPhone: details.phone,
        });
        await saveSnapshot(tx, snapshot);
        await applyDepositGate(tx, {
          eventType: event.type,
          eventId: event.id,
          object,
          paymentIntentId,
          paymentStage: classified.paymentStage,
          amountCents: gateAmount,
        });
        await markEvent(tx, event.id, "pending", paymentIntentId ? `pending:${paymentIntentId}` : null);
        return { received: true };
      }

      if (asString(object.payment_status) === "paid" && amountCents > 0n) {
        await clearPendingPayment(tx, paymentIntentId);
        await refreshPending(tx, snapshot);
        const booked = await bookCash(tx, snapshot, {
          accountId,
          object,
          amountCents,
          paymentIntentId,
          invoiceId: "",
          classified: { ...classified, bookAs: classified.bookAs === "setup_final" ? "setup_final" : classified.bookAs === "retainer" ? "retainer" : "deposit" },
          paymentMethod: paymentMethodOf(object, "card"),
          createdUtc: createdUtc(event, object),
          fee,
        });
        await saveSnapshot(tx, snapshot);
        await applyDepositGate(tx, {
          eventType: event.type,
          eventId: event.id,
          object,
          paymentIntentId,
          paymentStage: classified.paymentStage,
          amountCents: gateAmount,
        });
        await closeDealAfterFinalPayment(tx, object, classified.bookAs, paymentIntentId);
        await markEvent(tx, event.id, booked, paymentIntentId || null);
        return { received: true };
      }

      applyEnrichmentToSnapshot(snapshot, paymentIntentId, details.name, details.phone);
      snapshot.stripe_live.synced_at_utc = new Date().toISOString();
      await saveSnapshot(tx, snapshot);
      await markEvent(tx, event.id, "enriched", paymentIntentId ? `enrich:${paymentIntentId}` : null);
      return { received: true };
    }

    if (event.type === "payment_intent.processing") {
      await markPendingPayment(tx, paymentIntentId, amountCents);
      await refreshPending(tx, snapshot);
      upsertOpenTransaction(snapshot, {
        amountCents,
        paymentIntentId,
        invoiceId: "",
        classified,
        paymentMethod: paymentMethodOf(object, "us_bank_account"),
        createdUtc: createdUtc(event, object),
        status: "processing",
      });
      await saveSnapshot(tx, snapshot);
      await applyDepositGate(tx, {
        eventType: event.type,
        eventId: event.id,
        object,
        paymentIntentId,
        paymentStage: classified.paymentStage,
        amountCents: gateAmount,
      });
      await markEvent(tx, event.id, "pending", paymentIntentId ? `pending:${paymentIntentId}` : null);
      return { received: true };
    }

    if (event.type === "checkout.session.async_payment_failed" || event.type === "payment_intent.payment_failed") {
      await clearPendingPayment(tx, paymentIntentId);
      await refreshPending(tx, snapshot);
      upsertOpenTransaction(snapshot, {
        amountCents,
        paymentIntentId,
        invoiceId: "",
        classified,
        paymentMethod: paymentMethodOf(object, "us_bank_account"),
        createdUtc: createdUtc(event, object),
        status: "failed",
      });
      await saveSnapshot(tx, snapshot);
      await applyDepositGate(tx, {
        eventType: event.type,
        eventId: event.id,
        object,
        paymentIntentId,
        paymentStage: classified.paymentStage,
        amountCents: gateAmount,
      });
      await markEvent(tx, event.id, "applied", paymentIntentId ? `failed:${event.type}:${paymentIntentId}` : null);
      return { received: true };
    }

    if (event.type === "checkout.session.async_payment_succeeded" || event.type === "payment_intent.succeeded") {
      if (event.type === "payment_intent.succeeded" && asString(object.invoice)) {
        await applyDepositGate(tx, {
          eventType: event.type,
          eventId: event.id,
          object,
          paymentIntentId,
          paymentStage: classified.paymentStage,
          amountCents: gateAmount,
        });
        await markEvent(tx, event.id, "ignored", null);
        return { received: true, ignored: true };
      }
      if (paymentIntentId) {
        await clearPendingPayment(tx, paymentIntentId);
        await refreshPending(tx, snapshot);
      }
      const booked = await bookCash(tx, snapshot, {
        accountId,
        object,
        amountCents,
        paymentIntentId,
        invoiceId: "",
        classified: { ...classified, bookAs: classified.bookAs === "setup_final" ? "setup_final" : classified.bookAs === "retainer" ? "retainer" : "deposit" },
        paymentMethod:
          event.type === "checkout.session.async_payment_succeeded"
            ? "us_bank_account"
            : paymentMethodOf(object, "card"),
        createdUtc: createdUtc(event, object),
        fee,
      });
      await saveSnapshot(tx, snapshot);
      await applyDepositGate(tx, {
        eventType: event.type,
        eventId: event.id,
        object,
        paymentIntentId,
        paymentStage: classified.paymentStage,
        amountCents: gateAmount,
      });
      await closeDealAfterFinalPayment(tx, object, classified.bookAs, paymentIntentId);
      await markEvent(tx, event.id, booked, paymentIntentId || null);
      return { received: true };
    }

    if (event.type === "charge.updated") {
      applyFeeUpdate(snapshot, paymentIntentId, "", amountCents, fee);
      await updateMovementFees(tx, accountId, paymentIntentId, "", fee, amountCents);
      snapshot.stripe_live.synced_at_utc = new Date().toISOString();
      await saveSnapshot(tx, snapshot);
      await markEvent(tx, event.id, "applied", paymentIntentId || null);
      return { received: true };
    }

    if (event.type === "invoice.paid") {
      if (classified.bookAs === "ignore") {
        await applyDepositGate(tx, {
          eventType: event.type,
          eventId: event.id,
          object,
          paymentIntentId: asString(object.payment_intent),
          paymentStage: asString(metadataOf(object).payment_stage) || classified.paymentStage,
          amountCents: gateAmount,
        });
        await markEvent(tx, event.id, "ignored", null);
        return { received: true, ignored: true };
      }
      if (classified.bookAs === "retainer") {
        const subscriptionId = asString(object.subscription);
        const customerId = asString(object.customer);
        if (subscriptionId) {
          await tx(
            `insert into stripe_care_subscriptions (subscription_id, customer_id, active, updated_at)
             values ($1, $2, true, NOW())
             on conflict (subscription_id) do update set active = true, customer_id = excluded.customer_id, updated_at = NOW()`,
            [subscriptionId, customerId || null],
          );
        }
        await recomputeMrr(tx, snapshot);
      }
      const booked = await bookCash(tx, snapshot, {
        accountId,
        object,
        amountCents: amountCents || (classified.bookAs === "retainer" ? CARE_PLAN_CENTS : 0n),
        paymentIntentId: asString(object.payment_intent),
        invoiceId,
        classified,
        paymentMethod: "card",
        createdUtc: createdUtc(event, object),
        fee,
      });
      if (classified.bookAs === "retainer") await recomputeMrr(tx, snapshot);
      await saveSnapshot(tx, snapshot);
      await applyDepositGate(tx, {
        eventType: event.type,
        eventId: event.id,
        object,
        paymentIntentId: asString(object.payment_intent),
        paymentStage: asString(metadataOf(object).payment_stage) || classified.paymentStage,
        amountCents: gateAmount,
      });
      await closeDealAfterFinalPayment(tx, object, classified.bookAs, asString(object.payment_intent));
      await markEvent(tx, event.id, booked, invoiceId || null);
      return { received: true };
    }

    if (event.type === "charge.dispute.created") {
      const disputeId = asString(object.id);
      await tx(
        `insert into stripe_disputes (dispute_id, amount_cents, status, updated_at)
         values ($1, $2, 'open', NOW())
         on conflict (dispute_id) do update set amount_cents = excluded.amount_cents, status = 'open', updated_at = NOW()`,
        [disputeId, amountCents.toString()],
      );
      await refreshDisputes(tx, snapshot);
      snapshot.stripe_live.synced_at_utc = new Date().toISOString();
      snapshot.dry_run_tag = null;
      await saveSnapshot(tx, snapshot);
      await markEvent(tx, event.id, "applied", null);
      return { received: true };
    }

    if (event.type === "charge.dispute.closed") {
      const disputeId = asString(object.id);
      await tx("update stripe_disputes set status = 'closed', updated_at = NOW() where dispute_id = $1", [disputeId]);
      await refreshDisputes(tx, snapshot);
      snapshot.stripe_live.synced_at_utc = new Date().toISOString();
      await saveSnapshot(tx, snapshot);
      await markEvent(tx, event.id, "applied", null);
      return { received: true };
    }

    await markEvent(tx, event.id, "ignored", null);
    return { received: true, ignored: true };
  });
}
