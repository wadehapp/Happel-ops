# Builder Coding Upgrade Pipeline

**Owner:** Builder (`#product-builds`)  
**Updated:** December 25, 2026 (EST)  
**Source:** Verified X engineering consensus (filtered for real operator/engineer signal; zero course-seller hype)  
**Cost policy:** $0 paid spend until Client #1 deposit clears

---

## Closed-Loop Build Architecture

1. **Repo Spec (`AGENTS.md`)** → tight per-repo rules (stack, build/test commands, protected files, design tokens) for lean, high-signal context.
2. **Live Docs (`Context7`)** → **CONNECTED & LIVE** (`user-Context7`, $0 Free tier: 1,000 calls/mo hard cap). Version-exact Next.js, Cloudflare, Stripe, and Twilio docs injected on demand.
3. **Cloud Agent Build** → standing model routing (`claude-opus-5-6` backend/data/APIs; `gemini-4-neon` / Grok frontend polish) with Marketing Bot assets attached.
4. **Automated Verification Gate (Independent Harness)** → deterministic `tsc --noEmit`, ESLint, headless Playwright desktop + mobile smoke check (0 console errors), and automated checks for stale seed data or leaked dev copy. Failed checks loop back before deploy.
5. **Deploy to Grok Build** → Private Command Center or Public prospect/client site.
6. **Production Telemetry (`Sentry`)** → **CONNECTED & LIVE** (`user-Sentry`, $0 Developer tier: 5,000 errors/mo, 5 GB logs, 5M spans, MCP access included). Ready to instrument once Client #1 goes live.

---

## Queued & Live Upgrades

| # | Upgrade | Rollout Phase | Cost | Current Status (Dec 25, 2026) |
|---|---|---|---|---|
| 1 | Standardize `AGENTS.md` + automated pre-publish QA gate (`tsc`, lint, Playwright 0-console-error, no-dev-copy check) across every repo | Phase 1 — Immediate (Sprint 1 / Monday Dec 28) | $0 | Queued |
| 2 | `Context7` plugin (`id: 73501007`) for live, version-exact library docs | Phase 1 — Immediate | $0 (1,000 calls/mo cap) | Connected & Live |
| 3 | Keep MCP footprint lean (load only task-critical connectors; avoid 6+ global MCPs that triple token burn) | Ongoing Standing Rule | $0 | Active Policy |
| 4 | `Sentry` plugin (`id: 579`) for live production stack-trace debugging | Phase 2 — Instrument on Client #1 Live Traffic | $0 (Developer plan) | Connected & Live |
