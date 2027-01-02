import { parseTier } from "@/lib/agreement";
import { loadAgreementForLead } from "@/lib/agreement-store";
import { requestHasValidSession } from "@/lib/dashboard-auth";
import { ensureLeadSignToken } from "@/lib/sign-token";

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
  const url = new URL(request.url);
  const leadId = (url.searchParams.get("lead_id") ?? "").trim();
  const tierRaw = (url.searchParams.get("tier") ?? "").trim();
  if (!leadId) {
    return Response.json({ error: "lead_id is required" }, { status: 400, headers: NO_STORE });
  }
  const agreement = await loadAgreementForLead(leadId, tierRaw ? parseTier(tierRaw) : undefined);
  const signToken = await ensureLeadSignToken(leadId);
  return Response.json({ agreement, sign_token: signToken }, { headers: NO_STORE });
}
