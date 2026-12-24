import { Button } from '@heroui/react';
import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Columns2, Maximize2, RotateCcw } from 'lucide-react';
import type { PartInfo } from '../../lib/three/ThreeStage';
import { InfoCard, Metric, Segmented, Slider } from '../lab/LabUI';
import { Timeline, useTimeline } from '../lab/Timeline';
import { Journal, readNumber } from '../lab/Journal';
import { Mission, Missions } from '../lab/Missions';
import { saveSnapshot, toggleFullscreen } from '../lab/stageTools';
import { useScreenDetail } from '../../lib/pageContext';
import { GUIDE } from './guide';
import { DependenceGraph, localValue, PartGamePanel, Reading, usePartGame } from './SimTools';
import { findHit, Hit, renderSim } from './volume';
import { alpha, C, Lang, SimDef, SimParam, Stage, tag } from './kit';
import { HAS_3D } from './three/keys';

const Sim3D = lazy(() => import('./three/Sim3D'));

const W = 960;
const H = 540;

type Tool = 'goals' | 'graph' | 'journal' | 'parts';
const showParam = (d: SimParam, v: number) => `${v.toFixed(d.digits ?? (d.step < 1 ? String(d.step).split('.')[1]?.length ?? 1 : 0))}${d.unit ? ` ${d.unit}` : ''}`;

/** the frozen experiment next to the live one: same clock, its own parameters */
const FrozenStage: React.FC<{ sim: SimDef; mode: string; lang: Lang; p: Record<string, number>; timeRef: React.MutableRefObject<number> }> = ({ sim, mode, lang, p, timeRef }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dur = typeof sim.duration === 'function' ? sim.duration(mode, p) : sim.duration;
      renderSim(canvas, ctx, sim, { t: Math.min(timeRef.current, dur), p, mode, lang });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [sim, mode, lang, p, timeRef]);
  return <canvas ref={ref} width={W} height={H} className="block w-full h-auto select-none" />;
};

/**
 * Host for a timeline-driven 2D process: canvas stage, play/pause/rewind with stage marks,
 * mode switch, parameter sliders, live metrics and clickable parts with info cards.
 */
