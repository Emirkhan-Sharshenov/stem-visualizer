import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import * as THREE from 'three';
import { Cpu, Pause, Play } from 'lucide-react';
import { Stage3D } from '../lab/Stage3D';
import type { PartInfo, ThreeStage } from '../../lib/three/ThreeStage';
import { RangeSlider } from '../ui/RangeSlider';
import { progress } from '../../lib/progress';
import { Assembly, buildPart, buildRobot, disposeObject, PartId, PARTS } from './robotParts';
import { PART_CODE } from './partsCode';

type Lang = 'ru' | 'en';

/** The robot in 3D: the assembled robot, taken apart with a slider, and each part on its own with its card */
export const Parts3D: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [view, setView] = useState<'robot' | PartId>('robot');
  const [apart, setApart] = useState(0);
  const [running, setRunning] = useState(true);
  const [selected, setSelected] = useState<PartInfo | null>(null);
  const [focus, setFocus] = useState<PartId>('arduino');
  const [code, setCode] = useState(false);
  const stageRef = useRef<ThreeStage | null>(null);
  const content = useRef<THREE.Object3D | null>(null);
  const robot = useRef<Assembly | null>(null);
  const live = useRef({ apart, running, view });
  live.current = { apart, running, view };
  const [ready, setReady] = useState(false);

  useEffect(() => progress.recordLab('robot-parts'), []);

  const onReady = (stage: ThreeStage) => {
    stageRef.current = stage;
    // a work table under the robot
    const grid = new THREE.GridHelper(80, 40, 0x2a3550, 0x1c2232);
    grid.position.y = -0.02;
    stage.scene.add(grid);
    setReady(true);
    return stage.onUpdate((dt) => {
      const v = live.current;
      if (v.view === 'robot') robot.current?.animate(dt, v.running && v.apart < 0.02);
      else if (content.current && v.running) content.current.rotation.y += dt * 0.35;
    });
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (content.current) {
      stage.scene.remove(content.current);
      disposeObject(content.current);
    }
    if (view === 'robot') {
      const a = buildRobot();
      a.explode(live.current.apart);
      robot.current = a;
      content.current = a.group;
      stage.scene.add(a.group);
      stage.setPickable(a.pickables);
      stage.flyTo([26, 20, 30], [0, 5, 0], 0.9);
    } else {
      robot.current = null;
      const { group, size } = buildPart(view);
      group.position.y = 4;
      content.current = group;
      stage.scene.add(group);
      stage.setPickable([group]);
      const d = Math.max(9, size * 1.5);
      stage.flyTo([d * 0.7, 4 + d * 0.45, d * 0.8], [0, 4, 0], 0.8);
      setFocus(view);
    }
  }, [view, ready]);

  useEffect(() => {
    robot.current?.explode(apart);
  }, [apart]);

  const pickInfo = (info: PartInfo | null) => {
    setSelected(info);
    if (!info) return;
    const id = robot.current?.infoOf(info) ?? PARTS.find((p) => p.title === info.title)?.id;
    if (id) setFocus(id);
  };

  const part = PARTS.find((p) => p.id === focus)!;
  const sketch = PART_CODE[focus];

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-5 items-start">
      <div className="flex flex-col gap-3 min-w-0">
        <Stage3D
          lang={lang}
          className="h-[400px] sm:h-[500px] rounded-xl"
          options={{ cameraPosition: [26, 20, 30], target: [0, 5, 0], minDistance: 6, maxDistance: 80 }}
          onReady={onReady}
          onReset={(s) => (view === 'robot' ? s.flyTo([26, 20, 30], [0, 5, 0]) : s.flyTo([10, 9, 12], [0, 4, 0]))}
          selected={selected}
          onSelect={pickInfo}
        >
          <span className="pointer-events-none absolute top-3 left-3 z-10 px-2 py-1 rounded-md bg-[#1A1C21]/90 border border-[#2c2f36] text-[12px] text-[#EDEDED]">
            {view === 'robot' ? L('Робот в сборе — нажми на деталь', 'The assembled robot: tap a part') : PARTS.find((p) => p.id === view)!.title[lang]}
          </span>
        </Stage3D>
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-3">
          {view === 'robot' && (
            <label className="flex-1 min-w-[200px] flex flex-col gap-1">
              <span className="flex justify-between text-xs text-ink-2">
                <span>{L('Разобрать', 'Take apart')}</span>
                <span className="font-mono text-ink">{Math.round(apart * 100)} %</span>
              </span>
              <RangeSlider value={apart} onChange={setApart} min={0} max={1} step={0.01} color="#12A594" />
            </label>
          )}
          <Button size="sm" variant="outline" className="text-xs" onPress={() => setRunning((r) => !r)}>
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />} {view === 'robot' ? (running ? L('Выключить моторы', 'Motors off') : L('Включить моторы', 'Motors on')) : running ? L('Остановить вращение', 'Stop turning') : L('Вращать', 'Turn')}
          </Button>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <h3 className="font-serif text-lg text-ink">{part.title[lang]}</h3>
          <p className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{part.role[lang]}</p>
          <div className="mt-3 grid sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-medium text-accent mb-1">{L('Характеристики', 'Specs')}</div>
              <ul className="flex flex-col gap-1 text-[13.5px] leading-snug text-ink">
                {part.specs.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#12A594] shrink-0" />
                    {s[lang]}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="text-xs font-medium text-accent mb-1">{L('Подключение', 'Wiring')}</div>
              <ul className="flex flex-col gap-1 text-[13.5px] leading-snug text-ink">
                {part.pins.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#F5A524] shrink-0" />
                    <span className="font-mono text-[12.5px]">{s[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {sketch && (
            <div className="mt-3">
              <Button size="sm" variant={code ? 'primary' : 'outline'} className="text-xs" onPress={() => setCode((c) => !c)}>
                <Cpu className="w-3.5 h-3.5" /> {code ? L('Скрыть код Arduino', 'Hide the Arduino code') : L('Код Arduino для этой детали', 'Arduino code for this part')}
              </Button>
              {code && (
                <pre translate="no" data-no-ky className="mt-2 max-h-[360px] overflow-auto rounded-lg border border-line bg-[#0E1016] p-3 font-mono text-[12.5px] leading-[19px] text-[#E6E9F2] whitespace-pre">
                  {sketch[lang]}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
      <aside className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
        <span className="text-xs font-medium text-ink-2">{L('Что смотреть', 'What to look at')}</span>
        <Button variant={view === 'robot' ? 'primary' : 'outline'} className="text-sm justify-start" onPress={() => (setView('robot'), setSelected(null))}>
          {L('Робот в сборе', 'The assembled robot')}
        </Button>
        <div className="text-xs font-medium text-ink-2 pt-1">{L('Детали по одной', 'Parts one by one')}</div>
        <div className="grid grid-cols-1 gap-1.5">
          {PARTS.map((p) => (
            <Button
              key={p.id}
              size="sm"
              variant={view === p.id ? 'primary' : focus === p.id && view === 'robot' ? 'secondary' : 'ghost'}
              className="text-sm justify-start text-left h-auto py-1.5 whitespace-normal"
              onPress={() => {
                setView(p.id);
                setSelected(null);
                setCode(false);
              }}
            >
              {p.title[lang]}
            </Button>
          ))}
        </div>
        <Button size="sm" variant="outline" className="text-xs" onPress={() => window.dispatchEvent(new CustomEvent('open-mode', { detail: 'electronics' }))}>
          {L('Справочник: 29 деталей в 3D →', 'Handbook: 29 parts in 3D →')}
        </Button>
        <p className="border-t border-line pt-3 text-xs text-ink-2 leading-relaxed">
          {L('Цепочка управления: датчики → Arduino → драйвер → моторы → колёса. Питание идёт от батареи через драйвер; у всех деталей общая «земля» (GND).', 'The control chain: sensors → Arduino → driver → motors → wheels. Power comes from the battery through the driver; every part shares one ground (GND).')}
        </p>
      </aside>
    </div>
  );
};

export default Parts3D;
