const base = process.env.TEST_BASE_URL || "http://127.0.0.1:43137";
const botKey = process.env.BOT_API_KEY || "";
const loginKey = process.env.ARTEX_LOGIN_KEY || process.env.DASHBOARD_PASSWORD || "";

if (!botKey || !loginKey) {
  console.error("BOT_API_KEY and ARTEX_LOGIN_KEY are required");
  process.exit(1);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function loginCookie() {
  const response = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ password: loginKey }),
  });
  const body = await response.json();
  assert(response.ok, `login failed: ${response.status} ${JSON.stringify(body)}`);
  const cookie = response.headers.get("set-cookie") || "";
  const match = cookie.match(/(?:__Host-artex_sid|artex_sid)=([^;]+)/);
  assert(match, "login did not set a session cookie");
  return `${cookie.includes("__Host-artex_sid") ? "__Host-artex_sid" : "artex_sid"}=${match[1]}`;
}

async function leads() {
  const response = await fetch(`${base}/api/bot/leads`, { headers: { "x-api-key": botKey } });
  const body = await response.json();
  assert(response.ok && Array.isArray(body.leads), "bot leads GET failed");
  return body.leads;
}

async function patch(leadId, body) {
  const response = await fetch(`${base}/api/bot/leads/${encodeURIComponent(leadId)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json", "x-api-key": botKey },
    body: JSON.stringify(body),
  });
  return { response, body: await response.json() };
}

async function move(cookie, leadId, stage) {
  const response = await fetch(`${base}/api/crm/stage`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({ lead_id: leadId, stage }),
  });
  return { response, body: await response.json() };
}

const cookie = await loginCookie();
const all = await leads();
assert(all.length === 32, `expected 32 leads, got ${all.length}`);
assert(all.every((lead) => ["researching", "contacted", "deal_in_progress", "full_website_build", "deal_closed"].includes(lead.stage)), "legacy stage remained");

const southwest = all.find((lead) => lead.lead_id === "gr-southwest-auto-service");
assert(southwest, "Southwest Auto Service is missing");
assert(southwest.stage === "researching", `Southwest should stay researching, got ${southwest.stage}`);
assert(southwest.missing_demo_flag === true, "Southwest should be flagged for a missing demo");

const outreachSent = all.filter((lead) => lead.legacy_stage === "outreach_sent");
assert(outreachSent.length === 13, `expected 13 outreach_sent leads, got ${outreachSent.length}`);
for (const leadId of ["dfw-rayos-taqueria", "gr-sandys-donuts"]) {
  const lead = all.find((item) => item.lead_id === leadId);
  assert(lead?.stage === "contacted", `${leadId} should be Contacted, got ${lead?.stage}`);
}
const contactedFromOutreach = outreachSent.filter((lead) => lead.stage === "contacted");
const researchingFromOutreach = outreachSent.filter((lead) => lead.stage === "researching");
assert(contactedFromOutreach.length === 9, `expected 9 contacted outreach leads, got ${contactedFromOutreach.length}`);
assert(
  researchingFromOutreach.every((lead) => !lead.demo_url && lead.demo_status !== "live"),
  "an outreach_sent lead with a built demo stayed in Researching",
);

const staleDemo = all.find((lead) => lead.lead_id === "gr-fabulous-nails");
assert(staleDemo, "Fabulous Nails is missing");
const staleBefore = {
  demo_status: staleDemo.demo_status,
  demo_url: staleDemo.demo_url,
  stage: staleDemo.legacy_stage || staleDemo.stage,
};
await patch(staleDemo.lead_id, {
  demo_status: "requested",
  demo_url: "https://example.com/fabulous-nails-demo",
  stage: "outreach_sent",
});
const staleAfter = (await leads()).find((lead) => lead.lead_id === staleDemo.lead_id);
assert(staleAfter?.stage === "contacted", `stale requested status with a demo URL stayed ${staleAfter?.stage}`);
assert(staleAfter?.missing_demo_flag !== true, "stale requested status with a demo URL was flagged missing");
await patch(staleDemo.lead_id, {
  demo_status: staleBefore.demo_status || "requested",
  demo_url: staleBefore.demo_url || "",
  stage: "researching",
});
const staleRestored = (await leads()).find((lead) => lead.lead_id === staleDemo.lead_id);
assert(staleRestored?.stage === "researching", `Fabulous Nails was not restored to Researching, got ${staleRestored?.stage}`);
assert(!staleRestored?.demo_url, "Fabulous Nails demo URL was not restored");

const repliedLead = all.find((lead) => lead.lead_id === "gr-jennys-nails-spa");
assert(repliedLead, "Jenny's Nails is missing");
const repliedBefore = repliedLead.legacy_stage || repliedLead.stage;
await patch(repliedLead.lead_id, { stage: "replied" });
const repliedAfter = (await leads()).find((lead) => lead.lead_id === repliedLead.lead_id);
assert(repliedAfter?.stage === "contacted", `legacy replied should display as Contacted, got ${repliedAfter?.stage}`);
const replyList = await fetch(`${base}/api/crm/replies`, { headers: { cookie } });
const replyBody = await replyList.json();
const jennyReplies = (replyBody.messages || []).filter(
  (message) => message.lead_id === repliedLead.lead_id && message.category === "customer_reply",
);
assert(jennyReplies.length === 0, "Jenny's Nails unexpectedly has a stored customer reply");
const contactedPage = await fetch(`${base}/crm?stage=contacted`, { headers: { cookie } });
const contactedHtml = await contactedPage.text();
const jennyCard = contactedHtml.split('data-lead-id="gr-jennys-nails-spa"')[1]?.split("data-lead-id=")[0] || "";
assert(jennyCard.includes("Waiting on a reply"), "legacy replied without a reply record did not show Waiting on a reply");
assert(!jennyCard.includes("New reply"), "legacy replied without a reply record showed New reply");
await patch(repliedLead.lead_id, { stage: "contacted" });

const noDemo = all.find((lead) => lead.lead_id !== "gr-southwest-auto-service" && !lead.demo_url && lead.demo_status !== "live");
assert(noDemo, "need a lead without a demo");
const blockedDemo = await move(cookie, noDemo.lead_id, "contacted");
assert(blockedDemo.response.status === 400, "lead without a demo moved to Contacted");
assert(String(blockedDemo.body.error || "").includes("demo"), `unexpected demo gate error: ${blockedDemo.body.error}`);

const demoLead = all.find((lead) => lead.lead_id === "gr-taco-boy");
assert(demoLead, "need a lead with a demo");
const demoLeadBefore = {
  demo_status: demoLead.demo_status,
  demo_url: demoLead.demo_url,
  touch_1_sent_at: demoLead.touch_1_sent_at,
  touch_2_sent_at: demoLead.touch_2_sent_at,
  touch_3_sent_at: demoLead.touch_3_sent_at,
  last_contacted_at: demoLead.last_contacted_at,
  stage: demoLead.legacy_stage || "researched",
};
await patch(demoLead.lead_id, {
  demo_status: "live",
  demo_url: "https://example.com/taco-boy-demo",
  touch_1_sent_at: null,
  touch_2_sent_at: null,
  touch_3_sent_at: null,
  last_contacted_at: null,
  stage: "researching",
});
const blockedOutreach = await move(cookie, demoLead.lead_id, "contacted");
assert(blockedOutreach.response.status === 400, "lead without sent outreach moved to Contacted");
assert(String(blockedOutreach.body.error || "").includes("outreach"), `unexpected outreach gate error: ${blockedOutreach.body.error}`);

const sync = await patch(demoLead.lead_id, { stage: "researched", demo_status: "live" });
assert(sync.response.ok, `legacy sync failed: ${JSON.stringify(sync.body)}`);
assert(sync.body.lead.stage === "researching", "legacy sync erased the researching stage");
assert(sync.body.lead.demo_status === "live", "demo_status was not stored");

await patch(demoLead.lead_id, { last_contacted_at: "2026-12-31T12:00:00Z", demo_status: "live" });
const allowed = await move(cookie, demoLead.lead_id, "contacted");
assert(allowed.response.ok && allowed.body.lead.stage === "contacted", `gated move failed: ${JSON.stringify(allowed.body)}`);

const afterAdvance = await patch(demoLead.lead_id, { stage: "draft_ready" });
assert(afterAdvance.body.lead.stage === "contacted", "legacy sync erased the Contacted stage");

const stillThere = (await leads()).find((lead) => lead.lead_id === demoLead.lead_id);
assert(stillThere, "synced lead disappeared");

await patch(demoLead.lead_id, {
  demo_status: demoLeadBefore.demo_status || "not_needed",
  demo_url: demoLeadBefore.demo_url || "",
  touch_1_sent_at: demoLeadBefore.touch_1_sent_at,
  touch_2_sent_at: demoLeadBefore.touch_2_sent_at,
  touch_3_sent_at: demoLeadBefore.touch_3_sent_at,
  last_contacted_at: demoLeadBefore.last_contacted_at,
  stage: "researching",
});
const restored = (await leads()).find((lead) => lead.lead_id === demoLead.lead_id);
assert(restored?.stage === "researching", `Taco Boy was not restored to Researching, got ${restored?.stage}`);

console.log("PASS contacted gate, missing demo flag, and legacy sync");
