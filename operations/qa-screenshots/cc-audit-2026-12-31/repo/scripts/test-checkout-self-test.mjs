import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const base = process.env.TEST_BASE_URL || "http://127.0.0.1:43137";
const botKey = process.env.BOT_API_KEY || "";
const mockPort = Number(process.env.STRIPE_MOCK_PORT || 43138);

if (!botKey) {
  console.error("BOT_API_KEY is required");
  process.exit(1);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function parseForm(raw) {
  const params = new URLSearchParams(raw);
  const form = {};
  for (const [key, value] of params.entries()) form[key] = value;
  return form;
}

const recorded = [];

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
      idempotencyKey: req.headers["idempotency-key"] || "",
      form,
    });
    const send = (status, body) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.method === "POST" && url.pathname === "/v1/checkout/sessions") {
      send(200, { id: "cs_self_test_1", object: "checkout.session", status: "open", url: "https://checkout.stripe.com/c/pay/cs_self_test_1" });
      return;
    }
    if (req.method === "POST" && url.pathname === "/v1/checkout/sessions/cs_self_test_1/expire") {
      send(200, { id: "cs_self_test_1", object: "checkout.session", status: "expired" });
      return;
    }
    send(404, { error: { message: `unhandled mock ${req.method} ${url.pathname}` } });
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(mockPort, "127.0.0.1", () => resolve(server));
  });
}

const closeSource = await readFile(new URL("../lib/stripe-close.ts", import.meta.url), "utf8");
const selfSource = await readFile(new URL("../lib/checkout-self-test.ts", import.meta.url), "utf8");
assert(closeSource.includes('"allowed_payment_method_types[0]": "card"'), "close checkout missing card");
assert(closeSource.includes('"allowed_payment_method_types[1]": "us_bank_account"'), "close checkout missing ACH");
assert(!closeSource.includes('"payment_method_types['), "close checkout still sends retired payment_method_types");
assert(selfSource.includes("artex-checkout-self-test-2027-01"), "self-test idempotency key was not re-armed");
assert(selfSource.includes("2027-01-03T05:59:59.999Z"), "self-test expiry is not Jan 2, 2027 11:59 PM CT");
assert(selfSource.includes('"metadata[self_test]": "true"'), "self-test metadata missing");
assert(!selfSource.includes('"payment_method_types['), "self-test still sends retired payment_method_types");

const mock = await startMockStripe();
try {
  const first = await fetch(`${base}/api/bot/finance-sync`, { headers: { "x-api-key": botKey } });
  const firstBody = await first.json();
  assert(first.ok, `finance-sync failed: ${first.status} ${JSON.stringify(firstBody)}`);
  const result = firstBody.checkout_self_test;
  assert(result, "checkout_self_test missing");
  assert(result.session_id === "cs_self_test_1", `unexpected self-test session ${JSON.stringify(result)}`);
  assert(result.status === "expired", `self-test session was not expired: ${JSON.stringify(result)}`);
  assert(result.error == null, `self-test error: ${result.error}`);

  const created = recorded.filter((item) => item.path === "/v1/checkout/sessions");
  assert(created.length === 1, `expected one self-test session, got ${created.length}`);
  assert(created[0].form.mode === "payment", "self-test mode");
  assert(created[0].form["allowed_payment_method_types[0]"] === "card", "self-test card method");
  assert(created[0].form["allowed_payment_method_types[1]"] === "us_bank_account", "self-test ACH method");
  assert(created[0].form["payment_method_types[0]"] == null, "self-test sent retired payment_method_types");
  assert(created[0].form["line_items[0][price]"] === "price_1UqczgCB0SVsvppdXs6t7mQ7", "self-test starter price");
  assert(created[0].form["metadata[self_test]"] === "true", "self-test metadata");
  assert(created[0].form.customer == null, "self-test attached a customer");
  assert(created[0].form["metadata[lead_id]"] == null, "self-test attached a lead");
  assert(created[0].idempotencyKey === "artex-checkout-self-test-2027-01", "self-test idempotency key");
  assert(recorded.some((item) => item.path === "/v1/checkout/sessions/cs_self_test_1/expire"), "self-test session was not expired");

  const second = await fetch(`${base}/api/bot/finance-sync`, { headers: { "x-api-key": botKey } });
  const secondBody = await second.json();
  assert(secondBody.checkout_self_test?.session_id === "cs_self_test_1", "second finance-sync did not return the stored self-test");
  assert(recorded.filter((item) => item.path === "/v1/checkout/sessions").length === 1, "self-test created a second session");
  console.log("PASS checkout methods and one-time self-test");
} finally {
  mock.close();
}
