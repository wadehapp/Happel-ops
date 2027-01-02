import { requestHasValidSession } from "@/lib/dashboard-auth";
import { loadStripeHealth } from "@/lib/stripe-health";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

export async function GET(request: Request) {
  const sessionOk = await requestHasValidSession(request);
  if (!sessionOk) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: NO_STORE });
  }
  const health = await loadStripeHealth();
  return Response.json(health, { headers: NO_STORE });
}
