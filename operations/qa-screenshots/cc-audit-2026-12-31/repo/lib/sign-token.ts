import { randomBytes, timingSafeEqual } from "node:crypto";
import { ensureDatabase, sql } from "./db";

const TOKEN_PATTERN = /^[a-f0-9]{64}$/;

function tokensMatch(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function ensureSignTokenColumn(): Promise<boolean> {
  const ready = await ensureDatabase();
  if (!ready) return false;
  await sql("alter table leads add column if not exists sign_token text");
  return true;
}

export async function ensureLeadSignToken(leadId: string): Promise<string | null> {
  if (!leadId || !(await ensureSignTokenColumn())) return null;
  const existing = await sql<{ sign_token: string | null }>(
    "select sign_token from leads where lead_id = $1",
    [leadId],
  );
  const current = existing[0]?.sign_token?.trim() ?? "";
  if (TOKEN_PATTERN.test(current)) return current;
  if (!existing[0]) return null;
  const token = randomBytes(32).toString("hex");
  const updated = await sql<{ sign_token: string }>(
    `update leads
     set sign_token = $2, updated_at = NOW()
     where lead_id = $1 and (sign_token is null or sign_token = '')
     returning sign_token`,
    [leadId, token],
  );
  if (updated[0]?.sign_token) return updated[0].sign_token;
  const again = await sql<{ sign_token: string | null }>(
    "select sign_token from leads where lead_id = $1",
    [leadId],
  );
  const stored = again[0]?.sign_token?.trim() ?? "";
  return TOKEN_PATTERN.test(stored) ? stored : null;
}

export async function leadSignTokenMatches(leadId: string, code: string): Promise<boolean> {
  const presented = code.trim().toLowerCase();
  if (!leadId || !TOKEN_PATTERN.test(presented)) return false;
  if (!(await ensureSignTokenColumn())) return false;
  const rows = await sql<{ sign_token: string | null }>(
    "select sign_token from leads where lead_id = $1",
    [leadId],
  );
  const stored = rows[0]?.sign_token?.trim().toLowerCase() ?? "";
  if (!TOKEN_PATTERN.test(stored)) return false;
  return tokensMatch(presented, stored);
}
