import { moveLeadStage } from "@/lib/crm-store";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  try {
    const body = (await request.json()) as { lead_id?: string; stage?: string };
    const leadId = String(body.lead_id ?? "").trim();
    const stage = String(body.stage ?? "").trim();
    if (!leadId || !stage) return Response.json({ error: "lead_id and stage are required" }, { status: 400 });
    const lead = await moveLeadStage(leadId, stage);
    return Response.json({ lead }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "stage update failed" },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }
}
