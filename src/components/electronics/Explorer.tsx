import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import { BookOpen, Cable, ChevronLeft, ChevronRight, Cpu, Gamepad2, Gauge, GraduationCap, Lightbulb, Radar, Table2, Zap } from 'lucide-react';
import { progress } from '../../lib/progress';
import { readLabIntent } from '../../lib/labTasks';
import { BoardViewer, ViewMode } from './BoardViewer';
import { Lesson } from './Lesson';
import { CATS, ITEMS, LEVELS, tx, unit } from './data';
import type { Cat, Item } from './types';

const Workbench = lazy(() => import('./Workbench'));
const Game = lazy(() => import('./Game'));
const Guide = lazy(() => import('./Guide'));

type Lang = 'ru' | 'en';
type Tab = 'guide' | 'lesson' | 'bench' | 'game' | 'compare';

const CAT_ICON: Record<Cat, React.ReactNode> = {
  boards: <Cpu className="w-4 h-4" />,
  sensors: <Radar className="w-4 h-4" />,
  motion: <Gauge className="w-4 h-4" />,
  power: <Zap className="w-4 h-4" />,
  output: <Lightbulb className="w-4 h-4" />,
};

/** numbered parts of an item, in the same order the 3D model numbers them */
function partList(item: Item, lang: Lang) {
  const named = [...item.model.parts.filter((p) => p.name), ...item.model.headers.filter((h) => h.name)];
  return named.map((p, i) => ({ n: i + 1, name: p.name![lang], note: (p.note ?? p.name!)[lang] }));
}

const readHash = () => {
  const h = window.location.hash.split('?')[1] ?? '';
  return new URLSearchParams(h).get('part');
};

