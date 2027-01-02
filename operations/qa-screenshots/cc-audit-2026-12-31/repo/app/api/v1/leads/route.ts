import { requireBotApiKey } from "@/lib/api-auth";
import { listLeads, upsertLead } from "@/lib/crm-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  const url = new URL(request.url);
  const leads = await listLeads({
    venture: url.searchParams.get("venture") ?? undefined,
    stage: url.searchParams.get("stage") ?? undefined,
    batch: url.searchParams.get("batch") ?? undefined,
  });
  return Response.json({ leads }, { headers: { "cache-control": "private, no-store" } });
}

export async function POST(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const lead = await upsertLead(body);
    return Response.json({ lead }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "invalid lead" }, { status: 400 });
  }
}
