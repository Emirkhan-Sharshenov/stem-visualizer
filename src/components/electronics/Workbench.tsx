import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import { CircleCheck, CircleX, Code2, Hand, Share2, Usb, Maximize2, Minimize2, Play, Plus, RotateCcw, Square, Star, Trash2, Wand2 } from 'lucide-react';
import { progress } from '../../lib/progress';
import { readLabIntent } from '../../lib/labTasks';
import { askMentor, explainError } from '../../lib/codeHelp';
import { BuyList, rowsFromBench } from './BuyList';
import { DebugBar } from '../robotics/DebugBar';
import { measure, Multimeter } from './Multimeter';
import { BB, BB_H, BB_HOLES, BB_W, bbHole, bbNet } from './breadboard';
import { deleteSaved, listSaved, loadSaved, Project, readShared, saveProject, shareLink, takeSharedFromSession } from './projects';

const RealBoardPanel = lazy(() => import('./RealBoardPanel'));
import { analyse, API, autoProgram, BD, BENCH, BENCH_BOARDS, BenchBoardId, benchTitle, BoardSim, BOARD_PINS, BW, BX, BY, Comp, COMP, CompType, Inputs, pinNum, PWM, setBenchBoard, Wire } from './bench';
import type { T2 } from './types';

type Lang = 'ru' | 'en';
const t = (ru: string, en: string): T2 => ({ ru, en });

/* ---------- missions ---------- */

type Watch = { toggles: number; last: number; pressedLit: boolean; pwmSeen: Set<number>; servoSeen: Set<number>; beepNear: boolean; lampDark: boolean; alarm: boolean; lcdTemp: boolean; motorSpun: boolean; neoHeads: Set<number>; levels: Set<number>; stepDirs: Set<number> };
const freshWatch = (): Watch => ({ toggles: 0, last: -1, pressedLit: false, pwmSeen: new Set(), servoSeen: new Set(), beepNear: false, lampDark: false, alarm: false, lcdTemp: false, motorSpun: false, neoHeads: new Set(), levels: new Set(), stepDirs: new Set() });

interface Mission {
  id: string;
  name: T2;
  goal: T2;
  /** what to learn here, in a few sentences */
  idea: T2;
  steps: T2[];
  parts: CompType[];
  /** the wiring of the reference solution: part index → its pin → the board pin */
  solution: Record<string, string>[];
  done?: (w: Watch) => boolean;
}

