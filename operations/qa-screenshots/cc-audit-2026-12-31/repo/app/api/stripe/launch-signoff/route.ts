import { isDepositTier } from "@/lib/deposit-status";
import { OWNER_EMAIL, requestHasValidSession } from "@/lib/dashboard-auth";
import { stripeErrorPayload, stripeErrorStatus } from "@/lib/stripe-client";
import { launchSignoff, Stage2LockedError } from "@/lib/stripe-launch";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

export async function POST(request: Request) {
  const sessionOk = await requestHasValidSession(request);
  if (!sessionOk) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const leadId = typeof body.lead_id === "string" ? body.lead_id.trim() : "";
    const tier = typeof body.tier === "string" ? body.tier.trim() : "";
    const idempotencyKey = typeof body.idempotency_key === "string" ? body.idempotency_key.trim() : "";
    if (!leadId) return Response.json({ error: "lead_id is required" }, { status: 400, headers: NO_STORE });
    if (!isDepositTier(tier)) {
      return Response.json({ error: "tier must be starter, growth, or flagship" }, { status: 400, headers: NO_STORE });
    }
    if (typeof body.activate_care_plan !== "boolean") {
      return Response.json({ error: "activate_care_plan must be a boolean" }, { status: 400, headers: NO_STORE });
    }
    if (!idempotencyKey) {
      return Response.json({ error: "idempotency_key is required" }, { status: 400, headers: NO_STORE });
    }

    const result = await launchSignoff({
      leadId,
      tier,
      activateCarePlan: body.activate_care_plan,
      idempotencyKey,
      actor: OWNER_EMAIL,
    });
    return Response.json(result, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof Stage2LockedError) {
      return Response.json(
        {
          error: error.message,
          stripe_code: "stage2_locked",
          remediation: "Wait until the 50 percent deposit clears in Stripe, then open Launch Sign-Off again.",
        },
        { status: 409, headers: NO_STORE },
      );
    }
    const payload = stripeErrorPayload(error, "launch signoff failed");
    return Response.json(payload, { status: stripeErrorStatus(error), headers: NO_STORE });
  }
}
