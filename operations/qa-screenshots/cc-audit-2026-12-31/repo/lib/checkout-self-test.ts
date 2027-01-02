import { ensureDatabase, sql } from "./db";
import { stripeApiBase, stripeRequest, StripeRequestError } from "./stripe-client";

const SELF_TEST_ID = "starter-checkout-expire-2027-01";
const IDEMPOTENCY_KEY = "artex-checkout-self-test-2027-01";
const STARTER_PRICE = "price_1UqczgCB0SVsvppdXs6t7mQ7";
// Jan 2, 2027 11:59 PM CT is 2027-01-03 05:59:59.999 UTC.
const DEADLINE_MS = Date.parse("2027-01-03T05:59:59.999Z");

export const CHECKOUT_SELF_TEST = {
  id: SELF_TEST_ID,
  idempotencyKey: IDEMPOTENCY_KEY,
  deadline: "2027-01-03T05:59:59.999Z",
  price: STARTER_PRICE,
} as const;

function stripeAllowsSelfTest(): boolean {
  const base = stripeApiBase();
  if (base === "https://api.stripe.com") return true;
  return /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base);
}

export type CheckoutSelfTestResult = {
  session_id: string | null;
  status: string | null;
  error: string | null;
};

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function stripeErrorText(error: unknown): string {
  if (error instanceof StripeRequestError) return error.message;
  if (error instanceof Error && error.message.trim()) return error.message.trim();
  return "Stripe checkout self-test failed";
}

async function readStored(): Promise<CheckoutSelfTestResult | null> {
  const rows = await sql<{ session_id: string | null; status: string | null; error: string | null }>(
    "select session_id, status, error from checkout_self_test where id = $1",
    [SELF_TEST_ID],
  );
  if (!rows[0]) return null;
  return {
    session_id: rows[0].session_id,
    status: rows[0].status,
    error: rows[0].error,
  };
}

async function storeOutcome(result: CheckoutSelfTestResult): Promise<void> {
  await sql(
    `update checkout_self_test
     set session_id = $2, status = $3, error = $4, finished_at = NOW()
     where id = $1`,
    [SELF_TEST_ID, result.session_id, result.status, result.error],
  );
}

async function expireSession(sessionId: string): Promise<string> {
  const expired = await stripeRequest("POST", `checkout/sessions/${encodeURIComponent(sessionId)}/expire`, {
    idempotencyKey: `${IDEMPOTENCY_KEY}:expire`,
  });
  return asString(expired.status) || "expired";
}

export async function runCheckoutSelfTestOnce(): Promise<CheckoutSelfTestResult> {
  await ensureDatabase();
  const existing = await readStored();
  if (existing?.status || existing?.error) return existing;

  if (Date.now() > DEADLINE_MS) {
    return existing ?? { session_id: null, status: "inert", error: null };
  }

  if (!stripeAllowsSelfTest()) {
    return existing ?? { session_id: null, status: "skipped", error: null };
  }

  const locked = await sql<{ id: string }>(
    `insert into checkout_self_test (id, status)
     values ($1, 'locked')
     on conflict (id) do nothing
     returning id`,
    [SELF_TEST_ID],
  );
  if (locked.length === 0) {
    return (await readStored()) ?? { session_id: null, status: "locked", error: null };
  }

  let sessionId = "";
  let status = "";
  let errorText: string | null = null;
  try {
    const created = await stripeRequest("POST", "checkout/sessions", {
      form: {
        mode: "payment",
        "allowed_payment_method_types[0]": "card",
        "allowed_payment_method_types[1]": "us_bank_account",
        "line_items[0][price]": STARTER_PRICE,
        "line_items[0][quantity]": 1,
        success_url: "https://artex-command-center.apps.grok.bot/login",
        cancel_url: "https://artex-command-center.apps.grok.bot/login",
        "metadata[self_test]": "true",
      },
      idempotencyKey: IDEMPOTENCY_KEY,
    });
    sessionId = asString(created.id);
    status = asString(created.status) || "open";
    if (!sessionId) throw new Error("Stripe Checkout Session did not return an id");
  } catch (error) {
    errorText = stripeErrorText(error);
  }

  if (sessionId) {
    try {
      status = await expireSession(sessionId);
    } catch (error) {
      const expireError = stripeErrorText(error);
      errorText = errorText ? `${errorText}; expire: ${expireError}` : expireError;
      try {
        status = await expireSession(sessionId);
      } catch (retryError) {
        const retryText = stripeErrorText(retryError);
        errorText = `${errorText}; expire retry: ${retryText}`;
      }
    }
  }

  const result = { session_id: sessionId || null, status: status || null, error: errorText };
  await storeOutcome(result);
  return result;
}
