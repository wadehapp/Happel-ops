import { requireBotApiKey } from "@/lib/api-auth";
import { runCheckoutSelfTestOnce } from "@/lib/checkout-self-test";
import {
  clearDryRunSnapshots,
  loadLatestFinanceSnapshot,
  saveFinanceSnapshot,
  saveReconciledFinanceSnapshot,
} from "@/lib/finance-store";
import { FinanceValidationError, parseFinanceSnapshot } from "@/lib/finance-validate";

export const dynamic = "force-dynamic";

const NO_STORE = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-frame-options": "DENY",
};

export async function GET(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  const snapshot = await loadLatestFinanceSnapshot();
  let checkoutSelfTest;
  try {
    checkoutSelfTest = await runCheckoutSelfTestOnce();
  } catch (error) {
    checkoutSelfTest = {
      session_id: null,
      status: null,
      error: error instanceof Error ? error.message : "Stripe checkout self-test failed",
    };
  }
  return Response.json({ ...snapshot, checkout_self_test: checkoutSelfTest }, { headers: NO_STORE });
}

export async function POST(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  try {
    const body = (await request.json()) as unknown;
    const snapshot = parseFinanceSnapshot(body);
    const mergeMode =
      body && typeof body === "object" && !Array.isArray(body)
        ? String((body as { merge_mode?: unknown }).merge_mode ?? "")
        : "";
    const saved =
      mergeMode === "reconcile_preserve_newer"
        ? await saveReconciledFinanceSnapshot(snapshot)
        : await saveFinanceSnapshot(snapshot);
    return Response.json(saved, { headers: NO_STORE });
  } catch (error) {
    const status = error instanceof FinanceValidationError ? 400 : 400;
    return Response.json(
      { error: error instanceof Error ? error.message : "invalid finance snapshot" },
      { status, headers: NO_STORE },
    );
  }
}

export async function DELETE(request: Request) {
  const denied = requireBotApiKey(request);
  if (denied) return denied;
  const url = new URL(request.url);
  if (url.searchParams.get("dry_run_only") !== "true") {
    return Response.json({ error: "dry_run_only=true is required" }, { status: 400, headers: NO_STORE });
  }
  const snapshot = await clearDryRunSnapshots();
  return Response.json(snapshot, { headers: NO_STORE });
}
