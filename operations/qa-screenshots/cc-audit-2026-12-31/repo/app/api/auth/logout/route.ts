import { clearSessionCookie, destroySession, readSessionTokenFromCookieHeader } from "@/lib/dashboard-auth";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

export async function POST(request: Request) {
  const token = await readSessionTokenFromCookieHeader(request.headers.get("cookie"));
  await destroySession(token);
  const headers = new Headers(NO_STORE);
  headers.set("set-cookie", clearSessionCookie(request));
  const accept = request.headers.get("accept") ?? "";
  if (accept.includes("application/json")) {
    return Response.json({ ok: true }, { headers });
  }
  headers.set("location", "/login");
  return new Response(null, { status: 302, headers });
}
