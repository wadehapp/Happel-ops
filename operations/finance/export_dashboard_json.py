#!/usr/bin/env python3
"""Hardened v2 dashboard JSON exporter — enforces venture sum invariant, strict Decimal precision,
and emits the ARTEX Command Center Finance & Funds Graph v2 contract."""
import csv
import json
import os
import fcntl
import subprocess
import tempfile
import sys
from collections import defaultdict
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

BASE = Path(__file__).resolve().parent
ROLLUP_SCRIPT = BASE / "compute_sde_rollup.py"
ROLLUP_CSV = BASE / "monthly_sde_rollup.csv"
REV_CSV = BASE / "revenue_ledger.csv"
EXP_CSV = BASE / "expense_ledger.csv"
STRIPE_SNAPSHOT_JSON = BASE / "stripe_snapshot.json"
OUT_JSON = BASE / "dashboard_summary.json"
VENTURES = ["happel_digital", "parcelmark", "deadstock", "artex_deal_systems", "amazon_fba_private_label", "shared_ops"]
Q2 = Decimal("0.01")
ZERO = Decimal("0.00")


def q2(v: Decimal) -> str:
    return str(v.quantize(Q2, rounding=ROUND_HALF_UP))


def count_rows(path: Path) -> int:
    if not path.exists():
        return 0
    with path.open(newline="", encoding="utf-8") as f:
        return sum(1 for _ in csv.DictReader(f))


