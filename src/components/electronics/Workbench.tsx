import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import { CircleCheck, CircleX, Maximize2, Minimize2, Play, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import { progress } from '../../lib/progress';
import { BOARDS } from './data/boards';
import type { PinKind, T2 } from './types';

type Lang = 'ru' | 'en';
type CompType = 'led' | 'button' | 'pot' | 'servo' | 'sonar' | 'buzzer';
type Comp = { id: string; type: CompType; x: number; y: number };
type Wire = { a: string; b: string };
const t = (ru: string, en: string): T2 => ({ ru, en });

/* ---------- the Uno on the bench, laid out from the same header data as its 3D model ---------- */

const S = 52; // px per cm
const BX = 30;
const BY = 170;
const UNO = BOARDS.find((b) => b.id === 'uno')!;
const BW = UNO.model.pcb!.w * S;
const BD = UNO.model.pcb!.d * S;
type BoardPin = { id: string; name: string; label: string; kind: PinKind; x: number; y: number; top: boolean };
const canon = (n: string) => n.replace('~', '').replace('TX→1', 'D1').replace('RX←0', 'D0');
const BOARD_PINS: BoardPin[] = UNO.model.headers
  .filter((h) => h.style === 'female')
  .flatMap((h) =>
    h.pins.map((p, i) => {
      const x = h.x + (i - (h.pins.length - 1) / 2) * 0.254;
      return { id: '', name: canon(p[0]), label: p[0], kind: p[1], x: BX + (x + UNO.model.pcb!.w / 2) * S, y: BY + (h.z + UNO.model.pcb!.d / 2) * S, top: h.z < 0 };
    }),
  )
  .filter((p) => p.kind !== 'nc')
  .map((p, i) => ({ ...p, id: `B:${p.name}#${i}` }));
/** the board pin name behind a node id like B:GND#3 */
const pinName = (id: string) => id.slice(2).split('#')[0];
const PWM = new Set(['D3', 'D5', 'D6', 'D9', 'D10', 'D11']);
const isDigital = (n: string) => /^D\d+$/.test(n) || /^A\d$/.test(n);
const isAnalog = (n: string) => /^A\d$/.test(n);
const isGnd = (n: string) => n === 'GND';
const isPower = (n: string) => n === '5V' || n === '3.3V' || n === 'Vin' || n === 'IOREF';

/* ---------- parts for the bench ---------- */

const COMP: Record<CompType, { name: T2; w: number; h: number; pins: { id: string; label: string; x: number }[] }> = {
  led: { name: t('Светодиод + резистор', 'LED + resistor'), w: 70, h: 110, pins: [{ id: 'a', label: '+', x: 22 }, { id: 'k', label: '−', x: 48 }] },
  button: { name: t('Кнопка', 'Button'), w: 80, h: 80, pins: [{ id: '1', label: '1', x: 22 }, { id: '2', label: '2', x: 58 }] },
  pot: { name: t('Потенциометр', 'Potentiometer'), w: 90, h: 100, pins: [{ id: 'v', label: '5V', x: 20 }, { id: 'w', label: 'OUT', x: 45 }, { id: 'g', label: 'GND', x: 70 }] },
  servo: { name: t('Сервопривод SG90', 'SG90 servo'), w: 110, h: 110, pins: [{ id: 'g', label: 'GND', x: 30 }, { id: 'v', label: '5V', x: 55 }, { id: 's', label: 'SIG', x: 80 }] },
  sonar: { name: t('Дальномер HC-SR04', 'HC-SR04 rangefinder'), w: 150, h: 90, pins: [{ id: 'v', label: 'VCC', x: 38 }, { id: 't', label: 'Trig', x: 63 }, { id: 'e', label: 'Echo', x: 88 }, { id: 'g', label: 'GND', x: 113 }] },
  buzzer: { name: t('Пищалка', 'Buzzer'), w: 80, h: 90, pins: [{ id: 'p', label: '+', x: 28 }, { id: 'n', label: '−', x: 52 }] },
};
const PIN_Y = (type: CompType) => COMP[type].h;

interface Mission {
  id: string;
  name: T2;
  goal: T2;
  steps: T2[];
  parts: CompType[];
}
const MISSIONS: Mission[] = [
  {
    id: 'blink',
    name: t('Мигалка', 'Blink'),
    goal: t('Подключи светодиод к цифровому выводу и заставь его мигать.', 'Wire an LED to a digital pin and make it blink.'),
    steps: [t('Нажми на «+» светодиода, потом на вывод D13 платы.', 'Tap the LED’s “+”, then pin D13 on the board.'), t('Соедини «−» светодиода с любым GND.', 'Join the LED’s “−” to any GND.'), t('Нажми «Запустить».', 'Press Run.')],
    parts: ['led'],
  },
  {
    id: 'button',
    name: t('Кнопка', 'Button'),
    goal: t('Светодиод горит, пока нажата кнопка.', 'The LED is on while the button is held.'),
    steps: [t('Кнопка: один вывод на D2, другой на GND (внутренний подтягивающий резистор сделает остальное).', 'Button: one leg to D2, the other to GND (the internal pull-up does the rest).'), t('Светодиод: «+» на любой цифровой, «−» на GND.', 'LED: “+” to any digital pin, “−” to GND.'), t('Запусти и нажимай кнопку на верстаке.', 'Run it and press the button on the bench.')],
    parts: ['button', 'led'],
  },
  {
    id: 'dimmer',
    name: t('Диммер', 'Dimmer'),
    goal: t('Ручка потенциометра плавно меняет яркость светодиода.', 'The potentiometer knob dims the LED smoothly.'),
    steps: [t('Потенциометр: края на 5V и GND, средний (OUT) на A0.', 'Potentiometer: ends to 5V and GND, the middle (OUT) to A0.'), t('Светодиод — на вывод с ШИМ (~3, 5, 6, 9, 10, 11).', 'The LED goes on a PWM pin (~3, 5, 6, 9, 10, 11).'), t('Запусти и крути ручку.', 'Run it and turn the knob.')],
    parts: ['pot', 'led'],
  },
  {
    id: 'servo',
    name: t('Сервопривод', 'Servo'),
    goal: t('Подключи сервопривод, и он закачает рычагом.', 'Wire up the servo and it will sweep its horn.'),
    steps: [t('GND → GND, 5V → 5V.', 'GND → GND, 5V → 5V.'), t('SIG → цифровой вывод, лучше D9.', 'SIG → a digital pin, D9 is best.'), t('Добавь потенциометр на A0 — и рычаг будет следовать за ручкой.', 'Add a potentiometer on A0 and the horn will follow the knob.')],
    parts: ['servo'],
  },
  {
    id: 'parking',
    name: t('Парктроник', 'Parking sensor'),
    goal: t('Чем ближе препятствие, тем чаще пищит пищалка.', 'The closer the obstacle, the faster the beeps.'),
    steps: [t('Дальномер: VCC → 5V, GND → GND, Trig и Echo — на два цифровых вывода.', 'Rangefinder: VCC → 5V, GND → GND, Trig and Echo to two digital pins.'), t('Пищалка: «+» на цифровой, «−» на GND.', 'Buzzer: “+” to a digital pin, “−” to GND.'), t('Запусти и двигай «руку» перед датчиком.', 'Run it and move the “hand” in front of the sensor.')],
    parts: ['sonar', 'buzzer'],
  },
  {
    id: 'free',
    name: t('Свободная сборка', 'Free build'),
    goal: t('Добавляй любые детали и соединяй как хочешь. Верстак сам напишет скетч под твою схему.', 'Add any parts and wire them however you like. The bench writes a sketch for your circuit.'),
    steps: [t('«+ Деталь» добавляет компонент; детали можно перетаскивать.', '“+ Part” adds a component; parts can be dragged.'), t('Нажми на провод, чтобы удалить его.', 'Tap a wire to delete it.')],
    parts: [],
  },
];

const layout = (types: CompType[]): Comp[] => {
  const out: Comp[] = [];
  let x = 450;
  let y = 60;
  types.forEach((type, i) => {
    const c = COMP[type];
    if (x + c.w > 980) {
      x = 450;
      y += 250;
    }
    out.push({ id: `${type}${i}`, type, x, y });
    x += c.w + 70;
  });
  return out;
};

/* ---------- checking the wiring ---------- */

type Check = { ok: boolean; text: string };
interface Analysis {
  /** the board pin each component pin is wired to */
  at: Record<string, string | undefined>;
  short: boolean;
  checks: Record<string, Check[]>;
  valid: Record<string, boolean>;
}

function analyse(comps: Comp[], wires: Wire[], lang: Lang): Analysis {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  // nets: union-find over every node; all GND pins are one net
  const parent = new Map<string, string>();
  const find = (a: string): string => {
    if (!parent.has(a)) parent.set(a, a);
    const p = parent.get(a)!;
    if (p === a) return a;
    const r = find(p);
    parent.set(a, r);
    return r;
  };
  const union = (a: string, b: string) => parent.set(find(a), find(b));
  wires.forEach((w) => union(w.a, w.b));
  // pins with the same name (the three GNDs) are one net
  [...parent.keys()].filter((k) => k.startsWith('B:')).forEach((k) => union(k, `net:${pinName(k)}`));
  const nets = new Map<string, Set<string>>();
  [...parent.keys()].forEach((k) => {
    const r = find(k);
    if (!nets.has(r)) nets.set(r, new Set());
    nets.get(r)!.add(k);
  });
  let short = false;
  nets.forEach((s) => {
    const names = [...s].filter((x) => x.startsWith('B:')).map(pinName);
    if (names.some(isGnd) && names.some(isPower)) short = true;
    if (new Set(names.filter(isPower)).size > 1) short = true;
  });
  const at: Analysis['at'] = {};
  comps.forEach((c) =>
    COMP[c.type].pins.forEach((p) => {
      const id = `${c.id}:${p.id}`;
      const s = parent.has(id) ? nets.get(find(id)) : undefined;
      const b = s && [...s].find((x) => x.startsWith('B:'));
      at[id] = b ? pinName(b) : undefined;
    }),
  );
  const checks: Analysis['checks'] = {};
  const valid: Analysis['valid'] = {};
  const need = (cond: boolean, okText: string, badText: string): Check => ({ ok: cond, text: cond ? okText : badText });
  comps.forEach((c) => {
    const g = (pid: string) => at[`${c.id}:${pid}`];
    let list: Check[] = [];
    switch (c.type) {
      case 'led':
        list = [need(!!g('a') && isDigital(g('a')!), L(`«+» на ${g('a')}`, `“+” on ${g('a')}`), L('«+» — на цифровой вывод', '“+” to a digital pin')), need(g('k') === 'GND', L('«−» на GND', '“−” on GND'), L('«−» — на GND', '“−” to GND'))];
        break;
      case 'buzzer':
        list = [need(!!g('p') && isDigital(g('p')!), L(`«+» на ${g('p')}`, `“+” on ${g('p')}`), L('«+» — на цифровой вывод', '“+” to a digital pin')), need(g('n') === 'GND', L('«−» на GND', '“−” on GND'), L('«−» — на GND', '“−” to GND'))];
        break;
      case 'button': {
        const a = g('1');
        const b = g('2');
        const sig = a && isDigital(a) ? a : b && isDigital(b) ? b : undefined;
        list = [need(!!sig, L(`сигнал на ${sig}`, `signal on ${sig}`), L('один вывод — на цифровой', 'one leg to a digital pin')), need(a === 'GND' || b === 'GND', L('второй на GND', 'the other on GND'), L('второй — на GND', 'the other to GND'))];
        break;
      }
      case 'pot': {
        const ends = [g('v'), g('g')];
        list = [need(ends.includes('5V') && ends.includes('GND'), L('края на 5V и GND', 'ends on 5V and GND'), L('крайние выводы — на 5V и GND', 'the outer legs to 5V and GND')), need(!!g('w') && isAnalog(g('w')!), L(`OUT на ${g('w')}`, `OUT on ${g('w')}`), L('OUT — на аналоговый A0–A5', 'OUT to an analog pin A0–A5'))];
        break;
      }
      case 'servo':
        list = [need(g('g') === 'GND', 'GND ✓', L('GND — на GND', 'GND to GND')), need(g('v') === '5V', '5V ✓', L('питание — на 5V', 'power to 5V')), need(!!g('s') && isDigital(g('s')!), L(`SIG на ${g('s')}`, `SIG on ${g('s')}`), L('SIG — на цифровой вывод', 'SIG to a digital pin'))];
        break;
      case 'sonar':
        list = [
          need(g('v') === '5V', 'VCC → 5V', L('VCC — на 5V', 'VCC to 5V')),
          need(g('g') === 'GND', 'GND ✓', L('GND — на GND', 'GND to GND')),
          need(!!g('t') && isDigital(g('t')!), L(`Trig на ${g('t')}`, `Trig on ${g('t')}`), L('Trig — на цифровой', 'Trig to a digital pin')),
          need(!!g('e') && isDigital(g('e')!) && g('e') !== g('t'), L(`Echo на ${g('e')}`, `Echo on ${g('e')}`), L('Echo — на другой цифровой', 'Echo to another digital pin')),
        ];
        break;
    }
    checks[c.id] = list;
    valid[c.id] = list.every((x) => x.ok);
  });
  return { at, short, checks, valid };
}

/* ---------- a sketch written from the circuit ---------- */

function sketch(comps: Comp[], an: Analysis, lang: Lang) {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const ok = comps.filter((c) => an.valid[c.id]);
  if (!ok.length) return L('// Подключи детали — и здесь появится скетч для твоей схемы.', '// Wire up some parts and a sketch for your circuit appears here.');
  const pin = (c: Comp, p: string) => {
    const n = an.at[`${c.id}:${p}`]!;
    return n.startsWith('D') ? n.slice(1) : n;
  };
  const head: string[] = [];
  const setup: string[] = [];
  const loop: string[] = [];
  const first = (type: CompType) => ok.find((c) => c.type === type);
  const led = first('led');
  const btn = first('button');
  const pot = first('pot');
  const servo = first('servo');
  const sonar = first('sonar');
  const buzz = first('buzzer');
  if (servo) head.push('#include <Servo.h>', 'Servo servo;');
  if (led) (head.push(`const int LED = ${pin(led, 'a')};`), setup.push('  pinMode(LED, OUTPUT);'));
  if (btn) {
    const a = an.at[`${btn.id}:1`];
    head.push(`const int BTN = ${pin(btn, a && isDigital(a) ? '1' : '2')};`);
    setup.push(`  pinMode(BTN, INPUT_PULLUP);   // ${L('нажата = LOW', 'pressed = LOW')}`);
  }
  if (pot) head.push(`const int POT = ${pin(pot, 'w')};`);
  if (servo) setup.push(`  servo.attach(${pin(servo, 's')});`);
  if (sonar) (head.push(`const int TRIG = ${pin(sonar, 't')}, ECHO = ${pin(sonar, 'e')};`), setup.push('  pinMode(TRIG, OUTPUT);', '  pinMode(ECHO, INPUT);'));
  if (buzz) head.push(`const int BUZZ = ${pin(buzz, 'p')};`);
  setup.push('  Serial.begin(9600);');
  if (pot) loop.push('  int knob = analogRead(POT);          // 0…1023');
  if (sonar)
    loop.push(
      '  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);',
      '  float cm = pulseIn(ECHO, HIGH, 30000) * 0.0343 / 2;',
      `  Serial.println(cm);                    // ${L('расстояние, см', 'distance, cm')}`,
    );
  if (btn && led) loop.push(`  digitalWrite(LED, digitalRead(BTN) == LOW);   // ${L('нажата — горит', 'held: on')}`);
  else if (pot && led && PWM.has(an.at[`${led.id}:a`]!)) loop.push(`  analogWrite(LED, knob / 4);            // ${L('0…255: яркость', '0…255: brightness')}`);
  else if (led && !btn) loop.push('  digitalWrite(LED, (millis() / 500) % 2);   // ' + L('мигаем раз в секунду', 'blink once a second'));
  if (btn && !led) loop.push('  Serial.println(digitalRead(BTN) == LOW ? "pressed" : "released");');
  if (servo) loop.push(pot ? '  servo.write(map(knob, 0, 1023, 0, 180));' : '  servo.write(90 + 80 * sin(millis() / 600.0));   // ' + L('качаем', 'sweep'));
  if (buzz) loop.push(sonar ? `  if (cm < 100) { tone(BUZZ, 1000, 40); delay(cm * 6); }   // ${L('ближе — чаще', 'closer: faster')}` : '  tone(BUZZ, 880, 100); delay(900);');
  if (pot && !led && !servo) loop.push('  Serial.println(knob);');
  loop.push('  delay(20);');
  return [...head, '', 'void setup() {', ...setup, '}', '', 'void loop() {', ...loop, '}'].join('\n');
}

/* ---------- drawing ---------- */

const WIRE_COLORS: Record<string, string> = { power: '#E5484D', gnd: '#5B6170', analog: '#30A46C', digital: '#3E7BFA', bus: '#A35BE0', ctrl: '#F5A524' };

export const Workbench: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [mid, setMid] = useState('blink');
  const mission = MISSIONS.find((m) => m.id === mid)!;
  const [comps, setComps] = useState<Comp[]>(() => layout(MISSIONS[0].parts));
  const [wires, setWires] = useState<Wire[]>([]);
  const [from, setFrom] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [knob, setKnob] = useState(600);
  const [hand, setHand] = useState(60);
  const [serial, setSerial] = useState<string[]>([]);
  const [full, setFull] = useState(false);
  const [hoverPin, setHoverPin] = useState<string | null>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const an = useMemo(() => analyse(comps, wires, lang), [comps, wires, lang]);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const pick = (id: string) => {
    const m = MISSIONS.find((x) => x.id === id)!;
    setMid(id);
    setComps(layout(m.parts));
    setWires([]);
    setFrom(null);
    setRunning(false);
    setResult(null);
    setSerial([]);
  };

  // the simulation clock
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let raf = 0;
    const tick = () => {
      setTime((performance.now() - start) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const ok = (type: CompType) => comps.find((c) => c.type === type && an.valid[c.id]);
  const led = ok('led');
  const btn = ok('button');
  const pot = ok('pot');
  const servo = ok('servo');
  const sonar = ok('sonar');
  const buzz = ok('buzzer');
  // what the circuit does right now
  const ledOn = running && led ? (btn ? (pressed ? 1 : 0) : pot && PWM.has(an.at[`${led.id}:a`]!) ? knob / 1023 : Math.floor(time * 2) % 2 ? 0 : 1) : 0;
  const servoAngle = running && servo ? (pot ? (knob / 1023) * 180 : 90 + 80 * Math.sin(time / 0.6)) : 90;
  const beepPeriod = sonar ? (hand < 100 ? Math.max(0.08, hand * 0.006 + 0.04) : Infinity) : 1;
  const beeping = running && buzz && beepPeriod !== Infinity && time % beepPeriod < 0.05;

  // the serial monitor
  const lastLog = useRef(0);
  useEffect(() => {
    if (!running || time - lastLog.current < 0.25) return;
    lastLog.current = time;
    const lines: string[] = [];
    if (sonar) lines.push(`${hand.toFixed(1)}`);
    else if (pot && !led && !servo) lines.push(String(knob));
    else if (btn && !led) lines.push(pressed ? 'pressed' : 'released');
    if (lines.length) setSerial((s) => [...s, ...lines].slice(-40));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time]);

  const run = () => {
    if (running) {
      setRunning(false);
      return;
    }
    lastLog.current = 0;
    setSerial([]);
    if (an.short) {
      setResult({ ok: false, text: L('Короткое замыкание: питание соединено с GND! Плата бы перегрелась. Убери этот провод.', 'Short circuit: power is joined to GND! The board would overheat. Remove that wire.') });
      return;
    }
    const need = mission.parts;
    const missing = need.filter((type) => !comps.some((c) => c.type === type && an.valid[c.id]));
    if (mid !== 'free' && missing.length) {
      setResult({ ok: false, text: L(`Не всё подключено: ${missing.map((m) => COMP[m].name.ru).join(', ')}. Смотри подсказки у деталей.`, `Not everything is wired: ${missing.map((m) => COMP[m].name.en).join(', ')}. See the hints by the parts.`) });
      return;
    }
    if (mid === 'dimmer' && led && !PWM.has(an.at[`${led.id}:a`]!)) {
      setResult({ ok: false, text: L('Светодиод не на выводе с ШИМ — яркость менять не получится. Перенеси «+» на ~3, 5, 6, 9, 10 или 11.', 'The LED is not on a PWM pin, so its brightness cannot change. Move “+” to ~3, 5, 6, 9, 10 or 11.') });
      return;
    }
    setResult({ ok: true, text: mid === 'free' ? L('Схема без ошибок питания. Скетч ниже написан под неё.', 'No power mistakes. The sketch below is written for it.') : L('Всё подключено верно — плата работает!', 'Everything is wired right: the board is running!') });
    if (mid !== 'free') progress.recordLab(`bench-${mid}`);
    setTime(0);
    setRunning(true);
  };

  /* pins and wires */
  const nodePos = (id: string): { x: number; y: number; dir: number } | null => {
    if (id.startsWith('B:')) {
      const p = BOARD_PINS.find((b) => b.id === id);
      return p ? { x: p.x, y: p.y, dir: p.top ? -1 : 1 } : null;
    }
    const [cid, pid] = id.split(':');
    const c = comps.find((x) => x.id === cid);
    if (!c) return null;
    const p = COMP[c.type].pins.find((x) => x.id === pid)!;
    return { x: c.x + p.x, y: c.y + PIN_Y(c.type) + 14, dir: 1 };
  };
  const tapNode = (id: string) => {
    if (running) setRunning(false);
    setResult(null);
    if (!from) return setFrom(id);
    if (from === id) return setFrom(null);
    // a wire needs one end on the board or two different parts
    const a = from;
    setFrom(null);
    if (a.startsWith('B:') && id.startsWith('B:')) return;
    if (wires.some((w) => (w.a === a && w.b === id) || (w.a === id && w.b === a))) return;
    // a component pin takes only one wire
    const busy = (n: string) => !n.startsWith('B:') && wires.some((w) => w.a === n || w.b === n);
    if (busy(a) || busy(id)) {
      setWires((ws) => ws.filter((w) => !(!a.startsWith('B:') && (w.a === a || w.b === a)) && !(!id.startsWith('B:') && (w.a === id || w.b === id))).concat({ a, b: id }));
      return;
    }
    setWires((ws) => [...ws, { a, b: id }]);
  };
  const wireColor = (w: Wire) => {
    const b = [w.a, w.b].find((x) => x.startsWith('B:'));
    const p = b && BOARD_PINS.find((q) => q.id === b);
    return p ? WIRE_COLORS[p.kind] ?? '#F5A524' : '#F5A524';
  };

  /* dragging parts */
  const toSvg = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 1000, y: ((e.clientY - r.top) / r.height) * 640 };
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
    setComps((cs) => cs.map((c) => (c.id === d.id ? { ...c, x: Math.max(0, Math.min(1000 - COMP[c.type].w, p.x - d.dx)), y: Math.max(0, Math.min(640 - COMP[c.type].h - 30, p.y - d.dy)) } : c)));
  };
  const addPart = (type: CompType) => {
    const n = comps.length;
    setComps((cs) => [...cs, { id: `${type}${Date.now() % 100000}`, type, x: 440 + (n % 4) * 130, y: 40 + Math.floor(n / 4) * 220 }]);
  };
  const removePart = (id: string) => {
    setComps((cs) => cs.filter((c) => c.id !== id));
    setWires((ws) => ws.filter((w) => !w.a.startsWith(`${id}:`) && !w.b.startsWith(`${id}:`)));
  };

  const code = sketch(comps, an, lang);
  const pinHover = hoverPin && BOARD_PINS.find((p) => p.id === hoverPin);

  const drawComp = (c: Comp) => {
    const d = COMP[c.type];
    const valid = an.valid[c.id];
    const body = (() => {
      switch (c.type) {
        case 'led': {
          const glow = ledOn > 0 && led?.id === c.id ? ledOn : 0;
          return (
            <g>
              {glow > 0 && <circle cx={35} cy={30} r={34} fill={`rgba(255,70,70,${0.45 * glow})`} />}
              <path d="M 17 52 L 17 26 A 18 18 0 0 1 53 26 L 53 52 Z" fill={glow ? `rgb(255,${90 + 100 * (1 - glow)},${90 + 100 * (1 - glow)})` : '#7A1F24'} stroke="#3a0c0f" />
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
        case 'button':
          return (
            <g onPointerDown={(e) => (e.stopPropagation(), setPressed(true))} onPointerUp={() => setPressed(false)} onPointerLeave={() => setPressed(false)} style={{ cursor: 'pointer' }}>
              <rect x={10} y={10} width={60} height={60} rx={6} fill="#2A2C33" />
              <circle cx={40} cy={40} r={pressed ? 15 : 17} fill={pressed ? '#12A594' : '#4A4F5C'} stroke="#111" strokeWidth={2} />
            </g>
          );
        case 'pot':
          return (
            <g>
              <rect x={8} y={20} width={74} height={62} rx={8} fill="#2A2C33" />
              <g transform={`rotate(${-150 + (knob / 1023) * 300} 45 50)`}>
                <circle cx={45} cy={50} r={24} fill="#1E1F24" stroke="#555" strokeWidth={2} />
                <rect x={43} y={28} width={4} height={14} rx={2} fill="#F5A524" />
              </g>
            </g>
          );
        case 'servo':
          return (
            <g>
              <rect x={15} y={30} width={80} height={60} rx={4} fill="#2D6FE0" />
              <rect x={5} y={42} width={100} height={8} rx={2} fill="#2D6FE0" />
              <circle cx={75} cy={40} r={11} fill="#245BC0" />
              <g transform={`rotate(${servoAngle - 90} 75 40)`}>
                <rect x={71} y={4} width={8} height={40} rx={4} fill="#F0F0EA" stroke="#bbb" />
              </g>
            </g>
          );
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
              {running && sonar?.id === c.id &&
                [0, 1, 2].map((k) => {
                  const r = ((time * 1.6 + k / 3) % 1) * 60;
                  return <path key={k} d={`M ${42 - r * 0.6} ${10 - r * 0.2} A ${r} ${r} 0 0 1 ${42 + r * 0.6} ${10 - r * 0.2}`} fill="none" stroke="rgba(94,234,212,0.6)" strokeWidth={2} transform="translate(0 -4)" />;
                })}
            </g>
          );
        case 'buzzer':
          return (
            <g>
              <circle cx={40} cy={42} r={28} fill="#16171B" />
              <circle cx={40} cy={42} r={5} fill="#000" />
              {beeping && buzz?.id === c.id && [36, 46].map((r) => <circle key={r} cx={40} cy={42} r={r} fill="none" stroke="rgba(245,165,36,0.7)" strokeWidth={2} />)}
            </g>
          );
      }
    })();
    return (
      <g key={c.id} transform={`translate(${c.x} ${c.y})`}>
        <g onPointerDown={(e) => onDown(e, c)} style={{ cursor: 'grab' }}>
          <rect x={-6} y={-24} width={d.w + 12} height={d.h + 54} rx={10} fill={valid ? 'rgba(18,165,148,0.08)' : 'rgba(255,255,255,0.03)'} stroke={valid ? '#12A594' : 'rgba(160,176,230,0.18)'} strokeDasharray={valid ? undefined : '4 4'} />
          <text x={d.w / 2} y={-8} textAnchor="middle" fontSize={11} fill="#A9AEBB">
            {d.name[lang]}
          </text>
        </g>
        {body}
        {d.pins.map((p) => {
          const id = `${c.id}:${p.id}`;
          const active = from === id;
          return (
            <g key={p.id} onClick={() => tapNode(id)} style={{ cursor: 'pointer' }}>
              <line x1={p.x} y1={d.h} x2={p.x} y2={d.h + 14} stroke="#C9CED6" strokeWidth={2} />
              <circle cx={p.x} cy={d.h + 14} r={active ? 7 : 5.5} fill={active ? '#F5A524' : '#D9B45C'} stroke="#111" />
              <text x={p.x} y={d.h + 28} textAnchor="middle" fontSize={9.5} fill="#C9CED6">
                {p.label}
              </text>
            </g>
          );
        })}
        {mid === 'free' && (
          <g onClick={() => removePart(c.id)} style={{ cursor: 'pointer' }} transform={`translate(${d.w - 4} -22)`}>
            <circle r={8} cx={6} cy={6} fill="#2a2d35" />
            <text x={6} y={10} fontSize={11} textAnchor="middle" fill="#ddd">
              ×
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <div className={full ? 'fixed inset-0 z-50 bg-bg p-3 overflow-auto' : ''}>
      <div className="grid xl:grid-cols-[1fr_340px] gap-4 items-start">
        <div className="flex flex-col gap-3 min-w-0">
          <div className="relative rounded-xl border border-line overflow-hidden bg-[#0F1218]">
            <svg ref={svg} viewBox="0 0 1000 640" className="block w-full select-none touch-none" onPointerMove={onMove} onPointerUp={() => (drag.current = null)}>
              <defs>
                <pattern id="bench-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(160,176,230,0.06)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="1000" height="640" fill="url(#bench-grid)" />
              {/* the board */}
              <g>
                <rect x={BX} y={BY} width={BW} height={BD} rx={10} fill="#00838F" stroke="#005f68" strokeWidth={2} />
                <text x={BX + BW * 0.62} y={BY + BD * 0.52} fontSize={34} fontWeight={700} fill="rgba(255,255,255,0.9)">
                  UNO
                </text>
                <rect x={BX - 30} y={BY + 50} width={80} height={62} rx={4} fill="#C9CED6" />
                <rect x={BX - 14} y={BY + 230} width={70} height={46} rx={4} fill="#16171B" />
                <rect x={BX + 200} y={BY + 195} width={185} height={40} rx={3} fill="#141518" />
                <text x={BX + 292} y={BY + 220} textAnchor="middle" fontSize={11} fill="#8E929C">
                  ATMEGA328P
                </text>
                <circle cx={BX + 140} cy={BY + 75} r={5} fill={running && led && an.at[`${led.id}:a`] === 'D13' && ledOn > 0.5 ? '#FFB020' : '#5A3D10'} />
                <text x={BX + 150} y={BY + 79} fontSize={10} fill="#E6E8EE">
                  L
                </text>
                <circle cx={BX + 300} cy={BY + 75} r={5} fill="#46FF7A" />
                <text x={BX + 310} y={BY + 79} fontSize={10} fill="#E6E8EE">
                  ON
                </text>
              </g>
              {BOARD_PINS.map((p) => {
                const id = p.id;
                const active = from === id;
                const used = wires.some((w) => w.a === id || w.b === id);
                return (
                  <g key={p.id} onClick={() => tapNode(id)} onPointerEnter={() => setHoverPin(id)} onPointerLeave={() => setHoverPin(null)} style={{ cursor: 'pointer' }}>
                    <rect x={p.x - 6} y={p.y - 6} width={12} height={12} rx={2} fill={active ? '#F5A524' : used ? '#D9B45C' : '#0A0B0D'} stroke={WIRE_COLORS[p.kind] ?? '#888'} strokeWidth={1.5} />
                    <text x={p.x} y={p.top ? p.y + 20 : p.y - 12} textAnchor="middle" fontSize={8.5} fill="#E6E8EE" transform={`rotate(-90 ${p.x} ${p.top ? p.y + 20 : p.y - 12})`} dominantBaseline="middle">
                      {p.label}
                    </text>
                  </g>
                );
              })}
              {/* wires */}
              {wires.map((w, i) => {
                const a = nodePos(w.a);
                const b = nodePos(w.b);
                if (!a || !b) return null;
                const sag = 70;
                const d = `M ${a.x} ${a.y} C ${a.x} ${a.y + a.dir * sag} ${b.x} ${b.y + b.dir * sag} ${b.x} ${b.y}`;
                return (
                  <g key={i} onClick={() => setWires((ws) => ws.filter((_, k) => k !== i))} style={{ cursor: 'pointer' }}>
                    <path d={d} fill="none" stroke="transparent" strokeWidth={12} />
                    <path d={d} fill="none" stroke={wireColor(w)} strokeWidth={4} strokeLinecap="round" />
                    <path d={d} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={1.2} strokeLinecap="round" />
                  </g>
                );
              })}
              {comps.map(drawComp)}
              {pinHover && (
                <g pointerEvents="none">
                  <rect x={pinHover.x - 60} y={pinHover.top ? pinHover.y - 42 : pinHover.y + 14} width={120} height={24} rx={5} fill="#1A1C21" stroke="#2c2f36" />
                  <text x={pinHover.x} y={pinHover.top ? pinHover.y - 26 : pinHover.y + 30} textAnchor="middle" fontSize={11} fill="#EDEDED">
                    {pinHover.label}
                    {PWM.has(pinHover.name) ? ' · PWM' : ''}
                  </text>
                </g>
              )}
              {from && (
                <text x={500} y={628} textAnchor="middle" fontSize={13} fill="#F5A524">
                  {L('Теперь нажми на второй конец провода', 'Now tap the other end of the wire')}
                </text>
              )}
            </svg>
            <Button size="sm" variant="outline" isIconOnly className="absolute top-2 right-2 w-8" aria-label={full ? L('Обычный размер', 'Normal size') : L('На весь экран', 'Full screen')} onPress={() => setFull((f) => !f)}>
              {full ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
          </div>
          {/* controls for the running circuit */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-3">
            <Button className="text-sm font-medium" onPress={run}>
              {running ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />} {running ? L('Стоп', 'Stop') : L('Запустить', 'Run')}
            </Button>
            <Button variant="outline" className="text-sm" onPress={() => (setWires([]), setRunning(false), setResult(null))}>
              <RotateCcw className="w-4 h-4" /> {L('Снять провода', 'Clear wires')}
            </Button>
            {comps.some((c) => c.type === 'pot') && (
              <label className="flex items-center gap-2 text-xs text-ink-2">
                {L('Ручка', 'Knob')}
                <input type="range" min={0} max={1023} value={knob} onChange={(e) => setKnob(Number(e.target.value))} className="accent-[#12A594]" />
                <span className="font-mono text-ink w-10">{knob}</span>
              </label>
            )}
            {comps.some((c) => c.type === 'sonar') && (
              <label className="flex items-center gap-2 text-xs text-ink-2">
                {L('Рука перед датчиком', 'Hand in front')}
                <input type="range" min={3} max={200} value={hand} onChange={(e) => setHand(Number(e.target.value))} className="accent-[#12A594]" />
                <span className="font-mono text-ink w-14">
                  {hand} {L('см', 'cm')}
                </span>
              </label>
            )}
          </div>
          {result && (
            <div className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${result.ok ? 'border-[#12A594] bg-[#12A594]/10 text-ink' : 'border-[#E5484D] bg-[#E5484D]/10 text-ink'}`}>
              {result.ok ? <CircleCheck className="w-4 h-4 mt-0.5 text-[#12A594] shrink-0" /> : <CircleX className="w-4 h-4 mt-0.5 text-[#E5484D] shrink-0" />}
              {result.text}
            </div>
          )}
          <div className="grid md:grid-cols-[1fr_220px] gap-3">
            <div className="rounded-xl border border-line overflow-hidden">
              <div className="bg-[#14161C] px-3.5 py-2 text-[13px] text-[#D5D7DD]">{L('Скетч для этой схемы', 'A sketch for this circuit')}</div>
              <pre translate="no" data-no-ky className="bg-[#0E1016] p-3.5 overflow-x-auto font-mono text-[12px] leading-[18px] text-[#E6E9F2] whitespace-pre max-h-[300px]">
                {code}
              </pre>
            </div>
            <div className="rounded-xl border border-line overflow-hidden flex flex-col">
              <div className="bg-[#14161C] px-3.5 py-2 text-[13px] text-[#D5D7DD]">{L('Монитор порта', 'Serial monitor')}</div>
              <div data-no-ky className="flex-1 min-h-[120px] max-h-[300px] overflow-y-auto bg-[#0A0C11] p-3 font-mono text-[12px] leading-[18px] text-[#9EF0E2]">
                {serial.map((s, i) => (
                  <div key={i}>{s}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <aside className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
          <span className="text-xs font-medium text-ink-2">{L('Миссия', 'Mission')}</span>
          <div className="flex flex-wrap gap-1.5">
            {MISSIONS.map((m) => (
              <Button key={m.id} size="sm" variant={mid === m.id ? 'primary' : 'outline'} className="text-xs" onPress={() => pick(m.id)}>
                {m.name[lang]}
              </Button>
            ))}
          </div>
          <p className="text-[14px] leading-relaxed text-ink">{mission.goal[lang]}</p>
          <ol className="flex flex-col gap-1.5">
            {mission.steps.map((s, i) => (
              <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink-2">
                <span className="shrink-0 w-5 h-5 rounded-full bg-muted text-[11px] font-semibold text-ink flex items-center justify-center">{i + 1}</span>
                {s[lang]}
              </li>
            ))}
          </ol>
          {mid === 'free' && (
            <div className="flex flex-wrap gap-1.5 border-t border-line pt-3">
              {(Object.keys(COMP) as CompType[]).map((type) => (
                <Button key={type} size="sm" variant="outline" className="text-xs" onPress={() => addPart(type)}>
                  <Plus className="w-3.5 h-3.5" /> {COMP[type].name[lang]}
                </Button>
              ))}
            </div>
          )}
          <div className="border-t border-line pt-3 flex flex-col gap-2">
            <span className="text-xs font-medium text-ink-2">{L('Проверка соединений', 'Connection check')}</span>
            {comps.length === 0 && <span className="text-xs text-ink-3">{L('Деталей пока нет.', 'No parts yet.')}</span>}
            {comps.map((c) => (
              <div key={c.id} className="flex flex-col gap-0.5">
                <span className="text-[13px] font-medium text-ink">{COMP[c.type].name[lang]}</span>
                {an.checks[c.id]?.map((k, i) => (
                  <span key={i} className={`flex items-center gap-1.5 text-xs ${k.ok ? 'text-[#30A46C]' : 'text-ink-3'}`}>
                    {k.ok ? <CircleCheck className="w-3.5 h-3.5" /> : <span className="w-3.5 h-3.5 rounded-full border border-current inline-block" />}
                    {k.text}
                  </span>
                ))}
              </div>
            ))}
            {an.short && <span className="text-xs text-[#E5484D] font-medium">{L('Внимание: короткое замыкание питания!', 'Warning: a power short circuit!')}</span>}
          </div>
          <p className="border-t border-line pt-3 text-xs text-ink-2 leading-relaxed">
            {L('Как соединять: нажми на вывод детали, потом на гнездо платы. Нажатие на провод удаляет его. Цвет провода — тип вывода: красный питание, чёрный GND, синий цифровой, зелёный аналоговый.', 'To wire: tap a part’s pin, then a board socket. Tapping a wire deletes it. The wire colour shows the pin type: red power, black GND, blue digital, green analog.')}
          </p>
          {wires.length > 0 && (
            <Button size="sm" variant="ghost" className="text-xs self-start" onPress={() => setWires((w) => w.slice(0, -1))}>
              <Trash2 className="w-3.5 h-3.5" /> {L('Убрать последний провод', 'Undo the last wire')}
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
};

export default Workbench;
