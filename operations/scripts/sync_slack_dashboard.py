#!/usr/bin/env python3
"""Render the canonical Happel Digital / ARTEX Data Slack Pipeline Dashboard.

Reads directly from:
  - /workspace/operations/pipeline/leads.csv (validated against SCHEMA.md)
  - /workspace/operations/finance/revenue_ledger.csv
  - /workspace/operations/finance/expense_ledger.csv

Outputs deterministic Canvas-flavored Markdown (--format canvas) or Slack
channel Markdown (--format message) for #sales-pipeline (C0D00RDE77G).
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import hashlib
import json
import subprocess
import sys
from collections import Counter
from decimal import Decimal
from pathlib import Path

LEADS_CSV = Path("/workspace/operations/pipeline/leads.csv")
FINANCE_DIR = Path("/workspace/operations/finance")
REVENUE_CSV = FINANCE_DIR / "revenue_ledger.csv"
EXPENSE_CSV = FINANCE_DIR / "expense_ledger.csv"
PIPELINE_CLI = Path("/workspace/operations/scripts/pipeline.py")
STATE_FILE = Path("/workspace/operations/pipeline/slack_dashboard_state.json")

STAGE_ORDER = [
    "won",
    "proposal_sent",
    "call_booked",
    "replied",
    "outreach_sent",
    "draft_ready",
    "demo_ready",
    "demo_requested",
    "researched",
    "new",
    "lost",
    "disqualified",
]

TIER_ORDER = {"P1": 0, "P2": 1, "P3": 2, "unranked": 3}

STAGE_LABELS = {
    "won": "Won",
    "proposal_sent": "Proposal Sent",
    "call_booked": "Call Booked",
    "replied": "Replied",
    "outreach_sent": "Outreach Sent",
    "draft_ready": "Draft Ready",
    "demo_ready": "Demo Ready",
    "demo_requested": "Demo Requested",
    "researched": "Researched",
    "new": "New",
    "lost": "Lost",
    "disqualified": "Disqualified",
}


def fmt_cents(cents: int) -> str:
    d = Decimal(cents) / Decimal(100)
    if d == d.to_integral_value():
        return f"${int(d):,}"
    return f"${d:,.2f}"


def fmt_decimal_dollars(val: Decimal) -> str:
    if val == val.to_integral_value():
        return f"${int(val):,}"
    return f"${val:,.2f}"


def escape_cell(text: str) -> str:
    cleaned = (text or "").replace("\n", " ").replace("\r", " ").strip()
    cleaned = cleaned.replace("|", "\\|")
    if cleaned and cleaned[0] in ("#", ">", "-", "+", "*"):
        cleaned = "\\" + cleaned
    return cleaned


def load_leads() -> list[dict[str, str]]:
    res = subprocess.run(
        [sys.executable, str(PIPELINE_CLI), "validate"],
        capture_output=True,
        text=True,
    )
    if res.returncode != 0:
        raise RuntimeError(f"Pipeline validation failed:\n{res.stderr or res.stdout}")
    with LEADS_CSV.open("r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def load_finance_summary() -> dict[str, Decimal | int]:
    rev_total = Decimal("0")
    rev_rows = 0
    if REVENUE_CSV.exists():
        with REVENUE_CSV.open("r", encoding="utf-8", newline="") as f:
            for row in csv.DictReader(f):
                amt = (row.get("amount_usd") or row.get("amount") or "").strip()
                if amt:
                    rev_total += Decimal(amt)
                    rev_rows += 1

    exp_total = Decimal("0")
    exp_rows = 0
    if EXPENSE_CSV.exists():
        with EXPENSE_CSV.open("r", encoding="utf-8", newline="") as f:
            for row in csv.DictReader(f):
                amt = (row.get("amount_usd") or row.get("amount") or "").strip()
                if amt:
                    exp_total += Decimal(amt)
                    exp_rows += 1

    return {
        "rev_total": rev_total,
        "rev_rows": rev_rows,
        "exp_total": exp_total,
        "exp_rows": exp_rows,
        "net_total": rev_total - exp_total,
    }


def sort_leads(rows: list[dict[str, str]]) -> list[dict[str, str]]:
    stage_idx = {s: i for i, s in enumerate(STAGE_ORDER)}
    return sorted(
        rows,
        key=lambda r: (
            stage_idx.get(r.get("stage", ""), 99),
            TIER_ORDER.get(r.get("priority_tier", "unranked"), 9),
            -(int(r["est_setup_fee_cents"]) if r.get("est_setup_fee_cents", "").isdigit() else 0),
            r.get("business_name", ""),
        ),
    )


def render_canvas_markdown(rows: list[dict[str, str]], fin: dict[str, Decimal | int]) -> str:
    now_local = dt.datetime.now().strftime("%Y-%m-%d %I:%M %p EST")
    today_iso = dt.datetime.now().strftime("%Y-%m-%d")

    active_rows = [r for r in rows if r.get("stage") not in ("lost", "disqualified")]
    won_rows = [r for r in rows if r.get("stage") == "won"]
    live_demos = [r for r in active_rows if r.get("demo_status") == "live"]
    draft_ready = [r for r in active_rows if r.get("stage") == "draft_ready"]
    demo_req = [r for r in active_rows if r.get("demo_status") == "requested"]

    est_setup = sum(int(r["est_setup_fee_cents"]) for r in active_rows)
    est_mrr = sum(int(r["est_mrr_cents"]) for r in active_rows)
    closed_setup = sum(int(r["closed_setup_fee_cents"]) for r in rows)
    closed_mrr = sum(int(r["closed_mrr_cents"]) for r in rows)

    by_stage = Counter(r["stage"] for r in rows)
    stage_summary = " · ".join(
        f"**{STAGE_LABELS.get(s, s)}:** {by_stage[s]}"
        for s in STAGE_ORDER
        if by_stage[s] > 0
    )

    lines: list[str] = []
    lines.append("::: {.callout}")
    lines.append(
        f"**ARTEX Data — Happel Digital Live Pipeline** · Synced from `/workspace/operations/pipeline/leads.csv` & `/workspace/operations/finance/` · Channel: ![](#C0D00RDE77G) · Last synced: ![](slack_date:{today_iso}) ({now_local})"
    )
    lines.append(":::")
    lines.append("")
    lines.append("## KPI Snapshot")
    lines.append("")
    lines.append("| Metric | Value | Source |")
    lines.append("|---|---|---|")
    lines.append(f"| Active Leads | **{len(active_rows)}** ({len(draft_ready)} draft ready, {len(demo_req)} demo requested) | `leads.csv` |")
    lines.append(f"| Live Spec Demos | **{len(live_demos)}** live | `leads.csv` |")
    lines.append(f"| Estimated Active Pipeline | **{fmt_cents(est_setup)}** setup + **{fmt_cents(est_mrr)}/mo** MRR | `leads.csv` |")
    lines.append(f"| Closed-Won Clients | **{len(won_rows)}** ({fmt_cents(closed_setup)} setup + {fmt_cents(closed_mrr)}/mo MRR) | `leads.csv` |")
    lines.append(
        f"| Verified Ledger Financials | Rev **{fmt_decimal_dollars(fin['rev_total'])}** ({fin['rev_rows']} entries) · Exp **{fmt_decimal_dollars(fin['exp_total'])}** ({fin['exp_rows']} entries) · Net **{fmt_decimal_dollars(fin['net_total'])}** | `operations/finance/` |"
    )
    lines.append("")
    lines.append(f"**Stage Breakdown:** {stage_summary or 'No leads yet'}")
    lines.append("")
    lines.append("## Active Leads & Clients")
    lines.append("")
    lines.append("| Tier | Business | Location | Stage | Demo | Setup / MRR | Owner & Next Action |")
    lines.append("|---|---|---|---|---|---|---|")

    for r in sort_leads(rows):
        tier = escape_cell(r.get("priority_tier", ""))
        biz = escape_cell(r.get("business_name", ""))
        rating = r.get("google_rating", "").strip()
        revs = r.get("review_count", "").strip()
        if rating and revs:
            biz_cell = f"**{biz}**<br>{rating}★ ({revs} rev)"
        else:
            biz_cell = f"**{biz}**"

        loc = ", ".join(p for p in [r.get("city", "").strip(), r.get("state", "").strip()] if p)
        loc_cell = escape_cell(loc) or "—"

        stage_cell = escape_cell(STAGE_LABELS.get(r.get("stage", ""), r.get("stage", "")))

        d_url = r.get("demo_url", "").strip()
        d_status = r.get("demo_status", "").strip()
        if d_url:
            demo_cell = f"[Live Demo]({d_url})"
        elif d_status == "requested":
            demo_cell = "Requested"
        elif d_status == "in_progress":
            demo_cell = "In Progress"
        elif d_status == "broken":
            demo_cell = "Broken"
        else:
            demo_cell = "Not needed"

        if r.get("stage") == "won":
            s_val = fmt_cents(int(r["closed_setup_fee_cents"]))
            m_val = fmt_cents(int(r["closed_mrr_cents"]))
            money_cell = f"**{s_val}** / {m_val}/mo (Closed)"
        else:
            s_val = fmt_cents(int(r["est_setup_fee_cents"]))
            m_val = fmt_cents(int(r["est_mrr_cents"]))
            money_cell = f"{s_val} / {m_val}/mo"

        owner = (r.get("next_action_owner") or "").strip().upper()
        action = escape_cell(r.get("next_action", ""))
        next_cell = f"**{owner}:** {action}" if owner and action else (action or "—")

        lines.append(
            f"| {tier} | {biz_cell} | {loc_cell} | {stage_cell} | {demo_cell} | {money_cell} | {next_cell} |"
        )

    lines.append("")
    lines.append("## Operating Guardrails")
    lines.append("")
    lines.append("- **Two-Stage Spec-Demo Rule:** Pre-call demos use verified public Google basics only (no invented prices/integrations); real photos, exact menu/pricing, booking/POS, custom domain, and the `$90/mo` care retainer go live only after close + deposit.")
    lines.append("- **Single Source of Truth:** Update leads via `python3 /workspace/operations/scripts/pipeline.py upsert` and re-sync this dashboard via `/workspace/operations/scripts/sync_slack_dashboard.py`.")
    lines.append("- **Offsite Backup:** Synced daily to private GitHub repo `wadehapp/Happel-ops`.")

    return "\n".join(lines) + "\n"


def render_message_markdown(rows: list[dict[str, str]], fin: dict[str, Decimal | int]) -> str:
    now_local = dt.datetime.now().strftime("%Y-%m-%d %I:%M %p EST")
    active_rows = [r for r in rows if r.get("stage") not in ("lost", "disqualified")]
    won_rows = [r for r in rows if r.get("stage") == "won"]
    est_setup = sum(int(r["est_setup_fee_cents"]) for r in active_rows)
    est_mrr = sum(int(r["est_mrr_cents"]) for r in active_rows)
    stage_counts = Counter(r.get("stage", "") for r in active_rows)
    stage_summary = " · ".join(
        f"{stage_counts[s]} {STAGE_LABELS.get(s, s)}"
        for s in STAGE_ORDER
        if stage_counts.get(s, 0) > 0
    )

    lines = [
        f"**Systems Manager** — **Happel Digital — Live Client & Pipeline Dashboard** _(synced {now_local})_",
        f"**Active:** {len(active_rows)} leads ({stage_summary}) · **Est. Pipeline:** {fmt_cents(est_setup)} setup + {fmt_cents(est_mrr)}/mo MRR · **Won:** {len(won_rows)} · **Verified Rev:** {fmt_decimal_dollars(fin['rev_total'])}",
        "",
        "| Tier | Business | Stage | Demo | Setup / MRR | Next Action |",
        "|---|---|---|---|---|---|",
    ]
    demo_labels = {"not_needed": "Not needed", "requested": "Requested", "in_progress": "In Progress", "broken": "Broken"}
    MAX_CHARS = 4500
    sorted_rows = sort_leads(rows)
    omitted: list[dict[str, str]] = []
    for idx, r in enumerate(sorted_rows):
        d_url = r.get("demo_url", "").strip()
        demo = f"[Live]({d_url})" if d_url else demo_labels.get(r.get("demo_status", ""), "—")
        money = f"{fmt_cents(int(r['est_setup_fee_cents']))} / {fmt_cents(int(r['est_mrr_cents']))}/mo"
        owner = (r.get("next_action_owner") or "").upper()
        act = escape_cell(r.get("next_action", ""))
        if len(act) > 65:
            act = act[:62].rstrip() + "..."
        row_line = f"| {r['priority_tier']} | {escape_cell(r['business_name'])} | {STAGE_LABELS.get(r['stage'], r['stage'])} | {demo} | {money} | {owner}: {act} |"
        projected = len("\n".join(lines)) + len(row_line) + 260
        if projected > MAX_CHARS:
            omitted = sorted_rows[idx:]
            break
        lines.append(row_line)

    if omitted:
        omitted_tiers = Counter(r.get("priority_tier", "unranked") for r in omitted)
        tier_str = ", ".join(f"{omitted_tiers[t]} {t}" for t in ("P1", "P2", "P3", "unranked") if omitted_tiers.get(t))
        lines.append("")
        lines.append(
            f"_+ {len(omitted)} additional backlog leads ({tier_str}) in `/workspace/operations/pipeline/leads.csv` & [ARTEX Command Center](https://artex-command-center.apps.grok.bot)._"
        )
    return "\n".join(lines) + "\n"


def compute_data_hash(rows: list[dict[str, str]], fin: dict[str, Decimal | int]) -> str:
    payload = {
        "rows": sort_leads(rows),
        "finance": {k: str(v) for k, v in sorted(fin.items())},
    }
    blob = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(blob).hexdigest()


def load_state() -> dict:
    if not STATE_FILE.exists():
        return {}
    try:
        return json.loads(STATE_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def main() -> int:
    parser = argparse.ArgumentParser(description="Render Slack Pipeline Dashboard from SSOT CSVs")
    parser.add_argument("--format", choices=("canvas", "message"), default="canvas")
    parser.add_argument("--output", default="", help="Write rendered Markdown to file path")
    parser.add_argument("--if-changed", action="store_true", help="Only render/output when canonical data_sha256 differs from state file")
    parser.add_argument("--seed-hash", action="store_true", help="Record current canonical data_sha256 in state file without posting")
    parser.add_argument("--save-state", nargs=2, metavar=("CANVAS_ID", "CANVAS_URL"), help="Persist Slack Canvas ID and URL")
    parser.add_argument("--save-message-state", nargs=2, metavar=("MESSAGE_TS", "MESSAGE_LINK"), help="Persist posted Slack message ts, link, and current data_sha256")
    args = parser.parse_args()

    if args.save_state:
        cid, curl = args.save_state
        state = {
            "channel_id": "C0D00RDE77G",
            "channel_name": "#sales-pipeline",
            "canvas_id": cid,
            "canvas_url": curl,
            "updated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        }
        STATE_FILE.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
        print(f"STATE SAVED: {STATE_FILE}")
        return 0

    rows = load_leads()
    fin = load_finance_summary()
    data_hash = compute_data_hash(rows, fin)

    if args.seed_hash:
        state = load_state()
        state["data_sha256"] = data_hash
        STATE_FILE.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
        print(f"HASH SEEDED: {data_hash}")
        return 0

    if args.save_message_state:
        mts, mlink = args.save_message_state
        state = load_state()
        state.update({
            "channel_id": "C0D00RDE77G",
            "channel_name": "#sales-pipeline",
            "mode": "message",
            "message_ts": mts,
            "message_link": mlink,
            "data_sha256": data_hash,
            "updated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        })
        STATE_FILE.write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")
        print(f"MESSAGE STATE SAVED: {STATE_FILE} ({data_hash[:12]})")
        return 0

    if args.if_changed:
        prev = load_state().get("data_sha256", "")
        if prev == data_hash:
            print(f"UNCHANGED: {data_hash}")
            return 0

    rendered = render_canvas_markdown(rows, fin) if args.format == "canvas" else render_message_markdown(rows, fin)

    if args.output:
        Path(args.output).write_text(rendered, encoding="utf-8")
        print(f"RENDERED ({args.format}): {args.output} ({len(rendered)} bytes, {len(rows)} leads, hash={data_hash[:12]})")
    else:
        print(rendered)
    return 0


if __name__ == "__main__":
    sys.exit(main())
