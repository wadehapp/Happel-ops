import { isBounceNotice } from "@/lib/bounce";
import { listEvents, loadCrmLeads, markLeadReplied } from "@/lib/crm-store";
import { allowGmailSync, MAX_SYNC_THREADS } from "@/lib/gmail-limit";
import { assertSafeEmail, fetchGmailThread, getGmailConnection, headerValue, listGmailThreads } from "@/lib/gmail";
import { requireViewer } from "@/lib/require-viewer";
import type { CrmLead } from "@/lib/crm-types";

export const dynamic = "force-dynamic";

function leadEmail(lead: CrmLead): string | null {
  const raw = lead.owner_email.trim().toLowerCase();
  if (!raw) return null;
  try {
    return assertSafeEmail(raw, "Lead email").toLowerCase();
  } catch {
    return null;
  }
}

function senderAddress(fromHeader: string): string {
  const angled = fromHeader.match(/<([^>]+)>/);
  return (angled?.[1] ?? fromHeader).trim().toLowerCase();
}

async function discoverInboxThreads(
  leads: CrmLead[],
  known: Map<string, string>,
): Promise<void> {
  const remaining = MAX_SYNC_THREADS - known.size;
  if (remaining <= 0) return;

  const emailToLead = new Map<string, string>();
  for (const lead of leads) {
    const email = leadEmail(lead);
    if (email && !emailToLead.has(email)) emailToLead.set(email, lead.lead_id);
  }
  const emails = [...emailToLead.keys()];
  if (emails.length === 0) return;

  const batchSize = 8;
  for (let index = 0; index < emails.length && known.size < MAX_SYNC_THREADS; index += batchSize) {
    const batch = emails.slice(index, index + batchSize);
    const query = `in:inbox newer_than:90d (${batch.map((email) => `from:${email}`).join(" OR ")})`;
    const found = await listGmailThreads(query, MAX_SYNC_THREADS - known.size);
    for (const thread of found) {
      if (known.has(thread.id) || known.size >= MAX_SYNC_THREADS) continue;
      const detail = await fetchGmailThread(thread.id);
      for (const message of detail.messages ?? []) {
        const from = senderAddress(headerValue(message.payload?.headers, "From"));
        const leadId = emailToLead.get(from);
        if (!leadId) continue;
        known.set(thread.id, leadId);
        break;
      }
    }
  }
}

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  if (!allowGmailSync()) {
    return Response.json({ error: "Gmail sync rate limit reached" }, { status: 429, headers: { "cache-control": "private, no-store" } });
  }
  try {
    const account = await getGmailConnection();
    if (!account.connected || !account.account_email) {
      return Response.json({ error: "Gmail is not connected" }, { status: 503 });
    }
    const { leads } = await loadCrmLeads();
    const events = await listEvents({});
    const threads = new Map<string, string>();
    for (const lead of leads) {
      if (lead.gmail_thread_id) threads.set(lead.gmail_thread_id, lead.lead_id);
    }
    for (const event of events) {
      if (event.gmail_thread_id && !threads.has(event.gmail_thread_id)) {
        threads.set(event.gmail_thread_id, event.lead_id);
      }
    }
    await discoverInboxThreads(leads, threads);
    const threadEntries = [...threads.entries()].slice(0, MAX_SYNC_THREADS);
    const leadById = new Map(leads.map((lead) => [lead.lead_id, lead]));
    let newReplies = 0;
    const updated: string[] = [];

    for (const [threadId, leadId] of threadEntries) {
      const lead = leadById.get(leadId);
      if (!lead) continue;
      const thread = await fetchGmailThread(threadId);
      for (const message of thread.messages ?? []) {
        const from = headerValue(message.payload?.headers, "From").toLowerCase();
        const subject = headerValue(message.payload?.headers, "Subject");
        if (!from || from.includes(account.account_email.toLowerCase())) continue;
        if (isBounceNotice({ from, subject })) continue;
        const before = lead.stage;
        await markLeadReplied(lead.lead_id, message.id, threadId, { from, subject });
        if (before !== "replied") {
          newReplies += 1;
          if (!updated.includes(lead.lead_id)) updated.push(lead.lead_id);
        }
      }
    }

    return Response.json(
      { checked: threadEntries.length, new_replies: newReplies, updated_leads: updated },
      { headers: { "cache-control": "private, no-store" } },
    );
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "sync failed" },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }
}