export const ProcessSim: React.FC<{
  lang: Lang;
  sim: SimDef;
  mode?: string;
  /** start paused (used by predict-then-check challenges) */
  autoplay?: boolean;
  /** initial parameter values */
  initialParams?: Record<string, number>;
  /** hide mode switch and sliders */
  locked?: boolean;
}> = ({ lang, sim, mode: initialMode, autoplay = true, initialParams, locked = false }) => {
  const [mode, setMode] = useState(initialMode ?? sim.modes?.[0]?.id ?? 'default');
  const paramDefs = useMemo(() => (typeof sim.params === 'function' ? sim.params(mode) : sim.params ?? []), [sim, mode]);
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(Object.entries(initialParams ?? {}).map(([k, v]) => [`${initialMode ?? sim.modes?.[0]?.id ?? 'default'}:${k}`, v])),
  );
  const p = useMemo(() => Object.fromEntries(paramDefs.map((d) => [d.id, values[`${mode}:${d.id}`] ?? d.value])), [paramDefs, values, mode]);
  const duration = typeof sim.duration === 'function' ? sim.duration(mode, p) : sim.duration;
  const stages: Stage[] = useMemo(() => (typeof sim.stages === 'function' ? sim.stages(mode, p) : sim.stages ?? []), [sim, mode, p]);
  const tl = useTimeline(duration, { loop: sim.loop ?? true, autoplay });
  const [selected, setSelected] = useState<PartInfo | null>(null);
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const key = `${sim.id}:${mode}`;
  const guide = GUIDE[key];
  /** every reading of this mode: the engine's own and the extra ones from the guide */
  const read = (q: Record<string, number>, t: number): Reading[] => [...(sim.metrics?.({ t, p: q, mode }) ?? []), ...(guide?.metrics?.(q, t) ?? [])];
  const [tool, setTool] = useState<Tool | null>(null);
  const [frozen, setFrozen] = useState<Record<string, number> | null>(null);
  const [partCount, setPartCount] = useState(0);
  const [want3d, setWant3d] = useState(false);
  const in3d = want3d && HAS_3D.has(key);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hitsRef = useRef<Hit[]>([]);
  const hoverRef = useRef<{ x: number; y: number } | null>(null);
  const metrics = read(p, tl.time);
  const hasGraph = !locked && metrics.some((m) => Number.isFinite(readNumber(m.value)));
  const tools: { id: Tool; label: string }[] = locked
    ? []
    : [
        ...(guide?.goals?.length ? [{ id: 'goals' as const, label: L('Задания', 'Goals') }] : []),
        ...(hasGraph ? [{ id: 'graph' as const, label: L('График', 'Graph') }] : []),
        ...(metrics.length > 0 || paramDefs.length > 0 ? [{ id: 'journal' as const, label: L('Журнал', 'Journal') }] : []),
        ...(partCount >= 3 && !in3d ? [{ id: 'parts' as const, label: L('Найди часть', 'Find the part') }] : []),
      ];
  const openTool = tools.find((x) => x.id === tool)?.id ?? tools[0]?.id;
  const parts = usePartGame(!locked && openTool === 'parts' && tool === 'parts', hitsRef, `${key}/parts`);
  const target = parts.game.shown ? parts.game.target : null;
  const playing = tool === 'parts' && openTool === 'parts' && !parts.done;
  const live = useRef({ p, mode, lang, selected, target, playing, in3d });
  live.current = { p, mode, lang, selected, target, playing, in3d };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    let frames = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const st = live.current;
      if (st.in3d) return;
      const hits = renderSim(canvas, ctx, sim, { t: tl.timeRef.current, p: st.p, mode: st.mode, lang: st.lang });
      hitsRef.current = hits;
      if (++frames % 30 === 1) setPartCount(new Set(hits.map((x) => x.info.title.en)).size);

      // Hover / selection ring with the part's name
      const hv = hoverRef.current;
      const over = hv ? findHit(hits, hv.x, hv.y) : null;
      const marked = st.playing ? st.target : st.selected;
      const sel = marked ? hits.find((x) => x.info.title.en === marked.title.en) : null;
      [sel, over].forEach((hh, k) => {
        if (!hh) return;
        ctx.strokeStyle = alpha(C.sky, k === 0 ? 0.95 : 0.6);
        ctx.lineWidth = 2;
        ctx.setLineDash(k === 0 ? [] : [4, 3]);
        ctx.beginPath();
        if (hh.r !== undefined) ctx.arc(hh.x, hh.y, hh.r + 4, 0, Math.PI * 2);
        else ctx.rect(hh.x - 3, hh.y - 3, hh.w! + 6, hh.h! + 6);
        ctx.stroke();
        ctx.setLineDash([]);
      });
      // in the «find the part» game the name would give the answer away
      if (over && !st.playing) {
        const ty = over.r !== undefined ? over.y - over.r - 18 : over.y - 16;
        tag(ctx, over.info.title[st.lang], over.x + (over.w ?? 0) / 2, Math.max(14, ty), { color: C.sky });
      }
      canvas.style.cursor = over ? 'pointer' : 'default';
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [sim, tl.timeRef]);

  const toLogical = (e: React.PointerEvent | React.MouseEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const switchMode = (m: string) => {
    setMode(m);
    setSelected(null);
    setFrozen(null);
    tl.seek(0);
    tl.play();
  };

  const active = [...stages].reverse().find((s) => tl.time >= s.t);
  const tip = guide?.tip ?? sim.tip?.(mode);
  const missions: Mission[] = (guide?.goals ?? []).map((g) => ({ id: g.id, text: g.text, hint: g.hint, ok: g.check(p, (i) => readNumber(metrics[i]?.value ?? '')) }));
  const changed = paramDefs.some((d) => p[d.id] !== d.value);
  const old = frozen ? read(frozen, tl.time) : null;
  const modeName = sim.modes?.find((m) => m.id === mode)?.label[lang];
  const caption = [modeName ? `${sim.title[lang]}: ${modeName}` : sim.title[lang], ...paramDefs.map((d) => `${d.label[lang]} ${showParam(d, p[d.id])}`)].join('  ·  ');
  useScreenDetail(
    'lab',
    locked
      ? ''
      : `${sim.title.ru}${modeName ? `, ${modeName}` : ''}. Сейчас: ${active?.label.ru ?? ''}. ${paramDefs.map((d) => `${d.label.ru} = ${showParam(d, p[d.id])}`).join('; ')}. ${read(p, Math.floor(tl.time / 2) * 2).map((m) => `${m.label.ru} = ${m.value}`).join('; ')}`,
  );

  return (
    <div className="flex flex-col gap-3 w-full">
      {!locked && sim.modes && sim.modes.length > 1 && (
        <Segmented value={mode} onChange={switchMode} options={sim.modes.map((m) => ({ id: m.id, label: m.label[lang] }))} />
      )}
      <div className={frozen ? 'grid md:grid-cols-2 gap-3' : ''}>
        {frozen && (
          <div className="lab-stage relative rounded-xl overflow-hidden border border-[#1F2126]">
            {in3d ? (
              <Suspense fallback={<div className="w-full aspect-video" />}>
                <Sim3D key={key} id={key} lang={lang} p={frozen} timeRef={tl.timeRef} />
              </Suspense>
            ) : (
              <FrozenStage sim={sim} mode={mode} lang={lang} p={frozen} timeRef={tl.timeRef} />
            )}
            <span className="pointer-events-none absolute top-3 left-3 px-2 py-1 rounded-md bg-[#1A1C21]/90 border border-[#2c2f36] text-[12px] text-[#EDEDED]">{L('Опыт 1, закреплён', 'Experiment 1, pinned')}</span>
          </div>
        )}
      <div ref={stageRef} className="lab-stage relative rounded-xl overflow-hidden border border-[#1F2126] flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className={`${in3d ? 'hidden' : 'block'} w-full h-auto max-h-screen object-contain touch-none select-none`}
          onPointerMove={(e) => (hoverRef.current = toLogical(e))}
          onPointerLeave={() => (hoverRef.current = null)}
          onClick={(e) => {
            const pt = toLogical(e);
            const hh = findHit(hitsRef.current, pt.x, pt.y);
            if (live.current.playing) parts.click(hh?.info ?? null);
            else setSelected(hh ? hh.info : null);
          }}
        />
        {in3d && (
          <Suspense fallback={<div className="w-full aspect-video flex items-center justify-center text-sm text-[#8C8F98]">{L('Загружаем 3D…', 'Loading 3D…')}</div>}>
            <Sim3D key={key} id={key} lang={lang} p={p} timeRef={tl.timeRef} onPick={setSelected} />
          </Suspense>
        )}
        <span className="pointer-events-none absolute top-3 left-3 px-2 py-1 rounded-md bg-[#1A1C21]/90 border border-[#2c2f36] text-[12px] text-[#EDEDED]">
          {frozen ? L('Опыт 2, меняется', 'Experiment 2, live') : sim.title[lang]}
        </span>
        <div className="absolute top-3 right-3 z-10 flex gap-1.5">
          {HAS_3D.has(key) && (
            <Button
              variant={in3d ? 'primary' : 'outline'}
              size="sm"
              className="h-8 px-3 text-xs font-semibold"
              aria-pressed={in3d}
              aria-label={in3d ? L('Вернуть плоский рисунок', 'Back to the flat drawing') : L('Показать в 3D', 'Show in 3D')}
              onPress={() => {
                setSelected(null);
                setWant3d(!in3d);
              }}
            >
              3D
            </Button>
          )}
          <Button variant="outline" isIconOnly size="sm" className="w-8" aria-label={L('Сохранить снимок', 'Save a picture')} onPress={() => saveSnapshot(in3d ? stageRef.current?.querySelector<HTMLCanvasElement>('canvas:not(.hidden)') : canvasRef.current, key.replace(':', '-'), caption)}>
            <Camera className="w-4 h-4" strokeWidth={1.75} />
          </Button>
          <Button variant="outline" isIconOnly size="sm" className="w-8" aria-label={L('Во весь экран', 'Full screen')} onPress={() => toggleFullscreen(stageRef.current)}>
            <Maximize2 className="w-4 h-4" strokeWidth={1.75} />
          </Button>
        </div>
        <InfoCard lang={lang} info={selected} onClose={() => setSelected(null)} />
      </div>
      </div>

      <Timeline lang={lang} tl={tl} marks={locked ? [] : stages} />

      {!locked && active?.text && (
        <p className="text-[14.5px] leading-relaxed text-ink bg-surface border border-line rounded-xl px-4 py-3">
          <span className="font-medium text-accent">{active.label[lang]}. </span>
          {active.text[lang]}
        </p>
      )}

      {!locked && (paramDefs.length > 0 || metrics.length > 0) && (
        <div className="grid md:grid-cols-2 gap-3">
          {paramDefs.length > 0 && (
            <div className="bg-surface border border-line rounded-xl p-4 flex flex-col gap-4">
              {paramDefs.map((d) => (
                <Slider
                  key={mode + d.id}
                  label={d.label[lang]}
                  value={p[d.id]}
                  min={d.min}
                  max={d.max}
                  step={d.step}
                  format={(v) => showParam(d, v)}
                  onChange={(v) => setValues((s) => ({ ...s, [`${mode}:${d.id}`]: v }))}
                />
              ))}
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant={frozen ? 'primary' : 'outline'} onPress={() => setFrozen(frozen ? null : { ...p })}>
                  <Columns2 className="w-4 h-4" strokeWidth={1.75} />
                  {frozen ? L('Убрать сравнение', 'Stop comparing') : L('Сравнить два опыта', 'Compare two experiments')}
                </Button>
                {changed && (
                  <Button size="sm" variant="ghost" onPress={() => setValues((s) => ({ ...s, ...Object.fromEntries(paramDefs.map((d) => [`${mode}:${d.id}`, d.value])) }))}>
                    <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
                    {L('Вернуть значения', 'Reset values')}
                  </Button>
                )}
              </div>
              {frozen && <p className="text-[13px] leading-relaxed text-ink-2">{L('Опыт 1 закреплён. Двигай ползунки: меняется только опыт 2, время у них общее.', 'Experiment 1 is pinned. Move the sliders: only experiment 2 changes, and they share one clock.')}</p>}
            </div>
          )}
          {metrics.length > 0 && (
            <div className={`grid grid-cols-2 gap-2 content-start ${paramDefs.length === 0 ? 'md:col-span-2 sm:grid-cols-4' : ''}`}>
              {metrics.map((m, i) => (
                <Metric
                  key={m.label.en}
                  label={m.label[lang]}
                  value={
                    old?.[i] ? (
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-ink-2 text-[0.8em]">{localValue(old[i].value, lang)}</span>
                        <span aria-hidden>→</span>
                        {localValue(m.value, lang)}
                      </span>
                    ) : (
                      localValue(m.value, lang)
                    )
                  }
                  tone={m.tone}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {!locked && tip && (
        <p className="text-[13.5px] leading-relaxed text-ink bg-muted rounded-lg px-3 py-2">
          <span className="text-accent font-medium">{lang === 'ru' ? 'Обрати внимание: ' : 'Notice: '}</span>
          {tip[lang]}
        </p>
      )}

      {openTool && (
        <div className="flex flex-col gap-3">
          {tools.length > 1 && <Segmented value={openTool} onChange={(x) => setTool(x)} options={tools} />}
          {openTool === 'goals' && <Missions key={key} lang={lang} lab={key} list={missions} />}
          {openTool === 'graph' && (
            <div className="rounded-2xl border border-line bg-surface p-4">
              <DependenceGraph key={key} lang={lang} params={paramDefs} p={p} t={tl.time} duration={duration} read={read} />
            </div>
          )}
          {openTool === 'journal' && (
            <Journal
              key={key}
              lang={lang}
              name={key.replace(':', '-')}
              read={() => [
                { label: L('Время, с', 'Time, s'), value: tl.timeRef.current.toFixed(1) },
                ...paramDefs.map((d) => ({ label: d.label[lang], value: showParam(d, p[d.id]) })),
                ...read(p, tl.timeRef.current).map((m) => ({ label: m.label[lang], value: localValue(m.value, lang) })),
              ]}
            />
          )}
          {openTool === 'parts' && (
            <div className="rounded-2xl border border-line bg-surface p-4">
              {tool === 'parts' ? <PartGamePanel lang={lang} api={parts} /> : <Button onPress={() => setTool('parts')}>{L('Начать игру «Найди часть»', 'Start the “Find the part” game')}</Button>}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
