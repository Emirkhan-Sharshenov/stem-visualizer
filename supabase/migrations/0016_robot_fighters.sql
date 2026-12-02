-- STEM Visualizer: robot sumo between learners' programs
-- Run once in Supabase → SQL Editor, after 0015_robot_cup_more.sql.
-- Also adds the weekly olympiad cup (the fastest delivery of the three loads) to robot_cup.
--
-- A learner saves their sumo program as a "fighter". Others pick a fighter from the list and run a bout against it
-- in their browser; the result counts once per pair a day, so the table can't be pumped by repeating one bout.

create table if not exists public.robot_fighters (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code text not null check (length(code) between 10 and 4000),
  wins int not null default 0,
  losses int not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists robot_fighters_rank on public.robot_fighters (wins desc, losses, updated_at desc);
alter table public.robot_fighters enable row level security; -- only the functions below touch it

create table if not exists public.robot_bouts (
  user_id uuid not null references auth.users (id) on delete cascade,
  rival uuid not null references auth.users (id) on delete cascade,
  day date not null,
  won boolean not null,
  primary key (user_id, rival, day)
);
alter table public.robot_bouts enable row level security;

-- save (or replace) my fighter
create or replace function public.fighter_save(p_code text)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if length(p_code) < 10 or length(p_code) > 4000 then raise exception 'bad_code'; end if;
  insert into public.robot_fighters (user_id, code) values (uid, p_code)
  on conflict (user_id) do update set code = excluded.code, updated_at = now();
end;
$$;

-- the fighters to choose from: the strongest first, with their programs
create or replace function public.fighter_list(p_limit int default 20)
returns jsonb language sql security definer stable set search_path = public as $$
  select coalesce(jsonb_agg(x order by x.wins desc, x.losses, x.updated_at desc), '[]'::jsonb)
  from (
    select f.user_id as id, coalesce(t.nickname, public.default_nickname(f.user_id)) as nick, f.code, f.wins, f.losses, f.updated_at, f.user_id = auth.uid() as me
    from public.robot_fighters f left join public.xp_total t on t.user_id = f.user_id
    order by f.wins desc, f.losses, f.updated_at desc
    limit least(greatest(p_limit, 1), 50)
  ) x;
$$;

-- the outcome of a bout against a fighter; counted once per pair a day
create or replace function public.fighter_bout(p_rival uuid, p_won boolean)
returns boolean language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if p_rival = uid then return false; end if;
  insert into public.robot_bouts (user_id, rival, day, won) values (uid, p_rival, (now() at time zone 'Asia/Bishkek')::date, p_won)
  on conflict do nothing;
  if not found then return false; end if;
  -- the rival's fighter is the one tested: a loss of the challenger is its win
  update public.robot_fighters set wins = wins + (case when p_won then 0 else 1 end), losses = losses + (case when p_won then 1 else 0 end) where user_id = p_rival;
  update public.robot_fighters set wins = wins + (case when p_won then 1 else 0 end), losses = losses + (case when p_won then 0 else 1 end) where user_id = uid;
  return true;
end;
$$;

-- the olympiad cup
alter table public.robot_cup drop constraint if exists robot_cup_track_check;
alter table public.robot_cup add constraint robot_cup_track_check
  check (track in ('oval', 'eight', 'wave', 'sharp', 'pymaze', 'sumo', 'olymp'));

create or replace function public.cup_submit(p_track text, p_ms int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  w date := public.league_week();
  floor_ms int := case p_track
    when 'oval' then 11000 when 'eight' then 11800 when 'wave' then 14300 when 'sharp' then 15800
    when 'pymaze' then 7000 when 'sumo' then 1500 when 'olymp' then 10000 end;
  r public.robot_cup;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if floor_ms is null then raise exception 'bad_track'; end if;
  if p_ms < floor_ms or p_ms > 600000 then raise exception 'bad_time'; end if;
  insert into public.robot_cup as c (user_id, week, track, best_ms)
  values (uid, w, p_track, p_ms)
  on conflict (user_id, week, track) do update
    set best_ms = least(c.best_ms, excluded.best_ms), laps = c.laps + 1, updated_at = now()
  returning * into r;
  return jsonb_build_object('best_ms', r.best_ms, 'laps', r.laps);
end;
$$;

grant execute on function public.cup_submit(text, int) to authenticated;
grant execute on function public.fighter_save(text) to authenticated;
grant execute on function public.fighter_list(int) to anon, authenticated;
grant execute on function public.fighter_bout(uuid, boolean) to authenticated;
