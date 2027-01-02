import { loadSignedAgreementsByLead } from "@/lib/agreement-store";
import { loadCrmLeads } from "@/lib/crm-store";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const [{ leads }, agreements] = await Promise.all([loadCrmLeads(), loadSignedAgreementsByLead()]);
  return Response.json(
    { leads, agreements },
    { headers: { "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow", "x-frame-options": "DENY" } },
  );
}
