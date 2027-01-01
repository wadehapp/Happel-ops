// SYNTHETIC messages (not real email) to exercise the customer_reply path, because the
// mailbox has no real prospect reply yet. Slack is stubbed; nothing is posted.
import worker from "../worker/src/index.js";
import { installFakeGoogle } from "./fake_google.mjs";

class MemKV {
  constructor() { this.m = new Map(); }
  async get(k) { return this.m.has(k) ? this.m.get(k) : null; }
  async put(k, v) { this.m.set(k, v); }
  async delete(k) { this.m.delete(k); }
  async list({ prefix = "" } = {}) { return { keys: [...this.m.keys()].filter((k) => k.startsWith(prefix)).sort().map((name) => ({ name })), list_complete: true }; }
}
const slack = [];
const realFetch = globalThis.fetch;
const google = await installFakeGoogle(realFetch);
const googleFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith("https://slack.com/")) { slack.push(JSON.parse(init.body).text); return new Response(JSON.stringify({ ok: true })); }
  return googleFetch(url, init);
};
const env = { SORTER_KV: new MemKV(), OPENAI_API_KEY: process.env.OPENAI_API_KEY, SLACK_OPS_BOT_TOKEN: "stub", ADMIN_SECRET: "t" + Math.random(), ALERTS_ENABLED: "true" };
await env.SORTER_KV.put("auth:pairing_window", JSON.stringify({ open_until: new Date(Date.now() + 86400000).toISOString() }));
const token = await google.sign(google.claims());

const synthetic = [
  { messageId: "synthetic-cr-1", threadId: "synthetic-thread-1", from: "Taqueria San Jose <616tsj@gmail.com>", to: "wadehapp10@gmail.com", subject: "Re: Free sample website for Taqueria San Jose", date: "2026-12-28T20:00:00Z", labels: ["INBOX"], threadSubjects: ["Free sample website for Taqueria San Jose"], threadHasOwnerMessage: true, body: "Hi Wade, thanks for the sample site, it looks great. How much would it cost to put it on our own domain? Can you call me tomorrow? Juan" },
  { messageId: "synthetic-cr-2", threadId: "synthetic-thread-2", from: "Jenny <jennys.other.address@yahoo.com>", to: "wadehapp10@gmail.com", subject: "Re: Free sample website I built for Jenny's Nails & Spa", date: "2026-12-28T20:05:00Z", labels: ["INBOX"], threadSubjects: ["Free sample website I built for Jenny's Nails & Spa"], threadHasOwnerMessage: true, body: "Hello, yes the hours are right. We are interested. Please send more info." },
  { messageId: "synthetic-cr-3", threadId: "synthetic-thread-3", from: "Carlos <carlosmartinez_616@yahoo.com>", to: "wadehapp10@gmail.com", subject: "website", date: "2026-12-28T20:06:00Z", labels: ["SPAM"], threadSubjects: ["website"], threadHasOwnerMessage: false, body: "Hey Wade this is Carlos from UniqueCutz, I saw your email about the website. Is it really free?" },
  { messageId: "synthetic-fail-1", threadId: "synthetic-thread-4", from: "Someone <someone@example.com>", to: "wadehapp10@gmail.com", subject: "hello", date: "2026-12-28T20:07:00Z", labels: ["INBOX"], body: "Are you around this weekend?" },
];

async function ingest(messages) {
  const res = await worker.fetch(new Request("https://sorter.test/ingest", { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token }, body: JSON.stringify({ messages }) }), env);
  return res.json();
}
const r1 = await ingest(synthetic.slice(0, 3));
// Classifier failure path: bad key forces uncertain.
const goodKey = env.OPENAI_API_KEY;
env.OPENAI_API_KEY = "invalid-key-for-failure-test";
const r2 = await ingest(synthetic.slice(3));
env.OPENAI_API_KEY = goodKey;
const q = await (await worker.fetch(new Request("https://sorter.test/queue", { headers: { "X-Admin-Secret": env.ADMIN_SECRET } }), env)).json();
const log = await (await worker.fetch(new Request("https://sorter.test/log", { headers: { "X-Admin-Secret": env.ADMIN_SECRET } }), env)).json();
console.log(JSON.stringify({ results: [...r1.results, ...r2.results], log: log.records.map((r) => ({ id: r.message_id, category: r.category, lead_id: r.lead_id, matched_by: r.matched_by, summary: r.summary, alert: r.alert, in_spam: r.in_spam, classifier: r.classifier })), queue_ids: q.records.map((r) => r.message_id), slack }, null, 1));
