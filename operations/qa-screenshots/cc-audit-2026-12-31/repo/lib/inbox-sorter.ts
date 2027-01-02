import { createHash, createPrivateKey, generateKeyPairSync, sign } from "node:crypto";
import { ensureDatabase, sql } from "./db";
import { isBounceNotice } from "./bounce";
import { getLead } from "./crm-store";

const KEY_ID = "artex-command-center";
const DEFAULT_SORTER = "https://artex-inbox-sorter.artex-data.workers.dev";
const IMPORT_CATEGORIES = new Set(["customer_reply", "bounce"]);

export type InboxMessage = {
  message_id: string;
  lead_id: string | null;
  category: string;
  sender: string;
  subject: string;
  summary: string;
  gmail_link: string;
  received_at: string | null;
  thread_id: string | null;
  call_time: string | null;
  intent: string | null;
  read_at: string | null;
  imported_at: string;
  business_name?: string | null;
};

type SorterRecord = {
  message_id?: unknown;
  lead_id?: unknown;
  category?: unknown;
  from?: unknown;
  subject?: unknown;
  summary?: unknown;
  gmail_link?: unknown;
  received_at?: unknown;
  thread_id?: unknown;
  call_time?: unknown;
  intent?: unknown;
};

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asIso(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  const text = String(value);
  return text || null;
}

function sorterBase(): string {
  return (process.env.INBOX_SORTER_URL?.trim() || DEFAULT_SORTER).replace(/\/$/, "");
}

function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function rawPublicKey(spkiDer: Buffer): string {
  return spkiDer.subarray(spkiDer.length - 32).toString("base64");
}

export async function ensureSorterKey(): Promise<{ keyId: string; publicKey: string; privateKey: string }> {
  await ensureDatabase();
  const existing = await sql<{ id: string; public_key: string; private_key: string }>(
    "select id, public_key, private_key from inbox_sorter_keys where id = $1",
    [KEY_ID],
  );
  if (existing[0]) {
    return { keyId: existing[0].id, publicKey: existing[0].public_key, privateKey: existing[0].private_key };
  }
  const pair = generateKeyPairSync("ed25519");
  const publicKey = rawPublicKey(pair.publicKey.export({ type: "spki", format: "der" }));
  const privateKey = pair.privateKey.export({ type: "pkcs8", format: "pem" }).toString();
  await sql(
    `insert into inbox_sorter_keys (id, public_key, private_key)
     values ($1, $2, $3)
     on conflict (id) do nothing`,
    [KEY_ID, publicKey, privateKey],
  );
  const stored = await sql<{ id: string; public_key: string; private_key: string }>(
    "select id, public_key, private_key from inbox_sorter_keys where id = $1",
    [KEY_ID],
  );
  return { keyId: stored[0].id, publicKey: stored[0].public_key, privateKey: stored[0].private_key };
}

export async function publicSorterKey(): Promise<{ alg: string; key_id: string; public_key: string }> {
  const key = await ensureSorterKey();
  return { alg: "Ed25519", key_id: key.keyId, public_key: key.publicKey };
}

