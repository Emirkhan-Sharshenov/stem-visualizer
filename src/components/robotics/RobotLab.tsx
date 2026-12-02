import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, ChevronUp, Play, Repeat, RotateCcw, Square, Star, Trash2, Trophy } from 'lucide-react';
import { RangeSlider } from '../ui/RangeSlider';
import { progress } from '../../lib/progress';
import { readLabIntent } from '../../lib/labTasks';
import { submitLap } from '../../lib/cup';
import { CupBoard } from './CupBoard';
import { Fighter, reportBout, saveFighter, SPARRING, useFighters } from '../../lib/fighters';
import { DebugBar } from './DebugBar';
import { askMentor, explainError } from '../../lib/codeHelp';
import { glow, STAGE } from '../../lib/stage';
import { CustomMap, customWorld, EMPTY_MAP, PySim, PyStatus, WORLDS } from './pysim';
import { bodyCorners, clampPower, FIELD, hitsWall, lightAt, makeRobot, nearestAround, onRobot, RANGE_MAX, rangeAt, Robot, ROBOT, ROOMS, Seg, stepRobot, TRACKS, Vec } from './robot';

type Lang = 'ru' | 'en';
type Tab = 'line' | 'range' | 'code' | 'py' | 'parts' | 'arm';
const TABS: Tab[] = ['code', 'py', 'line', 'range', 'parts', 'arm'];
const Parts3D = lazy(() => import('./Parts3D'));
const Arm3D = lazy(() => import('./Arm3D'));
const TEAL = '#12A594';
const DT = 1 / 240; // physics step
const CTRL = 1 / 50; // the controller runs 50 times a second, like a real microcontroller loop
const deg = (r: number) => (r * 180) / Math.PI;

/* ---------- drawing ---------- */

type View = { s: number; w: number; h: number; dpr: number };

function setup(cv: HTMLCanvasElement): { ctx: CanvasRenderingContext2D; v: View } | null {
  const ctx = cv.getContext('2d');
  if (!ctx) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, v: { s: Math.min(w / FIELD.w, h / FIELD.h), w, h, dpr } };
}

/** the table: light for line following (white board, black tape), dark with a grid for walls and programs */
function drawBoard(ctx: CanvasRenderingContext2D, v: View, light: boolean) {
  ctx.fillStyle = STAGE.base;
  ctx.fillRect(0, 0, v.w, v.h);
  const W = FIELD.w * v.s;
  const H = FIELD.h * v.s;
  if (light) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#F1F3F8');
    g.addColorStop(1, '#DCE1EB');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else {
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H / 2, W * 0.7);
    g.addColorStop(0, STAGE.mid);
    g.addColorStop(1, STAGE.base);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.strokeStyle = light ? 'rgba(20,30,60,0.06)' : 'rgba(160,176,230,0.07)';
  ctx.lineWidth = 1;
  for (let x = 30; x < FIELD.w; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x * v.s, 0);
    ctx.lineTo(x * v.s, H);
    ctx.stroke();
  }
  for (let y = 30; y < FIELD.h; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y * v.s);
    ctx.lineTo(W, y * v.s);
    ctx.stroke();
  }
}

function drawTrail(ctx: CanvasRenderingContext2D, v: View, r: Robot, color: string, width = 2) {
  if (r.trail.length < 2) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  r.trail.forEach((p, i) => (i ? ctx.lineTo(p.x * v.s, p.y * v.s) : ctx.moveTo(p.x * v.s, p.y * v.s)));
  ctx.lineTo(r.x * v.s, r.y * v.s);
  ctx.stroke();
}

function drawWalls(ctx: CanvasRenderingContext2D, v: View, walls: Seg[]) {
  ctx.lineCap = 'round';
  for (const [a, b] of walls) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3.4 * v.s;
    ctx.beginPath();
    ctx.moveTo(a.x * v.s + 2, a.y * v.s + 3);
    ctx.lineTo(b.x * v.s + 2, b.y * v.s + 3);
    ctx.stroke();
    ctx.strokeStyle = '#C9A46A';
    ctx.lineWidth = 3 * v.s;
    ctx.beginPath();
    ctx.moveTo(a.x * v.s, a.y * v.s);
    ctx.lineTo(b.x * v.s, b.y * v.s);
    ctx.stroke();
  }
}

