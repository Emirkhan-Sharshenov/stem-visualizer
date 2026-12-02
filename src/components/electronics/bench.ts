// The workbench engine, free of React: the parts that can go on the bench, how their wiring is checked, a program
// written for the circuit (in Python for the simulator and in Arduino C++ to read), and the simulated board that
// runs the Python program pin by pin.

import { compile, fmtVal, PyError, run, Val, Yield } from '../robotics/py';
import { BOARDS } from './data/boards';
import type { PinKind, T2 } from './types';

type Lang = 'ru' | 'en';
const t = (ru: string, en: string): T2 => ({ ru, en });

/* ---------- the board on the bench: an Uno, a Nano or an ESP32, laid out from their 3D-model headers ---------- */

export type BenchBoardId = 'uno' | 'nano' | 'esp32';
interface Profile {
  id: BenchBoardId;
  title: string;
  color: string;
  /** the pin that gives the 5 V rail */
  v5: string[];
  sda: string;
  scl: string;
  analog: Set<string>;
  pwm: Set<string>;
  maxPin: number;
  consts: Record<string, number>;
  led: number;
  canon: (n: string) => string;
  isDigital: (n: string) => boolean;
  numOf: (n: string) => number;
  nameOf: (k: number) => string;
  /** how a pin is written in a program: a number or a constant like A0 */
  prog: (n: string) => string;
}
const unoLike = (id: BenchBoardId, title: string, analogN: number, color: string): Profile => ({
  id,
  title,
  color,
  v5: ['5V'],
  sda: 'A4',
  scl: 'A5',
  analog: new Set(Array.from({ length: analogN }, (_, i) => `A${i}`)),
  pwm: new Set(['D3', 'D5', 'D6', 'D9', 'D10', 'D11']),
  maxPin: 13 + analogN,
  consts: Object.fromEntries(Array.from({ length: analogN }, (_, i) => [`A${i}`, 14 + i])),
  led: 13,
  canon: (n) => n.replace('~', '').replace('TX→1', 'D1').replace('RX←0', 'D0').replace('RX0', 'D0').replace('TX1', 'D1').replace('3.3V', '3V3').replace('VIN', 'Vin'),
  // A6 and A7 of the Nano are analog-only
  isDigital: (n) => /^D\d+$/.test(n) || (/^A[0-5]$/.test(n)),
  numOf: (n) => (n.startsWith('A') ? 14 + Number(n.slice(1)) : Number(n.slice(1))),
  nameOf: (k) => (k >= 14 ? `A${k - 14}` : `D${k}`),
  prog: (n) => (n.startsWith('A') ? n : n.slice(1)),
});
const ESP_ANALOG = ['D36', 'D39', 'D34', 'D35', 'D32', 'D33'];
const PROFILES: Record<BenchBoardId, Profile> = {
  uno: unoLike('uno', 'Arduino Uno', 6, '#00838F'),
  nano: unoLike('nano', 'Arduino Nano', 8, '#0B5EA8'),
  esp32: {
    id: 'esp32',
    title: 'ESP32 DevKit',
    color: '#1A1B22',
    v5: ['Vin'],
    sda: 'D21',
    scl: 'D22',
    analog: new Set(ESP_ANALOG),
    // every output pin can do PWM; 34–39 are inputs only
    pwm: new Set(Array.from({ length: 34 }, (_, i) => `D${i}`)),
    maxPin: 39,
    consts: Object.fromEntries(ESP_ANALOG.map((n, i) => [`A${i}`, Number(n.slice(1))])),
    led: 2,
    canon: (n) => n.replace('TX0', 'D1').replace('RX0', 'D3').replace(/^VP$/, 'D36').replace(/^VN$/, 'D39').replace('VIN', 'Vin'),
    isDigital: (n) => /^D\d+$/.test(n),
    numOf: (n) => Number(n.slice(1)),
    nameOf: (k) => `D${k}`,
    prog: (n) => n.slice(1),
  },
};
export let BENCH: Profile = PROFILES.uno;
export let S = 52; // px per cm
export const BX = 30;
export let BY = 200;
export let BW = 0;
export let BD = 0;
export type BoardPin = { id: string; name: string; label: string; kind: PinKind; x: number; y: number; top: boolean };
export let BOARD_PINS: BoardPin[] = [];
export let PWM = BENCH.pwm;

/** puts a board on the bench; everything below reads the current one */
export function setBenchBoard(id: BenchBoardId) {
  BENCH = PROFILES[id];
  PWM = BENCH.pwm;
  const item = BOARDS.find((b) => b.id === id)!;
  const pcb = item.model.pcb!;
  S = 360 / pcb.w;
  BW = pcb.w * S;
  BD = pcb.d * S;
  BY = Math.round(340 - BD / 2);
  BOARD_PINS = item.model.headers
    .filter((h) => h.style !== 'male') // the Uno's ICSP header is not for the bench
    .flatMap((h) =>
      h.pins.map((p, i) => {
        const off = (i - (h.pins.length - 1) / 2) * 0.254;
        const x = h.along === 'x' ? h.x + off : h.x;
        const z = h.along === 'x' ? h.z : h.z + off;
        return { id: '', name: BENCH.canon(p[0]), label: p[0], kind: p[1], x: BX + (x + pcb.w / 2) * S, y: BY + (z + pcb.d / 2) * S, top: z < 0 };
      }),
    )
    .filter((p) => p.kind !== 'nc')
    .map((p, i) => ({ ...p, id: `B:${p.name}#${i}` }));
}
setBenchBoard('uno');
export const BENCH_BOARDS: BenchBoardId[] = ['uno', 'nano', 'esp32'];
export const benchTitle = (id: BenchBoardId) => PROFILES[id].title;

export const pinName = (id: string) => id.slice(2).split('#')[0];
export const isDigital = (n?: string) => !!n && BENCH.isDigital(n);
export const isAnalog = (n?: string) => !!n && BENCH.analog.has(n);
const isPower = (n: string) => n === '5V' || n === '3V3' || n === 'Vin' || n === 'IOREF';
const is5V = (n?: string) => !!n && BENCH.v5.includes(n);
/** SDA/SCL on the Uno are the same wires as A4/A5 */
const same = (n: string) => (n === 'SDA' ? BENCH.sda : n === 'SCL' ? BENCH.scl : n);
/** pin numbers as a program sees them */
export const pinNum = (n: string) => (/^[DA]\d+$/.test(n) ? BENCH.numOf(n) : 99);
export const numName = (k: number) => BENCH.nameOf(k);

/* ---------- parts ---------- */

export type CompType = 'led' | 'rgb' | 'button' | 'joy' | 'pot' | 'ldr' | 'pir' | 'dht' | 'sonar' | 'servo' | 'buzzer' | 'motor' | 'relay' | 'lcd' | 'stepper' | 'oled' | 'neo' | 'ir' | 'mpu';
export type Comp = { id: string; type: CompType; x: number; y: number };
export type Wire = { a: string; b: string };

