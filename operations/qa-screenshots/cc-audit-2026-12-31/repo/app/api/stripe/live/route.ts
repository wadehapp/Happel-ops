import { requireViewer } from "@/lib/require-viewer";
import { loadStripeLivePanel } from "@/lib/stripe-live-panel";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

export async function GET(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const panel = await loadStripeLivePanel();
  return Response.json(panel, { headers: NO_STORE });
}
