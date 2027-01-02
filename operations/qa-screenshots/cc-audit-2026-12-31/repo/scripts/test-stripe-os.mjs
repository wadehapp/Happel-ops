import { createHmac } from "node:crypto";
import { createServer } from "node:http";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:43137";
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
const botKey = process.env.BOT_API_KEY || "";
const loginKey = process.env.ARTEX_LOGIN_KEY || process.env.DASHBOARD_PASSWORD || "";
const mockPort = Number(process.env.STRIPE_MOCK_PORT || 43138);

if (!webhookSecret || !botKey || !loginKey) {
  console.error("STRIPE_WEBHOOK_SECRET, BOT_API_KEY, and ARTEX_LOGIN_KEY are required");
  process.exit(1);
}

const recorded = [];

function parseForm(raw) {
  const params = new URLSearchParams(raw);
  const form = {};
  for (const [key, value] of params.entries()) form[key] = value;
  return form;
}

function startMockStripe() {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://127.0.0.1:${mockPort}`);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const raw = Buffer.concat(chunks).toString("utf8");
    const form = req.method === "POST" ? parseForm(raw) : {};
    recorded.push({
      method: req.method,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams.entries()),
      idempotencyKey: req.headers["idempotency-key"] || "",
      form,
    });

    const send = (status, body) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };

    if (req.method === "GET" && url.pathname === "/__requests") {
      send(200, { requests: recorded });
      return;
    }
    if (req.method === "GET" && url.pathname === "/v1/customers/search") {
      send(200, { object: "search_result", data: [] });
      return;
    }
    if (req.method === "GET" && url.pathname === "/v1/customers") {
      send(200, { object: "list", data: [] });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/customers") {
      send(200, { id: "cus_os_test_1", object: "customer", metadata: { lead_id: form["metadata[lead_id]"] } });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/checkout/sessions") {
      send(200, {
        id: "cs_os_test_1",
        object: "checkout.session",
        url: "https://checkout.stripe.com/c/pay/cs_os_test_1",
      });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/invoices") {
      send(200, { id: "in_os_test_1", object: "invoice", status: "draft" });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/invoiceitems") {
      send(200, { id: "ii_os_test_1", object: "invoiceitem" });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/invoices/in_os_test_1/finalize") {
      send(200, {
        id: "in_os_test_1",
        object: "invoice",
        status: "open",
        hosted_invoice_url: "https://invoice.stripe.com/i/acct_test/in_os_test_1",
      });
      return;
    }
    send(404, { error: { message: `unhandled mock ${req.method} ${url.pathname}` } });
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(mockPort, "127.0.0.1", () => resolve(server));
  });
}

function sign(payload) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", webhookSecret).update(`${timestamp}.${payload}`).digest("hex");
  return `t=${timestamp},v1=${signature}`;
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

async function leads(cookie) {
  const response = await fetch(`${base}/api/bot/leads`, { headers: { "x-api-key": botKey } });
  const body = await response.json();
  assert(response.ok && Array.isArray(body.leads), "bot leads GET failed");
  if (cookie) {
    const dash = await fetch(`${base}/api/dashboard/crm`, { headers: { cookie } });
    const dashBody = await dash.json();
    assert(dash.ok && Array.isArray(dashBody.leads), "dashboard CRM GET failed");
  }
  return body.leads;
}

async function postWebhook(event) {
  const payload = JSON.stringify(event);
  const response = await fetch(`${base}/api/webhooks/stripe`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "stripe-signature": sign(payload),
    },
    body: payload,
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`webhook ${event.type} failed: ${response.status} ${JSON.stringify(body)}`);
  return body;
}

function emptySnapshot() {
  const month = new Date().toISOString().slice(0, 7);
  const rollup = {
    gross_revenue_usd: "0.00",
    recurring_revenue_usd: "0.00",
    recurring_pct: "0.00",
    cogs_usd: "0.00",
    operating_expenses_usd: "0.00",
    sde_usd: "0.00",
    sde_margin_pct: "0.00",
    audit_status: "pre_launch",
    concentration_flag: "none",
  };
  return {
    schema_version: "2.0",
    generated_at_utc: null,
    stripe_live: {
      account_id: "",
      synced_at_utc: null,
      charges_enabled: false,
      payouts_enabled: false,
      external_accounts_count: 0,
      payout_bank_last4: "",
      balance: { available_usd: "0.00", pending_usd: "0.00", total_stripe_usd: "0.00" },
      metrics: {
        settled_deposits_usd: "0.00",
        settled_setup_final_usd: "0.00",
        active_care_plan_mrr_usd: "0.00",
        active_care_plan_clients: 0,
        stripe_fees_mtd_usd: "0.00",
        open_disputes_count: 0,
        open_disputes_usd: "0.00",
        pending_ach_usd: "0.00",
        pending_ach_count: 0,
      },
      recent_transactions: [],
    },
    portfolio_totals: rollup,
    by_venture: {
      happel_digital: { ...rollup },
      parcelmark: { ...rollup },
      deadstock: { ...rollup },
      artex_deal_systems: { ...rollup },
      shared_ops: { ...rollup },
    },
    funds_graphs: {
      cash_flow_series: [
        {
          month,
          cash_in_usd: "0.00",
          cash_out_usd: "0.00",
          net_cash_usd: "0.00",
          ending_cash_usd: "0.00",
          mrr_usd: "0.00",
        },
      ],
      margin_series: [
        {
          month,
          gross_revenue_usd: "0.00",
          sde_usd: "0.00",
          sde_margin_pct: "0.00",
          recurring_pct: "0.00",
        },
      ],
      burn_and_runway: {
        monthly_fixed_burn_usd: "0.00",
        net_cash_balance_usd: "0.00",
        runway_months: "0.00",
        gcp_trial_expires_date: "2027-03-25",
      },
    },
    monthly_rollups: [],
    dry_run_tag: null,
  };
}

