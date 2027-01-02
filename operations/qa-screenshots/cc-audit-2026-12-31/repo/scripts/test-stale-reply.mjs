import { createHash, createPublicKey, verify } from "node:crypto";
import { createServer } from "node:http";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:43137";
const botKey = process.env.BOT_API_KEY || "";
const loginKey = process.env.ARTEX_LOGIN_KEY || process.env.DASHBOARD_PASSWORD || "";
const mockPort = Number(process.env.INBOX_SORTER_MOCK_PORT || 43139);

if (!botKey || !loginKey) {
  console.error("BOT_API_KEY and ARTEX_LOGIN_KEY are required");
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

async function leads() {
  const response = await fetch(`${base}/api/bot/leads`, { headers: { "x-api-key": botKey } });
  const body = await response.json();
  assert(response.ok && Array.isArray(body.leads), "bot leads GET failed");
  return body.leads;
}

const queue = [
  {
    message_id: "msg-bounce-jenny-stale",
    lead_id: "gr-jennys-nails-spa",
    category: "bounce",
    from: "mailer-daemon@example.com",
    subject: "Delivery Status Notification",
    summary: "Mailbox unavailable",
    received_at: "2026-12-28T19:26:00.000Z",
    imported: false,
  },
];

let publicKey = "";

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
      return send(200, { ok: true, count: queue.filter((record) => !record.imported).length, records: queue.filter((record) => !record.imported) });
    }
    if (req.method === "POST" && url.pathname === "/queue/ack") {
      const ids = JSON.parse(body || "{}").message_ids || [];
      for (const record of queue) if (ids.includes(record.message_id)) record.imported = true;
      return send(200, { ok: true, acked: ids.length });
    }
    return send(404, { ok: false, error: "not_found" });
  });
  return new Promise((resolve) => server.listen(mockPort, "127.0.0.1", () => resolve(server)));
}

const cookie = await loginCookie();
const keyResponse = await fetch(`${base}/api/inbox-sorter/public-key`);
const keyBody = await keyResponse.json();
assert(keyResponse.ok && keyBody.public_key, "public key endpoint failed");
publicKey = keyBody.public_key;

const patched = await fetch(`${base}/api/bot/leads/gr-jennys-nails-spa`, {
  method: "PATCH",
  headers: { "content-type": "application/json", "x-api-key": botKey },
  body: JSON.stringify({
    replied_at: "2026-12-28T19:26:00Z",
    reply_intent: "interested",
  }),
});
assert(patched.ok, `could not seed Jenny stale reply: ${patched.status}`);

const mock = await startMock();
try {
  const imported = await fetch(`${base}/api/crm/import-replies`, { method: "POST", headers: { cookie } });
  const importedBody = await imported.json();
  assert(imported.ok, `bounce import failed: ${JSON.stringify(importedBody)}`);

  const jenny = (await leads()).find((lead) => lead.lead_id === "gr-jennys-nails-spa");
  assert(jenny, "Jenny's Nails is missing");
  assert(jenny.replied_at == null, `Jenny still has replied_at ${jenny.replied_at}`);
  assert(jenny.reply_intent == null, `Jenny still has reply_intent ${jenny.reply_intent}`);
  assert(jenny.stage === "contacted", `Jenny should stay Contacted, got ${jenny.stage}`);

  const page = await fetch(`${base}/crm?stage=contacted`, { headers: { cookie } });
  const html = await page.text();
  const card = html.split('data-lead-id="gr-jennys-nails-spa"')[1]?.split("data-lead-id=")[0] || "";
  assert(card.includes("Waiting on a reply"), "Jenny is not Waiting on a reply");
  assert(!card.includes("New reply"), "Jenny showed New reply after a bounce");
  console.log("PASS Jenny stale reply cleared and bounce did not set replied_at");
} finally {
  mock.close();
}
