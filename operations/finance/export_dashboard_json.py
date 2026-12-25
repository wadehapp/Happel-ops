#!/usr/bin/env python3
"""Export deterministic, read-only JSON summary of /workspace/operations/finance/ for the ARTEX Data Command Center."""
import csv
import json
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
import subprocess
import sys

BASE = Path(__file__).resolve().parent
ROLLUP_SCRIPT = BASE / "compute_sde_rollup.py"
ROLLUP_CSV = BASE / "monthly_sde_rollup.csv"
REV_CSV = BASE / "revenue_ledger.csv"
EXP_CSV = BASE / "expense_ledger.csv"
OUT_JSON = BASE / "dashboard_summary.json"

VENTURES = ["happel_digital", "parcelmark", "deadstock", "shared_ops"]
VENTURE_ALIASES = {"cash_engine": "happel_digital"}


def norm_venture(raw: str) -> str:
    v = raw.strip().lower()
    return VENTURE_ALIASES.get(v, v)
Q2 = Decimal("0.01")
ZERO = Decimal("0.00")


def q2(v: Decimal) -> str:
    return str(v.quantize(Q2, rounding=ROUND_HALF_UP))


def count_rows(path: Path) -> int:
    if not path.exists():
        return 0
    with path.open(newline="", encoding="utf-8") as f:
        return sum(1 for _ in csv.DictReader(f))


def main() -> None:
    subprocess.run([sys.executable, str(ROLLUP_SCRIPT)], check=True, stdout=subprocess.DEVNULL)

    rows = []
    if ROLLUP_CSV.exists():
        with ROLLUP_CSV.open(newline="", encoding="utf-8") as f:
            rows = list(csv.DictReader(f))

    tot_rev = sum((Decimal(r["gross_revenue"]) for r in rows), ZERO)
    tot_rec = sum((Decimal(r["recurring_revenue"]) for r in rows), ZERO)
    tot_cogs = sum((Decimal(r["cogs"]) for r in rows), ZERO)
    tot_opex = sum((Decimal(r["operating_expenses"]) for r in rows), ZERO)
    tot_sde = sum((Decimal(r["sde"]) for r in rows), ZERO)

    rev_count = count_rows(REV_CSV)
    exp_count = count_rows(EXP_CSV)

    by_venture = {}
    for v in VENTURES:
        v_rows = [r for r in rows if norm_venture(r["venture"]) == v]
        by_venture[v] = {
            "gross_revenue_usd": q2(sum((Decimal(r["gross_revenue"]) for r in v_rows), ZERO)),
            "recurring_revenue_usd": q2(sum((Decimal(r["recurring_revenue"]) for r in v_rows), ZERO)),
            "sde_usd": q2(sum((Decimal(r["sde"]) for r in v_rows), ZERO)),
            "months_logged": len(v_rows),
            "audit_status": v_rows[-1]["audit_status"] if v_rows else "PRE_REVENUE",
            "concentration_flag": v_rows[-1]["concentration_flag"] if v_rows else "OK",
        }

    summary = {
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source_files": {
            "revenue_ledger": str(REV_CSV),
            "expense_ledger": str(EXP_CSV),
            "monthly_sde_rollup": str(ROLLUP_CSV),
        },
        "pe_research_desk_url": "https://m-a-bot.apps.grok.bot",
        "ledger_row_counts": {
            "revenue_rows": rev_count,
            "expense_rows": exp_count,
        },
        "portfolio_totals": {
            "gross_revenue_usd": q2(tot_rev),
            "recurring_revenue_usd": q2(tot_rec),
            "recurring_pct": q2((tot_rec / tot_rev) * Decimal("100")) if tot_rev > ZERO else "0.00",
            "cogs_usd": q2(tot_cogs),
            "operating_expenses_usd": q2(tot_opex),
            "sde_usd": q2(tot_sde),
            "sde_margin_pct": q2((tot_sde / tot_rev) * Decimal("100")) if tot_rev > ZERO else "0.00",
            "audit_status": "PRE_REVENUE" if (rev_count == 0 and exp_count == 0) else (
                "VERIFIED" if all(r["audit_status"] == "VERIFIED" for r in rows) else "INCOMPLETE"
            ),
        },
        "by_venture": by_venture,
        "monthly_rollups": rows,
        "valuation_note": "Valuation range withheld until verified trailing financials, bank reconciliation, and comparable transactions exist.",
    }

    OUT_JSON.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    print("Exported:", OUT_JSON)


if __name__ == "__main__":
    main()
