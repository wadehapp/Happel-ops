import { getLead } from "@/lib/crm-store";
import { sql } from "@/lib/db";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

function icsStamp(value: Date): string {
  return value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export async function GET(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const url = new URL(request.url);
  const leadId = (url.searchParams.get("lead_id") ?? "").trim();
  const lead = leadId ? await getLead(leadId) : null;
  if (!lead?.call_time) return Response.json({ error: "call time is not set" }, { status: 400 });
  const start = new Date(lead.call_time);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ARTEX Data//Command Center//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${lead.lead_id}-${start.getTime()}@artex-command-center`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:Call with ${lead.business_name.replace(/[\r\n,;]/g, " ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
  return new Response(body, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${lead.lead_id}-call.ics"`,
      "cache-control": "private, no-store",
    },
  });
}

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  try {
    const body = (await request.json()) as { lead_id?: string; call_time?: string; book?: boolean };
    const leadId = String(body.lead_id ?? "").trim();
    const callTime = String(body.call_time ?? "").trim();
    if (!leadId || !callTime || !Number.isFinite(Date.parse(callTime))) {
      return Response.json({ error: "lead_id and a valid call_time are required" }, { status: 400 });
    }
    const lead = await getLead(leadId);
    if (!lead) return Response.json({ error: "lead not found" }, { status: 404 });
    const nextStage =
      body.book && lead.stage !== "full_website_build" && lead.stage !== "deal_closed" ? "deal_in_progress" : lead.stage;
    await sql(
      `update leads set call_time = $2::timestamptz, stage = $3, updated_at = NOW() where lead_id = $1`,
      [leadId, new Date(callTime).toISOString(), nextStage],
    );
    const updated = await getLead(leadId);
    return Response.json({ lead: updated }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "call time update failed" },
      { status: 400 },
    );
  }
}