const MISSIONS: Mission[] = [
  {
    id: 'blink',
    name: t('1. Мигалка', '1. Blink'),
    goal: t('Подключи светодиод к выводу D13 и заставь его мигать.', 'Wire an LED to pin D13 and make it blink.'),
    idea: t('Цифровой вывод бывает в двух состояниях: HIGH (5 В) и LOW (0 В). Ток идёт от вывода через светодиод и резистор в GND — цепь должна быть замкнута.', 'A digital pin has two states: HIGH (5 V) and LOW (0 V). Current flows from the pin through the LED and resistor to GND: the circuit must be closed.'),
    steps: [t('Нажми на «+» светодиода, затем на гнездо D13 на верхнем краю платы — появится провод.', 'Tap the LED’s “+”, then the D13 socket on the top edge of the board: a wire appears.'), t('Нажми на «−» светодиода, затем на любое гнездо GND.', 'Tap the LED’s “−”, then any GND socket.'), t('В справа «Проверка» обе строки станут зелёными. Нажми «Запустить».', 'Both lines in the Check panel turn green. Press Run.'), t('Попробуй в коде поменять delay — мигание станет быстрее или медленнее.', 'Try changing the delay in the code: the blinking speeds up or slows down.')],
    parts: ['led'],
    solution: [{ a: 'D13', k: 'GND' }],
    done: (w) => w.toggles >= 3,
  },
  {
    id: 'button',
    name: t('2. Кнопка', '2. Button'),
    goal: t('Светодиод горит, пока нажата кнопка.', 'The LED is on while the button is held.'),
    idea: t('Вход читает напряжение. Кнопка между выводом и GND при нажатии даёт 0. Пока она отпущена, внутренний подтягивающий резистор (INPUT_PULLUP) держит на входе 1 — иначе вход «висит» и читает шум.', 'An input reads a voltage. A button between the pin and GND gives 0 when pressed. While released, the internal pull-up (INPUT_PULLUP) holds the input at 1; otherwise it floats and reads noise.'),
    steps: [t('Кнопка: вывод 1 → D2, вывод 2 → GND.', 'Button: leg 1 → D2, leg 2 → GND.'), t('Светодиод: «+» → D7, «−» → GND.', 'LED: “+” → D7, “−” → GND.'), t('Запусти и нажимай кнопку прямо на верстаке (мышью или пальцем).', 'Run it and press the button right on the bench (with the mouse or a finger).')],
    parts: ['button', 'led'],
    solution: [{ '1': 'D2', '2': 'GND' }, { a: 'D7', k: 'GND' }],
    done: (w) => w.pressedLit,
  },
  {
    id: 'dimmer',
    name: t('3. Диммер', '3. Dimmer'),
    goal: t('Ручка потенциометра плавно меняет яркость.', 'The potentiometer knob dims the LED smoothly.'),
    idea: t('Аналоговый вход превращает 0–5 В в число 0–1023. ШИМ быстро включает и выключает вывод: чем больше доля «включено», тем ярче светодиод. 1023 / 4 ≈ 255 — так ручка становится яркостью.', 'An analog input turns 0–5 V into 0–1023. PWM switches a pin on and off quickly: the bigger the on-share, the brighter the LED. 1023 / 4 ≈ 255 turns the knob into a brightness.'),
    steps: [t('Потенциометр: 5V → 5V, GND → GND, OUT → A0.', 'Potentiometer: 5V → 5V, GND → GND, OUT → A0.'), t('Светодиод — обязательно на вывод с ~ (например D9), «−» → GND.', 'The LED must go on a pin with ~ (say D9), “−” → GND.'), t('Запусти и двигай ползунок «Ручка» под верстаком.', 'Run it and move the Knob slider under the bench.')],
    parts: ['pot', 'led'],
    solution: [{ v: '5V', w: 'A0', g: 'GND' }, { a: 'D9', k: 'GND' }],
    done: (w) => w.pwmSeen.size >= 4,
  },
  {
    id: 'servo',
    name: t('4. Сервопривод', '4. Servo'),
    goal: t('Подключи сервопривод и покачай рычагом.', 'Wire up the servo and swing its horn.'),
    idea: t('Сервопривод сам держит угол: ему 50 раз в секунду шлют импульс, длина которого означает угол. В коде это одна команда servo_write(вывод, угол).', 'A servo holds its angle itself: 50 times a second it gets a pulse whose length means the angle. In code that is one command, servo_write(pin, angle).'),
    steps: [t('GND → GND, 5V → 5V.', 'GND → GND, 5V → 5V.'), t('SIG → D9.', 'SIG → D9.'), t('Запусти. Потом добавь потенциометр на A0 (в «Свободной сборке») — рычаг будет следовать за ручкой.', 'Run it. Then add a potentiometer on A0 (in Free build) and the horn will follow the knob.')],
    parts: ['servo'],
    solution: [{ g: 'GND', v: '5V', s: 'D9' }],
    done: (w) => w.servoSeen.size >= 6,
  },
  {
    id: 'parking',
    name: t('5. Парктроник', '5. Parking sensor'),
    goal: t('Чем ближе препятствие, тем чаще пищит пищалка.', 'The closer the obstacle, the faster the beeps.'),
    idea: t('Дальномер щёлкает ультразвуком и ждёт эхо: s = v · t / 2. Программа превращает расстояние в паузу между писками: delay(cm * 6).', 'The rangefinder clicks ultrasound and waits for the echo: s = v · t / 2. The program turns the distance into the pause between beeps: delay(cm * 6).'),
    steps: [t('Дальномер: VCC → 5V, Trig → D2, Echo → D3, GND → GND.', 'Rangefinder: VCC → 5V, Trig → D2, Echo → D3, GND → GND.'), t('Пищалка: «+» → D8, «−» → GND.', 'Buzzer: “+” → D8, “−” → GND.'), t('Запусти и подвинь «руку» ближе 50 см.', 'Run it and bring the “hand” closer than 50 cm.')],
    parts: ['sonar', 'buzzer'],
    solution: [{ v: '5V', t: 'D2', e: 'D3', g: 'GND' }, { p: 'D8', n: 'GND' }],
    done: (w) => w.beepNear,
  },
  {
    id: 'night',
    name: t('6. Ночник', '6. Night light'),
    goal: t('Когда темнеет, реле само включает лампу.', 'When it gets dark the relay switches the lamp on.'),
    idea: t('Датчик света даёт число 0–1023. Сравнили с порогом — получили решение «да/нет». Реле позволяет маленькой плате включать большую нагрузку.', 'The light sensor gives 0–1023. Compare it with a threshold and you get a yes/no decision. A relay lets a small board switch a big load.'),
    steps: [t('Датчик света: VCC → 5V, GND → GND, AO → A1.', 'Light sensor: VCC → 5V, GND → GND, AO → A1.'), t('Реле: VCC → 5V, GND → GND, IN → D7.', 'Relay: VCC → 5V, GND → GND, IN → D7.'), t('Запусти и убавь «Свет» ниже 300.', 'Run it and turn the Light down below 300.')],
    parts: ['ldr', 'relay'],
    solution: [{ v: '5V', g: 'GND', o: 'A1' }, { v: '5V', g: 'GND', i: 'D7' }],
    done: (w) => w.lampDark,
  },
  {
    id: 'alarm',
    name: t('7. Сигнализация', '7. Alarm'),
    goal: t('Датчик движения включает сирену и мигалку.', 'The motion sensor sets off a siren and a light.'),
    idea: t('Датчик движения уже сам решает «есть / нет» и выдаёт 1 или 0. Плата читает его digital_read и включает выходы.', 'The motion sensor decides yes/no itself and outputs 1 or 0. The board reads it with digital_read and switches the outputs.'),
    steps: [t('Датчик движения: VCC → 5V, OUT → D2, GND → GND.', 'Motion sensor: VCC → 5V, OUT → D2, GND → GND.'), t('Пищалка: «+» → D8, «−» → GND. Светодиод: «+» → D13, «−» → GND.', 'Buzzer: “+” → D8, “−” → GND. LED: “+” → D13, “−” → GND.'), t('Запусти и нажми «Помахать рукой».', 'Run it and press “Wave a hand”.')],
    parts: ['pir', 'buzzer', 'led'],
    solution: [{ v: '5V', o: 'D2', g: 'GND' }, { p: 'D8', n: 'GND' }, { a: 'D13', k: 'GND' }],
    done: (w) => w.alarm,
  },
  {
    id: 'weather',
    name: t('8. Метеостанция', '8. Weather station'),
    goal: t('Температура и влажность на экране.', 'Temperature and humidity on the screen.'),
    idea: t('Экран подключён по шине I²C: два провода данных (SDA и SCL) на любое количество устройств. На Uno это выводы A4 и A5.', 'The screen talks over the I²C bus: two data wires (SDA and SCL) for any number of devices. On the Uno they are A4 and A5.'),
    steps: [t('DHT11: VCC → 5V, DATA → D4, GND → GND.', 'DHT11: VCC → 5V, DATA → D4, GND → GND.'), t('Экран: GND → GND, VCC → 5V, SDA → A4, SCL → A5.', 'Screen: GND → GND, VCC → 5V, SDA → A4, SCL → A5.'), t('Запусти и подвигай «Температуру».', 'Run it and move the Temperature slider.')],
    parts: ['dht', 'lcd'],
    solution: [{ v: '5V', d: 'D4', g: 'GND' }, { g: 'GND', v: '5V', d: 'A4', c: 'A5' }],
    done: (w) => w.lcdTemp,
  },
  {
    id: 'motor',
    name: t('9. Мотор', '9. Motor'),
    goal: t('Ручкой регулируй скорость мотора.', 'Set the motor speed with a knob.'),
    idea: t('Мотору нужен ток, которого у вывода нет, — поэтому между платой и мотором стоит драйвер. ШИМ на IN1 задаёт скорость, а какой из IN1/IN2 включён — направление.', 'A motor needs more current than a pin has, so a driver sits between them. PWM on IN1 sets the speed, and which of IN1/IN2 is on sets the direction.'),
    steps: [t('Мотор с драйвером: VCC → 5V, GND → GND, IN1 → D5, IN2 → D6.', 'Motor with driver: VCC → 5V, GND → GND, IN1 → D5, IN2 → D6.'), t('Потенциометр: 5V → 5V, OUT → A0, GND → GND.', 'Potentiometer: 5V → 5V, OUT → A0, GND → GND.'), t('Запусти и крути ручку. В коде поменяй IN1 и IN2 местами — колесо закрутится назад.', 'Run it and turn the knob. Swap IN1 and IN2 in the code and the wheel turns backwards.')],
    parts: ['motor', 'pot'],
    solution: [{ v: '5V', g: 'GND', a: 'D5', b: 'D6' }, { v: '5V', w: 'A0', g: 'GND' }],
    done: (w) => w.motorSpun,
  },
  {
    id: 'garland',
    name: t('10. Гирлянда', '10. Garland'),
    goal: t('Запусти бегущий огонёк по ленте NeoPixel.', 'Run a light along a NeoPixel strip.'),
    idea: t('В адресной ленте у каждого светодиода свой маленький чип: по одному проводу DIN плата передаёт цвет каждому по очереди. Поэтому 8 (или 300) светодиодов занимают один вывод.', 'In an addressable strip every LED has its own tiny chip: over one DIN wire the board sends a colour to each in turn. That is why 8 (or 300) LEDs take a single pin.'),
    steps: [t('Лента: 5V → 5V, DIN → D6, GND → GND.', 'Strip: 5V → 5V, DIN → D6, GND → GND.'), t('Запусти: огонёк побежит по ленте.', 'Run it: the light runs along the strip.'), t('В коде поменяй цвет (255, 40, 200) и скорость 120 — сделай свою гирлянду.', 'Change the colour (255, 40, 200) and the speed 120 in the code: make your own garland.')],
    parts: ['neo'],
    solution: [{ v: '5V', d: 'D6', g: 'GND' }],
    done: (w) => w.neoHeads.size >= 5,
  },
  {
    id: 'level',
    name: t('11. Электронный уровень', '11. Spirit level'),
    goal: t('Наклоняй гироскоп — лента и экран показывают наклон.', 'Tilt the gyroscope: the strip and the screen show the tilt.'),
    idea: t('MPU-6050 измеряет ускорение и скорость поворота по трём осям. По тому, куда тянет сила тяжести, плата вычисляет наклон. Гироскоп и экран сидят на одной шине I²C — у каждого свой адрес.', 'The MPU-6050 measures acceleration and turn rate on three axes. From where gravity pulls, the board works out the tilt. The gyroscope and the screen share one I²C bus: each has its own address.'),
    steps: [t('Гироскоп и OLED: VCC → 5V, GND → GND, SCL → A5, SDA → A4.', 'Gyroscope and OLED: VCC → 5V, GND → GND, SCL → A5, SDA → A4.'), t('Лента: 5V → 5V, DIN → D6, GND → GND.', 'Strip: 5V → 5V, DIN → D6, GND → GND.'), t('Запусти и двигай ползунок «Наклон X» — огоньки и пузырёк на экране поедут.', 'Run it and move the Tilt X slider: the lights and the bubble on the screen move.')],
    parts: ['mpu', 'neo', 'oled'],
    solution: [{ v: '5V', g: 'GND', c: 'A5', d: 'A4' }, { v: '5V', d: 'D6', g: 'GND' }, { g: 'GND', v: '5V', c: 'A5', d: 'A4' }],
    done: (w) => w.levels.size >= 3,
  },
  {
    id: 'remote',
    name: t('12. Пульт и шаговый мотор', '12. Remote and stepper'),
    goal: t('Поворачивай шаговый мотор кнопками ИК-пульта ◀ и ▶.', 'Turn the stepper with the IR remote’s ◀ and ▶ buttons.'),
    idea: t('Шаговый мотор поворачивается точно на заданное число шагов — без датчиков. Поэтому такие моторы стоят в 3D-принтерах и станках. ИК-пульт шлёт код кнопки вспышками света, невидимыми глазу.', 'A stepper turns exactly the number of steps it is told, with no sensors. That is why 3D printers and machine tools use them. An IR remote sends the button code as flashes of light the eye cannot see.'),
    steps: [t('Шаговый мотор: VCC → 5V, GND → GND, IN1–IN4 → D8, D9, D10, D11.', 'Stepper: VCC → 5V, GND → GND, IN1–IN4 → D8, D9, D10, D11.'), t('ИК-приёмник: OUT → D2, GND → GND, VCC → 5V.', 'IR receiver: OUT → D2, GND → GND, VCC → 5V.'), t('Запусти и жми ▶ и ◀ на пульте под верстаком.', 'Run it and press ▶ and ◀ on the remote under the bench.')],
    parts: ['stepper', 'ir'],
    solution: [{ v: '5V', g: 'GND', a: 'D8', b: 'D9', c: 'D10', d: 'D11' }, { o: 'D2', g: 'GND', v: '5V' }],
    done: (w) => w.stepDirs.size >= 2,
  },
  {
    id: 'free',
    name: t('Свободная сборка', 'Free build'),
    goal: t('Собери что хочешь: добавляй детали из списка, соединяй проводами и пиши свою программу.', 'Build anything: add parts from the list, wire them and write your own program.'),
    idea: t('Верстак сам напишет программу под твою схему — меняй её как хочешь. Чтобы твои правки не затёрлись, после первой правки программа больше не переписывается сама (кнопка «Авто по схеме» вернёт её).', 'The bench writes a program for your circuit, and you can change it freely. Once you edit it, it is no longer rewritten automatically (the “Auto from circuit” button brings it back).'),
    steps: [t('Нажми на деталь в списке «Добавить» — она появится на верстаке. Детали можно перетаскивать.', 'Tap a part in the Add list and it appears on the bench. Parts can be dragged.'), t('Подсказка, как подключить, — у каждой детали в «Проверке».', 'Each part’s wiring hint is in the Check panel.'), t('Провод удаляется нажатием, деталь — крестиком.', 'Tap a wire to delete it; the cross removes a part.')],
    parts: [],
    solution: [],
  },
];

const layout = (types: CompType[]): Comp[] => {
  const out: Comp[] = [];
  let x = 470;
  let y = 50;
  types.forEach((type, i) => {
    const c = COMP[type];
    if (x + c.w > 990) {
      x = 470;
      y += 240;
    }
    out.push({ id: `${type}${i}`, type, x, y });
    x += c.w + 60;
  });
  return out;
};

const WIRE_COLORS: Record<string, string> = { power: '#E5484D', gnd: '#5B6170', analog: '#30A46C', digital: '#3E7BFA', bus: '#A35BE0', ctrl: '#F5A524' };
const readSaved = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const save = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* private mode */
  }
};

