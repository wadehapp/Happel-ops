import { ensureDatabase, sql } from "./db";
import {
  emptyFinanceSnapshot,
  recomputePendingAch,
  withVisibleFundsGraphs,
  type FinanceSnapshot,
  type SettledTransaction,
} from "./finance-types";
import { isCleanZeroSnapshot, parseFinanceSnapshot } from "./finance-validate";
import { addUsd, usdToCentsBig } from "./usd";

type SnapshotRow = {
  payload: FinanceSnapshot | string;
  dry_run_tag: string | null;
};

function readPayload(row: SnapshotRow | undefined): FinanceSnapshot {
  if (!row) return withVisibleFundsGraphs(emptyFinanceSnapshot());
  const raw = typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload;
  const snapshot = parseFinanceSnapshot(raw);
  snapshot.dry_run_tag = row.dry_run_tag;
  return withVisibleFundsGraphs(recomputePendingAch(snapshot));
}

function transactionKey(row: SettledTransaction): string {
  return row.payment_intent_id.trim() || `invoice:${row.invoice_id.trim()}`;
}

function isTerminal(status: string): boolean {
  return status === "succeeded" || status === "failed";
}

function mergeTransactions(existing: SettledTransaction[], incoming: SettledTransaction[]): SettledTransaction[] {
  const merged = new Map<string, SettledTransaction>();
  for (const row of existing) merged.set(transactionKey(row), row);
  for (const row of incoming) {
    const key = transactionKey(row);
    const current = merged.get(key);
    if (!current) {
      merged.set(key, row);
      continue;
    }
    if (current.status === "processing" && isTerminal(row.status)) {
      merged.set(key, { ...current, ...row });
      continue;
    }
    if (isTerminal(current.status) && row.status === "processing") {
      continue;
    }
    if (row.status === "succeeded" && !row.balance_transaction_id && current.balance_transaction_id) {
      merged.set(key, { ...row, ...current, status: "succeeded" });
      continue;
    }
    merged.set(key, { ...current, ...row });
  }
  return [...merged.values()];
}

export async function saveReconciledFinanceSnapshot(incoming: FinanceSnapshot): Promise<FinanceSnapshot> {
  const existing = await loadLatestFinanceSnapshot();
  const mergedRows = mergeTransactions(existing.stripe_live.recent_transactions, incoming.stripe_live.recent_transactions);
  const incomingKeys = new Set(incoming.stripe_live.recent_transactions.map(transactionKey));
  const snapshot: FinanceSnapshot = {
    ...incoming,
    stripe_live: {
      ...incoming.stripe_live,
      recent_transactions: mergedRows,
      metrics: { ...incoming.stripe_live.metrics },
      balance: { ...incoming.stripe_live.balance },
    },
  };

  for (const row of existing.stripe_live.recent_transactions) {
    if (incomingKeys.has(transactionKey(row)) || row.status !== "succeeded") continue;
    const gross = usdToCentsBig(row.gross_usd);
    if (row.revenue_type === "deposit_unearned" || row.payment_stage === "deposit_50pct") {
      snapshot.stripe_live.metrics.settled_deposits_usd = addUsd(snapshot.stripe_live.metrics.settled_deposits_usd, gross);
    } else if (row.payment_stage === "final_50pct" || row.revenue_type === "setup_one_time") {
      snapshot.stripe_live.metrics.settled_setup_final_usd = addUsd(snapshot.stripe_live.metrics.settled_setup_final_usd, gross);
    }
    snapshot.stripe_live.balance.available_usd = addUsd(snapshot.stripe_live.balance.available_usd, gross);
    snapshot.stripe_live.balance.total_stripe_usd = addUsd(snapshot.stripe_live.balance.total_stripe_usd, gross);
  }

  const pendingCents = mergedRows
    .filter((row) => row.status === "processing")
    .reduce((sum, row) => sum + usdToCentsBig(row.gross_usd), 0n);
  if (usdToCentsBig(snapshot.stripe_live.balance.pending_usd) < pendingCents) {
    const pendingUsd = `${pendingCents / 100n}.${(pendingCents % 100n).toString().padStart(2, "0")}`;
    snapshot.stripe_live.balance.pending_usd = pendingUsd;
  }

  recomputePendingAch(snapshot);
  return saveFinanceSnapshot(snapshot);
}

export async function loadLatestFinanceSnapshot(): Promise<FinanceSnapshot> {
  const ready = await ensureDatabase();
  if (!ready) return withVisibleFundsGraphs(emptyFinanceSnapshot());
  try {
    const rows = await sql<SnapshotRow>(
      "select payload, dry_run_tag from finance_snapshots order by id desc limit 1",
    );
    return readPayload(rows[0]);
  } catch {
    return withVisibleFundsGraphs(emptyFinanceSnapshot());
  }
}

export async function saveFinanceSnapshot(snapshot: FinanceSnapshot): Promise<FinanceSnapshot> {
  const ready = await ensureDatabase();
  if (!ready) throw new Error("database unavailable");
  recomputePendingAch(snapshot);

  if (isCleanZeroSnapshot(snapshot)) {
    await sql("delete from finance_snapshots");
    await sql("delete from stripe_webhook_events").catch(() => undefined);
    await sql(
      `insert into finance_snapshots (synced_at_utc, dry_run_tag, account_id, payload)
       values ($1, $2, $3, $4::jsonb)`,
      [
        snapshot.stripe_live.synced_at_utc,
        null,
        snapshot.stripe_live.account_id || null,
        JSON.stringify(snapshot),
      ],
    );
    return snapshot;
  }

  await sql(
    `insert into finance_snapshots (synced_at_utc, dry_run_tag, account_id, payload)
     values ($1, $2, $3, $4::jsonb)`,
    [
      snapshot.stripe_live.synced_at_utc,
      snapshot.dry_run_tag,
      snapshot.stripe_live.account_id || null,
      JSON.stringify(snapshot),
    ],
  );
  return snapshot;
}

export async function clearDryRunSnapshots(): Promise<FinanceSnapshot> {
  const ready = await ensureDatabase();
  if (!ready) throw new Error("database unavailable");
  await sql("delete from finance_snapshots where dry_run_tag is not null");
  const latest = await loadLatestFinanceSnapshot();
  if (latest.dry_run_tag) {
    await sql("delete from finance_snapshots");
    await sql("delete from stripe_webhook_events").catch(() => undefined);
    return withVisibleFundsGraphs(emptyFinanceSnapshot());
  }
  const remaining = await sql<{ count: string }>("select count(*)::text as count from finance_snapshots");
  if (Number(remaining[0]?.count ?? 0) === 0) return withVisibleFundsGraphs(emptyFinanceSnapshot());
  return latest;
}
