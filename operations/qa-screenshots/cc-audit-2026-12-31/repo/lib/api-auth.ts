import { safeEqual } from "./crypto";
import { botApiRateLimit, botAuthFailureLimit, recordBotAuthFailure } from "./request-limit";

export function botApiKeyMatches(request: Request): boolean {
  const configured = process.env.BOT_API_KEY?.trim() ?? "";
  const provided = request.headers.get("x-api-key") ?? "";
  return Boolean(configured) && Boolean(provided) && safeEqual(provided, configured);
}

export function requireBotApiKey(request: Request): Response | null {
  const configured = process.env.BOT_API_KEY?.trim() ?? "";
  const headers = { "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow", "x-frame-options": "DENY" };
  const limited = botApiRateLimit(request) ?? botAuthFailureLimit(request);
  if (limited) return limited;
  if (!configured) {
    return Response.json({ error: "BOT_API_KEY is not configured" }, { status: 503, headers });
  }
  if (!botApiKeyMatches(request)) {
    recordBotAuthFailure(request);
    return Response.json({ error: "unauthorized" }, { status: 401, headers });
  }
  return null;
}
