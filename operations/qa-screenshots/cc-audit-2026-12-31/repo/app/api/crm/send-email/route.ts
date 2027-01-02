import { getLead, recordTouch } from "@/lib/crm-store";
import { allowGmailSend } from "@/lib/gmail-limit";
import { assertSafeEmail, getGmailConnection, sendGmailMessage } from "@/lib/gmail";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  if (!allowGmailSend()) {
    return Response.json({ error: "Gmail send rate limit reached" }, { status: 429, headers: { "cache-control": "private, no-store" } });
  }
  try {
    const body = (await request.json()) as { lead_id?: string; to?: string; subject?: string; body?: string };
    const leadId = String(body.lead_id ?? "");
    if (leadId === "gr-touch-nails-spa") {
      return Response.json({ error: "Channel switch, no Email #3" }, { status: 403 });
    }
    const lead = await getLead(leadId);
    if (!lead) return Response.json({ error: "lead not found" }, { status: 404 });
    const to = assertSafeEmail(String(lead.owner_email ?? ""), "To");
    const requestedTo = String(body.to ?? "").trim();
    if (requestedTo && requestedTo.toLowerCase() !== to.toLowerCase()) {
      return Response.json({ error: "to must match the lead email" }, { status: 400 });
    }
    const subject = String(body.subject ?? lead.draft_subject ?? "").trim();
    const message = String(body.body ?? lead.draft_body ?? "");
    if (!to || !subject || !message) {
      return Response.json({ error: "to, subject, and body are required" }, { status: 400 });
    }
    if (/[\r\n\0]/.test(subject)) {
      return Response.json({ error: "subject contains invalid header characters" }, { status: 400 });
    }
    const account = await getGmailConnection();
    if (!account.connected) {
      return Response.json({ error: "Gmail is not connected" }, { status: 503 });
    }
    const sent = await sendGmailMessage({ to, subject, body: message });
    const updated = await recordTouch({
      lead_id: lead.lead_id,
      touch_step: 2,
      channel: "gmail",
      gmail_message_id: sent.id,
      gmail_thread_id: sent.threadId,
    });
    return Response.json(
      { lead: updated, gmail_message_id: sent.id, gmail_thread_id: sent.threadId },
      { headers: { "cache-control": "private, no-store" } },
    );
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "send failed" }, { status: 400 });
  }
}
