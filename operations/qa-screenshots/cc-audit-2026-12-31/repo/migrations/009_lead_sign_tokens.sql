alter table leads add column if not exists sign_token text;

create unique index if not exists leads_sign_token_idx
  on leads (sign_token)
  where sign_token is not null;
