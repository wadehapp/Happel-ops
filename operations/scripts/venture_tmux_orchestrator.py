#!/usr/bin/env python3
"""Phone-to-tmux venture orchestrator for ARTEX Data.

Inspired by @ashenbot's TikTok workflow: a single phone-first command layer
starts persistent tmux sessions that run specialized jobs for each venture.

Subcommands: list, plan, launch, status.
Stdlib only. Never calls paid APIs itself. Paid-gated jobs refuse to launch
unless --force-gate is passed or --command supplies an explicit local command.
"""
import argparse
import datetime as dt
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

OPS = Path("/workspace/operations")
GATES_PATH = OPS / "orchestration" / "mrr_unlock_gates.json"
RUNS_DIR = OPS / "orchestration" / "runs"
SESSION_PREFIX = "artex-"

# Map config tool names to box binaries we can actually probe.
TOOL_BINARIES = {
    "tmux": ["tmux"],
    "python3": ["python3"],
    "node": ["node"],
    "ffmpeg": ["ffmpeg"],
    "libreoffice": ["libreoffice", "soffice"],
    "blender": ["blender"],
    "headless chrome": ["google-chrome", "chromium", "chromium-browser"],
}


def die(msg, code=1):
    print("ERROR: " + msg, file=sys.stderr)
    sys.exit(code)


def load_gates():
    if not GATES_PATH.exists():
        die("missing gates file: %s" % GATES_PATH)
    with open(GATES_PATH, encoding="utf-8") as f:
        return json.load(f)


def find_job(gates, venture, job_id):
    ventures = gates.get("ventures", {})
    if venture not in ventures:
        die("unknown venture '%s'. Choose one of: %s" % (venture, ", ".join(ventures)))
    v = ventures[venture]
    for job in v.get("jobs", []):
        if job.get("job_id") == job_id:
            return v, job
    die("unknown job '%s' for venture '%s'. Choose one of: %s" % (
        job_id, venture, ", ".join(j["job_id"] for j in v.get("jobs", []))))


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def now_local():
    return dt.datetime.now().astimezone()


def probe_tool(name):
    key = name.lower()
    bins = TOOL_BINARIES.get(key)
    if bins is None:
        # Unknown or external tool (plugins, APIs, POS access): cannot verify locally.
        return None
    for b in bins:
        if shutil.which(b):
            return True
    return False


def tool_readiness(job):
    rows = []
    for t in job.get("required_tools", []):
        state = probe_tool(t)
        label = "ready" if state is True else ("missing" if state is False else "external or unverified")
        rows.append((t, label))
    return rows


def gate_summary(v, job):
    gate_open = bool(v.get("gate_open", False))
    paid = bool(job.get("paid_gated", False))
    if not paid:
        return "local job: runs on free box or local tooling, no paid API spend"
    if gate_open:
        return "paid-gated job: MRR gate OPEN"
    return "paid-gated job: MRR gate CLOSED (%s)" % v.get("unlock_trigger", "")


def macbook_script(run_id, session, venture, job, prompt, mac):

    lines = [
        "#!/usr/bin/env bash",
        "# macOS tmux launch script for run %s" % run_id,
        "# Target machine: %s (%s)" % (mac.get("label", "MacBook Pro"), mac.get("machine_id", "")),
        "# Run this on the MacBook Pro only when it is awake and online, and only after the MRR gate allows paid tools.",
        "# It starts a detached tmux session and logs output to session.log in the run folder.",
        "set -euo pipefail",
        'if ! command -v tmux >/dev/null 2>&1; then echo "tmux not installed on this Mac. Install with: brew install tmux" >&2; exit 1; fi',
        'RUN_DIR="$HOME/artex-orchestration/%s"' % run_id,
        'mkdir -p "$RUN_DIR"',
        "cat > \"$RUN_DIR/prompt.md\" <<'ARTEX_PROMPT_EOF'",
        prompt,
        "ARTEX_PROMPT_EOF",
        'SESSION="%s"' % session,
        'if tmux has-session -t "$SESSION" 2>/dev/null; then echo "session $SESSION already exists"; exit 1; fi',
        "# Replace the placeholder below with the real runner (for example a Blender Python script) when the job is built.",
        "tmux new-session -d -s \"$SESSION\" \"cd \\\"$RUN_DIR\\\" && { echo \\\"[%s] %s / %s prepared on MacBook\\\"; echo \\\"Prompt:\\\"; cat prompt.md; echo \\\"Placeholder runner: attach the real %s command here.\\\"; } 2>&1 | tee -a session.log\"" % (run_id, venture, job["job_id"], job.get("runner", "job")),
        'echo "Started $SESSION. Attach: tmux attach -t $SESSION"',
        'echo "Log: $RUN_DIR/session.log"',
    ]

    return "\n".join(lines) + "\n"