/** The robot electronics handbook: every part in 3D with its lesson, a quiz, assembly, comparison and a wiring bench */
export const Explorer: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [id, setId] = useState(() => {
    const it = readLabIntent('electronics', false);
    if (it?.tab === 'lesson' && it.item && ITEMS.some((i) => i.id === it.item)) return it.item;
    const q = readHash();
    return ITEMS.some((i) => i.id === q) ? q! : 'uno';
  });
  const item = ITEMS.find((i) => i.id === id)!;
  const [cat, setCat] = useState<Cat>(item.cat);
  // a task from the teacher can open a tab (and a part) directly
  const [tab, setTab] = useState<Tab>(() => {
    const it = readLabIntent('electronics', false);
    if (it && (it.tab === 'lesson' || !it.item)) readLabIntent('electronics');
    return (it?.tab as Tab) ?? 'lesson';
  });
  const tabsRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<ViewMode>('view');
  const [part, setPart] = useState<number | null>(null);
  const inCat = useMemo(() => ITEMS.filter((i) => i.cat === cat), [cat]);
  const idx = inCat.findIndex((i) => i.id === id);
  const parts = useMemo(() => partList(item, lang), [item, lang]);
  const catInfo = CATS.find((c) => c.id === cat)!;

  useEffect(() => progress.recordLab('electronics'), []);
  useEffect(() => {
    setPart(null);
    setMode('view');
    progress.recordLab(`part-${id}`);
  }, [id]);

  const choose = (next: string) => {
    setId(next);
    const it = ITEMS.find((i) => i.id === next)!;
    setCat(it.cat);
  };
  const step = (d: number) => {
    if (idx < 0) return;
    choose(inCat[(idx + d + inCat.length) % inCat.length].id);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* the four ways in */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {(
          [
            ['guide', <GraduationCap key="i" className="w-5 h-5" />, L('Гайд', 'Guide'), L('10 глав: от тока до робота', '10 chapters: from current to a robot')],
            ['lesson', <Cpu key="i" className="w-5 h-5" />, L('Детали в 3D', 'Parts in 3D'), L('29 деталей, викторина и сборка', '29 parts, a quiz and assembly')],
            ['bench', <Cable key="i" className="w-5 h-5" />, L('Верстак', 'Workbench'), L('12 миссий и свободная сборка', '12 missions and free build')],
            ['game', <Gamepad2 key="i" className="w-5 h-5" />, L('Робо-мастерская', 'Robot workshop'), L('игра: заказы и бюджет', 'a game: orders and budgets')],
          ] as [Tab, React.ReactNode, string, string][]
        ).map(([k, icon, title, sub]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setTab(k);
              if (k !== 'lesson') window.setTimeout(() => tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
            }}
            className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${tab === k ? 'border-[#12A594] bg-[#12A594]/10' : 'border-line bg-surface hover:bg-muted'}`}
          >
            <span className="text-[#12A594] shrink-0">{icon}</span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium text-ink">{title}</span>
              <span className="block text-[11.5px] text-ink-3 truncate">{sub}</span>
            </span>
          </button>
        ))}
      </div>
      {/* categories */}
      <div className="flex flex-wrap gap-1.5">
        {CATS.map((c) => {
          const n = ITEMS.filter((i) => i.cat === c.id).length;
          return (
            <Button
              key={c.id}
              size="sm"
              variant={cat === c.id ? 'primary' : 'outline'}
              className="text-sm"
              onPress={() => {
                setCat(c.id);
                if (item.cat !== c.id) choose(ITEMS.find((i) => i.cat === c.id)!.id);
              }}
            >
              {CAT_ICON[c.id]} {c.name[lang]} <span className="opacity-60 font-mono text-xs">{n}</span>
            </Button>
          );
        })}
      </div>
      <p className="-mt-2 text-[13.5px] text-ink-2">{catInfo.hint[lang]}</p>

      {/* the items of this category */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {inCat.map((it, i) => (
          <button
            key={it.id}
            type="button"
            onClick={() => choose(it.id)}
            className={`shrink-0 text-left rounded-xl border px-3 py-2 min-w-[150px] transition-colors ${it.id === id ? 'border-[#12A594] bg-[#12A594]/10' : 'border-line bg-surface hover:bg-muted'}`}
          >
            <span className="block font-mono text-[11px] text-ink-3">{String(i + 1).padStart(2, '0')}</span>
            <span className="block text-[14px] font-medium text-ink leading-snug">{tx(it.title, lang)}</span>
            <span className="block text-[11.5px] text-ink-3 truncate max-w-[180px]">{it.brand}</span>
          </button>
        ))}
      </div>

      {/* the hero: card and 3D model */}
      <div className="grid lg:grid-cols-[300px_1fr] gap-4 items-start">
        <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between font-mono text-[11.5px] uppercase tracking-wide text-ink-3">
            <span className="truncate">
              {item.brand} · {item.year}
            </span>
            <span>
              {String(idx + 1).padStart(2, '0')} / {String(inCat.length).padStart(2, '0')}
            </span>
          </div>
          <h2 className="font-serif text-[28px] leading-tight text-ink">{tx(item.title, lang)}</h2>
          <p className="text-[14.5px] text-ink-2 -mt-1">{item.tagline[lang]}</p>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((k) => (
              <span key={k} className={`h-1.5 w-6 rounded-full ${k <= item.level ? 'bg-[#12A594]' : 'bg-line'}`} />
            ))}
            <span className="ml-1 text-xs text-ink-2">{LEVELS[item.level][lang]}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {item.stats.slice(0, 4).map(([k, v], i) => (
              <div key={i} className="rounded-lg bg-muted px-2.5 py-1.5 min-w-0">
                <div className="text-[10.5px] uppercase tracking-wide text-ink-3 truncate">{k[lang]}</div>
                <div className="font-mono text-[13.5px] text-ink truncate">{unit(v, lang)}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" isIconOnly aria-label={L('Предыдущая', 'Previous')} onPress={() => step(-1)}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="outline" isIconOnly aria-label={L('Следующая', 'Next')} onPress={() => step(1)}>
              <ChevronRight className="w-4 h-4" />
            </Button>
            {item.cat === 'boards' && (
              <Button size="sm" className="flex-1 text-xs" onPress={() => setTab('bench')}>
                <Cable className="w-3.5 h-3.5" /> {L('На верстак', 'To the bench')}
              </Button>
            )}
          </div>
        </div>
        <BoardViewer item={item} lang={lang} mode={mode} setMode={setMode} part={part} setPart={setPart} />
      </div>

      {/* lesson, bench, comparison */}
      <div ref={tabsRef} className="flex p-1 rounded-lg bg-muted border border-line self-start flex-wrap scroll-mt-20">
        {(
          [
            ['guide', <GraduationCap key="i" className="w-4 h-4" />, L('Гайд', 'Guide')],
            ['lesson', <BookOpen key="i" className="w-4 h-4" />, L('Урок', 'Lesson')],
            ['bench', <Cable key="i" className="w-4 h-4" />, L('Верстак', 'Workbench')],
            ['game', <Gamepad2 key="i" className="w-4 h-4" />, L('Игра', 'Game')],
            ['compare', <Table2 key="i" className="w-4 h-4" />, L('Сравнение', 'Compare')],
          ] as [Tab, React.ReactNode, string][]
        ).map(([k, icon, label]) => (
          <Button key={k} variant={tab === k ? 'outline' : 'ghost'} className={`text-sm ${tab === k ? 'font-medium' : ''}`} onPress={() => setTab(k)}>
            {icon} {label}
          </Button>
        ))}
      </div>

      {tab === 'lesson' && <Lesson item={item} lang={lang} parts={parts} part={part} setPart={(n) => (setMode('view'), setPart(n))} />}
      {(tab === 'bench' || tab === 'game' || tab === 'guide') && (
        <Suspense fallback={<div className="h-[500px] rounded-xl border border-line bg-surface animate-pulse" />}>
          {tab === 'bench' && <Workbench lang={lang} />}
          {tab === 'game' && <Game lang={lang} />}
          {tab === 'guide' && (
            <Guide
              lang={lang}
              go={(k) => {
                setTab(k);
                window.setTimeout(() => tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
              }}
            />
          )}
        </Suspense>
      )}
      {tab === 'compare' && (
        <div className="flex flex-col gap-2">
          <p className="text-[13.5px] text-ink-2">{L(`${catInfo.name.ru}: числа, по которым выбирают деталь. Нажми на строку — деталь откроется на модели и в уроке.`, `${catInfo.name.en}: the numbers you choose a part by. Tap a row to open it on the model and in the lesson.`)}</p>
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full text-[13.5px] border-collapse">
              <thead>
                <tr className="bg-muted text-left">
                  <th className="px-3 py-2 font-medium text-ink-2 whitespace-nowrap">{L('Деталь', 'Part')}</th>
                  {catInfo.cols.map((c, i) => (
                    <th key={i} className="px-3 py-2 font-medium text-ink-2 whitespace-nowrap">
                      {c[lang]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {inCat.map((it) => (
                  <tr key={it.id} onClick={() => (choose(it.id), setTab('lesson'), window.scrollTo({ top: 0, behavior: 'smooth' }))} className={`cursor-pointer border-t border-line ${it.id === id ? 'bg-[#12A594]/10' : 'hover:bg-muted'}`}>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span className="block font-medium text-ink">{tx(it.title, lang)}</span>
                      <span className="block text-[11.5px] text-ink-3">{it.brand}</span>
                    </td>
                    {it.row.map((v, i) => (
                      <td key={i} className="px-3 py-2 font-mono text-[12.5px] text-ink whitespace-nowrap">
                        {unit(tx(v, lang), lang)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {cat === 'boards' && <p className="text-xs text-ink-3">{L('Цены — типичные, у продавцов они разные. «Логика» — напряжение сигналов: 5 В на вход платы с логикой 3,3 В подавать нельзя.', 'Prices are typical and vary by seller. “Logic” is the signal voltage: never feed 5 V into a 3.3 V board.')}</p>}
        </div>
      )}
    </div>
  );
};

export default Explorer;
