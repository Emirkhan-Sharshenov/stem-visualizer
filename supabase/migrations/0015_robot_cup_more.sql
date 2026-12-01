-- STEM Visualizer: two more weekly cups in the robot lab
-- Run once in Supabase → SQL Editor, after 0014_robot_cup.sql.
--
-- Besides the four line-following tracks, the cup now keeps:
--   pymaze: the fastest way out of the maze by a Python program,
--   sumo:   the fastest win in the robot sumo ring (Python).
-- The floors are times no program can beat in the simulation, so impossible results are refused.

alter table public.robot_cup drop constraint if exists robot_cup_track_check;
alter table public.robot_cup add constraint robot_cup_track_check
  check (track in ('oval', 'eight', 'wave', 'sharp', 'pymaze', 'sumo'));

create or replace function public.cup_submit(p_track text, p_ms int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  w date := public.league_week();
  floor_ms int := case p_track
    when 'oval' then 11000 when 'eight' then 11800 when 'wave' then 14300 when 'sharp' then 15800
    when 'pymaze' then 7000 when 'sumo' then 1500 end;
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
