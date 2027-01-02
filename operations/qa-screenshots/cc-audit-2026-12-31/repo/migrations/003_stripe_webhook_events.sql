CREATE TABLE IF NOT EXISTS stripe_webhook_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  payment_intent_id TEXT,
  invoice_id TEXT,
  amount_cents BIGINT,
  status TEXT NOT NULL,
  payload JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS stripe_webhook_events_payment_intent_idx
  ON stripe_webhook_events (payment_intent_id);

CREATE INDEX IF NOT EXISTS stripe_webhook_events_invoice_idx
  ON stripe_webhook_events (invoice_id);

CREATE INDEX IF NOT EXISTS stripe_webhook_events_received_at_idx
  ON stripe_webhook_events (received_at DESC);
