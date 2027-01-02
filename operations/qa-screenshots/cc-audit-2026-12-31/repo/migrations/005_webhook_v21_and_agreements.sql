ALTER TABLE stripe_webhook_events
  ADD COLUMN IF NOT EXISTS stripe_account_id TEXT NOT NULL DEFAULT '';

ALTER TABLE stripe_webhook_events
  ADD COLUMN IF NOT EXISTS livemode BOOLEAN NOT NULL DEFAULT FALSE;

CREATE UNIQUE INDEX IF NOT EXISTS stripe_webhook_inbox_uidx
  ON stripe_webhook_events (stripe_account_id, livemode, event_id);

CREATE TABLE IF NOT EXISTS stripe_financial_movements (
  id BIGSERIAL PRIMARY KEY,
  stripe_account_id TEXT NOT NULL,
  balance_transaction_id TEXT,
  payment_intent_id TEXT,
  invoice_id TEXT,
  amount_cents BIGINT NOT NULL,
  fee_cents BIGINT NOT NULL DEFAULT 0,
  net_cents BIGINT NOT NULL,
  payment_stage TEXT,
  revenue_type TEXT,
  tier TEXT,
  venture TEXT,
  status TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS stripe_movements_bt_uidx
  ON stripe_financial_movements (stripe_account_id, balance_transaction_id)
  WHERE balance_transaction_id IS NOT NULL AND balance_transaction_id <> '';

CREATE UNIQUE INDEX IF NOT EXISTS stripe_movements_pi_uidx
  ON stripe_financial_movements (stripe_account_id, payment_intent_id)
  WHERE payment_intent_id IS NOT NULL AND payment_intent_id <> '' AND (invoice_id IS NULL OR invoice_id = '');

CREATE UNIQUE INDEX IF NOT EXISTS stripe_movements_inv_uidx
  ON stripe_financial_movements (stripe_account_id, invoice_id)
  WHERE invoice_id IS NOT NULL AND invoice_id <> '';

CREATE TABLE IF NOT EXISTS signed_agreements (
  id TEXT PRIMARY KEY,
  lead_id TEXT,
  business_name TEXT NOT NULL,
  signer_name TEXT NOT NULL,
  signer_email TEXT NOT NULL,
  tier TEXT NOT NULL,
  deposit_cents BIGINT NOT NULL,
  payment_method_pref TEXT NOT NULL,
  agreement_version TEXT NOT NULL,
  agreement_sha256 TEXT NOT NULL,
  signed_at_utc TIMESTAMPTZ NOT NULL,
  signer_ip TEXT,
  user_agent TEXT,
  pdf_download_token TEXT NOT NULL UNIQUE
);

CREATE INDEX IF NOT EXISTS signed_agreements_lead_id_idx
  ON signed_agreements (lead_id);
