-- Lists and items for the SpiceTech to-do app.
-- Run this once in the Supabase SQL editor (Dashboard → SQL → New query).
-- It only creates tables that are missing, then resets policies so re-running is safe.
--
-- The app reads these tables with the signed-in user's session.
-- Row Level Security is what stops one user from reading or editing another user's rows,
-- including when they guess an id and change the URL.

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint lists_name_not_blank check (char_length(btrim(name)) > 0),
  constraint lists_name_length check (char_length(name) <= 80)
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  text text not null,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint items_text_not_blank check (char_length(btrim(text)) > 0),
  constraint items_text_length check (char_length(text) <= 280)
);

create index if not exists lists_user_id_idx on public.lists (user_id);
create index if not exists items_list_id_idx on public.items (list_id);
create index if not exists items_user_id_idx on public.items (user_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists lists_set_updated_at on public.lists;
create trigger lists_set_updated_at
before update on public.lists
for each row execute function public.set_updated_at();

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
before update on public.items
for each row execute function public.set_updated_at();

-- Force every new item to belong to the signed-in owner of its list.
create or replace function public.items_assign_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  owner uuid;
begin
  select user_id into owner from public.lists where id = new.list_id;
  if owner is null or owner is distinct from auth.uid() then
    raise exception 'List not found';
  end if;
  new.user_id = owner;
  return new;
end;
$$;

drop trigger if exists items_assign_owner on public.items;
create trigger items_assign_owner
before insert on public.items
for each row execute function public.items_assign_owner();

alter table public.lists enable row level security;
alter table public.items enable row level security;

drop policy if exists "lists_select_own" on public.lists;
drop policy if exists "lists_insert_own" on public.lists;
drop policy if exists "lists_update_own" on public.lists;
drop policy if exists "lists_delete_own" on public.lists;

create policy "lists_select_own" on public.lists
for select to authenticated
using (auth.uid() = user_id);

create policy "lists_insert_own" on public.lists
for insert to authenticated
with check (auth.uid() = user_id);

create policy "lists_update_own" on public.lists
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "lists_delete_own" on public.lists
for delete to authenticated
using (auth.uid() = user_id);

drop policy if exists "items_select_own" on public.items;
drop policy if exists "items_insert_own" on public.items;
drop policy if exists "items_update_own" on public.items;
drop policy if exists "items_delete_own" on public.items;

create policy "items_select_own" on public.items
for select to authenticated
using (auth.uid() = user_id);

create policy "items_insert_own" on public.items
for insert to authenticated
with check (auth.uid() = user_id);

create policy "items_update_own" on public.items
for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "items_delete_own" on public.items
for delete to authenticated
using (auth.uid() = user_id);

revoke all on public.lists from anon;
revoke all on public.items from anon;
grant select, insert, update, delete on public.lists to authenticated;
grant select, insert, update, delete on public.items to authenticated;
