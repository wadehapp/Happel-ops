import { ensureDatabase, sql, type SqlFn } from "./db";

export type StripeAuditRow = {
  id: number;
  actor: string;
  action: string;
  stripe_object_id: string | null;
  amount_cents: number | null;
  currency: string | null;
  payment_stage: string | null;
  lead_id: string | null;
  venture: string | null;
  idempotency_key: string | null;
  status: string;
  ts_utc: string;
};

export type StripeAuditInput = {
  actor: string;
  action: string;
  stripeObjectId?: string | null;
  amountCents?: number | null;
  currency?: string | null;
  paymentStage?: string | null;
  leadId?: string | null;
  venture?: string | null;
  idempotencyKey?: string | null;
  status: string;
};

function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return String(value ?? new Date().toISOString());
}

export async function appendStripeAudit(input: StripeAuditInput, tx?: SqlFn): Promise<void> {
  const run = tx ?? sql;
  if (!tx) await ensureDatabase();
  await run(
    `insert into stripe_audit_log (
       actor, action, stripe_object_id, amount_cents, currency, payment_stage,
       lead_id, venture, idempotency_key, status, ts_utc
     ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())`,
    [
      input.actor,
      input.action,
      input.stripeObjectId ?? null,
      input.amountCents ?? null,
      input.currency ?? "usd",
      input.paymentStage ?? null,
      input.leadId ?? null,
      input.venture ?? null,
      input.idempotencyKey ?? null,
      input.status,
    ],
  );
}

export async function listStripeAuditLog(limit = 50): Promise<StripeAuditRow[]> {
  await ensureDatabase();
  const rows = await sql<Record<string, unknown>>(
    `select id, actor, action, stripe_object_id, amount_cents, currency, payment_stage,
            lead_id, venture, idempotency_key, status, ts_utc
     from stripe_audit_log
     order by ts_utc desc, id desc
     limit $1`,
    [limit],
  );
  return rows.map((row) => ({
    id: Number(row.id),
    actor: String(row.actor ?? ""),
    action: String(row.action ?? ""),
    stripe_object_id: row.stripe_object_id == null ? null : String(row.stripe_object_id),
    amount_cents: row.amount_cents == null ? null : Number(row.amount_cents),
    currency: row.currency == null ? null : String(row.currency),
    payment_stage: row.payment_stage == null ? null : String(row.payment_stage),
    lead_id: row.lead_id == null ? null : String(row.lead_id),
    venture: row.venture == null ? null : String(row.venture),
    idempotency_key: row.idempotency_key == null ? null : String(row.idempotency_key),
    status: String(row.status ?? ""),
    ts_utc: asIso(row.ts_utc),
  }));
}
