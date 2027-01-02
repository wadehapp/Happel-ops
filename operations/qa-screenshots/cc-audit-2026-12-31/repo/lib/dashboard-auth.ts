import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { ensureDatabase, sql } from "./db";

export const SESSION_COOKIE_HOST = "__Host-artex_sid";
export const SESSION_COOKIE_DEV = "artex_sid";
export const SESSION_MAX_AGE_SECONDS = 604800;
const IDLE_MS = 24 * 60 * 60 * 1000;
const ABSOLUTE_MS = 7 * 24 * 60 * 60 * 1000;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

export const OWNER_EMAIL = "wade@artexdata.co";

function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function safeEqualHex(left: string, right: string): boolean {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  if (a.length !== b.length) {
    timingSafeEqual(a, a);
    return false;
  }
  return timingSafeEqual(a, b);
}

function configuredLoginKey(): string {
  return process.env.ARTEX_LOGIN_KEY?.trim() || process.env.DASHBOARD_PASSWORD?.trim() || "";
}

export function dashboardPasswordConfigured(): boolean {
  return configuredLoginKey() !== "";
}

export function verifyDashboardPassword(submitted: string): boolean {
  const configuredPassword = configuredLoginKey();
  if (!configuredPassword) return false;
  return safeEqualHex(sha256Hex(submitted), sha256Hex(configuredPassword));
}

export function safeNextPath(value: string | null | undefined): string {
  const next = (value ?? "").trim();
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("://") || next.includes("\\")) {
    return "/";
  }
  return next;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const first = forwarded.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip") || "unknown";
}

export async function loginRateLimit(ip: string): Promise<{ limited: boolean; retryAfter: number }> {
  await ensureDatabase();
  await sql("delete from auth_login_attempts where attempted_at < NOW() - INTERVAL '15 minutes'");
  const rows = await sql<{ count: string; oldest: Date | string | null }>(
    `select count(*)::text as count, min(attempted_at) as oldest
     from auth_login_attempts
     where ip = $1 and attempted_at >= NOW() - INTERVAL '15 minutes'`,
    [ip],
  );
  const count = Number(rows[0]?.count ?? 0);
  if (count < MAX_FAILURES) return { limited: false, retryAfter: 0 };
  const oldest = rows[0]?.oldest ? new Date(rows[0].oldest).getTime() : Date.now();
  const retryAfter = Math.max(1, Math.ceil((oldest + WINDOW_MS - Date.now()) / 1000));
  return { limited: true, retryAfter };
}

export async function recordLoginFailure(ip: string): Promise<void> {
  await ensureDatabase();
  await sql("insert into auth_login_attempts (ip) values ($1)", [ip]);
}

export async function clearLoginFailures(ip: string): Promise<void> {
  await ensureDatabase();
  await sql("delete from auth_login_attempts where ip = $1", [ip]);
}

export async function createSession(): Promise<string> {
  await ensureDatabase();
  const token = randomBytes(32).toString("hex");
  const tokenHash = sha256Hex(token);
  await sql(
    `insert into auth_sessions (token_hash, created_at, last_seen_at, expires_at)
     values ($1, NOW(), NOW(), NOW() + INTERVAL '7 days')`,
    [tokenHash],
  );
  return token;
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return;
  await ensureDatabase();
  await sql("delete from auth_sessions where token_hash = $1", [sha256Hex(token)]);
}

export async function readSessionTokenFromCookieHeader(cookieHeader: string | null): Promise<string | undefined> {
  if (!cookieHeader) return undefined;
  const parts = cookieHeader.split(";").map((part) => part.trim());
  for (const name of [SESSION_COOKIE_HOST, SESSION_COOKIE_DEV]) {
    const match = parts.find((part) => part.startsWith(`${name}=`));
    if (match) return decodeURIComponent(match.slice(name.length + 1));
  }
  return undefined;
}

export async function validateSessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const ready = await ensureDatabase();
  if (!ready) return false;
  const tokenHash = sha256Hex(token);
  const rows = await sql<{ token_hash: string; created_at: Date | string; last_seen_at: Date | string; expires_at: Date | string }>(
    "select token_hash, created_at, last_seen_at, expires_at from auth_sessions where token_hash = $1",
    [tokenHash],
  );
  const row = rows[0];
  if (!row) return false;
  const now = Date.now();
  const created = new Date(row.created_at).getTime();
  const lastSeen = new Date(row.last_seen_at).getTime();
  const expires = new Date(row.expires_at).getTime();
  if (now > expires || now - created > ABSOLUTE_MS || now - lastSeen > IDLE_MS) {
    await sql("delete from auth_sessions where token_hash = $1", [tokenHash]);
    return false;
  }
  await sql("update auth_sessions set last_seen_at = NOW() where token_hash = $1", [tokenHash]);
  return true;
}

export async function requestHasValidSession(request: Request): Promise<boolean> {
  const token = await readSessionTokenFromCookieHeader(request.headers.get("cookie"));
  return validateSessionToken(token);
}

export async function currentRequestHasValidSession(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE_HOST)?.value || jar.get(SESSION_COOKIE_DEV)?.value;
  return validateSessionToken(token);
}

export function sessionCookie(token: string, request: Request): string {
  const https = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  if (https) {
    return `${SESSION_COOKIE_HOST}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}`;
  }
  return `${SESSION_COOKIE_DEV}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}`;
}

export function clearSessionCookie(request: Request): string {
  const https = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  if (https) {
    return `${SESSION_COOKIE_HOST}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
  }
  return `${SESSION_COOKIE_DEV}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export async function requestIsHttps(): Promise<boolean> {
  const hdrs = await headers();
  return hdrs.get("x-forwarded-proto") === "https";
}
