import { TIERS } from "./agreement";
import { DEPOSIT_TIERS, isDepositTier, type DepositTier } from "./deposit-status";
import { ensureDatabase, sql } from "./db";
import { getLead } from "./crm-store";
import { appendStripeAudit } from "./stripe-audit";
import { isStripePermissionError, stripeRequest, stripeSecretKey } from "./stripe-client";
import type { CrmLead } from "./crm-types";

export type CloseLeadMode = "checkout" | "invoice";

export type CloseLeadInput = {
  leadId: string;
  tier: DepositTier;
  mode: CloseLeadMode;
  customerEmail?: string;
  customerName?: string;
  idempotencyKey: string;
  origin: string;
  actor: string;
};

export type CloseLeadResult = {
  lead: CrmLead;
  mode: CloseLeadMode;
  tier: DepositTier;
  amount_cents: number;
  payment_url: string;
  checkout_url: string | null;
  hosted_invoice_url: string | null;
  stripe_customer_id: string;
  stripe_object_id: string;
  idempotency_key: string;
  fallback_used: boolean;
  fallback_reason: string | null;
};

function asString(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "id" in value && typeof (value as { id: unknown }).id === "string") {
    return (value as { id: string }).id;
  }
  return "";
}

function stripeIdempotencyKey(input: CloseLeadInput, step: string): string {
  return `artex-close:${input.leadId}:${input.tier}:${input.mode}:${input.idempotencyKey}:${step}`;
}

function depositMetadata(lead: CrmLead, tier: DepositTier): Record<string, string> {
  return {
    lead_id: lead.lead_id,
    venture: lead.venture,
    tier,
    payment_stage: "deposit_50pct",
    revenue_type: "deposit_unearned",
  };
}

function customerIdFromList(payload: Record<string, unknown>): string {
  const data = Array.isArray(payload.data) ? payload.data : [];
  const first = data[0] && typeof data[0] === "object" ? (data[0] as { id?: unknown }) : null;
  return first ? asString(first.id) : "";
}

export function depositPaymentLink(tier: DepositTier, leadId: string, email: string): string {
  const url = new URL(TIERS[tier].checkout);
  url.searchParams.set("client_reference_id", leadId);
  if (email) url.searchParams.set("prefilled_email", email);
  return url.toString();
}

function depositAlreadyCleared(lead: CrmLead): boolean {
  const status = String(lead.deposit_status ?? "").trim().toLowerCase();
  return lead.stage2_unlocked === true || status === "cleared" || status === "paid";
}

function fallbackReason(error: unknown): string {
  if (error instanceof Error && error.message.trim()) return error.message.trim();
  return "Stripe could not create the deposit bill with the current key.";
}

async function findOrCreateCustomer(input: CloseLeadInput, lead: CrmLead, email: string, name: string): Promise<string> {
  if (lead.stripe_customer_id) return lead.stripe_customer_id;

  if (email) {
    try {
      const listed = await stripeRequest("GET", "customers", { query: { email, limit: "1" } });
      const existing = customerIdFromList(listed);
      if (existing) return existing;
    } catch (error) {
      if (!isStripePermissionError(error)) throw error;
    }
  }

  const query = `metadata["lead_id"]:"${lead.lead_id.replaceAll('"', "")}"`;
  try {
    const searched = await stripeRequest("GET", "customers/search", { query: { query } });
    const existing = customerIdFromList(searched);
    if (existing) return existing;
  } catch (error) {
    // Restricted keys without Search still create or reuse a customer by email list.
    if (!isStripePermissionError(error) && !(error instanceof Error && /search/i.test(error.message))) {
      throw error;
    }
  }

  const created = await stripeRequest("POST", "customers", {
    form: {
      email: email || undefined,
      name,
      "metadata[lead_id]": lead.lead_id,
      "metadata[venture]": lead.venture,
    },
    idempotencyKey: stripeIdempotencyKey(input, "customer"),
  });
  const customerId = asString(created.id);
  if (!customerId) throw new Error("Stripe customer create returned no id");
  return customerId;
}

