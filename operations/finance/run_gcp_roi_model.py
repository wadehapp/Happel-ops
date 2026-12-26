#!/usr/bin/env python3
"""Deterministic Happel Digital $300 GCP credit unit-economics & ROI model.

All money math uses decimal.Decimal. Every input is tagged VERIFIED (public
pricing, source in gcp_credit_roi_model.md) or ASSUMPTION (hypothetical).
Writes /workspace/operations/finance/gcp_roi_model_results.json and prints tables.
Read-only with respect to the ledgers: never touches revenue_ledger.csv / expense_ledger.csv.
"""
import json
from decimal import Decimal, ROUND_HALF_UP, ROUND_CEILING, ROUND_FLOOR, getcontext
from pathlib import Path

getcontext().prec = 40
OUT = Path(__file__).resolve().parent / "gcp_roi_model_results.json"
D = Decimal
Q2 = D("0.01")
Q4 = D("0.0001")
Q6 = D("0.000001")


def q2(x): return x.quantize(Q2, rounding=ROUND_HALF_UP)
def q4(x): return x.quantize(Q4, rounding=ROUND_HALF_UP)
def q6(x): return x.quantize(Q6, rounding=ROUND_HALF_UP)
def ceil_int(x): return int(x.to_integral_value(rounding=ROUND_CEILING))
def floor_int(x): return int(x.to_integral_value(rounding=ROUND_FLOOR))
def pct(x, dp="0.01"): return str((x * 100).quantize(D(dp), rounding=ROUND_HALF_UP))


# ---------------------------------------------------------------- VERIFIED inputs
CREDIT = D("300")                              # GCP Free Trial Welcome credit
PLACES_PER_CALL = D("20")                      # Text Search (New) default/max pageSize
TS_ENT_FREE = D("1000")                        # Text Search Enterprise free calls / month
TS_ENT_CPM = D("35.00")                        # $ per 1,000 calls, first paid tier
TS_PRO_FREE = D("5000")
TS_PRO_CPM = D("32.00")
PD_ENT_FREE = D("1000")                        # Place Details Enterprise free calls / month
PD_ENT_CPM = D("20.00")

# Imagen 3/4 GA endpoints were shut down on Vertex AI June 30, 2026 & Gemini API Aug 17, 2026.
# Replaced by Gemini Nano Banana 2.1 (gemini-nano-banana-2.1): $0.0336/1K std, $0.0168/1K batch, $0.0504/2K std.
IMAGEN = {"Nano Banana 2.1 (1K std)": D("0.0336"), "Nano Banana 2.1 (1K batch)": D("0.0168"),
          "Nano Banana 2.1 (2K std)": D("0.0504"), "Nano Banana 2.1 (4K std)": D("0.1130")}
GEM_FLASH_IN, GEM_FLASH_OUT = D("0.30"), D("2.50")     # Gemini 2.5 Flash $ / 1M tokens
GEM_PRO_IN, GEM_PRO_OUT = D("1.25"), D("10.00")        # Gemini 2.5 Pro $ / 1M tokens (<=200K)
M1 = D("1000000")

STRIPE_PCT, STRIPE_FIXED = D("0.029"), D("0.30")
STRIPE_BILLING_PCT = D("0.007")                # 0.7% of subscription volume
STRIPE_INVOICING_PCT = D("0.004")              # 0.4% per one-time paid invoice (Starter)
STRIPE_ACH_PCT, STRIPE_ACH_CAP = D("0.008"), D("5.00")

HIGGS = {"Starter": D("19"), "Plus": D("59"), "Ultra (3,000 credits)": D("129")}  # monthly list, Oct 2026

SETUP = {"low": D("1500"), "base": D("2000"), "high": D("2500")}
RETAINER = D("90")

# ---------------------------------------------------------------- ASSUMPTIONS (hypothetical)
A_SCORE_IN, A_SCORE_OUT = D("1500"), D("300")        # Gemini 2.5 Flash tokens per verified lead scored
A_COPY_IN, A_COPY_OUT = D("3000"), D("1500")         # Gemini 2.5 Flash tokens per demo (copy)
A_PRO_IN, A_PRO_OUT = D("3000"), D("1000")           # Gemini 2.5 Pro alternative per demo
A_IMAGES_PER_DEMO = D("4")                           # Imagen images per bespoke demo
A_HOSTING_COGS = D("2.00")                           # incremental hosting+domain per retainer client / month
BURN_BANDS = [D("250"), D("500"), D("1000")]

