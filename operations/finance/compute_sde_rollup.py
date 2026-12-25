#!/usr/bin/env python3
"""Deterministic monthly SDE & exit-readiness rollup from revenue_ledger.csv and expense_ledger.csv."""
import csv
from collections import defaultdict
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

BASE = Path(__file__).resolve().parent
REV_PATH = BASE / "revenue_ledger.csv"
EXP_PATH = BASE / "expense_ledger.csv"
OUT_PATH = BASE / "monthly_sde_rollup.csv"

Q2 = Decimal("0.01")
ZERO = Decimal("0.00")
VENTURE_ALIASES = {"cash_engine": "happel_digital"}


def norm_venture(raw: str) -> str:
    v = raw.strip().lower()
    return VENTURE_ALIASES.get(v, v)


def q2(val: Decimal) -> Decimal:
    return val.quantize(Q2, rounding=ROUND_HALF_UP)


def pct(num: Decimal, den: Decimal) -> str:
    if den <= ZERO:
        return "0.00"
    return str(q2((num / den) * Decimal("100")))


def main() -> None:
    buckets = defaultdict(lambda: {
        "gross_rev": ZERO,
        "rec_rev": ZERO,
        "proc_fees": ZERO,
        "cogs": ZERO,
        "opex": ZERO,
        "addbacks": ZERO,
        "client_rev": defaultdict(lambda: ZERO),
        "total_rows": 0,
        "reconciled_rows": 0,
        "missing_proof": False,
    })

    if REV_PATH.exists():
        with REV_PATH.open(newline="", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                month = row["date"][:7]
                key = (month, norm_venture(row["venture"]))
                b = buckets[key]
                gross = Decimal(row["gross_amount_usd"])
                fee = Decimal(row["processor_fee_usd"])
                b["gross_rev"] += gross
                b["proc_fees"] += fee
                if row["revenue_type"].strip() == "retainer_recurring":
                    b["rec_rev"] += gross
                b["client_rev"][row["client_id"].strip()] += gross
                b["total_rows"] += 1
                reconciled = row["bank_reconciled"].strip().lower() == "true"
                has_proof = bool(row["source_ref"].strip())
                if reconciled and has_proof:
                    b["reconciled_rows"] += 1
                if not has_proof:
                    b["missing_proof"] = True

    if EXP_PATH.exists():
        with EXP_PATH.open(newline="", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                month = row["date"][:7]
                key = (month, norm_venture(row["venture"]))
                b = buckets[key]
                amt = Decimal(row["amount_usd"])
                is_cogs = row["is_cogs"].strip().lower() == "true"
                if is_cogs:
                    b["cogs"] += amt
                else:
                    b["opex"] += amt
                eligible = row["sde_addback_eligible"].strip().lower() == "true"
                has_rationale = bool(row["addback_rationale"].strip())
                has_proof = bool(row["receipt_ref"].strip())
                if eligible and has_rationale and has_proof:
                    b["addbacks"] += amt
                b["total_rows"] += 1
                reconciled = row["bank_reconciled"].strip().lower() == "true"
                if reconciled and has_proof:
                    b["reconciled_rows"] += 1
                if not has_proof:
                    b["missing_proof"] = True

    fieldnames = [
        "month", "venture", "gross_revenue", "recurring_revenue", "recurring_pct",
        "cogs", "gross_profit", "gross_margin_pct", "operating_expenses",
        "net_operating_income", "verified_addbacks", "sde", "sde_margin_pct",
        "top_client_share_pct", "concentration_flag", "reconciled_pct", "audit_status",
    ]
    with OUT_PATH.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for (month, venture) in sorted(buckets.keys()):
            b = buckets[(month, venture)]
            gross_rev = q2(b["gross_rev"])
            rec_rev = q2(b["rec_rev"])
            cogs = q2(b["cogs"] + b["proc_fees"])
            gp = q2(gross_rev - cogs)
            opex = q2(b["opex"])
            noi = q2(gp - opex)
            addbacks = q2(b["addbacks"])
            sde = q2(noi + addbacks)
            top_client = max(b["client_rev"].values(), default=ZERO)
            top_share = Decimal(pct(top_client, gross_rev)) if gross_rev > ZERO else ZERO
            conc_flag = "HIGH_CONCENTRATION_GT_20PCT" if top_share > Decimal("20.00") else "OK"
            rec_pct = pct(Decimal(b["reconciled_rows"]), Decimal(b["total_rows"]))
            status = "VERIFIED" if (b["total_rows"] > 0 and b["reconciled_rows"] == b["total_rows"] and not b["missing_proof"]) else "INCOMPLETE"
            writer.writerow({
                "month": month,
                "venture": venture,
                "gross_revenue": str(gross_rev),
                "recurring_revenue": str(rec_rev),
                "recurring_pct": pct(rec_rev, gross_rev),
                "cogs": str(cogs),
                "gross_profit": str(gp),
                "gross_margin_pct": pct(gp, gross_rev),
                "operating_expenses": str(opex),
                "net_operating_income": str(noi),
                "verified_addbacks": str(addbacks),
                "sde": str(sde),
                "sde_margin_pct": pct(sde, gross_rev),
                "top_client_share_pct": str(top_share),
                "concentration_flag": conc_flag,
                "reconciled_pct": rec_pct,
                "audit_status": status,
            })


if __name__ == "__main__":
    main()
    print("SDE rollup updated:", OUT_PATH)
