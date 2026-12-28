# NVIDIA NOCA Adoption Plan & Executive Review (Dec 27, 2026)

- **Target:** `https://github.com/NVIDIA/NOCA` (v0.0.2, released Dec 23, 2026, Apache 2.0)
- **Status:** Optimizer Bot submitted; awaiting Systems Manager VM/infrastructure & security half.

---

## Part 1: Optimizer Bot (Usage, Cost, Latency & Workflow ROI)

**Bottom Line Recommendation: Do not adopt NOCA fleet-wide.**
Grok Bot accounts for 18.8% of Wade's 51.2% Super weekly usage limit, and 79% of this week's usage came from interactive chat work, not browser clicking. Moving fleet browser/terminal tasks into NOCA v0.0.2 adds external BYOK API spend, VM/sandbox maintenance, and higher latency while duplicating native connectors and zero-usage scripts.

1. **NOCA vs. SpaceXSI Efficiency Guidelines (`Connectors > Scripts > Browser Clicking`):**
   - NOCA runs 3 trust domains (host CLI holding API keys, OpenShell agent sandbox, isolated target VMs running desktop/browser/terminal HTTPS controllers on ports 8000/8001/8002) with screenshot-bound verification per action.
   - Orchestrating NOCA from Grok Bot creates a **double-spend trap**: Grok Bot burns included weekly usage to orchestrate/poll while the NOCA host separately bills BYOK model API keys for every planning and screenshot-verification turn.
2. **Operational Overhead:**
   - Separate BYOK paid vision API keys vs. $0 extra credits on Grok Bot's native connectors, shell, and built-in desktop.
   - Seconds per verified UI click vs. milliseconds for scripts/connectors.
   - Experimental v0.0.2 churn (shipped 7 days after v0.0.1) + Docker/VM upkeep overhead.
3. **Workload Routing:**
   - **Keep on Native Connectors & Zero-Usage Box Scripts:** Finance sync (`watch_command_center_sync.py` + Stripe webhooks), Gmail triage, Slack routing, Morning Brief, `pipeline.py`, `backup_workspace.sh`, Cloud Agents.
   - **Keep on Built-In Grok Bot Desktop:** Low-frequency logged-in Facebook Messenger checks (3 fixed weekday windows).
   - **Only Valid Future Pilot Triggers:** (1) Untrusted/adversarial browsing or unvetted code requiring hard VM key isolation; (2) High-volume unattended parallel GUI automation/QA on legacy API-less web apps using cheaper open-weight vision models if weekly Grok Bot limits become a real constraint.

---

## Part 2: Systems Manager (Technical Infrastructure, VM Feasibility & Security)

**Verdict: No-Go for the production fleet before Monday, Dec 28.**
1. **Box Feasibility (Verified Read-Only):** Cannot run on this box. Zero `vmx`/`svm` flags in `/proc/cpuinfo`, no `/dev/kvm`, PID 1 is `/tini` (`container-other`, no `systemd --user`), no Docker/QEMU/OpenShell. Requires an external host (bare-metal Linux with `/dev/kvm`, nested-virt cloud VM, or Apple Silicon Mac).
2. **Upstream v0.0.2 Blockers:** Experimental 11-day-old research toolkit (117 open issues). `requirements.mdx` line 114 blocks Linux-operator to Linux-target managed deployment; open issues `#90`, `#103`, `#205`, `#215` remain unresolved.
3. **Security & Verification Reality Check:**
   - Genuine win on an external host: provider API keys stay on host router (`127.0.0.1:8090`), never inside the OpenShell sandbox, with ephemeral target desktops and egress allowlists.
   - Important correction: NOCA does a **stale-screen preflight check** (blocks click if screen changed since last observation), NOT post-click visual outcome verification (open issue `#191`: returns `"diff": {"status": "not_requested", "changed_regions": []}`). And the agent still inherits the target VM's logged-in browser sessions.
4. **Phased Gates:** Phase 0 (native stack only) -> Go/No-Go Gates (external host, >v0.0.2 closing `#90/#103/#205/#215`, v0.1+ readiness, real untrusted/high-risk workload) -> Phase 1 Lab (throwaway accounts) -> Phase 2 Shadow Pilot (>=95% over 50+ runs) -> Phase 3 Limited Prod Split (only untrusted/no-API GUI tasks; keep MCP connectors, webhooks, scripts, and persistent logins native).

---

## Part 3: Executive Assistant Oversight Review

- **Replied:** Systems Manager, Optimizer Bot | **Pending:** None.
- **Executive Verdict:** **Concur 100% with No-Go.** Both independent reviews converge on the same conclusion with verified evidence and zero hand-waving:
  1. **Physically blocked on our box** (no `/dev/kvm`, no Docker, no `systemd --user`), so adopting NOCA forces new external VM hosting and maintenance immediately before Monday's launch.
  2. **Double-spend economic trap** (Grok Bot Super usage to orchestrate + separate paid BYOK vision API keys per click) for a fleet where 79% of usage is chat and our core ops run faster on MCP connectors and zero-usage scripts.
  3. **Core premise check:** NOCA v0.0.2 does pre-click staleness checks, not post-click visual outcome diffs (`#191`), and still shares logged-in browser sessions inside the target VM.
- **Decision Recommendation for Wade:** Park NOCA completely until after Happel Digital revenue is flowing AND NOCA reaches `v0.1+` with Linux blockers resolved. Revisit only if we launch a workload involving untrusted/adversarial browsing or high-volume legacy GUI automation with no API.