def box_run_script(run_id, command):
    return "\n".join([
        "#!/usr/bin/env bash",
        "# Box runner for %s. Output is captured to session.log by the orchestrator." % run_id,
        "set -uo pipefail",
        'cd "$(dirname "$0")"',
        command,
        "code=$?",
        'echo "exit_code=$code"',
        'echo "$code" > exit_code',
        "exit $code",
        "",
    ])


def write_run_folder(gates, venture, v, job, prompt, target, command=None, kind="plan"):
    ts = now_local()
    stamp = ts.strftime("%Y%m%d-%H%M%S")
    base = "%s-%s-%s" % (slug(venture), slug(job["job_id"]), stamp)
    run_id = base
    n = 1
    while (RUNS_DIR / run_id).exists():
        n += 1
        run_id = "%s-%d" % (base, n)
    run_dir = RUNS_DIR / run_id
    run_dir.mkdir(parents=True)
    session = "%s%s-%s" % (SESSION_PREFIX, slug(venture), slug(job["job_id"]) + "-" + stamp)

    (run_dir / "prompt.md").write_text(
        "# Orchestration prompt\n\n"
        "- run_id: %s\n- venture: %s\n- job: %s\n- target: %s\n- created: %s\n\n"
        "## Prompt\n\n%s\n" % (run_id, venture, job["job_id"], target, ts.isoformat(timespec="seconds"), prompt),
        encoding="utf-8",
    )

    readiness = tool_readiness(job)
    manifest = {
        "run_id": run_id,
        "kind": kind,
        "created_local": ts.isoformat(timespec="seconds"),
        "venture": venture,
        "venture_name": v.get("name"),
        "venture_status": v.get("status"),
        "job_id": job["job_id"],
        "job_target_default": job.get("target"),
        "target": target,
        "runner": job.get("runner"),
        "paid_gated": bool(job.get("paid_gated", False)),
        "gate_open": bool(v.get("gate_open", False)),
        "gate": gate_summary(v, job),
        "unlock_trigger": v.get("unlock_trigger"),
        "required_tools": [{"tool": t, "state": s} for t, s in readiness],
        "inputs": job.get("inputs", []),
        "outputs": job.get("outputs", []),
        "description": job.get("description"),
        "prompt": prompt,
        "command": command,
        "tmux_session": session,
        "paid_apis_called": False,
    }
    (run_dir / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    default_cmd = (
        'echo "Prepared run %s (%s / %s). No paid API called."\n'
        'echo "Prompt:"\n'
        "cat prompt.md"
    ) % (run_id, venture, job["job_id"])
    run_sh = run_dir / "run.sh"
    run_sh.write_text(box_run_script(run_id, command if command else default_cmd), encoding="utf-8")
    run_sh.chmod(0o755)

    mac_path = None
    if target == "macbook":
        mac_path = run_dir / "macbook_tmux_launch.sh"
        mac_path.write_text(
            macbook_script(run_id, session, venture, job, prompt, gates.get("macbook", {})),
            encoding="utf-8",
        )
        mac_path.chmod(0o755)
    return run_id, run_dir, session, manifest, mac_path


def print_plan(run_id, run_dir, session, manifest, mac_path):
    print("Run planned: %s" % run_id)
    print("  folder:   %s" % run_dir)
    print("  venture:  %s (%s)" % (manifest["venture"], manifest["venture_status"]))
    print("  job:      %s" % manifest["job_id"])
    print("  target:   %s (job default: %s)" % (manifest["target"], manifest["job_target_default"]))
    print("  runner:   %s" % manifest["runner"])
    print("  gate:     %s" % manifest["gate"])
    print("  tools:")
    for t in manifest["required_tools"]:
        print("    - %s: %s" % (t["tool"], t["state"]))
    print("  inputs:   %s" % "; ".join(manifest["inputs"]))
    print("  outputs:  %s" % "; ".join(manifest["outputs"]))
    print("  files:    prompt.md, manifest.json, run.sh%s" % (", macbook_tmux_launch.sh" if mac_path else ""))
    if mac_path:
        print("  macbook:  %s is ready to copy to and run on the MacBook Pro once it is online." % mac_path)
    print("  session name reserved: %s" % session)
    print("  nothing was executed. Paid APIs called: no.")


def cmd_list(args):
    gates = load_gates()
    print("ARTEX Data venture orchestration: MRR unlock gates")
    print("Funding rule: %s" % gates.get("funding_rule", ""))
    print("")
    for key, v in gates.get("ventures", {}).items():
        print("%s (%s)" % (key, v.get("name")))
        print("  status:    %s | gate_open: %s" % (v.get("status"), str(bool(v.get("gate_open"))).lower()))
        print("  unlock:    %s" % v.get("unlock_trigger"))
        print("  free box:  %s" % "; ".join(v.get("free_box_capabilities", [])))
        print("  paid/MRR:  %s" % "; ".join(v.get("paid_tools_funded_by_mrr", [])))
        print("  jobs:")
        for j in v.get("jobs", []):
            print("    - %s [target=%s, runner=%s, paid_gated=%s]" % (
                j["job_id"], j.get("target"), j.get("runner"), str(bool(j.get("paid_gated"))).lower()))
            print("      %s" % j.get("description"))
        print("")


def cmd_plan(args):
    gates = load_gates()
    v, job = find_job(gates, args.venture, args.job)
    target = args.target or job.get("target", "box")
    res = write_run_folder(gates, args.venture, v, job, args.prompt, target, kind="plan")
    print_plan(*res)


def tmux(*a):
    return subprocess.run(["tmux", *a], capture_output=True, text=True)


def cmd_launch(args):
    if not shutil.which("tmux"):
        die("tmux is not installed on this box")
    gates = load_gates()
    v, job = find_job(gates, args.venture, args.job)
    paid = bool(job.get("paid_gated", False))
    gate_open = bool(v.get("gate_open", False))
    explicit_command = args.command is not None
    if paid and not gate_open and not args.force_gate and not explicit_command:
        print("REFUSED: %s / %s is paid-gated and the MRR gate is closed." % (args.venture, args.job))
        print("  unlock trigger: %s" % v.get("unlock_trigger"))
        print("  options: use 'plan' to prepare the run folder, pass --command for a dry or local run, or pass --force-gate only with Wade's approval.")
        sys.exit(2)
    target = job.get("target", "box")
    run_id, run_dir, session, manifest, mac_path = write_run_folder(
        gates, args.venture, v, job, args.prompt, target, command=args.command, kind="launch")

    mode = "job default runner (preparation only, no paid API)"
    if explicit_command:
        mode = "explicit local command"
    elif args.force_gate:
        mode = "force-gate preparation run (no paid API called by orchestrator)"
    manifest["launch_mode"] = mode
    manifest["force_gate"] = bool(args.force_gate)

    log = run_dir / "session.log"
    inner = "bash %s 2>&1 | tee -a %s" % (shlex.quote(str(run_dir / "run.sh")), shlex.quote(str(log)))
    r = tmux("new-session", "-d", "-s", session, inner)
    if r.returncode != 0:
        die("tmux failed to start session: %s" % r.stderr.strip())
    # Keep the pane after the command exits so attach and capture still work briefly.
    manifest["launched_local"] = now_local().isoformat(timespec="seconds")
    (run_dir / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    print("Launched: %s" % run_id)
    print("  folder:   %s" % run_dir)
    print("  session:  %s" % session)
    print("  mode:     %s" % mode)
    print("  gate:     %s" % manifest["gate"])
    print("  log:      %s" % log)
    print("  attach:   tmux attach -t %s" % session)
    print("  status:   python3 %s status" % Path(__file__).resolve())
    print("  capture:  tmux capture-pane -p -t %s" % session)
    if target == "macbook" and mac_path:
        print("  macbook:  job target is the MacBook Pro. This box session only prepared the run. Mac script: %s" % mac_path)


def list_sessions():
    if not shutil.which("tmux"):
        return []
    r = tmux("list-sessions", "-F", "#{session_name}\t#{session_created}\t#{session_attached}\t#{pane_dead}")
    if r.returncode != 0:
        return []
    out = []
    for line in r.stdout.splitlines():
        parts = line.split("\t")
        if parts and parts[0].startswith(SESSION_PREFIX):
            out.append(parts)
    return out


def cmd_status(args):
    sessions = list_sessions()
    print("Active %s* tmux sessions: %d" % (SESSION_PREFIX, len(sessions)))
    for s in sessions:
        name = s[0]
        created = ""
        if len(s) > 1 and s[1].isdigit():
            created = dt.datetime.fromtimestamp(int(s[1])).astimezone().strftime("%Y-%m-%d %H:%M:%S %Z")
        dead = "finished (pane dead)" if len(s) > 3 and s[3] == "1" else "running"
        print("  - %s | started %s | %s" % (name, created, dead))
    runs = []
    if RUNS_DIR.exists():
        runs = sorted([p for p in RUNS_DIR.iterdir() if p.is_dir()], key=lambda p: p.stat().st_mtime, reverse=True)
    print("Recent runs: %d total" % len(runs))
    for p in runs[: args.limit]:
        info = {}
        try:
            info = json.loads((p / "manifest.json").read_text(encoding="utf-8"))
        except Exception:
            pass
        exit_code = ""
        ec = p / "exit_code"
        if ec.exists():
            exit_code = " exit_code=" + ec.read_text().strip()
        print("  - %s | %s | %s / %s | target=%s%s" % (
            p.name, info.get("kind", "?"), info.get("venture", "?"), info.get("job_id", "?"),
            info.get("target", "?"), exit_code))


def build_parser():
    p = argparse.ArgumentParser(description="Phone-to-tmux venture orchestrator for ARTEX Data.")
    sub = p.add_subparsers(dest="cmd", required=True)

    sub.add_parser("list", help="List ventures, MRR unlock status, and job templates.")

    ventures = ["happel_digital", "amazon_fba", "parcelmark", "deadstock", "artex_deal_systems"]

    pl = sub.add_parser("plan", help="Write a run folder without executing anything.")
    pl.add_argument("--venture", required=True, choices=ventures)
    pl.add_argument("--job", required=True)
    pl.add_argument("--prompt", required=True)
    pl.add_argument("--target", choices=["box", "macbook"])

    la = sub.add_parser("launch", help="Create a run folder and start a named tmux session.")
    la.add_argument("--venture", required=True, choices=ventures)
    la.add_argument("--job", required=True)
    la.add_argument("--prompt", required=True)
    la.add_argument("--command", help="Explicit local shell command to run (dry or local run).")
    la.add_argument("--force-gate", action="store_true", help="Override a closed MRR gate. Only with Wade's approval.")

    st = sub.add_parser("status", help="List active artex-* tmux sessions and recent runs.")
    st.add_argument("--limit", type=int, default=10)
    return p


def main():
    args = build_parser().parse_args()
    {"list": cmd_list, "plan": cmd_plan, "launch": cmd_launch, "status": cmd_status}[args.cmd](args)


if __name__ == "__main__":
    main()
