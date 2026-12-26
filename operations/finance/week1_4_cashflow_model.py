#!/usr/bin/env python3
"""ARTEX Data / Happel Digital — Hardened Week 1-4 Cashflow Stress-Test, Chargeback Shock & 5-Gate DNS Cutover."""
from __future__ import annotations

import argparse
import json
import sys
from decimal import Decimal, ROUND_HALF_UP

Q = Decimal("0.01")
MIN_SETUP_FLOOR = Decimal("1500.00")
STRIPE_DISPUTE_FEE = Decimal("15.00")


def r2(val: Decimal) -> Decimal:
    return val.quantize(Q, rounding=ROUND_HALF_UP)


def stripe_card_fee(amount: Decimal) -> Decimal:
    return r2(amount * Decimal("0.029") + Decimal("0.30"))


def stripe_ach_fee(amount: Decimal) -> Decimal:
    return min(r2(amount * Decimal("0.008")), Decimal("5.00"))


def retainer_monthly_net(gross: Decimal = Decimal("90.00")) -> Decimal:
    fee = r2(gross * Decimal("0.029") + Decimal("0.30") + gross * Decimal("0.007"))
    return gross - fee  # $86.46


def stress_test_scenarios() -> dict:
    tiers = {
        "starter": Decimal("1500.00"),
        "growth": Decimal("2000.00"),
        "flagship": Decimal("2500.00"),
    }
    ret_net = retainer_monthly_net()
    annual_ret_sde = ret_net * 12

    tier_rows = {}
    for name, setup in tiers.items():
        half = setup / 2
        card_5050_fee = stripe_card_fee(half) * 2
        ach_5050_fee = stripe_ach_fee(half) * 2
        tier_rows[name] = {
            "setup_gross": str(setup),
            "card_5050_fee": str(card_5050_fee),
            "ach_5050_fee": str(ach_5050_fee),
            "ach_savings_per_close": str(card_5050_fee - ach_5050_fee),
            "uncollected_launch_float_if_ach_pending": str(half),
            "retainer_yr1_sde_lost_if_3rd_click_drops": str(annual_ret_sde),
        }

    gross_setup_3 = Decimal("5500.00")
    card_fees_3 = stripe_card_fee(Decimal("750.00")) * 2 + stripe_card_fee(Decimal("1000.00")) * 4
    ach_fees_3 = stripe_ach_fee(Decimal("750.00")) * 2 + stripe_ach_fee(Decimal("1000.00")) * 4
    domain_cogs_3 = Decimal("36.00")
    net_setup_card = gross_setup_3 - card_fees_3 - domain_cogs_3
    net_setup_ach = gross_setup_3 - ach_fees_3 - domain_cogs_3
    tax_reserve_30_card = r2(net_setup_card * Decimal("0.30"))
    tax_reserve_30_ach = r2(net_setup_ach * Decimal("0.30"))

    return {
        "retainer_monthly_net_usd": str(ret_net),
        "retainer_annual_sde_usd": str(annual_ret_sde),
        "by_tier": tier_rows,
        "week1_4_three_client_case": {
            "mix": "1 Starter ($1,500) + 2 Growth ($2,000)",
            "gross_setup_usd": str(gross_setup_3),
            "net_profit_card_usd": str(net_setup_card),
            "net_profit_ach_usd": str(net_setup_ach),
            "ach_fee_savings_usd": str(card_fees_3 - ach_fees_3),
            "tax_reserve_30pct_card_usd": str(tax_reserve_30_card),
            "tax_reserve_30pct_ach_usd": str(tax_reserve_30_ach),
            "spendable_after_tax_card_usd": str(net_setup_card - tax_reserve_30_card),
            "spendable_after_tax_ach_usd": str(net_setup_ach - tax_reserve_30_ach),
            "unearned_deposit_cash_locked_pre_launch_usd": str(gross_setup_3 / 2),
            "annual_sde_lost_at_33pct_3rd_click_retainer_dropoff_usd": str(annual_ret_sde),
        },
    }


