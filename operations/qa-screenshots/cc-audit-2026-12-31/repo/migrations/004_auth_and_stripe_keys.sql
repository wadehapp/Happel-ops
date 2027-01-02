CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS auth_sessions_expires_at_idx
  ON auth_sessions (expires_at);

CREATE TABLE IF NOT EXISTS auth_login_attempts (
  ip TEXT NOT NULL,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS auth_login_attempts_ip_time_idx
  ON auth_login_attempts (ip, attempted_at DESC);

ALTER TABLE stripe_webhook_events
  ADD COLUMN IF NOT EXISTS stripe_event_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS stripe_webhook_events_applied_key_uidx
  ON stripe_webhook_events (stripe_event_key)
  WHERE stripe_event_key IS NOT NULL AND status = 'applied';

CREATE TABLE IF NOT EXISTS stripe_pending_payments (
  payment_intent_id TEXT PRIMARY KEY,
  amount_cents BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stripe_care_subscriptions (
  subscription_id TEXT PRIMARY KEY,
  customer_id TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stripe_disputes (
  dispute_id TEXT PRIMARY KEY,
  amount_cents BIGINT NOT NULL,
  status TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stripe_payment_enrichment (
  payment_intent_id TEXT PRIMARY KEY,
  customer_business_name TEXT,
  customer_phone TEXT,
  metadata JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
