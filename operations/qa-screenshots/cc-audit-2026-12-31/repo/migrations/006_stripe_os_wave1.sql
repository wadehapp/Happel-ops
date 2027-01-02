ALTER TABLE leads ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS deposit_status TEXT DEFAULT 'none';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS deposit_payment_intent_id TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS deposit_amount_cents INTEGER;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS deposit_checkout_url TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS stage2_unlocked BOOLEAN DEFAULT FALSE;

UPDATE leads SET deposit_status = 'none' WHERE deposit_status IS NULL;
UPDATE leads SET stage2_unlocked = FALSE WHERE stage2_unlocked IS NULL;

CREATE TABLE IF NOT EXISTS stripe_audit_log (
  id BIGSERIAL PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  stripe_object_id TEXT,
  amount_cents INTEGER,
  currency TEXT,
  payment_stage TEXT,
  lead_id TEXT,
  venture TEXT,
  idempotency_key TEXT,
  status TEXT NOT NULL,
  ts_utc TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS stripe_audit_log_ts_utc_idx
  ON stripe_audit_log (ts_utc DESC);

CREATE INDEX IF NOT EXISTS leads_stripe_customer_id_idx
  ON leads (stripe_customer_id)
  WHERE stripe_customer_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS leads_deposit_payment_intent_id_idx
  ON leads (deposit_payment_intent_id)
  WHERE deposit_payment_intent_id IS NOT NULL;
