-- Simmer (/craft): cached dishes, discoveries and rate limits.
-- All access is from server route handlers using the service-role key,
-- so row-level security is enabled with no policies (anon/authenticated get nothing).

create table if not exists craft_dishes (
  id uuid primary key default gen_random_uuid(),
  combo_key text not null,
  variant smallint not null check (variant between 1 and 3),
  name text not null,
  emoji text not null,
  cuisine text not null,
  method text not null,
  steps jsonb not null default '[]',
  flavor text not null,
  is_dubious boolean not null default false,
  prompt_version int not null,
  created_at timestamptz not null default now(),
  unique (combo_key, variant)
);

-- Health score, grade and effects are recomputed in code from the ingredient
-- catalog, so they are not stored and balance tweaks apply to old dishes too.

create table if not exists craft_discoveries (
  dish_id uuid not null references craft_dishes(id) on delete cascade,
  player_id uuid not null,
  first boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (dish_id, player_id)
);

create table if not exists craft_rate_limits (
  bucket text primary key,
  count int not null default 0,
  window_start timestamptz not null default now()
);

alter table craft_dishes enable row level security;
alter table craft_discoveries enable row level security;
alter table craft_rate_limits enable row level security;

-- Atomically bump a counter, resetting it when its window has expired.
-- Returns the new count so the caller can compare it with a limit.
create or replace function craft_hit(p_bucket text, p_window_seconds int)
returns int
language plpgsql
security definer
as $$
declare
  new_count int;
begin
  insert into craft_rate_limits (bucket, count, window_start)
  values (p_bucket, 1, now())
  on conflict (bucket) do update
    set count = case
          when craft_rate_limits.window_start < now() - make_interval(secs => p_window_seconds) then 1
          else craft_rate_limits.count + 1
        end,
        window_start = case
          when craft_rate_limits.window_start < now() - make_interval(secs => p_window_seconds) then now()
          else craft_rate_limits.window_start
        end
  returning count into new_count;
  return new_count;
end;
$$;

revoke all on function craft_hit(text, int) from public, anon, authenticated;
