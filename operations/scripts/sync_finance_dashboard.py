#!/usr/bin/env python3
"""Deterministic Stripe -> stripe_snapshot.json -> dashboard_summary.json sync script.

Supports:
  --dry-run                Preview the normalized snapshot AND the full v2.1 Command
                           Center payload without touching live files and without POST.
  --emit-cc-payload        With --dry-run, print only the v2.1 Command Center payload.
  --payload <json_path>    Ingest a local Stripe-shaped JSON payload (e.g. TEST-CLIENT-01 dry run).
  --dry-run-onboarding     Run full TEST-CLIENT-01 onboarding dry-run + duplicate PI dedup + rollback verification.
  --live                   Pull directly from Stripe API using $STRIPE_RESTRICTED_KEY (or $STRIPE_API_KEY).
"""
from __future__ import annotations

import argparse
import fcntl
import hashlib
import json
import os
import random
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

OPS_DIR = Path("/workspace/operations")
FIN_DIR = OPS_DIR / "finance"
LOCK_PATH = OPS_DIR / ".locks" / "sync_finance_dashboard.lock"
HEARTBEAT_PATH = OPS_DIR / ".heartbeats" / "sync_finance_dashboard.json"
SNAPSHOT_PATH = FIN_DIR / "stripe_snapshot.json"
SUMMARY_PATH = FIN_DIR / "dashboard_summary.json"
EXPORT_SCRIPT = FIN_DIR / "export_dashboard_json.py"

ACCOUNT_ID = "acct_1UqcYrCB0SVsvppd"

COMMAND_CENTER_URL = "https://artex-command-center.apps.grok.bot/api/bot/finance-sync"
LOCK_WAIT_S = float(os.environ.get("SYNC_FINANCE_LOCK_WAIT_S", "60"))


def get_command_center_key() -> str:
    for var in ("COMMAND_CENTER_API_KEY", "ARTEX_COMMAND_CENTER_API_KEY", "BOT_API_KEY"):
        val = os.environ.get(var)
        if val:
            return val
    return ""


def fetch_command_center_state(url: str = COMMAND_CENTER_URL) -> dict | None:
    api_key = get_command_center_key()
    if not api_key:
        return None
    req = urllib.request.Request(
        url,
        method="GET",
        headers={
            "X-API-Key": api_key,
            "User-Agent": "ARTEX-Systems-Manager/1.0",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return json.loads(resp.read().decode("utf-8") or "{}")
    except Exception:
        return None


def merge_newer_webhook_txs(local_txs: list[dict], remote_state: dict | None) -> tuple[list[dict], int]:
    """Preserve live webhook-ingested transactions from Command Center that aren't yet in local_txs."""
    if not remote_state or remote_state.get("dry_run_tag"):
        return local_txs, 0
    remote_txs = (
        remote_state.get("stripe_live", {}).get("recent_transactions")
        or remote_state.get("recent_transactions")
        or []
    )
    if not isinstance(remote_txs, list) or not remote_txs:
        return local_txs, 0
    seen_ids = set()
    for tx in local_txs:
        key = tx.get("balance_transaction_id") or tx.get("payment_intent_id") or tx.get("invoice_id")
        if key:
            seen_ids.add(key)
    merged = list(local_txs)
    added = 0
    for rtx in remote_txs:
        if rtx.get("is_test"):
            continue
        key = rtx.get("balance_transaction_id") or rtx.get("payment_intent_id") or rtx.get("invoice_id")
        if key and key not in seen_ids:
            seen_ids.add(key)
            merged.append(rtx)
            added += 1
    return merged, added


def push_to_command_center(summary_payload: dict, dry_run_tag: str | None = None, url: str = COMMAND_CENTER_URL) -> dict:
    api_key = get_command_center_key()
    if not api_key:
        raise RuntimeError("Missing Command Center API key env var (COMMAND_CENTER_API_KEY / ARTEX_COMMAND_CENTER_API_KEY / BOT_API_KEY)")
    body = dict(summary_payload)
    if dry_run_tag:
        body["dry_run_tag"] = dry_run_tag
    else:
        body["merge_mode"] = "reconcile_preserve_newer"
    data = json.dumps(body).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "X-API-Key": api_key,
            "User-Agent": "ARTEX-Systems-Manager/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8") or "{}")


def reset_command_center_dry_run(url: str = COMMAND_CENTER_URL) -> dict:
    api_key = get_command_center_key()
    if not api_key:
        raise RuntimeError("Missing Command Center API key env var")
    req = urllib.request.Request(
        f"{url}?dry_run_only=true",
        method="DELETE",
        headers={
            "X-API-Key": api_key,
            "User-Agent": "ARTEX-Systems-Manager/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8") or "{}")

Q2 = Decimal("0.01")
ZERO = Decimal("0.00")


def q2(val: Decimal) -> str:
    return str(val.quantize(Q2, rounding=ROUND_HALF_UP))


