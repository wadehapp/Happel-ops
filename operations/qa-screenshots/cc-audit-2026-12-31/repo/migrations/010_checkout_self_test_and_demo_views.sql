create table if not exists checkout_self_test (
  id text primary key,
  locked_at timestamptz not null default now(),
  session_id text,
  status text,
  error text,
  finished_at timestamptz
);

create table if not exists demo_views (
  id bigserial primary key,
  demo text not null,
  viewed_at timestamptz not null default now(),
  is_test boolean not null default false
);

create index if not exists demo_views_demo_idx on demo_views (demo, viewed_at desc);
