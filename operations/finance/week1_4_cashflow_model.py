#!/usr/bin/env python3
"""ARTEX Data / Happel Digital — Week 1-4 Cashflow Stress-Test & DNS Cutover Gate.

Deterministic Decimal math for:
1. Card (2.9% + $0.30) vs. ACH (0.8%, $5 cap) 50/50 setup collection & 4-5 day ACH float risk.
2. Retainer non-enrollment leak from 3 separate manual Stripe checkouts ($90/mo on $0 Cloudflare).
3. Unearned-deposit cash-lock & 30% monthly net-profit tax reserve.
4. Hard CLI gate blocking DNS cutover until final 50% is SETTLED and $90/mo subscription is ACTIVE.
"""
from __future__ import annotations

import argparse
import json
import sys
from decimal import Decimal, ROUND_HALF_UP

Q = Decimal("0.01")


def r2(val: Decimal) -> Decimal:
    return val.quantize(Q, rounding=ROUND_HALF_UP)


def stripe_card_fee(amount: Decimal) -> Decimal:
    return r2(amount * Decimal("0.029") + Decimal("0.30"))


def stripe_ach_fee(amount: Decimal) -> Decimal:
    return min(r2(amount * Decimal("0.008")), Decimal("5.00"))


def retainer_monthly_net(gross: Decimal = Decimal("90.00")) -> Decimal:
    # 2.9% + $0.30 card + 0.7% Stripe Billing; $0 Cloudflare Pages hosting
    fee = r2(gross * Decimal("0.029") + Decimal("0.30") + gross * Decimal("0.007"))
    return gross - fee  # $86.46


def stress_test_scenarios() -> dict:
    tiers = {
        "starter": Decimal("1500.00"),
        "growth": Decimal("2000.00"),
        "flagship": Decimal("2500.00"),
    }
    ret_net = retainer_monthly_net()
    annual_ret_sde = ret_net * 12  # $1,037.52/yr on $0 Cloudflare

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

    # Week 1-4 realistic 3-client ramp: 1 Starter ($1,500) + 2 Growth ($2,000) = $5,500 setup
    gross_setup_3 = Decimal("5500.00")
    card_fees_3 = stripe_card_fee(Decimal("750.00")) * 2 + stripe_card_fee(Decimal("1000.00")) * 4
    ach_fees_3 = stripe_ach_fee(Decimal("750.00")) * 2 + stripe_ach_fee(Decimal("1000.00")) * 4
    domain_cogs_3 = Decimal("36.00")  # 3 x $12 .com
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


def check_cutover_gate(balance_status: str, sub_status: str) -> tuple[bool, list[str]]:
    reasons: list[str] = []
    if balance_status.lower() != "settled":
        reasons.append(f"Final 50% balance is '{balance_status}' (must be 'settled', not ACH 'processing').")
    if sub_status.lower() != "active":
        reasons.append(f"$90/mo Care Plan subscription is '{sub_status}' (must be 'active').")
    return (len(reasons) == 0, reasons)


def run_self_tests() -> None:
    res = stress_test_scenarios()
    assert res["retainer_monthly_net_usd"] == "86.46"
    assert res["retainer_annual_sde_usd"] == "1037.52"
    assert res["by_tier"]["growth"]["ach_savings_per_close"] == "48.60"
    assert res["week1_4_three_client_case"]["ach_fee_savings_usd"] == "131.30"
    ok1, _ = check_cutover_gate("processing", "active")
    ok2, _ = check_cutover_gate("settled", "incomplete")
    ok3, _ = check_cutover_gate("settled", "active")
    assert not ok1 and not ok2 and ok3


def main() -> int:
    parser = argparse.ArgumentParser(description="Happel Digital Week 1-4 Cashflow Stress-Test & DNS Cutover Gate")
    parser.add_argument("--self-test", action="store_true", help="Run deterministic assertions")
    parser.add_argument("--check-cutover", action="store_true", help="Verify DNS cutover payment gate")
    parser.add_argument("--balance-status", default="processing", help="Final 50% payment status (settled|processing|unpaid)")
    parser.add_argument("--sub-status", default="incomplete", help="$90/mo Stripe subscription status (active|incomplete|missing)")
    args = parser.parse_args()

    if args.self_test:
        run_self_tests()
        print("SELF-TEST PASS: all Decimal cashflow and DNS cutover gate assertions passed.")
        return 0

    if args.check_cutover:
        ok, reasons = check_cutover_gate(args.balance_status, args.sub_status)
        if ok:
            print("CUTOVER GATE PASS: final 50% settled + $90/mo Care Plan active.")
            return 0
        print("CUTOVER GATE BLOCKED:")
        for r in reasons:
            print(f" - {r}")
        return 1

    print(json.dumps(stress_test_scenarios(), indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
