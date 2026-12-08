begin;
create table if not exists public.tss_profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (length(trim(display_name)) between 1 and 40),
  avatar text check (avatar is null or (length(avatar) <= 120000 and avatar like 'data:image/jpeg;base64,%'))
);
alter table public.tss_profiles enable row level security;
revoke all on public.tss_profiles from anon, authenticated;
grant select, insert, update on public.tss_profiles to authenticated;
drop policy if exists tss_own_profile on public.tss_profiles;
create policy tss_own_profile on public.tss_profiles for all to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
commit;
