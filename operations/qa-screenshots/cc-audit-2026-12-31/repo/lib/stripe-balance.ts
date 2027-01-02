import { asCentsBig } from "./usd";

export type BalanceFee = {
  id: string;
  feeCents: bigint;
  netCents: bigint | null;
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

export function stripeApiKey(): string {
  return process.env.STRIPE_SECRET_KEY?.trim() || process.env.STRIPE_API_KEY?.trim() || "";
}

export function balanceTransactionFromObject(object: Record<string, unknown>): BalanceFee {
  const direct = readBalanceTransaction(object.balance_transaction);
  if (direct.id && direct.netCents !== null) return direct;

  const latestCharge = asRecord(object.latest_charge);
  const fromLatest = readBalanceTransaction(latestCharge.balance_transaction);
  if (fromLatest.id) return fromLatest;

  const charges = asRecord(object.charges);
  const data = Array.isArray(charges.data) ? charges.data : [];
  const fromCharge = readBalanceTransaction(asRecord(data[0]).balance_transaction);
  if (fromCharge.id) return fromCharge;

  return direct.id ? direct : { id: "", feeCents: 0n, netCents: null };
}

function readBalanceTransaction(raw: unknown): BalanceFee {
  if (typeof raw === "string" && raw) return { id: raw, feeCents: 0n, netCents: null };
  const record = asRecord(raw);
  const id = asString(record.id);
  if (!id) return { id: "", feeCents: 0n, netCents: null };
  const feeCents = asCentsBig(record.fee);
  const net = record.net === undefined || record.net === null ? null : asCentsBig(record.net);
  return { id, feeCents, netCents: net };
}

async function stripeGet(path: string, key: string): Promise<Record<string, unknown> | null> {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  if (!response.ok) return null;
  return asRecord(await response.json());
}

export async function resolveBalanceTransaction(
  object: Record<string, unknown>,
  paymentIntentId: string,
): Promise<BalanceFee> {
  const embedded = balanceTransactionFromObject(object);
  if (embedded.id && embedded.netCents !== null) return embedded;

  const key = stripeApiKey();
  if (!key) return embedded.id ? embedded : { id: "", feeCents: 0n, netCents: null };

  if (embedded.id && embedded.netCents === null) {
    const fetched = await stripeGet(`balance_transactions/${encodeURIComponent(embedded.id)}`, key);
    if (fetched) {
      const parsed = readBalanceTransaction(fetched);
      if (parsed.id && parsed.netCents !== null) return parsed;
    }
  }

  const intentId = paymentIntentId || asString(object.payment_intent) || (asString(object.object) === "payment_intent" ? asString(object.id) : "");
  if (!intentId) return embedded;

  const intent = await stripeGet(
    `payment_intents/${encodeURIComponent(intentId)}?expand[]=${encodeURIComponent("latest_charge.balance_transaction")}`,
    key,
  );
  if (!intent) return embedded;
  const resolved = balanceTransactionFromObject(intent);
  return resolved.id ? resolved : embedded;
}
