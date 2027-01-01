// Local end-to-end test of the Worker logic with an in-memory KV.
// Slack is stubbed: no request ever reaches Slack. OpenAI is called for real.
// Apps Script auth is simulated with locally signed Google-style ID tokens.
// Usage: node test/run_local_test.mjs
import fs from "node:fs";
import path from "node:path";
import worker from "../worker/src/index.js";
import { redactSecrets } from "../worker/src/classifier.js";
import { installFakeGoogle, MemKV } from "./fake_google.mjs";

const here = path.dirname(new URL(import.meta.url).pathname);
const fixtures = JSON.parse(fs.readFileSync(path.join(here, "fixtures_raw.json"), "utf8"));

const slackCalls = [];
const realFetch = globalThis.fetch;
const google = await installFakeGoogle(realFetch);
const googleFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith("https://slack.com/")) {
    slackCalls.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ ok: true, stubbed: true }), { status: 200 });
  }
  return googleFetch(url, init);
};

const env = {
  SORTER_KV: new MemKV(),
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  SLACK_OPS_BOT_TOKEN: "stub",
  ADMIN_SECRET: "test-admin-" + Math.random(),
  ALERTS_ENABLED: "true",
};
await env.SORTER_KV.put("auth:pairing_window", JSON.stringify({ open_until: new Date(Date.now() + 86400000).toISOString() }));

const tokenA = await google.sign(google.claims());

async function call(method, p, { body, bearer, admin } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (bearer) headers["Authorization"] = "Bearer " + bearer;
  if (admin) headers["X-Admin-Secret"] = admin;
  const res = await worker.fetch(new Request("https://sorter.test" + p, { method, headers, body: body ? JSON.stringify(body) : undefined }), env);
  return { status: res.status, body: await res.json() };
}

function toMsg(f) {
  return {
    messageId: f.id,
    threadId: f.threadId,
    from: f.from, to: f.to, cc: f.cc, replyTo: f.replyTo,
    subject: f.subject, date: f.date,
    labels: f.labelIds,
    body: f.body, snippet: f.snippet,
    threadSubjects: f.threadId === "1a2be217dae008ac" ? ["Free sample website for Lush Nail Bar"] : f.threadId === "1a2be14c48757ac5" ? ["Free sample website I built for Jenny's Nails & Spa"] : [],
    threadHasOwnerMessage: ["1a2be217dae008ac", "1a2be14c48757ac5"].includes(f.threadId),
  };
}

const checks = [];
function check(name, pass, detail = "") { checks.push({ name, pass: !!pass, detail }); }

// Auth checks
check("health is public", (await call("GET", "/health")).status === 200);
check("ingest rejects missing token", (await call("POST", "/ingest", { body: { messages: [] } })).status === 401);
check("ingest rejects garbage token", (await call("POST", "/ingest", { body: { messages: [] }, bearer: "nope" })).status === 401);
check("ingest rejects tampered signature", (await call("POST", "/ingest", { body: { messages: [] }, bearer: await google.sign(google.claims(), { tamper: true }) })).status === 401);
check("ingest rejects wrong email", (await call("POST", "/ingest", { body: { messages: [] }, bearer: await google.sign(google.claims({ email: "someone@example.com" })) })).status === 401);
check("ingest rejects unverified email", (await call("POST", "/ingest", { body: { messages: [] }, bearer: await google.sign(google.claims({ email_verified: false })) })).status === 401);
check("ingest rejects bad issuer", (await call("POST", "/ingest", { body: { messages: [] }, bearer: await google.sign(google.claims({ iss: "https://evil.example" })) })).status === 401);
check("ingest rejects expired token", (await call("POST", "/ingest", { body: { messages: [] }, bearer: await google.sign(google.claims({ exp: Math.floor(Date.now() / 1000) - 3600 })) })).status === 401);
check("failed tokens do not pin an audience", !(await env.SORTER_KV.get("auth:pinned_audience")));
check("log rejects missing admin secret", (await call("GET", "/log")).status === 401);
check("queue rejects missing admin secret", (await call("GET", "/queue")).status === 401);

const incoming = fixtures.filter((f) => !(f.labelIds || []).includes("SENT"));
const own = fixtures.filter((f) => (f.labelIds || []).includes("SENT"));

const first = await call("POST", "/ingest", { body: { messages: [...incoming, ...own].slice(0, 25).map(toMsg) }, bearer: tokenA });
check("ingest accepts valid Wade token", first.status === 200, "status " + first.status);
check("first valid token pairs and pins audience", first.body.paired === true && !!(await env.SORTER_KV.get("auth:pinned_audience")));
const otherAud = await call("POST", "/ingest", { body: { messages: [] }, bearer: await google.sign(google.claims({ aud: "some-other-client-B" })) });
check("after pairing, a different audience is rejected", otherAud.status === 401 && otherAud.body.reason === "audience_mismatch", otherAud.body.reason);
const sameAud = await call("POST", "/ingest", { body: { messages: [] }, bearer: await google.sign(google.claims()) });
check("after pairing, the pinned audience still works", sameAud.status === 200);

// Process once: resend the same batch.
const writesBefore = env.SORTER_KV.writes;
const slackBefore = slackCalls.length;
const second = await call("POST", "/ingest", { body: { messages: incoming.map(toMsg) }, bearer: tokenA });
check("second delivery of same messages is all duplicates", second.body.results.every((r) => r.status === "duplicate"));
check("duplicates cause no KV writes", env.SORTER_KV.writes === writesBefore);
check("duplicates cause no Slack posts", slackCalls.length === slackBefore);