def chargeback_shock(setup_gross: Decimal = Decimal("2000.00")) -> dict:
    half = setup_gross / 2
    card_fees = stripe_card_fee(half) * 2
    net_before_tax = setup_gross - card_fees - Decimal("12.00")
    tax_swept = r2(net_before_tax * Decimal("0.30"))
    operating_cash_after_sweep = net_before_tax - tax_swept
    post_shock_operating_cash = operating_cash_after_sweep - setup_gross - STRIPE_DISPUTE_FEE
    return {
        "scenario": f"Full chargeback on ${setup_gross} close after 30% tax sweep",
        "non_refundable_card_fees": str(card_fees),
        "operating_cash_before_shock": str(operating_cash_after_sweep),
        "chargeback_hit_with_15_fee": str(setup_gross + STRIPE_DISPUTE_FEE),
        "operating_cash_after_shock": str(post_shock_operating_cash),
        "recommended_operating_buffer_floor": "1000.00",
    }


def check_cutover_gate(
    balance_status: str,
    sub_status: str,
    deposit_status: str = "settled",
    dispute_status: str = "none",
    setup_gross: Decimal = Decimal("2000.00"),
    wade_discount_approved: bool = False,
) -> tuple[bool, list[str]]:
    reasons: list[str] = []
    if deposit_status.lower() != "settled":
        reasons.append(f"Deposit #1 is '{deposit_status}' (must be 'settled'; blocks ACH return/NSF clawback).")
    if balance_status.lower() != "settled":
        reasons.append(f"Final 50% balance is '{balance_status}' (must be 'settled', not ACH 'processing').")
    if sub_status.lower() != "active":
        reasons.append(f"$90/mo Care Plan subscription is '{sub_status}' (must be 'active').")
    if dispute_status.lower() != "none":
        reasons.append(f"Open dispute/chargeback detected ('{dispute_status}').")
    if setup_gross < MIN_SETUP_FLOOR and not wade_discount_approved:
        reasons.append(f"Setup gross ${setup_gross} violates $1,500.00 floor without --wade-discount-approved.")
    return (len(reasons) == 0, reasons)


def run_self_tests() -> None:
    res = stress_test_scenarios()
    assert res["retainer_monthly_net_usd"] == "86.46"
    assert res["retainer_annual_sde_usd"] == "1037.52"
    assert res["by_tier"]["growth"]["ach_savings_per_close"] == "48.60"
    assert res["week1_4_three_client_case"]["ach_fee_savings_usd"] == "131.30"
    assert not check_cutover_gate("processing", "active")[0]
    assert not check_cutover_gate("settled", "incomplete")[0]
    assert not check_cutover_gate("settled", "active", deposit_status="returned")[0]
    assert not check_cutover_gate("settled", "active", dispute_status="open")[0]
    assert not check_cutover_gate("settled", "active", setup_gross=Decimal("1200.00"))[0]
    assert check_cutover_gate("settled", "active", setup_gross=Decimal("1200.00"), wade_discount_approved=True)[0]
    assert check_cutover_gate("settled", "active")[0]
    assert chargeback_shock()["operating_cash_after_shock"] == "-664.42"


def main() -> int:
    parser = argparse.ArgumentParser(description="Happel Digital Hardened Week 1-4 Cashflow & 5-Gate DNS Cutover")
    parser.add_argument("--self-test", action="store_true")
    parser.add_argument("--shock-test", action="store_true")
    parser.add_argument("--check-cutover", action="store_true")
    parser.add_argument("--deposit-status", default="settled")
    parser.add_argument("--balance-status", default="processing")
    parser.add_argument("--sub-status", default="incomplete")
    parser.add_argument("--dispute-status", default="none")
    parser.add_argument("--setup-gross", default="2000.00")
    parser.add_argument("--wade-discount-approved", action="store_true")
    args = parser.parse_args()

    if args.self_test:
        run_self_tests()
        print("SELF-TEST PASS: all Decimal cashflow, chargeback shock, and 5-gate DNS cutover assertions passed.")
        return 0

    if args.shock_test:
        print(json.dumps(chargeback_shock(Decimal(args.setup_gross)), indent=2))
        return 0

    if args.check_cutover:
        ok, reasons = check_cutover_gate(
            args.balance_status, args.sub_status, args.deposit_status,
            args.dispute_status, Decimal(args.setup_gross), args.wade_discount_approved,
        )
        if ok:
            print("CUTOVER GATE PASS: deposit + balance settled, $90/mo Care Plan active, zero disputes, floor verified.")
            return 0
        print("CUTOVER GATE BLOCKED:")
        for r in reasons:
            print(f" - {r}")
        return 1

    print(json.dumps(stress_test_scenarios(), indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
