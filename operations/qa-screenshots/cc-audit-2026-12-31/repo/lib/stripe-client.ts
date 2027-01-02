const STRIPE_VERSION = "2026-12-16.endive";

export function stripeSecretKey(): string {
  return process.env.STRIPE_SECRET_KEY?.trim() ?? "";
}

export function stripeApiBase(): string {
  return (process.env.STRIPE_API_BASE?.trim() || "https://api.stripe.com").replace(/\/$/, "");
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function encodeStripeForm(fields: Record<string, string | number | boolean | undefined | null>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null) continue;
    params.append(key, String(value));
  }
  return params.toString();
}

export async function stripeList(
  path: string,
  query: Record<string, string> = {},
): Promise<Record<string, unknown>[]> {
  const payload = await stripeRequest("GET", path, { query: { limit: "100", ...query } });
  return Array.isArray(payload.data) ? payload.data.filter((item) => item && typeof item === "object") as Record<string, unknown>[] : [];
}

export async function stripeRequest(
  method: "GET" | "POST",
  path: string,
  options: {
    form?: Record<string, string | number | boolean | undefined | null>;
    query?: Record<string, string>;
    idempotencyKey?: string;
  } = {},
): Promise<Record<string, unknown>> {
  const key = stripeSecretKey();
  if (!key) throw new Error("STRIPE_SECRET_KEY is not configured");

  const url = new URL(`${stripeApiBase()}/v1/${path.replace(/^\//, "")}`);
  if (options.query) {
    for (const [name, value] of Object.entries(options.query)) url.searchParams.set(name, value);
  }

  const headers: Record<string, string> = {
    authorization: `Bearer ${key}`,
    "stripe-version": STRIPE_VERSION,
  };
  if (options.idempotencyKey) headers["idempotency-key"] = options.idempotencyKey;
  if (method === "POST") headers["content-type"] = "application/x-www-form-urlencoded";

  const response = await fetch(url, {
    method,
    headers,
    body: method === "POST" ? encodeStripeForm(options.form ?? {}) : undefined,
    cache: "no-store",
  });
  const payload = asRecord(await response.json().catch(() => ({})));
  if (!response.ok) {
    const error = asRecord(payload.error);
    const raw = typeof error.message === "string" ? error.message : `Stripe ${method} ${path} failed`;
    const code = typeof error.code === "string" ? error.code : "";
    const type = typeof error.type === "string" ? error.type : "";
    throw new StripeRequestError(formatStripeError(raw, code, type, response.status), {
      status: response.status,
      code,
      type,
    });
  }
  return payload;
}

export class StripeRequestError extends Error {
  status: number;
  code: string;
  type: string;

  constructor(message: string, details: { status: number; code: string; type: string }) {
    super(message);
    this.name = "StripeRequestError";
    this.status = details.status;
    this.code = details.code;
    this.type = details.type;
  }
}

export function isStripePermissionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const text = error.message.toLowerCase();
  if (text.includes("permission")) return true;
  return error instanceof StripeRequestError && error.status === 403;
}

function formatStripeError(message: string, code: string, type: string, status: number): string {
  const permission =
    status === 403 ||
    type === "invalid_request_error" && message.toLowerCase().includes("permission") ||
    message.toLowerCase().includes("does not have the required permissions") ||
    code === "permission_error";
  if (!permission) return message;
  return `${message} Open Stripe Dashboard, then Developers, then API keys. Edit the restricted key used by STRIPE_SECRET_KEY and grant the permission named in this error.`;
}

export type StripeErrorPayload = {
  error: string;
  stripe_code: string;
  remediation: string;
};

export function stripeErrorPayload(error: unknown, fallback: string): StripeErrorPayload {
  if (error instanceof StripeRequestError) {
    const permission = isStripePermissionError(error);
    return {
      error: error.message,
      stripe_code: error.code || error.type || `http_${error.status}`,
      remediation: permission
        ? "Edit the restricted Stripe key and grant the missing permission, then try again."
        : "Check the customer details and the Stripe key permissions, then try again.",
    };
  }
  const message = error instanceof Error ? error.message : fallback;
  if (message.includes("STRIPE_SECRET_KEY")) {
    return {
      error: "STRIPE_SECRET_KEY is not configured",
      stripe_code: "missing_stripe_secret_key",
      remediation: "Add STRIPE_SECRET_KEY to the app secrets, then try again.",
    };
  }
  if (message === "lead not found") {
    return {
      error: message,
      stripe_code: "lead_not_found",
      remediation: "Refresh CRM and open the lead again.",
    };
  }
  if (message === "customer_email is required") {
    return {
      error: "Customer email is required for a hosted invoice.",
      stripe_code: "customer_email_required",
      remediation: "Enter a customer email, or switch Billing mode to Checkout Link.",
    };
  }
  return {
    error: message || fallback,
    stripe_code: "stripe_request_failed",
    remediation: "Review the Stripe error, correct the customer details or key permissions, then try again.",
  };
}

export function stripeErrorStatus(error: unknown): number {
  if (error instanceof StripeRequestError) {
    if (error.status === 403 || isStripePermissionError(error)) return 403;
    return 400;
  }
  const message = error instanceof Error ? error.message : "";
  if (message === "lead not found") return 404;
  if (message.includes("STRIPE_SECRET_KEY")) return 503;
  if (message.toLowerCase().includes("permission")) return 403;
  return 400;
}
