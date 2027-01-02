import { loadPortfolioDashboard } from "@/lib/dashboard-data";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const dashboard = await loadPortfolioDashboard();
  return Response.json(dashboard, {
    headers: { "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow", "x-frame-options": "DENY" },
  });
}