def cents_to_dec(cents: int | str) -> Decimal:
    return (Decimal(int(cents)) / Decimal("100")).quantize(Q2, rounding=ROUND_HALF_UP)


def sha256_file(path: Path) -> str:
    if not path.exists():
        return "MISSING"
    return hashlib.sha256(path.read_bytes()).hexdigest()


def atomic_write_json(path: Path, payload: dict) -> None:
    """Temp file in same dir + flush + fsync + os.replace (atomic)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(json.dumps(payload, indent=2) + "\n")
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp_name, path)
    except BaseException:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise


def emit_heartbeat(mode: str, deduped_count: int, tx_count: int) -> None:
    now = datetime.now(timezone.utc)
    atomic_write_json(
        HEARTBEAT_PATH,
        {
            "job": "sync_finance_dashboard",
            "epoch_utc": int(now.timestamp()),
            "timestamp_utc": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "mode": mode,
            "transactions_synced": tx_count,
            "duplicates_skipped": deduped_count,
            "status": "ok",
        },
    )


def stripe_get(endpoint: str, api_key: str, max_attempts: int = 3) -> dict:
    url = f"https://api.stripe.com{endpoint}"
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Stripe-Version": "2024-06-20",
            "User-Agent": "ARTEX-Systems-Manager/1.0",
        },
    )
    for attempt in range(1, max_attempts + 1):
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            if exc.code in (429, 500, 502, 503, 504) and attempt < max_attempts:
                time.sleep((2 ** attempt) * 0.5 + random.uniform(0.05, 0.25))
                continue
            raise
    raise RuntimeError(f"Stripe request failed after {max_attempts} attempts: {endpoint}")


VENTURES = ["happel_digital", "parcelmark", "deadstock", "artex_deal_systems", "shared_ops"]
DEPOSIT_REVENUE_TYPES = {"setup_deposit", "deposit_unearned", "deposit", "deposit_50pct"}
RECURRING_REVENUE_TYPES = {"retainer_recurring", "care_plan", "care_plan_recurring"}
FINAL_REVENUE_TYPES = {"setup_final", "final_50pct"}
CARE_PLAN_PRICE_ID = "price_1UqczlCB0SVsvppdFdkBiWiP"


def classify_transaction(tx: dict) -> tuple[str, str]:
    """Return canonical (revenue_type, payment_stage) per contract v2.1 section 5.

    50% setup deposits are unearned customer advances: revenue_type=deposit_unearned,
    payment_stage=deposit_50pct. Legacy emitters used setup_deposit.
    """
    rev = str(tx.get("revenue_type") or "").strip().lower()
    stage = str(tx.get("payment_stage") or "").strip().lower()
    tier = str(tx.get("tier") or "").strip().lower()
    if stage == "care_monthly" or rev in RECURRING_REVENUE_TYPES or tier == "care_plan":
        return "retainer_recurring", "care_monthly"
    if stage == "deposit_50pct" or rev in DEPOSIT_REVENUE_TYPES:
        return "deposit_unearned", "deposit_50pct"
    if stage == "final_50pct" or rev in FINAL_REVENUE_TYPES:
        return "setup_one_time", "final_50pct"
    if rev == "setup_one_time":
        return "setup_one_time", stage or "final_50pct"
    if not rev:
        # Unlabeled PaymentIntent defaults to a 50% setup deposit (legacy live default).
        return "deposit_unearned", "deposit_50pct"
    return rev, stage


def derive_balance_transaction_id(tx: dict, pi: str, inv: str) -> str:
    """Use the Stripe balance_transaction id when present; otherwise populate a
    deterministic surrogate so the v2.1 movement key is never blank."""
    bt = str(tx.get("balance_transaction_id") or "").strip()
    if bt:
        return bt
    basis = pi or inv
    if not basis:
        raise ValueError("transaction missing payment_intent_id, invoice_id and balance_transaction_id")
    is_fixture = bool(tx.get("is_test")) or bool(tx.get("dry_run")) or basis.startswith(("pi_test", "pi_stress", "pi_dry"))
    prefix = "txn_dryrun_" if is_fixture else "txn_derived_"
    return prefix + hashlib.sha256(basis.encode("utf-8")).hexdigest()[:24]


def compute_active_care_plan_mrr(raw: dict, clean_txs: list[dict]) -> tuple[Decimal, int, str]:
    """Active Care Plan MRR counts ONLY settled recurring subscriptions.

    A 50% setup deposit never creates MRR. Evidence accepted:
      1. live Stripe pull of status=active subscriptions (flag set by fetch_live_stripe)
      2. payload subscriptions[] entries with status active and the $90/mo Care Plan price
      3. succeeded retainer_recurring (care_monthly) transactions
    Payload metrics.active_care_plan_mrr_usd alone is NOT evidence (stress-test break:
    emitters copied $90/client at deposit time).
    """
    m = raw.get("metrics") or {}
    if raw.get("active_subscriptions_verified") is True:
        mrr = Decimal(str(m.get("active_care_plan_mrr_usd", "0.00"))).quantize(Q2, rounding=ROUND_HALF_UP)
        return mrr, int(m.get("active_care_plan_clients", 0)), "stripe_active_subscriptions"
    subs = raw.get("subscriptions")
    if isinstance(subs, list):
        mrr = ZERO
        clients = 0
        for sub in subs:
            if str(sub.get("status", "")).lower() != "active":
                continue
            price_id = str(sub.get("price_id") or "")
            if price_id and price_id != CARE_PLAN_PRICE_ID:
                continue
            amt = Decimal(str(sub.get("mrr_usd", sub.get("amount_usd", "90.00")))).quantize(Q2, rounding=ROUND_HALF_UP)
            mrr += amt
            clients += 1
        if clients:
            return mrr, clients, "payload_active_subscriptions"
    mrr = ZERO
    clients = 0
    for tx in clean_txs:
        if tx.get("status") == "succeeded" and tx.get("revenue_type") == "retainer_recurring":
            mrr += Decimal(tx["gross_usd"])
            clients += 1
    if clients:
        return mrr, clients, "settled_retainer_transactions"
    return ZERO, 0, "none_deposit_only"


def normalize_snapshot(raw: dict) -> tuple[dict, int]:
    """Build strict v2.1 stripe_live snapshot with Decimal precision & deduplication
    on balance_transaction_id / payment_intent_id / invoice_id."""
    seen_pi: set[str] = set()
    seen_inv: set[str] = set()
    seen_bt: set[str] = set()
    deduped = 0
    clean_txs: list[dict] = []

    settled_deposits = ZERO
    settled_final = ZERO
    stripe_fees = ZERO

    for tx in raw.get("recent_transactions", []):
        pi = str(tx.get("payment_intent_id") or "").strip()
        inv = str(tx.get("invoice_id") or "").strip()
        bt_in = str(tx.get("balance_transaction_id") or "").strip()
        if (pi and pi in seen_pi) or (inv and inv in seen_inv) or (bt_in and bt_in in seen_bt):
            deduped += 1
            continue
        if pi:
            seen_pi.add(pi)
        if inv:
            seen_inv.add(inv)

        gross = Decimal(str(tx.get("gross_usd", "0.00"))).quantize(Q2, rounding=ROUND_HALF_UP)
        fee = Decimal(str(tx.get("fee_usd", "0.00"))).quantize(Q2, rounding=ROUND_HALF_UP)
        net = (gross - fee).quantize(Q2, rounding=ROUND_HALF_UP)
        if gross < ZERO or fee < ZERO:
            raise ValueError(f"Negative gross/fee rejected in transaction {pi or inv}")
        if tx.get("net_usd") not in (None, ""):
            given_net = Decimal(str(tx.get("net_usd"))).quantize(Q2, rounding=ROUND_HALF_UP)
            if given_net != net:
                raise ValueError(f"net_usd {given_net} != gross - fee {net} in transaction {pi or inv}")

        rev_type, pay_stage = classify_transaction(tx)
        status = str(tx.get("status") or "succeeded")
        if status == "succeeded":
            stripe_fees += fee
            if rev_type == "deposit_unearned":
                settled_deposits += gross
            elif rev_type == "setup_one_time":
                settled_final += gross

        bt_id = derive_balance_transaction_id(tx, pi, inv)
        if bt_id in seen_bt:
            deduped += 1
            continue
        seen_bt.add(bt_id)

        clean = {
            "balance_transaction_id": bt_id,
            "payment_intent_id": pi,
            "invoice_id": inv,
            "created_utc": str(tx.get("created_utc") or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")),
            "venture": str(tx.get("venture") or "happel_digital"),
            "tier": str(tx.get("tier") or "starter"),
            "revenue_type": rev_type,
            "payment_stage": pay_stage,
            "gross_usd": q2(gross),
            "fee_usd": q2(fee),
            "net_usd": q2(net),
            "payment_method": str(tx.get("payment_method") or "card"),
            "status": status,
            "is_test": bool(tx.get("is_test", False)),
        }
        for opt in ("client_id", "dry_run"):
            if opt in tx:
                clean[opt] = tx[opt]
        clean_txs.append(clean)

    bal = raw.get("balance") or {}
    avail = Decimal(str(bal.get("available_usd", "0.00"))).quantize(Q2, rounding=ROUND_HALF_UP)
    pend = Decimal(str(bal.get("pending_usd", "0.00"))).quantize(Q2, rounding=ROUND_HALF_UP)
    total_bal = (avail + pend).quantize(Q2, rounding=ROUND_HALF_UP)

    m = raw.get("metrics") or {}
    mrr, mrr_clients, _mrr_source = compute_active_care_plan_mrr(raw, clean_txs)
    disputes_usd = Decimal(str(m.get("open_disputes_usd", "0.00"))).quantize(Q2, rounding=ROUND_HALF_UP)

    snapshot = {
        "account_id": str(raw.get("account_id") or ACCOUNT_ID),
        "synced_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "charges_enabled": bool(raw.get("charges_enabled", True)),
        "payouts_enabled": bool(raw.get("payouts_enabled", True)),
        "external_accounts_count": int(raw.get("external_accounts_count", 1)),
        "payout_bank_last4": str(raw.get("payout_bank_last4") or "1566"),
        "balance": {
            "available_usd": q2(avail),
            "pending_usd": q2(pend),
            "total_stripe_usd": q2(total_bal),
        },
        "metrics": {
            "settled_deposits_usd": q2(settled_deposits),
            "settled_setup_final_usd": q2(settled_final),
            "active_care_plan_mrr_usd": q2(mrr),
            "active_care_plan_clients": int(mrr_clients),
            "stripe_fees_mtd_usd": q2(stripe_fees),
            "open_disputes_count": int(m.get("open_disputes_count", 0)),
            "open_disputes_usd": q2(disputes_usd),
        },
        "recent_transactions": clean_txs,
    }
    return snapshot, deduped


def fetch_live_stripe(api_key: str) -> dict:
    bal = stripe_get("/v1/balance", api_key)
    avail = sum((cents_to_dec(x["amount"]) for x in bal.get("available", []) if x.get("currency") == "usd"), ZERO)
    pend = sum((cents_to_dec(x["amount"]) for x in bal.get("pending", []) if x.get("currency") == "usd"), ZERO)

    pis = stripe_get("/v1/payment_intents?limit=100&expand[]=data.latest_charge.balance_transaction", api_key).get("data", [])
    subs = stripe_get("/v1/subscriptions?status=active&limit=50", api_key).get("data", [])
    disputes = stripe_get("/v1/disputes?limit=25", api_key).get("data", [])

    txs = []
    for pi in pis:
        if pi.get("status") != "succeeded":
            continue
        meta = pi.get("metadata") or {}
        gross = cents_to_dec(pi.get("amount_received", pi.get("amount", 0)))
        charge = pi.get("latest_charge") if isinstance(pi.get("latest_charge"), dict) else {}
        bt_obj = (charge or {}).get("balance_transaction")
        bt_id = bt_obj.get("id", "") if isinstance(bt_obj, dict) else (bt_obj or "")
        txs.append(
            {
                "balance_transaction_id": str(bt_id or ""),
                "payment_stage": meta.get("payment_stage", ""),
                "payment_intent_id": pi["id"],
                "invoice_id": pi.get("invoice") or "",
                "created_utc": datetime.fromtimestamp(pi["created"], tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "venture": meta.get("venture", "happel_digital"),
                "tier": meta.get("tier", "starter"),
                "revenue_type": meta.get("revenue_type", "setup_deposit"),
                "gross_usd": q2(gross),
                "fee_usd": str(cents_to_dec(((pi.get("latest_charge") or {}).get("balance_transaction") or {}).get("fee", 0) if isinstance(pi.get("latest_charge"), dict) else 0)),
                "payment_method": (pi.get("payment_method_types") or ["card"])[0],
                "status": "succeeded",
            }
        )

    mrr = ZERO
    active_clients = 0
    for s in subs:
        active_clients += 1
        for item in (s.get("items") or {}).get("data", []):
            price = item.get("price") or {}
            if price.get("unit_amount"):
                rec = price.get("recurring") or {}
                interval = rec.get("interval", "month")
                icount = Decimal(str(rec.get("interval_count") or 1))
                amt = cents_to_dec(price["unit_amount"]) * Decimal(str(item.get("quantity", 1)))
                mrr += (amt / (Decimal("12") * icount)) if interval == "year" else (amt / icount)

    open_disputes = [d for d in disputes if d.get("status") not in ("won", "lost")]
    disputes_usd = sum((cents_to_dec(d.get("amount", 0)) for d in open_disputes), ZERO)

    return {
        "account_id": ACCOUNT_ID,
        "charges_enabled": True,
        "payouts_enabled": True,
        "external_accounts_count": 1,
        "payout_bank_last4": "1566",
        # MRR below comes from Stripe subscriptions with status=active, so it is verified.
        "active_subscriptions_verified": True,
        "balance": {"available_usd": q2(avail), "pending_usd": q2(pend)},
        "metrics": {
            "active_care_plan_mrr_usd": q2(mrr),
            "active_care_plan_clients": active_clients,
            "open_disputes_count": len(open_disputes),
            "open_disputes_usd": q2(disputes_usd),
        },
        "recent_transactions": txs,
    }


def ensure_contract_fields(payload: dict, snapshot: dict) -> dict:
    """Guarantee the v2.1 Command Center contract fields survive into the push payload."""
    sl = dict(payload.get("stripe_live") or {})
    for k in ("account_id", "synced_at_utc", "charges_enabled", "payouts_enabled",
              "external_accounts_count", "payout_bank_last4", "recent_transactions"):
        sl[k] = snapshot[k]
    bal = {**(sl.get("balance") or {}), **snapshot["balance"]}
    avail = Decimal(bal.get("available_usd", "0.00"))
    pend = Decimal(bal.get("pending_usd", "0.00"))
    bal["total_stripe_usd"] = q2(avail + pend)
    sl["balance"] = bal
    sl["metrics"] = {**(sl.get("metrics") or {}), **snapshot["metrics"]}
    for k in ("settled_deposits_usd", "settled_setup_final_usd", "stripe_fees_mtd_usd",
              "active_care_plan_mrr_usd"):
        sl["metrics"][k] = q2(Decimal(str(sl["metrics"].get(k, "0.00"))))
    payload["stripe_live"] = sl

    zero_v = {
        "gross_revenue_usd": "0.00", "recurring_revenue_usd": "0.00", "recurring_pct": "0.00",
        "cogs_usd": "0.00", "operating_expenses_usd": "0.00", "sde_usd": "0.00",
        "sde_margin_pct": "0.00", "audit_status": "PRE_REVENUE", "concentration_flag": "OK",
    }
    bv = dict(payload.get("by_venture") or {})
    for v in VENTURES:
        bv.setdefault(v, dict(zero_v))
    payload["by_venture"] = {v: bv[v] for v in VENTURES} | {k: v for k, v in bv.items() if k not in VENTURES}
    payload.setdefault("funds_graphs", {"cash_flow_series": [], "margin_series": [], "burn_and_runway": {}})
    payload.setdefault("monthly_rollups", [])

    # Roll up succeeded deposit_unearned cash received from stripe_live.recent_transactions into
    # monthly_rollups (unearned_advances) and funds_graphs.cash_flow_series (cash_in_usd = net cash in),
    # while keeping GAAP gross_revenue_usd at $0.00 for unearned deposits and never double-counting rows
    # already present in revenue_ledger.csv.
    dep_by_mv: dict[tuple[str, str], dict[str, Decimal]] = {}
    dep_net_by_month: dict[str, Decimal] = {}
    dep_gross_by_month: dict[str, Decimal] = {}
    for tx in sl.get("recent_transactions") or []:
        if (tx.get("status") or "").lower() != "succeeded":
            continue
        if (tx.get("revenue_type") or "").lower() != "deposit_unearned":
            continue
        created = str(tx.get("created_utc") or "")
        month = created[:7] if len(created) >= 7 and created[4] == "-" else datetime.now(timezone.utc).strftime("%Y-%m")
        venture = (tx.get("venture") or "happel_digital").strip().lower()
        g = Decimal(str(tx.get("gross_usd", "0.00")))
        f = Decimal(str(tx.get("fee_usd", "0.00")))
        n = Decimal(str(tx.get("net_usd", q2(g - f))))
        bucket = dep_by_mv.setdefault((month, venture), {"gross": ZERO, "fees": ZERO, "net": ZERO})
        bucket["gross"] += g
        bucket["fees"] += f
        bucket["net"] += n
        dep_net_by_month[month] = dep_net_by_month.get(month, ZERO) + n
        dep_gross_by_month[month] = dep_gross_by_month.get(month, ZERO) + g

    if dep_by_mv:
        rollups = list(payload.get("monthly_rollups") or [])
        by_mv = {(str(r.get("month", "")).strip(), str(r.get("venture", "")).strip().lower()): r for r in rollups}
        for (m, v), vals in sorted(dep_by_mv.items()):
            existing = by_mv.get((m, v))
            if existing is not None:
                cur_unearned = Decimal(str(existing.get("unearned_advances", "0.00")))
                if vals["gross"] > cur_unearned:
                    existing["unearned_advances"] = q2(vals["gross"])
            else:
                new_row = {
                    "month": m,
                    "venture": v,
                    "gross_revenue": "0.00",
                    "unearned_advances": q2(vals["gross"]),
                    "recurring_revenue": "0.00",
                    "recurring_pct": "0.00",
                    "cogs": q2(vals["fees"]),
                    "gross_profit": "0.00",
                    "gross_margin_pct": "0.00",
                    "operating_expenses": "0.00",
                    "net_operating_income": "0.00",
                    "verified_addbacks": "0.00",
                    "sde": "0.00",
                    "sde_margin_pct": "0.00",
                    "top_client_share_pct": "0.00",
                    "concentration_flag": "OK",
                    "reconciled_pct": "0.00",
                    "audit_status": "DRY_RUN" if payload.get("dry_run") or payload.get("dry_run_tag") else "INCOMPLETE",
                }
                rollups.append(new_row)
                by_mv[(m, v)] = new_row
        rollups.sort(key=lambda r: (str(r.get("month", "")), str(r.get("venture", ""))))
        payload["monthly_rollups"] = rollups

        fg = payload["funds_graphs"]
        cf_series = list(fg.get("cash_flow_series") or [])
        cf_by_month = {str(item.get("month", "")): item for item in cf_series}
        for m in sorted(dep_net_by_month.keys()):
            if m not in cf_by_month:
                entry = {
                    "month": m,
                    "cash_in_usd": "0.00",
                    "cash_out_usd": "0.00",
                    "net_cash_usd": "0.00",
                    "ending_cash_usd": "0.00",
                    "mrr_usd": "0.00",
                }
                cf_series.append(entry)
                cf_by_month[m] = entry
        cf_series.sort(key=lambda item: str(item.get("month", "")))
        running_cash = ZERO
        for item in cf_series:
            m = str(item.get("month", ""))
            base_in = Decimal(str(item.get("cash_in_usd", "0.00")))
            dep_in = dep_net_by_month.get(m, ZERO)
            # Avoid double-counting if ledger cash_in already reflects these deposits
            eff_in = base_in + dep_in if base_in < dep_in else base_in
            cash_out = Decimal(str(item.get("cash_out_usd", "0.00")))
            net_cash = eff_in - cash_out
            running_cash += net_cash
            item["cash_in_usd"] = q2(eff_in)
            item["net_cash_usd"] = q2(net_cash)
            item["ending_cash_usd"] = q2(running_cash)
        fg["cash_flow_series"] = cf_series
        br = fg.setdefault("burn_and_runway", {})
        if running_cash > ZERO:
            br["net_cash_balance_usd"] = q2(running_cash)
            burn = Decimal(str(br.get("monthly_fixed_burn_usd", "0.00")))
            if burn > ZERO:
                br["runway_months"] = q2(running_cash / burn)

    return payload


def build_command_center_payload(snapshot: dict) -> dict:
    """Build the full v2.1 Command Center payload from a normalized snapshot inside an
    isolated copy of finance/ (never writes live dashboard_summary.json)."""
    with tempfile.TemporaryDirectory(prefix="artex-cc-payload-") as td:
        tmp_fin = Path(td) / "finance"
        shutil.copytree(FIN_DIR, tmp_fin)
        atomic_write_json(tmp_fin / "stripe_snapshot.json", snapshot)
        res = subprocess.run([sys.executable, str(tmp_fin / "export_dashboard_json.py")], capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"export_dashboard_json.py failed in isolated copy: {res.stderr.strip()}")
        payload = json.loads((tmp_fin / "dashboard_summary.json").read_text(encoding="utf-8"))
    return ensure_contract_fields(payload, snapshot)


def run_onboarding_dry_run() -> int:
    """Isolated TEST-CLIENT-01 dry-run: tests $750 Starter deposit + $90/mo Care Plan + duplicate PI dedup + clean rollback."""
    before_summary_hash = sha256_file(SUMMARY_PATH)
    before_snapshot_existed = SNAPSHOT_PATH.exists()
    before_snapshot_hash = sha256_file(SNAPSHOT_PATH)

    test_payload = {
        "account_id": ACCOUNT_ID,
        "charges_enabled": True,
        "payouts_enabled": True,
        "external_accounts_count": 1,
        "payout_bank_last4": "1566",
        "balance": {"available_usd": "0.00", "pending_usd": "727.95"},
        "metrics": {
            "active_care_plan_mrr_usd": "90.00",
            "active_care_plan_clients": 1,
            "open_disputes_count": 0,
            "open_disputes_usd": "0.00",
        },
        "recent_transactions": [
            {
                "payment_intent_id": "pi_test_client_01_starter_deposit",
                "invoice_id": "in_test_client_01_001",
                "created_utc": "2026-12-25T18:55:00Z",
                "venture": "happel_digital",
                "tier": "starter",
                "revenue_type": "setup_deposit",
                "gross_usd": "750.00",
                "fee_usd": "22.05",
                "payment_method": "card",
                "status": "succeeded",
                "is_test": True,
            },
            # Intentional duplicate webhook retry to prove payment_intent_id idempotency
            {
                "payment_intent_id": "pi_test_client_01_starter_deposit",
                "invoice_id": "in_test_client_01_001",
                "created_utc": "2026-12-25T18:55:05Z",
                "venture": "happel_digital",
                "tier": "starter",
                "revenue_type": "setup_deposit",
                "gross_usd": "750.00",
                "fee_usd": "22.05",
                "payment_method": "card",
                "status": "succeeded",
                "is_test": True,
            },
        ],
    }

    snapshot, deduped = normalize_snapshot(test_payload)
    assert deduped == 1, f"Expected 1 duplicate skipped, got {deduped}"
    assert snapshot["metrics"]["settled_deposits_usd"] == "750.00"
    # Premature MRR fix: deposit-only fixture must NOT count $90/mo Care Plan MRR.
    assert snapshot["metrics"]["active_care_plan_mrr_usd"] == "0.00"
    assert snapshot["metrics"]["active_care_plan_clients"] == 0
    assert snapshot["recent_transactions"][0]["revenue_type"] == "deposit_unearned"
    assert snapshot["recent_transactions"][0]["payment_stage"] == "deposit_50pct"
    assert snapshot["recent_transactions"][0]["balance_transaction_id"]
    assert snapshot["balance"]["total_stripe_usd"] == "727.95"
    assert len(snapshot["recent_transactions"]) == 1

    # Run export_dashboard_json.py inside an isolated copy of /workspace/operations/finance/
    with tempfile.TemporaryDirectory(prefix="artex-dryrun-") as td:
        tmp_fin = Path(td) / "finance"
        shutil.copytree(FIN_DIR, tmp_fin)
        atomic_write_json(tmp_fin / "stripe_snapshot.json", snapshot)
        res = subprocess.run([sys.executable, str(tmp_fin / "export_dashboard_json.py")], capture_output=True, text=True)
        if res.returncode != 0:
            sys.stderr.write(f"DRY-RUN EXPORT FAILED: {res.stderr}\n")
            return 1
        out_json = json.loads((tmp_fin / "dashboard_summary.json").read_text(encoding="utf-8"))
        assert out_json["schema_version"] == "2.0"
        assert out_json["stripe_live"]["metrics"]["settled_deposits_usd"] == "750.00"
        assert out_json["stripe_live"]["metrics"]["active_care_plan_mrr_usd"] == "0.00"
        assert out_json["funds_graphs"]["burn_and_runway"]["net_cash_balance_usd"] == "727.95"
        assert out_json["portfolio_totals"]["gross_revenue_usd"] == "0.00"  # zero ledger contamination!

    # Verify live files are 100% untouched (bit-for-bit SHA-256 match)
    assert sha256_file(SUMMARY_PATH) == before_summary_hash, "Live dashboard_summary.json mutated!"
    assert SNAPSHOT_PATH.exists() == before_snapshot_existed and sha256_file(SNAPSHOT_PATH) == before_snapshot_hash
    live_summary = json.loads(SUMMARY_PATH.read_text(encoding="utf-8"))
    assert live_summary["portfolio_totals"]["gross_revenue_usd"] == "0.00"
    assert live_summary["stripe_live"]["balance"]["total_stripe_usd"] == "0.00"

    print("DRY-RUN ONBOARDING PASS (TEST-CLIENT-01):")
    print(f"  - Deduped duplicate payment_intent_id: {deduped} skipped, 1 kept ($750.00 gross / $22.05 fee / $727.95 net)")
    print(f"  - Premature MRR suppressed at deposit: ${snapshot['metrics']['active_care_plan_mrr_usd']}/mo ({snapshot['metrics']['active_care_plan_clients']} active clients)")
    print(f"  - v2 dashboard_summary.json contract verified in isolated sandbox (schema 2.0)")
    print(f"  - Live pre-launch state 100% untouched ($0.00 PRE_REVENUE, SHA-256={before_summary_hash[:12]})")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Deterministic Stripe -> Command Center Finance Sync")
    ap.add_argument("--dry-run", action="store_true", help="Preview without mutating live files")
    ap.add_argument("--payload", type=str, help="Path to local Stripe-shaped JSON payload")
    ap.add_argument("--dry-run-onboarding", action="store_true", help="Run isolated TEST-CLIENT-01 dry-run & rollback check")
    ap.add_argument("--live", action="store_true", help="Fetch live Stripe data via $STRIPE_RESTRICTED_KEY")
    ap.add_argument("--push-command-center", action="store_true", help="POST v2 finance summary to Command Center /api/bot/finance-sync")
    ap.add_argument("--dry-run-tag", type=str, default=None, help="Optional dry_run_tag (e.g. TEST-CLIENT-01) for Command Center banner")
    ap.add_argument("--reset-command-center", action="store_true", help="DELETE ?dry_run_only=true on Command Center to clear dry-run banner")
    ap.add_argument("--emit-cc-payload", action="store_true", help="With --dry-run, print only the v2.1 Command Center payload JSON")
    args = ap.parse_args()

    LOCK_PATH.parent.mkdir(parents=True, exist_ok=True)
    # Wait (bounded) for a concurrent sync instead of failing immediately: parallel
    # close-to-sync handoffs previously failed with "already running".
    lf = LOCK_PATH.open("w")
    deadline = time.monotonic() + LOCK_WAIT_S
    while True:
        try:
            fcntl.flock(lf, fcntl.LOCK_EX | fcntl.LOCK_NB)
            break
        except BlockingIOError:
            if time.monotonic() >= deadline:
                lf.close()
                print(f"ERROR: sync_finance_dashboard.py is already running (lock wait {LOCK_WAIT_S}s exceeded).", file=sys.stderr)
                return 1
            time.sleep(0.1 + random.uniform(0.0, 0.15))
    with lf:

        if args.reset_command_center:
            resp = reset_command_center_dry_run()
            print(f"COMMAND CENTER DRY-RUN RESET OK: {json.dumps(resp)}")
            return 0

        if args.dry_run_onboarding:
            rc = run_onboarding_dry_run()
            if rc != 0 or not args.push_command_center:
                return rc
            # Build isolated v2 payload for TEST-CLIENT-01 and POST with dry_run_tag (zero live file mutation)
            tag = args.dry_run_tag or "TEST-CLIENT-01"
            with tempfile.TemporaryDirectory(prefix="artex-cc-push-") as td:
                tmp_fin = Path(td) / "finance"
                shutil.copytree(FIN_DIR, tmp_fin)
                snap, _ = normalize_snapshot({
                    "account_id": ACCOUNT_ID,
                    "charges_enabled": True,
                    "payouts_enabled": True,
                    "external_accounts_count": 1,
                    "payout_bank_last4": "1566",
                    "balance": {"available_usd": "0.00", "pending_usd": "727.95"},
                    "metrics": {"active_care_plan_mrr_usd": "90.00", "active_care_plan_clients": 1, "open_disputes_count": 0, "open_disputes_usd": "0.00"},
                    "recent_transactions": [{
                        "payment_intent_id": "pi_test_client_01_starter_deposit",
                        "invoice_id": "in_test_client_01_001",
                        "created_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                        "venture": "happel_digital",
                        "tier": "starter",
                        "revenue_type": "setup_deposit",
                        "gross_usd": "750.00",
                        "fee_usd": "22.05",
                        "payment_method": "card",
                        "status": "succeeded",
                        "is_test": True,
                    }],
                })
                atomic_write_json(tmp_fin / "stripe_snapshot.json", snap)
                r = subprocess.run([sys.executable, str(tmp_fin / "export_dashboard_json.py")], capture_output=True, text=True)
                if r.returncode != 0:
                    sys.stderr.write(r.stderr)
                    return r.returncode
                v2_payload = json.loads((tmp_fin / "dashboard_summary.json").read_text(encoding="utf-8"))
            resp = push_to_command_center(v2_payload, dry_run_tag=tag)
            print(f"COMMAND CENTER DRY-RUN PUSH OK (tag={tag}): {json.dumps(resp)}")
            return 0

        if args.payload:
            raw = json.loads(Path(args.payload).read_text(encoding="utf-8"))
            mode = "payload"
        elif args.live:
            key = os.environ.get("STRIPE_RESTRICTED_KEY") or os.environ.get("STRIPE_API_KEY")
            if not key:
                print("ERROR: Missing STRIPE_RESTRICTED_KEY (rk_live_...) in Vault environment.", file=sys.stderr)
                return 2
            raw = fetch_live_stripe(key)
            mode = "live"
        else:
            print("Specify --dry-run-onboarding, --payload <file>, or --live", file=sys.stderr)
            return 2

        if args.push_command_center and not args.dry_run_tag and not args.dry_run:
            remote_state = fetch_command_center_state()
            merged_txs, preserved = merge_newer_webhook_txs(raw.get("recent_transactions", []), remote_state)
            if preserved:
                raw = dict(raw)
                raw["recent_transactions"] = merged_txs
        snapshot, deduped = normalize_snapshot(raw)
        if args.dry_run:
            # Preview only: never writes live files, never POSTs (even with --push-command-center).
            v2_payload = build_command_center_payload(snapshot)
            if args.dry_run_tag:
                v2_payload["dry_run_tag"] = args.dry_run_tag
            if args.emit_cc_payload:
                print(json.dumps(v2_payload, indent=2))
            else:
                print(json.dumps({"snapshot": snapshot, "command_center_payload": v2_payload,
                                  "duplicates_skipped": deduped}, indent=2))
            push_note = ", --push-command-center ignored under --dry-run (no POST)" if args.push_command_center else ""
            print(f"# DRY-RUN OK (duplicates_skipped={deduped}, zero live writes, zero POST{push_note})", file=sys.stderr)
            return 0

        atomic_write_json(SNAPSHOT_PATH, snapshot)
        res = subprocess.run([sys.executable, str(EXPORT_SCRIPT)], capture_output=True, text=True)
        if res.returncode != 0:
            sys.stderr.write(res.stderr)
            return res.returncode
        if args.push_command_center:
            v2_payload = ensure_contract_fields(json.loads(SUMMARY_PATH.read_text(encoding="utf-8")), snapshot)
            cc_resp = push_to_command_center(v2_payload, dry_run_tag=args.dry_run_tag)
            print(f"COMMAND CENTER PUSH OK: {json.dumps(cc_resp)}")
        emit_heartbeat(mode, deduped, len(snapshot["recent_transactions"]))
        print(f"SYNC OK: mode={mode} txs={len(snapshot['recent_transactions'])} deduped={deduped} total_stripe=${snapshot['balance']['total_stripe_usd']}")
        return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, RuntimeError, OSError, json.JSONDecodeError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)
