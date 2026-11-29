import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import * as THREE from 'three';
import { Check, Crosshair, Eye, Hash, Lightbulb, Puzzle, RotateCw, SkipForward, X } from 'lucide-react';
import { ThreeStage } from '../../lib/three/ThreeStage';
import { progress } from '../../lib/progress';
import { Built, buildModel, disposeTree, PIN_COLORS, PIN_KIND_NAMES } from './build';
import { tx } from './data';
import type { Item, PinKind } from './types';

type Lang = 'ru' | 'en';
export type ViewMode = 'view' | 'quiz' | 'assemble';
type View = 'iso' | 'top' | 'bottom' | 'front';

interface Quiz {
  order: number[];
  i: number;
  score: number;
  tries: number;
  hinted: boolean;
  feedback: 'right' | 'wrong' | 'skip' | null;
  done: boolean;
}
interface Assembly {
  placed: Set<number>;
  picked: number | null;
  mistakes: number;
  started: number;
  done: number | null;
}

const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** The 3D stage of one component: views, numbers, pin colours, the find-the-part quiz and the assembly game */
export const BoardViewer: React.FC<{ item: Item; lang: Lang; mode: ViewMode; setMode: (m: ViewMode) => void; part: number | null; setPart: (n: number | null) => void }> = ({ item, lang, mode, setMode, part, setPart }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const mount = useRef<HTMLDivElement>(null);
  const stage = useRef<ThreeStage | null>(null);
  const model = useRef<Built | null>(null);
  const grid = useRef<THREE.Object3D | null>(null);
  const prints = useRef<THREE.Mesh[]>([]);
  const targets = useRef(new Map<THREE.Object3D, THREE.Vector3>());
  const [rotate, setRotate] = useState(true);
  const [labels, setLabels] = useState(true);
  const [pins, setPins] = useState(false);
  const [view, setView] = useState<View>('iso');
  const [hover, setHover] = useState<{ text: string; x: number; y: number } | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [asm, setAsm] = useState<Assembly | null>(null);
  const live = useRef({ rotate, mode, quiz, asm });
  live.current = { rotate, mode, quiz, asm };
  const setPartRef = useRef(setPart);
  setPartRef.current = setPart;

  /* ---------- the stage, once ---------- */
  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const s = new ThreeStage(el, { cameraPosition: [10, 8, 11], minDistance: 2, maxDistance: 60, fov: 38 });
    stage.current = s;
    const g = new THREE.GridHelper(60, 60, 0x2a3550, 0x1a2030);
    g.position.y = -1.2;
    s.scene.add(g);
    grid.current = g;
    const off = s.onUpdate((dt) => {
      const m = model.current;
      if (!m) return;
      if (live.current.rotate && live.current.mode === 'view') m.root.rotation.y += dt * 0.25;
      // parts gliding to where they should be
      targets.current.forEach((to, obj) => {
        obj.position.lerp(to, 1 - Math.exp(-dt * 9));
        if (obj.position.distanceTo(to) < 0.002) {
          obj.position.copy(to);
          targets.current.delete(obj);
        }
      });
    });
    return () => {
      off();
      s.dispose();
      stage.current = null;
    };
  }, []);

  /* ---------- the model of the current item ---------- */
  const fly = (v: View, dur = 0.9) => {
    const s = stage.current;
    const m = model.current;
    if (!s || !m) return;
    const b = m.box;
    const c = b.getCenter(new THREE.Vector3());
    const d = Math.max(3, m.size * 0.62);
    const pos: Record<View, [number, number, number]> = {
      iso: [c.x + d * 0.62, c.y + d * 0.62, c.z + d * 0.78],
      top: [c.x, c.y + d * 1.25, c.z + 0.01],
      bottom: [c.x, c.y - d * 1.2, c.z + 0.01],
      front: [c.x, c.y + d * 0.25, c.z + d * 1.25],
    };
    s.flyTo(pos[v], [c.x, c.y, c.z], dur);
    if (grid.current) grid.current.visible = v !== 'bottom';
  };

  useEffect(() => {
    const s = stage.current;
    if (!s) return;
    if (model.current) {
      s.scene.remove(model.current.root);
      disposeTree(model.current.root);
    }
    prints.current = [];
    targets.current.clear();
    const m = buildModel(item, lang);
    model.current = m;
    s.scene.add(m.root);
    if (grid.current) grid.current.position.y = m.box.min.y - 0.05;
    m.labels.forEach((l) => (l.visible = labels));
    m.setPinColors(pins);
    s.setPickable([...m.parts.map((p) => p.obj), ...m.pins]);
    s.setHandlers(onPick, onHover);
    setQuiz(null);
    setAsm(null);
    setView('iso');
    fly('iso', 0.7);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id, lang]);

  useEffect(() => model.current?.labels.forEach((l) => (l.visible = labels && mode === 'view')), [labels, mode]);
  useEffect(() => model.current?.setPinColors(pins), [pins]);

  /* ---------- picking ---------- */
  const partOf = (o: THREE.Object3D | null): number | null => {
    let v = o;
    while (v) {
      if (typeof v.userData.n === 'number') return v.userData.n;
      if (v.userData.print) return null;
      v = v.parent;
    }
    return null;
  };

  function onHover(info: { title: { ru: string; en: string } } | null, at: { x: number; y: number } | null) {
    // in the quiz the names would give the answer away
    if (!info || !at || live.current.mode !== 'view') return setHover(null);
    setHover({ text: info.title[lang], x: at.x, y: at.y });
  }

  function onPick(_: unknown, obj: THREE.Object3D | null) {
    const lv = live.current;
    if (lv.mode === 'view') {
      const n = partOf(obj);
      setPartRef.current(n);
      return;
    }
    if (lv.mode === 'quiz' && lv.quiz && !lv.quiz.done) {
      const q = lv.quiz;
      const n = partOf(obj);
      if (n === null) return;
      const want = q.order[q.i];
      if (n === want) {
        const nq = { ...q, score: q.score + (q.tries === 0 && !q.hinted ? 1 : 0), feedback: 'right' as const };
        setQuiz(nq);
        flash(n, 0x30a46c);
        window.setTimeout(() => nextQuestion(), 900);
      } else {
        setQuiz({ ...q, tries: q.tries + 1, feedback: 'wrong' });
        flash(n, 0xe5484d);
      }
      return;
    }
    if (lv.mode === 'assemble' && lv.asm && !lv.asm.done) {
      const a = lv.asm;
      if (obj?.userData.print !== undefined) {
        const n = obj.userData.print as number;
        if (a.picked === null) return;
        if (a.picked === n) place(n);
        else {
          setAsm({ ...a, mistakes: a.mistakes + 1 });
          flash(a.picked, 0xe5484d);
        }
        return;
      }
      const n = partOf(obj);
      if (n !== null && !a.placed.has(n)) {
        // lift the chosen part a little
        const m = model.current!;
        m.parts.forEach((p) => {
          if (a.placed.has(p.n)) return;
          const base = trayPos(p.n);
          targets.current.set(p.obj, base.clone().setY(base.y + (p.n === n ? 0.6 : 0)));
        });
        setAsm({ ...a, picked: n });
      }
    }
  }

  const flash = (n: number, color: number) => {
    const p = model.current?.parts.find((x) => x.n === n);
    if (!p) return;
    const saved: [THREE.MeshStandardMaterial, THREE.Color][] = [];
    p.obj.traverse((o) => {
      const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (mat && 'emissive' in mat) {
        saved.push([mat, mat.emissive.clone()]);
        mat.emissive.setHex(color);
      }
    });
    window.setTimeout(() => saved.forEach(([m, c]) => m.emissive.copy(c)), 450);
  };

  /* ---------- the quiz ---------- */
  const startQuiz = () => {
    const m = model.current;
    if (!m) return;
    const order = shuffle(m.parts.map((p) => p.n)).slice(0, Math.min(6, m.parts.length));
    setPart(null);
    setMode('quiz');
    setQuiz({ order, i: 0, score: 0, tries: 0, hinted: false, feedback: null, done: false });
    setRotate(false);
  };
  const nextQuestion = () =>
    setQuiz((q) => {
      if (!q) return q;
      if (q.i + 1 >= q.order.length) {
        progress.recordLab(`parts-quiz-${item.id}`);
        return { ...q, done: true, feedback: null };
      }
      return { ...q, i: q.i + 1, tries: 0, hinted: false, feedback: null };
    });
  const hint = () => {
    if (!quiz) return;
    const n = quiz.order[quiz.i];
    setQuiz({ ...quiz, hinted: true });
    flyToPart(n);
    flash(n, 0xf5a524);
  };

  /* ---------- the assembly ---------- */
  const movable = () => (model.current?.parts ?? []).filter((p) => p.obj.position.y > -0.01 && !(p.obj.rotation.x > 1));
  const trayPos = (n: number) => {
    const m = model.current!;
    const list = movable();
    const k = list.findIndex((p) => p.n === n);
    const cols = Math.min(6, list.length);
    const b = m.box;
    const w = b.max.x - b.min.x;
    const col = k % cols;
    const row = Math.floor(k / cols);
    return new THREE.Vector3(b.min.x + (w * (col + 0.5)) / cols, 0, b.max.z + 1.6 + row * 1.8);
  };
  const startAssembly = () => {
    const m = model.current;
    const s = stage.current;
    if (!m || !s) return;
    setPart(null);
    setMode('assemble');
    setRotate(false);
    m.root.rotation.y = 0;
    m.root.updateMatrixWorld(true);
    const list = movable();
    // footprints where each part belongs
    prints.current.forEach((p) => p.removeFromParent());
    prints.current = list.map((p) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.25, p.size.x), 0.03, Math.max(0.25, p.size.z)), new THREE.MeshBasicMaterial({ color: 0xf5a524, transparent: true, opacity: 0.45, depthWrite: false }));
      const bb = new THREE.Box3().setFromObject(p.obj);
      f.position.set((bb.min.x + bb.max.x) / 2, 0.02, (bb.min.z + bb.max.z) / 2);
      f.userData.print = p.n;
      f.userData.info = { title: { ru: '?', en: '?' }, text: { ru: '', en: '' } };
      m.root.add(f);
      return f;
    });
    list.forEach((p) => targets.current.set(p.obj, trayPos(p.n)));
    s.setPickable([...list.map((p) => p.obj), ...prints.current]);
    setAsm({ placed: new Set(), picked: null, mistakes: 0, started: performance.now(), done: null });
    // look down on the board and the tray in front of it
    const b = m.box;
    const rows = Math.ceil(list.length / Math.min(6, Math.max(1, list.length)));
    const far = b.max.z + 1.6 + (rows - 1) * 1.8;
    const cz = (b.min.z + far) / 2;
    const span = Math.max(b.max.x - b.min.x, far - b.min.z, 4);
    s.flyTo([(b.min.x + b.max.x) / 2, span * 1.15, cz + span * 0.55], [(b.min.x + b.max.x) / 2, 0, cz], 0.9);
  };
  const place = (n: number) => {
    const m = model.current!;
    const a = live.current.asm!;
    const p = m.parts.find((x) => x.n === n)!;
    targets.current.set(p.obj, p.home.clone());
    const f = prints.current.find((x) => x.userData.print === n);
    if (f) f.visible = false;
    flash(n, 0x30a46c);
    const placed = new Set(a.placed).add(n);
    const all = movable().length;
    const done = placed.size >= all ? performance.now() : null;
    if (done) progress.recordLab(`parts-assembly-${item.id}`);
    setAsm({ ...a, placed, picked: null, done });
  };
  const endMode = () => {
    const m = model.current;
    const s = stage.current;
    if (m && s) {
      m.parts.forEach((p) => targets.current.set(p.obj, p.home.clone()));
      prints.current.forEach((p) => p.removeFromParent());
      prints.current = [];
      s.setPickable([...m.parts.map((p) => p.obj), ...m.pins]);
    }
    setQuiz(null);
    setAsm(null);
    setMode('view');
    fly('iso');
  };

  /* ---------- flying to a part picked from the list ---------- */
  const flyToPart = (n: number) => {
    const m = model.current;
    const s = stage.current;
    if (!m || !s) return;
    const p = m.parts.find((x) => x.n === n);
    if (!p) return;
    m.root.rotation.y = 0;
    setRotate(false);
    const bb = new THREE.Box3().setFromObject(p.obj);
    const c = bb.getCenter(new THREE.Vector3());
    const d = Math.max(2.2, bb.getSize(new THREE.Vector3()).length() * 2.2, m.size * 0.35);
    const under = c.y < -0.1;
    s.flyTo([c.x + d * 0.45, c.y + (under ? -d : d) * 0.75, c.z + d * 0.75], [c.x, c.y, c.z], 0.8);
    if (grid.current) grid.current.visible = !under;
  };
  useEffect(() => {
    if (part !== null && mode === 'view') {
      flyToPart(part);
      flash(part, 0x12a594);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part]);

  const asking = quiz && !quiz.done ? model.current?.parts.find((p) => p.n === quiz.order[quiz.i]) : null;
  const askName = asking ? asking.info.title[lang].replace(/^\d+\.\s*/, '') : '';
  const total = model.current ? movable().length : 0;
  const pinKinds = Array.from(new Set(item.model.headers.flatMap((h) => [...h.pins, ...(h.row2 ?? [])].map((p) => p[1])))) as PinKind[];

  return (
    <div className="flex flex-col gap-2">
      <div className="lab-stage relative overflow-hidden rounded-xl h-[380px] sm:h-[520px] select-none">
        <div ref={mount} className="absolute inset-0" />
        {hover && (
          <div className="pointer-events-none absolute z-10 px-2 py-1 rounded-md bg-[#1A1C21] border border-[#2c2f36] text-[12px] text-[#EDEDED] whitespace-nowrap" style={{ left: Math.min(hover.x + 14, 9999), top: hover.y + 14 }}>
            {hover.text}
          </div>
        )}
        {mode === 'view' && pins && pinKinds.length > 0 && (
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 rounded-lg bg-[#1A1C21]/90 border border-[#2c2f36] px-2.5 py-2">
            {pinKinds.map((k) => (
              <span key={k} className="flex items-center gap-2 text-[11.5px] text-[#D5D7DD]">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: `#${PIN_COLORS[k].toString(16).padStart(6, '0')}` }} />
                {PIN_KIND_NAMES[k][lang]}
              </span>
            ))}
          </div>
        )}
        {/* the quiz card */}
        {mode === 'quiz' && quiz && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 w-[min(92%,440px)] rounded-xl bg-[#17181B]/95 border border-[#2c2f36] p-3 text-[#EDEDED]">
            {quiz.done ? (
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="text-sm text-[#A0A3AB]">{L('Результат', 'Result')}</div>
                <div className="font-serif text-2xl">
                  {quiz.score} / {quiz.order.length}
                </div>
                <div className="text-xs text-[#A0A3AB]">{L('Засчитываются ответы с первой попытки без подсказки', 'Only first-try answers without a hint count')}</div>
                <div className="flex gap-2">
                  <Button size="sm" onPress={startQuiz}>
                    {L('Ещё раз', 'Again')}
                  </Button>
                  <Button size="sm" variant="outline" onPress={endMode}>
                    {L('Готово', 'Done')}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-[#A0A3AB]">
                  <span>
                    {L('Вопрос', 'Question')} {quiz.i + 1} / {quiz.order.length}
                  </span>
                  <span>
                    {L('Очки', 'Score')}: {quiz.score}
                  </span>
                </div>
                <div className="mt-1 text-[15px] leading-snug">
                  {L('Найди на модели: ', 'Find on the model: ')}
                  <b className="text-[#5EEAD4]">{askName}</b>
                </div>
                {quiz.feedback && (
                  <div className={`mt-1 text-xs ${quiz.feedback === 'right' ? 'text-[#4ADE80]' : 'text-[#FF8F93]'}`}>
                    {quiz.feedback === 'right' ? L('Верно!', 'Right!') : L('Не то. Покрути модель и попробуй ещё', 'Not that one. Turn the model and try again')}
                  </div>
                )}
                <div className="mt-2 flex gap-1.5">
                  <Button size="sm" variant="outline" className="text-xs" onPress={hint}>
                    <Lightbulb className="w-3.5 h-3.5" /> {L('Подсказка', 'Hint')}
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs" onPress={() => (asking && flyToPart(asking.n), nextQuestion())}>
                    <SkipForward className="w-3.5 h-3.5" /> {L('Пропустить', 'Skip')}
                  </Button>
                  <Button size="sm" variant="ghost" className="text-xs ml-auto" onPress={endMode}>
                    <X className="w-3.5 h-3.5" /> {L('Выйти', 'Quit')}
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
        {/* the assembly card */}
        {mode === 'assemble' && asm && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 w-[min(92%,440px)] rounded-xl bg-[#17181B]/95 border border-[#2c2f36] p-3 text-[#EDEDED]">
            {asm.done ? (
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="font-serif text-xl">{L('Плата собрана!', 'The board is whole again!')}</div>
                <div className="text-sm text-[#A0A3AB]">
                  {L('Время', 'Time')}: {Math.round((asm.done - asm.started) / 1000)} {L('с', 's')} · {L('ошибок', 'mistakes')}: {asm.mistakes}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onPress={startAssembly}>
                    {L('Ещё раз', 'Again')}
                  </Button>
                  <Button size="sm" variant="outline" onPress={endMode}>
                    {L('Готово', 'Done')}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-[#A0A3AB]">
                  <span>
                    {L('На месте', 'Placed')}: {asm.placed.size} / {total}
                  </span>
                  <span>
                    {L('Ошибок', 'Mistakes')}: {asm.mistakes}
                  </span>
                </div>
                <div className="mt-1 text-[14px] leading-snug">
                  {asm.picked === null ? (
                    L('Возьми деталь с подноса — нажми на неё.', 'Take a part from the tray: tap it.')
                  ) : (
                    <>
                      {L('Теперь нажми на её место на плате: ', 'Now tap its place on the board: ')}
                      <b className="text-[#5EEAD4]">{model.current?.parts.find((p) => p.n === asm.picked)?.info.title[lang].replace(/^\d+\.\s*/, '')}</b>
                    </>
                  )}
                </div>
                <div className="mt-2 flex">
                  <Button size="sm" variant="ghost" className="text-xs ml-auto" onPress={endMode}>
                    <X className="w-3.5 h-3.5" /> {L('Выйти', 'Quit')}
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
      {/* the toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-surface p-1.5">
        {(
          [
            ['iso', '3/4'],
            ['top', L('Сверху', 'Top')],
            ['bottom', L('Снизу', 'Bottom')],
            ['front', L('Спереди', 'Front')],
          ] as [View, string][]
        ).map(([v, label]) => (
          <Button
            key={v}
            size="sm"
            variant={view === v ? 'secondary' : 'ghost'}
            className="text-xs"
            isDisabled={mode === 'assemble'}
            onPress={() => {
              setView(v);
              setRotate(false);
              if (model.current) model.current.root.rotation.y = 0;
              fly(v);
            }}
          >
            {label}
          </Button>
        ))}
        <span className="w-px h-5 bg-line mx-0.5" />
        <Button size="sm" variant={rotate ? 'secondary' : 'ghost'} className="text-xs" isDisabled={mode !== 'view'} onPress={() => setRotate((r) => !r)}>
          <RotateCw className="w-3.5 h-3.5" /> {L('Вращать', 'Rotate')}
        </Button>
        <Button size="sm" variant={labels ? 'secondary' : 'ghost'} className="text-xs" isDisabled={mode !== 'view'} onPress={() => setLabels((l) => !l)}>
          <Hash className="w-3.5 h-3.5" /> {L('Номера', 'Numbers')}
        </Button>
        <Button size="sm" variant={pins ? 'secondary' : 'ghost'} className="text-xs" isDisabled={mode !== 'view' || pinKinds.length === 0} onPress={() => setPins((p) => !p)}>
          <Eye className="w-3.5 h-3.5" /> {L('Выводы', 'Pins')}
        </Button>
        <span className="flex-1" />
        <Button size="sm" variant={mode === 'quiz' ? 'primary' : 'outline'} className="text-xs" onPress={() => (mode === 'quiz' ? endMode() : (endMode(), startQuiz()))}>
          <Crosshair className="w-3.5 h-3.5" /> {L('Найди деталь', 'Find the part')}
        </Button>
        <Button size="sm" variant={mode === 'assemble' ? 'primary' : 'outline'} className="text-xs" onPress={() => (mode === 'assemble' ? endMode() : (endMode(), startAssembly()))}>
          {mode === 'assemble' ? <Check className="w-3.5 h-3.5" /> : <Puzzle className="w-3.5 h-3.5" />} {L('Собери', 'Assemble')}
        </Button>
      </div>
      <span className="sr-only">{tx(item.title, lang)}</span>
    </div>
  );
};