const log = await call("GET", "/log", { admin: env.ADMIN_SECRET });
const queue = await call("GET", "/queue", { admin: env.ADMIN_SECRET });

const ownIds = new Set(own.map((f) => f.id));
check("own sent mail skipped", first.body.results.filter((r) => ownIds.has(r.messageId)).every((r) => r.status === "skipped_own_or_draft"));
check("own sent mail not logged", !log.body.records.some((r) => ownIds.has(r.message_id)));
check("every incoming message logged once", log.body.count === incoming.length, log.body.count + " logged vs " + incoming.length + " incoming");

const byId = Object.fromEntries(log.body.records.map((r) => [r.message_id, r]));
const expected = {
  "1a2be2181cd4ddfe": "bounce",
  "1a2be14d0b41b49e": "bounce",
  "1a2bb102b6c228cc": "noise",
  "1a2ba47aed0c921f": "noise",
  "1a2be295ec61ab83": "noise",     // SMU ticket system echoing Wade's own thank-you reply
  "1a2baddf5514c206": "personal",
  "1a2af390f4c943f6": "personal",
  "1a2af2194fe78fa6": "personal",
  "1a2b9b07256650a8": "personal",
  "1a2bc41624a15781": "noise",     // support feedback survey
  "1a2bda55a0ccae90": "noise",
  "1a2ba02bebb423dd": "noise",
  "1a2bcf8c52d4ef78": "personal",
  "1a2af226463915c3": "personal",
};

const rows = incoming.map((f) => {
  const r = byId[f.id] || {};
  return { id: f.id, from: f.from, subject: f.subject || "(no subject)", spam: (f.labelIds || []).includes("SPAM"), category: r.category, expected: expected[f.id] || null, match: expected[f.id] ? r.category === expected[f.id] : null, summary: r.summary, lead_id: r.lead_id, matched_by: r.matched_by, classifier: r.classifier, alert: r.alert, gmail_link: r.gmail_link };
});
for (const r of rows) if (r.expected) check("category " + r.id + " is " + r.expected, r.match, "got " + r.category);

check("noise never alerted", log.body.records.filter((r) => r.category === "noise").every((r) => r.alert === "none"));
const alertable = log.body.records.filter((r) => r.category !== "noise");
check("every non-noise message alerted (stubbed)", alertable.every((r) => r.alert === "sent"), alertable.length + " alertable");
check("stubbed Slack posts equal alertable count", slackCalls.length === alertable.length, slackCalls.length + " vs " + alertable.length);
check("alerts prefixed *[Executive Assistant]*", slackCalls.every((c) => c.text.startsWith("*[Executive Assistant]*")));
check("alerts go to C0D0X5TP4BA", slackCalls.every((c) => c.channel === "C0D0X5TP4BA"));
const codeLeak = slackCalls.some((c) => /\b\d{6,8}\b/.test(c.text) && /security code/i.test(c.text)) || log.body.records.some((r) => /76134875/.test(JSON.stringify(r)));
check("security code not present in alerts or log", !codeLeak);
check("no em or en dashes in alerts", slackCalls.every((c) => !/[\u2014\u2013]/.test(c.text)));

const q = queue.body.records;
check("queue holds only customer replies and bounces", q.every((r) => r.category === "customer_reply" || r.category === "bounce"));
check("queue holds both bounces", ["1a2be2181cd4ddfe", "1a2be14d0b41b49e"].every((id) => q.some((r) => r.message_id === id)));

check("redacts 'X is your security code'", !redactSecrets("76134875 is your security code").includes("76134875"));
check("redacts 'code: 123456'", !redactSecrets("Your verification code: 123456").includes("123456"));
check("redacts password", !redactSecrets("Temporary password: Xk29dLp0").includes("Xk29dLp0"));

// Pairing window closed and nothing pinned: reject.
const env2 = { ...env, SORTER_KV: new MemKV() };
await env2.SORTER_KV.put("auth:pairing_window", JSON.stringify({ open_until: new Date(Date.now() - 1000).toISOString() }));
const closed = await worker.fetch(new Request("https://sorter.test/ingest", { method: "POST", headers: { Authorization: "Bearer " + tokenA, "Content-Type": "application/json" }, body: JSON.stringify({ messages: [] }) }), env2);
check("valid token rejected when pairing window is closed and nothing is pinned", closed.status === 401);

const out = { ran_at: new Date().toISOString(), model: "gpt-5.4-nano", rows, queue: q.map((r) => ({ message_id: r.message_id, category: r.category, lead_id: r.lead_id, matched_by: r.matched_by, failed_recipients: r.failed_recipients, summary: r.summary })), checks, slack_stub_posts: slackCalls.map((c) => c.text) };
fs.writeFileSync(path.join(here, "local_test_results.json"), JSON.stringify(out, null, 2));

for (const r of rows) console.log([r.match === null ? "?" : r.match ? "PASS" : "FAIL", r.category, "(expected " + r.expected + ")", "|", r.from, "|", r.subject, r.spam ? "| SPAM" : "", "| lead:", r.lead_id, r.matched_by || "", "|", r.classifier, "| alert:", r.alert, "\n    ", r.summary].join(" "));
console.log("\nCHECKS:");
for (const c of checks) console.log((c.pass ? "PASS" : "FAIL") + " " + c.name + (c.detail ? " (" + c.detail + ")" : ""));
