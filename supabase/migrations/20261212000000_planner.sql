-- One JSON document per Clerk user.
create table if not exists public.planner (
  user_id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.planner enable row level security;

drop policy if exists "planner_owner" on public.planner;
create policy "planner_owner" on public.planner
  for all
  using (auth.jwt() ->> 'sub' = user_id)
  with check (auth.jwt() ->> 'sub' = user_id);

create or replace function public.touch_planner_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists planner_touch on public.planner;
create trigger planner_touch
  before update on public.planner
  for each row execute function public.touch_planner_updated_at();

grant select, insert, update, delete on public.planner to anon, authenticated;
