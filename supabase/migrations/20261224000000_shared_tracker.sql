-- The private, shared tracker at /family. Run once in the Supabase SQL editor.
-- Only people listed in public.members can read or write anything here.

create schema if not exists private;

create table public.members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null
);

create function private.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where user_id = (select auth.uid()));
$$;

create table public.transactions (
  id text primary key,
  type text not null check (type in ('income', 'expense')),
  date date not null,
  description text not null default '',
  amount numeric(14, 2) not null,
  category text not null default 'Other',
  notes text not null default '',
  -- Deleted entries are hidden, never erased, so a mistake can be put right.
  deleted boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.assets (
  id text primary key,
  name text not null default '',
  type text not null default 'other',
  value numeric(14, 2) not null,
  deleted boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create index on public.transactions (updated_at, id);
create index on public.assets (updated_at, id);

-- One row a month, kept current as assets change, so net worth has a history.
create table public.net_worth_history (
  month date primary key,
  owned numeric(14, 2) not null,
  owed numeric(14, 2) not null
);

-- Who and when are set here, so the page can't get them wrong.
create function private.stamp() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.created_by := case when tg_op = 'INSERT' then auth.uid() else old.created_by end;
  new.updated_by := auth.uid();
  new.updated_at := clock_timestamp();
  return new;
end $$;

create trigger stamp before insert or update on public.transactions for each row execute function private.stamp();
create trigger stamp before insert or update on public.assets for each row execute function private.stamp();

create function private.record_net_worth() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.net_worth_history (month, owned, owed)
  select date_trunc('month', now() at time zone 'America/Denver')::date,
         coalesce(sum(value) filter (where type <> 'liability'), 0),
         coalesce(sum(value) filter (where type = 'liability'), 0)
  from public.assets where not deleted
  on conflict (month) do update set owned = excluded.owned, owed = excluded.owed;
  return null;
end $$;

create trigger record_net_worth after insert or update on public.assets for each statement execute function private.record_net_worth();

alter table public.members enable row level security;
alter table public.transactions enable row level security;
alter table public.assets enable row level security;
alter table public.net_worth_history enable row level security;

create policy "members read" on public.members for select to authenticated using ((select private.is_member()));
create policy "members read" on public.net_worth_history for select to authenticated using ((select private.is_member()));
create policy "members read" on public.transactions for select to authenticated using ((select private.is_member()));
create policy "members add" on public.transactions for insert to authenticated with check ((select private.is_member()));
create policy "members change" on public.transactions for update to authenticated using ((select private.is_member())) with check ((select private.is_member()));
create policy "members read" on public.assets for select to authenticated using ((select private.is_member()));
create policy "members add" on public.assets for insert to authenticated with check ((select private.is_member()));
create policy "members change" on public.assets for update to authenticated using ((select private.is_member())) with check ((select private.is_member()));

revoke all on public.members, public.transactions, public.assets, public.net_worth_history from anon, authenticated;
grant select on public.members, public.net_worth_history to authenticated;
grant select, insert, update on public.transactions, public.assets to authenticated;
revoke all on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.is_member() to authenticated;

alter publication supabase_realtime add table public.transactions, public.assets;
