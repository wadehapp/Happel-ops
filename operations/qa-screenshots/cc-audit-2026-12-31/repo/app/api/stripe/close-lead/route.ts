import { isDepositTier } from "@/lib/deposit-status";
import { OWNER_EMAIL, requestHasValidSession } from "@/lib/dashboard-auth";
import { closeLeadDeposit } from "@/lib/stripe-close";
import { stripeErrorPayload, stripeErrorStatus } from "@/lib/stripe-client";

export const dynamic = "force-dynamic";

const PUBLIC_ORIGIN = "https://artex-command-center.apps.grok.bot";

function checkoutReturnOrigin(request: Request): string {
  const url = new URL(request.url);
  if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return url.origin;
  return PUBLIC_ORIGIN;
}

const NO_STORE = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

function validationError(error: string, stripeCode: string, remediation: string, status = 400) {
  return Response.json({ error, stripe_code: stripeCode, remediation }, { status, headers: NO_STORE });
}

export async function POST(request: Request) {
  const sessionOk = await requestHasValidSession(request);
  if (!sessionOk) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const leadId = typeof body.lead_id === "string" ? body.lead_id.trim() : "";
    const tier = typeof body.tier === "string" ? body.tier.trim() : "";
    const mode = typeof body.mode === "string" ? body.mode.trim() : "";
    const idempotencyKey = typeof body.idempotency_key === "string" ? body.idempotency_key.trim() : "";
    if (!leadId) {
      return validationError("lead_id is required", "lead_id_required", "Open Close and Bill Deposit from a CRM lead.");
    }
    if (!isDepositTier(tier)) {
      return validationError(
        "tier must be starter, growth, or flagship",
        "invalid_tier",
        "Choose Starter, Growth, or Flagship.",
      );
    }
    if (mode !== "checkout" && mode !== "invoice") {
      return validationError("mode must be checkout or invoice", "invalid_mode", "Choose Checkout Link or Hosted Invoice.");
    }
    if (!idempotencyKey) {
      return validationError(
        "idempotency_key is required",
        "idempotency_key_required",
        "Retry Close and Bill Deposit from the CRM modal.",
      );
    }

    const origin = checkoutReturnOrigin(request);
    const result = await closeLeadDeposit({
      leadId,
      tier,
      mode,
      customerEmail: typeof body.customer_email === "string" ? body.customer_email : undefined,
      customerName: typeof body.customer_name === "string" ? body.customer_name : undefined,
      idempotencyKey,
      origin,
      actor: OWNER_EMAIL,
    });
    return Response.json(result, { headers: NO_STORE });
  } catch (error) {
    const payload = stripeErrorPayload(error, "close lead failed");
    return Response.json(payload, { status: stripeErrorStatus(error), headers: NO_STORE });
  }
}
