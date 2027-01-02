import {
  clearLoginFailures,
  clientIp,
  createSession,
  dashboardPasswordConfigured,
  loginRateLimit,
  recordLoginFailure,
  safeNextPath,
  sessionCookie,
  verifyDashboardPassword,
} from "@/lib/dashboard-auth";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

function loginRedirect(request: Request, nextPath: string, error: boolean): Response {
  const url = new URL("/login", request.url);
  if (nextPath !== "/") url.searchParams.set("next", nextPath);
  if (error) url.searchParams.set("error", "1");
  return new Response(null, {
    status: 302,
    headers: { ...NO_STORE, location: `${url.pathname}${url.search}` },
  });
}

export async function POST(request: Request) {
  if (!dashboardPasswordConfigured()) {
    return Response.json({ error: "login key not configured" }, { status: 503, headers: NO_STORE });
  }

  const ip = clientIp(request);
  const limit = await loginRateLimit(ip);
  if (limit.limited) {
    return Response.json(
      { error: "too many requests" },
      { status: 429, headers: { ...NO_STORE, "retry-after": String(limit.retryAfter) } },
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  let password = "";
  let nextPath = "/";
  if (contentType.includes("application/json")) {
    const body = (await request.json().catch(() => ({}))) as { password?: unknown; next?: unknown };
    password = typeof body.password === "string" ? body.password : "";
    nextPath = safeNextPath(typeof body.next === "string" ? body.next : "/");
  } else {
    const form = await request.formData();
    password = String(form.get("password") ?? "");
    nextPath = safeNextPath(String(form.get("next") ?? "/"));
  }

  if (!verifyDashboardPassword(password)) {
    await recordLoginFailure(ip);
    if (contentType.includes("application/json")) {
      return Response.json({ error: "Incorrect password. Please try again." }, { status: 401, headers: NO_STORE });
    }
    return loginRedirect(request, nextPath, true);
  }

  await clearLoginFailures(ip);
  const token = await createSession();
  const headers = new Headers(NO_STORE);
  headers.set("set-cookie", sessionCookie(token, request));
  if (contentType.includes("application/json")) {
    return Response.json({ ok: true, next: nextPath }, { headers });
  }
  headers.set("location", nextPath);
  return new Response(null, { status: 302, headers });
}
