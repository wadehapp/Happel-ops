import { OWNER_EMAIL, requestHasValidSession } from "@/lib/dashboard-auth";
import { createCustomerPortalSession } from "@/lib/stripe-portal";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

function safePortalReturnUrl(request: Request, value: unknown): string {
  const origin = new URL(request.url).origin;
  const fallback = `${origin}/crm`;
  if (typeof value !== "string" || !value.trim()) return fallback;
  try {
    const url = new URL(value, origin);
    if (url.origin !== origin) return fallback;
    if (url.username || url.password) return fallback;
    if (url.protocol !== "http:" && url.protocol !== "https:") return fallback;
    return `${url.origin}${url.pathname}${url.search}`;
  } catch {
    return fallback;
  }
}

export async function POST(request: Request) {
  const sessionOk = await requestHasValidSession(request);
  if (!sessionOk) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const leadId = typeof body.lead_id === "string" ? body.lead_id.trim() : "";
    if (!leadId) return Response.json({ error: "lead_id is required" }, { status: 400, headers: NO_STORE });
    const returnUrl = safePortalReturnUrl(request, body.return_url);
    const result = await createCustomerPortalSession({
      leadId,
      returnUrl,
      actor: OWNER_EMAIL,
    });
    return Response.json({ url: result.url }, { headers: NO_STORE });
  } catch (error) {
    const message = error instanceof Error ? error.message : "customer portal failed";
    const status = message === "lead not found" ? 404 : message.includes("STRIPE_SECRET_KEY") ? 503 : 400;
    return Response.json({ error: message }, { status, headers: NO_STORE });
  }
}
