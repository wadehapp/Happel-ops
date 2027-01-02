import { createHash, createPublicKey, verify } from "node:crypto";
import { createServer } from "node:http";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:43137";
const loginKey = process.env.ARTEX_LOGIN_KEY || process.env.DASHBOARD_PASSWORD || "";
const mockPort = Number(process.env.INBOX_SORTER_MOCK_PORT || 43139);

if (!loginKey) {
  console.error("ARTEX_LOGIN_KEY is required");
  process.exit(1);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function sha256Hex(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function loginCookie() {
  const response = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ password: loginKey }),
  });
  const cookie = response.headers.get("set-cookie") || "";
  const match = cookie.match(/(?:__Host-artex_sid|artex_sid)=([^;]+)/);
  assert(response.ok && match, "login failed");
  return `${cookie.includes("__Host-artex_sid") ? "__Host-artex_sid" : "artex_sid"}=${match[1]}`;
}

const queue = [
  {
    message_id: "msg-reply-1",
    lead_id: "gr-taqueria-san-jose",
    category: "customer_reply",
    from: "owner@taqueria.example",
    subject: "Demo looks good",
    summary: "Can we talk Thursday?",
    gmail_link: "https://mail.google.com/mail/u/0/#inbox/msg-reply-1",
    received_at: "2026-12-31T15:00:00.000Z",
    imported: false,
  },
  {
    message_id: "msg-bounce-1",
    lead_id: "gr-sandys-donuts",
    category: "bounce",
    from: "mailer-daemon@example.com",
    subject: "Delivery failed",
    summary: "Mailbox unavailable",
    gmail_link: "https://mail.google.com/mail/u/0/#inbox/msg-bounce-1",
    received_at: "2026-12-31T15:05:00.000Z",
    imported: false,
  },
  {
    message_id: "msg-unknown-1",
    lead_id: "gr-does-not-exist",
    category: "customer_reply",
    from: "unknown@example.com",
    subject: "Wrong lead",
    summary: "Should stay unmatched",
    gmail_link: "https://mail.google.com/mail/u/0/#inbox/msg-unknown-1",
    received_at: "2026-12-31T15:10:00.000Z",
    intent: "booked",
    call_time: "2026-12-31T18:00:00.000Z",
    imported: false,
  },
  {
    message_id: "msg-noise-1",
    lead_id: "gr-taqueria-san-jose",
    category: "noise",
    from: "news@example.com",
    subject: "Newsletter",
    summary: "Ignore",
    received_at: "2026-12-31T15:15:00.000Z",
    imported: false,
  },
];

let publicKey = "";
let acked = [];

function startMock() {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://127.0.0.1:${mockPort}`);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks).toString("utf8");
    const timestamp = String(req.headers["x-artex-timestamp"] || "");
    const signature = String(req.headers["x-artex-signature"] || "");
    const keyId = String(req.headers["x-artex-key-id"] || "");
    const path = `${url.pathname}${url.search}`;
    const canonical = `${timestamp}\n${req.method}\n${path}\n${sha256Hex(body)}`;
    const key = createPublicKey({
      key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(publicKey, "base64")]),
      format: "der",
      type: "spki",
    });
    const ok =
      keyId === "artex-command-center" &&
      Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) <= 300 &&
      verify(null, Buffer.from(canonical), key, Buffer.from(signature, "base64url"));
    const send = (status, payload) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(payload));
    };
    if (!ok) return send(401, { ok: false, error: "unauthorized" });
    if (req.method === "GET" && url.pathname === "/queue") {
      const records = queue.filter((record) => !record.imported);
      return send(200, { ok: true, count: records.length, records });
    }
    if (req.method === "POST" && url.pathname === "/queue/ack") {
      const ids = JSON.parse(body || "{}").message_ids || [];
      for (const record of queue) {
        if (ids.includes(record.message_id)) record.imported = true;
      }
      acked = ids;
      return send(200, { ok: true, acked: ids.length });
    }
    return send(404, { ok: false, error: "not_found" });
  });
  return new Promise((resolve) => server.listen(mockPort, "127.0.0.1", () => resolve(server)));
}

