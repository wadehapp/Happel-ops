import { recordTouch } from "@/lib/crm-store";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  try {
    const body = (await request.json()) as {
      lead_id?: string;
      touch_step?: number;
      channel?: string;
      outcome?: string;
    };
    const leadId = String(body.lead_id ?? "");
    const touchStep = Number(body.touch_step);
    const channel = String(body.channel ?? "");
    if (!leadId || ![1, 3].includes(touchStep)) {
      return Response.json({ error: "lead_id and touch_step 1 or 3 are required" }, { status: 400 });
    }
    if (touchStep === 1 && !["fb_dm", "ig_dm"].includes(channel)) {
      return Response.json({ error: "Touch 1 channel must be fb_dm or ig_dm" }, { status: 400 });
    }
    if (touchStep === 3 && !["sms", "phone"].includes(channel)) {
      return Response.json({ error: "Touch 3 channel must be sms or phone" }, { status: 400 });
    }
    const lead = await recordTouch({
      lead_id: leadId,
      touch_step: touchStep as 1 | 3,
      channel,
      outcome: body.outcome,
    });
    return Response.json({ lead }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "touch failed" }, { status: 400 });
  }
}
