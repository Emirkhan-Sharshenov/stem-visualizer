import { useEffect, useState } from 'react';
import { supabase } from './supabase';

/* The weekly Line Cup (0014_robot_cup.sql): best laps per track, sent from the robot lab. */

export interface CupRow {
  place: number;
  nick: string;
  ms: number;
  me: boolean;
}
export interface CupBoard {
  week: string;
  top: CupRow[];
  me: { place: number; ms: number } | null;
  total: number;
}

/** sends a lap; silently does nothing for guests or before the migration is run */
export async function submitLap(track: string, seconds: number) {
  if (!supabase) return null;
  const { data: s } = await supabase.auth.getSession();
  if (!s.session) return null;
  const { data, error } = await supabase.rpc('cup_submit', { p_track: track, p_ms: Math.round(seconds * 1000) });
  if (error) return null;
  window.dispatchEvent(new Event('cup-updated'));
  return data as { best_ms: number; laps: number };
}

export async function cupTop(track: string): Promise<CupBoard | 'missing' | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('cup_top', { p_track: track, p_limit: 20 });
  if (error) return /function|schema cache|does not exist/i.test(error.message) ? 'missing' : null;
  return data as CupBoard;
}

/** the board of a track, refreshed after every lap the user sends */
export function useCup(track: string) {
  const [board, setBoard] = useState<CupBoard | 'missing' | null>(null);
  useEffect(() => {
    let live = true;
    const load = () => cupTop(track).then((b) => live && setBoard(b));
    load();
    window.addEventListener('cup-updated', load);
    return () => {
      live = false;
      window.removeEventListener('cup-updated', load);
    };
  }, [track]);
  return board;
}

export const fmtLap = (ms: number, lang: 'ru' | 'en') => {
  const s = (ms / 1000).toFixed(2);
  return lang === 'ru' ? s.replace('.', ',') : s;
};