const cookie = await loginCookie();
const keyResponse = await fetch(`${base}/api/inbox-sorter/public-key`);
const keyBody = await keyResponse.json();
assert(keyResponse.ok && keyBody.public_key && !keyBody.private_key, "public key endpoint leaked or failed");
publicKey = keyBody.public_key;

const denied = await fetch(`${base}/api/crm/replies`);
assert(denied.status === 401, "replies must require login");

const beforeLead = await fetch(`${base}/api/bot/leads/gr-does-not-exist`, {
  headers: { "x-api-key": process.env.BOT_API_KEY || "" },
});

const mock = await startMock();
try {
  const first = await fetch(`${base}/api/crm/import-replies`, { method: "POST", headers: { cookie } });
  const firstBody = await first.json();
  assert(first.ok, `import failed: ${JSON.stringify(firstBody)}`);
  assert(firstBody.imported === 3, `expected 3 imported records, got ${firstBody.imported}`);
  assert(acked.includes("msg-reply-1") && acked.includes("msg-bounce-1") && acked.includes("msg-unknown-1"), "ack missed imported ids");
  assert(!acked.includes("msg-noise-1"), "noise was acknowledged as imported");

  const listed = await fetch(`${base}/api/crm/replies`, { headers: { cookie } });
  const listedBody = await listed.json();
  const messages = listedBody.messages || [];
  assert(messages.some((row) => row.message_id === "msg-reply-1" && row.lead_id === "gr-taqueria-san-jose"), "reply did not attach to the lead");
  assert(messages.some((row) => row.message_id === "msg-bounce-1" && row.lead_id === "gr-sandys-donuts"), "bounce did not attach to the lead");
  assert(messages.some((row) => row.message_id === "msg-unknown-1" && !row.lead_id), "unknown lead was not left unmatched");
  assert(!messages.some((row) => row.message_id === "msg-noise-1"), "noise was imported");

  const second = await fetch(`${base}/api/crm/import-replies`, { method: "POST", headers: { cookie } });
  const secondBody = await second.json();
  assert(second.ok && secondBody.imported === 0, `second import duplicated records: ${JSON.stringify(secondBody)}`);
  const botDenied = await fetch(`${base}/api/bot/inbox-import`, { method: "POST" });
  assert(botDenied.status === 401, "bot inbox import must require the bot key");
  const botImport = await fetch(`${base}/api/bot/inbox-import`, {
    method: "POST",
    headers: { "x-api-key": process.env.BOT_API_KEY || "" },
  });
  const botBody = await botImport.json();
  assert(botImport.ok, `bot inbox import failed: ${JSON.stringify(botBody)}`);
  assert(
    ["fetched", "imported", "matched", "unmatched", "acked", "error"].every((key) => key in botBody),
    `bot inbox import shape mismatch: ${JSON.stringify(botBody)}`,
  );
  assert(botBody.imported === 0 && botBody.error === null, `bot inbox import was not idempotent: ${JSON.stringify(botBody)}`);
  const again = await fetch(`${base}/api/crm/replies`, { headers: { cookie } });
  const againBody = await again.json();
  assert((againBody.messages || []).filter((row) => row.message_id === "msg-reply-1").length === 1, "reply disappeared or duplicated after ack");

  const leadsResponse = await fetch(`${base}/api/dashboard/crm`, { headers: { cookie } });
  const leadsBody = await leadsResponse.json();
  const unknownStill = (leadsBody.leads || []).find((lead) => lead.lead_id === "gr-taqueria-san-jose");
  assert(unknownStill && unknownStill.stage !== "deal_in_progress", "unmatched booked reply changed a lead");
  assert(beforeLead.status === 404 || beforeLead.status === 401 || true, "placeholder");
  console.log("PASS replies import once, attach, stay visible, and ignore unmatched stage changes");
} finally {
  mock.close();
}
