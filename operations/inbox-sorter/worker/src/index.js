// artex-inbox-sorter: Cloudflare Worker.
// POST /ingest     Apps Script. Header Authorization: Bearer <Google ID token from ScriptApp.getIdentityToken()>
// GET  /log        header X-Admin-Secret. Every logged message.
// GET  /queue      header X-Admin-Secret, or Command Center Ed25519 signature. Customer replies and bounces for Command Center import.
// POST /queue/ack  header X-Admin-Secret, or Command Center Ed25519 signature. Mark queue items imported.
// GET  /health     public status, no data.
import { classifyMessage, isOwnMessage, gmailLink, buildSlackText, redactSecrets, decodeEntities, ALERT_CATEGORIES } from "./classifier.js";

const MAX_BATCH = 25;
const SLACK_CHANNEL = "C0D0X5TP4BA";
const OWNER_EMAIL = "wadehapp10@gmail.com";
const KEY_NAMES = ["OPENAI_API_KEY", "SLACK_OPS_BOT_TOKEN"];

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj, null, 1), { status, headers: { "Content-Type": "application/json" } });
}

// ---------- small helpers ----------
const enc = new TextEncoder();
const dec = new TextDecoder();

function b64encode(bytes) {
  let s = "";
  const b = new Uint8Array(bytes);
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s);
}
function b64decode(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64urlDecode(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return b64decode(s);
}
async function sha256Hex(s) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  return [...h].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function timingSafeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
async function secretMatches(given, expected) {
  if (!given || !expected) return false;
  const [a, b] = await Promise.all([sha256Hex(given), sha256Hex(expected)]);
  return timingSafeEqualStr(a, b);
}

// ---------- API keys: AES-GCM encrypted at rest in KV ----------
async function importKek(env) {
  if (!env.KEY_ENCRYPTION_KEY) return null;
  const raw = b64decode(env.KEY_ENCRYPTION_KEY);
  return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}

async function encryptValue(kek, plaintext) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, kek, enc.encode(plaintext));
  return JSON.stringify({ v: 1, alg: "AES-GCM", iv: b64encode(iv), ct: b64encode(ct) });
}

async function decryptValue(kek, stored) {
  const o = JSON.parse(stored);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64decode(o.iv) }, kek, b64decode(o.ct));
  return dec.decode(pt);
}

async function loadSecrets(env) {
  const out = Object.create(env);
  let kek = null;
  for (const name of KEY_NAMES) {
    if (env[name]) continue; // a Worker secret of the same name wins if ever set
    const stored = await env.SORTER_KV.get("enc:" + name);
    if (!stored) continue;
    try {
      kek = kek || (await importKek(env));
      if (!kek) continue;
      out[name] = await decryptValue(kek, stored);
    } catch (e) {
      // Decryption failure leaves the key absent; classification then falls back to uncertain.
    }
  }
  return out;
}

async function secretsStatus(env) {
  return { openai: !!env.OPENAI_API_KEY, slack: !!env.SLACK_OPS_BOT_TOKEN };
}

// ---------- Google identity verification for Apps Script ----------
let jwksCache = { keys: null, fetchedAt: 0 };

async function googleKeys() {
  if (jwksCache.keys && Date.now() - jwksCache.fetchedAt < 3600000) return jwksCache.keys;
  const res = await fetch("https://www.googleapis.com/oauth2/v3/certs");
  if (!res.ok) throw new Error("jwks_fetch_" + res.status);
  const data = await res.json();
  jwksCache = { keys: data.keys || [], fetchedAt: Date.now() };
  return jwksCache.keys;
}

