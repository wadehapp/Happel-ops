import { requestHasValidSession } from "./dashboard-auth";

const PROTECTED_HEADERS = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

export async function requireViewer(request: Request): Promise<Response | null> {
  const ok = await requestHasValidSession(request);
  if (!ok) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: PROTECTED_HEADERS });
  }
  return null;
}