export const COMP: Record<CompType, { name: T2; group: 'in' | 'out' | 'motion'; hint: T2; w: number; h: number; pins: { id: string; label: string; x: number }[] }> = {
  led: { name: t('Светодиод', 'LED'), group: 'out', hint: t('«+» на цифровой вывод (с ~ — можно менять яркость), «−» на GND. Резистор уже стоит.', '“+” to a digital pin (one with ~ can dim), “−” to GND. The resistor is built in.'), w: 70, h: 110, pins: [{ id: 'a', label: '+', x: 22 }, { id: 'k', label: '−', x: 48 }] },
  rgb: { name: t('RGB-светодиод', 'RGB LED'), group: 'out', hint: t('R, G, B — на три вывода с ШИМ (~), «−» на GND. Смешивай цвета: analog_write(R, 255) — красный.', 'R, G, B to three PWM pins (~), “−” to GND. Mix colours: analog_write(R, 255) is red.'), w: 110, h: 110, pins: [{ id: 'r', label: 'R', x: 22 }, { id: 'k', label: '−', x: 45 }, { id: 'g', label: 'G', x: 68 }, { id: 'b', label: 'B', x: 91 }] },
  joy: { name: t('Джойстик', 'Joystick'), group: 'in', hint: t('GND, +5V, VRx и VRy — на два аналоговых входа, SW — на цифровой (INPUT_PULLUP). Центр ≈ 512.', 'GND, +5V, VRx and VRy to two analog inputs, SW to a digital pin (INPUT_PULLUP). Centre ≈ 512.'), w: 150, h: 120, pins: [{ id: 'g', label: 'GND', x: 15 }, { id: 'v', label: '+5V', x: 45 }, { id: 'x', label: 'VRx', x: 75 }, { id: 'y', label: 'VRy', x: 105 }, { id: 's', label: 'SW', x: 135 }] },
  button: { name: t('Кнопка', 'Button'), group: 'in', hint: t('Один вывод на цифровой, другой на GND. В коде — INPUT_PULLUP, нажата = 0.', 'One leg to a digital pin, the other to GND. In code use INPUT_PULLUP; pressed reads 0.'), w: 80, h: 80, pins: [{ id: '1', label: '1', x: 22 }, { id: '2', label: '2', x: 58 }] },
  pot: { name: t('Потенциометр', 'Potentiometer'), group: 'in', hint: t('Края на 5V и GND, средний на аналоговый A0–A5. Даёт 0–1023.', 'Ends to 5V and GND, the middle to an analog pin A0–A5. Gives 0–1023.'), w: 90, h: 100, pins: [{ id: 'v', label: '5V', x: 20 }, { id: 'w', label: 'OUT', x: 45 }, { id: 'g', label: 'GND', x: 70 }] },
  ldr: { name: t('Датчик света', 'Light sensor'), group: 'in', hint: t('VCC на 5V, GND на GND, AO на аналоговый. Светлее — больше число.', 'VCC to 5V, GND to GND, AO to an analog pin. Brighter gives a bigger number.'), w: 90, h: 80, pins: [{ id: 'v', label: 'VCC', x: 20 }, { id: 'g', label: 'GND', x: 45 }, { id: 'o', label: 'AO', x: 70 }] },
  pir: { name: t('Датчик движения', 'Motion sensor'), group: 'in', hint: t('VCC на 5V, OUT на цифровой, GND на GND. Есть движение — 1.', 'VCC to 5V, OUT to a digital pin, GND to GND. Motion reads 1.'), w: 90, h: 90, pins: [{ id: 'v', label: 'VCC', x: 20 }, { id: 'o', label: 'OUT', x: 45 }, { id: 'g', label: 'GND', x: 70 }] },
  dht: { name: t('Термометр DHT11', 'DHT11 thermometer'), group: 'in', hint: t('VCC на 5V, DATA на цифровой, GND на GND. temperature(пин), humidity(пин).', 'VCC to 5V, DATA to a digital pin, GND to GND. temperature(pin), humidity(pin).'), w: 80, h: 100, pins: [{ id: 'v', label: 'VCC', x: 8 }, { id: 'd', label: 'DATA', x: 40 }, { id: 'g', label: 'GND', x: 72 }] },
  sonar: { name: t('Дальномер HC-SR04', 'HC-SR04 rangefinder'), group: 'in', hint: t('VCC на 5V, GND на GND, Trig и Echo — на два цифровых. distance(trig, echo).', 'VCC to 5V, GND to GND, Trig and Echo to two digital pins. distance(trig, echo).'), w: 150, h: 90, pins: [{ id: 'v', label: 'VCC', x: 38 }, { id: 't', label: 'Trig', x: 63 }, { id: 'e', label: 'Echo', x: 88 }, { id: 'g', label: 'GND', x: 113 }] },
  servo: { name: t('Сервопривод', 'Servo'), group: 'motion', hint: t('GND, 5V, SIG на цифровой. servo_write(пин, угол).', 'GND, 5V, SIG to a digital pin. servo_write(pin, angle).'), w: 110, h: 110, pins: [{ id: 'g', label: 'GND', x: 30 }, { id: 'v', label: '5V', x: 55 }, { id: 's', label: 'SIG', x: 80 }] },
  buzzer: { name: t('Пищалка', 'Buzzer'), group: 'out', hint: t('«+» на цифровой, «−» на GND. tone(пин, частота).', '“+” to a digital pin, “−” to GND. tone(pin, frequency).'), w: 80, h: 90, pins: [{ id: 'p', label: '+', x: 28 }, { id: 'n', label: '−', x: 52 }] },
  motor: { name: t('Мотор с драйвером', 'Motor with driver'), group: 'motion', hint: t('VCC на 5V, GND на GND, IN1 и IN2 на цифровые (лучше с ~). Скорость = ШИМ на IN1 минус IN2.', 'VCC to 5V, GND to GND, IN1 and IN2 to digital pins (ideally ~). Speed = PWM on IN1 minus IN2.'), w: 140, h: 110, pins: [{ id: 'v', label: 'VCC', x: 25 }, { id: 'g', label: 'GND', x: 52 }, { id: 'a', label: 'IN1', x: 85 }, { id: 'b', label: 'IN2', x: 112 }] },
  relay: { name: t('Реле с лампой', 'Relay with a lamp'), group: 'out', hint: t('VCC на 5V, GND на GND, IN на цифровой. HIGH — лампа горит.', 'VCC to 5V, GND to GND, IN to a digital pin. HIGH lights the lamp.'), w: 120, h: 100, pins: [{ id: 'v', label: 'VCC', x: 25 }, { id: 'g', label: 'GND', x: 50 }, { id: 'i', label: 'IN', x: 75 }] },
  stepper: { name: t('Шаговый мотор 28BYJ-48', '28BYJ-48 stepper motor'), group: 'motion', hint: t('Драйвер ULN2003: VCC на 5V, GND на GND, IN1–IN4 на четыре цифровых. stepper(IN1, шаги): 2048 шагов — полный оборот, минус — назад.', 'ULN2003 driver: VCC to 5V, GND to GND, IN1–IN4 to four digital pins. stepper(IN1, steps): 2048 steps make a full turn, negative goes back.'), w: 170, h: 120, pins: [{ id: 'v', label: 'VCC', x: 15 }, { id: 'g', label: 'GND', x: 43 }, { id: 'a', label: 'IN1', x: 71 }, { id: 'b', label: 'IN2', x: 99 }, { id: 'c', label: 'IN3', x: 127 }, { id: 'd', label: 'IN4', x: 155 }] },
  oled: { name: t('OLED-дисплей 128×64', 'OLED display 128×64'), group: 'out', hint: t('I²C, как LCD: GND, VCC, SCL и SDA. oled_text(x, y, текст), oled_line, oled_circle, oled_rect, oled_clear().', 'I²C like the LCD: GND, VCC, SCL and SDA. oled_text(x, y, text), oled_line, oled_circle, oled_rect, oled_clear().'), w: 150, h: 110, pins: [{ id: 'g', label: 'GND', x: 30 }, { id: 'v', label: 'VCC', x: 60 }, { id: 'c', label: 'SCL', x: 90 }, { id: 'd', label: 'SDA', x: 120 }] },
  neo: { name: t('Лента NeoPixel (8 LED)', 'NeoPixel strip (8 LEDs)'), group: 'out', hint: t('Адресные светодиоды WS2812: 5V, GND, DIN на цифровой. pixel(DIN, номер, r, g, b) — свой цвет каждому, pixels_fill(DIN, r, g, b) — всем.', 'WS2812 addressable LEDs: 5V, GND, DIN to a digital pin. pixel(DIN, index, r, g, b) colours one, pixels_fill(DIN, r, g, b) colours all.'), w: 250, h: 70, pins: [{ id: 'v', label: '5V', x: 40 }, { id: 'd', label: 'DIN', x: 125 }, { id: 'g', label: 'GND', x: 210 }] },
  ir: { name: t('ИК-приёмник и пульт', 'IR receiver and remote'), group: 'in', hint: t('VS1838B: OUT на цифровой, GND на GND, VCC на 5V. ir_read(OUT) — кнопка пульта («up», «ok», «1»…) или пустая строка.', 'VS1838B: OUT to a digital pin, GND to GND, VCC to 5V. ir_read(OUT) gives the remote button (“up”, “ok”, “1”…) or an empty string.'), w: 90, h: 90, pins: [{ id: 'o', label: 'OUT', x: 20 }, { id: 'g', label: 'GND', x: 45 }, { id: 'v', label: 'VCC', x: 70 }] },
  mpu: { name: t('Гироскоп MPU-6050', 'MPU-6050 gyroscope'), group: 'in', hint: t('I²C: VCC, GND, SCL и SDA. tilt_x() и tilt_y() — наклон в градусах, gyro_z() — скорость поворота, °/с.', 'I²C: VCC, GND, SCL and SDA. tilt_x() and tilt_y() give the tilt in degrees, gyro_z() the turn rate, °/s.'), w: 110, h: 90, pins: [{ id: 'v', label: 'VCC', x: 16 }, { id: 'g', label: 'GND', x: 42 }, { id: 'c', label: 'SCL', x: 68 }, { id: 'd', label: 'SDA', x: 94 }] },
  lcd: { name: t('Экран LCD 1602', 'LCD 1602 screen'), group: 'out', hint: t('GND, VCC на 5V, SDA на A4, SCL на A5. lcd_print(строка, текст).', 'GND, VCC to 5V, SDA to A4, SCL to A5. lcd_print(row, text).'), w: 210, h: 90, pins: [{ id: 'g', label: 'GND', x: 40 }, { id: 'v', label: 'VCC', x: 70 }, { id: 'd', label: 'SDA', x: 100 }, { id: 'c', label: 'SCL', x: 130 }] },
};

