import { requireBotApiKey } from "@/lib/api-auth";
import { deleteSimulationLeads, listLeads } from "@/lib/crm-store";
import { loadDemoViewCounts } from "@/lib/demo-views";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

export async function GET(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  const url = new URL(request.url);
  const leads = await listLeads({
    venture: url.searchParams.get("venture") ?? undefined,
    stage: url.searchParams.get("stage") ?? undefined,
    batch: url.searchParams.get("batch") ?? undefined,
  });
  const demo_views = await loadDemoViewCounts();
  return Response.json({ leads, demo_views }, { headers: NO_STORE });
}

export { POST } from "@/app/api/v1/leads/route";

export async function DELETE(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  const url = new URL(request.url);
  if (url.searchParams.get("sim_only") !== "true") {
    return Response.json({ error: "sim_only=true is required" }, { status: 400, headers: NO_STORE });
  }
  const deleted = await deleteSimulationLeads();
  return Response.json({ deleted, sim_only: true }, { headers: NO_STORE });
}
