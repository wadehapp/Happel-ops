import { parseTier } from "@/lib/agreement";
import { loadAgreementForLead, publicAgreementView } from "@/lib/agreement-store";
import { getLead } from "@/lib/crm-store";
import { leadSignTokenMatches } from "@/lib/sign-token";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const leadId = (url.searchParams.get("lead") ?? "").trim();
  const code = (url.searchParams.get("code") ?? "").trim();
  const tier = parseTier(url.searchParams.get("tier"));
  const allowed = leadId ? await leadSignTokenMatches(leadId, code) : false;
  const lead = allowed ? await getLead(leadId) : null;
  const agreement = allowed ? await loadAgreementForLead(leadId, tier) : null;
  return Response.json(
    {
      lead_id: allowed ? leadId : "",
      tier,
      business_name: lead?.business_name || agreement?.business_name || "",
      agreement: agreement ? publicAgreementView(agreement) : null,
    },
    { headers: NO_STORE },
  );
}
