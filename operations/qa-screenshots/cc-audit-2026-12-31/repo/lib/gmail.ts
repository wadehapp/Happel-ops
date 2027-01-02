import { GMAIL_SIGNATURE_HTML, GMAIL_SIGNATURE_TEXT } from "./gmail-signature";

const DEFAULT_SENDER = "wadehapp10@gmail.com";

type AccessCache = {
  accessToken: string;
  accountEmail: string;
  expiresAt: number;
};

const tokenCache = globalThis as unknown as { gmailAccessCache?: AccessCache };

export function senderEmail(): string {
  return process.env.GOOGLE_SENDER_EMAIL?.trim() || DEFAULT_SENDER;
}

export function envRefreshConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim() &&
      process.env.GOOGLE_REFRESH_TOKEN?.trim(),
  );
}

export function gmailEnvStatus() {
  const missing = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN"].filter(
    (name) => !process.env[name]?.trim(),
  );
  return {
    configured: missing.length === 0,
    missing_env_vars: missing,
    sender_email: senderEmail(),
  };
}

export async function getGmailConnection(): Promise<{
  configured: boolean;
  connected: boolean;
  mode: "env_refresh_token" | null;
  account_email: string | null;
  missing_env_vars: string[];
}> {
  const env = gmailEnvStatus();
  if (envRefreshConfigured()) {
    return {
      configured: true,
      connected: true,
      mode: "env_refresh_token",
      account_email: senderEmail(),
      missing_env_vars: [],
    };
  }
  return {
    configured: false,
    connected: false,
    mode: null,
    account_email: null,
    missing_env_vars: env.missing_env_vars,
  };
}

export type GoogleSafeError = {
  ok: false;
  error: string;
  error_description?: string;
};

function safeGoogleError(payload: unknown, fallback: string): GoogleSafeError {
  const data = payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  const error = typeof data.error === "string" && data.error ? data.error : fallback;
  const raw = typeof data.error_description === "string" ? data.error_description : "";
  const description = raw && !/1\/\/|ya29\.|GOCSPX-|client_secret|refresh_token/i.test(raw) ? raw : undefined;
  return description ? { ok: false, error, error_description: description } : { ok: false, error };
}

async function refreshAccessToken(
  refreshToken: string,
): Promise<{ access_token: string; expires_in?: number } | GoogleSafeError> {
  const body = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID?.trim() ?? "",
    client_secret: process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "",
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok || typeof payload.access_token !== "string") {
    return safeGoogleError(payload, "token_refresh_failed");
  }
  return {
    access_token: payload.access_token,
    expires_in: typeof payload.expires_in === "number" ? payload.expires_in : undefined,
  };
}

export function gmailSecretPresence() {
  const refresh = process.env.GOOGLE_REFRESH_TOKEN?.trim() ?? "";
  return {
    google_client_id_present: Boolean(process.env.GOOGLE_CLIENT_ID?.trim()),
    google_client_secret_present: Boolean(process.env.GOOGLE_CLIENT_SECRET?.trim()),
    google_refresh_token_present: Boolean(refresh),
    google_sender_email_present: Boolean(process.env.GOOGLE_SENDER_EMAIL?.trim()),
    refresh_token_prefix_ok: refresh.startsWith("1//"),
  };
}

export async function verifyGmailConnection(): Promise<
  { ok: true; emailAddress: string } | GoogleSafeError
> {
  if (!envRefreshConfigured()) {
    return { ok: false, error: "gmail_env_incomplete" };
  }
  const refreshed = await refreshAccessToken(process.env.GOOGLE_REFRESH_TOKEN!.trim());
  if ("ok" in refreshed) return refreshed;
  rememberAccess(refreshed.access_token, senderEmail(), refreshed.expires_in);
  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
    headers: { authorization: `Bearer ${refreshed.access_token}` },
  });
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const nested = payload.error && typeof payload.error === "object" ? (payload.error as Record<string, unknown>) : payload;
    const code = typeof nested.status === "string" ? nested.status : typeof nested.code === "string" ? nested.code : "gmail_profile_failed";
    return { ok: false, error: code };
  }
  const emailAddress = typeof payload.emailAddress === "string" ? payload.emailAddress : senderEmail();
  return { ok: true, emailAddress };
}

function cachedAccess(): AccessCache | null {
  const cached = tokenCache.gmailAccessCache;
  if (!cached) return null;
  if (cached.expiresAt < Date.now() + 60_000) return null;
  return cached;
}

function rememberAccess(accessToken: string, accountEmail: string, expiresIn?: number): void {
  tokenCache.gmailAccessCache = {
    accessToken,
    accountEmail,
    expiresAt: Date.now() + Math.max(expiresIn ?? 3600, 60) * 1000,
  };
}

export async function getValidGmailAccess(): Promise<{ accessToken: string; accountEmail: string }> {
  const cached = cachedAccess();
  if (cached) return { accessToken: cached.accessToken, accountEmail: cached.accountEmail };
  if (!envRefreshConfigured()) throw new Error("Gmail is not connected");

  const refreshed = await refreshAccessToken(process.env.GOOGLE_REFRESH_TOKEN!.trim());
  if ("ok" in refreshed) {
    throw new Error(refreshed.error_description ? `${refreshed.error}: ${refreshed.error_description}` : refreshed.error);
  }
  const accountEmail = senderEmail();
  rememberAccess(refreshed.access_token, accountEmail, refreshed.expires_in);
  return { accessToken: refreshed.access_token, accountEmail };
}

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

