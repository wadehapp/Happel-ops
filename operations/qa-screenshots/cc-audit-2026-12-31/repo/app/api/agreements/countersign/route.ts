import { parseTier, TIERS, WADE_SIGNED_TITLE } from "@/lib/agreement";
import { applyWadeSignature, signatureIsValid } from "@/lib/agreement-store";
import { clientIp, requestHasValidSession } from "@/lib/dashboard-auth";
import { getLead } from "@/lib/crm-store";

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

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const leadId = String(body.lead_id ?? "").trim();
  const tier = parseTier(String(body.tier ?? ""));
  const signedName = String(body.signed_name ?? "").trim() || "Wade Happel";
  const signedTitle = String(body.signed_title ?? "").trim() || WADE_SIGNED_TITLE;
  const signatureData = String(body.signature_data ?? "").trim();
  if (!leadId) {
    return Response.json({ error: "lead_id is required" }, { status: 400, headers: NO_STORE });
  }
  if (!signatureIsValid(signatureData)) {
    return Response.json({ error: "Type or draw a provider signature before signing." }, { status: 400, headers: NO_STORE });
  }

  const lead = await getLead(leadId);
  if (!lead) {
    return Response.json({ error: "lead not found" }, { status: 404, headers: NO_STORE });
  }

  const agreement = await applyWadeSignature({
    leadId,
    businessName: lead.business_name,
    tier,
    depositCents: TIERS[tier].depositCents,
    signedName,
    signedTitle,
    signatureData,
    signedIp: clientIp(request),
  });
  return Response.json({ agreement }, { headers: NO_STORE });
}
