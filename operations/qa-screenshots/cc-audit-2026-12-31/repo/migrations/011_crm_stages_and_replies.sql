alter table leads add column if not exists demo_status text;
alter table leads add column if not exists legacy_stage text;
alter table leads add column if not exists call_time timestamptz;
alter table leads add column if not exists follow_up_draft text;
alter table leads add column if not exists missing_demo_flag boolean not null default false;
alter table leads add column if not exists reply_intent text;

create table if not exists inbox_messages (
  message_id text primary key,
  lead_id text,
  category text not null,
  sender text,
  subject text,
  summary text,
  gmail_link text,
  received_at timestamptz,
  thread_id text,
  call_time timestamptz,
  intent text,
  read_at timestamptz,
  imported_at timestamptz not null default now()
);

create index if not exists inbox_messages_lead_idx on inbox_messages (lead_id, received_at desc);
create index if not exists inbox_messages_received_idx on inbox_messages (received_at desc);

create table if not exists inbox_sorter_keys (
  id text primary key,
  public_key text not null,
  private_key text not null,
  created_at timestamptz not null default now()
);