function assertSafeHeader(value: string, field: string): string {
  const trimmed = value.trim();
  if (!trimmed || /[\r\n\0]/.test(trimmed)) {
    throw new Error(`${field} contains invalid header characters`);
  }
  return trimmed;
}

export function assertSafeEmail(value: string, field: string): string {
  const email = assertSafeHeader(value, field);
  if (!EMAIL_PATTERN.test(email)) {
    throw new Error(`${field} must be a single email address`);
  }
  return email;
}

function encodeHeader(value: string): string {
  const safe = assertSafeHeader(value, "Subject");
  if (/^[\x20-\x7E]*$/.test(safe)) return safe;
  return `=?UTF-8?B?${Buffer.from(safe, "utf8").toString("base64")}?=`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function linkifyEscaped(escaped: string): string {
  return escaped.replace(/https?:\/\/[^\s<]+/g, (raw) => {
    const trimmed = raw.replace(/[),.;:!?]+$/g, "");
    const trail = raw.slice(trimmed.length);
    return `<a href="${trimmed}">${trimmed}</a>${trail}`;
  });
}

function bodyHasSignature(body: string): boolean {
  return body.includes(GMAIL_SIGNATURE_TEXT) || body.includes(GMAIL_SIGNATURE_HTML.trim());
}

function plainBodyWithSignature(body: string): string {
  if (bodyHasSignature(body)) return body;
  const base = body.replace(/\s+$/g, "");
  return `${base}\n\n${GMAIL_SIGNATURE_TEXT}`;
}

function htmlBodyWithSignature(body: string): string {
  let source = body;
  const htmlSignature = GMAIL_SIGNATURE_HTML.trim();
  if (source.includes(htmlSignature)) {
    source = source.slice(0, source.indexOf(htmlSignature));
  } else if (source.includes(GMAIL_SIGNATURE_TEXT)) {
    source = source.slice(0, source.lastIndexOf(GMAIL_SIGNATURE_TEXT));
  }
  const escaped = escapeHtml(source.replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\s+$/g, ""));
  const html = linkifyEscaped(escaped).replace(/\n/g, "<br>\n");
  return `${html}<br>\n<br>\n${GMAIL_SIGNATURE_HTML}`;
}

function encodeBase64Body(value: string): string {
  return Buffer.from(value, "utf8").toString("base64").replace(/(.{76})/g, "$1\r\n");
}

export function encodeMime(to: string, subject: string, body: string, from: string): string {
  const boundary = `artex_${Buffer.from(`${to}\n${subject}\n${body}`, "utf8").toString("hex").slice(0, 24)}`;
  const plain = plainBodyWithSignature(body);
  const html = htmlBodyWithSignature(body);
  const mime = [
    `From: ${assertSafeEmail(from, "From")}`,
    `To: ${assertSafeEmail(to, "To")}`,
    `Subject: ${encodeHeader(subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    encodeBase64Body(plain),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    encodeBase64Body(html),
    `--${boundary}--`,
    "",
  ].join("\r\n");
  return Buffer.from(mime, "utf8").toString("base64url");
}

export async function sendGmailMessage(input: {
  to: string;
  subject: string;
  body: string;
}): Promise<{ id: string; threadId: string }> {
  const { accessToken, accountEmail } = await getValidGmailAccess();
  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ raw: encodeMime(input.to, input.subject, input.body, accountEmail) }),
  });
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const nested = payload.error && typeof payload.error === "object" ? (payload.error as Record<string, unknown>) : payload;
    const code = typeof nested.status === "string" ? nested.status : "gmail_send_failed";
    throw new Error(code);
  }
  return payload as { id: string; threadId: string };
}

export async function listGmailThreads(query: string, maxResults: number): Promise<Array<{ id: string }>> {
  const limit = Math.max(0, Math.min(Math.floor(maxResults), 40));
  if (!query.trim() || limit === 0) return [];
  const { accessToken } = await getValidGmailAccess();
  const url = new URL("https://gmail.googleapis.com/gmail/v1/users/me/threads");
  url.searchParams.set("q", query);
  url.searchParams.set("maxResults", String(limit));
  const response = await fetch(url, {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const nested = payload.error && typeof payload.error === "object" ? (payload.error as Record<string, unknown>) : payload;
    const code = typeof nested.status === "string" ? nested.status : "gmail_list_failed";
    throw new Error(code);
  }
  const threads = Array.isArray(payload.threads) ? payload.threads : [];
  return threads
    .map((thread) => (thread && typeof thread === "object" ? String((thread as { id?: unknown }).id ?? "") : ""))
    .filter((id) => id.length > 0)
    .map((id) => ({ id }));
}

export async function fetchGmailThread(threadId: string): Promise<{
  messages?: Array<{ id: string; payload?: { headers?: Array<{ name: string; value: string }> } }>;
}> {
  const { accessToken } = await getValidGmailAccess();
  const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/threads/${encodeURIComponent(threadId)}`, {
    headers: { authorization: `Bearer ${accessToken}` },
  });
  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const nested = payload.error && typeof payload.error === "object" ? (payload.error as Record<string, unknown>) : payload;
    const code = typeof nested.status === "string" ? nested.status : "gmail_thread_failed";
    throw new Error(code);
  }
  return payload as {
    messages?: Array<{ id: string; payload?: { headers?: Array<{ name: string; value: string }> } }>;
  };
}

export function headerValue(
  headers: Array<{ name: string; value: string }> | undefined,
  name: string,
): string {
  return headers?.find((header) => header.name.toLowerCase() === name.toLowerCase())?.value ?? "";
}
