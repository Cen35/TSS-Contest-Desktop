begin;
create table if not exists public.tss_ai_keys (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  ciphertext text not null,
  nonce text not null,
  suffix text not null
);
alter table public.tss_ai_keys enable row level security;
revoke all on public.tss_ai_keys from public, anon, authenticated;
grant select, insert, update, delete on public.tss_ai_keys to service_role;
commit;
