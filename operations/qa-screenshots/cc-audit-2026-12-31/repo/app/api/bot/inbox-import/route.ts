import { requireBotApiKey } from "@/lib/api-auth";
import { importSorterQueue } from "@/lib/inbox-sorter";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

export async function POST(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  const result = await importSorterQueue();
  return Response.json(result, { status: result.error ? 502 : 200, headers: NO_STORE });
}
