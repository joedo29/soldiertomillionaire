-- Budgets, subscriptions, recurring entries and the goal, shared by the web page and the family app.
-- One row each, so two people can change different ones at the same time.
create table public.plans (
  id text primary key,
  kind text not null check (kind in ('subscription', 'recurring', 'budget', 'goal')),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  deleted boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create index on public.plans (updated_at, id);
create trigger stamp before insert or update on public.plans for each row execute function private.stamp();

alter table public.plans enable row level security;
create policy "members read" on public.plans for select to authenticated using ((select private.is_member()));
create policy "members add" on public.plans for insert to authenticated with check ((select private.is_member()));
create policy "members change" on public.plans for update to authenticated using ((select private.is_member())) with check ((select private.is_member()));

revoke all on public.plans from anon, authenticated;
grant select, insert, update on public.plans to authenticated;

alter publication supabase_realtime add table public.plans;
