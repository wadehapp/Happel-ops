import worker from "../worker/src/index.js";
import { webcrypto as wc, createHash } from "node:crypto";
const kv = new Map();
const KV = { async get(k){return kv.has(k)?kv.get(k):null}, async put(k,v){kv.set(k,v)}, async delete(k){kv.delete(k)},
  async list({prefix}){return {keys:[...kv.keys()].filter(k=>k.startsWith(prefix)).sort().map(name=>({name})),list_complete:true}} };
kv.set("queue:2026-12-31T00:00:00.000Z:abc", JSON.stringify({message_id:"abc",received_at:"2026-12-31T00:00:00.000Z",imported:false}));
const kp = await wc.subtle.generateKey({name:"Ed25519"}, true, ["sign","verify"]);
const pub = Buffer.from(await wc.subtle.exportKey("raw", kp.publicKey)).toString("base64");
const other = await wc.subtle.generateKey({name:"Ed25519"}, true, ["sign","verify"]);
const env = { SORTER_KV: KV, CC_PUBLIC_KEY: pub, ADMIN_SECRET: "x".repeat(40) };
async function call(method, pathq, body, {key=kp.privateKey, ts=Math.floor(Date.now()/1000), kid="artex-command-center", sign=true}={}) {
  const h = {};
  if (sign) {
    const payload = [String(ts), method, pathq, createHash("sha256").update(body||"").digest("hex")].join("\n");
    const sig = Buffer.from(await wc.subtle.sign({name:"Ed25519"}, key, new TextEncoder().encode(payload))).toString("base64url");
    Object.assign(h, {"X-Artex-Key-Id":kid,"X-Artex-Timestamp":String(ts),"X-Artex-Signature":sig});
  }
  const r = await worker.fetch(new Request("https://w.dev"+pathq, {method, headers:h, body: method==="GET"?undefined:body}), env);
  return r.status;
}
const results = {
  signed_queue: await call("GET","/queue?unimported=1"),
  unsigned_queue: await call("GET","/queue",null,{sign:false}),
  wrong_key: await call("GET","/queue",null,{key:other.privateKey}),
  stale_ts: await call("GET","/queue",null,{ts:Math.floor(Date.now()/1000)-400}),
  wrong_kid: await call("GET","/queue",null,{kid:"x"}),
  signed_log_rejected: await call("GET","/log"),
  signed_ack: await call("POST","/queue/ack",JSON.stringify({message_ids:["abc"]})),
};
// tampered body: sign one body, send another
{ const ts=Math.floor(Date.now()/1000); const good=JSON.stringify({message_ids:["abc"]});
  const payload=[String(ts),"POST","/queue/ack",createHash("sha256").update(good).digest("hex")].join("\n");
  const sig=Buffer.from(await wc.subtle.sign({name:"Ed25519"},kp.privateKey,new TextEncoder().encode(payload))).toString("base64url");
  const r=await worker.fetch(new Request("https://w.dev/queue/ack",{method:"POST",headers:{"X-Artex-Key-Id":"artex-command-center","X-Artex-Timestamp":String(ts),"X-Artex-Signature":sig},body:JSON.stringify({message_ids:["zzz"]})}),env);
  results.tampered_body=r.status; }
results.acked = JSON.parse(kv.get("queue:2026-12-31T00:00:00.000Z:abc")).imported;
console.log(JSON.stringify(results));
const pass = results.signed_queue===200 && results.signed_ack===200 && results.acked===true && [results.unsigned_queue,results.wrong_key,results.stale_ts,results.wrong_kid,results.signed_log_rejected,results.tampered_body].every(s=>s===401);
console.log(pass?"PASS":"FAIL"); process.exit(pass?0:1);
