import { Button, Input } from '@heroui/react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calculator, FlaskConical, Lightbulb, Maximize2, PanelRightClose, Pause, Play, RotateCcw, Scissors } from 'lucide-react';
import type { ProblemGen } from '../../lib/problems';
import { problemOf, sceneOf } from '../../lib/problems';
import type { Question } from '../../lib/quiz';
import { calculate, formulaHint, showNumber, simOfProblem, simOfTopic } from '../../lib/solveTools';
import { SimView } from '../SimView';
import { Segmented } from '../lab/LabUI';
import { toggleFullscreen } from '../lab/stageTools';
import { renderSim } from '../sims/volume';
import { hasScene, SCENE_SECONDS, sceneSim } from './problemScenes';

type Lang = 'ru' | 'en';
const KEY = 'stem-solve-panel';
const readOpen = () => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
};

/* ---------- the animated scene of one problem ---------- */

const SceneStage: React.FC<{ lang: Lang; id: string; n: Record<string, number>; answer: string }> = ({ lang, id, n, answer }) => {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const [playing, setPlaying] = useState(true);
  const on = useRef(playing);
  on.current = playing;
  const sim = useMemo(() => sceneSim(id, n, answer), [id, n, answer]);
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  useEffect(() => {
    time.current = 0;
  }, [id, n]);
  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (on.current) time.current = (time.current + Math.min(0.05, (now - last) / 1000)) % SCENE_SECONDS;
      last = now;
      renderSim(c, ctx, sim, { t: time.current, p: {}, mode: 'default', lang });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [sim, lang]);
  return (
    <div ref={box} className="lab-stage relative rounded-xl overflow-hidden flex items-center bg-[#111214]">
      <canvas ref={canvas} width={960} height={540} className="block w-full h-auto select-none" role="img" aria-label={L('Рисунок к задаче с её числами', 'A picture of the problem with its numbers')} />
      <div className="absolute right-2 bottom-2 flex gap-1">
        <Button isIconOnly size="sm" variant="secondary" aria-label={playing ? L('Пауза', 'Pause') : L('Играть', 'Play')} onPress={() => setPlaying((v) => !v)}>
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </Button>
        <Button
          isIconOnly
          size="sm"
          variant="secondary"
          aria-label={L('Сначала', 'Restart')}
          onPress={() => {
            time.current = 0;
            setPlaying(true);
          }}
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button isIconOnly size="sm" variant="secondary" aria-label={L('На весь экран', 'Full screen')} onPress={() => toggleFullscreen(box.current)}>
          <Maximize2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

/* ---------- the question on the left, its simulation on the right ---------- */

/** lays a question out beside the scene with its numbers and the lab of its topic; without either it is a plain column */
export const SolveDesk: React.FC<{ lang: Lang; q: Question; solved: boolean; gen?: ProblemGen; topicId?: string; children: React.ReactNode }> = ({ lang, q, solved, gen, topicId, children }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [open, setOpen] = useState(readOpen);
  const [tab, setTab] = useState<'scene' | 'lab'>('scene');
  const from = useMemo(() => problemOf(q), [q]);
  const kind = gen ?? from?.gen;
  const scene = useMemo(() => {
    const s = from && sceneOf(from.gen, from.seed);
    return s && hasScene(s.id) ? s : null;
  }, [from]);
  const sim = useMemo(() => (topicId ? simOfTopic(topicId) : undefined) ?? (kind ? simOfProblem(kind) : undefined), [topicId, kind]);
  const show = (v: boolean) => {
    setOpen(v);
    try {
      localStorage.setItem(KEY, v ? 'on' : 'off');
    } catch {
      // private mode: the choice lives until the page closes
    }
  };
  const right = q.options[q.correct];
  const view = scene && (tab === 'scene' || !sim) ? 'scene' : 'lab';
  const any = !!scene || !!sim;
  return (
    <div className={any && open ? 'grid lg:grid-cols-2 gap-5 items-start' : 'max-w-3xl'}>
      <div className="flex flex-col gap-4 min-w-0">
        {children}
        {any && !open && (
          <Button variant="outline" className="self-start text-sm" onPress={() => show(true)}>
            <FlaskConical className="w-4 h-4" strokeWidth={1.75} />
            {L('Показать симуляцию рядом', 'Show the simulation')}
          </Button>
        )}
      </div>
      {any && open && (
        <aside className="flex flex-col gap-3 min-w-0 lg:sticky lg:top-20" aria-label={L('Симуляция к задаче', 'Simulation for the problem')}>
          <div className="flex items-center gap-2">
            {scene && sim ? (
              <Segmented
                className="flex-1"
                value={view}
                options={[
                  { id: 'scene', label: L('Сцена задачи', 'The problem') },
                  { id: 'lab', label: L('Лаборатория', 'Lab') },
                ]}
                onChange={setTab}
              />
            ) : (
              <span className="flex-1 text-sm font-medium text-ink inline-flex items-center gap-2">
                <FlaskConical className="w-4 h-4" strokeWidth={1.75} />
                {scene ? L('Сцена задачи', 'The problem') : L('Лаборатория по теме', 'Lab for the topic')}
              </span>
            )}
            <Button isIconOnly variant="ghost" size="sm" aria-label={L('Скрыть симуляцию', 'Hide the simulation')} onPress={() => show(false)}>
              <PanelRightClose className="w-4 h-4" strokeWidth={1.75} />
            </Button>
          </div>
          {view === 'scene' && scene ? (
            <>
              <SceneStage lang={lang} id={scene.id} n={scene.n} answer={solved && !right.tex ? right[lang] : '?'} />
              <p className="text-xs text-ink-3">{solved ? L('Теперь на рисунке стоит найденная величина.', 'The picture now shows the value you were looking for.') : L('Числа на рисунке из условия. Вместо «?» появится ответ, когда решишь.', 'The numbers come from the problem. The answer replaces the “?” once you solve it.')}</p>
            </>
          ) : (
            sim && <SimView sim={sim} lang={lang} title={kind?.title[lang]} />
          )}
        </aside>
      )}
    </div>
  );
};

/* ---------- hint, fifty-fifty and calculator ---------- */

export interface SolveHelp {
  hint: { ru: string; en: string } | null;
  hintShown: boolean;
  showHint: () => void;
  /** wrong options taken away */
  hidden: number[];
  halved: boolean;
  halve: (() => void) | null;
}

export function useSolveHelp(q: Question | undefined): SolveHelp {
  const [used, setUsed] = useState<{ id: string; hint: boolean; half: boolean }>({ id: '', hint: false, half: false });
  const mine = q && used.id === q.id ? used : { id: q?.id ?? '', hint: false, half: false };
  const hint = useMemo(() => {
    const gen = q && problemOf(q)?.gen;
    if (!q || !gen) return null;
    const right = q.options[q.correct];
    const ru = formulaHint(gen.id, q.explain?.ru, right.ru);
    return ru ? { ru, en: formulaHint(gen.id, q.explain?.en, right.en) ?? ru } : null;
  }, [q]);
  const wrong = q ? q.options.map((_, i) => i).filter((i) => i !== q.correct) : [];
  // which one stays is fixed by the question, so it does not jump between renders
  const keep = q ? wrong[(q.prompt.ru.length + q.correct) % Math.max(1, wrong.length)] : -1;
  return {
    hint,
    hintShown: mine.hint,
    showHint: () => setUsed({ ...mine, hint: true }),
    halved: mine.half,
    hidden: mine.half ? wrong.filter((i) => i !== keep) : [],
    halve: wrong.length >= 3 ? () => setUsed({ ...mine, half: true }) : null,
  };
}

const KEYS = ['7', '8', '9', '÷', '√', '4', '5', '6', '×', '^', '1', '2', '3', '−', 'π', '0', ',', '(', ')', '+'];

const CalcPad: React.FC<{ lang: Lang }> = ({ lang }) => {
  const [src, setSrc] = useState('');
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const out = showNumber(calculate(src), lang);
  return (
    <div className="rounded-xl border border-line bg-muted p-3 flex flex-col gap-2 max-w-sm">
      <Input
        aria-label={L('Выражение', 'Expression')}
        placeholder={L('например, 240/3 или √(2·10·5)', 'e.g. 240/3 or √(2·10·5)')}
        value={src}
        onChange={(e) => setSrc(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && out) setSrc(out);
        }}
        className="font-mono"
      />
      <div className="font-mono text-lg text-ink min-h-7" aria-live="polite">
        {out ? `= ${out}` : ''}
      </div>
      <div className="grid grid-cols-5 gap-1">
        {KEYS.map((k) => (
          <Button key={k} size="sm" variant="secondary" className="w-full min-w-0 font-mono" onPress={() => setSrc((s) => s + (k === '√' ? '√(' : k))}>
            {k}
          </Button>
        ))}
        <Button size="sm" variant="outline" className="col-span-2 w-full" onPress={() => setSrc('')}>
          {L('Сброс', 'Clear')}
        </Button>
        <Button size="sm" variant="outline" className="w-full min-w-0" aria-label={L('Стереть символ', 'Delete a character')} onPress={() => setSrc((s) => s.slice(0, -1))}>
          ⌫
        </Button>
        <Button size="sm" className="col-span-2 w-full" isDisabled={!out} onPress={() => setSrc(out)}>
          =
        </Button>
      </div>
      <p className="text-xs text-ink-3">{L('Понимает sin, cos, tan (в градусах), lg, ln, %, e и π.', 'Understands sin, cos, tan (degrees), lg, ln, %, e and π.')}</p>
    </div>
  );
};

