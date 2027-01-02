import type { SqlFn } from "./db";

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function metadataOf(object: Record<string, unknown>): Record<string, unknown> {
  return asRecord(object.metadata);
}

export async function closeDealAfterFinalPayment(
  tx: SqlFn,
  object: Record<string, unknown>,
  bookAs: string,
  paymentIntentId: string,
): Promise<void> {
  if (bookAs !== "setup_final") return;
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
  if (!leadId && customerId) {
    const byCustomer = await tx<{ lead_id: string }>("select lead_id from leads where stripe_customer_id = $1 limit 1", [
      customerId,
    ]);
    leadId = byCustomer[0]?.lead_id ?? "";
  }
  if (!leadId) return;
  await tx(
    `update leads
     set stage = 'deal_closed',
         build_checklist = coalesce(build_checklist, '{}'::jsonb) || '{"final_payment_care_plan": true}'::jsonb,
         updated_at = NOW()
     where lead_id = $1
       and stage in ('full_website_build', 'proposal_sent')`,
    [leadId],
  );
}