async function restoreFinance() {
  const response = await fetch(`${base}/api/bot/finance-sync`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": botKey },
    body: JSON.stringify(emptySnapshot()),
  });
  assert(response.ok, "finance restore failed");
}

const mock = await startMockStripe();
const results = [];

try {
  const cookie = await loginCookie();
  const allLeads = await leads(cookie);
  assert(allLeads.length === 32, `expected 32 leads, got ${allLeads.length}`);
  const lead = allLeads.find((item) => item.owner_email) || allLeads[0];
  assert(lead?.lead_id, "no CRM lead available");

  const denied = await fetch(`${base}/api/stripe/close-lead`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": botKey },
    body: JSON.stringify({
      lead_id: lead.lead_id,
      tier: "starter",
      mode: "checkout",
      idempotency_key: "bot-key-only",
    }),
  });
  assert(denied.status === 401 || denied.status === 403, `BOT_API_KEY without session should be rejected, got ${denied.status}`);
  results.push("bot key without dashboard session is rejected");
  console.log("PASS bot key without dashboard session is rejected");

  const checkoutKey = `${lead.lead_id}:starter:checkout:os-test`;
  const checkout = await fetch(`${base}/api/stripe/close-lead`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({
      lead_id: lead.lead_id,
      tier: "starter",
      mode: "checkout",
      customer_email: lead.owner_email || "owner@example.com",
      customer_name: lead.owner_name || lead.business_name,
      idempotency_key: checkoutKey,
    }),
  });
  const checkoutBody = await checkout.json();
  assert(checkout.ok, `checkout close-lead failed: ${checkout.status} ${JSON.stringify(checkoutBody)}`);
  assert(checkoutBody.payment_url === "https://checkout.stripe.com/c/pay/cs_os_test_1", "checkout URL missing");
  assert(checkoutBody.lead.deposit_status === "link_sent", "lead deposit_status should be link_sent");
  assert(checkoutBody.amount_cents === 75000, "starter deposit must be 75000 cents");

  const checkoutReq = recorded.find((item) => item.path === "/v1/checkout/sessions");
  assert(checkoutReq, "checkout session was not created");
  assert(checkoutReq.form.mode === "payment", "checkout mode");
  assert(checkoutReq.form["allowed_payment_method_types[0]"] === "card", "card method missing");
  assert(checkoutReq.form["allowed_payment_method_types[1]"] === "us_bank_account", "ACH method missing");
  assert(checkoutReq.form["payment_method_types[0]"] == null, "retired payment_method_types was sent");
  assert(checkoutReq.form["line_items[0][price]"] === "price_1UqczgCB0SVsvppdXs6t7mQ7", "starter price id");
  assert(checkoutReq.form["metadata[payment_stage]"] === "deposit_50pct", "checkout metadata payment_stage");
  assert(checkoutReq.form["metadata[revenue_type]"] === "deposit_unearned", "checkout metadata revenue_type");
  assert(checkoutReq.form["payment_intent_data[metadata][payment_stage]"] === "deposit_50pct", "PI metadata payment_stage");
  assert(checkoutReq.form["payment_intent_data[metadata][revenue_type]"] === "deposit_unearned", "PI metadata revenue_type");
  assert(
    checkoutReq.idempotencyKey === `artex-close:${lead.lead_id}:starter:checkout:${checkoutKey}:checkout`,
    `deterministic checkout idempotency key, got ${checkoutReq.idempotencyKey}`,
  );

  const invoiceKey = `${lead.lead_id}:growth:invoice:os-test`;
  const invoice = await fetch(`${base}/api/stripe/close-lead`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({
      lead_id: lead.lead_id,
      tier: "growth",
      mode: "invoice",
      customer_email: lead.owner_email || "owner@example.com",
      customer_name: lead.owner_name || lead.business_name,
      idempotency_key: invoiceKey,
    }),
  });
  const invoiceBody = await invoice.json();
  assert(invoice.ok, `invoice close-lead failed: ${invoice.status} ${JSON.stringify(invoiceBody)}`);
  assert(invoiceBody.hosted_invoice_url === "https://invoice.stripe.com/i/acct_test/in_os_test_1", "hosted invoice URL missing");
  assert(invoiceBody.amount_cents === 100000, "growth deposit must be 100000 cents");

  const invoiceReq = recorded.find((item) => item.path === "/v1/invoices");
  assert(invoiceReq, "invoice was not created");
  assert(invoiceReq.form.collection_method === "send_invoice", "invoice collection_method");
  assert(invoiceReq.form.days_until_due === "7", "invoice days_until_due");
  assert(invoiceReq.form["payment_settings[payment_method_types][0]"] === "card", "invoice card method");
  assert(invoiceReq.form["payment_settings[payment_method_types][1]"] === "us_bank_account", "invoice ACH method");
  assert(invoiceReq.form["metadata[payment_stage]"] === "deposit_50pct", "invoice metadata payment_stage");
  assert(invoiceReq.form["metadata[revenue_type]"] === "deposit_unearned", "invoice metadata revenue_type");
  assert(
    invoiceReq.idempotencyKey === `artex-close:${lead.lead_id}:growth:invoice:${invoiceKey}:invoice`,
    `deterministic invoice idempotency key, got ${invoiceReq.idempotencyKey}`,
  );

  const auditDenied = await fetch(`${base}/api/stripe/audit-log`, { headers: { "x-api-key": botKey } });
  assert(auditDenied.status === 401 || auditDenied.status === 403, "audit log must require dashboard session");
  const audit = await fetch(`${base}/api/stripe/audit-log`, { headers: { cookie } });
  const auditBody = await audit.json();
  assert(audit.ok && Array.isArray(auditBody.rows), "audit log GET failed");
  assert(
    auditBody.rows.some((row) => row.action === "close_lead_checkout" && row.lead_id === lead.lead_id),
    "checkout audit row missing",
  );
  assert(
    auditBody.rows.some((row) => row.action === "close_lead_invoice" && row.lead_id === lead.lead_id),
    "invoice audit row missing",
  );
  results.push("authenticated close-lead writes checkout, invoice, and audit log");
  console.log("PASS authenticated close-lead writes checkout, invoice, and audit log");

  const paymentIntentId = "pi_os_gate_1";
  const customerId = checkoutBody.stripe_customer_id;
  const gateMeta = {
    lead_id: lead.lead_id,
    venture: lead.venture,
    tier: "starter",
    payment_stage: "deposit_50pct",
    revenue_type: "deposit_unearned",
  };

  await postWebhook({
    id: "evt_os_processing_1",
    type: "payment_intent.processing",
    created: 1790000200,
    livemode: false,
    data: {
      object: {
        id: paymentIntentId,
        object: "payment_intent",
        amount: 75000,
        customer: customerId,
        payment_method_types: ["us_bank_account"],
        metadata: gateMeta,
      },
    },
  });
  let current = (await leads()).find((item) => item.lead_id === lead.lead_id);
  assert(current.deposit_status === "processing_ach", `expected processing_ach, got ${current.deposit_status}`);
  assert(current.stage2_unlocked === false, "Stage 2 must stay locked while ACH is processing");

  await postWebhook({
    id: "evt_os_succeeded_1",
    type: "payment_intent.succeeded",
    created: 1790000300,
    livemode: false,
    data: {
      object: {
        id: paymentIntentId,
        object: "payment_intent",
        amount: 75000,
        amount_received: 75000,
        customer: customerId,
        payment_method_types: ["us_bank_account"],
        metadata: gateMeta,
      },
    },
  });
  current = (await leads()).find((item) => item.lead_id === lead.lead_id);
  assert(current.deposit_status === "cleared", `expected cleared, got ${current.deposit_status}`);
  assert(current.stage2_unlocked === true, "Stage 2 must unlock after the 50% deposit clears");

  await postWebhook({
    id: "evt_os_failed_1",
    type: "payment_intent.payment_failed",
    created: 1790000400,
    livemode: false,
    data: {
      object: {
        id: paymentIntentId,
        object: "payment_intent",
        amount: 75000,
        customer: customerId,
        payment_method_types: ["us_bank_account"],
        metadata: gateMeta,
      },
    },
  });
  current = (await leads()).find((item) => item.lead_id === lead.lead_id);
  assert(current.deposit_status === "failed", `expected failed, got ${current.deposit_status}`);
  assert(current.stage2_unlocked === false, "Stage 2 must lock again after payment failure");
  results.push("webhook processing succeeded failed updates deposit gate");
  console.log("PASS webhook processing succeeded failed updates deposit gate");

  await restoreFinance();
  const finance = await fetch(`${base}/api/bot/finance-sync`, { headers: { "x-api-key": botKey } });
  const financeBody = await finance.json();
  assert(financeBody.stripe_live.balance.available_usd === "0.00", "finance must return to 0.00");
  assert((await leads()).length === 32, "CRM lead count changed");

  console.log(`All ${results.length} Stripe OS scenarios passed`);
} finally {
  mock.close();
}
