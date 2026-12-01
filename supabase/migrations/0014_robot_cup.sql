-- STEM Visualizer: the weekly "Line Cup" in the robot lab
-- Run once in Supabase → SQL Editor, after 0013_no_trial.sql.
--
-- Every week (Monday, Bishkek time, as for the leagues) each learner's best lap on each track of the
-- line-following lab is kept. Laps are sent through cup_submit, which checks the time against what the robot can
-- physically do (the track length at full speed) so the table can't be filled with impossible times.

create table if not exists public.robot_cup (
  user_id uuid not null references auth.users (id) on delete cascade,
  week date not null,
  track text not null check (track in ('oval', 'eight', 'wave', 'sharp')),
  best_ms int not null,
  laps int not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, week, track)
);
create index if not exists robot_cup_board on public.robot_cup (week, track, best_ms);
alter table public.robot_cup enable row level security; -- no policies: only the functions below touch it

-- a lap time in milliseconds; keeps the best of the week
create or replace function public.cup_submit(p_track text, p_ms int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  w date := public.league_week();
  floor_ms int := case p_track when 'oval' then 11000 when 'eight' then 11800 when 'wave' then 14300 when 'sharp' then 15800 end;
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

-- this week's top of a track, and where the caller stands
create or replace function public.cup_top(p_track text, p_limit int default 20)
returns jsonb language sql security definer stable set search_path = public as $$
  with board as (
    select c.user_id, c.best_ms, c.updated_at, row_number() over (order by c.best_ms, c.updated_at) as place
    from public.robot_cup c
    where c.week = public.league_week() and c.track = p_track
  )
  select jsonb_build_object(
    'week', public.league_week(),
    'top', coalesce((select jsonb_agg(jsonb_build_object('place', b.place, 'nick', coalesce(t.nickname, public.default_nickname(b.user_id)), 'ms', b.best_ms, 'me', b.user_id = auth.uid()) order by b.place)
                     from board b left join public.xp_total t on t.user_id = b.user_id
                     where b.place <= least(greatest(p_limit, 1), 50)), '[]'::jsonb),
    'me', (select jsonb_build_object('place', b.place, 'ms', b.best_ms) from board b where b.user_id = auth.uid()),
    'total', (select count(*) from board)
  );
$$;

grant execute on function public.cup_submit(text, int) to authenticated;
grant execute on function public.cup_top(text, int) to anon, authenticated;
