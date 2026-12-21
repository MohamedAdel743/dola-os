-- DOLA OS — Free Personal Cloud Sync Schema for Supabase
-- Paste and run once inside your Supabase SQL Editor

create table if not exists public.dola_vault_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.dola_vault_state enable row level security;

drop policy if exists "Dola reads own state" on public.dola_vault_state;
create policy "Dola reads own state"
  on public.dola_vault_state for select
  using (auth.uid() = user_id);

drop policy if exists "Dola writes own state" on public.dola_vault_state;
create policy "Dola writes own state"
  on public.dola_vault_state for insert
  with check (auth.uid() = user_id);

drop policy if exists "Dola updates own state" on public.dola_vault_state;
create policy "Dola updates own state"
  on public.dola_vault_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Enable live cross-device Realtime sync
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'dola_vault_state'
  ) then
    alter publication supabase_realtime add table public.dola_vault_state;
  end if;
end $$;