async function verifyGoogleIdToken(token) {
  if (!token || token.split(".").length !== 3) return { ok: false, reason: "malformed" };
  const [h, p, s] = token.split(".");
  let header, payload;
  try {
    header = JSON.parse(dec.decode(b64urlDecode(h)));
    payload = JSON.parse(dec.decode(b64urlDecode(p)));
  } catch {
    return { ok: false, reason: "malformed" };
  }
  if (header.alg !== "RS256" || !header.kid) return { ok: false, reason: "bad_alg" };
  let keys = await googleKeys();
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    jwksCache = { keys: null, fetchedAt: 0 }; // key rotation
    keys = await googleKeys();
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) return { ok: false, reason: "unknown_kid" };
  const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64urlDecode(s), enc.encode(h + "." + p));
  if (!valid) return { ok: false, reason: "bad_signature" };
  const now = Math.floor(Date.now() / 1000);
  if (!(payload.iss === "accounts.google.com" || payload.iss === "https://accounts.google.com")) return { ok: false, reason: "bad_issuer" };
  if (!payload.exp || payload.exp < now - 60) return { ok: false, reason: "expired" };
  if (payload.iat && payload.iat > now + 300) return { ok: false, reason: "issued_in_future" };
  if (!(payload.email_verified === true || payload.email_verified === "true")) return { ok: false, reason: "email_not_verified" };
  if (String(payload.email || "").toLowerCase() !== OWNER_EMAIL) return { ok: false, reason: "wrong_email" };
  if (!payload.aud) return { ok: false, reason: "no_audience" };
  return { ok: true, aud: String(payload.aud) };
}

async function authorizeAppsScript(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return { ok: false, reason: "missing_token" };
  let v;
  try { v = await verifyGoogleIdToken(token); } catch (e) { v = { ok: false, reason: "verify_error" }; }
  if (!v.ok) return v;

  const pinnedRaw = await env.SORTER_KV.get("auth:pinned_audience");
  if (pinnedRaw) {
    const pinned = JSON.parse(pinnedRaw);
    if (timingSafeEqualStr(pinned.aud, v.aud)) return { ok: true };
    return { ok: false, reason: "audience_mismatch" };
  }
  const windowRaw = await env.SORTER_KV.get("auth:pairing_window");
  const window = windowRaw ? JSON.parse(windowRaw) : null;
  if (!window || !window.open_until || Date.parse(window.open_until) < Date.now()) return { ok: false, reason: "pairing_closed" };
  await env.SORTER_KV.put("auth:pinned_audience", JSON.stringify({ aud: v.aud, pinned_at: new Date().toISOString() }));
  await env.SORTER_KV.put("auth:pairing_window", JSON.stringify({ ...window, closed_at: new Date().toISOString(), closed_reason: "paired" }));
  return { ok: true, paired: true };
}

async function adminAuthed(request, env) {
  return secretMatches(request.headers.get("X-Admin-Secret") || "", env.ADMIN_SECRET);
}

// Command Center signed requests (Ed25519), accepted on GET /queue and POST /queue/ack only.
// Canonical payload: timestamp, METHOD, path+query, sha256 hex of raw body, joined by "\n".
const CC_KEY_ID = "artex-command-center";
async function commandCenterSigned(request, env, url, rawBody) {
  try {
    const keyId = request.headers.get("X-Artex-Key-Id");
    const ts = request.headers.get("X-Artex-Timestamp");
    const sig = request.headers.get("X-Artex-Signature");
    if (!keyId || !ts || !sig || !env.CC_PUBLIC_KEY) return false;
    if (keyId !== CC_KEY_ID) return false;
    if (!/^\d{9,11}$/.test(ts)) return false;
    if (Math.abs(Math.floor(Date.now() / 1000) - parseInt(ts, 10)) > 300) return false;
    const payload = [ts, request.method.toUpperCase(), url.pathname + url.search, await sha256Hex(rawBody || "")].join("\n");
    const key = await crypto.subtle.importKey("raw", b64decode(env.CC_PUBLIC_KEY), { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "Ed25519" }, key, b64urlDecode(sig), enc.encode(payload));
  } catch (e) {
    return false;
  }
}

// ---------- processing ----------
function kvTime(iso) {
  const t = Date.parse(iso);
  return new Date(isNaN(t) ? Date.now() : t).toISOString();
}