/* ---------- checking the wiring ---------- */

export type Check = { ok: boolean; text: string };
export interface Analysis {
  /** the board pin each component pin is wired to */
  at: Record<string, string | undefined>;
  short: boolean;
  checks: Record<string, Check[]>;
  valid: Record<string, boolean>;
  /** board pin → the valid part using it as a signal */
  signal: Record<string, { comp: Comp; pin: string } | undefined>;
}

export function analyse(comps: Comp[], wires: Wire[], lang: Lang): Analysis {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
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
  // the holes of one breadboard strip are joined inside the breadboard
  [...parent.keys()].filter((k) => k.startsWith('BB:')).forEach((k) => union(k, `bbnet:${k.split('#')[0]}`));
  // pins with the same name (the three GNDs) and SDA/A4, SCL/A5 are one net
  [...parent.keys()].filter((k) => k.startsWith('B:')).forEach((k) => union(k, `net:${same(pinName(k))}`));
  const nets = new Map<string, Set<string>>();
  [...parent.keys()].forEach((k) => {
    const r = find(k);
    if (!nets.has(r)) nets.set(r, new Set());
    nets.get(r)!.add(k);
  });
  let short = false;
  nets.forEach((s) => {
    const names = [...s].filter((x) => x.startsWith('B:')).map(pinName);
    if (names.includes('GND') && names.some(isPower)) short = true;
    if (new Set(names.filter(isPower)).size > 1) short = true;
  });
  const at: Analysis['at'] = {};
  comps.forEach((c) =>
    COMP[c.type].pins.forEach((p) => {
      const id = `${c.id}:${p.id}`;
      const s = parent.has(id) ? nets.get(find(id)) : undefined;
      const b = s && [...s].find((x) => x.startsWith('B:'));
      at[id] = b ? same(pinName(b)) : undefined;
    }),
  );
  const checks: Analysis['checks'] = {};
  const valid: Analysis['valid'] = {};
  const signal: Analysis['signal'] = {};
  const need = (cond: boolean, okText: string, badText: string): Check => ({ ok: cond, text: cond ? okText : badText });
  const on = (n?: string) => (n ? L(`на ${n}`, `on ${n}`) : '');
  comps.forEach((c) => {
    const g = (pid: string) => at[`${c.id}:${pid}`];
    const v5 = BENCH.v5[0];
    const power = (pid: string, label = 'VCC') => need(is5V(g(pid)) || g(pid) === '3V3', `${label} → ${g(pid)}`, L(`${label} — на ${v5}`, `${label} to ${v5}`));
    const gnd = (pid: string) => need(g(pid) === 'GND', 'GND ✓', L('GND — на GND', 'GND to GND'));
    const dig = (pid: string, label: string) => need(isDigital(g(pid)), `${label} ${on(g(pid))}`, L(`${label} — на цифровой вывод`, `${label} to a digital pin`));
    const ana = (pid: string, label: string) => need(isAnalog(g(pid)), `${label} ${on(g(pid))}`, L(`${label} — на аналоговый вход (${[...BENCH.analog].slice(0, 3).join(', ')}…)`, `${label} to an analog input (${[...BENCH.analog].slice(0, 3).join(', ')}…)`));
    let list: Check[] = [];
    const sig: string[] = [];
    switch (c.type) {
      case 'led':
        list = [dig('a', '«+»'), need(g('k') === 'GND', L('«−» на GND', '“−” on GND'), L('«−» — на GND', '“−” to GND'))];
        sig.push('a');
        break;
      case 'rgb':
        list = [dig('r', 'R'), dig('g', 'G'), dig('b', 'B'), need(g('k') === 'GND', L('«−» на GND', '“−” on GND'), L('«−» — на GND', '“−” to GND')), need(new Set([g('r'), g('g'), g('b')]).size === 3 || !g('r'), L('три разных вывода', 'three different pins'), L('R, G, B — на разные выводы', 'R, G, B on different pins'))];
        sig.push('r', 'g', 'b');
        break;
      case 'joy':
        list = [gnd('g'), power('v', '+5V'), ana('x', 'VRx'), need(isAnalog(g('y')) && g('y') !== g('x'), `VRy ${on(g('y'))}`, L('VRy — на другой аналоговый', 'VRy to another analog input')), dig('s', 'SW')];
        sig.push('x', 'y', 's');
        break;
      case 'buzzer':
        list = [dig('p', '«+»'), need(g('n') === 'GND', L('«−» на GND', '“−” on GND'), L('«−» — на GND', '“−” to GND'))];
        sig.push('p');
        break;
      case 'button': {
        const s1 = isDigital(g('1')) ? '1' : isDigital(g('2')) ? '2' : null;
        list = [need(!!s1, L(`сигнал ${on(s1 ? g(s1) : undefined)}`, `signal ${on(s1 ? g(s1) : undefined)}`), L('один вывод — на цифровой', 'one leg to a digital pin')), need(g('1') === 'GND' || g('2') === 'GND', L('второй на GND', 'the other on GND'), L('второй — на GND', 'the other to GND'))];
        if (s1) sig.push(s1);
        break;
      }
      case 'pot': {
        const ends = [g('v'), g('g')];
        list = [need(ends.some((x) => is5V(x) || x === '3V3') && ends.includes('GND'), L(`края на ${ends.find((x) => x !== 'GND')} и GND`, `ends on ${ends.find((x) => x !== 'GND')} and GND`), L(`крайние — на ${v5} и GND`, `the outer legs to ${v5} and GND`)), ana('w', 'OUT')];
        sig.push('w');
        break;
      }
      case 'ldr':
        list = [power('v'), gnd('g'), ana('o', 'AO')];
        sig.push('o');
        break;
      case 'pir':
        list = [power('v'), gnd('g'), dig('o', 'OUT')];
        sig.push('o');
        break;
      case 'dht':
        list = [power('v'), gnd('g'), dig('d', 'DATA')];
        sig.push('d');
        break;
      case 'servo':
        list = [gnd('g'), need(is5V(g('v')), `${v5} ✓`, L(`питание — на ${v5}`, `power to ${v5}`)), dig('s', 'SIG')];
        sig.push('s');
        break;
      case 'sonar':
        list = [power('v'), gnd('g'), dig('t', 'Trig'), need(isDigital(g('e')) && g('e') !== g('t'), `Echo ${on(g('e'))}`, L('Echo — на другой цифровой', 'Echo to another digital pin'))];
        sig.push('t', 'e');
        break;
      case 'motor':
        list = [power('v'), gnd('g'), dig('a', 'IN1'), need(isDigital(g('b')) && g('b') !== g('a'), `IN2 ${on(g('b'))}`, L('IN2 — на другой цифровой', 'IN2 to another digital pin'))];
        sig.push('a', 'b');
        break;
      case 'relay':
        list = [power('v'), gnd('g'), dig('i', 'IN')];
        sig.push('i');
        break;
      case 'stepper': {
        const ins = ['a', 'b', 'c', 'd'].map(g);
        list = [power('v'), gnd('g'), ...['a', 'b', 'c', 'd'].map((p, i) => dig(p, `IN${i + 1}`)), need(new Set(ins).size === 4 || !ins[0], L('четыре разных вывода', 'four different pins'), L('IN1–IN4 — на разные выводы', 'IN1–IN4 on different pins'))];
        sig.push('a', 'b', 'c', 'd');
        break;
      }
      case 'neo':
        list = [power('v'), gnd('g'), dig('d', 'DIN')];
        sig.push('d');
        break;
      case 'ir':
        list = [power('v'), gnd('g'), dig('o', 'OUT')];
        sig.push('o');
        break;
      case 'oled':
      case 'mpu':
        list = [gnd('g'), power('v'), need(g('d') === BENCH.sda, `SDA → ${BENCH.sda}`, L(`SDA — на ${BENCH.sda}`, `SDA to ${BENCH.sda}`)), need(g('c') === BENCH.scl, `SCL → ${BENCH.scl}`, L(`SCL — на ${BENCH.scl}`, `SCL to ${BENCH.scl}`))];
        break;
      case 'lcd':
        list = [gnd('g'), power('v'), need(g('d') === BENCH.sda, `SDA → ${BENCH.sda}`, L(`SDA — на ${BENCH.sda}`, `SDA to ${BENCH.sda}`)), need(g('c') === BENCH.scl, `SCL → ${BENCH.scl}`, L(`SCL — на ${BENCH.scl}`, `SCL to ${BENCH.scl}`))];
        break;
    }
    checks[c.id] = list;
    valid[c.id] = list.every((x) => x.ok);
    if (valid[c.id]) sig.forEach((pid) => (signal[g(pid)!] = { comp: c, pin: pid }));
  });
  return { at, short, checks, valid, signal };
}