export const Workbench: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [mid, setMid] = useState('blink');
  const mission = MISSIONS.find((m) => m.id === mid)!;
  const [comps, setComps] = useState<Comp[]>(() => layout(MISSIONS[0].parts));
  const [wires, setWires] = useState<Wire[]>([]);
  const [from, setFrom] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const [hoverPin, setHoverPin] = useState<string | null>(null);
  const [codeTab, setCodeTab] = useState<'py' | 'cpp'>('py');
  const [real, setReal] = useState(false);
  const [buy, setBuy] = useState(false);
  const [meter, setMeter] = useState(false);
  const [bb, setBb] = useState(false);
  const H = bb ? 900 : 660;
  const [probe, setProbe] = useState<string | null>(null);
  const [custom, setCustom] = useState(false);
  const [code, setCode] = useState('');
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [won, setWon] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(readSaved('bench-won') || '{}');
    } catch {
      return {};
    }
  });
  const inputs = useRef<Inputs>({ pressed: {}, knob: 600, light: 700, hand: 80, motion: false, temp: 24, hum: 45, joyX: 512, joyY: 512, joyPressed: false, irKey: '', tiltX: 0, tiltY: 0, gyroZ: 0 });
  const [inp, setInp] = useState(inputs.current);
  const setInput = (patch: Partial<Inputs>) => {
    inputs.current = { ...inputs.current, ...patch };
    setInp(inputs.current);
  };
  const sim = useRef<BoardSim | null>(null);
  const watch = useRef<Watch>(freshWatch());
  const [, setFrame] = useState(0);
  const spin = useRef(0);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const con = useRef<HTMLDivElement>(null);
  // the board on the bench: missions use the Uno, free build can take a Nano or an ESP32
  const [board, setBoard] = useState<BenchBoardId>('uno');
  useMemo(() => setBenchBoard(board), [board]);
  const an = useMemo(() => analyse(comps, wires, lang), [comps, wires, lang, board]);
  const auto = useMemo(() => autoProgram(comps, an, lang), [comps, an, lang]);
  const running = sim.current?.st.status === 'run';

  // the program follows the circuit until the user edits it
  useEffect(() => {
    if (!custom) setCode(auto.py);
  }, [auto.py, custom]);

  const stopSim = () => {
    sim.current?.stop();
    setFrame((f) => f + 1);
  };
  const pick = (id: string) => {
    const m = MISSIONS.find((x) => x.id === id)!;
    stopSim();
    sim.current = null;
    setMid(id);
    if (id !== 'free') setBoard('uno');
    setComps(layout(m.parts));
    setWires([]);
    setFrom(null);
    setResult(null);
    const saved = id === 'free' ? readSaved('bench-free-code') : null;
    setCustom(!!saved);
    if (saved) setCode(saved);
  };

  // a teacher's task opens its mission directly
  useEffect(() => {
    const it = readLabIntent('electronics');
    if (it?.tab === 'bench' && it.item && MISSIONS.some((m) => m.id === it.item)) pick(it.item);
    // a project shared as a link
    const shared = takeSharedFromSession();
    if (shared)
      void readShared(shared).then((pr) => {
        if (pr) openProject(pr, L('Проект из ссылки открыт. Нажми «Запустить».', 'The shared project is open. Press Run.'));
        else setResult({ ok: false, text: L('Ссылка на проект повреждена.', 'The project link is broken.') });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // the simulation loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const s = sim.current;
      if (s && s.st.status === 'run') {
        s.inputs = inputs.current;
        s.step(dt);
        observeRef.current(s, dt);
        acc += dt;
        if (acc > 1 / 30) {
          acc = 0;
          setFrame((f) => f + 1);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** watches the running circuit for the mission goal */
  const observe = (s: BoardSim, dt: number) => {
    const w = watch.current;
    const a = s.an;
    const st = s.st;
    const pinOf = (c: Comp | undefined, p: string) => (c ? pinNum(a.at[`${c.id}:${p}`] ?? 'D99') : undefined);
    const valid = (type: CompType) => s.comps.find((c) => c.type === type && a.valid[c.id]);
    const led = valid('led');
    if (led) {
      const lv = s.level(pinOf(led, 'a')) > 0.5 ? 1 : 0;
      if (lv !== w.last) (w.toggles++, (w.last = lv));
      const pwm = st.pwm.get(pinOf(led, 'a')!);
      if (pwm !== undefined) w.pwmSeen.add(Math.round(pwm / 32));
      const btn = valid('button');
      if (btn && inputs.current.pressed[btn.id] && lv) w.pressedLit = true;
    }
    const servo = valid('servo');
    if (servo) {
      const ang = st.servo.get(pinOf(servo, 's')!);
      if (ang !== undefined) w.servoSeen.add(Math.round(ang / 20));
    }
    const buzz = valid('buzzer');
    const beep = buzz && (st.tones.has(pinOf(buzz, 'p')!) || s.level(pinOf(buzz, 'p')) > 0.5);
    if (beep && inputs.current.hand < 50 && valid('sonar')) w.beepNear = true;
    if (beep && inputs.current.motion && valid('pir')) w.alarm = true;
    const relay = valid('relay');
    if (relay && s.level(pinOf(relay, 'i')) > 0.5 && inputs.current.light < 300) w.lampDark = true;
    if (valid('lcd') && valid('dht') && st.lcd.join(' ').includes(String(Math.round(inputs.current.temp)))) w.lcdTemp = true;
    const motor = valid('motor');
    if (motor) {
      const sp = s.level(pinOf(motor, 'a')) - s.level(pinOf(motor, 'b'));
      spin.current += sp * dt * 720;
      if (Math.abs(sp) > 0.2) w.motorSpun = true;
    }
    const neo = valid('neo');
    const px = neo && st.neo.get(pinOf(neo, 'd')!);
    if (px) {
      const lit = px.filter((c) => c[0] + c[1] + c[2] > 6).length;
      const head = px.findIndex((c) => c[0] + c[1] + c[2] > 6);
      if (head >= 0) w.neoHeads.add(head);
      if (valid('mpu')) w.levels.add(lit);
    }
    st.steps.forEach((m) => m.left && w.stepDirs.add(Math.sign(m.left)));
    if (mission.done && mission.done(w) && !won[mission.id]) {
      const next = { ...won, [mission.id]: true };
      setWon(next);
      save('bench-won', JSON.stringify(next));
      progress.recordLab(`bench-${mission.id}`);
      setResult({ ok: true, text: L('Миссия выполнена! ★ Можешь менять код и схему дальше — или переходи к следующей.', 'Mission complete! ★ Keep changing the code and circuit, or move on to the next one.') });
    }
  };

  /* projects: save in this browser, share as a link */
  const [saved, setSaved] = useState(listSaved);
  const [pname, setPname] = useState('');
  const openProject = (pr: Project, note?: string) => {
    sim.current?.stop();
    sim.current = null;
    setMid('free');
    setBoard(pr.board);
    setBenchBoard(pr.board);
    setComps(pr.comps);
    setBb(!!pr.bb);
    setWires(pr.wires);
    setCustom(pr.custom);
    if (pr.custom) setCode(pr.code);
    setFrom(null);
    if (note) setResult({ ok: true, text: note });
  };
  const current = (): Project => ({ board, comps, wires, code, custom, bb });
  const share = async () => {
    try {
      const url = await shareLink(current());
      await navigator.clipboard?.writeText(url);
      setResult({ ok: true, text: L('Ссылка на проект скопирована — отправь её другу или учителю. По ней откроется твоя схема с программой.', 'A link to the project is copied: send it to a friend or teacher. It opens your circuit with its program.') });
    } catch {
      setResult({ ok: false, text: L('Не получилось скопировать ссылку.', 'Could not copy the link.') });
    }
  };
  const saveHere = () => {
    const name = pname.trim() || L(`Проект ${saved.length + 1}`, `Project ${saved.length + 1}`);
    saveProject(name, current());
    setSaved(listSaved());
    setPname('');
    setResult({ ok: true, text: L(`Сохранено: «${name}».`, `Saved: “${name}”.`) });
  };

  const observeRef = useRef(observe);
  observeRef.current = observe;

  const runOrStop = (debug = false) => {
    if (running) return stopSim();
    if (an.short) {
      setResult({ ok: false, text: L('Короткое замыкание: питание соединено с GND! Настоящая плата перегрелась бы. Удали этот провод.', 'Short circuit: power is joined to GND! A real board would overheat. Delete that wire.') });
      return;
    }
    const missing = mission.parts.filter((type) => !comps.some((c) => c.type === type && an.valid[c.id]));
    if (mid !== 'free' && missing.length) {
      setResult({ ok: false, text: L(`Не всё подключено верно: ${missing.map((m) => COMP[m].name.ru).join(', ')}. Смотри «Проверку» справа.`, `Not everything is wired right: ${missing.map((m) => COMP[m].name.en).join(', ')}. See the Check panel.`) });
      return;
    }
    setResult(null);
    watch.current = freshWatch();
    sim.current = new BoardSim(code, comps, an, inputs.current, lang, debug);
    setFrame((f) => f + 1);
  };

  /* wiring */
  const nodePos = (id: string): { x: number; y: number; dir: number } | null => {
    if (id.startsWith('BB:')) {
      const h = bbHole(id);
      return h ? { x: h.x, y: h.y, dir: -1 } : null;
    }
    if (id.startsWith('B:')) {
      const p = BOARD_PINS.find((b) => b.id === id);
      return p ? { x: p.x, y: p.y, dir: p.top ? -1 : 1 } : null;
    }
    const [cid, pid] = id.split(':');
    const c = comps.find((x) => x.id === cid);
    if (!c) return null;
    const p = COMP[c.type].pins.find((x) => x.id === pid)!;
    return { x: c.x + p.x, y: c.y + COMP[c.type].h + 14, dir: 1 };
  };
  const tapNode = (id: string) => {
    // with the multimeter on, a tap on a board socket puts the probe there and changes nothing
    if (meter && id.startsWith('B:')) return setProbe(id);
    stopSim();
    setResult(null);
    if (!from) return setFrom(id);
    if (from === id) return setFrom(null);
    const a = from;
    setFrom(null);
    if (a.startsWith('B:') && id.startsWith('B:')) return;
    if (a.startsWith('BB:') && id.startsWith('BB:') && bbNet(a) === bbNet(id)) return; // the same strip is already joined
    if (wires.some((w) => (w.a === a && w.b === id) || (w.a === id && w.b === a))) return;
    // a part's pin takes one wire: a new one replaces the old
    const freeOf = (n: string) => (w: Wire) => n.startsWith('B:') || n.startsWith('BB:') || (w.a !== n && w.b !== n);
    setWires((ws) => ws.filter(freeOf(a)).filter(freeOf(id)).concat({ a, b: id }));
  };
  const wireColor = (w: Wire) => {
    const rail = [w.a, w.b].map((x) => bbHole(x)?.rail).find(Boolean);
    if (rail) return rail === '+' ? '#E5484D' : '#5B6170';
    const b = [w.a, w.b].find((x) => x.startsWith('B:'));
    const p = b && BOARD_PINS.find((q) => q.id === b);
    return p ? WIRE_COLORS[p.kind] ?? '#F5A524' : '#F5A524';
  };
  const autoWire = () => {
    stopSim();
    const ws: Wire[] = [];
    mission.solution.forEach((map, i) => {
      const c = comps[i];
      if (!c) return;
      Object.entries(map).forEach(([pid, bn]) => {
        const all = BOARD_PINS.filter((p) => p.name === bn);
        // spread GND wires over the three GND sockets
        const used = ws.filter((w) => all.some((p) => p.id === w.b)).length;
        const bp = all[used % all.length];
        if (bp) ws.push({ a: `${c.id}:${pid}`, b: bp.id });
      });
    });
    setWires(ws);
    setResult({ ok: true, text: L('Провода проложены по образцу. Сравни со своей схемой и нажми «Запустить».', 'Wires laid as in the sample. Compare with yours and press Run.') });
  };

  /* dragging */
  const toSvg = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 1000, y: ((e.clientY - r.top) / r.height) * H };
  };
  const onDown = (e: React.PointerEvent, c: Comp) => {
    const p = toSvg(e);
    drag.current = { id: c.id, dx: p.x - c.x, dy: p.y - c.y };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = toSvg(e);
    setComps((cs) => cs.map((c) => (c.id === d.id ? { ...c, x: Math.max(0, Math.min(1000 - COMP[c.type].w, p.x - d.dx)), y: Math.max(20, Math.min(H - COMP[c.type].h - 30, p.y - d.dy)) } : c)));
  };
  const addPart = (type: CompType) => {
    stopSim();
    const n = comps.length;
    setComps((cs) => [...cs, { id: `${type}${Date.now() % 1000000}`, type, x: 470 + (n % 3) * 170, y: 40 + (Math.floor(n / 3) % 3) * 210 }]);
  };
  const removePart = (id: string) => {
    stopSim();
    setComps((cs) => cs.filter((c) => c.id !== id));
    setWires((ws) => ws.filter((w) => !w.a.startsWith(`${id}:`) && !w.b.startsWith(`${id}:`)));
  };

  /* what the running circuit shows */
  const s = sim.current;
  const live = s && s.st.status === 'run';
  const lvl = (c: Comp, p: string) => (live ? s!.level(pinNum(an.at[`${c.id}:${p}`] ?? 'D99')) : 0);
  const pinOn = (c: Comp, p: string) => pinNum(an.at[`${c.id}:${p}`] ?? 'D99');

  useEffect(() => {
    if (con.current) con.current.scrollTop = con.current.scrollHeight;
  });

  const drawComp = (c: Comp) => {
    const d = COMP[c.type];
    const valid = an.valid[c.id];
    const body = (() => {
      switch (c.type) {
        case 'led': {
          const glow = valid ? lvl(c, 'a') : 0;
          return (
            <g>
              {glow > 0 && <circle cx={35} cy={30} r={36} fill={`rgba(255,70,70,${0.5 * glow})`} />}
              <path d="M 17 52 L 17 26 A 18 18 0 0 1 53 26 L 53 52 Z" fill={glow ? `rgb(255,${Math.round(90 + 120 * (1 - glow))},${Math.round(90 + 120 * (1 - glow))})` : '#7A1F24'} stroke="#3a0c0f" />
              <rect x={12} y={50} width={46} height={7} rx={2} fill="#9E2A30" />
              <line x1={22} y1={57} x2={22} y2={d.h} stroke="#C9CED6" strokeWidth={2.5} />
              <line x1={48} y1={57} x2={48} y2={d.h - 8} stroke="#C9CED6" strokeWidth={2.5} />
              <rect x={41} y={74} width={14} height={22} rx={5} fill="#D9C49A" />
              <rect x={41} y={79} width={14} height={3} fill="#E5484D" />
              <rect x={41} y={84} width={14} height={3} fill="#E5484D" />
              <rect x={41} y={89} width={14} height={3} fill="#7A4A1F" />
            </g>
          );
        }
        case 'rgb': {
          const lv = (p: string) => (valid ? lvl(c, p) : 0);
          const [r, g, b] = [lv('r'), lv('g'), lv('b')];
          const on = r + g + b > 0.02;
          const col = `rgb(${Math.round(60 + 195 * r)},${Math.round(60 + 195 * g)},${Math.round(60 + 195 * b)})`;
          return (
            <g>
              {on && <circle cx={55} cy={36} r={44} fill={col} opacity={0.35} />}
              <path d="M 33 62 L 33 32 A 22 22 0 0 1 77 32 L 77 62 Z" fill={on ? col : '#E8E8EE'} opacity={on ? 0.95 : 0.55} stroke="#999" />
              <rect x={28} y={60} width={54} height={8} rx={2} fill="#CFCFD6" />
              {[22, 45, 68, 91].map((x, i) => (
                <line key={x} x1={x} y1={68} x2={x} y2={110} stroke="#C9CED6" strokeWidth={2.5} />
              ))}
            </g>
          );
        }
        case 'joy': {
          const dx = ((inp.joyX - 512) / 512) * 22;
          const dy = ((inp.joyY - 512) / 512) * 22;
          return (
            <g>
              <rect x={10} y={8} width={130} height={104} rx={8} fill="#1D5FA8" />
              <circle cx={75} cy={58} r={38} fill="#14161C" />
              <circle cx={75 + dx} cy={58 + dy} r={22} fill={inp.joyPressed ? '#12A594' : '#2A2C33'} stroke="#555" strokeWidth={2} />
              <circle cx={75 + dx} cy={58 + dy} r={8} fill="#3A3D44" />
            </g>
          );
        }
        case 'button': {
          const down = !!inp.pressed[c.id];
          const press = (v: boolean) => setInput({ pressed: { ...inputs.current.pressed, [c.id]: v } });
          return (
            <g onPointerDown={(e) => (e.stopPropagation(), press(true))} onPointerUp={() => press(false)} onPointerLeave={() => press(false)} style={{ cursor: 'pointer', touchAction: 'none' }}>
              <rect x={10} y={10} width={60} height={60} rx={6} fill="#2A2C33" />
              <circle cx={40} cy={40} r={down ? 15 : 17} fill={down ? '#12A594' : '#4A4F5C'} stroke="#111" strokeWidth={2} />
              <text x={40} y={84} textAnchor="middle" fontSize={9} fill="#8E93A0">
                {L('нажми', 'press')}
              </text>
            </g>
          );
        }
        case 'pot':
          return (
            <g>
              <rect x={8} y={20} width={74} height={62} rx={8} fill="#2A2C33" />
              <g transform={`rotate(${-150 + (inp.knob / 1023) * 300} 45 50)`}>
                <circle cx={45} cy={50} r={24} fill="#1E1F24" stroke="#555" strokeWidth={2} />
                <rect x={43} y={28} width={4} height={14} rx={2} fill="#F5A524" />
              </g>
            </g>
          );
        case 'ldr':
          return (
            <g>
              <rect x={5} y={20} width={80} height={50} rx={4} fill="#1D5FA8" />
              <circle cx={45} cy={38} r={12} fill="#D9C49A" />
              <path d="M 37 34 L 41 42 L 45 34 L 49 42 L 53 34" fill="none" stroke="#B8442A" strokeWidth={2} />
              <circle cx={45} cy={38} r={22} fill={`rgba(255,220,120,${(inp.light / 1023) * 0.35})`} />
            </g>
          );
        case 'pir':
          return (
            <g>
              <rect x={5} y={40} width={80} height={40} rx={4} fill="#2A7A3A" />
              <path d="M 15 42 A 30 30 0 0 1 75 42 Z" fill="#F2F2EE" />
              {inp.motion && live && [36, 46].map((r) => <path key={r} d={`M ${45 - r} 30 A ${r} ${r} 0 0 1 ${45 + r} 30`} fill="none" stroke="rgba(245,165,36,0.6)" strokeWidth={2} />)}
            </g>
          );
        case 'dht':
          return (
            <g>
              <rect x={10} y={10} width={60} height={80} rx={6} fill="#2F7FE0" />
              {[0, 1, 2, 3, 4].map((k) => (
                <rect key={k} x={18} y={18 + k * 12} width={44} height={6} rx={2} fill="#1B4FAE" />
              ))}
              <text x={40} y={84} textAnchor="middle" fontSize={10} fill="#fff">
                {Math.round(inp.temp)}°C
              </text>
            </g>
          );
        case 'servo': {
          const ang = live ? s!.st.servo.get(pinOn(c, 's')) ?? 90 : 90;
          return (
            <g>
              <rect x={15} y={30} width={80} height={60} rx={4} fill="#2D6FE0" />
              <rect x={5} y={42} width={100} height={8} rx={2} fill="#2D6FE0" />
              <circle cx={75} cy={40} r={11} fill="#245BC0" />
              <g transform={`rotate(${ang - 90} 75 40)`}>
                <rect x={71} y={4} width={8} height={40} rx={4} fill="#F0F0EA" stroke="#bbb" />
              </g>
              <text x={30} y={78} fontSize={10} fill="#fff">
                {Math.round(ang)}°
              </text>
            </g>
          );
        }
        case 'sonar':
          return (
            <g>
              <rect x={5} y={20} width={140} height={60} rx={4} fill="#1D5FA8" />
              {[42, 108].map((x) => (
                <g key={x}>
                  <circle cx={x} cy={46} r={22} fill="#C9CED6" />
                  <circle cx={x} cy={46} r={16} fill="#3A3D44" />
                </g>
              ))}
              {live && valid && [0, 1, 2].map((k) => {
                const r = (((s!.st.t * 1.6 + k / 3) % 1) * 60) | 0;
                return <path key={k} d={`M ${42 - r * 0.6} ${10 - r * 0.2} A ${r} ${r} 0 0 1 ${42 + r * 0.6} ${10 - r * 0.2}`} fill="none" stroke="rgba(94,234,212,0.6)" strokeWidth={2} transform="translate(0 -4)" />;
              })}
            </g>
          );
        case 'buzzer': {
          const on = live && valid && (s!.st.tones.has(pinOn(c, 'p')) || lvl(c, 'p') > 0.5);
          return (
            <g>
              <circle cx={40} cy={42} r={28} fill="#16171B" />
              <circle cx={40} cy={42} r={5} fill="#000" />
              {on && [36, 46].map((r) => <circle key={r} cx={40} cy={42} r={r} fill="none" stroke="rgba(245,165,36,0.75)" strokeWidth={2} />)}
            </g>
          );
        }
        case 'motor':
          return (
            <g>
              <rect x={8} y={50} width={60} height={34} rx={3} fill="#B3262B" />
              <rect x={14} y={56} width={22} height={22} rx={2} fill="#141518" />
              <rect x={74} y={44} width={44} height={30} rx={3} fill="#F2C230" />
              <g transform={`rotate(${valid ? spin.current : 0} 110 36)`}>
                <circle cx={110} cy={36} r={26} fill="#1A1A1D" />
                <circle cx={110} cy={36} r={17} fill="#F2C230" />
                {[0, 60, 120].map((a) => (
                  <rect key={a} x={107} y={20} width={6} height={32} fill="#D9A91F" transform={`rotate(${a} 110 36)`} />
                ))}
              </g>
            </g>
          );
        case 'relay': {
          const on = valid && lvl(c, 'i') > 0.5;
          return (
            <g>
              <rect x={5} y={40} width={70} height={46} rx={4} fill="#1D5FA8" />
              <rect x={14} y={46} width={40} height={30} rx={2} fill="#1F6FEB" />
              <circle cx={64} cy={52} r={3} fill={on ? '#FF3B3B' : '#5a1f1f'} />
              {on && <circle cx={98} cy={30} r={30} fill="rgba(255,214,102,0.35)" />}
              <circle cx={98} cy={30} r={16} fill={on ? '#FFE08A' : '#3A3D44'} stroke="#999" />
              <rect x={92} y={44} width={12} height={10} fill="#9AA0A8" />
            </g>
          );
        }
        case 'stepper': {
          const deg = live ? s!.st.steps.get(pinOn(c, 'a'))?.deg ?? 0 : 0;
          return (
            <g>
              <rect x={4} y={56} width={80} height={56} rx={4} fill="#1D8A4A" />
              <rect x={14} y={66} width={34} height={22} rx={2} fill="#141518" />
              {[0, 1, 2, 3].map((k) => (
                <circle key={k} cx={58 + (k % 2) * 14} cy={70 + Math.floor(k / 2) * 14} r={4} fill={live && valid && s!.st.steps.get(pinOn(c, 'a'))?.left ? (Math.floor(deg / 4 + k) % 4 === 0 ? '#FF4646' : '#5a1f1f') : '#5a1f1f'} />
              ))}
              <circle cx={128} cy={58} r={38} fill="#C9CED6" stroke="#8E929C" strokeWidth={2} />
              <circle cx={128} cy={58} r={26} fill="#3E7BFA" />
              <g transform={`rotate(${deg} 128 48)`}>
                <rect x={124} y={20} width={8} height={30} rx={3} fill="#F0F0EA" stroke="#999" />
                <circle cx={128} cy={48} r={6} fill="#D9B45C" />
              </g>
              <text x={128} y={110} textAnchor="middle" fontSize={10} fill="#A9AEBB">
                {Math.round((((deg % 360) + 360) % 360))}°
              </text>
            </g>
          );
        }
        case 'oled': {
          const ops = live && valid ? s!.st.oled : [];
          const S = 0.98;
          return (
            <g>
              <rect x={5} y={6} width={140} height={96} rx={6} fill="#1D3E8F" />
              <rect x={12} y={14} width={126} height={70} rx={2} fill="#05070C" />
              <g transform={`translate(12 17) scale(${S} ${S})`} stroke="#8FD8FF" fill="none" strokeWidth={1.2}>
                {ops.map((o, i) =>
                  o.k === 'text' ? (
                    <text key={i} x={o.x} y={o.y + 8} fontSize={8.5} fontFamily="JetBrains Mono, monospace" fill="#8FD8FF" stroke="none">
                      {o.s}
                    </text>
                  ) : o.k === 'line' ? (
                    <line key={i} x1={o.x} y1={o.y} x2={o.x2} y2={o.y2} />
                  ) : o.k === 'circle' ? (
                    <circle key={i} cx={o.x} cy={o.y} r={Math.max(0, o.r)} />
                  ) : (
                    <rect key={i} x={o.x} y={o.y} width={Math.max(0, o.w)} height={Math.max(0, o.h)} fill="#8FD8FF" />
                  ),
                )}
              </g>
            </g>
          );
        }
        case 'neo': {
          const px = live && valid ? s!.st.neo.get(pinOn(c, 'd')) : undefined;
          return (
            <g>
              <rect x={4} y={14} width={242} height={40} rx={6} fill="#141518" />
              {Array.from({ length: 8 }, (_, i) => {
                const [r, g, b] = px?.[i] ?? [0, 0, 0];
                const on = r + g + b > 6;
                const col = `rgb(${r},${g},${b})`;
                return (
                  <g key={i}>
                    {on && <circle cx={22 + i * 29} cy={34} r={18} fill={col} opacity={0.4} />}
                    <rect x={12 + i * 29} y={24} width={20} height={20} rx={3} fill="#F2F2EE" />
                    <circle cx={22 + i * 29} cy={34} r={7} fill={on ? col : '#3A3A38'} />
                  </g>
                );
              })}
            </g>
          );
        }
        case 'ir':
          return (
            <g>
              <rect x={10} y={40} width={70} height={40} rx={4} fill="#2A2C33" />
              <path d="M 30 40 L 30 22 A 15 15 0 0 1 60 22 L 60 40 Z" fill="#16171B" />
              {live && valid && inp.irKey && [30, 40].map((r) => <path key={r} d={`M ${45 - r * 0.7} ${14 - r * 0.25} A ${r} ${r} 0 0 1 ${45 + r * 0.7} ${14 - r * 0.25}`} fill="none" stroke="rgba(229,72,77,0.7)" strokeWidth={2} />)}
            </g>
          );
        case 'mpu':
          return (
            <g>
              <g transform={`rotate(${inp.tiltX * 0.5} 55 45)`}>
                <rect x={8} y={16} width={94} height={60} rx={5} fill="#2F7FE0" />
                <rect x={40} y={34} width={26} height={26} rx={2} fill="#141518" />
                <text x={53} y={72} textAnchor="middle" fontSize={8} fill="#fff">
                  GY-521
                </text>
              </g>
            </g>
          );
        case 'lcd': {
          const rows = live ? s!.st.lcd : ['', ''];
          return (
            <g>
              <rect x={5} y={10} width={200} height={74} rx={4} fill="#2A7A3A" />
              <rect x={15} y={20} width={180} height={52} rx={2} fill={valid ? '#3A7BE0' : '#24314d'} />
              {rows.map((r, i) => (
                <text key={i} x={22} y={41 + i * 22} fontSize={15} fontFamily="JetBrains Mono, monospace" fill="#E9F2FF">
                  {r}
                </text>
              ))}
            </g>
          );
        }
      }
    })();
    return (
      <g key={c.id} transform={`translate(${c.x} ${c.y})`}>
        <g onPointerDown={(e) => onDown(e, c)} style={{ cursor: 'grab', touchAction: 'none' }}>
          <rect x={-6} y={-24} width={d.w + 12} height={d.h + 54} rx={10} fill={valid ? 'rgba(18,165,148,0.08)' : 'rgba(255,255,255,0.03)'} stroke={valid ? '#12A594' : 'rgba(160,176,230,0.2)'} strokeDasharray={valid ? undefined : '4 4'} />
          <text x={d.w / 2} y={-8} textAnchor="middle" fontSize={11} fill="#A9AEBB">
            {d.name[lang]}
          </text>
        </g>
        {body}
        {d.pins.map((p) => {
          const id = `${c.id}:${p.id}`;
          const active = from === id;
          const wired = wires.some((w) => w.a === id || w.b === id);
          return (
            <g key={p.id} onClick={() => tapNode(id)} style={{ cursor: 'pointer' }}>
              <line x1={p.x} y1={d.h} x2={p.x} y2={d.h + 14} stroke="#C9CED6" strokeWidth={2} />
              <circle cx={p.x} cy={d.h + 14} r={14} fill="transparent" />
              <circle cx={p.x} cy={d.h + 14} r={active ? 8 : 6} fill={active ? '#F5A524' : wired ? '#12A594' : '#D9B45C'} stroke="#111" />
              <text x={p.x} y={d.h + 29} textAnchor="middle" fontSize={9.5} fill="#C9CED6">
                {p.label}
              </text>
            </g>
          );
        })}
        {mid === 'free' && (
          <g onClick={() => removePart(c.id)} style={{ cursor: 'pointer' }} transform={`translate(${d.w - 6} -22)`}>
            <circle r={9} cx={6} cy={6} fill="#2a2d35" stroke="#444" />
            <text x={6} y={10} fontSize={12} textAnchor="middle" fill="#ddd">
              ×
            </text>
          </g>
        )}
      </g>
    );
  };

  const pinHover = hoverPin && BOARD_PINS.find((p) => p.id === hoverPin);
  const has = (type: CompType) => comps.some((c) => c.type === type);
  const lines = code.split('\n').length;
  const errLine = s?.st.err?.line ?? 0;

  return (
    <div className={full ? 'fixed inset-0 z-50 bg-bg p-3 overflow-auto' : ''}>
      {/* missions */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {MISSIONS.map((m) => (
          <Button key={m.id} size="sm" variant={mid === m.id ? 'primary' : 'outline'} className="text-xs" onPress={() => pick(m.id)}>
            {won[m.id] && <Star className="w-3 h-3 text-[#F5A524]" />} {m.name[lang]}
          </Button>
        ))}
      </div>
      <div className="grid xl:grid-cols-[1fr_340px] gap-4 items-start">
        <div className="flex flex-col gap-3 min-w-0">
          <p className="sm:hidden -mb-1 text-xs text-ink-3">{L('Схема шире экрана — листай её пальцем вбок. Детали перетаскиваются за подпись.', 'The bench is wider than the screen: swipe it sideways. Drag parts by their label.')}</p>
          <div className="relative rounded-xl border border-line overflow-x-auto overflow-y-hidden bg-[#0F1218]">
            <svg ref={svg} viewBox={`0 0 1000 ${H}`} className="block w-full min-w-[820px] select-none" onPointerMove={onMove} onPointerUp={() => (drag.current = null)}>
              <defs>
                <pattern id="bench-grid2" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(160,176,230,0.06)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="1000" height={H} fill="url(#bench-grid2)" />
              {bb && (
                <g>
                  <rect x={BB.x} y={BB.y} width={BB_W + 12} height={BB_H} rx={8} fill="#ECEAE2" stroke="#C9C5B8" />
                  <rect x={BB.x} y={BB.y + 2 * BB.pitch + 8} width={BB_W + 12} height={2} fill="#E5484D" opacity={0.5} />
                  {BB_HOLES.map((h) => {
                    const used = wires.some((w) => w.a === h.id || w.b === h.id);
                    const active = from === h.id;
                    return (
                      <g key={h.id} onClick={() => tapNode(h.id)} style={{ cursor: 'pointer' }}>
                        <rect x={h.x - 7} y={h.y - 7} width={14} height={14} fill="transparent" />
                        <rect x={h.x - 3.5} y={h.y - 3.5} width={7} height={7} rx={1} fill={active ? '#F5A524' : used ? '#12A594' : '#3A3A38'} />
                      </g>
                    );
                  })}
                  <text x={BB.x + 6} y={BB.y + 12} fontSize={9} fill="#E5484D">+</text>
                  <text x={BB.x + 6} y={BB.y + 12 + BB.pitch} fontSize={9} fill="#3E7BFA">−</text>
                </g>
              )}
              {/* the board */}
              <rect x={BX} y={BY} width={BW} height={BD} rx={10} fill={BENCH.color} stroke="rgba(0,0,0,0.4)" strokeWidth={2} />
              <rect x={BX - 26} y={BY + BD / 2 - 30} width={56} height={60} rx={4} fill="#C9CED6" />
              <rect x={BX + BW * 0.42} y={BY + BD * 0.38} width={BW * 0.3} height={BD * 0.24} rx={3} fill={BENCH.id === 'esp32' ? '#B9BEC7' : '#141518'} />
              <text x={BX + BW * 0.57} y={BY + BD * 0.53} textAnchor="middle" fontSize={11} fill={BENCH.id === 'esp32' ? '#3A3D44' : '#8E929C'}>
                {BENCH.id === 'esp32' ? 'ESP-WROOM-32' : 'ATMEGA328P'}
              </text>
              <text x={BX + BW - 12} y={BY + BD - 16} textAnchor="end" fontSize={Math.max(14, BD * 0.1)} fontWeight={700} fill="rgba(255,255,255,0.85)">
                {BENCH.title}
              </text>
              <circle cx={BX + 70} cy={BY + BD * 0.3} r={6} fill={live && s!.level(BENCH.led) > 0.5 ? '#FFB020' : '#5A3D10'} />
              <text x={BX + 80} y={BY + BD * 0.3 + 4} fontSize={10} fill="#E6E8EE">
                LED {BENCH.led}
              </text>
              <circle cx={BX + 70} cy={BY + BD * 0.3 + 20} r={5} fill="#46FF7A" />
              <text x={BX + 80} y={BY + BD * 0.3 + 24} fontSize={10} fill="#E6E8EE">
                ON
              </text>
              {BOARD_PINS.map((p) => {
                const active = from === p.id;
                const used = wires.some((w) => w.a === p.id || w.b === p.id);
                return (
                  <g key={p.id} onClick={() => tapNode(p.id)} onPointerEnter={() => setHoverPin(p.id)} onPointerLeave={() => setHoverPin(null)} style={{ cursor: 'pointer' }}>
                    <rect x={p.x - 6} y={p.y - 11} width={12} height={22} fill="transparent" />
                    <rect x={p.x - 6.5} y={p.y - 6.5} width={13} height={13} rx={2} fill={active ? '#F5A524' : used ? '#D9B45C' : '#0A0B0D'} stroke={WIRE_COLORS[p.kind] ?? '#888'} strokeWidth={1.6} />
                    <text x={p.x} y={p.top ? p.y + 22 : p.y - 14} textAnchor="middle" fontSize={9} fill="#E6E8EE" transform={`rotate(-90 ${p.x} ${p.top ? p.y + 22 : p.y - 14})`} dominantBaseline="middle">
                      {p.label}
                    </text>
                  </g>
                );
              })}
              {wires.map((w, i) => {
                const a = nodePos(w.a);
                const b = nodePos(w.b);
                if (!a || !b) return null;
                const dd = `M ${a.x} ${a.y} C ${a.x} ${a.y + a.dir * 70} ${b.x} ${b.y + b.dir * 70} ${b.x} ${b.y}`;
                return (
                  <g
                    key={i}
                    onClick={() => {
                      // with the multimeter on, a wire is a way to touch the board socket it plugs into
                      if (meter) {
                        const end = [w.a, w.b].find((x) => x.startsWith('B:'));
                        if (end) setProbe(end);
                        return;
                      }
                      stopSim();
                      setWires((ws) => ws.filter((_, k) => k !== i));
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <path d={dd} fill="none" stroke="transparent" strokeWidth={14} />
                    <path d={dd} fill="none" stroke={wireColor(w)} strokeWidth={4} strokeLinecap="round" />
                    <path d={dd} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={1.2} strokeLinecap="round" />
                  </g>
                );
              })}
              {comps.map(drawComp)}
              {pinHover && (
                <g pointerEvents="none">
                  <rect x={pinHover.x - 70} y={pinHover.top ? pinHover.y - 44 : pinHover.y + 16} width={140} height={24} rx={5} fill="#1A1C21" stroke="#2c2f36" />
                  <text x={pinHover.x} y={pinHover.top ? pinHover.y - 28 : pinHover.y + 32} textAnchor="middle" fontSize={11} fill="#EDEDED">
                    {pinHover.label}
                    {PWM.has(pinHover.name) ? ' · ' + L('ШИМ', 'PWM') : ''}
                    {pinHover.name.startsWith('A') ? ' · ' + L('аналог', 'analog') : ''}
                  </text>
                </g>
              )}
              {from ? (
                <text x={500} y={H - 10} textAnchor="middle" fontSize={13} fill="#F5A524">
                  {L('Теперь нажми на второй конец провода (или на тот же вывод, чтобы отменить)', 'Now tap the other end of the wire (or the same pin to cancel)')}
                </text>
              ) : (
                comps.length > 0 &&
                wires.length === 0 && (
                  <text x={500} y={H - 10} textAnchor="middle" fontSize={13} fill="#8E93A0">
                    {L('Нажми на вывод детали (золотой кружок), потом на гнездо платы', 'Tap a part’s pin (the gold dot), then a board socket')}
                  </text>
                )
              )}
            </svg>
            <Button size="sm" variant="outline" isIconOnly className="absolute top-2 right-2 w-8" aria-label={full ? L('Обычный размер', 'Normal size') : L('На весь экран', 'Full screen')} onPress={() => setFull((f) => !f)}>
              {full ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
          </div>

          {/* run and the inputs of the running circuit */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-3">
            <Button className="text-sm font-medium" onPress={() => runOrStop()}>
              {running ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />} {running ? L('Стоп', 'Stop') : L('Запустить', 'Run')}
            </Button>
            {!running && (
              <Button variant="outline" className="text-sm" onPress={() => runOrStop(true)}>
                🐞 {L('По шагам', 'Step by step')}
              </Button>
            )}
            {mission.solution.length > 0 && (
              <Button variant="outline" className="text-sm" onPress={autoWire}>
                <Wand2 className="w-4 h-4" /> {L('Подключить за меня', 'Wire it for me')}
              </Button>
            )}
            <Button variant="ghost" className="text-sm" onPress={() => (stopSim(), setWires([]), setResult(null))}>
              <RotateCcw className="w-4 h-4" /> {L('Снять провода', 'Clear wires')}
            </Button>
            {mid === 'free' && (
              <Button size="sm" variant={bb ? 'primary' : 'outline'} className="text-xs" onPress={() => (bb && setWires((ws) => ws.filter((w) => !w.a.startsWith('BB:') && !w.b.startsWith('BB:'))), setBb((v) => !v))}>
                ▦ {L('Макетная плата', 'Breadboard')}
              </Button>
            )}
            <Button size="sm" variant={meter ? 'primary' : 'outline'} className="text-xs" onPress={() => (setMeter((m) => !m), setProbe(null))}>
              🔎 {L('Мультиметр', 'Multimeter')}
            </Button>
            {has('joy') && (
              <>
                <label className="flex items-center gap-2 text-xs text-ink-2">
                  {L('Стик X', 'Stick X')}
                  <input type="range" min={0} max={1023} value={inp.joyX} onChange={(e) => setInput({ joyX: Number(e.target.value) })} className="accent-[#3E7BFA]" />
                </label>
                <label className="flex items-center gap-2 text-xs text-ink-2">
                  {L('Стик Y', 'Stick Y')}
                  <input type="range" min={0} max={1023} value={inp.joyY} onChange={(e) => setInput({ joyY: Number(e.target.value) })} className="accent-[#3E7BFA]" />
                </label>
                <Button size="sm" variant={inp.joyPressed ? 'primary' : 'outline'} className="text-xs" onPress={() => setInput({ joyPressed: !inputs.current.joyPressed })}>
                  {inp.joyPressed ? L('Стик нажат', 'Stick pressed') : L('Нажать стик', 'Press the stick')}
                </Button>
              </>
            )}
            {(has('pot') || has('motor')) && (
              <label className="flex items-center gap-2 text-xs text-ink-2">
                {L('Ручка', 'Knob')}
                <input type="range" min={0} max={1023} value={inp.knob} onChange={(e) => setInput({ knob: Number(e.target.value) })} className="accent-[#12A594]" />
                <span className="font-mono text-ink w-10">{inp.knob}</span>
              </label>
            )}
            {has('ldr') && (
              <label className="flex items-center gap-2 text-xs text-ink-2">
                {L('Свет', 'Light')}
                <input type="range" min={0} max={1023} value={inp.light} onChange={(e) => setInput({ light: Number(e.target.value) })} className="accent-[#F5A524]" />
                <span className="font-mono text-ink w-10">{inp.light}</span>
              </label>
            )}
            {has('sonar') && (
              <label className="flex items-center gap-2 text-xs text-ink-2">
                {L('Рука перед дальномером', 'Hand in front')}
                <input type="range" min={3} max={200} value={inp.hand} onChange={(e) => setInput({ hand: Number(e.target.value) })} className="accent-[#12A594]" />
                <span className="font-mono text-ink w-14">
                  {inp.hand} {L('см', 'cm')}
                </span>
              </label>
            )}
            {has('dht') && (
              <label className="flex items-center gap-2 text-xs text-ink-2">
                {L('Температура', 'Temperature')}
                <input type="range" min={0} max={50} value={inp.temp} onChange={(e) => setInput({ temp: Number(e.target.value) })} className="accent-[#E5484D]" />
                <span className="font-mono text-ink w-10">{inp.temp}°</span>
              </label>
            )}
            {has('ir') && (
              <div className="flex items-center gap-1 flex-wrap">
                <span className="text-xs text-ink-3">{L('Пульт', 'Remote')}</span>
                {[['up', '▲'], ['down', '▼'], ['left', '◀'], ['right', '▶'], ['ok', 'OK'], ['1', '1'], ['2', '2'], ['3', '3']].map(([k, label]) => (
                  <Button key={k} size="sm" variant={inp.irKey === k ? 'primary' : 'outline'} className="text-xs min-w-9 px-2" onPress={() => setInput({ irKey: k })}>
                    {label}
                  </Button>
                ))}
              </div>
            )}
            {has('mpu') && (
              <>
                <label className="flex items-center gap-2 text-xs text-ink-2">
                  {L('Наклон X', 'Tilt X')} <input type="range" min={-60} max={60} value={inp.tiltX} onChange={(e) => setInput({ tiltX: Number(e.target.value) })} className="accent-[#3E7BFA]" /> <span className="font-mono w-9">{inp.tiltX}°</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-ink-2">
                  {L('Наклон Y', 'Tilt Y')} <input type="range" min={-60} max={60} value={inp.tiltY} onChange={(e) => setInput({ tiltY: Number(e.target.value) })} className="accent-[#3E7BFA]" /> <span className="font-mono w-9">{inp.tiltY}°</span>
                </label>
              </>
            )}
            {has('pir') && (
              <Button size="sm" variant={inp.motion ? 'primary' : 'outline'} className="text-xs" onPress={() => setInput({ motion: !inputs.current.motion })}>
                <Hand className="w-3.5 h-3.5" /> {inp.motion ? L('Движение есть', 'Motion!') : L('Помахать рукой', 'Wave a hand')}
              </Button>
            )}
          </div>
          {meter && <Multimeter lang={lang} pin={probe} reading={probe ? measure(probe, s, an, inp) : null} t={s?.st.t ?? 0} />}
          {meter && <p className="-mt-1 text-xs text-ink-3">{L('Пока мультиметр включён, нажатие на гнездо платы ставит туда щуп, а не провод. Запусти схему и посмотри, как меняется напряжение.', 'While the multimeter is on, tapping a board socket puts the probe there instead of a wire. Run the circuit and watch the voltage change.')}</p>}
          {live && s!.debug && (
            <DebugBar
              lang={lang}
              line={s!.st.line}
              vars={s!.vars}
              waiting={s!.waitStep}
              onStep={() => (s!.stepLine(), setFrame((f) => f + 1))}
              onResume={() => (s!.resume(), setFrame((f) => f + 1))}
            />
          )}
          {(result || an.short) && (
            <div className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${result?.ok && !an.short ? 'border-[#12A594] bg-[#12A594]/10' : 'border-[#E5484D] bg-[#E5484D]/10'} text-ink`}>
              {result?.ok && !an.short ? <CircleCheck className="w-4 h-4 mt-0.5 text-[#12A594] shrink-0" /> : <CircleX className="w-4 h-4 mt-0.5 text-[#E5484D] shrink-0" />}
              {an.short ? L('Короткое замыкание: питание соединено с GND! Удали этот провод.', 'Short circuit: power is joined to GND! Delete that wire.') : result?.text}
            </div>
          )}

          {/* the program */}
          <div className="grid lg:grid-cols-[1fr_260px] gap-3">
            <div className="rounded-xl border border-line overflow-hidden flex flex-col">
              <div className="flex flex-wrap items-center gap-1 bg-[#14161C] px-2 py-1.5">
                <Button size="sm" variant={codeTab === 'py' ? 'secondary' : 'ghost'} className="text-xs text-[#D5D7DD]" onPress={() => setCodeTab('py')}>
                  <Code2 className="w-3.5 h-3.5" /> {L('Программа (Python)', 'Program (Python)')}
                </Button>
                <Button size="sm" variant={codeTab === 'cpp' ? 'secondary' : 'ghost'} className="text-xs text-[#D5D7DD]" onPress={() => setCodeTab('cpp')}>
                  {L('То же на Arduino C++', 'The same in Arduino C++')}
                </Button>
                <span className="flex-1" />
                <Button size="sm" variant={real ? 'secondary' : 'ghost'} className="text-xs text-[#9EF0E2]" onPress={() => setReal((r) => !r)}>
                  <Usb className="w-3.5 h-3.5" /> {L('На настоящую плату', 'To a real board')}
                </Button>
                {custom && codeTab === 'py' && (
                  <Button size="sm" variant="ghost" className="text-xs text-[#D5D7DD]" onPress={() => (setCustom(false), setCode(auto.py))}>
                    <Wand2 className="w-3.5 h-3.5" /> {L('Авто по схеме', 'Auto from circuit')}
                  </Button>
                )}
              </div>
              {codeTab === 'py' ? (
                <div className="flex bg-[#0E1016] h-[300px]">
                  <div ref={gutter} aria-hidden className="shrink-0 overflow-hidden py-2 text-right font-mono text-[12.5px] leading-[19px] bg-[#0A0C11] border-r border-[#1E222C] select-none">
                    {Array.from({ length: lines }, (_, i) => (
                      <div key={i} className={`px-2 ${i + 1 === errLine ? 'bg-[#E5484D]/30 text-[#FF8F93]' : live && i + 1 === s!.st.line ? 'bg-[#12A594]/30 text-[#9EF0E2]' : 'text-[#4A5060]'}`}>
                        {i + 1}
                      </div>
                    ))}
                    <div className="h-10" />
                  </div>
                  <textarea
                    value={code}
                    spellCheck={false}
                    translate="no"
                    aria-label={L('Программа на Python', 'Python program')}
                    onChange={(e) => {
                      setCode(e.target.value);
                      setCustom(true);
                      if (mid === 'free') save('bench-free-code', e.target.value);
                    }}
                    onKeyDown={(e) => {
                      const el = e.currentTarget;
                      const { selectionStart: a, selectionEnd: b, value } = el;
                      const put = (text: string) => {
                        setCode(value.slice(0, a) + text + value.slice(b));
                        setCustom(true);
                        requestAnimationFrame(() => (el.selectionStart = el.selectionEnd = a + text.length));
                      };
                      if (e.key === 'Tab') {
                        e.preventDefault();
                        put('    ');
                      } else if (e.key === 'Enter') {
                        e.preventDefault();
                        const ls = value.lastIndexOf('\n', a - 1) + 1;
                        const cur = value.slice(ls, a);
                        put('\n' + cur.match(/^ */)![0] + (/:\s*(#.*)?$/.test(cur) ? '    ' : ''));
                      }
                    }}
                    onScroll={(e) => {
                      if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
                    }}
                    className="flex-1 min-w-0 resize-none bg-transparent py-2 px-3 font-mono text-[12.5px] leading-[19px] text-[#E6E9F2] outline-none whitespace-pre overflow-auto caret-[#2BC4AE]"
                  />
                </div>
              ) : (
                <pre translate="no" data-no-ky className="bg-[#0E1016] p-3 h-[300px] overflow-auto font-mono text-[12px] leading-[18px] text-[#E6E9F2] whitespace-pre">
                  {auto.cpp}
                </pre>
              )}
            </div>
            <div className="rounded-xl border border-line overflow-hidden flex flex-col">
              <div className="flex items-center gap-2 bg-[#14161C] px-3.5 py-1.5 text-[13px] text-[#D5D7DD]">
                <span className="flex-1">{L('Монитор порта', 'Serial monitor')}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs text-[#9EF0E2] h-7"
                  onPress={() =>
                    askMentor({
                      lang,
                      where: L(`Верстак с Arduino Uno, миссия «${mission.name.ru}». Детали: ${comps.map((c) => `${COMP[c.type].name.ru} (${an.valid[c.id] ? 'подключена верно' : 'подключена не до конца'})`).join(', ') || 'нет'}.`, `Arduino Uno workbench, mission “${mission.name.en}”. Parts: ${comps.map((c) => `${COMP[c.type].name.en} (${an.valid[c.id] ? 'wired right' : 'not fully wired'})`).join(', ') || 'none'}.`),
                      code,
                      error: s?.st.err ? `${s.st.err.line ? L(`строка ${s.st.err.line}: `, `line ${s.st.err.line}: `) : ''}${s.st.err.msg}` : null,
                      extra: (s?.st.serial ?? []).filter((l) => l.startsWith('⚠')).join(' | '),
                    })
                  }
                >
                  ✨ {L('Спросить наставника', 'Ask the mentor')}
                </Button>
              </div>
              <div ref={con} data-no-ky className="flex-1 min-h-[140px] max-h-[300px] overflow-y-auto bg-[#0A0C11] p-3 font-mono text-[12px] leading-[18px] text-[#9EF0E2]">
                {(s?.st.serial ?? []).slice(-60).map((l, i) => (
                  <div key={i} className={l.startsWith('⚠') ? 'text-[#F5C36B]' : ''}>
                    {l}
                  </div>
                ))}
                {s?.st.err && (
                  <div className="text-[#FF8F93]">
                    {s.st.err.line ? L(`Строка ${s.st.err.line}: `, `Line ${s.st.err.line}: `) : ''}
                    {s.st.err.msg}
                  </div>
                )}
                {s?.st.err && explainError(s.st.err.msg, lang) && <div className="mt-1 font-sans text-[12.5px] leading-relaxed text-[#D5D7DD]">💡 {explainError(s.st.err.msg, lang)}</div>}
                {s?.st.status === 'done' && <div className="text-[#8E93A0]">{L('— программа закончилась —', '— the program ended —')}</div>}
              </div>
            </div>
          </div>
          {real && (
            <Suspense fallback={null}>
              <RealBoardPanel lang={lang} code={code} />
            </Suspense>
          )}
          <div className="rounded-xl border border-line bg-surface p-3">
            <div className="text-xs font-medium text-ink-2 mb-2">{L('Команды платы (Python, как в Arduino)', 'Board commands (Python, Arduino style)')}</div>
            <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1">
              {API.map((a) => (
                <div key={a.sig} className="text-xs leading-relaxed min-w-0">
                  <code data-no-ky className="font-mono text-[#12A594]">{a.sig}</code> <span className="text-ink-2">— {lang === 'ru' ? a.ru : a.en}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 border-t border-line pt-2 text-xs text-ink-2 leading-relaxed">
              {L('Константы: HIGH, LOW, OUTPUT, INPUT, INPUT_PULLUP, A0–A5, LED_BUILTIN. Цикл «навсегда» — while True:. Вкладка «Arduino C++» показывает тот же скетч для настоящей платы.', 'Constants: HIGH, LOW, OUTPUT, INPUT, INPUT_PULLUP, A0–A5, LED_BUILTIN. A forever loop is while True:. The Arduino C++ tab shows the same sketch for a real board.')}
            </p>
          </div>
        </div>

        {/* the mission and the checks */}
        <aside className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
          <div className="text-xs font-medium text-accent">{mission.name[lang]}</div>
          <p className="-mt-1 text-[14.5px] leading-relaxed text-ink font-medium">{mission.goal[lang]}</p>
          <p className="text-[13px] leading-relaxed text-ink-2">{mission.idea[lang]}</p>
          <ol className="flex flex-col gap-1.5">
            {mission.steps.map((st, i) => (
              <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink">
                <span className="shrink-0 w-5 h-5 rounded-full bg-[#12A594] text-white text-[11px] font-semibold flex items-center justify-center">{i + 1}</span>
                {st[lang]}
              </li>
            ))}
          </ol>
          {mid === 'free' && (
            <div className="border-t border-line pt-3 flex flex-col gap-2">
              <span className="text-xs font-medium text-ink-2">{L('Плата', 'Board')}</span>
              <div className="flex flex-wrap gap-1.5">
                {BENCH_BOARDS.map((b) => (
                  <Button
                    key={b}
                    size="sm"
                    variant={board === b ? 'primary' : 'outline'}
                    className="text-xs"
                    onPress={() => {
                      if (b === board) return;
                      stopSim();
                      setWires([]);
                      setBoard(b);
                    }}
                  >
                    {benchTitle(b)}
                  </Button>
                ))}
              </div>
              {board === 'esp32' && <p className="text-[11.5px] leading-snug text-ink-3">{L('У ESP32 логика 3,3 В, питание модулей — VIN (5 В от USB) или 3V3, I²C — D21/D22, аналоговые входы — D32–D39. В программе номер вывода = номер GPIO.', 'The ESP32 has 3.3 V logic; modules take power from VIN (5 V from USB) or 3V3, I²C is D21/D22, analog inputs are D32–D39. In a program the pin number is the GPIO number.')}</p>}
              {board === 'nano' && <p className="text-[11.5px] leading-snug text-ink-3">{L('Nano — та же Uno, только меньше: те же номера выводов, плюс аналоговые A6 и A7 (они только читают напряжение).', 'The Nano is an Uno made smaller: the same pin numbers, plus analog A6 and A7 (they only read a voltage).')}</p>}
            </div>
          )}
          {mid === 'free' && (
            <div className="border-t border-line pt-3 flex flex-col gap-2">
              <span className="text-xs font-medium text-ink-2">{L('Мои проекты', 'My projects')}</span>
              <div className="flex gap-1.5">
                <input value={pname} onChange={(e) => setPname(e.target.value)} placeholder={L('Название', 'Name')} className="flex-1 min-w-0 h-8 rounded-lg border border-line bg-surface px-2.5 text-[13px] text-ink outline-none focus:border-accent" />
                <Button size="sm" variant="outline" className="text-xs" isDisabled={!comps.length} onPress={saveHere}>
                  {L('Сохранить', 'Save')}
                </Button>
              </div>
              <Button size="sm" variant="outline" className="text-xs" isDisabled={!comps.length} onPress={share}>
                <Share2 className="w-3.5 h-3.5" /> {L('Поделиться ссылкой', 'Share a link')}
              </Button>
              <Button size="sm" variant={buy ? 'secondary' : 'ghost'} className="text-xs" isDisabled={!comps.length} onPress={() => setBuy((b) => !b)}>
                🛒 {L('Что купить для этой схемы', 'What to buy for this circuit')}
              </Button>
              {buy && comps.length > 0 && <BuyList lang={lang} rows={rowsFromBench(board, comps.map((c) => c.type), lang)} />}
              {saved.length > 0 && (
                <ul className="flex flex-col gap-1 max-h-[160px] overflow-y-auto">
                  {saved.map((p) => (
                    <li key={p.name} className="flex items-center gap-1.5 text-[13px]">
                      <button type="button" className="flex-1 min-w-0 truncate text-left text-ink hover:text-accent" onClick={() => openProject(loadSaved(p), L(`Открыт проект «${p.name}».`, `Opened “${p.name}”.`))}>
                        {p.name}
                      </button>
                      <span className="text-[11px] text-ink-3">{new Date(p.at).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short' })}</span>
                      <button type="button" aria-label={L('Удалить', 'Delete')} className="text-ink-3 hover:text-ink" onClick={() => (deleteSaved(p.name), setSaved(listSaved()))}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {mid === 'free' && (
            <div className="border-t border-line pt-3 flex flex-col gap-2">
              <span className="text-xs font-medium text-ink-2">{L('Добавить на верстак', 'Add to the bench')}</span>
              {(['in', 'out', 'motion'] as const).map((g) => (
                <div key={g} className="flex flex-col gap-1">
                  <span className="text-[11px] uppercase tracking-wide text-ink-3">{g === 'in' ? L('Входы и датчики', 'Inputs and sensors') : g === 'out' ? L('Выходы', 'Outputs') : L('Движение', 'Motion')}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(COMP) as CompType[])
                      .filter((k) => COMP[k].group === g)
                      .map((k) => (
                        <Button key={k} size="sm" variant="outline" className="text-xs" onPress={() => addPart(k)}>
                          <Plus className="w-3.5 h-3.5" /> {COMP[k].name[lang]}
                        </Button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="border-t border-line pt-3 flex flex-col gap-2.5">
            <span className="text-xs font-medium text-ink-2">{L('Проверка соединений', 'Connection check')}</span>
            {comps.length === 0 && <span className="text-xs text-ink-3">{L('Деталей пока нет — добавь их выше.', 'No parts yet: add some above.')}</span>}
            {comps.map((c) => (
              <div key={c.id} className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
                  {an.valid[c.id] ? <CircleCheck className="w-3.5 h-3.5 text-[#12A594]" /> : <span className="w-3.5 h-3.5 rounded-full border border-ink-3 inline-block" />}
                  {COMP[c.type].name[lang]}
                  {mid === 'free' && (
                    <button type="button" aria-label={L('Удалить', 'Delete')} className="ml-auto text-ink-3 hover:text-ink" onClick={() => removePart(c.id)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </span>
                {!an.valid[c.id] && <span className="text-[11.5px] leading-snug text-ink-3">{COMP[c.type].hint[lang]}</span>}
                {an.checks[c.id]?.map((k, i) => (
                  <span key={i} className={`flex items-center gap-1.5 text-xs pl-5 ${k.ok ? 'text-[#30A46C]' : 'text-ink-3'}`}>
                    {k.ok ? '✓' : '·'} {k.text}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <p className="border-t border-line pt-3 text-xs text-ink-2 leading-relaxed">
            {L('Цвет провода — тип вывода: красный — питание, серый — GND, синий — цифровой, зелёный — аналоговый, фиолетовый — шина. Наведи на гнездо платы, чтобы увидеть, умеет ли оно ШИМ.', 'Wire colour shows the pin type: red power, grey GND, blue digital, green analog, purple bus. Hover a board socket to see whether it can do PWM.')}
          </p>
        </aside>
      </div>
    </div>
  );
};

export default Workbench;
