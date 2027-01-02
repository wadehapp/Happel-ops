import { clientIp } from "./dashboard-auth";

type Bucket = { stamps: number[] };

const buckets = globalThis as unknown as {
  botApiLimit?: Map<string, Bucket>;
  botAuthFailLimit?: Map<string, Bucket>;
  agreementSignLimit?: Map<string, Bucket>;
};

const BOT_WINDOW_MS = 60_000;
const BOT_MAX_PER_WINDOW = 120;
const BOT_FAIL_WINDOW_MS = 15 * 60_000;
const BOT_FAIL_MAX = 20;
const SIGN_WINDOW_MS = 15 * 60_000;
const SIGN_MAX = 8;

function take(store: Map<string, Bucket>, key: string, windowMs: number, max: number): { limited: boolean; retryAfter: number } {
  const now = Date.now();
  const bucket = store.get(key) ?? { stamps: [] };
  bucket.stamps = bucket.stamps.filter((stamp) => now - stamp < windowMs);
  if (bucket.stamps.length >= max) {
    store.set(key, bucket);
    const oldest = bucket.stamps[0] ?? now;
    return { limited: true, retryAfter: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
  }
  bucket.stamps.push(now);
  store.set(key, bucket);
  return { limited: false, retryAfter: 0 };
}

function limitedResponse(retryAfter: number): Response {
  return Response.json(
    { error: "too many requests" },
    {
      status: 429,
      headers: {
        "cache-control": "private, no-store",
        "x-robots-tag": "noindex, nofollow",
        "x-frame-options": "DENY",
        "retry-after": String(retryAfter),
      },
    },
  );
}

export function botApiRateLimit(request: Request): Response | null {
  buckets.botApiLimit ??= new Map();
  const result = take(buckets.botApiLimit, clientIp(request), BOT_WINDOW_MS, BOT_MAX_PER_WINDOW);
  return result.limited ? limitedResponse(result.retryAfter) : null;
}

export function botAuthFailureLimit(request: Request): Response | null {
  buckets.botAuthFailLimit ??= new Map();
  const key = clientIp(request);
  const bucket = buckets.botAuthFailLimit.get(key);
  const now = Date.now();
  const recent = (bucket?.stamps ?? []).filter((stamp) => now - stamp < BOT_FAIL_WINDOW_MS);
  if (recent.length >= BOT_FAIL_MAX) {
    const oldest = recent[0] ?? now;
    return limitedResponse(Math.max(1, Math.ceil((oldest + BOT_FAIL_WINDOW_MS - now) / 1000)));
  }
  return null;
}

export function recordBotAuthFailure(request: Request): void {
  buckets.botAuthFailLimit ??= new Map();
  take(buckets.botAuthFailLimit, clientIp(request), BOT_FAIL_WINDOW_MS, Number.POSITIVE_INFINITY);
}

export function agreementSignRateLimit(request: Request): Response | null {
  buckets.agreementSignLimit ??= new Map();
  const result = take(buckets.agreementSignLimit, clientIp(request), SIGN_WINDOW_MS, SIGN_MAX);
  return result.limited ? limitedResponse(result.retryAfter) : null;
}
