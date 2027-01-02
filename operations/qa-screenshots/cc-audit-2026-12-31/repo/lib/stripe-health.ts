import { CARE_PLAN_CENTS } from "./deposit-status";
import { stripeErrorPayload, stripeList, stripeSecretKey } from "./stripe-client";

export type HealthPaymentIntent = {
  id: string;
  amount_cents: number;
  status: string;
  customer_id: string;
  lead_id: string;
  failure_message: string;
};

export type HealthSubscription = {
  id: string;
  status: string;
  customer_id: string;
  lead_id: string;
  amount_cents: number;
};

export type HealthDispute = {
  id: string;
  amount_cents: number;
  status: string;
  evidence_due_utc: string | null;
  payment_intent_id: string;
};

export type StripeHealthSnapshot = {
  configured: boolean;
  failed_payment_intents: HealthPaymentIntent[];
  subscriptions: {
    active: HealthSubscription[];
    past_due: HealthSubscription[];
    unpaid: HealthSubscription[];
    canceled: HealthSubscription[];
  };
  active_mrr_cents: number;
  disputes: HealthDispute[];
  error: string | null;
  stripe_code: string | null;
  remediation: string | null;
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

function asCents(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value ?? 0);
  return Number.isFinite(parsed) ? Math.round(parsed) : 0;
}

function emptyHealth(configured: boolean): StripeHealthSnapshot {
  return {
    configured,
    failed_payment_intents: [],
    subscriptions: { active: [], past_due: [], unpaid: [], canceled: [] },
    active_mrr_cents: 0,
    disputes: [],
    error: null,
    stripe_code: null,
    remediation: null,
  };
}

function metadataLeadId(object: Record<string, unknown>): string {
  return asString(asRecord(object.metadata).lead_id);
}

function subscriptionAmount(object: Record<string, unknown>): number {
  const items = asRecord(object.items);
  const data = Array.isArray(items.data) ? items.data : [];
  const first = asRecord(data[0]);
  const price = asRecord(first.price);
  const amount = asCents(price.unit_amount || first.amount || CARE_PLAN_CENTS);
  return amount || CARE_PLAN_CENTS;
}

function isFailedIntent(object: Record<string, unknown>): boolean {
  const status = asString(object.status);
  if (status === "requires_payment_method" || status === "requires_action") return true;
  const error = asRecord(object.last_payment_error);
  return Boolean(asString(error.message) || asString(error.code));
}

function isOpenDispute(status: string): boolean {
  return status === "needs_response" || status === "warning_needs_response" || status === "under_review" || status === "warning_under_review";
}

export async function loadStripeHealth(): Promise<StripeHealthSnapshot> {
  if (!stripeSecretKey()) return emptyHealth(false);

  try {
    const [intents, subscriptions, disputes] = await Promise.all([
      stripeList("payment_intents"),
      stripeList("subscriptions", { status: "all" }),
      stripeList("disputes"),
    ]);

    const failed = intents.filter(isFailedIntent).map((item) => ({
      id: asString(item.id),
      amount_cents: asCents(item.amount),
      status: asString(item.status) || "requires_payment_method",
      customer_id: asString(item.customer),
      lead_id: metadataLeadId(item),
      failure_message: asString(asRecord(item.last_payment_error).message),
    }));

    const grouped = {
      active: [] as HealthSubscription[],
      past_due: [] as HealthSubscription[],
      unpaid: [] as HealthSubscription[],
      canceled: [] as HealthSubscription[],
    };
    for (const item of subscriptions) {
      const status = asString(item.status);
      if (status !== "active" && status !== "past_due" && status !== "unpaid" && status !== "canceled") continue;
      grouped[status].push({
        id: asString(item.id),
        status,
        customer_id: asString(item.customer),
        lead_id: metadataLeadId(item),
        amount_cents: subscriptionAmount(item),
      });
    }

    const openDisputes = disputes
      .filter((item) => isOpenDispute(asString(item.status)))
      .map((item) => {
        const due = asRecord(item.evidence_details).due_by;
        return {
          id: asString(item.id),
          amount_cents: asCents(item.amount),
          status: asString(item.status),
          evidence_due_utc: typeof due === "number" ? new Date(due * 1000).toISOString() : null,
          payment_intent_id: asString(item.payment_intent),
        };
      });

    return {
      configured: true,
      failed_payment_intents: failed,
      subscriptions: grouped,
      active_mrr_cents: grouped.active.reduce((sum, row) => sum + row.amount_cents, 0),
      disputes: openDisputes,
      error: null,
      stripe_code: null,
      remediation: null,
    };
  } catch (error) {
    const payload = stripeErrorPayload(error, "Could not load collections health from Stripe");
    return {
      ...emptyHealth(true),
      error: payload.error,
      stripe_code: payload.stripe_code,
      remediation: payload.remediation,
    };
  }
}
