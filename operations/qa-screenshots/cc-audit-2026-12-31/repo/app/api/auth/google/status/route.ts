import { ensureDatabase } from "@/lib/db";
import { allowGmailVerify } from "@/lib/gmail-limit";
import { getGmailConnection, gmailSecretPresence, verifyGmailConnection } from "@/lib/gmail";
import { requireViewer } from "@/lib/require-viewer";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireViewer(request);
  if (denied) return denied;
  const dbConnected = await ensureDatabase();
  const connection = await getGmailConnection();
  const presence = gmailSecretPresence();
  const url = new URL(request.url);
  const verify = url.searchParams.get("verify") === "1";
  if (verify && !allowGmailVerify()) {
    return Response.json({ error: "Gmail check rate limit reached" }, { status: 429, headers: { "cache-control": "private, no-store" } });
  }
  const live = verify ? await verifyGmailConnection() : null;
  return Response.json(
    {
      configured: connection.configured,
      connected: connection.connected,
      mode: connection.mode,
      account_email: connection.account_email,
      missing_env_vars: connection.missing_env_vars,
      db_connected: dbConnected,
      ...presence,
      ...(live ? { verify: live } : {}),
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
