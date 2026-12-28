# Venture Orchestration Playbook: Phone-to-tmux Multi-Agent Workflows

**Owner:** Wade (ARTEX Data)
**Built:** December 27, 2026 by Executive Assistant (solo build)
**Inspired by:** @ashenbot TikTok remote orchestration demo. Notes: `/workspace/operations/notes/2026-12-27-ashenbot-remote-machine-orchestration.md`

## 1. What this system is
The video shows one idea: the phone is the single command layer. The owner texts a request, and the assistant opens a persistent `tmux` session on a remote machine, writes the detailed prompt for a specialized agent or tool, and launches it (in the video, Blender with the Tripo 3D plugin). The owner never touches a terminal.

This playbook turns that pattern into a reusable ARTEX Data system:

1. **Command layer:** Wade texts a request from his phone, for example "run `sku-3d-render-pack` for SKU X".
2. **Orchestrator:** `/workspace/operations/scripts/venture_tmux_orchestrator.py` looks up the venture and job in `/workspace/operations/orchestration/mrr_unlock_gates.json`, checks the MRR gate and local tool readiness, and writes a run folder.
3. **Worker:** A named `tmux` session (`artex-<venture>-<job>-<timestamp>`) runs the job on the box, or a generated macOS script runs it on Wade's MacBook Pro when that job needs desktop GUI apps.
4. **Record:** Every run keeps `prompt.md`, `manifest.json`, `run.sh`, and `session.log` under `/workspace/operations/orchestration/runs/<run_id>/`.

## 2. Files
| File | Purpose |
|---|---|
| `/workspace/operations/orchestration/mrr_unlock_gates.json` | Venture statuses, MRR unlock triggers, free vs paid tools, and job templates |
| `/workspace/operations/scripts/venture_tmux_orchestrator.py` | CLI: `list`, `plan`, `launch`, `status` (Python stdlib only) |
| `/workspace/operations/orchestration/runs/` | One folder per planned or launched run |
| `/workspace/operations/orchestration/VENTURE_ORCHESTRATION_PLAYBOOK.md` | This playbook |

## 3. How Wade triggers a job from his phone
1. Wade texts the request in plain language, for example "run `sku-3d-render-pack` for SKU X" or "run `parcel-3d-massing` for 123 Main St".
2. Executive Assistant maps it to a venture and job, then runs `plan` first and reports the gate status, target machine, and tool readiness.
3. If the job is local and ungated, or Wade approves a dry run, Executive Assistant runs `launch` and reports the session name and log path.
4. If the job is paid-gated and the MRR gate is closed, the orchestrator refuses to launch. Executive Assistant reports the unlock trigger instead of spending.
5. When the run finishes, Executive Assistant checks `session.log` and the outputs, and visually inspects any rendered images or video frames before calling the deliverable done.

## 4. MRR funding rule
Happel Digital cash and Care Plan MRR funds API tokens, paid seats, and paid agents for every additional venture.

- **Happel Digital Phase 2 trigger:** 3 to 5 active $90/mo Care Plan clients, which is $270 to $450+ MRR. This unlocks Phase 2 retainer creative jobs.
- **Other four ventures:** Amazon FBA Private Label, ParcelMark, Deadstock, and ARTEX Deal Systems are `tabled_mrr_gated`. Their paid tools are funded out of Happel Digital net MRR surplus after Phase 2 is reached and operating costs are covered.
- **Today:** Every `gate_open` flag is `false` because Happel Digital MRR is $0.00 before the Monday Dec 28, 2026 launch. Accountant confirms Care Plan MRR before a gate is flipped, and Wade approves any paid spend.
- **Monday guardrail:** Nothing here changes Monday launch demos, outreach scripts, or live Command Center files.

