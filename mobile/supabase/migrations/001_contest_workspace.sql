-- TSS private-beta competition workspaces.
create table public.competitions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 100),
  created_at timestamptz not null default now()
);
create index competitions_owner_id_idx on public.competitions(owner_id);
alter table public.competitions enable row level security;
revoke all on public.competitions from anon, authenticated;
grant select, delete, insert (name), update (name) on public.competitions to authenticated;
create policy competition_owner on public.competitions for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create table public.task_checks (
  competition_id uuid not null references public.competitions(id) on delete cascade,
  task_key text not null check (length(task_key) between 1 and 500),
  primary key (competition_id, task_key)
);
alter table public.task_checks enable row level security;
revoke all on public.task_checks from anon, authenticated;
grant select, insert, delete on public.task_checks to authenticated;
create policy own_competition_checks on public.task_checks for all to authenticated
  using (exists (select 1 from public.competitions c where c.id = competition_id))
  with check (exists (select 1 from public.competitions c where c.id = competition_id));

insert into storage.buckets (id,name,public) values ('tss-files','tss-files',false);
-- Object path: owner UUID / competition UUID / source or output / unique ID / original filename.
create function public.tss_owns_file(path text) returns boolean
language sql stable security invoker set search_path = '' as $$
  select split_part(path,'/',1) = auth.uid()::text
    and split_part(path,'/',3) in ('source','output')
    and exists (select 1 from public.competitions c
                where c.owner_id=auth.uid() and c.id::text=split_part(path,'/',2))
$$;
revoke all on function public.tss_owns_file(text) from public;
grant execute on function public.tss_owns_file(text) to authenticated;
create policy tss_read on storage.objects for select to authenticated
  using (bucket_id='tss-files' and public.tss_owns_file(name));
create policy tss_upload on storage.objects for insert to authenticated
  with check (bucket_id='tss-files' and public.tss_owns_file(name));
create policy tss_remove on storage.objects for delete to authenticated
  using (bucket_id='tss-files' and public.tss_owns_file(name));
