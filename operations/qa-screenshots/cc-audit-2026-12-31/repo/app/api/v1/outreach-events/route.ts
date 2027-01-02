import { requireBotApiKey } from "@/lib/api-auth";
import { getLead, insertOutreachEvent, listEvents, recordTouch } from "@/lib/crm-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  const url = new URL(request.url);
  const events = await listEvents({
    lead_id: url.searchParams.get("lead_id") ?? undefined,
    venture: url.searchParams.get("venture") ?? undefined,
  });
  return Response.json({ events }, { headers: { "cache-control": "private, no-store" } });
}

export async function POST(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const leadId = String(body.lead_id ?? "");
    const lead = await getLead(leadId);
    if (!lead) return Response.json({ error: "lead not found" }, { status: 404 });
    const touchStep = Number(body.touch_step);
    if (![1, 2, 3].includes(touchStep)) {
      return Response.json({ error: "touch_step must be 1, 2, or 3" }, { status: 400 });
    }
    const channel = String(body.channel ?? "");
    if (!["fb_dm", "ig_dm", "gmail", "sms", "phone"].includes(channel)) {
      return Response.json({ error: "invalid channel" }, { status: 400 });
    }
    if (body.direction === "inbound") {
      await insertOutreachEvent({
        lead_id: lead.lead_id,
        venture: lead.venture,
        touch_step: touchStep,
        channel,
        direction: "inbound",
        status: String(body.status ?? "received"),
        gmail_message_id: body.gmail_message_id ? String(body.gmail_message_id) : null,
        gmail_thread_id: body.gmail_thread_id ? String(body.gmail_thread_id) : null,
        note: body.note ? String(body.note) : null,
      });
    } else {
      await recordTouch({
        lead_id: lead.lead_id,
        touch_step: touchStep as 1 | 2 | 3,
        channel,
        outcome: body.note ? String(body.note) : undefined,
        gmail_message_id: body.gmail_message_id ? String(body.gmail_message_id) : undefined,
        gmail_thread_id: body.gmail_thread_id ? String(body.gmail_thread_id) : undefined,
      });
    }
    const events = await listEvents({ lead_id: lead.lead_id });
    return Response.json({ events }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "invalid event" }, { status: 400 });
  }
}