## 5. Venture jobs and gates
| Venture | Status | Job | Target | Paid-gated | What it produces |
|---|---|---|---|---|---|
| Happel Digital | `active_phase_2_ready` | `retainer-promo-reel` | box | no | Short promo reel or before-and-after social clip with ffmpeg |
| Happel Digital | `active_phase_2_ready` | `retainer-3d-visual` | macbook | yes | 3D menu or product visual from Blender + Tripo |
| Amazon FBA Private Label | `tabled_mrr_gated` | `sku-3d-render-pack` | macbook | yes | 3D product renders, packaging mockups, A+ content shots, short video ad |
| ParcelMark | `tabled_mrr_gated` | `parcel-3d-massing` | macbook | yes | 3D site massing flythrough plus pro-forma sheet from a parcel address |
| Deadstock | `tabled_mrr_gated` | `sku-overnight-pricematch` | box | yes | Overnight SKU normalization and eBay, Amazon, distributor price matching |
| Deadstock | `tabled_mrr_gated` | `pos-local-bridge` | macbook | no | Desktop-only POS export bridged to normalized CSV |
| ARTEX Deal Systems | `tabled_mrr_gated` | `cim-diligence-model` | box | yes | Valuation model, QoE add-back flags, IC memo and deck from a CIM or QuickBooks export |

## 6. Box vs MacBook Pro split
- **Box (24/7, even when the MacBook sleeps):** `tmux` 3.5a, Python 3.13, Node.js, ffmpeg, headless Google Chrome, LibreOffice headless, Grok Build cloud agents. Best for batch jobs, media assembly, modeling, and overnight workers.
- **MacBook Pro (only while awake and online, subject to local-tool approval):** macOS-native GUI apps such as Blender, Keynote, and Figma, plus local CLI agents and desktop-only POS exports. For these jobs the orchestrator writes `macbook_tmux_launch.sh`, which creates `~/artex-orchestration/<run_id>/` on the Mac and starts the named `tmux` session there.
- **Current box gaps:** Blender is not installed on the box, so Blender jobs target the MacBook Pro. Tripo, GIS APIs, and marketplace pricing APIs are external and unverified until funded.

## 7. CLI examples
```bash
# List all ventures, MRR gates, and job templates
python3 /workspace/operations/scripts/venture_tmux_orchestrator.py list

# Plan a job (writes prompt.md, manifest.json, run.sh; executes nothing)
python3 /workspace/operations/scripts/venture_tmux_orchestrator.py plan --venture happel_digital --job retainer-promo-reel --prompt "Promo reel for client X"

# Plan a MacBook job (also writes macbook_tmux_launch.sh)
python3 /workspace/operations/scripts/venture_tmux_orchestrator.py plan --venture amazon_fba --job sku-3d-render-pack --prompt "Render SKU X" --target macbook

# Launch a local ungated job in tmux
python3 /workspace/operations/scripts/venture_tmux_orchestrator.py launch --venture happel_digital --job retainer-promo-reel --prompt "Promo reel for client X"

# Dry or local run of a paid-gated job with an explicit command
python3 /workspace/operations/scripts/venture_tmux_orchestrator.py launch --venture deadstock --job sku-overnight-pricematch --prompt "Normalize store export" --command "echo DRY_RUN_OK"

# Override a closed gate (only with Wade's explicit approval)
python3 /workspace/operations/scripts/venture_tmux_orchestrator.py launch --venture amazon_fba --job sku-3d-render-pack --prompt "Render SKU X" --force-gate

# Check active artex-* sessions and recent runs
python3 /workspace/operations/scripts/venture_tmux_orchestrator.py status
```

## 8. Gate behavior
- `plan` never executes anything and never calls a paid API.
- `launch` refuses a paid-gated job while its venture gate is closed (exit code 2), unless `--command` supplies an explicit local command or `--force-gate` is passed.
- The orchestrator itself never calls paid APIs. When no `--command` is given, the session runs a preparation step that records the prompt and confirms no paid API was called.
- `--force-gate` is reserved for Wade's explicit approval.

## 9. Current scope of the job templates
The job templates define inputs, outputs, targets, runners, and gates. The specialized runners (Blender + Tripo scenes, GIS massing, SKU price matching, CIM modeling) are not built yet. Each run currently prepares the prompt and session, and a real runner gets attached to `run.sh` or the MacBook script when that venture is funded and turned on.
