import { requireBotApiKey } from "@/lib/api-auth";
import { exportCanonicalCsv } from "@/lib/crm-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  const csv = await exportCanonicalCsv();
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "cache-control": "private, no-store",
      "content-disposition": 'attachment; filename="leads.csv"',
    },
  });
}
