#!/usr/bin/env python3
"""Hardened deterministic monthly SDE & exit-readiness rollup (Phase 1 Astra audit patch)."""
import csv
import datetime as dt
import os
import re
import sys
import tempfile
from collections import defaultdict
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP
from pathlib import Path
from urllib.parse import urlparse

BASE = Path(__file__).resolve().parent
REV_PATH = BASE / "revenue_ledger.csv"
EXP_PATH = BASE / "expense_ledger.csv"
OUT_PATH = BASE / "monthly_sde_rollup.csv"

Q2 = Decimal("0.01")
ZERO = Decimal("0.00")
ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
VENTURE_ALIASES = {"cash_engine": "happel_digital", "estatescout": "parcelmark", "artex_ma_systems": "artex_deal_systems"}
KNOWN_VENTURES = {"happel_digital", "parcelmark", "deadstock", "artex_deal_systems", "amazon_fba_private_label", "shared_ops"}
VALID_REV_TYPES = {
    "deposit_unearned", "setup_one_time", "retainer_recurring", "upsell",
    "refund", "retainer_refund", "chargeback", "retainer_chargeback",
}
POSITIVE_REV_TYPES = {"deposit_unearned", "setup_one_time", "retainer_recurring", "upsell"}
NEGATIVE_REV_TYPES = {"refund", "retainer_refund", "chargeback", "retainer_chargeback"}
NON_ADDBACK_CATEGORIES = {"hosting", "domain", "payment_processing", "cogs", "stripe_fee", "twilio", "api_usage"}


def norm_venture(raw: str, row_label: str, errors: list[str]) -> str:
    v = (raw or "").strip().lower()
    v = VENTURE_ALIASES.get(v, v)
    if not v or v not in KNOWN_VENTURES:
        errors.append(f"{row_label}: unknown/blank venture '{raw.strip()}' (allowed: {sorted(KNOWN_VENTURES)})")
        return ""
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


def proof_is_valid(ref: str) -> bool:
    s = (ref or "").strip()
    if not s:
        return False
    if s.startswith("https://"):
        parsed = urlparse(s)
        return bool(parsed.netloc and "." in parsed.netloc and parsed.path and parsed.path != "/")
    return Path(s).is_file()


def q2(val: Decimal) -> Decimal:
    return val.quantize(Q2, rounding=ROUND_HALF_UP)


def pct(num: Decimal, den: Decimal) -> str:
    if den <= ZERO:
        return "0.00"
    return str(q2((num / den) * Decimal("100")))


