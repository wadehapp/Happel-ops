CREATE TABLE IF NOT EXISTS leads (
  lead_id TEXT PRIMARY KEY,
  venture TEXT NOT NULL,
  raw_venture TEXT,
  priority_tier TEXT,
  stage TEXT,
  business_name TEXT NOT NULL,
  city TEXT,
  state TEXT,
  owner_name TEXT,
  owner_email TEXT,
  owner_phone TEXT,
  contact_source TEXT,
  demo_url TEXT,
  est_setup_fee_cents INTEGER NOT NULL DEFAULT 0,
  est_mrr_cents INTEGER NOT NULL DEFAULT 0,
  next_action TEXT,
  next_action_owner TEXT,
  last_contacted_at TIMESTAMPTZ,
  batch TEXT,
  notes TEXT,
  google_rating TEXT,
  review_count INTEGER,
  draft_subject TEXT,
  draft_body TEXT,
  touch_1_sent_at TIMESTAMPTZ,
  touch_2_sent_at TIMESTAMPTZ,
  touch_3_sent_at TIMESTAMPTZ,
  touch_3_outcome TEXT,
  replied_at TIMESTAMPTZ,
  gmail_thread_id TEXT,
  gmail_message_id TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS outreach_events (
  id SERIAL PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES leads(lead_id) ON DELETE CASCADE,
  venture TEXT NOT NULL,
  touch_step INTEGER NOT NULL,
  channel TEXT NOT NULL,
  direction TEXT NOT NULL DEFAULT 'outbound',
  status TEXT NOT NULL,
  gmail_message_id TEXT,
  gmail_thread_id TEXT,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS outreach_events_gmail_message_id_uidx
  ON outreach_events (gmail_message_id)
  WHERE gmail_message_id IS NOT NULL;