export const SolveHelpers: React.FC<{ lang: Lang; help: SolveHelp; answered: boolean; calcOnly?: boolean }> = ({ lang, help, answered, calcOnly }) => {
  const [calc, setCalc] = useState(false);
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {!calcOnly && !answered && help.hint && !help.hintShown && (
          <Button size="sm" variant="secondary" onPress={help.showHint}>
            <Lightbulb className="w-4 h-4" strokeWidth={1.75} />
            {L('Подсказать формулу', 'Show the formula')}
          </Button>
        )}
        {!calcOnly && !answered && help.halve && !help.halved && (
          <Button size="sm" variant="secondary" onPress={help.halve}>
            <Scissors className="w-4 h-4" strokeWidth={1.75} />
            {L('Убрать два неверных', 'Remove two wrong ones')}
          </Button>
        )}
        <Button size="sm" variant={calc ? 'primary' : 'secondary'} aria-expanded={calc} onPress={() => setCalc((v) => !v)}>
          <Calculator className="w-4 h-4" strokeWidth={1.75} />
          {L('Калькулятор', 'Calculator')}
        </Button>
      </div>
      {!calcOnly && help.hint && help.hintShown && <p className="rounded-lg bg-accent-soft px-3 py-2 font-mono text-[15px] text-ink break-words">{help.hint[lang]}</p>}
      {!calcOnly && help.halved && !answered && <p className="text-xs text-ink-3">{L('С этой помощью верный ответ засчитается, но серия не вырастет.', 'With this help a right answer still counts, but the streak does not grow.')}</p>}
      {calc && <CalcPad lang={lang} />}
    </div>
  );
};
