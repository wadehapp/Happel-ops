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
const leadId = "gr-taco-boy";
const before = (await leads()).find((lead) => lead.lead_id === leadId);
assert(before, "Taco Boy is missing");
const restore = {
  stage: "researching",
  preview_url: before.preview_url || "",
  build_notes: before.build_notes || "",
  build_checklist: before.build_checklist || {},
};

try {
  const blocked = await move(cookie, leadId, "full_website_build");
  assert(blocked.response.status === 400, "Full Website build started outside Deal in progress");

  const prepared = await patch(leadId, { stage: "deal_in_progress" });
  assert(prepared.response.ok && prepared.body.lead.stage === "deal_in_progress", `could not place lead in Deal in progress: ${JSON.stringify(prepared.body)}`);

  const dealPage = await fetch(`${base}/crm?stage=deal_in_progress`, { headers: { cookie } });
  const dealHtml = await dealPage.text();
  assert(dealHtml.includes("Start full build"), "Deal in progress is missing Start full build");

  const started = await move(cookie, leadId, "full_website_build");
  assert(started.response.ok && started.body.lead.stage === "full_website_build", `Start full build failed: ${JSON.stringify(started.body)}`);

  const saved = await fetch(`${base}/api/crm/build`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({
      lead_id: leadId,
      preview_url: "https://preview.example/taco-boy",
      build_notes: "Waiting on logo files",
      build_checklist: {
        agreement_sent: true,
        intake_received: true,
        agreement_signed: true,
        deposit_paid: true,
      },
    }),
  });
  const savedBody = await saved.json();
  assert(saved.ok, `build save failed: ${JSON.stringify(savedBody)}`);
  assert(savedBody.lead.preview_url === "https://preview.example/taco-boy", "preview link was not saved");
  assert(savedBody.lead.build_notes === "Waiting on logo files", "build notes were not saved");
  assert(savedBody.lead.build_checklist.agreement_sent === true, "manual agreement sent was not saved");
  assert(savedBody.lead.build_checklist.intake_received === true, "manual intake was not saved");
  assert(savedBody.lead.build_checklist.agreement_signed !== true, "agreement signed should stay automatic");
  assert(savedBody.lead.build_checklist.deposit_paid !== true, "deposit paid should stay automatic");

  const buildPage = await fetch(`${base}/crm?stage=full_website_build`, { headers: { cookie } });
  const buildHtml = await buildPage.text();
  for (const label of [
    "Agreement sent",
    "Agreement signed",
    "50% deposit paid",
    "Intake received",
    "Build in progress",
    "Preview sent",
    "Revisions done",
    "Final payment and Care Plan",
    "Close &amp; Bill Deposit",
    "Launch Sign-Off Billing",
    "Mark deal closed",
  ]) {
    assert(buildHtml.includes(label), `Full Website build card missing ${label}`);
  }

  const closed = await fetch(`${base}/api/crm/build`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({ lead_id: leadId, mark_closed: true }),
  });
  const closedBody = await closed.json();
  assert(closed.ok && closedBody.lead.stage === "deal_closed", `Mark deal closed failed: ${JSON.stringify(closedBody)}`);
  console.log("PASS full website build checklist and stage moves");
} finally {
  await patch(leadId, restore);
}
