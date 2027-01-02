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

    if (req.method === "GET" && url.pathname === "/v1/customers/search") {
      send(200, { object: "search_result", data: [] });
      return;
    }
    if (req.method === "GET" && url.pathname === "/v1/customers") {
      send(200, { object: "list", data: [] });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/customers") {
      send(200, { id: "cus_wave2_1", object: "customer" });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/checkout/sessions") {
      send(200, { id: "cs_wave2_1", object: "checkout.session", url: "https://checkout.stripe.com/c/pay/cs_wave2_1" });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/invoices") {
      send(200, { id: "in_wave2_final_1", object: "invoice", status: "draft" });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/invoiceitems") {
      send(200, { id: "ii_wave2_1", object: "invoiceitem" });
      return;
    }
    if (req.method === "POST" && url.pathname.startsWith("/v1/invoices/") && url.pathname.endsWith("/finalize")) {
      send(200, {
        id: "in_wave2_final_1",
        object: "invoice",
        status: "open",
        hosted_invoice_url: "https://invoice.stripe.com/i/acct_test/in_wave2_final_1",
      });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/subscriptions") {
      send(200, { id: "sub_wave2_1", object: "subscription", status: "active" });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/billing_portal/sessions") {
      send(200, {
        id: "bps_wave2_1",
        object: "billing_portal.session",
        url: "https://billing.stripe.com/p/session/wave2_test",
      });
      return;
    }
    if (req.method === "GET" && url.pathname === "/v1/payment_intents") {
      send(200, {
        object: "list",
        data: [
          {
            id: "pi_wave2_failed_1",
            object: "payment_intent",
            amount: 75000,
            status: "requires_payment_method",
            customer: "cus_wave2_1",
            metadata: { lead_id: "wave2-lead" },
            last_payment_error: { message: "card declined" },
          },
        ],
      });
      return;
    }
    if (req.method === "GET" && url.pathname === "/v1/subscriptions") {
      send(200, {
        object: "list",
        data: [
          {
            id: "sub_wave2_1",
            object: "subscription",
            status: "active",
            customer: "cus_wave2_1",
            metadata: { lead_id: "wave2-lead" },
            items: { data: [{ price: { unit_amount: 9000 } }] },
          },
        ],
      });
      return;
    }
    if (req.method === "GET" && url.pathname === "/v1/disputes") {
      send(200, {
        object: "list",
        data: [
          {
            id: "du_wave2_1",
            object: "dispute",
            amount: 75000,
            status: "needs_response",
            evidence_details: { due_by: 1800000000 },
            payment_intent: "pi_wave2_failed_1",
          },
        ],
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

async function leads() {
  const response = await fetch(`${base}/api/bot/leads`, { headers: { "x-api-key": botKey } });
  const body = await response.json();
  assert(response.ok && Array.isArray(body.leads), "bot leads GET failed");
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
  for (const path of ["/api/stripe/launch-signoff", "/api/stripe/customer-portal"]) {
    const denied = await fetch(`${base}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": botKey },
      body: JSON.stringify({ lead_id: "gr-jennys-nails-spa", tier: "growth", activate_care_plan: false, idempotency_key: "bot" }),
    });
    assert(denied.status === 401 || denied.status === 403, `${path} should reject BOT_API_KEY only, got ${denied.status}`);
  }
  const healthDenied = await fetch(`${base}/api/stripe/health`, { headers: { "x-api-key": botKey } });
  assert(
    healthDenied.status === 401 || healthDenied.status === 403,
    `health should reject BOT_API_KEY only, got ${healthDenied.status}`,
  );
  results.push("bot key without dashboard session is rejected");
  console.log("PASS bot key without dashboard session is rejected");

  const cookie = await loginCookie();
  const allLeads = await leads();
  assert(allLeads.length === 32, `expected 32 leads, got ${allLeads.length}`);
  const lockedLead = allLeads.find((item) => item.stage2_unlocked !== true && item.owner_email) || allLeads[0];
  assert(lockedLead?.lead_id, "no locked CRM lead available");

  const locked = await fetch(`${base}/api/stripe/launch-signoff`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({
      lead_id: lockedLead.lead_id,
      tier: "growth",
      activate_care_plan: true,
      idempotency_key: `${lockedLead.lead_id}:growth:care:locked`,
    }),
  });
  const lockedBody = await locked.json();
  assert(locked.status === 409, `locked launch-signoff should return 409, got ${locked.status} ${JSON.stringify(lockedBody)}`);

  const checkout = await fetch(`${base}/api/stripe/close-lead`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({
      lead_id: lockedLead.lead_id,
      tier: "growth",
      mode: "checkout",
      customer_email: lockedLead.owner_email || "owner@example.com",
      customer_name: lockedLead.owner_name || lockedLead.business_name,
      idempotency_key: `${lockedLead.lead_id}:growth:checkout:wave2`,
    }),
  });
  const checkoutBody = await checkout.json();
  assert(checkout.ok, `close-lead failed: ${checkout.status} ${JSON.stringify(checkoutBody)}`);

  await postWebhook({
    id: `evt_wave2_clear_${lockedLead.lead_id}`,
    type: "payment_intent.succeeded",
    created: 1790000500,
    livemode: false,
    data: {
      object: {
        id: "pi_wave2_deposit_1",
        object: "payment_intent",
        amount: 100000,
        amount_received: 100000,
        customer: checkoutBody.stripe_customer_id,
        metadata: {
          lead_id: lockedLead.lead_id,
          venture: lockedLead.venture,
          tier: "growth",
          payment_stage: "deposit_50pct",
          revenue_type: "deposit_unearned",
        },
      },
    },
  });
  const unlocked = (await leads()).find((item) => item.lead_id === lockedLead.lead_id);
  assert(unlocked.stage2_unlocked === true, "deposit success should unlock Stage 2");

  const launchKey = `${lockedLead.lead_id}:growth:care:wave2`;
  const launch = await fetch(`${base}/api/stripe/launch-signoff`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({
      lead_id: lockedLead.lead_id,
      tier: "growth",
      activate_care_plan: true,
      idempotency_key: launchKey,
    }),
  });
  const launchBody = await launch.json();
  assert(launch.ok, `launch-signoff failed: ${launch.status} ${JSON.stringify(launchBody)}`);
  assert(launchBody.hosted_invoice_url === "https://invoice.stripe.com/i/acct_test/in_wave2_final_1", "hosted invoice URL missing");
  assert(launchBody.amount_cents === 100000, "growth final invoice must be 100000 cents");
  assert(launchBody.subscription_id === "sub_wave2_1", "care plan subscription id missing");
  assert(launchBody.subscription_status === "active", "care plan subscription status missing");

  const invoiceReq = recorded.find((item) => item.path === "/v1/invoices" && item.form["metadata[payment_stage]"] === "setup_final_50pct");
  assert(invoiceReq, "final invoice was not created");
  assert(invoiceReq.form.collection_method === "send_invoice", "final invoice collection_method");
  assert(invoiceReq.form["payment_settings[payment_method_types][0]"] === "card", "final invoice card method");
  assert(invoiceReq.form["payment_settings[payment_method_types][1]"] === "us_bank_account", "final invoice ACH method");
  assert(invoiceReq.form["metadata[revenue_type]"] === "setup_one_time", "final invoice revenue_type");
  assert(
    invoiceReq.idempotencyKey === `artex-launch:${lockedLead.lead_id}:growth:care:${launchKey}:invoice`,
    `deterministic launch invoice idempotency key, got ${invoiceReq.idempotencyKey}`,
  );

  const itemReq = recorded.find((item) => item.path === "/v1/invoiceitems" && item.form.amount === "100000");
  assert(itemReq, "final invoice item amount missing");

  const subReq = recorded.find((item) => item.path === "/v1/subscriptions");
  assert(subReq, "care plan subscription was not created");
  assert(subReq.form["items[0][price]"] === "price_1UqczlCB0SVsvppdFdkBiWiP", "care plan price id");
  assert(subReq.form["metadata[payment_stage]"] === "care_plan_monthly", "subscription payment_stage");
  assert(subReq.form["metadata[revenue_type]"] === "retainer_recurring", "subscription revenue_type");
  assert(
    subReq.idempotencyKey === `artex-launch:${lockedLead.lead_id}:growth:care:${launchKey}:subscription`,
    `deterministic subscription idempotency key, got ${subReq.idempotencyKey}`,
  );

  const audit = await fetch(`${base}/api/stripe/audit-log`, { headers: { cookie } });
  const auditBody = await audit.json();
  assert(audit.ok && Array.isArray(auditBody.rows), "audit log GET failed");
  assert(
    auditBody.rows.some((row) => row.action === "launch_signoff_invoice" && row.lead_id === lockedLead.lead_id),
    "launch invoice audit row missing",
  );
  assert(
    auditBody.rows.some((row) => row.action === "launch_signoff_subscription" && row.lead_id === lockedLead.lead_id),
    "launch subscription audit row missing",
  );
  results.push("launch-signoff rejects locked leads and writes invoice subscription audit");
  console.log("PASS launch-signoff rejects locked leads and writes invoice subscription audit");

  const portal = await fetch(`${base}/api/stripe/customer-portal`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({ lead_id: lockedLead.lead_id, return_url: `${base}/crm` }),
  });
  const portalBody = await portal.json();
  assert(portal.ok, `customer portal failed: ${portal.status} ${JSON.stringify(portalBody)}`);
  assert(portalBody.url === "https://billing.stripe.com/p/session/wave2_test", "portal url missing");

  const health = await fetch(`${base}/api/stripe/health`, { headers: { cookie } });
  const healthBody = await health.json();
  assert(health.ok, `health failed: ${health.status} ${JSON.stringify(healthBody)}`);
  assert(Array.isArray(healthBody.failed_payment_intents), "health failed payments missing");
  assert(healthBody.failed_payment_intents.length === 1, "health should include the mocked failed payment");
  assert(healthBody.subscriptions.active.length === 1, "health should include the mocked active subscription");
  assert(healthBody.active_mrr_cents === 9000, `expected active MRR 9000, got ${healthBody.active_mrr_cents}`);
  assert(healthBody.disputes.length === 1, "health should include the mocked dispute");
  results.push("customer portal and health work with a dashboard session");
  console.log("PASS customer portal and health work with a dashboard session");

  await restoreFinance();
  const finance = await fetch(`${base}/api/bot/finance-sync`, { headers: { "x-api-key": botKey } });
  const financeBody = await finance.json();
  assert(financeBody.stripe_live.balance.available_usd === "0.00", "finance must return to 0.00");
  assert((await leads()).length === 32, "CRM lead count changed");

  console.log(`All ${results.length} Stripe OS Wave 2 scenarios passed`);
} finally {
  mock.close();
}