/** the robot from above; `leds` are light-sensor spots (lit when they see the line) */
function drawRobot(ctx: CanvasRenderingContext2D, v: View, r: Robot, leds: { p: Vec; dark: boolean }[] = [], tone: [string, string] = ['#2BC4AE', '#0B7A6C']) {
  const s = v.s;
  ctx.save();
  ctx.translate(r.x * s, r.y * s);
  ctx.rotate(r.th);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.roundRect(-ROBOT.len * 0.35 * s + 2, (-ROBOT.wid / 2) * s + 3, ROBOT.len * s, ROBOT.wid * s, 3 * s);
  ctx.fill();
  // wheels
  ctx.fillStyle = '#1B1E27';
  const wl = 7 * s;
  const ww = 2.4 * s;
  ctx.beginPath();
  ctx.roundRect(-wl / 2, (-ROBOT.wid / 2 - 1.6) * s, wl, ww, 1 * s);
  ctx.roundRect(-wl / 2, (ROBOT.wid / 2 - 0.8) * s, wl, ww, 1 * s);
  ctx.fill();
  // tread marks turn with the wheels
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  for (const [side, e] of [[-1, r.el], [1, r.er]] as const) {
    const y0 = side < 0 ? (-ROBOT.wid / 2 - 1.6) * s : (ROBOT.wid / 2 - 0.8) * s;
    for (let k = 0; k < 4; k++) {
      const x = (((-e * 0.6 + k * 1.8) % 7.2) + 7.2) % 7.2 - 3.5;
      ctx.beginPath();
      ctx.moveTo(x * s, y0);
      ctx.lineTo(x * s, y0 + ww);
      ctx.stroke();
    }
  }
  // body
  const g = ctx.createLinearGradient(0, -ROBOT.wid / 2 * s, 0, (ROBOT.wid / 2) * s);
  g.addColorStop(0, r.crashed ? '#E5484D' : tone[0]);
  g.addColorStop(1, r.crashed ? '#A3262A' : tone[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(-ROBOT.len * 0.35 * s, (-ROBOT.wid / 2 + 0.6) * s, ROBOT.len * s, (ROBOT.wid - 1.2) * s, 3 * s);
  ctx.fill();
  // the controller board and the front
  ctx.fillStyle = 'rgba(8,14,24,0.55)';
  ctx.beginPath();
  ctx.roundRect(-ROBOT.len * 0.22 * s, -4 * s, 8 * s, 8 * s, 1.2 * s);
  ctx.fill();
  ctx.fillStyle = '#9EF0E2';
  ctx.beginPath();
  ctx.arc(-ROBOT.len * 0.22 * s + 6.4 * s, -2.6 * s, 0.7 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E8ECFA';
  ctx.beginPath();
  ctx.moveTo((ROBOT.len * 0.65 - 0.6) * s, 0);
  ctx.lineTo((ROBOT.len * 0.65 - 3.4) * s, -2 * s);
  ctx.lineTo((ROBOT.len * 0.65 - 3.4) * s, 2 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  for (const l of leds) {
    glow(ctx, l.p.x * s, l.p.y * s, 4 * s, l.dark ? '255,70,70' : '255,140,120', l.dark ? 0.9 : 0.35);
    ctx.fillStyle = l.dark ? '#FF4646' : '#FFB4A8';
    ctx.beginPath();
    ctx.arc(l.p.x * s, l.p.y * s, 0.9 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** a rolling chart of recent values */
type Series = { color: string; data: number[] };
function drawChart(cv: HTMLCanvasElement | null, series: Series[], lo: number, hi: number, label: string, mark?: number) {
  if (!cv) return;
  const st = setup(cv);
  if (!st) return;
  const { ctx, v } = st;
  ctx.fillStyle = STAGE.base;
  ctx.fillRect(0, 0, v.w, v.h);
  const y = (val: number) => v.h - 6 - ((val - lo) / (hi - lo)) * (v.h - 12);
  ctx.strokeStyle = 'rgba(160,176,230,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, y((lo + hi) / 2));
  ctx.lineTo(v.w, y((lo + hi) / 2));
  ctx.stroke();
  if (mark !== undefined) {
    ctx.strokeStyle = 'rgba(245,165,36,0.7)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(0, y(mark));
    ctx.lineTo(v.w, y(mark));
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const s of series) {
    if (s.data.length < 2) continue;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    const n = 400;
    const from = Math.max(0, s.data.length - n);
    for (let i = from; i < s.data.length; i++) {
      const x = ((i - from) / (n - 1)) * v.w;
      const yy = y(Math.max(lo, Math.min(hi, s.data[i])));
      if (i === from) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.fillStyle = STAGE.soft;
  ctx.font = `11px ${STAGE.font}`;
  ctx.fillText(label, 8, 14);
}

/* ---------- shared bits of UI ---------- */

const Slider: React.FC<{ label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (v: number) => void; digits?: number }> = ({ label, value, min, max, step, unit = '', onChange, digits = 0 }) => (
  <label className="flex flex-col gap-1">
    <span className="flex justify-between text-xs text-ink-2">
      <span>{label}</span>
      <span className="font-mono text-ink">
        {value.toFixed(digits).replace('.', ',')} {unit}
      </span>
    </span>
    <RangeSlider value={value} onChange={onChange} min={min} max={max} step={step} color={TEAL} />
  </label>
);

const Seg2: React.FC<{ items: [string, string][]; value: string; onChange: (id: string) => void }> = ({ items, value, onChange }) => (
  <div className="flex flex-wrap gap-1.5">
    {items.map(([id, label]) => (
      <Button key={id} size="sm" variant={value === id ? 'primary' : 'outline'} className="text-xs" onPress={() => onChange(id)}>
        {label}
      </Button>
    ))}
  </div>
);

const Stat: React.FC<{ k: string; v: string; tone?: string }> = ({ k, v, tone }) => (
  <div className="rounded-xl border border-line bg-surface p-3 min-w-0">
    <div className="text-xs text-ink-2 truncate">{k}</div>
    <div className="font-mono text-lg text-ink truncate" style={tone ? { color: tone } : undefined}>
      {v}
    </div>
  </div>
);

const fmt = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
const readBest = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem('robo-best') || '{}');
  } catch {
    return {};
  }
};
const saveBest = (b: Record<string, number>) => {
  try {
    localStorage.setItem('robo-best', JSON.stringify(b));
  } catch {
    /* private mode */
  }
};

/** runs `tick(dt)` every animation frame while mounted */
function useLoop(tick: (dt: number) => void) {
  const ref = useRef(tick);
  ref.current = tick;
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ref.current(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
}

/* =====================================================================
   1. Line following: relay control with one or two sensors, P and PD
   ===================================================================== */

type LineAlgo = 'relay1' | 'relay2' | 'p' | 'pd';

const LineLab: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [trackId, setTrackId] = useState('oval');
  const [algo, setAlgo] = useState<LineAlgo>('p');
  const [base, setBase] = useState(45);
  const [kp, setKp] = useState(0.8);
  const [kd, setKd] = useState(6);
  const [gap, setGap] = useState(4);
  const [speedUp, setSpeedUp] = useState(1);
  const [running, setRunning] = useState(false);
  const [ui, setUi] = useState({ t: 0, lap: 0, last: 0, sL: 92, sR: 92, pl: 0, pr: 0, e: 0, lost: false });
  const [best, setBest] = useState<Record<string, number>>(readBest);
  const track = useMemo(() => TRACKS.find((t) => t.id === trackId)!, [trackId]);
  const cv = useRef<HTMLCanvasElement>(null);
  const chart = useRef<HTMLCanvasElement>(null);
  const w = useRef({ r: makeRobot(track.start.x, track.start.y, track.start.th), acc: 0, ctrl: 0, ePrev: 0, t: 0, lapStart: 0, prog: 0, idx: -1, laps: 0, last: 0, offFor: 0, lost: false, err: [] as number[], pwL: [] as number[], pwR: [] as number[], sL: 92, sR: 92, uiAt: 0 });
  const params = useRef({ algo, base, kp, kd, gap, running, speedUp });
  params.current = { algo, base, kp, kd, gap, running, speedUp };

  const reset = () => {
    const r = makeRobot(track.start.x, track.start.y, track.start.th);
    w.current = { ...w.current, r, acc: 0, ctrl: 0, ePrev: 0, t: 0, lapStart: 0, prog: 0, idx: -1, laps: 0, last: 0, offFor: 0, lost: false, err: [], pwL: [], pwR: [] };
    setUi({ t: 0, lap: 0, last: 0, sL: 92, sR: 92, pl: 0, pr: 0, e: 0, lost: false });
  };
  useEffect(() => {
    reset();
    setRunning(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId]);

  const sensors = (r: Robot, g: number) => (params.current.algo === 'relay1' ? [onRobot(r, 8, 0)] : [onRobot(r, 8, -g / 2), onRobot(r, 8, g / 2)]);

  useLoop((dtReal) => {
    const s = w.current;
    const P = params.current;
    if (P.running && !s.lost) {
      s.acc += dtReal * P.speedUp;
      while (s.acc >= DT) {
        s.acc -= DT;
        s.ctrl += DT;
        if (s.ctrl >= CTRL) {
          s.ctrl -= CTRL;
          // read the sensors (with a little noise, as real ones have) and drive the motors
          const pts = sensors(s.r, P.gap);
          const read = pts.map((p) => lightAt(track, p) + (Math.random() - 0.5) * 2);
          const b = P.base;
          let pl = b;
          let pr = b;
          let e = 0;
          if (P.algo === 'relay1') {
            // one sensor on the left edge of the tape: on black turn right, on white turn left
            const dark = read[0] < 50;
            e = dark ? 1 : -1;
            pl = dark ? b : b * 0.15;
            pr = dark ? b * 0.15 : b;
            s.sL = s.sR = read[0];
          } else {
            const [sL, sR] = read;
            s.sL = sL;
            s.sR = sR;
            e = sL - sR;
            if (P.algo === 'relay2') {
              if (sL < 50 && sR >= 50) [pl, pr] = [b * 0.1, b];
              else if (sR < 50 && sL >= 50) [pl, pr] = [b, b * 0.1];
            } else {
              const u = P.kp * e + (P.algo === 'pd' ? P.kd * (e - s.ePrev) : 0);
              pl = b + u;
              pr = b - u;
            }
          }
          s.ePrev = e;
          s.r.pl = clampPower(pl);
          s.r.pr = clampPower(pr);
          s.err.push(e);
          s.pwL.push(s.r.pl);
          s.pwR.push(s.r.pr);
          if (s.err.length > 1200) {
            s.err.splice(0, 400);
            s.pwL.splice(0, 400);
            s.pwR.splice(0, 400);
          }
        }
        stepRobot(s.r, DT);
        s.t += DT;
        // laps: how far along the line the robot has come
        const n = nearestAround(track, { x: s.r.x, y: s.r.y }, s.idx);
        if (n.i >= 0 && n.d < 10) {
          if (s.idx >= 0) {
            let d = n.i - s.idx;
            const N = track.pts.length;
            if (d > N / 2) d -= N;
            if (d < -N / 2) d += N;
            s.prog += d;
          }
          s.idx = n.i;
          if (s.prog >= track.pts.length) {
            s.prog -= track.pts.length;
            s.laps++;
            s.last = s.t - s.lapStart;
            s.lapStart = s.t;
            // every lap goes to the weekly Line Cup (logged-in learners only)
            void submitLap(track.id, s.last);
            const bb = readBest();
            if (!bb[track.id] || s.last < bb[track.id]) {
              bb[track.id] = s.last;
              saveBest(bb);
              setBest(bb);
            }
          }
        }
        s.offFor = n.d > 12 ? s.offFor + DT : 0;
        if (s.offFor > 0.8 || s.r.x < -10 || s.r.y < -10 || s.r.x > FIELD.w + 10 || s.r.y > FIELD.h + 10) {
          s.lost = true;
          s.r.pl = s.r.pr = 0;
          s.r.vl = s.r.vr = 0;
          break;
        }
      }
    }
    // draw
    const c = cv.current;
    const st = c && setup(c);
    if (st) {
      const { ctx, v } = st;
      drawBoard(ctx, v, true);
      ctx.strokeStyle = '#14161C';
      ctx.lineWidth = 2.5 * v.s;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      track.pts.forEach((p, i) => (i ? ctx.lineTo(p.x * v.s, p.y * v.s) : ctx.moveTo(p.x * v.s, p.y * v.s)));
      ctx.closePath();
      ctx.stroke();
      // start line
      const a = track.start;
      ctx.strokeStyle = TEAL;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo((a.x - Math.sin(a.th) * 7) * v.s, (a.y + Math.cos(a.th) * 7) * v.s);
      ctx.lineTo((a.x + Math.sin(a.th) * 7) * v.s, (a.y - Math.cos(a.th) * 7) * v.s);
      ctx.stroke();
      drawTrail(ctx, v, s.r, 'rgba(18,165,148,0.45)', 2);
      const pts = sensors(s.r, params.current.gap);
      drawRobot(ctx, v, s.r, pts.map((p) => ({ p, dark: lightAt(track, p) < 50 })));
    }
    drawChart(
      chart.current,
      [
        { color: 'rgba(18,165,148,0.5)', data: s.pwL },
        { color: 'rgba(91,140,255,0.5)', data: s.pwR },
        { color: '#F5A524', data: s.err.map((e) => (params.current.algo === 'relay1' ? e * 60 : e)) },
      ],
      -100,
      100,
      L('ошибка e (жёлтая) и мощность моторов L / R', 'error e (yellow) and motor power L / R'),
    );
    if (s.t - s.uiAt > 0.1 || s.lost !== ui.lost) {
      s.uiAt = s.t;
      setUi({ t: s.t - s.lapStart, lap: s.laps, last: s.last, sL: s.sL, sR: s.sR, pl: s.r.pl, pr: s.r.pr, e: s.ePrev, lost: s.lost });
    }
  });

  const stars = (time: number) => track.stars.filter((x) => time > 0 && time <= x).length;
  const bestT = best[track.id] ?? 0;
  const ctrlText: Record<LineAlgo, string> = {
    relay1: L('Один датчик едет по левому краю ленты: видит чёрное — поворачивает вправо, белое — влево. Робот всё время виляет.', 'One sensor rides the left edge of the tape: on black it turns right, on white left. The robot always wobbles.'),
    relay2: L('Два датчика по бокам ленты. Пока оба на белом — едем прямо; левый увидел чёрное — поворот влево. На крутых поворотах робот может проскочить.', 'Two sensors on each side of the tape. Both on white: go straight; the left one sees black: turn left. On sharp turns it may overshoot.'),
    p: L('П-регулятор: поворот пропорционален ошибке e = левый − правый. Мала ошибка — мягкая поправка, велика — резкая. Большое Kp даёт раскачку.', 'P controller: the turn is proportional to the error e = left − right. Small error, gentle correction; big error, sharp one. Too much Kp makes it sway.'),
    pd: L('ПД-регулятор: к пропорциональной части добавлена скорость изменения ошибки (Kd · Δe). Она гасит раскачку и позволяет ехать быстрее.', 'PD controller: adds the rate of change of the error (Kd · Δe). It damps the swaying, so the robot can go faster.'),
  };

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-5 items-start">
      <div className="flex flex-col gap-3 min-w-0">
        <div className="relative rounded-xl overflow-hidden border border-line">
          <canvas ref={cv} className="block w-full aspect-[8/5]" />
          {ui.lost && <div className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-surface/95 border border-line shadow-md text-sm font-medium text-ink">{L('Робот потерял линию. Сбавь скорость или настрой регулятор', 'The robot lost the line. Slow down or tune the controller')}</div>}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Stat k={L('Круг идёт', 'This lap')} v={`${fmt(ui.t)} с`} />
          <Stat k={L('Последний круг', 'Last lap')} v={ui.last ? `${fmt(ui.last)} с` : '—'} />
          <Stat k={L('Лучший круг', 'Best lap')} v={bestT ? `${fmt(bestT)} с ${'★'.repeat(stars(bestT))}` : '—'} tone={bestT ? '#F5A524' : undefined} />
          <Stat k={algo === 'relay1' ? L('Датчик', 'Sensor') : L('Датчики Л / П', 'Sensors L / R')} v={algo === 'relay1' ? `${Math.round(ui.sL)}` : `${Math.round(ui.sL)} / ${Math.round(ui.sR)}`} />
        </div>
        <canvas ref={chart} className="block w-full h-28 rounded-xl border border-line" />
      </div>
      <aside className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-ink-2">{L('Трасса', 'Track')}</span>
          <Seg2 items={TRACKS.map((t) => [t.id, t.name[lang]])} value={trackId} onChange={setTrackId} />
          <span className="text-xs text-ink-3">
            {L('Звёзды за круг', 'Stars for a lap')}: ★ {track.stars[0]} с · ★★ {track.stars[1]} с · ★★★ {track.stars[2]} с
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-ink-2">{L('Алгоритм', 'Algorithm')}</span>
          <Seg2
            items={[
              ['relay1', L('Релейный, 1 датчик', 'Relay, 1 sensor')],
              ['relay2', L('Релейный, 2 датчика', 'Relay, 2 sensors')],
              ['p', L('П-регулятор', 'P control')],
              ['pd', L('ПД-регулятор', 'PD control')],
            ]}
            value={algo}
            onChange={(a) => setAlgo(a as LineAlgo)}
          />
          <p className="text-xs leading-relaxed text-ink-2">{ctrlText[algo]}</p>
        </div>
        <Slider label={L('Базовая мощность', 'Base power')} value={base} min={10} max={100} step={1} unit="%" onChange={setBase} />
        {(algo === 'p' || algo === 'pd') && <Slider label="Kp" value={kp} min={0} max={3} step={0.05} digits={2} onChange={setKp} />}
        {algo === 'pd' && <Slider label="Kd" value={kd} min={0} max={20} step={0.5} digits={1} onChange={setKd} />}
        {algo !== 'relay1' && <Slider label={L('Расстояние между датчиками', 'Sensor spacing')} value={gap} min={2} max={9} step={0.5} unit={L('см', 'cm')} digits={1} onChange={setGap} />}
        <Slider label={L('Ускорение времени', 'Time speed-up')} value={speedUp} min={0.25} max={4} step={0.25} unit="×" digits={2} onChange={setSpeedUp} />
        <div className="flex gap-2">
          <Button className="flex-1 text-sm font-medium" onPress={() => (ui.lost ? (reset(), setRunning(true)) : setRunning((x) => !x))}>
            {running && !ui.lost ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />} {running && !ui.lost ? L('Стоп', 'Stop') : L('Старт', 'Start')}
          </Button>
          <Button variant="outline" className="text-sm" onPress={() => (reset(), setRunning(false))}>
            <RotateCcw className="w-4 h-4" /> {L('Сначала', 'Reset')}
          </Button>
        </div>
        <div className="border-t border-line pt-3 text-xs text-ink-2 leading-relaxed">
          {L('Мощность моторов: ', 'Motor power: ')}
          <span className="font-mono text-ink">
            L {Math.round(ui.pl)} % · R {Math.round(ui.pr)} %
          </span>
          <br />
          {algo === 'p' || algo === 'pd' ? (
            <span className="font-mono">
              u = {fmt(kp, 2)}·e{algo === 'pd' ? ` + ${fmt(kd, 1)}·Δe` : ''}; L = {base} + u, R = {base} − u
            </span>
          ) : (
            L('Датчик отражённого света: белое ≈ 92, чёрная лента ≈ 8, порог 50.', 'Reflected-light sensor: white ≈ 92, black tape ≈ 8, threshold 50.')
          )}
        </div>
        <div className="border-t border-line pt-3 flex flex-col gap-2">
          <span className="flex items-center gap-1.5 text-xs font-medium text-ink-2">
            <Trophy className="w-3.5 h-3.5 text-[#F5A524]" /> {L('Кубок линии этой недели', 'This week’s Line Cup')} · {track.name[lang]}
          </span>
          <CupBoard lang={lang} track={track.id} compact />
        </div>
      </aside>
    </div>
  );
};

/* =====================================================================
   2. Rangefinder: P control of distance, obstacle avoidance, wall following
   ===================================================================== */

const RangeLab: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [roomId, setRoomId] = useState('wall');
  const [target, setTarget] = useState(25);
  const [kp, setKp] = useState(1.5);
  const [speed, setSpeed] = useState(60);
  const [side, setSide] = useState(15);
  const [running, setRunning] = useState(false);
  const [ui, setUi] = useState({ t: 0, front: RANGE_MAX, right: RANGE_MAX, pl: 0, pr: 0, crashed: false, done: false, state: '' });
  const room = useMemo(() => ROOMS.find((r) => r.id === roomId)!, [roomId]);
  const cv = useRef<HTMLCanvasElement>(null);
  const chart = useRef<HTMLCanvasElement>(null);
  const w = useRef({ r: makeRobot(room.start.x, room.start.y, room.start.th), acc: 0, ctrl: 0, ping: 1, t: 0, mode: 'drive', turnFor: 0, front: RANGE_MAX, right: RANGE_MAX, hist: [] as number[], done: false, uiAt: 0 });
  const params = useRef({ target, kp, speed, side, running });
  params.current = { target, kp, speed, side, running };

  const reset = () => {
    w.current = { ...w.current, r: makeRobot(room.start.x, room.start.y, room.start.th), acc: 0, ctrl: 0, ping: 1, t: 0, mode: 'drive', turnFor: 0, front: RANGE_MAX, right: RANGE_MAX, hist: [], done: false };
    setUi({ t: 0, front: RANGE_MAX, right: RANGE_MAX, pl: 0, pr: 0, crashed: false, done: false, state: '' });
  };
  useEffect(() => {
    reset();
    setRunning(false);
    // settings that work, to start from
    if (roomId === 'wall') (setKp(1.5), setTarget(25), setSpeed(60));
    if (roomId === 'obstacles') (setTarget(30), setSpeed(50));
    if (roomId === 'maze') (setKp(5), setSide(12), setSpeed(60));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  // a narrow beam in the maze, so the side walls of a corridor do not look like a wall ahead
  const cone = roomId === 'maze' ? 0.13 : 0.26;
  useLoop((dtReal) => {
    const s = w.current;
    const P = params.current;
    if (P.running && !s.r.crashed && !s.done) {
      s.acc += dtReal;
      while (s.acc >= DT) {
        s.acc -= DT;
        s.ctrl += DT;
        s.ping += DT;
        // an ultrasonic sensor answers about 10 times a second; between pings the program sees the last value
        if (s.ping >= 0.1) {
          s.ping = 0;
          s.front = rangeAt(s.r, 'front', room.walls, cone).d;
          s.right = rangeAt(s.r, 'right', room.walls, cone).d;
        }
        if (s.ctrl >= CTRL) {
          s.ctrl -= CTRL;
          const front = s.front;
          const right = s.right;
          let pl = 0;
          let pr = 0;
          if (room.id === 'wall') {
            // P control of distance: the farther from the target distance, the harder the motors push
            const u = Math.max(-P.speed, Math.min(P.speed, P.kp * (front - P.target)));
            pl = pr = u;
            s.hist.push(front);
          } else if (room.id === 'obstacles') {
            // a reactive robot: an obstacle closer than the threshold → turn on the spot until the way is clear
            if (s.mode === 'drive' && front < P.target) {
              s.mode = 'back';
              s.turnFor = 0;
            }
            if (s.mode === 'back') {
              // a short step back first, so the body has room to turn
              s.turnFor += CTRL;
              pl = pr = -P.speed * 0.5;
              if (s.turnFor > 0.3) {
                s.mode = 'turn';
                s.turnFor = 0;
              }
            } else if (s.mode === 'turn') {
              s.turnFor += CTRL;
              pl = P.speed * 0.6;
              pr = -P.speed * 0.6;
              if (front > P.target + 20 && s.turnFor > 0.25) s.mode = 'drive';
            } else pl = pr = P.speed;
            s.hist.push(front);
          } else {
            // the right-hand rule: keep the wall on the right at a set distance; a wall ahead → turn left; the wall ends → turn right
            if (front < 16) {
              s.mode = 'left';
              pl = -P.speed * 0.55;
              pr = P.speed * 0.55;
            } else if (right > 45) {
              s.mode = 'open';
              pl = P.speed;
              pr = P.speed * 0.2;
            } else {
              s.mode = 'follow';
              const u = Math.max(-P.speed * 0.6, Math.min(P.speed * 0.6, P.kp * (right - P.side)));
              pl = P.speed + u;
              pr = P.speed - u;
            }
            s.hist.push(right);
            if (room.goal && Math.hypot(s.r.x - room.goal.x, s.r.y - room.goal.y) < room.goal.r) {
              s.done = true;
              pl = pr = 0;
            }
          }
          if (s.hist.length > 1200) s.hist.splice(0, 400);
          s.r.pl = clampPower(pl);
          s.r.pr = clampPower(pr);
        }
        stepRobot(s.r, DT);
        s.t += DT;
        if (hitsWall(s.r, room.walls)) {
          s.r.crashed = true;
          s.r.vl = s.r.vr = s.r.pl = s.r.pr = 0;
          break;
        }
        // the wall task ends when the robot has come to rest; the box room after a minute without a crash
        if (room.id === 'wall' && s.t > 1 && Math.abs(s.r.vl) + Math.abs(s.r.vr) < 0.05) s.done = true;
        if (room.id === 'obstacles' && s.t >= 60) s.done = true;
        if (s.done) {
          s.r.vl = s.r.vr = 0;
          break;
        }
      }
    }
    const c = cv.current;
    const st = c && setup(c);
    if (st) {
      const { ctx, v } = st;
      drawBoard(ctx, v, false);
      if (room.goal) {
        glow(ctx, room.goal.x * v.s, room.goal.y * v.s, room.goal.r * v.s * 1.6, '245,165,36', 0.35);
        ctx.strokeStyle = '#F5A524';
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(room.goal.x * v.s, room.goal.y * v.s, room.goal.r * v.s, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#F5A524';
        ctx.font = `600 ${Math.max(11, 4 * v.s)}px ${STAGE.font}`;
        ctx.textAlign = 'center';
        ctx.fillText(L('Выход', 'Exit'), room.goal.x * v.s, room.goal.y * v.s + 4);
        ctx.textAlign = 'left';
      }
      if (room.id === 'wall') {
        // the target distance from the wall
        const x = (238 - params.current.target) * v.s;
        ctx.strokeStyle = 'rgba(245,165,36,0.7)';
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(x, 10);
        ctx.lineTo(x, v.h - 10);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      drawWalls(ctx, v, room.walls);
      drawTrail(ctx, v, s.r, 'rgba(18,165,148,0.4)', 2);
      // ultrasonic cones
      for (const sd of room.id === 'maze' ? (['front', 'right'] as const) : (['front'] as const)) {
        const rr = rangeAt(s.r, sd, room.walls, cone);
        const len = rr.d * v.s;
        const ox = rr.from.x * v.s;
        const oy = rr.from.y * v.s;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, Math.max(1, len));
        g.addColorStop(0, 'rgba(91,140,255,0.35)');
        g.addColorStop(1, 'rgba(91,140,255,0.05)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.arc(ox, oy, len, rr.dir - rr.cone, rr.dir + rr.cone);
        ctx.closePath();
        ctx.fill();
        if (rr.d < RANGE_MAX) {
          const hx = ox + Math.cos(rr.dir) * len;
          const hy = oy + Math.sin(rr.dir) * len;
          glow(ctx, hx, hy, 10, '91,140,255', 0.7);
          ctx.fillStyle = STAGE.ink;
          ctx.font = `11px ${STAGE.mono}`;
          ctx.fillText(`${Math.round(rr.d)} см`.replace('см', lang === 'ru' ? 'см' : 'cm'), hx + 6, hy - 6);
        }
      }
      drawRobot(ctx, v, s.r);
    }
    const isWall = room.id === 'wall';
    drawChart(
      chart.current,
      [{ color: '#5B8CFF', data: s.hist }],
      0,
      room.id === 'maze' ? 80 : isWall ? 220 : 150,
      room.id === 'maze' ? L('расстояние до стены справа, см', 'distance to the right wall, cm') : L('расстояние впереди, см', 'distance ahead, cm'),
      room.id === 'maze' ? params.current.side : params.current.target,
    );
    if (s.t - s.uiAt > 0.1 || s.r.crashed !== ui.crashed || s.done !== ui.done) {
      s.uiAt = s.t;
      setUi({ t: s.t, front: s.front, right: s.right, pl: s.r.pl, pr: s.r.pr, crashed: s.r.crashed, done: s.done, state: s.mode });
    }
  });

  const about: Record<string, string> = {
    wall: L('Робот должен остановиться ровно в заданном расстоянии от стены. Мощность = Kp · (расстояние − цель). Но на мощности меньше 8 % мотор не может сдвинуть робота с места, поэтому при маленьком Kp он встаёт, не доехав: остаётся ошибка 8 / Kp см. Больше Kp — точнее, а слишком большой даёт проскок.', 'The robot must stop at the set distance from the wall. Power = Kp · (distance − target). But below 8 % a motor cannot move the robot, so with a small Kp it stops short, leaving an error of 8 / Kp cm. A bigger Kp is more accurate; too big overshoots.'),
    obstacles: L('Реактивное поведение: едем прямо, а если препятствие ближе порога — шаг назад и поворот на месте, пока путь не освободится. Подбери порог и скорость, чтобы робот минуту ездил и ни во что не врезался.', 'Reactive behaviour: drive straight, and when something is closer than the threshold, step back and turn on the spot until the way is clear. Tune the threshold and speed so it drives for a minute without hitting anything.'),
    maze: L('Правило правой руки: держим стену справа на заданном расстоянии (П-регулятор по боковому дальномеру). Стена впереди — поворот налево, стена справа кончилась — поворот направо.', 'The right-hand rule: keep the wall on the right at a set distance (P control on the side rangefinder). A wall ahead: turn left; the right wall ends: turn right.'),
  };
  const modeName: Record<string, string> = { drive: L('едет', 'driving'), back: L('назад', 'backing up'), turn: L('поворот', 'turning'), left: L('стена впереди → налево', 'wall ahead → left'), open: L('проём справа → направо', 'opening → right'), follow: L('вдоль стены', 'following the wall') };

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-5 items-start">
      <div className="flex flex-col gap-3 min-w-0">
        <div className="relative rounded-xl overflow-hidden border border-line">
          <canvas ref={cv} className="block w-full aspect-[8/5]" />
          {(ui.crashed || ui.done) && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-surface/95 border border-line shadow-md text-sm font-medium text-ink">
              {ui.crashed
                ? L('Удар! Робот врезался в стену', 'Crash! The robot hit a wall')
                : room.id === 'wall'
                  ? L(`Остановился в ${fmt(ui.front)} см от стены (цель ${target} см, ошибка ${fmt(Math.abs(ui.front - target))} см)`, `Stopped ${fmt(ui.front)} cm from the wall (target ${target} cm, error ${fmt(Math.abs(ui.front - target))} cm)`)
                  : room.id === 'obstacles'
                    ? L('Минута без единой аварии!', 'A whole minute without a crash!')
                    : L(`Выход найден за ${fmt(ui.t)} с`, `Exit found in ${fmt(ui.t)} s`)}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Stat k={L('Время', 'Time')} v={`${fmt(ui.t)} с`} />
          <Stat k={L('Дальномер впереди', 'Front range')} v={`${Math.round(ui.front)} ${L('см', 'cm')}`} />
          {room.id === 'maze' ? <Stat k={L('Дальномер справа', 'Right range')} v={`${Math.round(ui.right)} ${L('см', 'cm')}`} /> : <Stat k={L('Мощность', 'Power')} v={`${Math.round((ui.pl + ui.pr) / 2)} %`} />}
          <Stat k={L('Состояние', 'State')} v={ui.crashed ? L('удар', 'crash') : modeName[ui.state] ?? '—'} />
        </div>
        <canvas ref={chart} className="block w-full h-28 rounded-xl border border-line" />
      </div>
      <aside className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-ink-2">{L('Задание', 'Task')}</span>
          <Seg2 items={ROOMS.map((r) => [r.id, r.name[lang]])} value={roomId} onChange={setRoomId} />
          <p className="text-xs leading-relaxed text-ink-2">{about[roomId]}</p>
        </div>
        {roomId === 'wall' && (
          <>
            <Slider label={L('Цель: расстояние до стены', 'Target distance')} value={target} min={10} max={80} step={1} unit={L('см', 'cm')} onChange={setTarget} />
            <Slider label="Kp" value={kp} min={0.2} max={8} step={0.1} digits={1} onChange={setKp} />
            <Slider label={L('Предел мощности', 'Power limit')} value={speed} min={20} max={100} step={5} unit="%" onChange={setSpeed} />
          </>
        )}
        {roomId === 'obstacles' && (
          <>
            <Slider label={L('Порог: препятствие ближе', 'Threshold: obstacle closer than')} value={target} min={10} max={70} step={1} unit={L('см', 'cm')} onChange={setTarget} />
            <Slider label={L('Скорость', 'Speed')} value={speed} min={20} max={100} step={5} unit="%" onChange={setSpeed} />
          </>
        )}
        {roomId === 'maze' && (
          <>
            <Slider label={L('Держать стену справа на', 'Keep the right wall at')} value={side} min={8} max={30} step={1} unit={L('см', 'cm')} onChange={setSide} />
            <Slider label="Kp" value={kp} min={0.2} max={8} step={0.1} digits={1} onChange={setKp} />
            <Slider label={L('Скорость', 'Speed')} value={speed} min={20} max={100} step={5} unit="%" onChange={setSpeed} />
          </>
        )}
        <div className="flex gap-2">
          <Button className="flex-1 text-sm font-medium" onPress={() => (ui.crashed || ui.done ? (reset(), setRunning(true)) : setRunning((x) => !x))}>
            {running && !ui.crashed && !ui.done ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />} {running && !ui.crashed && !ui.done ? L('Стоп', 'Stop') : L('Старт', 'Start')}
          </Button>
          <Button variant="outline" className="text-sm" onPress={() => (reset(), setRunning(false))}>
            <RotateCcw className="w-4 h-4" /> {L('Сначала', 'Reset')}
          </Button>
        </div>
        <p className="border-t border-line pt-3 text-xs text-ink-2 leading-relaxed">
          {L('Ультразвуковой дальномер посылает щелчок и ждёт эхо: расстояние = скорость звука · время / 2. Луч расходится конусом около 30°, поэтому датчик видит ближайшее в этом конусе и отвечает около 10 раз в секунду.', 'An ultrasonic rangefinder sends a click and waits for the echo: distance = speed of sound · time / 2. The beam spreads in a cone of about 30°, so it reports the nearest thing inside it, about 10 times a second.')}
        </p>
      </aside>
    </div>
  );
};

/* =====================================================================
   3. A program of commands: forward, turn, repeat
   ===================================================================== */

type Cmd = { t: 'fwd' | 'back' | 'left' | 'right' | 'repeat' | 'end'; v: number; id: number };
type Mission = { id: string; name: { ru: string; en: string }; goal: { ru: string; en: string }; start: { x: number; y: number; th: number }; stars: Vec[]; walls: Seg[]; starter: Omit<Cmd, 'id'>[]; best: number };

const box2 = (x0: number, y0: number, x1: number, y1: number): Seg[] => [
  [{ x: x0, y: y0 }, { x: x1, y: y0 }],
  [{ x: x1, y: y0 }, { x: x1, y: y1 }],
  [{ x: x1, y: y1 }, { x: x0, y: y1 }],
  [{ x: x0, y: y1 }, { x: x0, y: y0 }],
];
const BORDER = box2(1, 1, 239, 149);
const UP = -Math.PI / 2;
const MISSIONS: Mission[] = [
  {
    id: 'first',
    name: { ru: 'Первые шаги', en: 'First steps' },
    goal: { ru: 'Доедь до звезды. Клетка поля — 30 см.', en: 'Drive to the star. A grid cell is 30 cm.' },
    start: { x: 30, y: 75, th: 0 },
    stars: [{ x: 150, y: 75 }],
    walls: BORDER,
    starter: [{ t: 'fwd', v: 60 }],
    best: 1,
  },
  {
    id: 'square',
    name: { ru: 'Квадрат', en: 'Square' },
    goal: { ru: 'Объедь квадрат со стороной 60 см и вернись на старт. Сможешь в 4 блока?', en: 'Drive a 60 cm square and come back to the start. Can you do it in 4 blocks?' },
    start: { x: 60, y: 120, th: UP },
    stars: [{ x: 60, y: 60 }, { x: 120, y: 60 }, { x: 120, y: 120 }, { x: 60, y: 120 }],
    walls: BORDER,
    starter: [{ t: 'fwd', v: 60 }, { t: 'right', v: 90 }],
    best: 4,
  },
  {
    id: 'star',
    name: { ru: 'Звезда', en: 'Star' },
    goal: { ru: 'Нарисуй пятиконечную звезду со стороной 100 см. На какой угол поворачивать?', en: 'Draw a five-pointed star with 100 cm sides. What angle should it turn?' },
    start: { x: 70, y: 62, th: 0 },
    stars: [],
    walls: BORDER,
    starter: [{ t: 'fwd', v: 100 }, { t: 'right', v: 90 }],
    best: 4,
  },
  {
    id: 'maze',
    name: { ru: 'Коридор', en: 'Corridor' },
    goal: { ru: 'Проведи робота по коридору через все звёзды и не задень стены.', en: 'Take the robot along the corridor through every star without touching the walls.' },
    start: { x: 30, y: 125, th: UP },
    stars: [{ x: 30, y: 45 }, { x: 150, y: 45 }, { x: 150, y: 105 }, { x: 210, y: 105 }],
    walls: [...BORDER, [{ x: 60, y: 149 }, { x: 60, y: 72 }], [{ x: 60, y: 72 }, { x: 124, y: 72 }], [{ x: 124, y: 72 }, { x: 124, y: 149 }], [{ x: 176, y: 1 }, { x: 176, y: 78 }], [{ x: 176, y: 78 }, { x: 239, y: 78 }]],
    starter: [{ t: 'fwd', v: 80 }],
    best: 7,
  },
];
// the star mission's targets are the vertices of the star itself
{
  const m = MISSIONS.find((x) => x.id === 'star')!;
  let p = { x: m.start.x, y: m.start.y };
  let h = 0;
  for (let i = 0; i < 5; i++) {
    p = { x: p.x + 100 * Math.cos(h), y: p.y + 100 * Math.sin(h) };
    m.stars.push(p);
    h += (144 * Math.PI) / 180;
  }
}

type Action = { t: Cmd['t']; v: number; src: number };
/** unrolls repeats into a flat list of moves; `src` points back at the block for highlighting */
function compile(prog: Cmd[]): Action[] {
  const out: Action[] = [];
  const run = (from: number, to: number) => {
    for (let i = from; i < to && out.length < 400; i++) {
      const c = prog[i];
      if (c.t === 'repeat') {
        // find the matching end (or the end of the program)
        let depth = 0;
        let j = i + 1;
        for (; j < to; j++) {
          if (prog[j].t === 'repeat') depth++;
          if (prog[j].t === 'end') {
            if (depth === 0) break;
            depth--;
          }
        }
        for (let k = 0; k < Math.max(0, Math.min(50, c.v)); k++) run(i + 1, j);
        i = j;
      } else if (c.t !== 'end') out.push({ t: c.t, v: c.v, src: i });
    }
  };
  run(0, prog.length);
  return out;
}

let nextId = 1;
const withIds = (cs: Omit<Cmd, 'id'>[]): Cmd[] => cs.map((c) => ({ ...c, id: nextId++ }));

const CodeLab: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [mid, setMid] = useState(() => {
    const it = readLabIntent('robotics', false);
    if (it?.tab === 'code' && it.item && MISSIONS.some((m) => m.id === it.item)) return (readLabIntent('robotics'), it.item);
    return 'first';
  });
  const mission = useMemo(() => MISSIONS.find((m) => m.id === mid)!, [mid]);
  const [prog, setProg] = useState<Cmd[]>(() => withIds(MISSIONS.find((m) => m.id === mid)!.starter));
  const [speed, setSpeed] = useState(60);
  const [running, setRunning] = useState(false);
  const [ui, setUi] = useState({ cur: -1, got: 0, crashed: false, finished: false, dist: 0, angle: 0 });
  const cv = useRef<HTMLCanvasElement>(null);
  const w = useRef({ r: makeRobot(mission.start.x, mission.start.y, mission.start.th), acts: [] as Action[], ai: -1, e0: 0, hd: mission.start.th, settle: 0, acc: 0, ctrl: 0, got: 0, uiAt: 0, t: 0, finished: false });
  const params = useRef({ speed, running });
  params.current = { speed, running };

  const reset = (m = mission) => {
    w.current = { ...w.current, r: makeRobot(m.start.x, m.start.y, m.start.th), acts: [], ai: -1, hd: m.start.th, got: 0, acc: 0, ctrl: 0, t: 0, finished: false };
    setUi({ cur: -1, got: 0, crashed: false, finished: false, dist: 0, angle: 0 });
  };
  const pick = (id: string) => {
    const m = MISSIONS.find((x) => x.id === id)!;
    setMid(id);
    setProg(withIds(m.starter));
    setRunning(false);
    reset(m);
  };
  const run = () => {
    reset();
    w.current.acts = compile(prog);
    w.current.ai = -1;
    setRunning(true);
  };

  const begin = (s: typeof w.current) => {
    s.ai++;
    if (s.ai >= s.acts.length) return;
    s.e0 = (s.r.el + s.r.er) / 2;
    s.settle = 0;
    // the heading to hold is kept as an absolute angle, so small errors of one turn do not pile up
    const a = s.acts[s.ai];
    if (a.t === 'left' || a.t === 'right') s.hd += ((a.t === 'right' ? 1 : -1) * a.v * Math.PI) / 180;
  };

  useLoop((dtReal) => {
    const s = w.current;
    const P = params.current;
    if (P.running && !s.r.crashed && !s.finished) {
      if (s.ai < 0) begin(s);
      s.acc += dtReal;
      while (s.acc >= DT && s.ai < s.acts.length) {
        s.acc -= DT;
        s.ctrl += DT;
        if (s.ctrl >= CTRL) {
          s.ctrl -= CTRL;
          const a = s.acts[s.ai];
          const top = P.speed;
          const eh = deg(s.hd - s.r.th); // gyro: how far the heading is from the one to hold
          const lim = (x: number, m: number) => Math.max(-m, Math.min(m, x));
          if (a.t === 'fwd' || a.t === 'back') {
            // drive by the wheel encoders, slowing down near the end; the gyro keeps it straight
            const sign = a.t === 'fwd' ? 1 : -1;
            const rem = a.v - sign * ((s.r.el + s.r.er) / 2 - s.e0);
            let p = lim(rem * 4, top);
            if (Math.abs(rem) > 0.5 && Math.abs(p) < 10) p = 10 * Math.sign(rem);
            const corr = lim(eh * 1.5, 15);
            s.r.pl = sign * p + corr;
            s.r.pr = sign * p - corr;
            if (Math.abs(rem) < 0.5 && Math.abs(s.r.vl + s.r.vr) < 3) s.settle += CTRL;
          } else {
            // turn on the spot until the gyro shows the new heading, easing off near the end
            let p = lim(eh * 0.9, top * 0.6);
            if (Math.abs(eh) > 0.4 && Math.abs(p) < 10) p = 10 * Math.sign(eh);
            s.r.pl = p;
            s.r.pr = -p;
            if (Math.abs(eh) < 0.6 && Math.abs(s.r.vl - s.r.vr) < 1.5) s.settle += CTRL;
          }
          if (s.settle > 0.1) begin(s);
        }
        stepRobot(s.r, DT);
        s.t += DT;
        const target = mission.stars[s.got];
        if (target && Math.hypot(s.r.x - target.x, s.r.y - target.y) < 9) s.got++;
        if (hitsWall(s.r, mission.walls)) {
          s.r.crashed = true;
          s.r.vl = s.r.vr = s.r.pl = s.r.pr = 0;
          break;
        }
      }
      if (s.ai >= s.acts.length && !s.finished) {
        s.finished = true;
        s.r.pl = s.r.pr = 0;
      }
    } else if (s.finished || s.r.crashed) {
      // let the robot coast to a stop after the last command
      for (let i = 0; i < 4; i++) stepRobot(s.r, DT);
    }
    const c = cv.current;
    const st = c && setup(c);
    if (st) {
      const { ctx, v } = st;
      drawBoard(ctx, v, false);
      // ruler numbers along the top
      ctx.fillStyle = 'rgba(160,176,230,0.45)';
      ctx.font = `10px ${STAGE.mono}`;
      for (let x = 30; x < FIELD.w; x += 30) ctx.fillText(String(x), x * v.s + 3, 11);
      drawWalls(ctx, v, mission.walls.slice(4));
      // stars, in order
      mission.stars.forEach((p, i) => {
        const got = i < s.got;
        const next = i === s.got;
        if (!got) glow(ctx, p.x * v.s, p.y * v.s, (next ? 9 : 6) * v.s, '245,165,36', next ? 0.5 : 0.2);
        ctx.save();
        ctx.translate(p.x * v.s, p.y * v.s);
        ctx.fillStyle = got ? 'rgba(245,165,36,0.25)' : next ? '#F5A524' : 'rgba(245,165,36,0.6)';
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const rr = (k % 2 ? 1.6 : 4) * v.s;
          const an = -Math.PI / 2 + (k * Math.PI) / 5;
          ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
        }
        ctx.closePath();
        ctx.fill();
        if (mission.stars.length > 1) {
          ctx.fillStyle = got ? 'rgba(255,255,255,0.4)' : '#111';
          ctx.font = `700 ${Math.max(9, 2.6 * v.s)}px ${STAGE.font}`;
          ctx.textAlign = 'center';
          ctx.fillText(String(i + 1), 0, 1.1 * v.s);
          ctx.textAlign = 'left';
        }
        ctx.restore();
      });
      drawTrail(ctx, v, s.r, '#2BC4AE', 3);
      drawRobot(ctx, v, s.r);
    }
    if (s.t - s.uiAt > 0.08 || s.r.crashed !== ui.crashed || s.finished !== ui.finished) {
      s.uiAt = s.t;
      const a = s.acts[s.ai];
      setUi({ cur: a && !s.finished ? a.src : -1, got: s.got, crashed: s.r.crashed, finished: s.finished, dist: (s.r.el + s.r.er) / 2, angle: deg(s.r.th - mission.start.th) });
    }
  });

  const win = ui.finished && !ui.crashed && ui.got >= mission.stars.length;
  const blocks = prog.filter((c) => c.t !== 'end').length;
  // the same algorithm as Python text: the bridge from blocks to code
  const pyText = (() => {
    const out: string[] = [];
    let ind = 0;
    let loop = 0;
    const call: Record<string, string> = { fwd: 'forward', back: 'back', left: 'left', right: 'right' };
    prog.forEach((c) => {
      if (c.t === 'end') ind = Math.max(0, ind - 1);
      else if (c.t === 'repeat') {
        out.push(`${'    '.repeat(ind)}for ${'ijk'[loop % 3]} in range(${c.v}):`);
        loop++;
        ind++;
      } else out.push(`${'    '.repeat(ind)}${call[c.t]}(${c.v})`);
    });
    // an empty loop body is not valid Python
    const NL = String.fromCharCode(10);
    return out
      .map((l, i) => {
        const inner = '    '.repeat(l.search(/\S/) / 4 + 1);
        return l.endsWith(':') && !(out[i + 1] ?? '').startsWith(inner) ? `${l}${NL}${inner}pass` : l;
      })
      .join(NL);
  })();
  const [showPy, setShowPy] = useState(false);
  useEffect(() => {
    if (win) progress.recordLab(`robot-${mission.id}`);
  }, [win, mission.id]);

  const add = (t: Cmd['t']) => {
    const v = t === 'fwd' || t === 'back' ? 30 : t === 'repeat' ? 4 : t === 'end' ? 0 : 90;
    setProg((p) => [...p, ...(t === 'repeat' ? withIds([{ t, v }, { t: 'end', v: 0 }]) : withIds([{ t, v }]))]);
  };
  const edit = (id: number, v: number) => setProg((p) => p.map((c) => (c.id === id ? { ...c, v } : c)));
  const move = (i: number, d: number) =>
    setProg((p) => {
      const j = i + d;
      if (j < 0 || j >= p.length) return p;
      const n = [...p];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  const remove = (i: number) => setProg((p) => p.filter((_, k) => k !== i));

  const META: Record<Cmd['t'], { icon: React.ReactNode; ru: string; en: string; unit: string; max: number }> = {
    fwd: { icon: <ArrowUp className="w-4 h-4" />, ru: 'Вперёд', en: 'Forward', unit: L('см', 'cm'), max: 300 },
    back: { icon: <ArrowDown className="w-4 h-4" />, ru: 'Назад', en: 'Back', unit: L('см', 'cm'), max: 300 },
    left: { icon: <ArrowLeft className="w-4 h-4" />, ru: 'Налево', en: 'Turn left', unit: '°', max: 360 },
    right: { icon: <ArrowRight className="w-4 h-4" />, ru: 'Направо', en: 'Turn right', unit: '°', max: 360 },
    repeat: { icon: <Repeat className="w-4 h-4" />, ru: 'Повторить', en: 'Repeat', unit: L('раз', 'times'), max: 20 },
    end: { icon: null, ru: 'Конец повтора', en: 'End repeat', unit: '', max: 0 },
  };
  let depth = 0;

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-5 items-start">
      <div className="flex flex-col gap-3 min-w-0">
        <div className="relative rounded-xl overflow-hidden border border-line">
          <canvas ref={cv} className="block w-full aspect-[8/5]" />
          {(ui.crashed || ui.finished) && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-surface/95 border border-line shadow-md text-sm font-medium text-ink text-center">
              {ui.crashed
                ? L('Удар о стену! Поправь программу', 'Hit a wall! Fix the program')
                : win
                  ? blocks <= mission.best
                    ? L(`Готово! ${blocks} бл. — лучшее решение ★★★`, `Done! ${blocks} blocks, the best solution ★★★`)
                    : L(`Готово за ${blocks} бл. Можно короче — попробуй «Повторить»`, `Done with ${blocks} blocks. It can be shorter: try Repeat`)
                  : L(`Программа кончилась, звёзд: ${ui.got} из ${mission.stars.length}`, `The program ended, stars: ${ui.got} of ${mission.stars.length}`)}
            </div>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Stat k={L('Звёзды', 'Stars')} v={`${ui.got} / ${mission.stars.length}`} tone="#F5A524" />
          <Stat k={L('Проехал (энкодеры)', 'Driven (encoders)')} v={`${Math.round(ui.dist)} ${L('см', 'cm')}`} />
          <Stat k={L('Повернулся (гироскоп)', 'Turned (gyro)')} v={`${Math.round(ui.angle)}°`} />
        </div>
      </div>
      <aside className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-ink-2">{L('Задание', 'Mission')}</span>
          <Seg2 items={MISSIONS.map((m) => [m.id, m.name[lang]])} value={mid} onChange={pick} />
          <p className="text-xs leading-relaxed text-ink-2">{mission.goal[lang]}</p>
        </div>
        <div className="flex flex-col gap-1.5 max-h-[340px] overflow-y-auto pr-1">
          {prog.length === 0 && <p className="text-xs text-ink-3">{L('Программа пуста — добавь блоки снизу.', 'The program is empty: add blocks below.')}</p>}
          {prog.map((c, i) => {
            if (c.t === 'end') depth = Math.max(0, depth - 1);
            const pad = depth;
            if (c.t === 'repeat') depth++;
            const m = META[c.t];
            const active = ui.cur === i;
            return (
              <div key={c.id} className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-sm ${active ? 'border-[#12A594] bg-[#12A594]/15' : c.t === 'repeat' || c.t === 'end' ? 'border-line bg-muted' : 'border-line bg-surface'}`} style={{ marginLeft: pad * 16 }}>
                <span className="text-[#12A594] shrink-0">{m.icon}</span>
                <span className="flex-1 min-w-0 truncate text-ink">{lang === 'ru' ? m.ru : m.en}</span>
                {c.t !== 'end' && (
                  <span className="flex items-center gap-1 shrink-0">
                    <input
                      type="number"
                      aria-label={lang === 'ru' ? m.ru : m.en}
                      className="w-14 rounded-md border border-line bg-surface px-1.5 py-0.5 text-right font-mono text-sm text-ink"
                      value={c.v}
                      min={c.t === 'repeat' ? 1 : 0}
                      max={m.max}
                      onChange={(e) => edit(c.id, Math.max(0, Math.min(m.max, Number(e.target.value) || 0)))}
                    />
                    <span className="w-6 text-xs text-ink-3">{m.unit}</span>
                  </span>
                )}
                <span className="flex shrink-0">
                  <Button size="sm" variant="ghost" isIconOnly aria-label={L('Выше', 'Up')} className="w-7 min-w-7 h-7" onPress={() => move(i, -1)}>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" isIconOnly aria-label={L('Ниже', 'Down')} className="w-7 min-w-7 h-7" onPress={() => move(i, 1)}>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" isIconOnly aria-label={L('Удалить', 'Delete')} className="w-7 min-w-7 h-7" onPress={() => remove(i)}>
                    <Trash2 className="w-3.5 h-3.5 text-ink-3" />
                  </Button>
                </span>
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {(['fwd', 'left', 'right', 'back', 'repeat'] as const).map((t) => (
            <Button key={t} size="sm" variant="outline" className="text-xs" onPress={() => add(t)}>
              {META[t].icon} {lang === 'ru' ? META[t].ru : META[t].en}
            </Button>
          ))}
          <Button size="sm" variant="ghost" className="text-xs" onPress={() => setProg([])}>
            <Trash2 className="w-3.5 h-3.5" /> {L('Очистить', 'Clear')}
          </Button>
        </div>
        <Slider label={L('Скорость', 'Speed')} value={speed} min={20} max={100} step={5} unit="%" onChange={setSpeed} />
        <div className="flex gap-2">
          <Button className="flex-1 text-sm font-medium" onPress={() => (running && !ui.finished && !ui.crashed ? (setRunning(false), reset()) : run())}>
            {running && !ui.finished && !ui.crashed ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />} {running && !ui.finished && !ui.crashed ? L('Стоп', 'Stop') : L('Запустить', 'Run')}
          </Button>
          <Button variant="outline" className="text-sm" onPress={() => (setRunning(false), reset())}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
        <div className="border-t border-line pt-3 flex flex-col gap-2">
          <Button size="sm" variant={showPy ? 'secondary' : 'outline'} className="text-xs self-start" onPress={() => setShowPy((v) => !v)}>
            🐍 {showPy ? L('Скрыть Python', 'Hide Python') : L('Эта же программа на Python', 'This program in Python')}
          </Button>
          {showPy && (
            <>
              <pre translate="no" data-no-ky className="rounded-lg bg-[#0E1016] p-3 font-mono text-[12.5px] leading-[19px] text-[#E6E9F2] whitespace-pre overflow-x-auto">
                {pyText || '# ' + L('добавь блоки', 'add some blocks')}
              </pre>
              <p className="text-xs text-ink-2 leading-relaxed">{L('Каждый блок — одна строка кода, а «Повторить» — цикл for: всё, что внутри, сдвинуто на 4 пробела. Скопируй это во вкладку «Код на Python» — робот поедет так же.', 'Each block is one line of code, and Repeat is a for loop: everything inside is indented by 4 spaces. Copy this into the Python code tab and the robot drives the same way.')}</p>
            </>
          )}
        </div>
        <p className="border-t border-line pt-3 text-xs text-ink-2 leading-relaxed">
          <Star className="inline w-3.5 h-3.5 text-[#F5A524] -mt-0.5" /> {L('Робот едет по энкодерам колёс (считает обороты: путь = 2πr · обороты) и поворачивает по гироскопу. Блоки внутри «Повторить» выполняются нужное число раз.', 'The robot drives by its wheel encoders (counting turns: distance = 2πr · turns) and turns by its gyroscope. Blocks inside Repeat run the given number of times.')}
        </p>
      </aside>
    </div>
  );
};

/* =====================================================================
   4. Code: the robot programmed in Python
   ===================================================================== */

const PY_API: { sig: string; ru: string; en: string }[] = [
  { sig: 'forward(30)', ru: 'вперёд на 30 см (по энкодерам)', en: 'forward 30 cm (by the encoders)' },
  { sig: 'back(30)', ru: 'назад на 30 см', en: 'back 30 cm' },
  { sig: 'right(90)', ru: 'поворот направо на 90° (по гироскопу)', en: 'turn right 90° (by the gyro)' },
  { sig: 'left(90)', ru: 'поворот налево на 90°', en: 'turn left 90°' },
  { sig: 'motors(50, 50)', ru: 'мощность моторов, −100…100 %; робот едет дальше сам', en: 'motor powers, −100…100 %; the robot keeps going' },
  { sig: 'stop()', ru: 'выключить моторы', en: 'motors off' },
  { sig: 'wait(1)', ru: 'подождать 1 с', en: 'wait 1 s' },
  { sig: 'sonar()', ru: 'дальномер впереди, см', en: 'rangefinder ahead, cm' },
  { sig: 'sonar_right()', ru: 'дальномер справа, см', en: 'rangefinder on the right, cm' },
  { sig: 'light_left()', ru: 'левый датчик света, 0–100', en: 'left light sensor, 0–100' },
  { sig: 'light_right()', ru: 'правый датчик света', en: 'right light sensor' },
  { sig: 'encoder()', ru: 'сколько проехал, см', en: 'distance driven, cm' },
  { sig: 'gyro()', ru: 'на сколько повернулся, °', en: 'how far it has turned, °' },
  { sig: 'time()', ru: 'время с запуска, с', en: 'time since the start, s' },
  { sig: 'sonar_left()', ru: 'дальномер слева, см', en: 'rangefinder on the left, cm' },
  { sig: 'color()', ru: 'датчик цвета: "red", "green", "blue", "yellow", "white"', en: 'colour sensor: "red", "green", "blue", "yellow", "white"' },
  { sig: 'plot(x, y)', ru: 'нарисовать значения на графике (до трёх линий)', en: 'draw values on the chart (up to three lines)' },
  { sig: 'print(x)', ru: 'вывести в консоль', en: 'print to the console' },
];

const readCode = (id: string): string | null => {
  try {
    return localStorage.getItem(`robo-py-${id}`);
  } catch {
    return null;
  }
};
const saveCode = (id: string, src: string) => {
  try {
    localStorage.setItem(`robo-py-${id}`, src);
  } catch {
    /* private mode */
  }
};

/** worlds of the Python lab that have a weekly cup (0015_robot_cup_more.sql) */
const PY_CUP: Record<string, string> = { maze: 'pymaze', sumo: 'sumo', olymp: 'olymp' };

/* ---------- a map drawn by the learner: kept in the browser and shared as a link ---------- */
const MAP_KEY = 'robo-map';
const b64u = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
const packMap = (m: CustomMap) => b64u(JSON.stringify(m));
function unpackMap(s: string): CustomMap | null {
  try {
    const m = JSON.parse(unb64u(s)) as CustomMap;
    const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
    if (!Array.isArray(m.walls) || !Array.isArray(m.line) || !Array.isArray(m.start)) return null;
    return {
      walls: m.walls.filter((w) => Array.isArray(w) && w.length === 4 && w.every(num)).slice(0, 60),
      line: m.line.filter((p) => Array.isArray(p) && p.length === 2 && p.every(num)).slice(0, 60),
      start: m.start.length === 3 && m.start.every(num) ? m.start : EMPTY_MAP.start,
      exit: Array.isArray(m.exit) && m.exit.length === 2 && m.exit.every(num) ? m.exit : null,
    };
  } catch {
    return null;
  }
}
function firstMap(): CustomMap {
  try {
    const shared = sessionStorage.getItem('robo-map-share');
    if (shared) {
      sessionStorage.removeItem('robo-map-share');
      const m = unpackMap(shared);
      if (m) return m;
    }
    return unpackMap(localStorage.getItem(MAP_KEY) ?? '') ?? EMPTY_MAP;
  } catch {
    return EMPTY_MAP;
  }
}
type MapTool = 'wall' | 'line' | 'start' | 'exit';

const PyLab: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [wid, setWid] = useState(() => {
    const it = readLabIntent('robotics', false);
    if (it?.tab === 'py' && it.item && WORLDS.some((m) => m.id === it.item)) return (readLabIntent('robotics'), it.item);
    return 'square';
  });
  const [map, setMap] = useState<CustomMap>(firstMap);
  const world = useMemo(() => (wid === 'custom' ? customWorld(map) : WORLDS.find((x) => x.id === wid)!), [wid, map]);
  const [tool, setTool] = useState<MapTool>('wall');
  const drawing = useRef<{ x: number; y: number; x2: number; y2: number } | null>(null);
  const [mapMsg, setMapMsg] = useState('');
  const changeMap = (m: CustomMap) => {
    setMap(m);
    try {
      localStorage.setItem(MAP_KEY, packMap(m));
    } catch {
      /* private mode */
    }
    sim.current = new PySim(customWorld(m), null, lang);
    uiAt.current = -1;
  };
  /** the field point under the pointer, in cm, on a 5 cm grid */
  const fieldAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const s = Math.min(r.width / FIELD.w, r.height / FIELD.h);
    const snap = (v: number, hi: number) => Math.max(2, Math.min(hi - 2, Math.round(v / s / 5) * 5));
    return { x: snap(e.clientX - r.left, FIELD.w), y: snap(e.clientY - r.top, FIELD.h) };
  };
  const editing = () => wid === 'custom' && !(sim.current.status === 'run' || sim.current.status === 'done');
  const onMapDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!editing()) return;
    const p = fieldAt(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = { x: p.x, y: p.y, x2: p.x, y2: p.y };
  };
  const onMapMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const p = fieldAt(e);
    drawing.current = { ...drawing.current, x2: p.x, y2: p.y };
  };
  const onMapUp = () => {
    const d = drawing.current;
    drawing.current = null;
    if (!d) return;
    const len = Math.hypot(d.x2 - d.x, d.y2 - d.y);
    if (tool === 'wall' && len >= 5) changeMap({ ...map, walls: [...map.walls, [d.x, d.y, d.x2, d.y2] as [number, number, number, number]].slice(-60) });
    else if (tool === 'line') changeMap({ ...map, line: [...map.line, [d.x, d.y] as [number, number]].slice(-60) });
    else if (tool === 'start') changeMap({ ...map, start: [d.x, d.y, len >= 5 ? Math.round((Math.atan2(d.y2 - d.y, d.x2 - d.x) * 180) / Math.PI) : map.start[2]] });
    else if (tool === 'exit') changeMap({ ...map, exit: [d.x, d.y] });
  };
  const undoMap = () => {
    if (tool === 'line' && map.line.length) changeMap({ ...map, line: map.line.slice(0, -1) });
    else if (map.walls.length) changeMap({ ...map, walls: map.walls.slice(0, -1) });
  };
  const shareMap = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/app?lab=robotics&map=${packMap(map)}`;
    try {
      await navigator.clipboard.writeText(url);
      setMapMsg(L('Ссылка на карту скопирована — отправь её другу.', 'The map link is copied: send it to a friend.'));
    } catch {
      setMapMsg(url);
    }
  };
  const [src, setSrc] = useState(() => readCode(wid) ?? WORLDS.find((m) => m.id === wid)!.starter);
  const [fast, setFast] = useState(false);
  const sim = useRef(new PySim(world, null, lang));
  const [ui, setUi] = useState({ status: 'stopped' as PyStatus, line: 0, out: [] as string[], err: null as PySim['err'], got: 0, t: 0, front: 0, enc: 0, lap: 0, score: 0 });
  const cv = useRef<HTMLCanvasElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const con = useRef<HTMLDivElement>(null);
  const chart = useRef<HTMLCanvasElement>(null);
  const uiAt = useRef(0);
  const fastRef = useRef(fast);
  fastRef.current = fast;

  const pick = (id: string) => {
    const w = id === 'custom' ? customWorld(map) : WORLDS.find((x) => x.id === id)!;
    setWid(id);
    setSrc(readCode(id) ?? w.starter);
    duelRef.current = null;
    setDuel(null);
    sim.current = new PySim(w, null, lang);
    uiAt.current = -1;
  };
  const edit = (v: string) => {
    setSrc(v);
    saveCode(wid, v);
  };
  // robot sumo against another learner's program
  const [duel, setDuel] = useState<Fighter | null>(null);
  const duelRef = useRef<Fighter | null>(null);
  const fighters = useFighters();
  const [fmsg, setFmsg] = useState('');
  const start = (debug = false, rival: Fighter | null = duelRef.current) => {
    duelRef.current = world.sumo ? rival : null;
    setDuel(duelRef.current);
    sim.current = new PySim(world, src, lang, debug, duelRef.current?.code);
    uiAt.current = -1;
  };
  const halt = () => sim.current.stop();
  const reset = () => {
    sim.current = new PySim(world, null, lang);
    uiAt.current = -1;
  };

  useLoop((dt) => {
    const s = sim.current;
    s.step(dt * (fastRef.current ? 3 : 1));
    const c = cv.current;
    const st = c && setup(c);
    if (st) {
      const { ctx, v } = st;
      const w = s.w;
      drawBoard(ctx, v, !!w.track);
      if (w.track) {
        ctx.strokeStyle = '#14161C';
        ctx.lineWidth = 2.5 * v.s;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        w.track.pts.forEach((p, i) => (i ? ctx.lineTo(p.x * v.s, p.y * v.s) : ctx.moveTo(p.x * v.s, p.y * v.s)));
        ctx.closePath();
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(160,176,230,0.45)';
        ctx.font = `10px ${STAGE.mono}`;
        for (let x = 30; x < FIELD.w; x += 30) ctx.fillText(String(x), x * v.s + 3, 11);
      }
      drawWalls(ctx, v, w.walls.slice(4));
      if (w.colors) {
        const tone: Record<string, string> = { red: '#E5484D', green: '#30A46C', blue: '#3E63DD', yellow: '#F5D90A' };
        s.tiles.forEach((q) => {
          ctx.fillStyle = tone[q.c];
          ctx.beginPath();
          ctx.roundRect((q.x - 15) * v.s, 60 * v.s, 30 * v.s, 30 * v.s, 3 * v.s);
          ctx.fill();
        });
        ctx.strokeStyle = 'rgba(160,176,230,0.25)';
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(10 * v.s, 75 * v.s);
        ctx.lineTo(240 * v.s, 75 * v.s);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (w.sumo) {
        // the ring: a black disc with a white edge band
        const g = w.sumo;
        ctx.fillStyle = '#F2F2EE';
        ctx.beginPath();
        ctx.arc(g.x * v.s, g.y * v.s, g.r * v.s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#121318';
        ctx.beginPath();
        ctx.arc(g.x * v.s, g.y * v.s, (g.r - 5) * v.s, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(229,72,77,0.55)';
        ctx.lineWidth = 2;
        for (const sx of [-12, 12]) {
          ctx.beginPath();
          ctx.moveTo((g.x + sx) * v.s, (g.y - 8) * v.s);
          ctx.lineTo((g.x + sx) * v.s, (g.y + 8) * v.s);
          ctx.stroke();
        }
      }
      if (w.stopAt !== undefined) {
        // where the robot's centre should stop: the sensor sits at the front of the body
        const x = (238 - w.stopAt - ROBOT.len * 0.65) * v.s;
        ctx.fillStyle = 'rgba(245,165,36,0.14)';
        ctx.fillRect(x - 2 * v.s, 0, 4 * v.s, FIELD.h * v.s);
        ctx.strokeStyle = 'rgba(245,165,36,0.7)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, FIELD.h * v.s);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (w.exit) {
        glow(ctx, w.exit.x * v.s, w.exit.y * v.s, w.exit.r * v.s * 1.6, '245,165,36', 0.35);
        ctx.strokeStyle = '#F5A524';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w.exit.x * v.s, w.exit.y * v.s, w.exit.r * v.s, 0, Math.PI * 2);
        ctx.stroke();
      }
      (w.stars ?? []).forEach((p, i) => {
        const got = i < s.got;
        const next = i === s.got;
        if (!got) glow(ctx, p.x * v.s, p.y * v.s, (next ? 9 : 6) * v.s, '245,165,36', next ? 0.5 : 0.2);
        ctx.save();
        ctx.translate(p.x * v.s, p.y * v.s);
        ctx.fillStyle = got ? 'rgba(245,165,36,0.25)' : next ? '#F5A524' : 'rgba(245,165,36,0.6)';
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const rr = (k % 2 ? 1.6 : 4) * v.s;
          const an = -Math.PI / 2 + (k * Math.PI) / 5;
          ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
      drawTrail(ctx, v, s.r, w.track ? 'rgba(18,165,148,0.45)' : '#2BC4AE', w.track ? 2 : 3);
      // the sonar beams this world uses
      if (!w.track && (w.walls.length || w.sumo)) {
        for (const sd of w.exit ? (['front', 'right'] as const) : w.sumo ? (['front', 'left', 'right'] as const) : (['front'] as const)) {
          const rr = rangeAt(s.r, sd, s.obstacles(), w.cone);
          ctx.fillStyle = 'rgba(43,196,174,0.10)';
          ctx.beginPath();
          ctx.moveTo(rr.from.x * v.s, rr.from.y * v.s);
          ctx.arc(rr.from.x * v.s, rr.from.y * v.s, Math.min(rr.d, RANGE_MAX) * v.s, rr.dir - rr.cone, rr.dir + rr.cone);
          ctx.closePath();
          ctx.fill();
        }
      }
      if (s.foe) drawRobot(ctx, v, s.foe, [], ['#F5A524', '#B5650B']);
      drawRobot(ctx, v, s.r, w.track ? s.sensors().map((p) => ({ p, dark: s.light(p) < 50 })) : []);
    }
    // the map editor: the wall or the start arrow being drawn, and the line's points
    if (st && s.w.id === 'custom') {
      const { ctx, v } = st;
      const d = drawing.current;
      if (d && tool === 'wall') {
        ctx.strokeStyle = 'rgba(245,165,36,0.9)';
        ctx.lineWidth = 3 * v.s;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d.x * v.s, d.y * v.s);
        ctx.lineTo(d.x2 * v.s, d.y2 * v.s);
        ctx.stroke();
      }
      if (!s.w.track && map.line.length) {
        ctx.fillStyle = 'rgba(245,245,240,0.8)';
        map.line.forEach(([x, y]) => {
          ctx.beginPath();
          ctx.arc(x * v.s, y * v.s, 2.2 * v.s, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }
    // the chart: what the program plots, or else the sensors this world uses
    const h = s.hist;
    if (chart.current) {
      if (s.plots.length) {
        const all = s.plots.flat();
        const lo = Math.min(...all);
        const hi = Math.max(...all);
        const pad = (hi - lo) * 0.1 || 1;
        drawChart(chart.current, s.plots.map((d, i) => ({ color: ['#2BC4AE', '#F5A524', '#8B7CFF'][i], data: d })), lo - pad, hi + pad, `plot(): ${fmt(lo)} … ${fmt(hi)}`);
      } else if (h.ll.length) drawChart(chart.current, [{ color: '#2BC4AE', data: h.ll }, { color: '#F5A524', data: h.lr }], 0, 100, L('датчики света: левый — бирюзовый, правый — жёлтый', 'light sensors: left teal, right amber'), 50);
      else if (h.front.length) drawChart(chart.current, [{ color: '#2BC4AE', data: h.front }], 0, 150, L('дальномер впереди, см', 'rangefinder ahead, cm'), s.w.stopAt);
      else drawChart(chart.current, [{ color: '#2BC4AE', data: h.vl }, { color: '#F5A524', data: h.vr }], -42, 42, L('скорость колёс, см/с: левое и правое', 'wheel speeds, cm/s: left and right'), 0);
    }
    const now = performance.now();
    if (now - uiAt.current > 100 || uiAt.current < 0) {
      uiAt.current = now;
      setUi({ status: s.status, line: s.line, out: s.out.slice(-60), err: s.err, got: s.got, t: s.t, front: s.w.walls.length || s.foe ? s.range('front') : 0, enc: (s.r.el + s.r.er) / 2, lap: s.lapShare(), score: s.score() });
    }
  });

  useEffect(() => {
    if (con.current) con.current.scrollTop = con.current.scrollHeight;
  }, [ui.out.length, ui.err]);
  useEffect(() => {
    const d = duelRef.current;
    if (d && (ui.status === 'win' || ui.status === 'lost')) {
      if (!d.id.startsWith('bot-')) void reportBout(d.id, ui.status === 'win');
      if (ui.status === 'win') progress.recordLab('robot-py-duel');
      return;
    }
    if (ui.status !== 'win') return;
    progress.recordLab(`robot-py-${wid}`);
    // the maze and the sumo ring have their own weekly cups: the fastest win counts
    const cup = PY_CUP[wid];
    if (cup) void submitLap(cup, sim.current.t);
  }, [ui.status, wid]);

  // Tab inserts four spaces (Shift+Tab takes them away); Enter keeps the indent and adds one after a colon
  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const { selectionStart: a, selectionEnd: b, value } = el;
    const put = (text: string) => {
      edit(value.slice(0, a) + text + value.slice(b));
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = a + text.length;
      });
    };
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        const ls = value.lastIndexOf('\n', a - 1) + 1;
        const n = value.slice(ls, ls + 4).match(/^ */)![0].length;
        if (n) {
          edit(value.slice(0, ls) + value.slice(ls + n));
          requestAnimationFrame(() => {
            el.selectionStart = el.selectionEnd = Math.max(ls, a - n);
          });
        }
      } else put('    ');
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const ls = value.lastIndexOf('\n', a - 1) + 1;
      const cur = value.slice(ls, a);
      const ind = cur.match(/^ */)![0];
      put('\n' + ind + (/:\s*(#.*)?$/.test(cur) ? '    ' : ''));
    }
  };

  const lines = src.split('\n').length;
  const active = ui.status === 'run' || ui.status === 'done';
  const errLine = ui.err?.line ?? 0;
  const msg: Partial<Record<PyStatus, string>> = {
    win:
      world.olymp
        ? L(`Груз доставлен! Баллы: ${ui.score} из 100 · ${fmt(ui.t)} с`, `Cargo delivered! Points: ${ui.score} of 100 · ${fmt(ui.t)} s`)
        : duel
        ? L(`Ты победил программу «${duel.nick}» за ${fmt(ui.t)} с!`, `You beat ${duel.nick}’s program in ${fmt(ui.t)} s!`)
        : world.colors
        ? L(`Красный найден за ${fmt(ui.t)} с!`, `Red found in ${fmt(ui.t)} s!`)
        : world.sumo
        ? L(`Соперник вытолкнут за ${fmt(ui.t)} с!`, `The rival is pushed out in ${fmt(ui.t)} s!`)
        : world.stopAt !== undefined
        ? L(`Готово! Робот стоит в ${fmt(ui.front)} см от стены`, `Done! The robot stands ${fmt(ui.front)} cm from the wall`)
        : world.track
          ? L(`Круг пройден за ${fmt(ui.t)} с!`, `Lap done in ${fmt(ui.t)} s!`)
          : world.exit
            ? L(`Выход найден за ${fmt(ui.t)} с!`, `Exit found in ${fmt(ui.t)} s!`)
            : L('Задание выполнено!', 'Mission complete!'),
    crash: world.olymp ? L(`Удар о стену — попытка окончена. Баллы: ${ui.score}`, `Hit a wall: the attempt is over. Points: ${ui.score}`) : L('Удар о стену! Поправь программу', 'Hit a wall! Fix the program'),
    lost: duel ? L(`Программа «${duel.nick}» вытолкнула тебя — улучши стратегию`, `${duel.nick}’s program pushed you out: improve your strategy`) : world.sumo ? L('Тебя вытолкнули с ринга — попробуй ещё раз', 'You were pushed out of the ring: try again') : world.track ? L('Робот потерял линию', 'The robot lost the line') : L('Робот уехал с поля', 'The robot left the field'),
    timeout: world.olymp ? L(`Время вышло (90 с). Баллы: ${ui.score}`, `Time is up (90 s). Points: ${ui.score}`) : world.sumo ? L('Ничья: за минуту никто не вылетел', 'A draw: nobody left the ring in a minute') : L('Время вышло (3 минуты)', 'Time is up (3 minutes)'),
    error: L('Ошибка в программе', 'An error in the program'),
  };
  const ended = ui.status === 'stopped' && ui.t > 0 && !ui.err;
  const banner =
    msg[ui.status] ??
    (ended
      ? world.stars
        ? L(`Программа кончилась, звёзд: ${ui.got} из ${world.stars.length}`, `The program ended, stars: ${ui.got} of ${world.stars.length}`)
        : world.olymp
          ? L(`Робот не вернулся на базу. Баллы: ${ui.score} из 100`, `The robot did not return to base. Points: ${ui.score} of 100`)
        : world.colors
          ? L('Робот остановился не на красном — попробуй ещё раз', 'The robot stopped off the red square: try again')
        : world.stopAt !== undefined
          ? L(`Остановился в ${fmt(ui.front)} см от стены — нужно 20 ± 2`, `Stopped ${fmt(ui.front)} cm from the wall: 20 ± 2 is needed`)
          : L('Программа закончилась', 'The program has ended')
      : null);

  return (
    <div className="grid lg:grid-cols-[1fr_440px] gap-5 items-start">
      <div className="flex flex-col gap-3 min-w-0">
        <div className="relative rounded-xl overflow-hidden border border-line">
          <canvas
            ref={cv}
            className="block w-full aspect-[8/5]"
            style={wid === 'custom' && editing() ? { cursor: 'crosshair', touchAction: 'none' } : undefined}
            onPointerDown={wid === 'custom' ? onMapDown : undefined}
            onPointerMove={wid === 'custom' ? onMapMove : undefined}
            onPointerUp={wid === 'custom' ? onMapUp : undefined}
          />
          {banner && (
            <div className={`absolute top-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-surface/95 border shadow-md text-sm font-medium text-ink text-center max-w-[90%] ${ui.status === 'win' ? 'border-[#12A594]' : 'border-line'}`}>
              {ui.status === 'win' && <Star className="inline w-4 h-4 text-[#F5A524] -mt-0.5 mr-1" />}
              {banner}
            </div>
          )}
        </div>
        {wid === 'custom' && (
          <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-ink-2 mr-1">{L('Редактор карты', 'Map editor')}</span>
              {(
                [
                  ['wall', L('▬ Стена', '▬ Wall')],
                  ['line', L('〰 Линия', '〰 Line')],
                  ['start', L('🤖 Старт', '🤖 Start')],
                  ['exit', L('🏁 Финиш', '🏁 Finish')],
                ] as [MapTool, string][]
              ).map(([k, label]) => (
                <Button key={k} size="sm" variant={tool === k ? 'primary' : 'outline'} className="text-xs" onPress={() => setTool(k)}>
                  {label}
                </Button>
              ))}
              <Button size="sm" variant="ghost" className="text-xs" onPress={undoMap}>
                ↶ {L('Отменить', 'Undo')}
              </Button>
              <Button size="sm" variant="ghost" className="text-xs" onPress={() => changeMap(EMPTY_MAP)}>
                {L('Очистить', 'Clear')}
              </Button>
              <Button size="sm" variant="outline" className="text-xs ml-auto" onPress={shareMap}>
                🔗 {L('Поделиться картой', 'Share the map')}
              </Button>
            </div>
            <p className="text-xs text-ink-3 leading-relaxed">
              {tool === 'wall'
                ? L('Тяни по полю — получится стена. Добавь финиш, и карта станет лабиринтом.', 'Drag across the field to draw a wall. Add a finish and the map becomes a maze.')
                : tool === 'line'
                  ? L('Нажимай точки по очереди: через них пройдёт замкнутая чёрная линия (нужно 3 точки и больше). Пока есть линия, стены не действуют.', 'Tap points in turn: a closed black line runs through them (3 points or more). While there is a line, the walls are off.')
                  : tool === 'start'
                    ? L('Нажми, где встанет робот, и потяни — в ту сторону он будет смотреть.', 'Tap where the robot stands and drag the way it should face.')
                    : L('Нажми, где будет финиш лабиринта.', 'Tap where the maze finish is.')}
            </p>
            {mapMsg && <p className="text-xs text-ink-2 break-all">{mapMsg}</p>}
          </div>
        )}
        <div className="grid grid-cols-3 gap-2">
          {world.stars ? (
            <Stat k={L('Звёзды', 'Stars')} v={`${ui.got} / ${world.stars.length}`} tone="#F5A524" />
          ) : world.track ? (
            <Stat k={L('Круг', 'Lap')} v={`${Math.round(ui.lap * 100)} %`} tone="#F5A524" />
          ) : (
            <Stat k={L('Дальномер', 'Rangefinder')} v={world.walls.length || world.sumo ? `${Math.round(ui.front)} ${L('см', 'cm')}` : '—'} />
          )}
          <Stat k={L('Энкодеры', 'Encoders')} v={`${Math.round(ui.enc)} ${L('см', 'cm')}`} />
          <Stat k={L('Время', 'Time')} v={`${fmt(ui.t)} ${L('с', 's')}`} />
        </div>
        <canvas ref={chart} className="block w-full h-[110px] rounded-xl border border-line" aria-label={L('График датчиков', 'Sensor chart')} />
        <div className="rounded-xl border border-line bg-surface p-3">
          <div className="text-xs font-medium text-ink-2 mb-2">{L('Команды робота', 'Robot commands')}</div>
          <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1">
            {PY_API.map((a) => (
              <div key={a.sig} className="text-xs leading-relaxed min-w-0">
                <code data-no-ky className="font-mono text-[#12A594]">{a.sig}</code> <span className="text-ink-2">— {lang === 'ru' ? a.ru : a.en}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 border-t border-line pt-2 text-xs text-ink-2 leading-relaxed">
            {L('Это настоящий Python: переменные, if / elif / else, while, for i in range(n), def и return, списки, abs, min, max, round. Так же программируют роботов на MicroPython (micro:bit, ESP32, LEGO Spike).', 'This is real Python: variables, if / elif / else, while, for i in range(n), def and return, lists, abs, min, max, round. Robots on MicroPython (micro:bit, ESP32, LEGO Spike) are programmed the same way.')}
          </p>
        </div>
      </div>
      <aside className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 min-w-0">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-ink-2">{L('Задание', 'Mission')}</span>
          <Seg2 items={WORLDS.map((m) => [m.id, m.name[lang]])} value={wid} onChange={pick} />
          <p className="text-xs leading-relaxed text-ink-2">{world.goal[lang]}</p>
        </div>
        <div className="relative flex rounded-lg border border-line bg-[#0E1016] overflow-hidden h-[300px]">
          <div ref={gutter} aria-hidden className="shrink-0 overflow-hidden py-2 select-none text-right font-mono text-[13px] leading-[20px] bg-[#0A0C11] border-r border-[#1E222C]">
            {Array.from({ length: lines }, (_, i) => (
              <div key={i} className={`px-2 ${i + 1 === errLine ? 'bg-[#E5484D]/30 text-[#FF8F93]' : active && i + 1 === ui.line ? 'bg-[#12A594]/30 text-[#9EF0E2]' : 'text-[#4A5060]'}`}>
                {i + 1}
              </div>
            ))}
            <div className="h-10" />
          </div>
          <textarea
            value={src}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            translate="no"
            aria-label={L('Программа на Python', 'Python program')}
            onChange={(e) => edit(e.target.value)}
            onKeyDown={onKey}
            onScroll={(e) => {
              if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
            }}
            className="flex-1 min-w-0 resize-none bg-transparent py-2 px-3 font-mono text-[13px] leading-[20px] text-[#E6E9F2] outline-none whitespace-pre overflow-auto caret-[#2BC4AE]"
          />
        </div>
        <div className="flex gap-2">
          <Button className="flex-1 text-sm font-medium" onPress={() => (active ? halt() : start())}>
            {active ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />} {active ? L('Стоп', 'Stop') : L('Запустить', 'Run')}
          </Button>
          {!active && (
            <Button variant="outline" className="text-sm" aria-label={L('По шагам', 'Step by step')} onPress={() => start(true)}>
              🐞
            </Button>
          )}
          <Button variant="outline" className="text-sm" aria-label={L('Сначала', 'Reset')} onPress={reset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button variant={fast ? 'primary' : 'outline'} className="text-sm" aria-label={L('Ускорить в 3 раза', 'Speed up 3 times')} onPress={() => setFast((f) => !f)}>
            ×3
          </Button>
        </div>
        {active && sim.current.debug && (
          <DebugBar
            lang={lang}
            line={sim.current.line}
            vars={sim.current.vars}
            waiting={sim.current.waitStep}
            onStep={() => (sim.current.stepLine(), (uiAt.current = -1))}
            onResume={() => (sim.current.resume(), (uiAt.current = -1))}
          />
        )}
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant="ghost" className="text-xs" onPress={() => edit(world.example)}>
            {L('Показать решение', 'Show a solution')}
          </Button>
          <Button size="sm" variant="ghost" className="text-xs" onPress={() => edit(world.starter)}>
            {L('Вернуть заготовку', 'Restore the starter')}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-xs"
            onPress={() =>
              askMentor({
                lang,
                where: L(`Лаборатория «Робот-конструктор», код на Python, задание «${world.name.ru}»: ${world.goal.ru}`, `Robot lab, Python code, mission “${world.name.en}”: ${world.goal.en}`),
                code: src,
                error: ui.err ? `${ui.err.line ? L(`строка ${ui.err.line}: `, `line ${ui.err.line}: `) : ''}${ui.err.msg}` : ui.status === 'crash' ? L('робот врезался в стену', 'the robot hit a wall') : ui.status === 'lost' ? L('робот потерял линию или уехал с поля', 'the robot lost the line or left the field') : null,
              })
            }
          >
            ✨ {L('Спросить наставника', 'Ask the mentor')}
          </Button>
        </div>
        <div ref={con} data-no-ky className="h-[120px] overflow-y-auto rounded-lg border border-line bg-[#0A0C11] px-3 py-2 font-mono text-[12px] leading-[18px]">
          <div className="text-[#4A5060]">{L('Консоль', 'Console')}</div>
          {ui.out.map((l, i) => (
            <div key={i} className="text-[#C9CEDA] whitespace-pre-wrap break-words">
              {l}
            </div>
          ))}
          {ui.err && (
            <div className="text-[#FF8F93] whitespace-pre-wrap break-words">
              {ui.err.line ? L(`Строка ${ui.err.line}: `, `Line ${ui.err.line}: `) : ''}
              {ui.err.msg}
            </div>
          )}
          {ui.err && explainError(ui.err.msg, lang) && <div className="mt-1 font-sans text-[12.5px] leading-relaxed text-[#D5D7DD]">💡 {explainError(ui.err.msg, lang)}</div>}
        </div>
        {world.sumo && (
          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <span className="text-xs font-medium text-ink-2">🥊 {L('Арена: сразись с программами других учеников', 'Arena: fight other learners’ programs')}</span>
            {duel && (
              <div className="flex items-center gap-2 rounded-lg bg-[#F5A524]/10 border border-[#F5A524]/40 px-2.5 py-1.5 text-[13px] text-ink">
                <span className="flex-1">
                  {L('Соперник', 'Rival')}: <b>{duel.nick}</b>
                </span>
                <Button size="sm" variant="ghost" className="text-xs" onPress={() => ((duelRef.current = null), setDuel(null), reset())}>
                  {L('Вернуть бота', 'Back to the bot')}
                </Button>
              </div>
            )}
            <div className="flex flex-col gap-1 max-h-[220px] overflow-y-auto">
              {[...SPARRING, ...(Array.isArray(fighters) ? fighters : [])].map((f) => (
                <div key={f.id} className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] ${f.me ? 'bg-[#12A594]/10' : 'bg-muted/40'}`}>
                  <span className="flex-1 min-w-0 truncate text-ink">{f.me ? L(`${f.nick} (ты)`, `${f.nick} (you)`) : f.nick}</span>
                  {!f.id.startsWith('bot-') && (
                    <span className="font-mono text-xs text-ink-3">
                      {f.wins}–{f.losses}
                    </span>
                  )}
                  {!f.me && (
                    <Button size="sm" variant={duel?.id === f.id ? 'primary' : 'outline'} className="text-xs" onPress={() => start(false, f)}>
                      {L('В бой', 'Fight')}
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <Button
              size="sm"
              variant="outline"
              className="text-xs"
              onPress={async () => {
                const r = await saveFighter(src);
                setFmsg(
                  r === 'ok'
                    ? L('Готово: твоя программа теперь боец на арене. Её могут вызвать другие ученики.', 'Done: your program is now a fighter in the arena. Other learners can challenge it.')
                    : r === 'guest'
                      ? L('Войди в аккаунт, чтобы выставить бойца на арену.', 'Log in to put a fighter in the arena.')
                      : r === 'missing'
                        ? L('Арена ещё не настроена в базе (нужна миграция 0016).', 'The arena is not set up in the database yet (migration 0016).')
                        : L('Не получилось сохранить — попробуй ещё раз.', 'Could not save: try again.'),
                );
              }}
            >
              🛡 {L('Выставить мою программу на арену', 'Put my program in the arena')}
            </Button>
            {fmsg && <p className="text-xs text-ink-2">{fmsg}</p>}
            <p className="text-[11.5px] text-ink-3">{L('Бой честный: оба робота стоят друг напротив друга, и программа соперника работает с теми же датчиками. Победа над учеником засчитывается раз в день.', 'A fair bout: the robots face each other and the rival’s program uses the same sensors. A win over a learner counts once a day.')}</p>
          </div>
        )}
        {PY_CUP[wid] && !duel && (
          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <span className="text-xs font-medium text-ink-2">🏆 {wid === 'sumo' ? L('Кубок робо-сумо этой недели', 'This week’s sumo cup') : wid === 'olymp' ? L('Олимпиада недели: лучшее время доставки', 'This week’s olympiad: the best delivery time') : L('Кубок лабиринта этой недели', 'This week’s maze cup')}</span>
            <CupBoard lang={lang} track={PY_CUP[wid]} compact />
          </div>
        )}
      </aside>
    </div>
  );
};

/* ===================================================================== */

export const RobotLab: React.FC<{ lang: Lang; tab?: Tab }> = ({ lang, tab: first }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [tab, setTab] = useState<Tab>(() => {
    if (first) return first;
    const it = readLabIntent('robotics', false);
    // the blocks and Python tabs take the mission themselves; other tabs only need opening
    if (it && it.tab !== 'code' && it.tab !== 'py') readLabIntent('robotics');
    if (it?.tab && TABS.includes(it.tab as Tab)) return it.tab as Tab;
    const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('robot');
    return TABS.includes(q as Tab) ? (q as Tab) : 'code';
  });
  useEffect(() => progress.recordLab('sandbox-robotics'), []);
  const tabs: [Tab, string][] = [
    ['code', L('Блоки', 'Blocks')],
    ['py', L('Код на Python', 'Python code')],
    ['line', L('Езда по линии', 'Line following')],
    ['range', L('Дальномер', 'Rangefinder')],
    ['parts', L('Детали 3D', 'Parts 3D')],
    ['arm', L('Рука-манипулятор 3D', 'Robot arm 3D')],
  ];
  const head: Record<Tab, [string, string]> = {
    code: [L('Алгоритм = последовательность команд', 'Algorithm = a sequence of commands'), L('Собери программу из блоков и запусти робота. Он считает обороты колёс энкодерами и поворачивает по гироскопу — так ездят настоящие учебные роботы.', 'Build a program from blocks and run the robot. It counts wheel turns with encoders and turns by its gyroscope, as real classroom robots do.')],
    line: [L('Обратная связь: u = Kp · e + Kd · Δe', 'Feedback: u = Kp · e + Kd · Δe'), L('Робот смотрит на ленту двумя датчиками света и сам исправляет курс. Сравни релейное управление с П- и ПД-регулятором и пройди круг на три звезды.', 'The robot watches the tape with two light sensors and corrects itself. Compare relay control with P and PD controllers and earn three stars on a lap.')],
    py: [L('Программа = текст на языке Python', 'A program is text in Python'), L('Напиши программу как настоящий робототехник: команды движения, датчики, условия и циклы. Строка, которую робот выполняет сейчас, подсвечена, а ошибки показаны с номером строки.', 'Write a program as a real roboticist does: motion commands, sensors, conditions and loops. The line the robot is running is highlighted, and errors show their line number.')],
    parts: [L('Из чего собран робот', 'What a robot is made of'), L('Учебный робот в 3D: Arduino, драйвер моторов, мотор-редукторы, датчики, сервопривод, батарея. Разбери его, нажми на любую деталь — и узнай, что она делает, как подключается и какой код ей нужен.', 'A classroom robot in 3D: an Arduino, a motor driver, gear motors, sensors, a servo, a battery. Take it apart, tap any part and see what it does, how it is wired and what code it needs.')],
    arm: [L('Кинематика: углы ↔ точка', 'Kinematics: angles ↔ point'), L('Четыре сервопривода и захват. Задай углы суставов и посмотри, куда придёт захват (прямая задача), или задай точку — и рука сама найдёт углы (обратная задача). Перенеси кубик в лоток.', 'Four servos and a gripper. Set the joint angles and see where the gripper goes (forward kinematics), or set a point and the arm finds the angles itself (inverse kinematics). Move the cube into the tray.')],
    range: [L('Дальномер: s = v · t / 2', 'Rangefinder: s = v · t / 2'), L('Ультразвук отражается от стен, и робот знает, сколько до них. Останови его у стены, проведи по комнате с коробками и выведи из лабиринта по правилу правой руки.', 'Ultrasound bounces off the walls, so the robot knows how far they are. Stop it at a wall, drive it through a room of boxes and out of a maze by the right-hand rule.')],
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex p-1 rounded-lg bg-muted border border-line self-start flex-wrap">
        {tabs.map(([id, label]) => (
          <Button variant={tab === id ? 'outline' : 'ghost'} className={`text-sm ${tab === id ? 'font-medium' : ''}`} key={id} onPress={() => setTab(id)}>
            {label}
          </Button>
        ))}
      </div>
      <div className="bg-surface border border-line rounded-xl px-4 py-3">
        <div className="text-xs font-medium text-accent">{head[tab][0]}</div>
        <p className="mt-0.5 text-[14.5px] leading-relaxed text-ink">{head[tab][1]}</p>
      </div>
      {tab === 'code' && <CodeLab lang={lang} />}
      {tab === 'line' && <LineLab lang={lang} />}
      {tab === 'range' && <RangeLab lang={lang} />}
      {tab === 'py' && <PyLab lang={lang} />}
      {(tab === 'parts' || tab === 'arm') && (
        <Suspense fallback={<div className="h-[500px] rounded-xl border border-line bg-surface animate-pulse" />}>{tab === 'parts' ? <Parts3D lang={lang} /> : <Arm3D lang={lang} />}</Suspense>
      )}
    </div>
  );
};

export default RobotLab;
