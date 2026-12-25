# ARTEX Data Command Center — Wade's Product & UI Feedback Notes

## Session 1 — Dec 25, 2026 (12:36 AM EST, Live Call)
**App:** ARTEX Data Command Center (`https://artex-command-center.apps.grok.bot`, `bc-0b608bf6-26c0-5642-b32f-4f9b84e6b9d8`)

### Keep
- **Bank / Ledger Actuals** section
- **Estimated Sprint 1 Pipeline** (explicitly keep the "Estimated" label)
- **Venture Breakdown** section
- **Finance** sections (structure is good — just waiting on live data)

### Fix Now (Dispatched to `@Builder`)
1. **Remove all raw developer copy, `.csv` filenames, file paths, and code-style subtitles:** Strip explanatory subtitles under headers (e.g., *"Private portfolio and v2 CRM command center"*, *"Bank actuals come from finance ledger... `.csv`"*) so the app reads like a finished executive product.
2. **Zeroed-out finished states instead of dev placeholders:** Build the real finance/actuals UI cleanly with values zeroed out (`$0.00` / `0`) when no live data exists yet — never show `.csv` paths, code, or raw file references on screen.
3. **Rename "3-Step Follow-Up Queue" → `CRM`:** Clean, short section title; remove all "how it works" explainer text underneath it.
4. **Remove the Gmail API check / Test Gmail Connection widget:** Gmail should just work silently 100% of the time without exposing a diagnostic button in the UI.
