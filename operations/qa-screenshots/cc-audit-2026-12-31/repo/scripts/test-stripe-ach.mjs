import { createHmac } from "node:crypto";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:43137";
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
const botKey = process.env.BOT_API_KEY || "";

if (!webhookSecret || !botKey) {
  console.error("STRIPE_WEBHOOK_SECRET and BOT_API_KEY are required");
  process.exit(1);
}

function sign(payload) {
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", webhookSecret).update(`${timestamp}.${payload}`).digest("hex");
  return `t=${timestamp},v1=${signature}`;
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

async function finance() {
  const response = await fetch(`${base}/api/bot/finance-sync`, {
    headers: { "x-api-key": botKey },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`finance GET failed: ${response.status}`);
  return body;
}

async function sync(snapshot, mergeMode) {
  const response = await fetch(`${base}/api/bot/finance-sync`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": botKey },
    body: JSON.stringify(mergeMode ? { ...snapshot, merge_mode: mergeMode } : snapshot),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`finance POST failed: ${response.status} ${JSON.stringify(body)}`);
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

function checkoutEvent(id, type, paymentIntentId, paymentStatus) {
  return {
    id,
    type,
    created: 1790000000,
    livemode: false,
    data: {
      object: {
        id: `cs_${id}`,
        object: "checkout.session",
        amount_total: 75000,
        payment_status: paymentStatus,
        payment_intent: paymentIntentId,
        payment_link: "plink_1Uqd06CB0SVsvppdto99dVwb",
        payment_method_types: ["us_bank_account"],
        metadata: {},
      },
    },
  };
}

function intentEvent(id, type, paymentIntentId, extra = {}) {
  return {
    id,
    type,
    created: 1790000100,
    livemode: false,
    data: {
      object: {
        id: paymentIntentId,
        object: "payment_intent",
        amount: 75000,
        amount_received: type === "payment_intent.succeeded" ? 75000 : 0,
        payment_method_types: ["us_bank_account"],
        metadata: {},
        ...extra,
      },
    },
  };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function txFor(snapshot, paymentIntentId) {
  return snapshot.stripe_live.recent_transactions.find((row) => row.payment_intent_id === paymentIntentId);
}

const results = [];

async function scenario(name, fn) {
  await sync(emptySnapshot());
  await fn();
  results.push(name);
  console.log(`PASS ${name}`);
}

await scenario("unpaid checkout and processing stay in Pending ACH only", async () => {
  const paymentIntentId = "pi_ach_pending_1";
  await postWebhook(checkoutEvent("evt_ach_unpaid_1", "checkout.session.completed", paymentIntentId, "unpaid"));
  await postWebhook(intentEvent("evt_ach_processing_1", "payment_intent.processing", paymentIntentId));
  const snapshot = await finance();
  const row = txFor(snapshot, paymentIntentId);
  assert(row, "processing row missing");
  assert(row.status === "processing", `expected processing, got ${row.status}`);
  assert(row.revenue_type === "deposit_unearned", `expected deposit_unearned, got ${row.revenue_type}`);
  assert(row.payment_stage === "deposit_50pct", `expected deposit_50pct, got ${row.payment_stage}`);
  assert(row.tier === "starter", `expected starter, got ${row.tier}`);
  assert(row.fee_usd === "0.00", `processing fee should be 0.00, got ${row.fee_usd}`);
  assert(row.net_usd === "750.00", `processing net should equal gross, got ${row.net_usd}`);
  assert(snapshot.stripe_live.metrics.pending_ach_usd === "750.00", "pending ACH dollars");
  assert(snapshot.stripe_live.metrics.pending_ach_count === 1, "pending ACH count");
  assert(snapshot.stripe_live.metrics.settled_deposits_usd === "0.00", "settled deposits must stay 0");
  assert(snapshot.stripe_live.metrics.stripe_fees_mtd_usd === "0.00", "fees must stay 0 while processing");
  assert(snapshot.stripe_live.balance.available_usd === "0.00", "available cash must stay 0");
  assert(snapshot.portfolio_totals.sde_usd === "0.00", "SDE must stay 0 while processing");
  assert(snapshot.stripe_live.recent_transactions.filter((item) => item.payment_intent_id === paymentIntentId).length === 1, "duplicate processing rows");
});

await scenario("async success upgrades the same payment intent with exact fee", async () => {
  const paymentIntentId = "pi_ach_success_1";
  await postWebhook(checkoutEvent("evt_ach_unpaid_2", "checkout.session.completed", paymentIntentId, "unpaid"));
  await postWebhook(intentEvent("evt_ach_processing_2", "payment_intent.processing", paymentIntentId));
  await postWebhook(
    checkoutEvent("evt_ach_async_ok_2", "checkout.session.async_payment_succeeded", paymentIntentId, "paid"),
  );
  await postWebhook(
    intentEvent("evt_ach_pi_ok_2", "payment_intent.succeeded", paymentIntentId, {
      latest_charge: {
        id: "ch_ach_success_1",
        balance_transaction: { id: "txn_ach_success_1", fee: 640, net: 74360 },
      },
    }),
  );
  const snapshot = await finance();
  const rows = snapshot.stripe_live.recent_transactions.filter((item) => item.payment_intent_id === paymentIntentId);
  const row = rows[0];
  assert(rows.length === 1, `expected one upgraded row, got ${rows.length}`);
  assert(row.status === "succeeded", `expected succeeded, got ${row.status}`);
  assert(row.revenue_type === "deposit_unearned", `price fallback failed: ${row.revenue_type}`);
  assert(row.tier === "starter", `tier fallback failed: ${row.tier}`);
  assert(row.balance_transaction_id === "txn_ach_success_1", `missing balance transaction, got ${row.balance_transaction_id}`);
  assert(row.fee_usd === "6.40", `expected exact fee 6.40, got ${row.fee_usd}`);
  assert(row.net_usd === "743.60", `expected exact net 743.60, got ${row.net_usd}`);
  assert(snapshot.stripe_live.metrics.pending_ach_usd === "0.00", "pending ACH should clear");
  assert(snapshot.stripe_live.metrics.pending_ach_count === 0, "pending ACH count should clear");
  assert(snapshot.stripe_live.metrics.settled_deposits_usd === "750.00", "settled deposit");
  assert(snapshot.stripe_live.metrics.stripe_fees_mtd_usd === "6.40", "exact fee booked once");
  assert(snapshot.stripe_live.balance.available_usd === "750.00", "available cash");
  assert(snapshot.portfolio_totals.sde_usd === "0.00", "unearned deposit must stay out of SDE");
  assert(snapshot.portfolio_totals.gross_revenue_usd === "0.00", "unearned deposit must stay out of earned revenue");
});

await scenario("async failure clears Pending ACH", async () => {
  const paymentIntentId = "pi_ach_fail_1";
  await postWebhook(checkoutEvent("evt_ach_unpaid_3", "checkout.session.completed", paymentIntentId, "unpaid"));
  await postWebhook(intentEvent("evt_ach_processing_3", "payment_intent.processing", paymentIntentId));
  await postWebhook(checkoutEvent("evt_ach_async_fail_3", "checkout.session.async_payment_failed", paymentIntentId, "unpaid"));
  await postWebhook(intentEvent("evt_ach_pi_fail_3", "payment_intent.payment_failed", paymentIntentId));
  const snapshot = await finance();
  const row = txFor(snapshot, paymentIntentId);
  assert(row?.status === "failed", `expected failed, got ${row?.status}`);
  assert(snapshot.stripe_live.metrics.pending_ach_usd === "0.00", "failed ACH must leave Pending ACH");
  assert(snapshot.stripe_live.metrics.pending_ach_count === 0, "failed ACH count");
  assert(snapshot.stripe_live.metrics.settled_deposits_usd === "0.00", "failed ACH must not settle");
  assert(snapshot.stripe_live.balance.available_usd === "0.00", "failed ACH must not add cash");
  assert(snapshot.portfolio_totals.sde_usd === "0.00", "failed ACH must not add SDE");
});

await scenario("reconcile_preserve_newer keeps processing rows and accepts terminal upgrades", async () => {
  const paymentIntentId = "pi_ach_reconcile_1";
  await postWebhook(checkoutEvent("evt_ach_unpaid_4", "checkout.session.completed", paymentIntentId, "unpaid"));
  const before = await finance();
  assert(txFor(before, paymentIntentId)?.status === "processing", "setup processing row");

  const stale = emptySnapshot();
  await sync(stale, "reconcile_preserve_newer");
  const preserved = await finance();
  assert(txFor(preserved, paymentIntentId)?.status === "processing", "reconcile dropped processing row");
  assert(preserved.stripe_live.metrics.pending_ach_usd === "750.00", "reconcile lost pending ACH dollars");
  assert(preserved.stripe_live.metrics.settled_deposits_usd === "0.00", "reconcile must not settle pending ACH");

  const upgraded = emptySnapshot();
  upgraded.stripe_live.recent_transactions = [
    {
      ...txFor(preserved, paymentIntentId),
      status: "succeeded",
      fee_usd: "6.40",
      net_usd: "743.60",
      balance_transaction_id: "txn_reconcile_1",
    },
  ];
  upgraded.stripe_live.metrics.settled_deposits_usd = "750.00";
  upgraded.stripe_live.balance.available_usd = "750.00";
  upgraded.stripe_live.balance.total_stripe_usd = "750.00";
  await sync(upgraded, "reconcile_preserve_newer");
  const after = await finance();
  assert(txFor(after, paymentIntentId)?.status === "succeeded", "terminal status did not upgrade processing row");
  assert(after.stripe_live.metrics.pending_ach_count === 0, "upgraded row still counted as pending");
});

await sync(emptySnapshot());
const restored = await finance();
assert(restored.stripe_live.balance.available_usd === "0.00", "local finance was not restored to 0.00");
assert(restored.stripe_live.recent_transactions.length === 0, "local transactions were not cleared");

const leads = await fetch(`${base}/api/v1/leads`, { headers: { "x-api-key": botKey } });
const leadBody = await leads.json();
assert(leads.ok && Array.isArray(leadBody.leads) && leadBody.leads.length === 32, "CRM lead count changed");

console.log(`All ${results.length} ACH scenarios passed`);