function paymentMethodRejected(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const text = error.message.toLowerCase();
  return text.includes("us_bank_account") || text.includes("payment method type");
}

async function createCheckoutSession(
  input: CloseLeadInput,
  lead: CrmLead,
  customerId: string,
  priceId: string,
): Promise<{ id: string; url: string }> {
  const meta = depositMetadata(lead, input.tier);
  const baseForm = {
    mode: "payment",
    customer: customerId,
    "allowed_payment_method_types[0]": "card",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": 1,
    success_url: `${input.origin}/crm?deposit=success`,
    cancel_url: `${input.origin}/crm?deposit=cancel`,
    client_reference_id: lead.lead_id,
    "metadata[lead_id]": meta.lead_id,
    "metadata[venture]": meta.venture,
    "metadata[tier]": meta.tier,
    "metadata[payment_stage]": meta.payment_stage,
    "metadata[revenue_type]": meta.revenue_type,
    "payment_intent_data[metadata][lead_id]": meta.lead_id,
    "payment_intent_data[metadata][venture]": meta.venture,
    "payment_intent_data[metadata][tier]": meta.tier,
    "payment_intent_data[metadata][payment_stage]": meta.payment_stage,
    "payment_intent_data[metadata][revenue_type]": meta.revenue_type,
  };

  let session: Record<string, unknown>;
  try {
    session = await stripeRequest("POST", "checkout/sessions", {
      form: { ...baseForm, "allowed_payment_method_types[1]": "us_bank_account" },
      idempotencyKey: stripeIdempotencyKey(input, "checkout"),
    });
  } catch (error) {
    if (!paymentMethodRejected(error)) throw error;
    session = await stripeRequest("POST", "checkout/sessions", {
      form: baseForm,
      idempotencyKey: stripeIdempotencyKey(input, "checkout-card"),
    });
  }
  const id = asString(session.id);
  const url = asString(session.url);
  if (!id || !url) throw new Error("Stripe Checkout Session did not return a payment URL");
  return { id, url };
}

async function createHostedInvoice(
  input: CloseLeadInput,
  lead: CrmLead,
  customerId: string,
  priceId: string,
): Promise<{ id: string; url: string }> {
  const meta = depositMetadata(lead, input.tier);
  const invoiceForm = {
    customer: customerId,
    collection_method: "send_invoice",
    days_until_due: 7,
    auto_advance: "false",
    pending_invoice_items_behavior: "exclude",
    "payment_settings[payment_method_types][0]": "card",
    "metadata[lead_id]": meta.lead_id,
    "metadata[venture]": meta.venture,
    "metadata[tier]": meta.tier,
    "metadata[payment_stage]": meta.payment_stage,
    "metadata[revenue_type]": meta.revenue_type,
  };
  let invoice: Record<string, unknown>;
  try {
    invoice = await stripeRequest("POST", "invoices", {
      form: { ...invoiceForm, "payment_settings[payment_method_types][1]": "us_bank_account" },
      idempotencyKey: stripeIdempotencyKey(input, "invoice"),
    });
  } catch (error) {
    if (!paymentMethodRejected(error)) throw error;
    invoice = await stripeRequest("POST", "invoices", {
      form: invoiceForm,
      idempotencyKey: stripeIdempotencyKey(input, "invoice-card"),
    });
  }
  const invoiceId = asString(invoice.id);
  if (!invoiceId) throw new Error("Stripe invoice create returned no id");

  await stripeRequest("POST", "invoiceitems", {
    form: {
      customer: customerId,
      invoice: invoiceId,
      "pricing[price]": priceId,
      "metadata[lead_id]": meta.lead_id,
      "metadata[venture]": meta.venture,
      "metadata[tier]": meta.tier,
      "metadata[payment_stage]": meta.payment_stage,
      "metadata[revenue_type]": meta.revenue_type,
    },
    idempotencyKey: stripeIdempotencyKey(input, "invoice-item"),
  });

  const finalized = await stripeRequest("POST", `invoices/${encodeURIComponent(invoiceId)}/finalize`, {
    form: { auto_advance: "false" },
    idempotencyKey: stripeIdempotencyKey(input, "invoice-finalize"),
  });
  const url = asString(finalized.hosted_invoice_url);
  if (!url) throw new Error("Stripe invoice finalize did not return hosted_invoice_url");
  return { id: invoiceId, url };
}