/* ---------- a program written from the circuit ---------- */

export function autoProgram(comps: Comp[], an: Analysis, lang: Lang): { py: string; cpp: string } {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const ok = comps.filter((c) => an.valid[c.id]);
  if (!ok.length)
    return {
      py: L('# Подключи детали — и здесь появится программа для твоей схемы.\n# Или напиши свою: команды — в справке под редактором.\n', '# Wire up some parts and a program for your circuit appears here.\n# Or write your own: the commands are listed under the editor.\n'),
      cpp: L('// Подключи детали — и здесь появится скетч для Arduino IDE.', '// Wire up some parts and a sketch for the Arduino IDE appears here.'),
    };
  const pname = (c: Comp, p: string) => BENCH.prog(an.at[`${c.id}:${p}`]!);
  const first = (type: CompType) => ok.find((c) => c.type === type);
  const led = first('led');
  const btn = first('button');
  const pot = first('pot');
  const ldr = first('ldr');
  const pir = first('pir');
  const dht = first('dht');
  const sonar = first('sonar');
  const servo = first('servo');
  const buzz = first('buzzer');
  const motor = first('motor');
  const relay = first('relay');
  const lcd = first('lcd');
  const rgb = first('rgb');
  const joy = first('joy');
  const stepper = first('stepper');
  const oled = first('oled');
  const neo = first('neo');
  const ir = first('ir');
  const mpu = first('mpu');
  const knob = pot ?? ldr;
  const knobPin = pot ? 'w' : 'o';
  const py: string[] = [];
  const pyLoop: string[] = [];
  const ch: string[] = [];
  const cs: string[] = [];
  const cl: string[] = [];
  const btnPin = btn && (isDigital(an.at[`${btn.id}:1`]) ? '1' : '2');
  const pwmLed = led && PWM.has(an.at[`${led.id}:a`]!);
  if (servo) ch.push('#include <Servo.h>', 'Servo servo;');
  if (lcd) ch.push('#include <LiquidCrystal_I2C.h>', 'LiquidCrystal_I2C lcd(0x27, 16, 2);');
  if (dht) ch.push('#include <DHT.h>', `DHT dht(${pname(dht, 'd')}, DHT11);`);
  if (led) (py.push(`LED = ${pname(led, 'a')}`, 'pin_mode(LED, OUTPUT)'), ch.push(`const int LED = ${pname(led, 'a')};`), cs.push('  pinMode(LED, OUTPUT);'));
  if (btn) (py.push(`BTN = ${pname(btn, btnPin!)}`, 'pin_mode(BTN, INPUT_PULLUP)'), ch.push(`const int BTN = ${pname(btn, btnPin!)};`), cs.push('  pinMode(BTN, INPUT_PULLUP);'));
  if (knob) (py.push(`KNOB = ${pname(knob, knobPin)}`), ch.push(`const int KNOB = ${pname(knob, knobPin)};`));
  if (pir) (py.push(`PIR = ${pname(pir, 'o')}`, 'pin_mode(PIR, INPUT)'), ch.push(`const int PIR = ${pname(pir, 'o')};`), cs.push('  pinMode(PIR, INPUT);'));
  if (dht) (py.push(`DHT = ${pname(dht, 'd')}`), cs.push('  dht.begin();'));
  if (sonar) (py.push(`TRIG = ${pname(sonar, 't')}`, `ECHO = ${pname(sonar, 'e')}`), ch.push(`const int TRIG = ${pname(sonar, 't')}, ECHO = ${pname(sonar, 'e')};`), cs.push('  pinMode(TRIG, OUTPUT);', '  pinMode(ECHO, INPUT);'));
  if (servo) (py.push(`SERVO = ${pname(servo, 's')}`), cs.push(`  servo.attach(${pname(servo, 's')});`));
  if (buzz) (py.push(`BUZZ = ${pname(buzz, 'p')}`), ch.push(`const int BUZZ = ${pname(buzz, 'p')};`));
  if (motor) (py.push(`IN1 = ${pname(motor, 'a')}`, `IN2 = ${pname(motor, 'b')}`), ch.push(`const int IN1 = ${pname(motor, 'a')}, IN2 = ${pname(motor, 'b')};`), cs.push('  pinMode(IN1, OUTPUT);', '  pinMode(IN2, OUTPUT);'));
  if (relay) (py.push(`RELAY = ${pname(relay, 'i')}`, 'pin_mode(RELAY, OUTPUT)'), ch.push(`const int RELAY = ${pname(relay, 'i')};`), cs.push('  pinMode(RELAY, OUTPUT);'));
  if (lcd) cs.push('  lcd.init();', '  lcd.backlight();');
  if (stepper) (py.push(`STEP = ${pname(stepper, 'a')}           # ${L('IN1; IN2–IN4 идут следом', 'IN1; IN2–IN4 follow')}`), ch.push('#include <Stepper.h>', `Stepper stepper(2048, ${pname(stepper, 'a')}, ${pname(stepper, 'c')}, ${pname(stepper, 'b')}, ${pname(stepper, 'd')});`), cs.push('  stepper.setSpeed(10);'));
  if (neo) (py.push(`NEO = ${pname(neo, 'd')}`), ch.push('#include <Adafruit_NeoPixel.h>', `Adafruit_NeoPixel strip(8, ${pname(neo, 'd')}, NEO_GRB + NEO_KHZ800);`), cs.push('  strip.begin();'));
  if (ir) (py.push(`IR = ${pname(ir, 'o')}`), ch.push('#include <IRremote.hpp>'), cs.push(`  IrReceiver.begin(${pname(ir, 'o')});`));
  if (oled) (ch.push('#include <Adafruit_SSD1306.h>', 'Adafruit_SSD1306 oled(128, 64, &Wire);'), cs.push('  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);'));
  if (mpu) (ch.push('#include <MPU6050_light.h>', 'MPU6050 mpu(Wire);'), cs.push('  Wire.begin();', '  mpu.begin();'));
  if (rgb) (py.push(`R = ${pname(rgb, 'r')}`, `G = ${pname(rgb, 'g')}`, `B = ${pname(rgb, 'b')}`), ch.push(`const int R = ${pname(rgb, 'r')}, G = ${pname(rgb, 'g')}, B = ${pname(rgb, 'b')};`));
  if (joy) (py.push(`JX = ${pname(joy, 'x')}`, `JY = ${pname(joy, 'y')}`, `JSW = ${pname(joy, 's')}`, 'pin_mode(JSW, INPUT_PULLUP)'), ch.push(`const int JX = ${pname(joy, 'x')}, JY = ${pname(joy, 'y')}, JSW = ${pname(joy, 's')};`), cs.push('  pinMode(JSW, INPUT_PULLUP);'));
  cs.push('  Serial.begin(9600);');

  // read the inputs
  if (knob) (pyLoop.push(`value = analog_read(KNOB)          # 0…1023`), cl.push('  int value = analogRead(KNOB);          // 0…1023'));
  if (sonar) (pyLoop.push('cm = distance(TRIG, ECHO)'), cl.push('  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);', '  float cm = pulseIn(ECHO, HIGH, 30000) * 0.0343 / 2;'));
  if (pir) (pyLoop.push('motion = digital_read(PIR)'), cl.push('  int motion = digitalRead(PIR);'));
  if (dht) (pyLoop.push('temp = temperature(DHT)', 'hum = humidity(DHT)'), cl.push('  float temp = dht.readTemperature();', '  float hum = dht.readHumidity();'));
  if (joy) (pyLoop.push('jx = analog_read(JX)', 'jy = analog_read(JY)', 'click = digital_read(JSW) == LOW'), cl.push('  int jx = analogRead(JX), jy = analogRead(JY);', '  bool click = digitalRead(JSW) == LOW;'));
  if (ir) (pyLoop.push(`key = ir_read(IR)                  # ${L('кнопка пульта или ""', 'a remote button or ""')}`), cl.push('  String key = IrReceiver.decode() ? String(IrReceiver.decodedIRData.command) : "";', '  IrReceiver.resume();'));
  if (mpu) (pyLoop.push('tx = tilt_x()', 'ty = tilt_y()'), cl.push('  mpu.update();', '  float tx = mpu.getAngleX(), ty = mpu.getAngleY();'));
  if (btn) (pyLoop.push('pressed = digital_read(BTN) == LOW   # ' + L('нажата — LOW', 'pressed reads LOW')), cl.push('  bool pressed = digitalRead(BTN) == LOW;'));
  // drive the outputs
  if (led) {
    if (btn) (pyLoop.push('digital_write(LED, HIGH if pressed else LOW)'), cl.push('  digitalWrite(LED, pressed);'));
    else if (pir) (pyLoop.push('digital_write(LED, motion)'), cl.push('  digitalWrite(LED, motion);'));
    else if (knob && pwmLed) (pyLoop.push(`analog_write(LED, value // 4)     # ${L('яркость 0…255', 'brightness 0…255')}`), cl.push('  analogWrite(LED, value / 4);'));
    else if (sonar) (pyLoop.push('digital_write(LED, HIGH if cm < 20 else LOW)'), cl.push('  digitalWrite(LED, cm < 20);'));
    else (pyLoop.push(`digital_write(LED, (millis() // 500) % 2)   # ${L('мигаем', 'blink')}`), cl.push('  digitalWrite(LED, (millis() / 500) % 2);'));
  }
  if (rgb) {
    if (joy) (pyLoop.push('analog_write(R, jx // 4)', 'analog_write(G, jy // 4)', 'analog_write(B, 255 if click else 0)'), cl.push('  analogWrite(R, jx / 4); analogWrite(G, jy / 4); analogWrite(B, click ? 255 : 0);'));
    else if (knob) (pyLoop.push('analog_write(R, value // 4)', 'analog_write(G, 255 - value // 4)', 'analog_write(B, 0)'), cl.push('  analogWrite(R, value / 4); analogWrite(G, 255 - value / 4); analogWrite(B, 0);'));
    else (pyLoop.push(`phase = (millis() // 700) % 3          # ${L('красный, зелёный, синий по очереди', 'red, green, blue in turn')}`, 'analog_write(R, 255 if phase == 0 else 0)', 'analog_write(G, 255 if phase == 1 else 0)', 'analog_write(B, 255 if phase == 2 else 0)'), cl.push('  int phase = (millis() / 700) % 3;', '  analogWrite(R, phase == 0 ? 255 : 0); analogWrite(G, phase == 1 ? 255 : 0); analogWrite(B, phase == 2 ? 255 : 0);'));
  }
  if (servo) {
    if (joy) (pyLoop.push('servo_write(SERVO, jx * 180 // 1023)'), cl.push('  servo.write(map(jx, 0, 1023, 0, 180));'));
    else if (knob) (pyLoop.push('servo_write(SERVO, value * 180 // 1023)'), cl.push('  servo.write(map(value, 0, 1023, 0, 180));'));
    else if (sonar) (pyLoop.push('servo_write(SERVO, min(180, cm * 2))'), cl.push('  servo.write(min(180, (int)(cm * 2)));'));
    else (pyLoop.push('servo_write(SERVO, 90 + 80 * sin(millis() / 10))'), cl.push('  servo.write(90 + 80 * sin(millis() / 600.0));'));
  }
  if (motor) {
    const sp = knob ? 'value // 4' : btn ? '200 if pressed else 0' : sonar ? '0 if cm < 20 else 180' : '180';
    pyLoop.push(`analog_write(IN1, ${sp})`, 'analog_write(IN2, 0)');
    cl.push(`  analogWrite(IN1, ${knob ? 'value / 4' : btn ? 'pressed ? 200 : 0' : sonar ? 'cm < 20 ? 0 : 180' : '180'});`, '  analogWrite(IN2, 0);');
  }
  if (relay) {
    const cond = ldr ? 'value < 300' : pir ? 'motion' : btn ? 'pressed' : dht ? 'temp > 28' : 'True';
    pyLoop.push(`digital_write(RELAY, HIGH if ${cond} else LOW)`);
    cl.push(`  digitalWrite(RELAY, ${cond === 'True' ? 'HIGH' : cond});`);
  }
  if (stepper) {
    if (ir) (pyLoop.push('if key == "right":', '    stepper(STEP, 256)', 'elif key == "left":', '    stepper(STEP, -256)'), cl.push('  if (key == "67") stepper.step(256);', '  if (key == "68") stepper.step(-256);'));
    else if (btn) (pyLoop.push('if pressed:', '    stepper(STEP, 64)'), cl.push('  if (pressed) stepper.step(64);'));
    else (pyLoop.push(`stepper(STEP, 512)                 # ${L('четверть оборота', 'a quarter turn')}`, 'delay(500)'), cl.push('  stepper.step(512);', '  delay(500);'));
  }
  if (neo) {
    if (mpu) (pyLoop.push(`lit = max(0, min(8, round((tx + 45) / 90 * 8)))   # ${L('уровень: наклон влево-вправо', 'a level: tilt left and right')}`, 'for i in range(8):', '    if i < lit:', '        pixel(NEO, i, 0, 200, 80)', '    else:', '        pixel(NEO, i, 0, 0, 0)'), cl.push('  int lit = constrain((tx + 45) / 90 * 8, 0, 8);', '  for (int i = 0; i < 8; i++) strip.setPixelColor(i, i < lit ? strip.Color(0, 200, 80) : 0);', '  strip.show();'));
    else if (knob) (pyLoop.push('lit = value * 9 // 1024', 'for i in range(8):', '    if i < lit:', '        pixel(NEO, i, 255, 120, 0)', '    else:', '        pixel(NEO, i, 0, 0, 0)'), cl.push('  int lit = value * 9 / 1024;', '  for (int i = 0; i < 8; i++) strip.setPixelColor(i, i < lit ? strip.Color(255, 120, 0) : 0);', '  strip.show();'));
    else (pyLoop.push(`head = (millis() // 120) % 8          # ${L('бегущий огонёк', 'a running light')}`, 'for i in range(8):', '    pixel(NEO, i, 0, 0, 0)', 'pixel(NEO, head, 255, 40, 200)'), cl.push('  int head = (millis() / 120) % 8;', '  strip.clear();', '  strip.setPixelColor(head, strip.Color(255, 40, 200));', '  strip.show();'));
  }
  if (oled) {
    const v = mpu ? '"X " + str(round(tx)) + "  Y " + str(round(ty))' : sonar ? '"Dist " + str(round(cm)) + " cm"' : dht ? '"T " + str(round(temp)) + " C"' : knob ? '"Value " + str(value)' : ir ? '"Key: " + key' : '"Hello, robot!"';
    pyLoop.push('oled_clear()', `oled_text(0, 0, ${v})`);
    if (mpu) pyLoop.push(`oled_circle(64 + round(tx), 40 + round(ty) // 2, 6)   # ${L('пузырёк уровня', 'a spirit-level bubble')}`);
    else pyLoop.push('oled_rect(0, 30, (millis() // 20) % 128, 10)');
    cl.push('  oled.clearDisplay();', '  oled.setCursor(0, 0);', `  oled.print(${mpu ? '"X " + String(tx, 0)' : '"Hello, robot!"'});`, '  oled.display();');
  }
  if (lcd) {
    const r0 = dht ? `"T " + str(round(temp)) + "C  H " + str(round(hum)) + "%"` : sonar ? `"Dist " + str(round(cm)) + " cm"` : knob ? `"Value " + str(value)` : `"Hello, robot!"`;
    pyLoop.push(`lcd_print(0, ${r0})`, `lcd_print(1, "t = " + str(millis() // 1000) + " s")`);
    cl.push(`  lcd.setCursor(0, 0); lcd.print(${dht ? '"T " + String(temp, 0) + "C  H " + String(hum, 0) + "%"' : sonar ? '"Dist " + String(cm, 0) + " cm"' : knob ? '"Value " + String(value)' : '"Hello, robot!"'});`);
  }
  if (buzz) {
    if (sonar) (pyLoop.push('if cm < 100:', '    tone(BUZZ, 1000, 40)', '    delay(cm * 6)        # ' + L('ближе — чаще', 'closer: faster')), cl.push('  if (cm < 100) { tone(BUZZ, 1000, 40); delay(cm * 6); }'));
    else if (pir) (pyLoop.push('if motion:', '    tone(BUZZ, 880, 100)'), cl.push('  if (motion) tone(BUZZ, 880, 100);'));
    else if (btn) (pyLoop.push('if pressed:', '    tone(BUZZ, 660, 60)'), cl.push('  if (pressed) tone(BUZZ, 660, 60);'));
    else (pyLoop.push('tone(BUZZ, 880, 100)', 'delay(900)'), cl.push('  tone(BUZZ, 880, 100); delay(900);'));
  }
  // report to the serial monitor
  const show = sonar ? 'cm' : dht ? 'temp' : knob ? 'value' : mpu ? 'tx, ty' : joy ? 'jx, jy' : ir ? 'key' : pir ? 'motion' : btn ? 'pressed' : null;
  if (show) {
    // every tenth pass, so the monitor stays readable
    py.push('n = 0');
    pyLoop.push('n += 1', 'if n % 10 == 0:', `    print(${show})`);
    cl.push(`  Serial.println(${show === 'jx, jy' ? 'jx' : show === 'tx, ty' ? 'tx' : show});`);
  }
  pyLoop.push('delay(50)');
  cl.push('  delay(50);');
  return {
    py: [`# ${L('Программа написана по твоей схеме. Меняй её как хочешь!', 'A program written for your circuit. Change it however you like!')}`, ...py, '', 'while True:', ...pyLoop.map((l) => `    ${l}`), ''].join('\n'),
    cpp: [...ch, '', 'void setup() {', ...cs, '}', '', 'void loop() {', ...cl, '}'].join('\n'),
  };
}

