CREATE TABLE IF NOT EXISTS finance_snapshots (
  id SERIAL PRIMARY KEY,
  synced_at_utc TIMESTAMPTZ,
  dry_run_tag TEXT,
  account_id TEXT,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS finance_snapshots_created_at_idx
  ON finance_snapshots (created_at DESC);

CREATE INDEX IF NOT EXISTS finance_snapshots_dry_run_tag_idx
  ON finance_snapshots (dry_run_tag);
