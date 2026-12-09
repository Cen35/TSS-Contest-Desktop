begin;
create table public.tss_sponsor(owner_id uuid primary key references public.tss_ai_keys(owner_id) on delete cascade, nonce text not null);
alter table public.tss_sponsor enable row level security;
revoke all on public.tss_sponsor from public,anon,authenticated;
create view public.tss_active_sponsor as select k.owner_id,k.ciphertext,k.nonce from public.tss_ai_keys k join public.tss_sponsor s using(owner_id,nonce);
revoke all on public.tss_active_sponsor from public,anon,authenticated;
grant select on public.tss_active_sponsor to service_role;
commit;
