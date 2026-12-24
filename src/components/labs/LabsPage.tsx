import { Button, Input } from '@heroui/react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Atom, Bone, Box, ChartSpline, FlaskConical, Grid3x3, Check, Hexagon, Play, Search, Table2, Target, Triangle } from 'lucide-react';
import type { StemCategory, VisualMode } from '../../types/stem';
import { buildCatalog, LabItem } from './catalog';
import { SIMS, SimId } from '../sims/registry';
import { GUIDE } from '../sims/guide';
import { ball } from '../sims/kit';
import { renderSim } from '../sims/volume';
import { onProps } from '../sims/props';
import { MOLECULE_DATA } from '../../lib/chem/moleculeData';
import { element } from '../../lib/chem/elements';
import { SimView } from '../SimView';
import { progress, Progress, useProgress } from '../../lib/progress';

type Lang = 'ru' | 'en';
type Filter = 'all' | StemCategory | '3d' | 'todo';

const SUBJECT: Record<string, { ru: string; en: string; color: string }> = {
  physics: { ru: 'Физика', en: 'Physics', color: '#E5484D' },
  chemistry: { ru: 'Химия', en: 'Chemistry', color: '#30A46C' },
  biology: { ru: 'Биология', en: 'Biology', color: '#F5A524' },
  mathematics: { ru: 'Математика', en: 'Maths', color: '#8E4EC6' },
  astronomy: { ru: 'Астрономия', en: 'Astronomy', color: '#4C6FFF' },
  robotics: { ru: 'Робототехника', en: 'Robotics', color: '#12A594' },
};

/** where a lab keeps its goals in the progress record, and how many there are when that is known up front */
function goalInfo(item: LabItem, p: Progress) {
  let prefix = item.key;
  let total = 0;
  if ('process' in item.sim) {
    const mode = item.sim.mode ?? SIMS[item.sim.process as SimId].modes?.[0]?.id ?? 'default';
    prefix = `${item.sim.process}:${mode}`;
    total = GUIDE[prefix]?.goals?.length ?? 0;
  }
  return { done: goalsDone(p, prefix), total };
}
const goalsDone = (p: Progress, prefix: string) => Object.keys(p.goals ?? {}).filter((k) => k.startsWith(`${prefix}/`)).length;

/** the experiment builders record themselves under these keys */
const BUILDER_KEY: Record<string, string> = { circuits: 'sandbox-circuits', sandbox: 'sandbox-mechanics', chemlab: 'sandbox-chemistry', molbuilder: 'sandbox-molecules', electronics: 'electronics' };
const builderKey = (mode: string) => BUILDER_KEY[mode] ?? `sandbox-${mode}`;

const Mark: React.FC<{ done: number; total?: number; lang: Lang }> = ({ done, total, lang }) => (
  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1A1C21]/90 text-[11px]" style={{ color: total && done >= total ? '#5FD39A' : '#EDEDED' }} title={lang === 'ru' ? 'Выполненные задания' : 'Goals reached'}>
    {total && done >= total ? <Check className="w-3 h-3" strokeWidth={2.5} /> : <Target className="w-3 h-3" strokeWidth={2} />}
    {total ? `${done}/${total}` : done}
  </span>
);

/** Live preview: draws a 2D engine frame, animates while hovered */
const ProcessThumb: React.FC<{ item: LabItem; hover: boolean; lang: Lang }> = ({ item, hover, lang }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx || !visible || !('process' in item.sim)) return;
    const sim = SIMS[item.sim.process as SimId];
    const mode = item.sim.mode ?? sim.modes?.[0]?.id ?? 'default';
    const defs = typeof sim.params === 'function' ? sim.params(mode) : sim.params ?? [];
    const p = Object.fromEntries(defs.map((d) => [d.id, d.value]));
    const dur = typeof sim.duration === 'function' ? sim.duration(mode, p) : sim.duration;
    const draw = (t: number) => {
      try {
        renderSim(c, ctx, sim, { t, p, mode, lang, thumb: true });
      } catch {
        // a preview must never break the gallery
      }
    };
    let t = dur * 0.55;
    draw(t);
    if (!hover) {
      // pictures of the props arrive later than the first drawing
      let wait = 0;
      const off = onProps(() => {
        window.clearTimeout(wait);
        wait = window.setTimeout(() => draw(t), 120);
      });
      return () => {
        off();
        window.clearTimeout(wait);
      };
    }
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      t = (t + (now - last) / 1000) % dur;
      last = now;
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [visible, hover, item, lang]);
  return <canvas ref={ref} width={480} height={270} className="w-full h-full object-cover" />;
};

/** Molecule preview: atoms projected and depth-sorted */
const MoleculeThumb: React.FC<{ id: string }> = ({ id }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const d = MOLECULE_DATA[id as keyof typeof MOLECULE_DATA];
    ctx.fillStyle = '#111214';
    ctx.fillRect(0, 0, c.width, c.height);
    const a = 0.6;
    const pts = d.atoms.map(([s, x, y, z]) => ({ s, x: x * Math.cos(a) - z * Math.sin(a), y, z: x * Math.sin(a) + z * Math.cos(a) }));
    const cx = pts.reduce((m, p) => m + p.x, 0) / pts.length;
    const cy = pts.reduce((m, p) => m + p.y, 0) / pts.length;
    const span = Math.max(2, ...pts.map((p) => Math.max(Math.abs(p.x - cx), Math.abs(p.y - cy) * 1.6)));
    const k = (c.height * 0.38) / span;
    const X = (p: { x: number }) => c.width / 2 + (p.x - cx) * k;
    const Y = (p: { y: number }) => c.height / 2 - (p.y - cy) * k;
    ctx.strokeStyle = '#8C8F98';
    ctx.lineWidth = Math.max(2, k * 0.12);
    d.bonds.forEach(([i, j]) => {
      ctx.beginPath();
      ctx.moveTo(X(pts[i]), Y(pts[i]));
      ctx.lineTo(X(pts[j]), Y(pts[j]));
      ctx.stroke();
    });
    [...pts].sort((p, q) => p.z - q.z).forEach((p) => ball(ctx, X(p), Y(p), element(p.s).r * k * 1.1, element(p.s).color));
  }, [id]);
  return <canvas ref={ref} width={480} height={270} className="w-full h-full object-cover" />;
};

