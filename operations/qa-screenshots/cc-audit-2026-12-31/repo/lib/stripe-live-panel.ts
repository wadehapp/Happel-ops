import { CARE_PLAN_CENTS } from "./deposit-status";
import { stripeList, stripeRequest, stripeSecretKey } from "./stripe-client";
import { centsToUsd } from "./usd";

export type StripePanelIssue = {
  section: string;
  message: string;
};

export type StripePanelLink = {
  id: string;
  label: string;
  url: string;
  dashboard_url: string;
};

export type StripePanelRow = {
  id: string;
  created_utc: string;
  label: string;
  amount_usd: string;
  status: string;
  dashboard_url: string;
};

export type StripeLivePanel = {
  configured: boolean;
  livemode: boolean | null;
  balance: {
    available_usd: string;
    pending_usd: string;
  } | null;
  payment_links: StripePanelLink[];
  charges: StripePanelRow[];
  invoices: StripePanelRow[];
  payouts: StripePanelRow[];
  subscriptions: {
    active_count: number;
    mrr_usd: string;
    rows: StripePanelRow[];
  };
  issues: StripePanelIssue[];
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

function usdFromBalance(entries: unknown): string {
  const rows = Array.isArray(entries) ? entries : [];
  const usd = rows
    .map((item) => asRecord(item))
    .filter((item) => asString(item.currency) === "usd" || !asString(item.currency))
    .reduce((sum, item) => sum + asCents(item.amount), 0);
  return centsToUsd(usd);
}

function stamp(value: unknown): string {
  const seconds = typeof value === "number" ? value : Number(value ?? 0);
  if (!Number.isFinite(seconds) || seconds <= 0) return "";
  return new Date(seconds * 1000).toISOString();
}

function linkLabel(link: Record<string, unknown>): string {
  const meta = asRecord(link.metadata);
  const tier = asString(meta.tier);
  if (tier === "starter") return "Starter deposit";
  if (tier === "growth") return "Growth deposit";
  if (tier === "flagship") return "Flagship deposit";
  if (tier === "care_plan") return "Care Plan $90/mo";
  return asString(link.id) || "Payment link";
}

function issueMessage(section: string, error: unknown): StripePanelIssue {
  const message = error instanceof Error ? error.message : `Could not load ${section}`;
  return { section, message };
}

async function loadSection<T>(section: string, issues: StripePanelIssue[], fallback: T, load: () => Promise<T>): Promise<T> {
  try {
    return await load();
  } catch (error) {
    issues.push(issueMessage(section, error));
    return fallback;
  }
}

function subscriptionAmount(item: Record<string, unknown>): number {
  const items = asRecord(item.items);
  const data = Array.isArray(items.data) ? items.data : [];
  const first = asRecord(data[0]);
  const price = asRecord(first.price);
  return asCents(price.unit_amount) || CARE_PLAN_CENTS;
}

export async function loadStripeLivePanel(): Promise<StripeLivePanel> {
  const empty: StripeLivePanel = {
    configured: false,
    livemode: null,
    balance: null,
    payment_links: [],
    charges: [],
    invoices: [],
    payouts: [],
    subscriptions: { active_count: 0, mrr_usd: "0.00", rows: [] },
    issues: [],
  };
  if (!stripeSecretKey()) {
    empty.issues.push({
      section: "connection",
      message: "STRIPE_SECRET_KEY is not configured on this server.",
    });
    return empty;
  }

  const issues: StripePanelIssue[] = [];
  const balancePayload = await loadSection("balance", issues, null, () => stripeRequest("GET", "balance"));
  const links = await loadSection("payment links", issues, [], () => stripeList("payment_links", { active: "true", limit: "20" }));
  const charges = await loadSection("charges", issues, [], () => stripeList("charges", { limit: "10" }));
  const invoices = await loadSection("invoices", issues, [], () => stripeList("invoices", { limit: "10" }));
  const payouts = await loadSection("payouts", issues, [], () => stripeList("payouts", { limit: "10" }));
  const subscriptions = await loadSection("subscriptions", issues, [], () =>
    stripeList("subscriptions", { status: "all", limit: "20" }),
  );

  const active = subscriptions.filter((item) => asString(item.status) === "active" || asString(item.status) === "trialing");
  const mrrCents = active.reduce((sum, item) => sum + subscriptionAmount(item), 0);

  return {
    configured: true,
    livemode: balancePayload ? balancePayload.livemode === true : null,
    balance: balancePayload
      ? {
          available_usd: usdFromBalance(balancePayload.available),
          pending_usd: usdFromBalance(balancePayload.pending),
        }
      : null,
    payment_links: links
      .filter((item) => item.active !== false && asString(item.url))
      .map((item) => ({
        id: asString(item.id),
        label: linkLabel(item),
        url: asString(item.url),
        dashboard_url: `https://dashboard.stripe.com/payment-links/${encodeURIComponent(asString(item.id))}`,
      })),
    charges: charges.map((item) => ({
      id: asString(item.id),
      created_utc: stamp(item.created),
      label: asString(item.description) || asString(item.id),
      amount_usd: centsToUsd(asCents(item.amount)),
      status: asString(item.status) || "unknown",
      dashboard_url: `https://dashboard.stripe.com/payments/${encodeURIComponent(asString(item.id))}`,
    })),
    invoices: invoices.map((item) => ({
      id: asString(item.id),
      created_utc: stamp(item.created),
      label: asString(item.number) || asString(item.id),
      amount_usd: centsToUsd(asCents(item.amount_due || item.total)),
      status: asString(item.status) || "unknown",
      dashboard_url: `https://dashboard.stripe.com/invoices/${encodeURIComponent(asString(item.id))}`,
    })),
    payouts: payouts.map((item) => ({
      id: asString(item.id),
      created_utc: stamp(item.created),
      label: asString(item.id),
      amount_usd: centsToUsd(asCents(item.amount)),
      status: asString(item.status) || "unknown",
      dashboard_url: `https://dashboard.stripe.com/payouts/${encodeURIComponent(asString(item.id))}`,
    })),
    subscriptions: {
      active_count: active.length,
      mrr_usd: centsToUsd(mrrCents),
      rows: subscriptions.map((item) => ({
        id: asString(item.id),
        created_utc: stamp(item.created),
        label: asString(item.id),
        amount_usd: centsToUsd(subscriptionAmount(item)),
        status: asString(item.status) || "unknown",
        dashboard_url: `https://dashboard.stripe.com/subscriptions/${encodeURIComponent(asString(item.id))}`,
      })),
    },
    issues,
  };
}
