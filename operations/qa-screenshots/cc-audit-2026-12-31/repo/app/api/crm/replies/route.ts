import { listInboxMessages, markInboxMessageRead } from "@/lib/inbox-sorter";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const messages = await listInboxMessages();
  return Response.json({ messages }, { headers: { "cache-control": "private, no-store" } });
}

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => ({}))) as { message_id?: string };
  const messageId = String(body.message_id ?? "").trim();
  if (!messageId) return Response.json({ error: "message_id is required" }, { status: 400 });
  await markInboxMessageRead(messageId);
  const messages = await listInboxMessages();
  return Response.json({ messages }, { headers: { "cache-control": "private, no-store" } });
}
