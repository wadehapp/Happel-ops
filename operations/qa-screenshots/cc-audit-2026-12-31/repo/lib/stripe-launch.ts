import { CARE_PLAN_CENTS, CARE_PLAN_PRICE_ID, FINAL_SETUP_CENTS, isDepositTier, type DepositTier } from "./deposit-status";
import { ensureDatabase, sql } from "./db";
import { getLead } from "./crm-store";
import { appendStripeAudit } from "./stripe-audit";
import { stripeRequest, stripeSecretKey } from "./stripe-client";
import type { CrmLead } from "./crm-types";

export class Stage2LockedError extends Error {
  status = 409;
  constructor() {
    super("Stage 2 is locked until the 50% deposit clears");
  }
}

export type LaunchSignoffInput = {
  leadId: string;
  tier: DepositTier;
  activateCarePlan: boolean;
  idempotencyKey: string;
  actor: string;
};

export type LaunchSignoffResult = {
  lead: CrmLead;
  tier: DepositTier;
  amount_cents: number;
  hosted_invoice_url: string;
  invoice_id: string;
  subscription_id: string | null;
  subscription_status: string | null;
  activate_care_plan: boolean;
};

function asString(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "id" in value && typeof (value as { id: unknown }).id === "string") {
    return (value as { id: string }).id;
  }
  return "";
}

function launchKey(input: LaunchSignoffInput, step: string): string {
  return `artex-launch:${input.leadId}:${input.tier}:${input.activateCarePlan ? "care" : "setup"}:${input.idempotencyKey}:${step}`;
}

function finalMetadata(lead: CrmLead, tier: DepositTier): Record<string, string> {
  return {
    lead_id: lead.lead_id,
    venture: lead.venture,
    tier,
    payment_stage: "setup_final_50pct",
    revenue_type: "setup_one_time",
  };
}

async function createFinalInvoice(
  input: LaunchSignoffInput,
  lead: CrmLead,
  customerId: string,
  amountCents: number,
): Promise<{ id: string; url: string }> {
  const meta = finalMetadata(lead, input.tier);
  const invoice = await stripeRequest("POST", "invoices", {
    form: {
      customer: customerId,
      collection_method: "send_invoice",
      days_until_due: 7,
      auto_advance: "false",
      pending_invoice_items_behavior: "exclude",
      "payment_settings[payment_method_types][0]": "card",
      "payment_settings[payment_method_types][1]": "us_bank_account",
      "metadata[lead_id]": meta.lead_id,
      "metadata[venture]": meta.venture,
      "metadata[tier]": meta.tier,
      "metadata[payment_stage]": meta.payment_stage,
      "metadata[revenue_type]": meta.revenue_type,
    },
    idempotencyKey: launchKey(input, "invoice"),
  });
  const invoiceId = asString(invoice.id);
  if (!invoiceId) throw new Error("Stripe invoice create returned no id");

  await stripeRequest("POST", "invoiceitems", {
    form: {
      customer: customerId,
      invoice: invoiceId,
      amount: amountCents,
      currency: "usd",
      description: "Final 50 percent setup",
      "metadata[lead_id]": meta.lead_id,
      "metadata[venture]": meta.venture,
      "metadata[tier]": meta.tier,
      "metadata[payment_stage]": meta.payment_stage,
      "metadata[revenue_type]": meta.revenue_type,
    },
    idempotencyKey: launchKey(input, "invoice-item"),
  });

  const finalized = await stripeRequest("POST", `invoices/${encodeURIComponent(invoiceId)}/finalize`, {
    form: { auto_advance: "false" },
    idempotencyKey: launchKey(input, "invoice-finalize"),
  });
  const url = asString(finalized.hosted_invoice_url);
  if (!url) throw new Error("Stripe invoice finalize did not return hosted_invoice_url");
  return { id: invoiceId, url };
}

async function createCarePlanSubscription(
  input: LaunchSignoffInput,
  lead: CrmLead,
  customerId: string,
): Promise<{ id: string; status: string }> {
  const subscription = await stripeRequest("POST", "subscriptions", {
    form: {
      customer: customerId,
      "items[0][price]": CARE_PLAN_PRICE_ID,
      "payment_settings[payment_method_types][0]": "card",
      "payment_settings[payment_method_types][1]": "us_bank_account",
      "metadata[lead_id]": lead.lead_id,
      "metadata[venture]": lead.venture,
      "metadata[tier]": input.tier,
      "metadata[payment_stage]": "care_plan_monthly",
      "metadata[revenue_type]": "retainer_recurring",
    },
    idempotencyKey: launchKey(input, "subscription"),
  });
  const id = asString(subscription.id);
  if (!id) throw new Error("Stripe subscription create returned no id");
  return { id, status: asString(subscription.status) || "incomplete" };
}

export async function launchSignoff(input: LaunchSignoffInput): Promise<LaunchSignoffResult> {
  if (!stripeSecretKey()) throw new Error("STRIPE_SECRET_KEY is not configured");
  if (!isDepositTier(input.tier)) throw new Error("tier must be starter, growth, or flagship");
  if (!input.idempotencyKey.trim()) throw new Error("idempotency_key is required");

  await ensureDatabase();
  const lead = await getLead(input.leadId);
  if (!lead) throw new Error("lead not found");
  if (lead.stage2_unlocked !== true) throw new Stage2LockedError();
  if (!lead.stripe_customer_id) throw new Error("stripe_customer_id is required");

  const amountCents = FINAL_SETUP_CENTS[input.tier];
  const invoice = await createFinalInvoice(input, lead, lead.stripe_customer_id, amountCents);
  await appendStripeAudit({
    actor: input.actor,
    action: "launch_signoff_invoice",
    stripeObjectId: invoice.id,
    amountCents,
    currency: "usd",
    paymentStage: "setup_final_50pct",
    leadId: lead.lead_id,
    venture: lead.venture,
    idempotencyKey: launchKey(input, "invoice"),
    status: "open",
  });

  let subscriptionId: string | null = null;
  let subscriptionStatus: string | null = null;
  if (input.activateCarePlan) {
    const subscription = await createCarePlanSubscription(input, lead, lead.stripe_customer_id);
    subscriptionId = subscription.id;
    subscriptionStatus = subscription.status;
    await appendStripeAudit({
      actor: input.actor,
      action: "launch_signoff_subscription",
      stripeObjectId: subscription.id,
      amountCents: CARE_PLAN_CENTS,
      currency: "usd",
      paymentStage: "care_plan_monthly",
      leadId: lead.lead_id,
      venture: lead.venture,
      idempotencyKey: launchKey(input, "subscription"),
      status: subscription.status,
    });
  }

  await sql(`update leads set updated_at = NOW() where lead_id = $1`, [lead.lead_id]);
  const updated = await getLead(lead.lead_id);
  if (!updated) throw new Error("lead update failed");

  return {
    lead: updated,
    tier: input.tier,
    amount_cents: amountCents,
    hosted_invoice_url: invoice.url,
    invoice_id: invoice.id,
    subscription_id: subscriptionId,
    subscription_status: subscriptionStatus,
    activate_care_plan: input.activateCarePlan,
  };
}