FUNNEL = {
    # stage-to-stage conditional rates (HYPOTHETICAL planning assumptions, not historical)
    "conservative": [D("0.15"), D("0.50"), D("0.90"), D("0.05"), D("0.20")],
    "base":         [D("0.25"), D("0.60"), D("0.95"), D("0.10"), D("0.25")],
    "upside":       [D("0.35"), D("0.75"), D("1.00"), D("0.15"), D("0.35")],
}
STAGES = ["Verified Leads", "Qualified No-Site Targets", "Live Demos Built",
          "Outreach Sent", "Calls Booked", "Closed Clients"]

R = {"meta": {"model": "Happel Digital $300 GCP credit unit economics & ROI",
              "arithmetic": "python decimal.Decimal, ROUND_HALF_UP for money",
              "pricing_checked": "2026-12-25 (America/Detroit)"}}


def card_fee(amount):
    return q2(amount * STRIPE_PCT + STRIPE_FIXED)


def lead_capacity():
    out = {}
    ts_ent_call = TS_ENT_CPM / 1000
    pd_ent_call = PD_ENT_CPM / 1000
    ts_pro_call = TS_PRO_CPM / 1000

    pathA_free_leads = TS_ENT_FREE * PLACES_PER_CALL
    pathA_credit_calls = floor_int(CREDIT / ts_ent_call)
    pathA_credit_spend = D(pathA_credit_calls) * ts_ent_call
    pathA_credit_leads = D(pathA_credit_calls) * PLACES_PER_CALL
    pathB_credit_leads = D(floor_int(CREDIT / pd_ent_call))

    out["paths"] = {
        "A_text_search_enterprise": {
            "calls_free_per_month": str(TS_ENT_FREE),
            "leads_free_per_month": str(pathA_free_leads),
            "cost_per_call_after_free": str(q4(ts_ent_call)),
            "list_cost_per_lead_after_free": str(q6(ts_ent_call / PLACES_PER_CALL)),
            "credit_paid_calls": pathA_credit_calls,
            "credit_spend": str(q2(pathA_credit_spend)),
            "credit_remainder": str((CREDIT - pathA_credit_spend).quantize(D("0.001"))),
            "credit_leads": str(pathA_credit_leads),
        },
        "B_ids_only_plus_details_enterprise": {
            "leads_free_per_month": str(PD_ENT_FREE),
            "cost_per_details_call_after_free": str(q4(pd_ent_call)),
            "credit_leads": str(pathB_credit_leads),
        },
        "C_text_search_pro_plus_details_enterprise": {
            "text_search_pro_free_calls": str(TS_PRO_FREE),
            "text_search_pro_cost_per_call": str(q4(ts_pro_call)),
            "details_enterprise_free": str(PD_ENT_FREE),
            "binding_free_leads_per_month": str(PD_ENT_FREE),
            "credit_leads_upper_bound": str(pathB_credit_leads),
        },
    }
    for months in (3, 4):
        free_total = pathA_free_leads * months
        out["window_" + str(months) + "_calendar_months"] = {
            "free_tier_leads": str(free_total),
            "credit_leads": str(pathA_credit_leads),
            "total_leads": str(free_total + pathA_credit_leads),
        }
    out["vertex_fundable_by_300_credit"] = False
    return out


def unit_costs():
    score = (A_SCORE_IN * GEM_FLASH_IN + A_SCORE_OUT * GEM_FLASH_OUT) / M1
    copy = (A_COPY_IN * GEM_FLASH_IN + A_COPY_OUT * GEM_FLASH_OUT) / M1
    pro = (A_PRO_IN * GEM_PRO_IN + A_PRO_OUT * GEM_PRO_OUT) / M1
    imgs_fast = A_IMAGES_PER_DEMO * IMAGEN["Nano Banana 2.1 (1K std)"]
    imgs_std = A_IMAGES_PER_DEMO * IMAGEN["Nano Banana 2.1 (2K std)"]
    places_list = (TS_ENT_CPM / 1000) / PLACES_PER_CALL
    return {
        "places_list_cost_per_lead_pathA": places_list,
        "gemini_flash_scoring_per_lead": score,
        "gemini_flash_copy_per_demo": copy,
        "gemini_pro_alt_per_demo": pro,
        "imagen4_fast_per_demo": imgs_fast,
        "imagen4_std_per_demo": imgs_std,
        "demo_variable_cost_flash_fast": copy + imgs_fast,
        "lead_variable_cost_list": places_list + score,
    }