def run_rollup(rev_path: Path = REV_PATH, exp_path: Path = EXP_PATH, out_path: Path = OUT_PATH) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []
    if not rev_path.exists():
        errors.append(f"Missing required ledger: {rev_path}")
    if not exp_path.exists():
        errors.append(f"Missing required ledger: {exp_path}")
    if errors:
        return errors, warnings

    buckets = defaultdict(lambda: {
        "gross_rev": ZERO, "unearned_advances": ZERO, "rec_rev": ZERO, "proc_fees": ZERO,
        "cogs": ZERO, "opex": ZERO, "addbacks": ZERO, "client_rev": defaultdict(lambda: ZERO),
        "total_rows": 0, "reconciled_rows": 0, "missing_proof": False, "has_warning": False,
    })

    seen_txn_ids: set[str] = set()
    seen_positive_invoices: set[tuple[str, str]] = set()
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
            venture = norm_venture(row.get("venture", ""), label, errors)
            client_id = (row.get("client_id") or "").strip()
            if not client_id:
                errors.append(f"{label}: client_id must be non-blank")

            rev_type = (row.get("revenue_type") or "").strip().lower()
            if rev_type not in VALID_REV_TYPES:
                errors.append(f"{label}: invalid revenue_type '{rev_type}' (allowed: {sorted(VALID_REV_TYPES)})")

            inv_id = (row.get("invoice_id") or "").strip()
            if inv_id and rev_type in POSITIVE_REV_TYPES:
                key = (inv_id, rev_type)
                if key in seen_positive_invoices:
                    errors.append(f"{label}: duplicate positive invoice_id '{inv_id}' for {rev_type}")
                else:
                    seen_positive_invoices.add(key)

            gross = parse_decimal(row.get("gross_amount_usd", ""), "gross_amount_usd", label, errors)
            fee = parse_decimal(row.get("processor_fee_usd", ""), "processor_fee_usd", label, errors)
            net = parse_decimal(row.get("net_cash_usd", ""), "net_cash_usd", label, errors)

            if rev_type in NEGATIVE_REV_TYPES and gross >= ZERO:
                errors.append(f"{label}: {rev_type} must have negative gross_amount_usd (got {gross})")
            if rev_type in POSITIVE_REV_TYPES and gross <= ZERO:
                errors.append(f"{label}: {rev_type} must have positive gross_amount_usd (got {gross})")
            if fee < ZERO:
                errors.append(f"{label}: processor_fee_usd cannot be negative ({fee})")

            expected_net = gross - fee
            if abs(net - expected_net) > Q2:
                errors.append(f"{label}: net_cash_usd ({net}) != gross - fee ({expected_net})")

            if not iso_date or not venture:
                continue

            b = buckets[(iso_date[:7], venture)]
            if venture == "happel_digital":
                if rev_type in ("deposit_unearned", "setup_one_time") and gross < Decimal("750.00"):
                    warnings.append(f"PRICING_FLOOR_WARNING {label}: {rev_type} ${gross} < $750.00 (50% of $1,500 floor)")
                    b["has_warning"] = True
                if rev_type == "retainer_recurring" and gross < Decimal("90.00"):
                    warnings.append(f"PRICING_FLOOR_WARNING {label}: retainer_recurring ${gross} < $90.00 Care Plan floor")
                    b["has_warning"] = True

            # Separate gross unearned customer advances from earned revenue/SDE
            if rev_type == "deposit_unearned":
                b["unearned_advances"] += gross
                b["proc_fees"] += fee
            else:
                b["gross_rev"] += gross
                b["proc_fees"] += fee
                if rev_type == "retainer_recurring":
                    b["rec_rev"] += gross
                elif rev_type in ("retainer_refund", "retainer_chargeback"):
                    b["rec_rev"] += gross  # negative decrement
                b["client_rev"][client_id] += gross

            b["total_rows"] += 1
            reconciled = (row.get("bank_reconciled") or "").strip().lower() == "true"
            has_proof = proof_is_valid(row.get("source_ref", ""))
            if reconciled and has_proof:
                b["reconciled_rows"] += 1
            if not has_proof:
                b["missing_proof"] = True

    seen_exp_ids: set[str] = set()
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
            venture = norm_venture(row.get("venture", ""), label, errors)
            amt = parse_decimal(row.get("amount_usd", ""), "amount_usd", label, errors)
            if amt <= ZERO:
                errors.append(f"{label}: expense amount_usd must be > 0 (got {amt}; prevents phantom SDE)")
            if not iso_date or not venture:
                continue

            b = buckets[(iso_date[:7], venture)]
            is_cogs = (row.get("is_cogs") or "").strip().lower() == "true"
            category = (row.get("category") or "").strip().lower()
            if is_cogs:
                b["cogs"] += amt
            else:
                b["opex"] += amt
            eligible = (row.get("sde_addback_eligible") or "").strip().lower() == "true"
            has_rationale = bool((row.get("addback_rationale") or "").strip())
            has_proof = proof_is_valid(row.get("receipt_ref", ""))
            if eligible:
                if is_cogs or category in NON_ADDBACK_CATEGORIES:
                    errors.append(f"{label}: operating COGS/category '{category}' cannot be marked sde_addback_eligible")
                elif has_rationale and has_proof:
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
        "month", "venture", "gross_revenue", "unearned_advances", "recurring_revenue", "recurring_pct",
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
                unearned = q2(b["unearned_advances"])
                rec_rev = q2(max(ZERO, min(b["rec_rev"], gross_rev))) if gross_rev > ZERO else ZERO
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
                status = "VERIFIED" if (
                    b["total_rows"] > 0
                    and b["reconciled_rows"] == b["total_rows"]
                    and not b["missing_proof"]
                    and not b["has_warning"]
                ) else "INCOMPLETE"
                writer.writerow({
                    "month": month, "venture": venture,
                    "gross_revenue": str(gross_rev), "unearned_advances": str(unearned),
                    "recurring_revenue": str(rec_rev), "recurring_pct": pct(rec_rev, gross_rev),
                    "cogs": str(cogs), "gross_profit": str(gp),
                    "gross_margin_pct": pct(gp, gross_rev), "operating_expenses": str(opex),
                    "net_operating_income": str(noi), "verified_addbacks": str(addbacks),
                    "sde": str(sde), "sde_margin_pct": pct(sde, gross_rev),
                    "top_client_share_pct": str(top_share), "concentration_flag": conc_flag,
                    "reconciled_pct": rec_pct, "audit_status": status,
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
