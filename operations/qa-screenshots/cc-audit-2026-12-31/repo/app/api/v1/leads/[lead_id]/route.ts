import { requireBotApiKey } from "@/lib/api-auth";
import { patchLead } from "@/lib/crm-store";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ lead_id: string }> }) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  try {
    const { lead_id: leadId } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const lead = await patchLead(decodeURIComponent(leadId), body);
    if (!lead) {
      return Response.json({ error: "lead not found" }, { status: 404, headers: { "cache-control": "private, no-store" } });
    }
    return Response.json({ lead }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "invalid lead" }, { status: 400 });
  }
}
