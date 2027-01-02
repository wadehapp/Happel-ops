import { clientIp } from "@/lib/dashboard-auth";
import { demoOriginAllowed, isDemoSlug, isIgnoredDemoAgent, recordDemoView } from "@/lib/demo-views";

export const dynamic = "force-dynamic";

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;
const buckets = globalThis as unknown as { demoViewLimit?: Map<string, number[]> };

function corsHeaders(request: Request): HeadersInit {
  const origin = request.headers.get("origin") ?? "";
  const headers: Record<string, string> = {
    "cache-control": "no-store",
    "x-robots-tag": "noindex, nofollow",
    vary: "Origin",
  };
  if (demoOriginAllowed(origin)) {
    headers["access-control-allow-origin"] = origin;
    headers["access-control-allow-methods"] = "POST, OPTIONS";
    headers["access-control-allow-headers"] = "content-type";
  }
  return headers;
}

function rateLimited(request: Request): boolean {
  buckets.demoViewLimit ??= new Map();
  const key = clientIp(request);
  const now = Date.now();
  const recent = (buckets.demoViewLimit.get(key) ?? []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    buckets.demoViewLimit.set(key, recent);
    return true;
  }
  recent.push(now);
  buckets.demoViewLimit.set(key, recent);
  return false;
}

export async function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

export async function POST(request: Request) {
  const headers = corsHeaders(request);
  if (isIgnoredDemoAgent(request.headers.get("user-agent") ?? "")) {
    return new Response(null, { status: 204, headers });
  }
  if (rateLimited(request)) {
    return Response.json({ error: "too many requests" }, { status: 429, headers });
  }

  const raw = await request.text();
  let payload: { demo?: unknown; test?: unknown } = {};
  try {
    payload = JSON.parse(raw) as { demo?: unknown; test?: unknown };
  } catch {
    return Response.json({ error: "invalid beacon" }, { status: 400, headers });
  }

  const demo = String(payload.demo ?? "").trim();
  if (!isDemoSlug(demo) || typeof payload.test !== "boolean") {
    return Response.json({ error: "invalid beacon" }, { status: 400, headers });
  }

  await recordDemoView(demo, payload.test);
  return new Response(null, { status: 204, headers });
}
