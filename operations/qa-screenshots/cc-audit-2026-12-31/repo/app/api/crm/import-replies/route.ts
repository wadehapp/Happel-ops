import { importSorterQueue, listInboxMessages } from "@/lib/inbox-sorter";
import { loadCrmLeads } from "@/lib/crm-store";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const result = await importSorterQueue();
  const [{ leads }, messages] = await Promise.all([loadCrmLeads(), listInboxMessages()]);
  return Response.json(
    { ...result, leads, messages },
    { headers: { "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" } },
  );
}
