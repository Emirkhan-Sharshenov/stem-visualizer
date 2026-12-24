import { Button } from '@heroui/react';
import React, { useEffect, useRef, useState } from 'react';
import { Check, Lightbulb, Target } from 'lucide-react';
import { progress, useProgress } from '../../lib/progress';

type T2 = { ru: string; en: string };

/** One goal in a lab: `ok` is worked out from the lab's live state on every render */
export interface Mission {
  id: string;
  text: T2;
  hint: T2;
  ok: boolean;
}

/** shorthand: goal('id', ['ru', 'en'], ['подсказка', 'hint'], condition) */
export const goal = (id: string, text: [string, string], hint: [string, string], ok: boolean): Mission => ({ id, text: { ru: text[0], en: text[1] }, hint: { ru: hint[0], en: hint[1] }, ok });

const HOLD_MS = 500; // a slider passing through the right value on its way does not count

/**
 * Goals for a lab, ticked off by the lab itself. A goal counts when its condition holds for half a second,
 * and never for the state the lab opens in: the learner has to bring it about.
 */
export const Missions: React.FC<{ lang: 'ru' | 'en'; lab: string; list: Mission[]; className?: string }> = ({ lang, lab, list, className = '' }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const goals = useProgress().goals ?? {};
  const [hint, setHint] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  // conditions already true when the lab opened have to become false first
  const armed = useRef<Record<string, boolean>>({});
  const timers = useRef<Record<string, number>>({});

  useEffect(() => {
    list.forEach((g) => {
      const id = `${lab}/${g.id}`;
      if (!g.ok) {
        armed.current[id] = true;
        window.clearTimeout(timers.current[id]);
        delete timers.current[id];
      } else if (armed.current[id] && !timers.current[id] && !progress.get().goals?.[id]) {
        timers.current[id] = window.setTimeout(() => {
          progress.recordGoal(id);
          setFresh(g.id);
        }, HOLD_MS);
      }
    });
  });
  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach((x) => window.clearTimeout(x));
  }, []);

  if (!list.length) return null;
  const done = list.filter((g) => goals[`${lab}/${g.id}`]).length;
  const next = list.find((g) => !goals[`${lab}/${g.id}`]);
  return (
    <section className={`rounded-2xl border border-line bg-surface p-4 ${className}`} aria-label={L('Задания', 'Goals')}>
      <div className="flex items-center gap-2">
        <Target className="w-4 h-4 text-accent" strokeWidth={2} />
        <h3 className="text-sm font-semibold text-ink">{L('Задания', 'Goals')}</h3>
        <span className="ml-auto font-mono text-xs text-ink-2" aria-live="polite">
          {done} / {list.length}
        </span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(done / list.length) * 100}%` }} />
      </div>
      <ul className="mt-3 flex flex-col gap-1.5">
        {list.map((g) => {
          const ok = !!goals[`${lab}/${g.id}`];
          return (
            <li key={g.id} className={`rounded-xl px-3 py-2 transition-colors duration-500 ${fresh === g.id ? 'bg-[#1A8F50]/15' : g === next ? 'bg-accent-soft' : 'bg-muted'}`}>
              <div className="flex items-start gap-2.5">
                <span className={`mt-0.5 w-5 h-5 shrink-0 rounded-full flex items-center justify-center border ${ok ? 'bg-[#1A8F50] border-[#1A8F50] text-white' : 'border-line-strong'}`}>{ok && <Check className="w-3 h-3" strokeWidth={3} />}</span>
                <span className={`flex-1 min-w-0 text-sm leading-snug ${ok ? 'text-ink-2' : 'text-ink'}`}>{g.text[lang]}</span>
                {!ok && (
                  <Button variant="ghost" isIconOnly size="sm" className="shrink-0 -my-1" aria-label={L('Подсказка', 'Hint')} aria-expanded={hint === g.id} onPress={() => setHint(hint === g.id ? null : g.id)}>
                    <Lightbulb className="w-4 h-4" strokeWidth={1.75} />
                  </Button>
                )}
              </div>
              {(hint === g.id || (ok && fresh === g.id)) && <p className="mt-1.5 ml-[30px] text-[13px] leading-relaxed text-ink-2">{g.hint[lang]}</p>}
            </li>
          );
        })}
      </ul>
      {!next && <p className="mt-3 text-sm font-medium text-[#1A8F50]">{L('Все задания выполнены.', 'All goals reached.')}</p>}
    </section>
  );
};