/* ---------- the simulated board ---------- */

export interface Inputs {
  pressed: Record<string, boolean>;
  knob: number;
  light: number;
  hand: number;
  motion: boolean;
  temp: number;
  hum: number;
  joyX: number;
  joyY: number;
  joyPressed: boolean;
  /** the last remote button pressed, taken by ir_read */
  irKey: string;
  tiltX: number;
  tiltY: number;
  gyroZ: number;
}

export interface BoardState {
  digital: Map<number, number>;
  pwm: Map<number, number>;
  modes: Map<number, string>;
  tones: Map<number, { freq: number; until: number }>;
  servo: Map<number, number>;
  lcd: [string, string];
  /** stepper shaft angle (degrees) by its IN1 pin, and steps still to go */
  steps: Map<number, { deg: number; left: number }>;
  /** NeoPixel colours by DIN pin */
  neo: Map<number, [number, number, number][]>;
  /** what is drawn on the OLED */
  oled: OledOp[];
  serial: string[];
  t: number;
  status: 'run' | 'done' | 'error' | 'stopped';
  err: { msg: string; line: number } | null;
  line: number;
  warned: Set<string>;
}

export type OledOp = { k: 'text'; x: number; y: number; s: string } | { k: 'line'; x: number; y: number; x2: number; y2: number } | { k: 'circle'; x: number; y: number; r: number } | { k: 'rect'; x: number; y: number; w: number; h: number };

