import { Button } from '@heroui/react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, RotateCcw, SkipForward } from 'lucide-react';
import { progress } from '../../lib/progress';
import type { PartInfo } from '../../lib/three/ThreeStage';
import { MiniPlot } from '../lab/MiniPlot';
import { readNumber } from '../lab/Journal';
import { Choice } from '../ui/Choice';
import type { Lang, SimParam, T2 } from './kit';
import type { Hit } from './volume';

export interface Reading {
  label: T2;
  value: string;
  tone?: 'good' | 'bad';
}

const UNITS: [RegExp, string][] = [
  [/мм рт\. ст\./g, 'mmHg'],
  [/млрд лет/g, 'bn years'],
  [/млн лет/g, 'm years'],
  [/ммоль\/л/g, 'mmol/L'],
  [/м\/с/g, 'm/s'],
  [/кДж/g, 'kJ'],
  [/нДж/g, 'nJ'],
  [/Дж/g, 'J'],
  [/кПа/g, 'kPa'],
  [/Па/g, 'Pa'],
  [/кВт/g, 'kW'],
  [/Вт/g, 'W'],
  [/пФ/g, 'pF'],
  [/нКл/g, 'nC'],
  [/моль/g, 'mol'],
  [/см/g, 'cm'],
  [/мм/g, 'mm'],
  [/мл/g, 'ml'],
  [/кг/g, 'kg'],
  [/ В$/g, ' V'],
  [/ А$/g, ' A'],
  [/ Н$/g, ' N'],
  [/ м$/g, ' m'],
  [/ с$/g, ' s'],
];
/** readings are written with Russian units, some as «слабый · weak»: show the half and the units of the chosen language */
export function localValue(value: string, lang: Lang) {
  const two = value.split(' · ');
  if (two.length === 2) return lang === 'ru' ? two[0] : two[1];
  return lang === 'ru' ? value : UNITS.reduce((s, [re, u]) => s.replace(re, u), value);
}

const unitOf = (value: string) => value.match(/^[×≈−-]?\s*[\d.,\s]+(?:e[+-]?\d+)?\s*([^\d\s/→±].*)$/)?.[1] ?? '';

/** how any reading depends on any slider or on time, worked out by the simulation itself */
export const DependenceGraph: React.FC<{
  lang: Lang;
  params: SimParam[];
  p: Record<string, number>;
  t: number;
  duration: number;
  read: (p: Record<string, number>, t: number) => Reading[];
}> = ({ lang, params, p, t, duration, read }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const N = 60;
  const xs = [...params.filter((d) => (d.max - d.min) / d.step >= 3).map((d) => ({ id: d.id, label: d.label[lang] + (d.unit ? `, ${d.unit}` : '') })), { id: 't', label: L('Время, с', 'Time, s') }];
  const now = read(p, t);
  const ys = now.map((m, i) => ({ i, id: String(i), label: m.label[lang] })).filter(({ i }) => Number.isFinite(readNumber(now[i].value)));
  const tick = Math.round(t * 4) / 4;
  const sample = (x: string, y: number): [number, number][] => {
    const d = params.find((q) => q.id === x);
    return Array.from({ length: N + 1 }, (_, i) => {
      const k = i / N;
      const xv = d ? d.min + (d.max - d.min) * k : duration * k * 0.9999;
      const m = d ? read({ ...p, [x]: xv }, tick) : read(p, xv);
      return [xv, readNumber(m[y]?.value ?? '')];
    });
  };
  const flat = (pts: [number, number][]) => {
    const v = pts.map((q) => q[1]).filter(Number.isFinite);
    return Math.max(...v) - Math.min(...v) <= Math.abs(v[0] ?? 0) * 1e-6;
  };
  // open on a pair that really depends on each other
  const [pick, setPick] = useState<{ x: string; y: string }>(() => {
    for (const x of xs) for (const y of ys) if (!flat(sample(x.id, y.i))) return { x: x.id, y: y.id };
    return { x: xs[0].id, y: ys[0]?.id ?? '0' };
  });
  const yi = Number(pick.y);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pts = useMemo(() => sample(pick.x, yi), [pick.x, yi, p, tick, duration, lang]);
  const yNow = now[yi];
  const unit = yNow ? localValue(unitOf(yNow.value), lang) : '';
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Choice label={L('Что меняем', 'What changes')} className="min-w-52 flex-1" value={pick.x} onChange={(x) => setPick((s) => ({ ...s, x }))} options={xs.map((x) => ({ value: x.id, label: x.label }))} />
        <Choice label={L('За чем следим', 'What we watch')} className="min-w-52 flex-1" value={pick.y} onChange={(y) => setPick((s) => ({ ...s, y }))} options={ys.map((y) => ({ value: y.id, label: y.label }))} />
      </div>
      <MiniPlot
        lang={lang}
        points={pts}
        now={yNow ? [pick.x === 't' ? t : p[pick.x], readNumber(yNow.value)] : null}
        xLabel={xs.find((x) => x.id === pick.x)?.label ?? ''}
        yLabel={(yNow?.label[lang] ?? '') + (unit && !(yNow?.label[lang] ?? '').includes(unit) ? `, ${unit}` : '')}
      />
      {flat(pts) && <p className="text-sm text-ink-2">{L('Линия ровная: эта величина от выбранной не зависит.', 'A flat line: this quantity does not depend on the chosen one.')}</p>}
    </div>
  );
};