async function signedSorterFetch(method: "GET" | "POST", path: string, body = ""): Promise<Response> {
  const key = await ensureSorterKey();
  const timestamp = String(Math.floor(Date.now() / 1000));
  const canonical = `${timestamp}\n${method}\n${path}\n${sha256Hex(body)}`;
  const signature = sign(null, Buffer.from(canonical), createPrivateKey(key.privateKey)).toString("base64url");
  return fetch(`${sorterBase()}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      "x-artex-key-id": key.keyId,
      "x-artex-timestamp": timestamp,
      "x-artex-signature": signature,
    },
    body: method === "POST" ? body : undefined,
    cache: "no-store",
  });
}

function mapMessage(row: Record<string, unknown>): InboxMessage {
  return {
    message_id: String(row.message_id ?? ""),
    lead_id: row.lead_id == null || row.lead_id === "" ? null : String(row.lead_id),
    category: String(row.category ?? ""),
    sender: String(row.sender ?? ""),
    subject: String(row.subject ?? ""),
    summary: String(row.summary ?? ""),
    gmail_link: String(row.gmail_link ?? ""),
    received_at: asIso(row.received_at),
    thread_id: row.thread_id == null || row.thread_id === "" ? null : String(row.thread_id),
    call_time: asIso(row.call_time),
    intent: row.intent == null || row.intent === "" ? null : String(row.intent),
    read_at: asIso(row.read_at),
    imported_at: asIso(row.imported_at) ?? new Date().toISOString(),
    business_name: row.business_name == null ? null : String(row.business_name),
  };
}

export async function listInboxMessages(): Promise<InboxMessage[]> {
  await ensureDatabase();
  const rows = await sql<Record<string, unknown>>(
    `select inbox_messages.*, leads.business_name
     from inbox_messages
     left join leads on leads.lead_id = inbox_messages.lead_id
     order by inbox_messages.received_at desc nulls last, inbox_messages.imported_at desc`,
  );
  return rows.map(mapMessage);
}

export async function markInboxMessageRead(messageId: string): Promise<void> {
  await ensureDatabase();
  await sql(`update inbox_messages set read_at = coalesce(read_at, NOW()) where message_id = $1`, [messageId]);
}

async function applyMatchedReply(leadId: string, record: SorterRecord): Promise<void> {
  if (
    isBounceNotice({
      category: asString(record.category),
      from: asString(record.from),
      subject: asString(record.subject),
      summary: asString(record.summary),
    })
  ) {
    return;
  }
  const lead = await getLead(leadId);
  if (!lead) return;
  const intent = asString(record.intent).toLowerCase();
  const callTime = asString(record.call_time);
  if (intent === "declined") {
    const draft =
      lead.follow_up_draft ||
      `Follow up with ${lead.business_name}. The lead declined the call. Wade approves any external message before it is sent.`;
    await sql(
      `update leads
       set follow_up_draft = $2,
           reply_intent = 'declined',
           next_action = $3,
           updated_at = NOW()
       where lead_id = $1`,
      [leadId, draft, "Follow-up draft ready for Wade"],
    );
    return;
  }
  if (intent === "booked" || callTime) {
    const nextStage = lead.stage === "full_website_build" || lead.stage === "deal_closed" ? lead.stage : "deal_in_progress";
    await sql(
      `update leads
       set stage = $2,
           call_time = coalesce($3::timestamptz, call_time),
           reply_intent = 'booked',
           replied_at = coalesce(replied_at, NOW()),
           updated_at = NOW()
       where lead_id = $1`,
      [leadId, nextStage, callTime || null],
    );
    return;
  }
  if (lead.stage === "researching") {
    await sql(
      `update leads set replied_at = coalesce(replied_at, NOW()), updated_at = NOW() where lead_id = $1`,
      [leadId],
    );
  } else {
    await sql(`update leads set replied_at = coalesce(replied_at, NOW()), updated_at = NOW() where lead_id = $1`, [leadId]);
  }
}

export type InboxImportResult = {
  fetched: number;
  imported: number;
  matched: number;
  unmatched: number;
  acked: number;
  error: string | null;
};

function emptyImport(error: string | null): InboxImportResult {
  return { fetched: 0, imported: 0, matched: 0, unmatched: 0, acked: 0, error };
}

export async function importSorterQueue(): Promise<InboxImportResult> {
  await ensureDatabase();
  const path = "/queue?unimported=1&limit=500";
  let response: Response;
  try {
    response = await signedSorterFetch("GET", path);
  } catch (error) {
    return emptyImport(error instanceof Error ? error.message : "Sorter request failed");
  }
  const payload = (await response.json().catch(() => ({}))) as { ok?: boolean; records?: SorterRecord[]; error?: string };
  if (!response.ok || !payload.ok || !Array.isArray(payload.records)) {
    return emptyImport(payload.error || `Sorter queue failed (${response.status})`);
  }

  const ackIds: string[] = [];
  let imported = 0;
  let matched = 0;
  let unmatched = 0;
  for (const record of payload.records) {
    const messageId = asString(record.message_id);
    const category = asString(record.category);
    if (!messageId) continue;
    if (!IMPORT_CATEGORIES.has(category)) continue;
    const requestedLeadId = asString(record.lead_id);
    const lead = requestedLeadId ? await getLead(requestedLeadId) : null;
    const leadId = lead ? lead.lead_id : null;
    if (leadId) matched += 1;
    else unmatched += 1;
    const inserted = await sql<{ message_id: string }>(
      `insert into inbox_messages (
         message_id, lead_id, category, sender, subject, summary, gmail_link, received_at, thread_id, call_time, intent
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       on conflict (message_id) do nothing
       returning message_id`,
      [
        messageId,
        leadId,
        category,
        asString(record.from),
        asString(record.subject),
        asString(record.summary),
        asString(record.gmail_link),
        asString(record.received_at) || null,
        asString(record.thread_id) || null,
        asString(record.call_time) || null,
        asString(record.intent) || null,
      ],
    );
    if (inserted.length > 0) imported += 1;
    if (leadId && category === "customer_reply") {
      await applyMatchedReply(leadId, record);
    }
    ackIds.push(messageId);
  }

  const fetched = payload.records.length;
  if (ackIds.length === 0) return { fetched, imported, matched, unmatched, acked: 0, error: null };
  const ackBody = JSON.stringify({ message_ids: ackIds });
  try {
    const ack = await signedSorterFetch("POST", "/queue/ack", ackBody);
    const ackPayload = (await ack.json().catch(() => ({}))) as { ok?: boolean; acked?: number; error?: string };
    if (!ack.ok || !ackPayload.ok) {
      return { fetched, imported, matched, unmatched, acked: 0, error: ackPayload.error || `Sorter ack failed (${ack.status})` };
    }
    return { fetched, imported, matched, unmatched, acked: Number(ackPayload.acked ?? ackIds.length), error: null };
  } catch (error) {
    return { fetched, imported, matched, unmatched, acked: 0, error: error instanceof Error ? error.message : "Sorter ack failed" };
  }
}