def stripe_tables():
    out = {"setup": {}, "retainer": {}}
    for k, amt in SETUP.items():
        pl = card_fee(amt)
        inv = q2(amt * STRIPE_INVOICING_PCT)
        ach = min(q2(amt * STRIPE_ACH_PCT), STRIPE_ACH_CAP)
        half = amt / 2
        dep = card_fee(half)
        out["setup"][k] = {
            "gross": str(q2(amt)),
            "payment_link_card_fee": str(pl),
            "payment_link_net": str(q2(amt - pl)),
            "invoice_starter_fee_addon": str(inv),
            "invoice_total_fee": str(q2(pl + inv)),
            "invoice_net": str(q2(amt - pl - inv)),
            "ach_fee": str(ach),
            "ach_net": str(q2(amt - ach)),
            "half_amount": str(q2(half)),
            "half_card_fee_each": str(dep),
            "split_50_50_total_card_fee": str(q2(dep * 2)),
            "split_50_50_net": str(q2(amt - dep * 2)),
        }
    c = card_fee(RETAINER)
    b = q2(RETAINER * STRIPE_BILLING_PCT)
    ach = min(q2(RETAINER * STRIPE_ACH_PCT), STRIPE_ACH_CAP)
    out["retainer"] = {
        "gross": str(q2(RETAINER)),
        "card_fee": str(c),
        "billing_fee": str(b),
        "subscription_total_fee": str(q2(c + b)),
        "subscription_net": str(q2(RETAINER - c - b)),
        "ach_fee_no_billing": str(ach),
        "annual_gross": str(q2(RETAINER * 12)),
        "annual_subscription_fee": str(q2((c + b) * 12)),
        "annual_net": str(q2((RETAINER - c - b) * 12)),
    }
    return out


def retainer_net_monthly():
    return RETAINER - card_fee(RETAINER) - q2(RETAINER * STRIPE_BILLING_PCT)


def setup_net_payment_link(amt):
    return amt - card_fee(amt)


def funnel(uc):
    out = {}
    demo_cost = uc["demo_variable_cost_flash_fast"]
    lead_cost_list = uc["lead_variable_cost_list"]
    lead_cost_cash_credit = uc["gemini_flash_scoring_per_lead"]
    rnet = retainer_net_monthly()
    for name, rates in FUNNEL.items():
        counts = [D(1)]
        for r in rates:
            counts.append(counts[-1] * r)
        closed = counts[-1]
        demos = counts[2]
        leads_per_close = D(1) / closed
        demos_per_close = demos / closed
        outreach_per_close = counts[3] / closed
        calls_per_close = counts[4] / closed
        cost_list = leads_per_close * lead_cost_list + demos_per_close * demo_cost
        cost_credit_cash = leads_per_close * lead_cost_cash_credit + demos_per_close * demo_cost
        scen = {
            "rates": {STAGES[i] + " -> " + STAGES[i + 1]: pct(r) + "%" for i, r in enumerate(rates)},
            "overall_verified_to_closed_pct": pct(closed, "0.0001") + "%",
            "verified_leads_per_closed_client": str(q2(leads_per_close)),
            "demos_built_per_closed_client": str(q2(demos_per_close)),
            "outreach_sent_per_closed_client": str(q2(outreach_per_close)),
            "calls_booked_per_closed_client": str(q2(calls_per_close)),
            "cac_list_price_economic": str(q2(cost_list)),
            "cac_cash_credit_window_and_within_free_tier": str(q2(cost_credit_cash)),
            "cac_cash_steady_state_above_free_tier": str(q2(cost_list)),
            "per_setup_price": {},
        }
        window_leads = TS_ENT_FREE * PLACES_PER_CALL * 3 + D(floor_int(CREDIT / (TS_ENT_CPM / 1000))) * PLACES_PER_CALL
        scen["expected_closes_from_3mo_window_capacity"] = str(q2(window_leads * closed))
        scen["expected_closes_per_month_from_free_tier_only"] = str(q2(TS_ENT_FREE * PLACES_PER_CALL * closed))
        for k, amt in SETUP.items():
            snet = setup_net_payment_link(amt)
            cac = cost_credit_cash
            payback_ret_only = cac / rnet
            gm_setup = (snet - cac) / amt
            yr1_rev = amt + RETAINER * 12
            yr1_cost = cac + (RETAINER - rnet) * 12 + A_HOSTING_COGS * 12
            scen["per_setup_price"][k] = {
                "setup_gross": str(q2(amt)),
                "setup_net_payment_link": str(q2(snet)),
                "setup_net_minus_cash_cac": str(q2(snet - cac)),
                "setup_gross_margin_after_cac_pct": pct(gm_setup) + "%",
                "payback_months_on_retainer_only": str(q2(payback_ret_only)),
                "payback_on_setup_plus_retainer": "Immediate at deposit: setup net exceeds cash CAC" if snet > cac else "Not covered by setup",
                "year1_gross_revenue": str(q2(yr1_rev)),
                "year1_variable_cost_incl_cac_fees_hosting": str(q2(yr1_cost)),
                "year1_contribution": str(q2(yr1_rev - yr1_cost)),
                "year1_contribution_margin_pct": pct((yr1_rev - yr1_cost) / yr1_rev) + "%",
            }
        out[name] = scen
    return out