export const API: { sig: string; ru: string; en: string }[] = [
  { sig: 'pin_mode(13, OUTPUT)', ru: 'вывод — выход (OUTPUT), вход (INPUT) или вход с подтяжкой (INPUT_PULLUP)', en: 'a pin as output (OUTPUT), input (INPUT) or input with pull-up (INPUT_PULLUP)' },
  { sig: 'digital_write(13, HIGH)', ru: 'подать 5 В (HIGH) или 0 В (LOW)', en: 'put out 5 V (HIGH) or 0 V (LOW)' },
  { sig: 'digital_read(2)', ru: 'прочитать 1 или 0', en: 'read 1 or 0' },
  { sig: 'analog_read(A0)', ru: 'напряжение 0–5 В как число 0–1023', en: 'a 0–5 V voltage as a number 0–1023' },
  { sig: 'analog_write(9, 128)', ru: 'ШИМ 0–255 (только выводы ~3, 5, 6, 9, 10, 11)', en: 'PWM 0–255 (only pins ~3, 5, 6, 9, 10, 11)' },
  { sig: 'delay(500)', ru: 'ждать, мс', en: 'wait, ms' },
  { sig: 'millis()', ru: 'миллисекунд с запуска', en: 'milliseconds since the start' },
  { sig: 'servo_write(9, 90)', ru: 'повернуть сервопривод, 0–180°', en: 'turn a servo, 0–180°' },
  { sig: 'distance(TRIG, ECHO)', ru: 'расстояние дальномера, см', en: 'rangefinder distance, cm' },
  { sig: 'tone(8, 440, 200)', ru: 'звук: вывод, частота Гц, длительность мс', en: 'sound: pin, frequency Hz, duration ms' },
  { sig: 'temperature(4)', ru: 'температура DHT11, °C (и humidity)', en: 'DHT11 temperature, °C (and humidity)' },
  { sig: 'lcd_print(0, "Hi")', ru: 'текст на экран: строка 0 или 1', en: 'text on the screen: row 0 or 1' },
  { sig: 'oled_text(0, 0, "Hi")', ru: 'OLED 128×64: текст в точке x, y; ещё oled_line, oled_circle, oled_rect, oled_clear', en: 'OLED 128×64: text at x, y; also oled_line, oled_circle, oled_rect, oled_clear' },
  { sig: 'pixel(6, 0, 255, 0, 0)', ru: 'NeoPixel: вывод, номер 0–7, красный, зелёный, синий; pixels_fill(6, r, g, b) — все', en: 'NeoPixel: pin, index 0–7, red, green, blue; pixels_fill(6, r, g, b) sets all' },
  { sig: 'stepper(8, 512)', ru: 'шаговый мотор: вывод IN1, шаги (2048 = оборот)', en: 'stepper: the IN1 pin, steps (2048 = one turn)' },
  { sig: 'ir_read(2)', ru: 'кнопка ИК-пульта: "up", "down", "left", "right", "ok", "1"…"9" или ""', en: 'IR remote button: "up", "down", "left", "right", "ok", "1"…"9" or ""' },
  { sig: 'tilt_x()', ru: 'наклон MPU-6050, градусы (и tilt_y, gyro_z)', en: 'MPU-6050 tilt, degrees (and tilt_y, gyro_z)' },
  { sig: 'print(x)', ru: 'вывести в монитор порта', en: 'print to the serial monitor' },
];

