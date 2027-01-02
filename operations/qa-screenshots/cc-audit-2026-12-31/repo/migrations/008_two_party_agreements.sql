ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS wade_signed_name TEXT;

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS wade_signed_title TEXT NOT NULL DEFAULT 'Founder & CEO, Happel Digital / ARTEX Data';

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS wade_signature_data TEXT;

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS wade_signed_at TIMESTAMPTZ;

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS wade_signed_ip TEXT;

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS client_signed_name TEXT;

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS client_signed_email TEXT;

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS client_signature_data TEXT;

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS client_signed_at TIMESTAMPTZ;

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS client_signed_ip TEXT;

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS signing_order TEXT NOT NULL DEFAULT 'client_first';

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft';

ALTER TABLE signed_agreements
  ADD COLUMN IF NOT EXISTS document_hash TEXT;

CREATE INDEX IF NOT EXISTS signed_agreements_lead_tier_idx
  ON signed_agreements (lead_id, tier);

UPDATE signed_agreements
SET
  client_signed_name = COALESCE(NULLIF(client_signed_name, ''), NULLIF(signer_name, '')),
  client_signed_email = COALESCE(NULLIF(client_signed_email, ''), NULLIF(signer_email, '')),
  client_signed_at = COALESCE(client_signed_at, signed_at_utc),
  client_signed_ip = COALESCE(NULLIF(client_signed_ip, ''), signer_ip),
  signing_order = COALESCE(NULLIF(signing_order, ''), 'client_first'),
  status = CASE
    WHEN wade_signed_at IS NOT NULL AND COALESCE(client_signed_at, signed_at_utc) IS NOT NULL THEN 'fully_executed'
    WHEN COALESCE(NULLIF(client_signed_name, ''), NULLIF(signer_name, ''), '') <> '' THEN 'client_signed'
    WHEN COALESCE(NULLIF(wade_signed_name, ''), '') <> '' THEN 'wade_signed'
    ELSE COALESCE(NULLIF(status, ''), 'draft')
  END
WHERE COALESCE(signer_name, '') <> ''
   OR COALESCE(client_signed_name, '') <> ''
   OR COALESCE(wade_signed_name, '') <> '';