const ORDER = ['process', 'molecule', 'reaction', 'model', 'lattice', 'table', 'graph', 'geom', 'solid', 'classic'];

const KIND_ICON: Record<string, React.ReactNode> = {
  model: <Bone className="w-12 h-12" strokeWidth={1.25} />,
  reaction: <FlaskConical className="w-12 h-12" strokeWidth={1.25} />,
  lattice: <Grid3x3 className="w-12 h-12" strokeWidth={1.25} />,
  table: <Table2 className="w-12 h-12" strokeWidth={1.25} />,
  classic: <Atom className="w-12 h-12" strokeWidth={1.25} />,
  graph: <ChartSpline className="w-12 h-12" strokeWidth={1.25} />,
  geom: <Triangle className="w-12 h-12" strokeWidth={1.25} />,
  solid: <Box className="w-12 h-12" strokeWidth={1.25} />,
};

const Thumb: React.FC<{ item: LabItem; hover: boolean; lang: Lang }> = ({ item, hover, lang }) => {
  if (item.kind === 'process') return <ProcessThumb item={item} hover={hover} lang={lang} />;
  if (item.kind === 'molecule' && 'molecules' in item.sim) return <MoleculeThumb id={item.sim.molecules[0]} />;
  const color = SUBJECT[item.subject].color;
  return (
    <div className="w-full h-full flex flex-col items-center justify-center gap-3" style={{ background: `radial-gradient(circle at 50% 40%, ${color}40, #111214 70%)`, color: '#EDEDED' }}>
      <span className={`transition-transform duration-500 ${hover ? 'scale-110 rotate-6' : ''}`}>{KIND_ICON[item.kind] ?? <Hexagon className="w-12 h-12" strokeWidth={1.25} />}</span>
      {item.formula && <span className="px-3 font-mono text-xs text-[#B5B8C0] text-center line-clamp-1">{item.formula}</span>}
      {!item.formula && item.subtitle && <span className="text-xs text-[#B5B8C0]">{item.subtitle[lang]}</span>}
    </div>
  );
};

const Card: React.FC<{ item: LabItem; lang: Lang; seen: boolean; goals: { done: number; total: number }; onOpen: () => void }> = ({ item, lang, seen, goals, onOpen }) => {
  const [hover, setHover] = useState(false);
  const s = SUBJECT[item.subject];
  return (
    <button
      onClick={onOpen}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="group text-left bg-surface border border-line rounded-xl overflow-hidden hover:border-line-strong hover:-translate-y-0.5 hover:shadow-lg transition-all cursor-pointer"
    >
      <div className="relative aspect-video bg-[#111214] overflow-hidden">
        <Thumb item={item} hover={hover} lang={lang} />
        {item.is3d && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1A1C21]/90 text-[11px] text-[#EDEDED]">
            <Box className="w-3 h-3" strokeWidth={2} />
            3D
          </span>
        )}
        <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="w-11 h-11 rounded-full bg-accent flex items-center justify-center shadow-lg" style={{ color: '#fff' }}>
            <Play className="w-5 h-5 ml-0.5" strokeWidth={2} />
          </span>
        </span>
      </div>
      <div className="p-3.5">
        <div className="flex items-center gap-1.5 text-[11px] text-ink-3">
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
          {s[lang]}
          {item.subtitle && item.kind === 'process' && <span className="truncate">· {item.subtitle[lang]}</span>}
        </div>
        <h3 className="mt-1 text-[15px] font-medium text-ink leading-snug line-clamp-2">{item.title[lang]}</h3>
        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-ink-3">
          <span>
          {item.topics.length} {lang === 'ru' ? (item.topics.length === 1 ? 'тема' : item.topics.length < 5 ? 'темы' : 'тем') : item.topics.length === 1 ? 'topic' : 'topics'}
          {seen && <span> · {lang === 'ru' ? 'открыта ранее' : 'opened before'}</span>}
          </span>
          {(goals.total > 0 || goals.done > 0) && <Mark done={goals.done} total={goals.total} lang={lang} />}
        </div>
      </div>
    </button>
  );
};