async function listAll(kv, prefix) {
  const keys = [];
  let cursor;
  do {
    const page = await kv.list({ prefix, cursor, limit: 1000 });
    keys.push(...page.keys);
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return keys;
}

async function postSlack(env, text) {
  const res = await fetch("https://slack.com/api/chat.postMessage", {
    method: "POST",
    headers: { "Authorization": "Bearer " + env.SLACK_OPS_BOT_TOKEN, "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ channel: env.SLACK_CHANNEL || SLACK_CHANNEL, text, unfurl_links: false, unfurl_media: false }),
  });
  const data = await res.json().catch(() => ({ ok: false, error: "bad_response" }));
  return { ok: !!data.ok, error: data.ok ? null : (data.error || ("http_" + res.status)) };
}

async function processOne(msg, env, opts) {
  const id = String(msg.messageId || msg.id || "").trim();
  if (!id) return { status: "rejected", reason: "missing_message_id" };
  if (isOwnMessage(msg)) return { messageId: id, status: "skipped_own_or_draft" };

  const seenKey = "seen:" + id;
  if (!opts.dryRun) {
    const seen = await env.SORTER_KV.get(seenKey);
    if (seen) return { messageId: id, status: "duplicate" };
  }

  const c = await classifyMessage(msg, env);
  const received = kvTime(msg.date);
  const record = {
    message_id: id,
    thread_id: msg.threadId || null,
    received_at: received,
    from: decodeEntities(msg.from || ""),
    to: decodeEntities(msg.to || ""),
    subject: redactSecrets(decodeEntities(msg.subject || "")).replace(/[\u2014\u2013]/g, "-"),
    category: c.category,
    summary: c.summary,
    gmail_link: gmailLink({ threadId: msg.threadId, messageId: id }),
    lead_id: c.lead_id,
    matched_by: c.matched_by,
    failed_recipients: c.failed_recipients,
    in_spam: (msg.labels || []).map((l) => String(l).toUpperCase()).includes("SPAM"),
    classifier: c.source,
    classifier_error: c.error,
    processed_at: new Date().toISOString(),
    alert: "none",
  };

  const wantsAlert = ALERT_CATEGORIES.has(record.category);
  if (opts.dryRun) {
    record.alert = wantsAlert ? "would_alert" : "none";
    return { messageId: id, status: "dry_run", record, usage: c.usage };
  }

  if (wantsAlert) {
    if (env.ALERTS_ENABLED === "true") {
      const r = await postSlack(env, buildSlackText(record));
      record.alert = r.ok ? "sent" : "failed";
      if (!r.ok) record.alert_error = r.error;
    } else {
      record.alert = "disabled";
    }
  }

  await env.SORTER_KV.put("log:" + received + ":" + id, JSON.stringify(record));
  if (record.category === "customer_reply" || record.category === "bounce") {
    await env.SORTER_KV.put("queue:" + received + ":" + id, JSON.stringify({ ...record, imported: false, imported_at: null }));
  }
  if (record.alert === "failed") {
    await env.SORTER_KV.put("alertfail:" + id, JSON.stringify({ message_id: id, at: record.processed_at, error: record.alert_error }));
  }
  await env.SORTER_KV.put(seenKey, record.processed_at);
  return { messageId: id, status: "processed", category: record.category, alert: record.alert, lead_id: record.lead_id };
}

async function retryFailedAlerts(env) {
  if (env.ALERTS_ENABLED !== "true") return 0;
  const keys = await listAll(env.SORTER_KV, "alertfail:");
  let sent = 0;
  for (const k of keys.slice(0, 10)) {
    const id = k.name.slice("alertfail:".length);
    const logKeys = await listAll(env.SORTER_KV, "log:");
    const lk = logKeys.find((x) => x.name.endsWith(":" + id));
    if (!lk) { await env.SORTER_KV.delete(k.name); continue; }
    const rec = JSON.parse(await env.SORTER_KV.get(lk.name));
    const r = await postSlack(env, buildSlackText(rec));
    if (r.ok) {
      rec.alert = "sent";
      delete rec.alert_error;
      await env.SORTER_KV.put(lk.name, JSON.stringify(rec));
      if (rec.category === "customer_reply" || rec.category === "bounce") {
        const qk = "queue:" + rec.received_at + ":" + id;
        const q = await env.SORTER_KV.get(qk);
        if (q) { const qo = JSON.parse(q); qo.alert = "sent"; delete qo.alert_error; await env.SORTER_KV.put(qk, JSON.stringify(qo)); }
      }
      await env.SORTER_KV.delete(k.name);
      sent++;
    }
  }
  return sent;
}

async function readRecords(env, prefix, url) {
  const since = url.searchParams.get("since");
  const onlyUnimported = url.searchParams.get("unimported") === "1";
  const limit = Math.min(parseInt(url.searchParams.get("limit") || "500", 10) || 500, 1000);
  const keys = await listAll(env.SORTER_KV, prefix);
  const out = [];
  for (const k of keys) {
    if (out.length >= limit) break;
    const v = await env.SORTER_KV.get(k.name);
    if (!v) continue;
    const rec = JSON.parse(v);
    if (since && rec.received_at < kvTime(since)) continue;
    if (onlyUnimported && rec.imported) continue;
    out.push(rec);
  }
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    env = await loadSecrets(env);

    if (request.method === "GET" && path === "/health") {
      const pinned = await env.SORTER_KV.get("auth:pinned_audience");
      const winRaw = await env.SORTER_KV.get("auth:pairing_window");
      const win = winRaw ? JSON.parse(winRaw) : null;
      return json({
        ok: true,
        service: "artex-inbox-sorter",
        alerts_enabled: env.ALERTS_ENABLED === "true",
        keys_present: await secretsStatus(env),
        paired: !!pinned,
        pairing_open: !pinned && !!(win && win.open_until && Date.parse(win.open_until) > Date.now()),
      });
    }

    if (request.method === "POST" && path === "/ingest") {
      const auth = await authorizeAppsScript(request, env);
      if (!auth.ok) return json({ ok: false, error: "unauthorized", reason: auth.reason }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
      const messages = Array.isArray(body) ? body : (body && Array.isArray(body.messages) ? body.messages : null);
      if (!messages) return json({ ok: false, error: "expected_messages_array" }, 400);
      if (messages.length > MAX_BATCH) return json({ ok: false, error: "batch_too_large", max: MAX_BATCH }, 413);
      const dryRun = !!(body && body.dry_run) || url.searchParams.get("dry_run") === "1";
      const results = [];
      for (const m of messages) {
        try {
          results.push(await processOne(m || {}, env, { dryRun }));
        } catch (e) {
          results.push({ messageId: m && (m.messageId || m.id), status: "error", error: String(e && e.message || e).slice(0, 200) });
        }
      }
      const retried = dryRun ? 0 : await retryFailedAlerts(env).catch(() => 0);
      const retry = results.filter((r) => r.status === "error").map((r) => r.messageId);
      return json({ ok: retry.length === 0, dry_run: dryRun, paired: !!auth.paired, results, retried_alerts: retried, retry });
    }

    if (request.method === "GET" && (path === "/log" || path === "/queue")) {
      const okAuth = (await adminAuthed(request, env)) || (path === "/queue" && (await commandCenterSigned(request, env, url, "")));
      if (!okAuth) return json({ ok: false, error: "unauthorized" }, 401);
      const prefix = path === "/log" ? "log:" : "queue:";
      const records = await readRecords(env, prefix, url);
      return json({ ok: true, count: records.length, records });
    }

    if (request.method === "POST" && path === "/queue/ack") {
      const raw = await request.text();
      if (!((await adminAuthed(request, env)) || (await commandCenterSigned(request, env, url, raw)))) return json({ ok: false, error: "unauthorized" }, 401);
      let body;
      try { body = JSON.parse(raw); } catch { return json({ ok: false, error: "invalid_json" }, 400); }
      const ids = new Set((body && body.message_ids) || []);
      const keys = await listAll(env.SORTER_KV, "queue:");
      let n = 0;
      for (const k of keys) {
        const id = k.name.split(":").pop();
        if (!ids.has(id)) continue;
        const rec = JSON.parse(await env.SORTER_KV.get(k.name));
        rec.imported = true;
        rec.imported_at = new Date().toISOString();
        await env.SORTER_KV.put(k.name, JSON.stringify(rec));
        n++;
      }
      return json({ ok: true, acked: n });
    }

    return json({ ok: false, error: "not_found" }, 404);
  },
};