/** runs a Python program on the simulated board */
export class BoardSim {
  st: BoardState;
  private gen: Generator<Yield, void, void> | null = null;
  /** the program's own clock, seconds */
  private pt = 0;
  private lang: Lang;
  comps: Comp[];
  an: Analysis;
  inputs: Inputs;

  /** step debugger: stop before every line; `waitStep` holds the program (and its clock) until the next step */
  debug = false;
  waitStep = false;
  vars: [string, string][] = [];
  constructor(src: string, comps: Comp[], an: Analysis, inputs: Inputs, lang: Lang, debug = false) {
    this.debug = debug;
    this.lang = lang;
    this.comps = comps;
    this.an = an;
    this.inputs = inputs;
    this.st = { digital: new Map(), pwm: new Map(), modes: new Map(), tones: new Map(), servo: new Map(), lcd: ['', ''], steps: new Map(), neo: new Map(), oled: [], serial: [], t: 0, status: 'run', err: null, line: 0, warned: new Set() };
    try {
      this.gen = run(compile(src, lang), this.host(), lang, debug);
    } catch (e) {
      this.fail(e);
    }
  }

  private L(ru: string, en: string) {
    return this.lang === 'ru' ? ru : en;
  }
  private fail(e: unknown) {
    this.st.status = 'error';
    this.st.err = e instanceof PyError ? { msg: e.message, line: e.line } : { msg: String((e as Error)?.message ?? e), line: this.st.line };
  }
  private warn(key: string, text: string) {
    if (this.st.warned.has(key)) return;
    this.st.warned.add(key);
    this.log(`⚠ ${text}`);
  }
  log(s: string) {
    this.st.serial.push(s);
    if (this.st.serial.length > 200) this.st.serial.splice(0, 50);
  }
  /** what is wired to a pin number, if anything valid */
  private on(k: number) {
    return this.an.signal[numName(k)];
  }
  private pin(v: Val, line: number): number {
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= BENCH.maxPin) return v;
    throw new PyError(this.L(`Нет такого вывода у ${BENCH.title}: ${fmtVal(v)}`, `${BENCH.title} has no pin ${fmtVal(v)}`), line);
  }

  private host() {
    const num = (v: Val) => (typeof v === 'number' ? v : typeof v === 'boolean' ? (v ? 1 : 0) : 0);
    return {
      consts: { HIGH: 1, LOW: 0, OUTPUT: 'OUTPUT', INPUT: 'INPUT', INPUT_PULLUP: 'INPUT_PULLUP', ...BENCH.consts, LED_BUILTIN: BENCH.led } as Record<string, Val>,
      acts: new Set(['delay']),
      fns: {
        pin_mode: (a: Val[], line: number) => {
          this.st.modes.set(this.pin(a[0], line), String(a[1]));
          return null;
        },
        digital_write: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          if (!this.on(k) && k !== BENCH.led) this.warn(`dw${k}`, this.L(`К выводу ${numName(k)} ничего не подключено`, `Nothing is wired to ${numName(k)}`));
          this.st.digital.set(k, num(a[1]) ? 1 : 0);
          this.st.pwm.delete(k);
          return null;
        },
        digital_read: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          const s = this.on(k);
          const mode = this.st.modes.get(k);
          if (s?.comp.type === 'button') return this.inputs.pressed[s.comp.id] ? 0 : mode === 'INPUT_PULLUP' ? 1 : Math.random() < 0.5 ? 1 : 0;
          if (s?.comp.type === 'pir') return this.inputs.motion ? 1 : 0;
          if (s?.comp.type === 'joy') return this.inputs.joyPressed ? 0 : mode === 'INPUT_PULLUP' ? 1 : Math.random() < 0.5 ? 1 : 0;
          if (this.st.digital.has(k)) return this.st.digital.get(k)!;
          if (mode === 'INPUT_PULLUP') return 1;
          // a pin with nothing on it "floats" and reads noise
          this.warn(`fl${k}`, this.L(`${numName(k)} висит в воздухе — читается случайное значение. Нужен INPUT_PULLUP или подключённый датчик`, `${numName(k)} is floating and reads noise. Use INPUT_PULLUP or wire a sensor`));
          return Math.random() < 0.5 ? 1 : 0;
        },
        analog_read: (a: Val[], line: number) => {
          let k = this.pin(a[0], line);
          if (BENCH.id !== 'esp32' && k < 8 && !this.on(k)) k += 14; // analog_read(0) means A0
          const s = this.on(k);
          if (!isAnalog(numName(k))) throw new PyError(this.L(`analog_read работает только с аналоговыми входами: ${[...BENCH.analog].join(', ')}`, `analog_read only works on the analog inputs: ${[...BENCH.analog].join(', ')}`), line);
          if (s?.comp.type === 'pot') return Math.round(this.inputs.knob);
          if (s?.comp.type === 'ldr') return Math.round(this.inputs.light);
          if (s?.comp.type === 'joy') return Math.round(s.pin === 'x' ? this.inputs.joyX : this.inputs.joyY);
          this.warn(`ar${k}`, this.L(`К ${numName(k)} ничего не подключено — шум`, `Nothing on ${numName(k)}: noise`));
          return 300 + Math.round(Math.random() * 400);
        },
        analog_write: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          const v = Math.max(0, Math.min(255, Math.round(num(a[1]))));
          if (!PWM.has(numName(k))) {
            this.warn(`pw${k}`, this.L(`У ${numName(k)} нет ШИМ — он только включается и выключается.`, `${numName(k)} has no PWM: it only switches on and off.`));
            this.st.digital.set(k, v >= 128 ? 1 : 0);
            this.st.pwm.delete(k);
          } else {
            this.st.pwm.set(k, v);
            this.st.digital.set(k, v > 0 ? 1 : 0);
          }
          return null;
        },
        millis: () => Math.round(this.pt * 1000),
        servo_write: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          if (this.on(k)?.comp.type !== 'servo') this.warn(`sv${k}`, this.L(`На ${numName(k)} нет сервопривода`, `No servo on ${numName(k)}`));
          this.st.servo.set(k, Math.max(0, Math.min(180, num(a[1]))));
          return null;
        },
        distance: (a: Val[], line: number) => {
          const tr = this.pin(a[0], line);
          const ec = this.pin(a[1], line);
          const s = this.on(tr);
          const ok = s?.comp.type === 'sonar' && this.an.at[`${s.comp.id}:t`] === numName(tr) && this.an.at[`${s.comp.id}:e`] === numName(ec);
          if (!ok) {
            this.warn(`ds${tr}`, this.L('Дальномер не найден на этих выводах — distance вернёт 0', 'No rangefinder on those pins: distance returns 0'));
            return 0;
          }
          return Math.round((this.inputs.hand + (Math.random() - 0.5) * 0.6) * 10) / 10;
        },
        tone: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          const dur = a.length > 2 ? num(a[2]) / 1000 : 1e9;
          this.st.tones.set(k, { freq: num(a[1]), until: this.pt + dur });
          return null;
        },
        no_tone: (a: Val[], line: number) => {
          this.st.tones.delete(this.pin(a[0], line));
          return null;
        },
        temperature: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          if (this.on(k)?.comp.type !== 'dht') {
            this.warn(`dh${k}`, this.L(`На ${numName(k)} нет DHT11`, `No DHT11 on ${numName(k)}`));
            return 0;
          }
          return Math.round(this.inputs.temp);
        },
        humidity: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          return this.on(k)?.comp.type === 'dht' ? Math.round(this.inputs.hum) : 0;
        },
        lcd_print: (a: Val[]) => {
          const row = num(a[0]) ? 1 : 0;
          const text = fmtVal(a[1] ?? '').slice(0, 16);
          if (!this.comps.some((c) => c.type === 'lcd' && this.an.valid[c.id])) this.warn('lcd', this.L(`Экран не подключён (GND, питание, SDA → ${BENCH.sda}, SCL → ${BENCH.scl})`, `The screen is not wired (GND, power, SDA → ${BENCH.sda}, SCL → ${BENCH.scl})`));
          this.st.lcd[row] = text;
          return null;
        },
        lcd_clear: () => {
          this.st.lcd = ['', ''];
          return null;
        },
        stepper: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          const s = this.on(k);
          if (s?.comp.type !== 'stepper' || s.pin !== 'a') {
            this.warn(`st${k}`, this.L(`На ${numName(k)} нет вывода IN1 шагового мотора`, `${numName(k)} is not the IN1 of a stepper`));
            return null;
          }
          const m = this.st.steps.get(k) ?? { deg: 0, left: 0 };
          m.left += num(a[1]);
          this.st.steps.set(k, m);
          // the motor turns about 15 revolutions a minute: the program waits while it does
          this.pt += Math.abs(num(a[1])) / 512;
          return null;
        },
        pixel: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          if (this.on(k)?.comp.type !== 'neo') this.warn(`np${k}`, this.L(`На ${numName(k)} нет ленты NeoPixel (DIN)`, `No NeoPixel strip (DIN) on ${numName(k)}`));
          const i = Math.round(num(a[1]));
          if (i < 0 || i > 7) throw new PyError(this.L(`В ленте 8 светодиодов: номер 0–7, а не ${i}`, `The strip has 8 LEDs: index 0–7, not ${i}`), line);
          const px = this.st.neo.get(k) ?? Array.from({ length: 8 }, () => [0, 0, 0] as [number, number, number]);
          const c = (v: Val) => Math.max(0, Math.min(255, Math.round(num(v))));
          px[i] = [c(a[2]), c(a[3]), c(a[4])];
          this.st.neo.set(k, px);
          return null;
        },
        pixels_fill: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          const c = (v: Val) => Math.max(0, Math.min(255, Math.round(num(v))));
          this.st.neo.set(k, Array.from({ length: 8 }, () => [c(a[1]), c(a[2]), c(a[3])] as [number, number, number]));
          return null;
        },
        ir_read: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          if (this.on(k)?.comp.type !== 'ir') {
            this.warn(`ir${k}`, this.L(`На ${numName(k)} нет ИК-приёмника`, `No IR receiver on ${numName(k)}`));
            return '';
          }
          const key = this.inputs.irKey;
          this.inputs.irKey = '';
          return key;
        },
        tilt_x: () => this.mpu(() => Math.round(this.inputs.tiltX + (Math.random() - 0.5) * 0.6)),
        tilt_y: () => this.mpu(() => Math.round(this.inputs.tiltY + (Math.random() - 0.5) * 0.6)),
        gyro_z: () => this.mpu(() => Math.round(this.inputs.gyroZ)),
        oled_clear: () => ((this.st.oled = []), this.oledCheck(), null),
        oled_text: (a: Val[]) => (this.oledOp({ k: 'text', x: num(a[0]), y: num(a[1]), s: fmtVal(a[2] ?? '').slice(0, 21) }), null),
        oled_line: (a: Val[]) => (this.oledOp({ k: 'line', x: num(a[0]), y: num(a[1]), x2: num(a[2]), y2: num(a[3]) }), null),
        oled_circle: (a: Val[]) => (this.oledOp({ k: 'circle', x: num(a[0]), y: num(a[1]), r: num(a[2]) }), null),
        oled_rect: (a: Val[]) => (this.oledOp({ k: 'rect', x: num(a[0]), y: num(a[1]), w: num(a[2]), h: num(a[3]) }), null),
        print: (a: Val[]) => {
          this.log(a.map(fmtVal).join(' '));
          return null;
        },
      },
    };
  }

  /** advance by dt seconds; the program keeps its own clock, so many short delays inside one frame add up exactly */
  step(dt: number) {
    if (this.st.status !== 'run' || this.waitStep) return;
    this.st.t += dt;
    this.spinSteppers(dt);
    this.st.tones.forEach((v, k) => v.until < this.pt && this.st.tones.delete(k));
    if (!this.gen) return;
    let ticks = 0;
    for (let guard = 0; guard < 2000; guard++) {
      if (this.pt > this.st.t) return; // still waiting in delay()
      try {
        const y = this.gen.next();
        if (y.done) {
          this.st.status = 'done';
          return;
        }
        if (y.value.t === 'line') {
          this.st.line = y.value.line;
          this.vars = y.value.vars;
          if (this.debug) {
            this.waitStep = true;
            return;
          }
        } else if (y.value.t === 'act') {
          this.st.line = y.value.line;
          this.pt += Math.max(0, y.value.args[0] ?? 0) / 1000;
        } else {
          // a loop without delay(): it runs as fast as the board, a share of every frame
          this.pt = Math.max(this.pt, this.st.t);
          if (++ticks >= 4) return;
        }
      } catch (e) {
        this.fail(e);
        return;
      }
    }
  }

  private mpu(read: () => number) {
    if (!this.comps.some((c) => c.type === 'mpu' && this.an.valid[c.id])) {
      this.warn('mpu', this.L(`Гироскоп не подключён (питание, SDA → ${BENCH.sda}, SCL → ${BENCH.scl})`, `The gyroscope is not wired (power, SDA → ${BENCH.sda}, SCL → ${BENCH.scl})`));
      return 0;
    }
    return read();
  }
  private oledCheck() {
    if (!this.comps.some((c) => c.type === 'oled' && this.an.valid[c.id])) this.warn('oled', this.L(`OLED не подключён (GND, питание, SDA → ${BENCH.sda}, SCL → ${BENCH.scl})`, `The OLED is not wired (GND, power, SDA → ${BENCH.sda}, SCL → ${BENCH.scl})`));
  }
  private oledOp(op: OledOp) {
    this.oledCheck();
    this.st.oled.push(op);
    if (this.st.oled.length > 60) this.st.oled.splice(0, this.st.oled.length - 60);
  }
  /** turn the stepper shafts toward their targets */
  spinSteppers(dt: number) {
    this.st.steps.forEach((m) => {
      if (!m.left) return;
      const go = Math.sign(m.left) * Math.min(Math.abs(m.left), 512 * dt);
      m.left -= go;
      m.deg += (go / 2048) * 360;
    });
  }

  stop() {
    if (this.st.status === 'run') this.st.status = 'stopped';
  }
  /** run one more line */
  stepLine() {
    this.waitStep = false;
  }
  /** leave the debugger and run on */
  resume() {
    this.debug = false;
    this.waitStep = false;
  }

  /* what the parts show */
  level(k: number | undefined) {
    if (k === undefined) return 0;
    if (this.st.pwm.has(k)) return this.st.pwm.get(k)! / 255;
    return this.st.digital.get(k) ?? 0;
  }
}
