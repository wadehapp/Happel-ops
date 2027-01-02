import { ensureDatabase } from "./db";
import { getLead } from "./crm-store";
import { appendStripeAudit } from "./stripe-audit";
import { stripeRequest, stripeSecretKey } from "./stripe-client";

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export async function createCustomerPortalSession(input: {
  leadId: string;
  returnUrl: string;
  actor: string;
  idempotencyKey?: string;
}): Promise<{ url: string; lead_id: string; stripe_customer_id: string }> {
  if (!stripeSecretKey()) throw new Error("STRIPE_SECRET_KEY is not configured");
  let parsedReturn: URL;
  try {
    parsedReturn = new URL(input.returnUrl);
  } catch {
    throw new Error("return_url must be a same-site URL");
  }
  if (parsedReturn.protocol !== "http:" && parsedReturn.protocol !== "https:") {
    throw new Error("return_url must be a same-site URL");
  }
  await ensureDatabase();
  const lead = await getLead(input.leadId);
  if (!lead) throw new Error("lead not found");
  if (!lead.stripe_customer_id) throw new Error("stripe_customer_id is required");

  const session = await stripeRequest("POST", "billing_portal/sessions", {
    form: {
      customer: lead.stripe_customer_id,
      return_url: input.returnUrl,
    },
    idempotencyKey: input.idempotencyKey || `artex-portal:${lead.lead_id}:${lead.stripe_customer_id}`,
  });
  const url = asString(session.url);
  if (!url) throw new Error("Stripe Billing Portal did not return a url");

  await appendStripeAudit({
    actor: input.actor,
    action: "customer_portal_session",
    stripeObjectId: asString(session.id) || lead.stripe_customer_id,
    amountCents: null,
    currency: "usd",
    paymentStage: null,
    leadId: lead.lead_id,
    venture: lead.venture,
    idempotencyKey: input.idempotencyKey || `artex-portal:${lead.lead_id}`,
    status: "created",
  });

  return { url, lead_id: lead.lead_id, stripe_customer_id: lead.stripe_customer_id };
}