def load_stripe_live() -> dict:
    """Load Systems Manager's live Stripe snapshot if present; otherwise emit honest pre-sync defaults."""
    default_stripe = {
        "account_id": "acct_1UqcYrCB0SVsvppd",
        "synced_at_utc": None,
        "charges_enabled": True,
        "payouts_enabled": True,
        "external_accounts_count": 1,
        "payout_bank_last4": "1566",
        "balance": {
            "available_usd": "0.00",
            "pending_usd": "0.00",
            "total_stripe_usd": "0.00",
        },
        "metrics": {
            "settled_deposits_usd": "0.00",
            "settled_setup_final_usd": "0.00",
            "active_care_plan_mrr_usd": "0.00",
            "active_care_plan_clients": 0,
            "stripe_fees_mtd_usd": "0.00",
            "open_disputes_count": 0,
            "open_disputes_usd": "0.00",
        },
        "recent_transactions": [],
    }
    if not STRIPE_SNAPSHOT_JSON.exists():
        return default_stripe
    try:
        data = json.loads(STRIPE_SNAPSHOT_JSON.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            return default_stripe
        merged = {**default_stripe, **data}
        merged["balance"] = {**default_stripe["balance"], **(data.get("balance") or {})}
        merged["metrics"] = {**default_stripe["metrics"], **(data.get("metrics") or {})}
        return merged
    except (OSError, json.JSONDecodeError):
        return default_stripe


def build_funds_graphs(rows: list[dict], stripe_live: dict) -> dict:
    """Build deterministic monthly cash_flow_series, margin_series, and burn_and_runway."""
    monthly = defaultdict(lambda: {
        "gross_revenue": ZERO,
        "recurring_revenue": ZERO,
        "cogs": ZERO,
        "operating_expenses": ZERO,
        "sde": ZERO,
    })
    for r in rows:
        m = r["month"].strip()
        monthly[m]["gross_revenue"] += Decimal(r["gross_revenue"])
        monthly[m]["recurring_revenue"] += Decimal(r["recurring_revenue"])
        monthly[m]["cogs"] += Decimal(r["cogs"])
        monthly[m]["operating_expenses"] += Decimal(r["operating_expenses"])
        monthly[m]["sde"] += Decimal(r["sde"])

    cash_flow_series = []
    margin_series = []
    running_cash = ZERO
    months_sorted = sorted(monthly.keys())

    for m in months_sorted:
        d = monthly[m]
        cash_in = d["gross_revenue"]
        cash_out = d["cogs"] + d["operating_expenses"]
        net_cash = cash_in - cash_out
        running_cash += net_cash
        rev = d["gross_revenue"]
        sde = d["sde"]
        sde_margin = (sde / rev) * Decimal("100") if rev > ZERO else ZERO
        rec_pct = (d["recurring_revenue"] / rev) * Decimal("100") if rev > ZERO else ZERO

        cash_flow_series.append({
            "month": m,
            "cash_in_usd": q2(cash_in),
            "cash_out_usd": q2(cash_out),
            "net_cash_usd": q2(net_cash),
            "ending_cash_usd": q2(running_cash),
            "mrr_usd": q2(d["recurring_revenue"]),
        })
        margin_series.append({
            "month": m,
            "gross_revenue_usd": q2(rev),
            "sde_usd": q2(sde),
            "sde_margin_pct": q2(sde_margin),
            "recurring_pct": q2(rec_pct),
        })

    # Monthly fixed burn: average monthly cash_out across logged months (0.00 if no months)
    if months_sorted:
        avg_burn = sum(
            (monthly[m]["cogs"] + monthly[m]["operating_expenses"] for m in months_sorted),
            ZERO,
        ) / Decimal(len(months_sorted))
    else:
        avg_burn = ZERO

    stripe_total = Decimal(stripe_live["balance"]["total_stripe_usd"])
    net_cash_balance = stripe_total if stripe_total > ZERO else running_cash
    if avg_burn > ZERO and net_cash_balance > ZERO:
        runway_months = q2(net_cash_balance / avg_burn)
    else:
        runway_months = "0.00"

    return {
        "cash_flow_series": cash_flow_series,
        "margin_series": margin_series,
        "burn_and_runway": {
            "monthly_fixed_burn_usd": q2(avg_burn),
            "net_cash_balance_usd": q2(net_cash_balance),
            "runway_months": runway_months,
            "gcp_trial_expires_date": "2027-03-25",
        },
    }


def main() -> int:
    res = subprocess.run([sys.executable, str(ROLLUP_SCRIPT)], capture_output=True, text=True)
    if res.returncode != 0:
        sys.stderr.write(res.stderr)
        return res.returncode

    if not ROLLUP_CSV.is_file():
        raise RuntimeError(f"Missing monthly SDE rollup: {ROLLUP_CSV}")
    with ROLLUP_CSV.open(newline="", encoding="utf-8") as rf:
        reader = csv.DictReader(rf)
        rows = list(reader)
    if (count_rows(REV_CSV) > 0 or count_rows(EXP_CSV) > 0) and not rows:
        raise RuntimeError("Non-empty ledgers produced empty monthly SDE rollup")
    tot_rev = sum((Decimal(r["gross_revenue"]) for r in rows), ZERO)
    tot_rec = sum((Decimal(r["recurring_revenue"]) for r in rows), ZERO)
    tot_cogs = sum((Decimal(r["cogs"]) for r in rows), ZERO)
    tot_opex = sum((Decimal(r["operating_expenses"]) for r in rows), ZERO)
    tot_sde = sum((Decimal(r["sde"]) for r in rows), ZERO)

    by_venture = {}
    venture_rev_sum = ZERO
    for v in VENTURES:
        v_rows = [r for r in rows if r["venture"].strip().lower() == v]
        v_gross = sum((Decimal(r["gross_revenue"]) for r in v_rows), ZERO)
        v_rec = sum((Decimal(r["recurring_revenue"]) for r in v_rows), ZERO)
        v_cogs = sum((Decimal(r["cogs"]) for r in v_rows), ZERO)
        v_opex = sum((Decimal(r["operating_expenses"]) for r in v_rows), ZERO)
        v_sde = sum((Decimal(r["sde"]) for r in v_rows), ZERO)
        venture_rev_sum += v_gross
        by_venture[v] = {
            "gross_revenue_usd": q2(v_gross),
            "recurring_revenue_usd": q2(v_rec),
            "recurring_pct": q2((v_rec / v_gross) * Decimal("100")) if v_gross > ZERO else "0.00",
            "cogs_usd": q2(v_cogs),
            "operating_expenses_usd": q2(v_opex),
            "sde_usd": q2(v_sde),
            "sde_margin_pct": q2((v_sde / v_gross) * Decimal("100")) if v_gross > ZERO else "0.00",
            "months_logged": len(v_rows),
            # HARDENED: ALL months must be VERIFIED (never mask prior INCOMPLETE months via v_rows[-1])
            "audit_status": (
                "PRE_REVENUE" if not v_rows else (
                    "VERIFIED" if all(r["audit_status"] == "VERIFIED" for r in v_rows) else "INCOMPLETE"
                )
            ),
            "concentration_flag": (
                "OK" if not v_rows else (
                    "HIGH_CONCENTRATION_GT_20PCT" if any(r["concentration_flag"] == "HIGH_CONCENTRATION_GT_20PCT" for r in v_rows) else "OK"
                )
            ),
        }

    if abs(venture_rev_sum - tot_rev) > Q2:
        print(f"ERROR: Reconciliation failure: sum(by_venture)={venture_rev_sum} != portfolio={tot_rev}", file=sys.stderr)
        return 1

    rev_count = count_rows(REV_CSV)
    exp_count = count_rows(EXP_CSV)
    stripe_live = load_stripe_live()
    funds_graphs = build_funds_graphs(rows, stripe_live)

    summary = {
        "schema_version": "2.0",
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "ledger_row_counts": {"revenue_rows": rev_count, "expense_rows": exp_count},
        "stripe_live": stripe_live,
        "portfolio_totals": {
            "gross_revenue_usd": q2(tot_rev),
            "recurring_revenue_usd": q2(tot_rec),
            "recurring_pct": q2((tot_rec / tot_rev) * Decimal("100")) if tot_rev > ZERO else "0.00",
            "cogs_usd": q2(tot_cogs),
            "operating_expenses_usd": q2(tot_opex),
            "sde_usd": q2(tot_sde),
            "sde_margin_pct": q2((tot_sde / tot_rev) * Decimal("100")) if tot_rev > ZERO else "0.00",
            "audit_status": "PRE_REVENUE" if (rev_count == 0 and exp_count == 0) else (
                "VERIFIED" if (rows and all(r["audit_status"] == "VERIFIED" for r in rows)) else "INCOMPLETE"
            ),
        },
        "by_venture": by_venture,
        "funds_graphs": funds_graphs,
        "monthly_rollups": rows,
    }

    fd, tmp_name = tempfile.mkstemp(prefix=".dashboard_summary.", suffix=".tmp", dir=str(OUT_JSON.parent))
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(summary, f, indent=2)
            f.write("\n")
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp_name, OUT_JSON)
    finally:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
    return 0


if __name__ == "__main__":
    sys.exit(main())