def self_funding():
    rnet = retainer_net_monthly()
    contrib = rnet - A_HOSTING_COGS
    out = {
        "retainer_net_after_stripe": str(q2(rnet)),
        "assumed_hosting_cogs_per_client_month": str(q2(A_HOSTING_COGS)),
        "retainer_contribution_after_fees_and_hosting": str(q2(contrib)),
        "higgsfield_monthly_list": {k: str(q2(v)) for k, v in HIGGS.items()},
        "bands": {},
        "higgsfield_only": {},
    }
    for b in BURN_BANDS:
        n = ceil_int(b / contrib)
        row = {"active_retainer_clients_needed": n,
               "mrr_gross_at_that_count": str(q2(D(n) * RETAINER))}
        for k, amt in SETUP.items():
            row["monthly_setup_closes_needed_" + k] = ceil_int(b / setup_net_payment_link(amt))
        out["bands"][str(int(b))] = row
    for k, v in HIGGS.items():
        out["higgsfield_only"][k] = ceil_int(v / contrib)
    return out


def exit_compounding():
    rnet = retainer_net_monthly()
    annual_net = (rnet - A_HOSTING_COGS) * 12
    out = {
        "annual_gross_per_client": str(q2(RETAINER * 12)),
        "annual_stripe_fees_per_client": str(q2((RETAINER - rnet) * 12)),
        "annual_hosting_cogs_per_client_assumed": str(q2(A_HOSTING_COGS * 12)),
        "annual_net_sde_contribution_per_client": str(q2(annual_net)),
        "annual_net_before_hosting_per_client": str(q2(rnet * 12)),
        "clients": {},
    }
    for n in (10, 25, 50, 100):
        sde = annual_net * n
        out["clients"][str(n)] = {
            "annual_recurring_gross": str(q2(RETAINER * 12 * n)),
            "ttm_recurring_sde": str(q2(sde)),
            "value_2_5x": str(q2(sde * D("2.5"))),
            "value_3_5x": str(q2(sde * D("3.5"))),
            "value_4_5x": str(q2(sde * D("4.5"))),
            "single_client_share_of_recurring_pct": pct(D(1) / D(n)) + "%",
        }
    return out


def main():
    uc = unit_costs()
    R["lead_capacity"] = lead_capacity()
    R["unit_costs"] = {k: str(q6(v)) for k, v in uc.items()}
    R["stripe"] = stripe_tables()
    R["funnel"] = funnel(uc)
    R["self_funding"] = self_funding()
    R["exit"] = exit_compounding()
    R["assumptions"] = {
        "gemini_flash_scoring_tokens_in_out_per_lead": [str(A_SCORE_IN), str(A_SCORE_OUT)],
        "gemini_flash_copy_tokens_in_out_per_demo": [str(A_COPY_IN), str(A_COPY_OUT)],
        "imagen_images_per_demo": str(A_IMAGES_PER_DEMO),
        "imagen_model_used": "Imagen 4 Fast",
        "hosting_cogs_per_retainer_client_month": str(A_HOSTING_COGS),
        "places_per_text_search_call": str(PLACES_PER_CALL),
        "funnel_rates": {k: [str(x) for x in v] for k, v in FUNNEL.items()},
    }
    OUT.write_text(json.dumps(R, indent=2) + "\n", encoding="utf-8")

    lc = R["lead_capacity"]
    print("== 1. LEAD CAPACITY (Path A: Text Search Enterprise, 20 places/call) ==")
    for k, v in lc["paths"].items():
        print(k, json.dumps(v))
    for k in ("window_3_calendar_months", "window_4_calendar_months"):
        print(k, json.dumps(lc[k]))
    print("vertex fundable by $300 credit:", lc["vertex_fundable_by_300_credit"])
    print("\n== UNIT COSTS ==")
    for k, v in R["unit_costs"].items():
        print(k + ": $" + v)
    print("\n== STRIPE ==")
    print(json.dumps(R["stripe"], indent=1))
    print("\n== 2. FUNNEL & CAC (hypothetical rates) ==")
    for name, s in R["funnel"].items():
        print("-- " + name)
        for k, v in s.items():
            if k != "per_setup_price":
                print("  " + k + ": " + str(v))
        for k, v in s["per_setup_price"].items():
            print("  [" + k + "] " + json.dumps(v))
    print("\n== 3. SELF-FUNDING ==")
    print(json.dumps(R["self_funding"], indent=1))
    print("\n== 4. EXIT COMPOUNDING (hypothetical multiples) ==")
    print(json.dumps(R["exit"], indent=1))
    print("\nWrote", OUT)


if __name__ == "__main__":
    main()