export async function closeLeadDeposit(input: CloseLeadInput): Promise<CloseLeadResult> {
  if (!isDepositTier(input.tier)) throw new Error("tier must be starter, growth, or flagship");
  if (input.mode !== "checkout" && input.mode !== "invoice") throw new Error("mode must be checkout or invoice");
  if (!input.idempotencyKey.trim()) throw new Error("idempotency_key is required");

  await ensureDatabase();
  const lead = await getLead(input.leadId);
  if (!lead) throw new Error("lead not found");

  const catalog = DEPOSIT_TIERS[input.tier];
  const email = (input.customerEmail ?? lead.owner_email).trim();
  const name = (input.customerName ?? lead.owner_name ?? lead.business_name).trim() || lead.business_name;
  if (!name) throw new Error("customer_name is required");
  if (input.mode === "invoice" && !email) throw new Error("customer_email is required");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("customer_email is invalid");

  let customerId = lead.stripe_customer_id || "";
  let billed: { id: string; url: string };
  let fallbackUsed = false;
  let fallbackReasonText: string | null = null;

  try {
    if (!stripeSecretKey()) throw new Error("STRIPE_SECRET_KEY is not configured");
    customerId = await findOrCreateCustomer(input, lead, email, name);
    await sql(
      `update leads
       set stripe_customer_id = $2,
           owner_email = CASE WHEN COALESCE(owner_email, '') = '' THEN $3 ELSE owner_email END,
           updated_at = NOW()
       where lead_id = $1`,
      [lead.lead_id, customerId, email || null],
    );

    billed =
      input.mode === "checkout"
        ? await createCheckoutSession(input, lead, customerId, catalog.priceId)
        : await createHostedInvoice(input, lead, customerId, catalog.priceId);
  } catch (error) {
    fallbackUsed = true;
    fallbackReasonText = fallbackReason(error);
    billed = {
      id: `plink_fallback_${input.tier}`,
      url: depositPaymentLink(input.tier, lead.lead_id, email),
    };
  }

  const keepCleared = depositAlreadyCleared(lead);
  await sql(
    `update leads
     set deposit_status = CASE WHEN $5 THEN deposit_status ELSE 'link_sent' END,
         deposit_amount_cents = $2,
         deposit_checkout_url = $3,
         stripe_customer_id = coalesce($4, stripe_customer_id),
         stage2_unlocked = CASE WHEN $5 THEN TRUE ELSE FALSE END,
         updated_at = NOW()
     where lead_id = $1`,
    [lead.lead_id, catalog.amountCents, billed.url, customerId || null, keepCleared],
  );

  const stripeKey = stripeIdempotencyKey(input, input.mode === "checkout" ? "checkout" : "invoice");
  await appendStripeAudit({
    actor: input.actor,
    action: input.mode === "checkout" ? "close_lead_checkout" : "close_lead_invoice",
    stripeObjectId: billed.id,
    amountCents: catalog.amountCents,
    currency: "usd",
    paymentStage: "deposit_50pct",
    leadId: lead.lead_id,
    venture: lead.venture,
    idempotencyKey: stripeKey,
    status: "link_sent",
  });

  const updated = await getLead(lead.lead_id);
  if (!updated) throw new Error("lead update failed");

  return {
    lead: updated,
    mode: input.mode,
    tier: input.tier,
    amount_cents: catalog.amountCents,
    payment_url: billed.url,
    checkout_url: input.mode === "checkout" || fallbackUsed ? billed.url : null,
    hosted_invoice_url: input.mode === "invoice" && !fallbackUsed ? billed.url : null,
    stripe_customer_id: customerId,
    stripe_object_id: billed.id,
    idempotency_key: stripeKey,
    fallback_used: fallbackUsed,
    fallback_reason: fallbackReasonText,
  };
}
