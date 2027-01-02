import { requestHasValidSession } from "@/lib/dashboard-auth";
import { listStripeAuditLog } from "@/lib/stripe-audit";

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
  const rows = await listStripeAuditLog(50);
  return Response.json({ rows }, { headers: NO_STORE });
}
