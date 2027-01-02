import type { SqlFn } from "./db";
import { appendStripeAudit } from "./stripe-audit";
import { normalizeDepositStatus, type DepositStatus } from "./deposit-status";

type GateUpdate = {
  depositStatus: DepositStatus;
  stage2Unlocked: boolean;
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

function gateForEvent(eventType: string, object: Record<string, unknown>): GateUpdate | null {
  if (eventType === "checkout.session.completed") {
    const paymentStatus = asString(object.payment_status);
    if (paymentStatus === "unpaid") return { depositStatus: "processing_ach", stage2Unlocked: false };
    if (paymentStatus === "paid") return { depositStatus: "cleared", stage2Unlocked: true };
    return null;
  }
  if (eventType === "payment_intent.processing") {
    return { depositStatus: "processing_ach", stage2Unlocked: false };
  }
  if (eventType === "checkout.session.async_payment_succeeded" || eventType === "payment_intent.succeeded") {
    return { depositStatus: "cleared", stage2Unlocked: true };
  }
  if (eventType === "invoice.paid") {
    return { depositStatus: "cleared", stage2Unlocked: true };
  }
  if (eventType === "checkout.session.async_payment_failed" || eventType === "payment_intent.payment_failed") {
    return { depositStatus: "failed", stage2Unlocked: false };
  }
  return null;
}

function isFiftyPercentDeposit(
  object: Record<string, unknown>,
  paymentStage: string,
  lead: Record<string, unknown>,
  paymentIntentId: string,
): boolean {
  const meta = metadataOf(object);
  if (asString(meta.payment_stage) === "deposit_50pct" || asString(meta.revenue_type) === "deposit_unearned") {
    return true;
  }
  if (paymentStage === "deposit_50pct") return true;
  const storedIntent = asString(lead.deposit_payment_intent_id);
  if (storedIntent && paymentIntentId && storedIntent === paymentIntentId) return true;
  const status = normalizeDepositStatus(lead.deposit_status);
  if (status === "link_sent" || status === "processing_ach" || status === "failed") return true;
  const referenceId = asString(object.client_reference_id);
  return Boolean(referenceId && referenceId === asString(lead.lead_id));
}

async function findLead(
  tx: SqlFn,
  object: Record<string, unknown>,
  paymentIntentId: string,
): Promise<Record<string, unknown> | null> {
  const meta = metadataOf(object);
  let leadId = asString(meta.lead_id) || asString(object.client_reference_id);
  if (!leadId && paymentIntentId) {
    const enriched = await tx<{ metadata: Record<string, unknown> | string | null }>(
      "select metadata from stripe_payment_enrichment where payment_intent_id = $1",
      [paymentIntentId],
    );
    const stored = enriched[0]?.metadata;
    const storedMeta = typeof stored === "string" ? (JSON.parse(stored) as Record<string, unknown>) : asRecord(stored);
    leadId = asString(storedMeta.lead_id) || asString(storedMeta.client_reference_id);
  }
  const customerId = asString(object.customer);
  if (leadId) {
    const byId = await tx<Record<string, unknown>>("select * from leads where lead_id = $1", [leadId]);
    if (byId[0]) return byId[0];
  }
  if (customerId) {
    const byCustomer = await tx<Record<string, unknown>>(
      "select * from leads where stripe_customer_id = $1 limit 1",
      [customerId],
    );
    if (byCustomer[0]) return byCustomer[0];
  }
  if (paymentIntentId) {
    const byIntent = await tx<Record<string, unknown>>(
      "select * from leads where deposit_payment_intent_id = $1 limit 1",
      [paymentIntentId],
    );
    if (byIntent[0]) return byIntent[0];
  }
  return null;
}

export async function applyDepositGate(
  tx: SqlFn,
  input: {
    eventType: string;
    eventId: string;
    object: Record<string, unknown>;
    paymentIntentId: string;
    paymentStage: string;
    amountCents: number;
  },
): Promise<void> {
  const next = gateForEvent(input.eventType, input.object);
  if (!next) return;

  const lead = await findLead(tx, input.object, input.paymentIntentId);
  if (!lead) return;
  if (!isFiftyPercentDeposit(input.object, input.paymentStage, lead, input.paymentIntentId)) return;

  const current = normalizeDepositStatus(lead.deposit_status);
  if (current === "cleared" && next.depositStatus !== "cleared") {
    const storedIntent = asString(lead.deposit_payment_intent_id);
    if (storedIntent && input.paymentIntentId && storedIntent !== input.paymentIntentId) return;
  }

  const customerId = asString(input.object.customer) || asString(lead.stripe_customer_id) || null;
  const paymentIntentId = input.paymentIntentId || asString(lead.deposit_payment_intent_id) || null;
  const amountCents =
    input.amountCents > 0 ? input.amountCents : lead.deposit_amount_cents == null ? null : Number(lead.deposit_amount_cents);

  await tx(
    `update leads
     set deposit_status = $2,
         stage2_unlocked = $3,
         stripe_customer_id = coalesce($4, stripe_customer_id),
         deposit_payment_intent_id = coalesce($5, deposit_payment_intent_id),
         deposit_amount_cents = coalesce($6, deposit_amount_cents),
         updated_at = NOW()
     where lead_id = $1`,
    [
      String(lead.lead_id),
      next.depositStatus,
      next.stage2Unlocked,
      customerId,
      paymentIntentId,
      amountCents,
    ],
  );

  await appendStripeAudit(
    {
      actor: "stripe_webhook",
      action: "deposit_gate_update",
      stripeObjectId: asString(input.object.id) || input.paymentIntentId || null,
      amountCents,
      currency: "usd",
      paymentStage: "deposit_50pct",
      leadId: String(lead.lead_id),
      venture: asString(lead.venture) || asString(metadataOf(input.object).venture) || null,
      idempotencyKey: input.eventId,
      status: next.depositStatus,
    },
    tx,
  );
}
