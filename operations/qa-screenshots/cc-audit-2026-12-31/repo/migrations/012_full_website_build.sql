alter table leads add column if not exists build_checklist jsonb not null default '{}'::jsonb;
alter table leads add column if not exists preview_url text;
alter table leads add column if not exists build_notes text;

update leads
set replied_at = null,
    reply_intent = null,
    updated_at = NOW()
where lead_id = 'gr-jennys-nails-spa'
  and not exists (
    select 1
    from inbox_messages
    where lead_id = 'gr-jennys-nails-spa'
      and category = 'customer_reply'
  )
  and (replied_at is not null or reply_intent is not null);