/** Gallery of every simulation and 3D model in the course */
const BUILDERS: { mode: VisualMode; color: string; subject: { ru: string; en: string }; title: { ru: string; en: string }; text: { ru: string; en: string }; art: React.ReactNode }[] = [
  {
    mode: 'space3d',
    color: '#E5484D',
    subject: { ru: 'Физика · 3D', en: 'Physics · 3D' },
    title: { ru: 'Космос: гравитация', en: 'Space: gravity' },
    text: { ru: 'Запускай спутники, строй солнечные системы и сталкивай планеты. Космические скорости, законы Кеплера и задача трёх тел.', en: 'Launch satellites, build solar systems and crash planets: cosmic velocities, Kepler’s laws and the three-body problem.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <rect width="220" height="110" fill="#05060A" />
        {[[20, 15], [60, 90], [190, 20], [170, 95], [100, 8], [205, 60], [12, 70]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1" fill="#C9D3FF" />
        ))}
        <ellipse cx="110" cy="58" rx="80" ry="26" fill="none" stroke="#5FD39A" strokeWidth="1.5" opacity="0.7" />
        <ellipse cx="110" cy="58" rx="46" ry="15" fill="none" stroke="#FFD27A" strokeWidth="1.5" opacity="0.7" />
        <circle cx="110" cy="58" r="14" fill="#FFC94A" />
        <circle cx="110" cy="58" r="22" fill="#FFC94A" opacity="0.18" />
        <circle cx="190" cy="58" r="6" fill="#3E7BD6" />
        <circle cx="74" cy="47" r="4" fill="#D2603A" />
      </svg>
    ),
  },
  {
    mode: 'efield',
    color: '#E5484D',
    subject: { ru: 'Физика', en: 'Physics' },
    title: { ru: 'Электрическое поле', en: 'Electric field' },
    text: { ru: 'Ставь заряды и смотри на силовые линии и потенциал. Пробный заряд летит по полю. Закон Кулона в живую.', en: 'Place charges and watch field lines and potential. A test charge flies along the field: Coulomb’s law, live.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <rect width="220" height="110" fill="#0B0D12" />
        <circle cx="70" cy="55" r="34" fill="#E5484D" opacity="0.18" />
        <circle cx="150" cy="55" r="34" fill="#3B6BFF" opacity="0.18" />
        {[-34, -20, -8, 8, 20, 34].map((k) => (
          <path key={k} d={`M80 ${55 + k * 0.35} Q110 ${55 + k * 1.6} 140 ${55 + k * 0.35}`} fill="none" stroke="#EBF0FF" strokeOpacity="0.7" strokeWidth="1.2" />
        ))}
        <line x1="80" y1="55" x2="140" y2="55" stroke="#EBF0FF" strokeOpacity="0.7" strokeWidth="1.2" />
        <circle cx="70" cy="55" r="11" fill="#E5484D" />
        <circle cx="150" cy="55" r="11" fill="#3B6BFF" />
        <text x="70" y="60" fontSize="15" fill="#fff" textAnchor="middle" fontWeight="600">+</text>
        <text x="150" y="60" fontSize="15" fill="#fff" textAnchor="middle" fontWeight="600">−</text>
      </svg>
    ),
  },
  {
    mode: 'waves',
    color: '#E5484D',
    subject: { ru: 'Физика', en: 'Physics' },
    title: { ru: 'Волны', en: 'Waves' },
    text: { ru: 'Интерференция двух источников, дифракция, опыт Юнга и эффект Доплера с конусом Маха.', en: 'Two-source interference, diffraction, Young’s double slit and the Doppler effect with a Mach cone.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <rect width="220" height="110" fill="#081426" />
        {[12, 24, 36, 48, 60, 72, 84].map((r) => (
          <g key={r} fill="none" stroke="#8CC8FF" strokeOpacity={0.85 - r / 110} strokeWidth="1.5">
            <circle cx="50" cy="38" r={r} />
            <circle cx="50" cy="72" r={r} />
          </g>
        ))}
        <circle cx="50" cy="38" r="4" fill="#FFD60A" />
        <circle cx="50" cy="72" r="4" fill="#FFD60A" />
      </svg>
    ),
  },
  {
    mode: 'sandbox',
    color: '#E5484D',
    subject: { ru: 'Физика', en: 'Physics' },
    title: { ru: 'Механика', en: 'Mechanics' },
    text: { ru: 'Бруски, наклонные плоскости, блоки, нити и пружины. Силы, энергия и импульс в реальном времени.', en: 'Blocks, inclines, pulleys, ropes and springs, with live forces, energy and momentum.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <path d="M10 100 L150 100 L150 30 Z" fill="#23262C" stroke="#4A4D55" />
        <g transform="translate(92 58) rotate(-26.6)">
          <rect x="-13" y="-13" width="26" height="26" rx="3" fill="#5B8CFF" />
        </g>
        <line x1="103" y1="52" x2="170" y2="20" stroke="#D9C9A3" strokeWidth="2" />
        <circle cx="175" cy="22" r="8" fill="#2C2F36" stroke="#B5B8C0" strokeWidth="2" />
        <line x1="183" y1="22" x2="183" y2="62" stroke="#D9C9A3" strokeWidth="2" />
        <rect x="172" y="62" width="22" height="22" rx="3" fill="#F5A524" />
        <line x1="92" y1="58" x2="92" y2="92" stroke="#E5484D" strokeWidth="3" />
        <line x1="92" y1="58" x2="78" y2="30" stroke="#30A46C" strokeWidth="3" />
      </svg>
    ),
  },
  {
    mode: 'circuits',
    color: '#E5484D',
    subject: { ru: 'Физика', en: 'Physics' },
    title: { ru: 'Электрические цепи', en: 'Circuits' },
    text: { ru: 'Батарейки, резисторы, лампы, реостаты, ключи и приборы. Законы Ома, Кирхгофа и Джоуля–Ленца.', en: 'Batteries, resistors, lamps, rheostats, switches and meters: Ohm, Kirchhoff and Joule.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <path d="M30 25 H190 V90 H30 Z" fill="none" stroke="#B5B8C0" strokeWidth="2.5" />
        <rect x="18" y="47" width="24" height="10" fill="#111214" />
        <line x1="22" y1="45" x2="38" y2="45" stroke="#EDEDED" strokeWidth="2" />
        <line x1="25" y1="57" x2="35" y2="57" stroke="#EDEDED" strokeWidth="5" />
        <circle cx="190" cy="57" r="22" fill="rgba(255,214,10,0.25)" />
        <circle cx="190" cy="57" r="11" fill="#FFE47A" stroke="#B5B8C0" strokeWidth="2.5" />
        <rect x="88" y="83" width="36" height="14" fill="#1A1C21" stroke="#B5B8C0" strokeWidth="2.5" />
        <circle cx="110" cy="25" r="11" fill="#1A1C21" stroke="#5B8CFF" strokeWidth="2.5" />
        <text x="110" y="30" textAnchor="middle" fontSize="13" fontWeight="700" fill="#5B8CFF">A</text>
      </svg>
    ),
  },
  {
    mode: 'optics',
    color: '#E5484D',
    subject: { ru: 'Физика', en: 'Physics' },
    title: { ru: 'Оптика', en: 'Optics' },
    text: { ru: 'Лазеры, линзы, зеркала, призмы и стёкла. Преломление, полное отражение, спектр и изображения.', en: 'Lasers, lenses, mirrors, prisms and glass: refraction, total reflection, spectra and images.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <polygon points="110,18 150,88 70,88" fill="rgba(120,170,255,0.15)" stroke="#B5B8C0" strokeWidth="2" />
        <line x1="10" y1="70" x2="92" y2="56" stroke="#FFFFFF" strokeWidth="2.5" />
        {['#8B5CF6', '#3B82F6', '#22C55E', '#FACC15', '#F97316', '#EF4444'].map((c, i) => (
          <line key={c} x1="128" y1={58 + i * 0.6} x2="212" y2={66 + i * 7} stroke={c} strokeWidth="2.5" />
        ))}
      </svg>
    ),
  },
  {
    mode: 'heat',
    color: '#E5484D',
    subject: { ru: 'Физика', en: 'Physics' },
    title: { ru: 'Тепловые процессы', en: 'Heat processes' },
    text: { ru: 'Горелка, лёд, вода и металлы. График нагревания, плавление и кипение, калориметр и тепловой баланс.', en: 'Burner, ice, water and metals: heating curves, melting and boiling, calorimetry and heat balance.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <path d="M70 10 V80 H140 V10" fill="none" stroke="rgba(220,230,240,0.8)" strokeWidth="3" />
        <rect x="72" y="40" width="66" height="38" fill="#5BA4E6" opacity="0.45" />
        <rect x="80" y="32" width="16" height="16" rx="3" fill="#DCEFFF" />
        <rect x="104" y="35" width="13" height="13" rx="3" fill="#DCEFFF" />
        <ellipse cx="105" cy="96" rx="12" ry="10" fill="#F08A24" opacity="0.9" />
        <ellipse cx="105" cy="99" rx="6" ry="6" fill="#7AA8FF" />
        <path d="M160 92 L172 70 L184 70 L190 40 L200 40" fill="none" stroke="#E5484D" strokeWidth="3" />
      </svg>
    ),
  },
  {
    mode: 'chemlab',
    color: '#30A46C',
    subject: { ru: 'Химия', en: 'Chemistry' },
    title: { ru: 'Химическая лаборатория', en: 'Chemistry lab' },
    text: { ru: '35 реактивов: кислоты, щёлочи, соли, металлы, индикаторы. Осадки, газы, pH и уравнения реакций.', en: '35 reagents: acids, alkalis, salts, metals, indicators. Precipitates, gases, pH and equations.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <path d="M78 14 H142 M84 14 V96 Q84 102 90 102 H130 Q136 102 136 96 V14" fill="none" stroke="rgba(220,230,240,0.8)" strokeWidth="3" />
        <rect x="86" y="50" width="48" height="50" fill="#3E9BE0" opacity="0.55" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <circle key={i} cx={92 + i * 5} cy={96 - (i % 3)} r="2.2" fill="#3F86D6" />
        ))}
        <circle cx="100" cy="70" r="2.5" fill="none" stroke="#fff" />
        <circle cx="116" cy="60" r="2" fill="none" stroke="#fff" />
        <circle cx="122" cy="78" r="3" fill="none" stroke="#fff" />
        <path d="M150 30 L178 30 L178 22 L188 22 L188 30" fill="none" stroke="#8C8F98" strokeWidth="2" />
        <text x="182" y="58" textAnchor="middle" fontSize="16" fontWeight="700" fill="#5DD39E">pH 7</text>
      </svg>
    ),
  },
  {
    mode: 'molbuilder',
    color: '#30A46C',
    subject: { ru: 'Химия · 3D', en: 'Chemistry · 3D' },
    title: { ru: 'Конструктор молекул', en: 'Molecule builder' },
    text: { ru: 'Собери молекулу из атомов — она сама примет форму по теории VSEPR. Углы, гибридизация, полярность.', en: 'Build a molecule from atoms and watch VSEPR shape it: angles, hybridisation, polarity.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <ellipse cx="96" cy="30" rx="12" ry="20" fill="#AB8AFF" opacity="0.35" transform="rotate(-25 96 30)" />
        <ellipse cx="124" cy="30" rx="12" ry="20" fill="#AB8AFF" opacity="0.35" transform="rotate(25 124 30)" />
        <line x1="110" y1="58" x2="72" y2="86" stroke="#C9CDD3" strokeWidth="5" />
        <line x1="110" y1="58" x2="148" y2="86" stroke="#C9CDD3" strokeWidth="5" />
        <circle cx="110" cy="58" r="17" fill="#E5484D" />
        <circle cx="70" cy="88" r="11" fill="#F2F4F7" />
        <circle cx="150" cy="88" r="11" fill="#F2F4F7" />
        <text x="110" y="104" textAnchor="middle" fontSize="11" fill="#8C8F98">104,5°</text>
      </svg>
    ),
  },
  {
    mode: 'titration',
    color: '#30A46C',
    subject: { ru: 'Химия', en: 'Chemistry' },
    title: { ru: 'Титрование', en: 'Titration' },
    text: { ru: 'Бюретка, индикаторы и кривая pH. Найди точку эквивалентности и неизвестную концентрацию кислоты.', en: 'Burette, indicators and the pH curve. Find the equivalence point and an unknown acid concentration.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <rect x="56" y="4" width="8" height="54" rx="2" fill="none" stroke="#B5B8C0" />
        <rect x="57" y="20" width="6" height="37" fill="#9CC7FF" opacity="0.6" />
        <circle cx="60" cy="66" r="2.5" fill="#9CC7FF" />
        <path d="M52 72 V80 L36 102 H84 L68 80 V72 Z" fill="#E0218A" fillOpacity="0.55" stroke="#B5B8C0" />
        <path d="M110 96 C140 94 146 88 150 70 C152 50 156 20 196 16" fill="none" stroke="#5B8CFF" strokeWidth="2.5" />
        <line x1="104" y1="100" x2="204" y2="100" stroke="#4A4D55" />
        <line x1="104" y1="10" x2="104" y2="100" stroke="#4A4D55" />
        <circle cx="151" cy="58" r="3.5" fill="#30A46C" />
      </svg>
    ),
  },
  {
    mode: 'atom',
    color: '#30A46C',
    subject: { ru: 'Химия', en: 'Chemistry' },
    title: { ru: 'Собери атом', en: 'Build an atom' },
    text: { ru: 'Протоны, нейтроны и электроны: элементы, изотопы и ионы, электронные слои и формулы. С заданиями.', en: 'Protons, neutrons and electrons: elements, isotopes and ions, shells and configurations. With tasks.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <circle cx="110" cy="55" r="26" fill="none" stroke="#5B8CFF" strokeOpacity="0.5" />
        <circle cx="110" cy="55" r="46" fill="none" stroke="#5B8CFF" strokeOpacity="0.5" />
        {[[-4, -3, '#E5484D'], [4, -2, '#9AA0AA'], [0, 5, '#E5484D'], [-5, 5, '#9AA0AA'], [6, 5, '#9AA0AA'], [1, -8, '#E5484D']].map(([x, y, c], i) => (
          <circle key={i} cx={110 + (x as number)} cy={55 + (y as number)} r="5" fill={c as string} />
        ))}
        {[0, 3.14].map((a) => <circle key={a} cx={110 + Math.cos(a) * 26} cy={55 + Math.sin(a) * 26} r="4" fill="#5B8CFF" />)}
        {[0.5, 1.6, 2.6, 3.7, 4.7, 5.7].map((a) => <circle key={a} cx={110 + Math.cos(a) * 46} cy={55 + Math.sin(a) * 46} r="4" fill="#5B8CFF" />)}
      </svg>
    ),
  },
  {
    mode: 'kinetics',
    color: '#30A46C',
    subject: { ru: 'Химия', en: 'Chemistry' },
    title: { ru: 'Скорость и равновесие', en: 'Rate and equilibrium' },
    text: { ru: 'Молекулы сталкиваются и реагируют. Температура, давление и катализатор, принцип Ле Шателье вживую.', en: 'Molecules collide and react. Temperature, pressure and a catalyst: Le Chatelier’s principle, live.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <rect x="20" y="10" width="180" height="90" rx="6" fill="#0B0D12" stroke="#2C2F36" />
        {[[40, 30], [70, 70], [150, 40], [120, 80], [180, 70]].map(([x, y], i) => <circle key={'a' + i} cx={x} cy={y} r="5" fill="#E5484D" />)}
        {[[55, 50], [100, 25], [170, 25], [90, 60]].map(([x, y], i) => <circle key={'b' + i} cx={x} cy={y} r="5" fill="#3B6BFF" />)}
        {[[130, 60], [60, 88]].map(([x, y], i) => (
          <g key={'ab' + i}>
            <circle cx={x - 4} cy={y} r="5" fill="#E5484D" />
            <circle cx={x + 4} cy={y} r="5" fill="#3B6BFF" />
            <circle cx={x} cy={y} r="10" fill="none" stroke="#A35BE0" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    ),
  },
  {
    mode: 'genetics',
    color: '#F5A524',
    subject: { ru: 'Биология', en: 'Biology' },
    title: { ru: 'Генетика', en: 'Genetics' },
    text: { ru: 'Скрещивания Менделя, неполное доминирование, дальтонизм и группы крови. Решётка Пеннета и расщепление.', en: 'Mendel’s crosses, incomplete dominance, colour blindness and blood groups, with Punnett squares.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        {[0, 1].map((i) =>
          [0, 1].map((j) => (
            <g key={i + '' + j}>
              <rect x={70 + j * 42} y={14 + i * 42} width="38" height="38" rx="6" fill="#1A1C21" stroke="#2C2F36" />
              <circle cx={89 + j * 42} cy={33 + i * 42} r="11" fill={i === 1 && j === 1 ? '#6FBF5A' : '#F2C94C'} />
            </g>
          )),
        )}
        <text x="50" y="38" fontSize="13" fill="#F28CB4" fontFamily="monospace">A</text>
        <text x="50" y="80" fontSize="13" fill="#F28CB4" fontFamily="monospace">a</text>
        <text x="84" y="10" fontSize="13" fill="#8FA4FF" fontFamily="monospace">A</text>
        <text x="126" y="10" fontSize="13" fill="#8FA4FF" fontFamily="monospace">a</text>
        <text x="170" y="62" fontSize="16" fontWeight="700" fill="#EDEDED">3 : 1</text>
      </svg>
    ),
  },
  {
    mode: 'ecosystem',
    color: '#F5A524',
    subject: { ru: 'Биология', en: 'Biology' },
    title: { ru: 'Экосистема', en: 'Ecosystem' },
    text: { ru: 'Трава, зайцы и лисы живут сами по себе. Колебания численности, цепи питания, пирамида биомассы.', en: 'Grass, rabbits and foxes living on their own: population cycles, food chains, biomass pyramid.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <rect x="10" y="10" width="200" height="90" rx="6" fill="#2F5A2E" />
        {[[30, 30], [60, 70], [90, 40], [120, 80], [150, 30], [175, 60], [45, 50], [135, 55]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4" fill="#E8ECF2" />
        ))}
        {[[80, 60], [160, 45]].map(([x, y], i) => (
          <polygon key={i} points={`${x + 9},${y} ${x - 6},${y - 6} ${x - 6},${y + 6}`} fill="#F76B15" />
        ))}
        <path d="M14 92 Q40 60 66 88 T118 80 T170 70 T206 76" fill="none" stroke="#5B8CFF" strokeWidth="2.5" />
      </svg>
    ),
  },
  {
    mode: 'selection',
    color: '#F5A524',
    subject: { ru: 'Биология', en: 'Biology' },
    title: { ru: 'Естественный отбор', en: 'Natural selection' },
    text: { ru: 'Березовая пяденица и заводская копоть: смена поколений, частоты аллелей и игра «ты — птица».', en: 'Peppered moths and factory soot: generations, allele frequencies and a “you are the bird” game.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <rect x="40" y="0" width="140" height="110" fill="#3A3633" />
        {[60, 85, 120, 150, 168].map((x, i) => <line key={i} x1={x} y1="0" x2={x + 4} y2="110" stroke="#1E1B19" strokeWidth="3" />)}
        {[[80, 35, '#2B2926'], [140, 70, '#2B2926'], [110, 52, '#E6E0CF'], [70, 85, '#2B2926']].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y})`} fill={c as string}>
            <path d="M0 0 Q-12 -8 -11 4 Q-5 6 0 3 Z" />
            <path d="M0 0 Q12 -8 11 4 Q5 6 0 3 Z" />
          </g>
        ))}
      </svg>
    ),
  },
  {
    mode: 'photosynthesis',
    color: '#F5A524',
    subject: { ru: 'Биология', en: 'Biology' },
    title: { ru: 'Фотосинтез', en: 'Photosynthesis' },
    text: { ru: 'Элодея под лампой: свет, CO₂, температура и светофильтры. Считай пузырьки кислорода и строй графики.', en: 'Pondweed under a lamp: light, CO₂, temperature and filters. Count oxygen bubbles and plot graphs.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <polygon points="62,45 130,20 130,100 62,65" fill="#FFF6D6" opacity="0.18" />
        <ellipse cx="60" cy="55" rx="4" ry="16" fill="#FFF6D6" />
        <rect x="120" y="15" width="60" height="90" rx="5" fill="#3E7BB6" fillOpacity="0.35" stroke="#9AA3B2" />
        <path d="M150 100 C148 85 152 75 150 60" stroke="#2E8B57" strokeWidth="3" fill="none" />
        {[95, 85, 75].map((y) => <ellipse key={y} cx="150" cy={y} rx="10" ry="3" fill="#3DAA6A" />)}
        {[50, 40, 28].map((y, i) => <circle key={y} cx={150 + i} cy={y} r={2.5 + i * 0.5} fill="#E6F4FF" />)}
      </svg>
    ),
  },
  {
    mode: 'projectile',
    color: '#E5484D',
    subject: { ru: 'Физика', en: 'Physics' },
    title: { ru: 'Бросок под углом', en: 'Projectile motion' },
    text: { ru: 'Скорость, угол и высота броска на Земле, Луне, Марсе и Юпитере. С воздухом и без — и игра «попади в цель».', en: 'Speed, angle and height on Earth, the Moon, Mars and Jupiter. With or without air, plus a hit-the-target game.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <line x1="10" y1="95" x2="210" y2="95" stroke="#7BBF6A" strokeWidth="3" />
        <path d="M 20 95 Q 80 -10 140 95" fill="none" stroke="#5B8CFF" strokeWidth="2.5" />
        <path d="M 20 95 Q 95 25 175 95" fill="none" stroke="#E5484D" strokeWidth="2.5" strokeDasharray="5 4" />
        <circle cx="80" cy="43" r="6" fill="#5B8CFF" />
        <rect x="168" y="90" width="18" height="6" fill="#E5484D" />
      </svg>
    ),
  },
  {
    mode: 'plotter',
    color: '#8E4EC6',
    subject: { ru: 'Математика', en: 'Maths' },
    title: { ru: 'Графопостроитель', en: 'Graph plotter' },
    text: { ru: 'Пиши любую формулу как в тетради: 2x², sin x, √x. Нули, экстремумы, пересечения и производная.', en: 'Type any formula as in a notebook: 2x², sin x, √x. Zeros, extrema, intersections and the derivative.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <line x1="10" y1="60" x2="210" y2="60" stroke="#3A3D45" />
        <line x1="110" y1="5" x2="110" y2="105" stroke="#3A3D45" />
        <path d="M 30 10 Q 110 160 190 10" fill="none" stroke="#A35BE0" strokeWidth="3" />
        <path d="M 10 60 C 40 20, 60 20, 85 60 S 135 100, 160 60 S 200 20, 210 40" fill="none" stroke="#5B8CFF" strokeWidth="2.5" />
        <circle cx="72" cy="60" r="4" fill="#fff" />
        <circle cx="148" cy="60" r="4" fill="#fff" />
        <circle cx="110" cy="85" r="4" fill="#F5A524" />
      </svg>
    ),
  },
  {
    mode: 'enzymes',
    color: '#F5A524',
    subject: { ru: 'Биология', en: 'Biology' },
    title: { ru: 'Ферменты', en: 'Enzymes' },
    text: { ru: 'Амилаза, пепсин, каталаза, липаза: найди оптимум температуры и pH. Перегреешь — фермент погибнет.', en: 'Amylase, pepsin, catalase, lipase: find the best temperature and pH. Overheat it and the enzyme dies.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <path d="M 20 95 C 60 95, 80 20, 110 20 S 150 90, 200 95" fill="none" stroke="#F5A524" strokeWidth="3" />
        <line x1="110" y1="12" x2="110" y2="100" stroke="#9AA0AA" strokeDasharray="4 4" />
        <path d="M 60 70 L 70 60 A 12 12 0 1 1 70 80 Z" fill="#A35BE0" />
        <rect x="140" y="55" width="10" height="10" fill="#F5A524" />
        <circle cx="170" cy="45" r="5" fill="#30A46C" />
        <circle cx="185" cy="62" r="5" fill="#30A46C" />
      </svg>
    ),
  },
  {
    mode: 'robotics',
    color: '#12A594',
    subject: { ru: 'Робототехника', en: 'Robotics' },
    title: { ru: 'Робот-конструктор', en: 'Robot lab' },
    text: { ru: 'Программируй робота блоками, учи его ездить по линии с П- и ПД-регулятором и выводи из лабиринта по дальномеру.', en: 'Program a robot with blocks, teach it to follow a line with P and PD control and lead it out of a maze by its rangefinder.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <path d="M 20 85 C 50 85, 60 30, 110 30 S 170 85, 200 85" fill="none" stroke="#EDEDED" strokeWidth="5" strokeLinecap="round" />
        <g transform="translate(110 30) rotate(8)">
          <rect x="-18" y="-21" width="14" height="6" rx="2" fill="#1B1E27" />
          <rect x="-18" y="15" width="14" height="6" rx="2" fill="#1B1E27" />
          <rect x="-20" y="-16" width="38" height="32" rx="7" fill="#12A594" />
          <rect x="-14" y="-8" width="14" height="16" rx="2" fill="rgba(8,14,24,0.5)" />
          <circle cx="20" cy="-5" r="3" fill="#FF4646" />
          <circle cx="20" cy="5" r="3" fill="#FFB4A8" />
        </g>
        <path d="M 150 22 L 205 8 L 205 36 Z" fill="rgba(91,140,255,0.25)" />
        <rect x="203" y="4" width="6" height="36" rx="2" fill="#C9A46A" />
      </svg>
    ),
  },
  {
    mode: 'electronics',
    color: '#12A594',
    subject: { ru: 'Робототехника', en: 'Robotics' },
    title: { ru: 'Детали робота', en: 'Robot parts' },
    text: { ru: '29 деталей в 3D по разделам, подробный гайд, верстак: собери схему и запрограммируй её на Python, и игра «Робо-мастерская» — собери устройство по заказу в бюджет.', en: '29 parts in 3D by section, a step-by-step guide, a workbench to wire circuits and program them in Python, and the Robot workshop game: build a device to order within budget.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <rect x="40" y="22" width="120" height="70" rx="6" fill="#00838F" />
        <rect x="70" y="58" width="60" height="14" rx="2" fill="#141518" />
        <rect x="28" y="34" width="22" height="18" rx="2" fill="#C9CED6" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <rect key={i} x={62 + i * 9} y="26" width="5" height="5" fill="#0A0B0D" />
        ))}
        <path d="M 120 28 C 120 0, 190 0, 190 40" fill="none" stroke="#3E7BFA" strokeWidth="3" />
        <path d="M 100 28 C 100 -4, 200 -4, 200 60" fill="none" stroke="#E5484D" strokeWidth="3" />
        <circle cx="190" cy="48" r="9" fill="#FF4646" />
        <circle cx="190" cy="48" r="16" fill="rgba(255,70,70,0.25)" />
        <circle cx="64" cy="31" r="7" fill="#12A594" />
        <text x="64" y="34.5" fontSize="9" textAnchor="middle" fill="#fff" fontWeight="700">1</text>
      </svg>
    ),
  },
  {
    mode: 'galvanic',
    color: '#30A46C',
    subject: { ru: 'Химия', en: 'Chemistry' },
    title: { ru: 'Гальванический элемент', en: 'Galvanic cell' },
    text: { ru: 'Собери батарейку из любых двух металлов: анод, катод, ЭДС по Нернсту и движение электронов.', en: 'Build a battery from any two metals: anode, cathode, Nernst voltage and moving electrons.' },
    art: (
      <svg viewBox="0 0 220 110" className="h-24" aria-hidden>
        <rect x="25" y="55" width="70" height="48" rx="6" fill="#1C2433" stroke="#3A3D45" />
        <rect x="125" y="55" width="70" height="48" rx="6" fill="#1B2E44" stroke="#3A3D45" />
        <rect x="52" y="30" width="14" height="60" fill="#A9B1BC" />
        <rect x="153" y="30" width="14" height="60" fill="#C26A3A" />
        <path d="M 59 30 L 59 12 L 160 12 L 160 30" fill="none" stroke="#EDEDED" strokeWidth="2" />
        <circle cx="110" cy="12" r="9" fill="#111214" stroke="#EDEDED" strokeWidth="1.5" />
        <text x="110" y="15" textAnchor="middle" fontSize="8" fill="#EDEDED">1,1</text>
        {[80, 132, 148].map((x) => <circle key={x} cx={x} cy={12} r="3" fill="#5B8CFF" />)}
        <path d="M 80 70 L 80 48 L 140 48 L 140 70" fill="none" stroke="#E9DFC6" strokeWidth="6" />
      </svg>
    ),
  },
];

export const LabsPage: React.FC<{ lang: Lang; onOpenTopic: (id: string) => void; onLaunchSimulation: (m: VisualMode) => void }> = ({ lang, onOpenTopic, onLaunchSimulation }) => {
  const items = useMemo(() => buildCatalog(), []);
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<LabItem | null>(null);
  const prog = useProgress();
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);

  const info = useMemo(() => new Map(items.map((it) => [it.key, goalInfo(it, prog)])), [items, prog]);
  const processGoals = [...info.values()].reduce((s, x) => ({ done: s.done + (x.total ? x.done : 0), total: s.total + x.total }), { done: 0, total: 0 });
  const allDone = Object.keys(prog.goals ?? {}).length;
  const unfinished = (it: LabItem) => {
    const x = info.get(it.key)!;
    return x.total > x.done;
  };
  const match = (it: LabItem, f: Filter) => (f === 'all' ? true : f === '3d' ? it.is3d : f === 'todo' ? unfinished(it) : it.subject === f);

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items
      .filter((it) => match(it, filter))
      .filter((it) => !query || it.title[lang].toLowerCase().includes(query) || it.formula?.toLowerCase().includes(query) || it.topics.some((t) => t.title[lang].toLowerCase().includes(query)))
      .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || b.topics.length - a.topics.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, filter, q, lang, info]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (open) progress.recordLab(open.key);
  }, [open]);

  if (open) {
    const s = SUBJECT[open.subject];
    return (
      <div className="flex flex-col gap-5">
        <Button variant="ghost" className="self-start text-sm" onPress={() => setOpen(null)}>
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
          {L('Все лаборатории', 'All labs')}
        </Button>
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.05em] text-ink-2">
            <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
            {s[lang]}
            {open.subtitle && <span className="normal-case tracking-normal text-ink-3">· {open.subtitle[lang]}</span>}
          </span>
          <h1 className="mt-1 font-serif text-[32px] leading-tight text-ink">{open.title[lang]}</h1>
        </div>
        <SimView sim={open.sim} lang={lang} title={open.title[lang]} onLaunchSimulation={onLaunchSimulation} />
        <section>
          <h2 className="text-xs font-medium uppercase tracking-[0.05em] text-ink-2">{L('Где это изучают', 'Where it’s taught')}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {open.topics.map((t) => (
              <Button variant="outline" size="sm" className="text-sm" key={t.id} onPress={() => onOpenTopic(t.id)}>
                {t.title[lang]} <span className="text-ink-3">· {t.grade} {L('кл.', 'gr.')}</span>
              </Button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const count = (f: Filter) => items.filter((it) => match(it, f)).length;
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[36px] leading-tight text-ink">{L('Лаборатории', 'Labs')}</h1>
          <p className="mt-1 text-[15px] text-ink-2">{L(`${items.length} симуляций и 3D-моделей. Наведи — оживёт, нажми — открой.`, `${items.length} simulations and 3D models. Hover to animate, click to open.`)}</p>
        </div>
        {allDone > 0 && (
          <p className="inline-flex items-center gap-1.5 text-sm text-ink-2 lg:ml-auto">
            <Target className="w-4 h-4 text-accent" strokeWidth={2} />
            {L('Заданий выполнено:', 'Goals reached:')} <b className="text-ink">{allDone}</b>
            {processGoals.done > 0 && <span className="text-ink-3">{L(`· в симуляциях ${processGoals.done} из ${processGoals.total}`, `· in simulations ${processGoals.done} of ${processGoals.total}`)}</span>}
          </p>
        )}
        <label className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3" strokeWidth={1.75} />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L('Найти: ДНК, линза, аммиак…', 'Find: DNA, lens, ammonia…')} className="w-full pl-9 pr-3 text-sm" />
        </label>
      </header>
      <section>
        <div className="flex items-end justify-between gap-3 mb-3">
          <div>
            <h2 className="font-serif text-[24px] leading-tight text-ink">{L('Конструкторы опытов', 'Experiment builders')}</h2>
            <p className="text-sm text-ink-2">{L('Собирай свои опыты: законы работают вместе, а приборы показывают настоящие значения.', 'Build your own experiments: the laws act together and the instruments show real values.')}</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BUILDERS.map((b) => (
            <button
              key={b.mode}
              onClick={() => onLaunchSimulation(b.mode)}
              className="group text-left rounded-xl overflow-hidden border border-[#1F2126] bg-[#111214] hover:-translate-y-0.5 hover:shadow-lg transition-all cursor-pointer"
            >
              <div className="relative h-28 flex items-center justify-center border-b border-[#1F2126]" style={{ background: 'radial-gradient(circle at 50% 120%, #1A1F33, #111214 70%)' }}>
                {b.art}
                {goalsDone(prog, builderKey(b.mode)) > 0 && (
                  <span className="absolute top-2 left-2 flex">
                    <Mark done={goalsDone(prog, builderKey(b.mode))} lang={lang} />
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.05em]" style={{ color: b.color }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: b.color }} />
                  {b.subject[lang]}
                </div>
                <h3 className="mt-1 text-[17px] font-medium" style={{ color: '#EDEDED' }}>
                  {b.title[lang]}
                </h3>
                <p className="mt-1 text-[13px] leading-snug" style={{ color: '#8C8F98' }}>
                  {b.text[lang]}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
      <div className="flex flex-wrap gap-2">
        {(['all', 'todo', '3d', 'physics', 'chemistry', 'biology', 'mathematics', 'astronomy', 'robotics'] as Filter[]).filter((f) => f === 'all' || count(f) > 0).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`h-9 px-3.5 rounded-full text-sm border transition-colors cursor-pointer ${filter === f ? 'bg-ink text-paper border-ink' : 'bg-surface border-line text-ink-2 hover:text-ink'}`}
            style={filter === f ? { color: '#fff', background: '#16171A' } : undefined}
          >
            {f === 'all' ? L('Все', 'All') : f === '3d' ? '3D' : f === 'todo' ? L('Есть задания', 'Goals to do') : SUBJECT[f][lang]} <span className="opacity-60 font-mono text-xs">{count(f)}</span>
          </button>
        ))}
      </div>
      <div key={filter} className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 anim-stagger">
        {shown.map((it) => (
          <Card key={it.key} item={it} lang={lang} seen={!!prog.labs[it.key]} goals={info.get(it.key)!} onOpen={() => setOpen(it)} />
        ))}
      </div>
      {shown.length === 0 && <p className="text-ink-2">{L('Ничего не нашлось.', 'Nothing found.')}</p>}
    </div>
  );
};

export default LabsPage;
