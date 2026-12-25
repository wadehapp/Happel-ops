#!/usr/bin/env python3
"""Deterministic monthly SDE & exit-readiness rollup from revenue_ledger.csv and expense_ledger.csv."""
import csv
import datetime as dt
import os
import re
import sys
import tempfile
from collections import defaultdict
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from pathlib import Path

BASE = Path(__file__).resolve().parent
REV_PATH = BASE / "revenue_ledger.csv"
EXP_PATH = BASE / "expense_ledger.csv"
OUT_PATH = BASE / "monthly_sde_rollup.csv"

Q2 = Decimal("0.01")
ZERO = Decimal("0.00")
ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
VENTURE_ALIASES = {
    "cash_engine": "happel_digital",
    "estatescout": "parcelmark",
}
KNOWN_VENTURES = {"happel_digital", "parcelmark", "deadstock", "shared_ops"}


def norm_venture(raw: str, row_label: str, warnings: list[str]) -> str:
    v = (raw or "").strip().lower()
    v = VENTURE_ALIASES.get(v, v)
    if v and v not in KNOWN_VENTURES:
        warnings.append(f"WARNING {row_label}: unknown venture '{raw.strip()}' (normalized '{v}')")
    return v


def parse_iso_date(raw: str, row_label: str, errors: list[str]) -> str:
    val = (raw or "").strip()
    if not ISO_DATE_RE.match(val):
        errors.append(f"{row_label}: date '{val}' must be ISO YYYY-MM-DD")
        return ""
    try:
        dt.datetime.strptime(val, "%Y-%m-%d")
    except ValueError:
        errors.append(f"{row_label}: invalid calendar date '{val}'")
        return ""
    return val


def parse_decimal(raw: str, field: str, row_label: str, errors: list[str]) -> Decimal:
    val = (raw or "").strip()
    try:
        return Decimal(val)
    except (InvalidOperation, ValueError):
        errors.append(f"{row_label}: invalid decimal for {field} ('{val}')")
        return ZERO


def q2(val: Decimal) -> Decimal:
    return val.quantize(Q2, rounding=ROUND_HALF_UP)


def pct(num: Decimal, den: Decimal) -> str:
    if den <= ZERO:
        return "0.00"
    return str(q2((num / den) * Decimal("100")))


def run_rollup(rev_path: Path = REV_PATH, exp_path: Path = EXP_PATH, out_path: Path = OUT_PATH) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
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

    seen_txn_ids: set[str] = set()
    if rev_path.exists():
        with rev_path.open(newline="", encoding="utf-8") as f:
            for row_num, row in enumerate(csv.DictReader(f), start=2):
                label = f"{rev_path.name}:{row_num}"
                txn_id = (row.get("txn_id") or "").strip()
                if not txn_id:
                    errors.append(f"{label}: txn_id must be non-blank")
                elif txn_id in seen_txn_ids:
                    errors.append(f"{label}: duplicate txn_id '{txn_id}'")
                else:
                    seen_txn_ids.add(txn_id)

                iso_date = parse_iso_date(row.get("date", ""), label, errors)
                venture = norm_venture(row.get("venture", ""), label, warnings)
                if not venture:
                    errors.append(f"{label}: venture must be non-blank")

                client_id = (row.get("client_id") or "").strip()
                if not client_id:
                    errors.append(f"{label}: client_id must be non-blank")

                gross = parse_decimal(row.get("gross_amount_usd", ""), "gross_amount_usd", label, errors)
                fee = parse_decimal(row.get("processor_fee_usd", ""), "processor_fee_usd", label, errors)
                net = parse_decimal(row.get("net_cash_usd", ""), "net_cash_usd", label, errors)
                expected_net = gross - fee
                if abs(net - expected_net) > Q2:
                    errors.append(
                        f"{label}: net_cash_usd ({net}) != gross_amount_usd - processor_fee_usd ({expected_net}, tolerance $0.01)"
                    )

                if not iso_date or not venture:
                    continue

                month = iso_date[:7]
                key = (month, venture)
                b = buckets[key]
                b["gross_rev"] += gross
                b["proc_fees"] += fee
                if (row.get("revenue_type") or "").strip().lower() == "retainer_recurring":
                    b["rec_rev"] += gross
                b["client_rev"][client_id] += gross
                b["total_rows"] += 1
                reconciled = (row.get("bank_reconciled") or "").strip().lower() == "true"
                has_proof = bool((row.get("source_ref") or "").strip())
                if reconciled and has_proof:
                    b["reconciled_rows"] += 1
                if not has_proof:
                    b["missing_proof"] = True

    seen_exp_ids: set[str] = set()
    if exp_path.exists():
        with exp_path.open(newline="", encoding="utf-8") as f:
            for row_num, row in enumerate(csv.DictReader(f), start=2):
                label = f"{exp_path.name}:{row_num}"
                exp_id = (row.get("exp_id") or "").strip()
                if not exp_id:
                    errors.append(f"{label}: exp_id must be non-blank")
                elif exp_id in seen_exp_ids:
                    errors.append(f"{label}: duplicate exp_id '{exp_id}'")
                else:
                    seen_exp_ids.add(exp_id)

                iso_date = parse_iso_date(row.get("date", ""), label, errors)
                venture = norm_venture(row.get("venture", ""), label, warnings)
                if not venture:
                    errors.append(f"{label}: venture must be non-blank")

                amt = parse_decimal(row.get("amount_usd", ""), "amount_usd", label, errors)
                if not iso_date or not venture:
                    continue

                month = iso_date[:7]
                key = (month, venture)
                b = buckets[key]
                is_cogs = (row.get("is_cogs") or "").strip().lower() == "true"
                if is_cogs:
                    b["cogs"] += amt
                else:
                    b["opex"] += amt
                eligible = (row.get("sde_addback_eligible") or "").strip().lower() == "true"
                has_rationale = bool((row.get("addback_rationale") or "").strip())
                has_proof = bool((row.get("receipt_ref") or "").strip())
                if eligible and has_rationale and has_proof:
                    b["addbacks"] += amt
                b["total_rows"] += 1
                reconciled = (row.get("bank_reconciled") or "").strip().lower() == "true"
                if reconciled and has_proof:
                    b["reconciled_rows"] += 1
                if not has_proof:
                    b["missing_proof"] = True

    if errors:
        return errors, warnings

    fieldnames = [
        "month", "venture", "gross_revenue", "recurring_revenue", "recurring_pct",
        "cogs", "gross_profit", "gross_margin_pct", "operating_expenses",
        "net_operating_income", "verified_addbacks", "sde", "sde_margin_pct",
        "top_client_share_pct", "concentration_flag", "reconciled_pct", "audit_status",
    ]
    out_path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=".sde_rollup_", suffix=".tmp", dir=str(out_path.parent))
    try:
        with os.fdopen(fd, "w", newline="", encoding="utf-8") as f:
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
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp_name, out_path)
    except Exception:
        if os.path.exists(tmp_name):
            os.unlink(tmp_name)
        raise
    return errors, warnings


def main() -> int:
    errors, warnings = run_rollup()
    for w in warnings:
        print(w, file=sys.stderr)
    if errors:
        for e in errors:
            print(f"ERROR: {e}", file=sys.stderr)
        return 1
    print("SDE rollup updated:", OUT_PATH)
    return 0


if __name__ == "__main__":
    sys.exit(main())
