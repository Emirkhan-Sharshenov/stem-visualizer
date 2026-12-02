import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';

/* Robot sumo between learners' programs (0016_robot_fighters.sql). */

export interface Fighter {
  id: string;
  nick: string;
  code: string;
  wins: number;
  losses: number;
  me: boolean;
}

const signedIn = async () => !!supabase && !!(await supabase.auth.getSession()).data.session;

/** saves my sumo program as my fighter; false for guests or before the migration */
export async function saveFighter(code: string) {
  if (!supabase || !(await signedIn())) return 'guest' as const;
  const { error } = await supabase.rpc('fighter_save', { p_code: code });
  if (error) return /function|schema cache|does not exist/i.test(error.message) ? ('missing' as const) : ('error' as const);
  window.dispatchEvent(new Event('fighters-updated'));
  return 'ok' as const;
}

/** reports a bout against a fighter (counted once per pair a day) */
export async function reportBout(rival: string, won: boolean) {
  if (!supabase || !(await signedIn())) return false;
  const { data, error } = await supabase.rpc('fighter_bout', { p_rival: rival, p_won: won });
  if (!error && data) window.dispatchEvent(new Event('fighters-updated'));
  return !error && !!data;
}

export function useFighters() {
  const [list, setList] = useState<Fighter[] | 'missing' | null>(null);
  const load = useCallback(async () => {
    if (!supabase) return setList(null);
    const { data, error } = await supabase.rpc('fighter_list', { p_limit: 20 });
    if (error) return setList(/function|schema cache|does not exist/i.test(error.message) ? 'missing' : null);
    setList(data as Fighter[]);
  }, []);
  useEffect(() => {
    load();
    window.addEventListener('fighters-updated', load);
    return () => window.removeEventListener('fighters-updated', load);
  }, [load]);
  return list;
}

/** built-in sparring partners, so the arena is never empty */
export const SPARRING: Fighter[] = [
  {
    id: 'bot-spinner',
    nick: '🤖 Вертушка',
    wins: 0,
    losses: 0,
    me: false,
    code: `while True:
    if light() > 50:
        motors(-70, -70)
        wait(0.3)
        right(120)
    elif sonar() < 70:
        motors(80, 80)
    else:
        motors(40, -40)
`,
  },
  {
    id: 'bot-tank',
    nick: '🤖 Танк',
    wins: 0,
    losses: 0,
    me: false,
    code: `# медленно, но всегда вперёд
while True:
    if light() > 50:
        motors(-60, -60)
        wait(0.4)
        left(140, 70)
    elif sonar() < 120:
        motors(100, 100)
    else:
        motors(55, -25)
`,
  },
];