export interface PartGame {
  target: PartInfo | null;
  right: number;
  wrong: number;
  /** what was clicked by mistake */
  last: { ok: boolean; title: T2 } | null;
  /** the target is outlined on the stage */
  shown: boolean;
}
export const ROUND = 5;
const START: PartGame = { target: null, right: 0, wrong: 0, last: null, shown: false };

/** «Найди деталь»: names a part of the scene, the learner clicks it on the stage */
export function usePartGame(on: boolean, hits: React.MutableRefObject<Hit[]>, goalId: string) {
  const [game, setGame] = useState<PartGame>(START);
  const need = Math.min(ROUND, Math.max(3, new Set(hits.current.map((h) => h.info.title.en)).size));
  const pickNext = (not?: string): PartInfo | null => {
    const parts = [...new Map(hits.current.map((h) => [h.info.title.en, h.info])).values()];
    const pool = parts.filter((x) => x.title.en !== not);
    return (pool.length ? pool : parts)[Math.floor(Math.random() * (pool.length || parts.length))] ?? null;
  };
  const missing = useRef(0);
  useEffect(() => {
    if (!on) {
      setGame(START);
      return;
    }
    setGame({ ...START, target: pickNext() });
    // a part can leave the scene as the process goes on: then ask for another
    const id = window.setInterval(() => {
      setGame((g) => {
        if (g.right >= need) return g;
        const there = g.target && hits.current.some((h) => h.info.title.en === g.target!.title.en);
        missing.current = there ? 0 : missing.current + 1;
        if (there || missing.current < 3) return g;
        missing.current = 0;
        return { ...g, target: pickNext(), shown: false };
      });
    }, 500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, goalId]);
  const done = game.right >= need;
  useEffect(() => {
    if (done && game.wrong <= 1) progress.recordGoal(goalId);
  }, [done, game.wrong, goalId]);
  return {
    game,
    need,
    done,
    click(info: PartInfo | null) {
      if (!info || !game.target || done) return;
      const ok = info.title.en === game.target.title.en;
      setGame((g) => (ok ? { target: pickNext(info.title.en), right: g.right + (g.shown ? 0 : 1), wrong: g.wrong, last: { ok, title: info.title }, shown: false } : { ...g, wrong: g.wrong + 1, last: { ok, title: info.title } }));
    },
    skip: () => setGame((g) => ({ ...g, target: pickNext(g.target?.title.en), last: null, shown: false })),
    show: () => setGame((g) => ({ ...g, shown: true })),
    again: () => setGame({ ...START, target: pickNext() }),
  };
}

export const PartGamePanel: React.FC<{ lang: Lang; api: ReturnType<typeof usePartGame> }> = ({ lang, api }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const { game, need, done } = api;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-1.5" aria-label={`${game.right} / ${need}`}>
        {Array.from({ length: need }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < game.right ? 'bg-accent' : 'bg-muted'}`} />
        ))}
      </div>
      {done ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-base font-semibold text-ink mr-auto">{game.wrong === 0 ? L('Все части найдены без ошибок.', 'Every part found without a mistake.') : L('Все части найдены.', 'Every part found.')}</p>
          <Button size="sm" onPress={api.again}>
            <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
            {L('Ещё раз', 'Again')}
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-ink mr-auto">
              <span className="block text-sm text-ink-2">{L('Нажми на сцене', 'Click on the stage')}</span>
              <span className="text-lg font-semibold">{game.target?.title[lang] ?? '…'}</span>
            </p>
            <Button size="sm" variant="outline" onPress={api.show}>
              <Eye className="w-4 h-4" strokeWidth={1.75} />
              {L('Показать', 'Show')}
            </Button>
            <Button size="sm" variant="ghost" onPress={api.skip}>
              <SkipForward className="w-4 h-4" strokeWidth={1.75} />
              {L('Другая часть', 'Another part')}
            </Button>
          </div>
          <p className={`min-h-5 text-sm ${game.last?.ok ? 'text-[#1A8F50]' : 'text-[#C2363B]'}`} aria-live="polite">
            {game.last && (game.last.ok ? L('Верно', 'Right') : L('Это другая часть', 'That is another part'))}
            {game.last && ': '}
            {game.last && <span>{game.last.title[lang]}</span>}
          </p>
        </>
      )}
    </div>
  );
};
