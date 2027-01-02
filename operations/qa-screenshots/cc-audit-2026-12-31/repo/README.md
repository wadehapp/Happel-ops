# ARTEX Data Command Center

Private, read-only v1 operations console for ARTEX Data. Canonical pipeline, finance, outreach, brand, and QA files are copied from the operations workspace and read server-side. This app does not keep an editable database.

## Canonical files

- `data/pipeline/leads.csv`
- `data/pipeline/slack_dashboard_state.json`
- `data/finance/{monthly_sde_rollup,revenue_ledger,expense_ledger}.csv`
- `data/sprint1-outreach-drafts.md`
- `public/brand-kits/*/tokens.json`
- `data/qa-screenshots/wave2/`

## Refresh from operations

```bash
./scripts/sync-from-ops.sh /workspace/operations
```

The script copies `pipeline/`, `finance/`, `sprint1-outreach-drafts.md`, and `qa-screenshots/wave2/` into `data/`, copies `brand-kits/` into `public/`, then writes `data/sync-manifest.json` with a UTC timestamp and SHA-256 checksums.

## Local run

```bash
npm install
npm run build
npm start
```

Bank-reconciled actuals stay at `$0.00` until Client #1 is entered in the finance ledgers. Estimated Sprint 1 pipeline values are computed from `leads.csv`.
