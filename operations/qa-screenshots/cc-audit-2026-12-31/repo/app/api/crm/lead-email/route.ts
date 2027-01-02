import { setLeadEmail } from "@/lib/crm-store";
import { assertSafeEmail } from "@/lib/gmail";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  try {
    const body = (await request.json()) as { lead_id?: string; owner_email?: string };
    const leadId = String(body.lead_id ?? "").trim();
    if (!leadId) return Response.json({ error: "lead_id is required" }, { status: 400 });
    if (leadId === "gr-touch-nails-spa") {
      return Response.json({ error: "Channel switch, no Email #3" }, { status: 403 });
    }
    const ownerEmail = assertSafeEmail(String(body.owner_email ?? ""), "Email");
    const lead = await setLeadEmail(leadId, ownerEmail);
    return Response.json({ lead }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "email save failed" }, { status: 400 });
  }
}
