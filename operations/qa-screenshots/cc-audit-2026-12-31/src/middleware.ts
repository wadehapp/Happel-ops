import { NextResponse, type NextRequest } from "next/server";
import { botApiKeyMatches, requireBotApiKey } from "@/lib/api-auth";
import { requestHasValidSession } from "@/lib/dashboard-auth";

const PUBLIC_EXACT = new Set([
  "/login",
  "/sign",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/webhooks/stripe",
  "/api/agreements/sign",
  "/api/sign",
  "/api/demo-views",
  "/api/inbox-sorter/public-key",
]);

function isBotApiPath(pathname: string): boolean {
  if (pathname.startsWith("/api/bot/finance-sync")) return true;
  if (pathname === "/api/bot/leads" || pathname.startsWith("/api/bot/leads/")) return true;
  if (pathname === "/api/bot/inbox-import") return true;
  if (pathname.startsWith("/api/v1/")) return true;
  return false;
}

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_EXACT.has(pathname)) return true;
  if (isBotApiPath(pathname)) return true;
  if (pathname.startsWith("/api/agreements/") && pathname.endsWith("/pdf")) return true;
  if (pathname.startsWith("/_next/static") || pathname.startsWith("/_next/image")) return true;
  if (pathname === "/icons/icon-512x512.png") return true;
  if (
    pathname === "/brand/emblem-clear-light.svg" ||
    pathname === "/brand/emblem-clear-dark.svg"
  ) {
    return true;
  }
  if (
    pathname === "/favicon.ico" ||
    pathname === "/favicon.svg" ||
    pathname === "/favicon-32.png" ||
    pathname === "/icon.svg" ||
    pathname === "/icon-192.png" ||
    pathname === "/icon-512.png" ||
    pathname === "/apple-touch-icon.png" ||
    pathname === "/manifest.webmanifest"
  ) {
    return true;
  }
  return false;
}

function withSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("X-Frame-Options", "DENY");
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (isBotApiPath(pathname)) {
    if (!botApiKeyMatches(request)) {
      const denied = requireBotApiKey(request);
      if (denied) {
        return withSecurityHeaders(new NextResponse(denied.body, denied));
      }
    }
    return withSecurityHeaders(NextResponse.next());
  }

  if (isPublicPath(pathname)) {
    return withSecurityHeaders(NextResponse.next());
  }

  if (!(await requestHasValidSession(request))) {
    if (pathname.startsWith("/api/")) {
      return withSecurityHeaders(NextResponse.json({ error: "unauthorized" }, { status: 401 }));
    }
    const login = new URL("/login", request.url);
    const next = `${pathname}${search}`;
    if (next.startsWith("/") && !next.startsWith("//")) login.searchParams.set("next", next);
    return withSecurityHeaders(NextResponse.redirect(login, 302));
  }

  return withSecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
  runtime: "nodejs",
};
