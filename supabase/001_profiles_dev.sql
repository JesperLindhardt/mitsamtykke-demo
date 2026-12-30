-- MitSamtykke 11.1 – første, begrænsede backend-migration
-- Kør kun i et NYT Supabase-udviklingsprojekt. Brug aldrig rigtige persondata i denne fase.
-- Tabellen indeholder kun et visningsnavn og profiltype. Ingen grænser, civilstand, intime data eller samtykker.

create table if not exists public.ms_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  profile_kind text not null default 'private' check (profile_kind in ('private','organization')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.ms_profiles enable row level security;

-- Fjern kun policies med disse navne, så scriptet kan køres igen.
drop policy if exists "ms_profiles_select_own" on public.ms_profiles;
drop policy if exists "ms_profiles_insert_own" on public.ms_profiles;
drop policy if exists "ms_profiles_update_own" on public.ms_profiles;
drop policy if exists "ms_profiles_delete_own" on public.ms_profiles;

create policy "ms_profiles_select_own" on public.ms_profiles
  for select to authenticated using (auth.uid() = user_id);
create policy "ms_profiles_insert_own" on public.ms_profiles
  for insert to authenticated with check (auth.uid() = user_id);
create policy "ms_profiles_update_own" on public.ms_profiles
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ms_profiles_delete_own" on public.ms_profiles
  for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.ms_profiles to authenticated;
revoke all on public.ms_profiles from anon;

create or replace function public.ms_set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists ms_profiles_updated_at on public.ms_profiles;
create trigger ms_profiles_updated_at
before update on public.ms_profiles
for each row execute function public.ms_set_updated_at();
