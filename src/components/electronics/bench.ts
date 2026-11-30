// The workbench engine, free of React: the parts that can go on the bench, how their wiring is checked, a program
// written for the circuit (in Python for the simulator and in Arduino C++ to read), and the simulated board that
// runs the Python program pin by pin.

import { compile, fmtVal, PyError, run, Val, Yield } from '../robotics/py';
import { BOARDS } from './data/boards';
import type { PinKind, T2 } from './types';

type Lang = 'ru' | 'en';
const t = (ru: string, en: string): T2 => ({ ru, en });

/* ---------- the board ---------- */

export const S = 52; // px per cm
export const BX = 30;
export const BY = 200;
const UNO = BOARDS.find((b) => b.id === 'uno')!;
export const BW = UNO.model.pcb!.w * S;
export const BD = UNO.model.pcb!.d * S;
export type BoardPin = { id: string; name: string; label: string; kind: PinKind; x: number; y: number; top: boolean };
const canon = (n: string) => n.replace('~', '').replace('TX→1', 'D1').replace('RX←0', 'D0').replace('3.3V', '3V3');
export const BOARD_PINS: BoardPin[] = UNO.model.headers
  .filter((h) => h.style === 'female')
  .flatMap((h) =>
    h.pins.map((p, i) => {
      const x = h.x + (i - (h.pins.length - 1) / 2) * 0.254;
      return { id: '', name: canon(p[0]), label: p[0], kind: p[1], x: BX + (x + UNO.model.pcb!.w / 2) * S, y: BY + (h.z + UNO.model.pcb!.d / 2) * S, top: h.z < 0 };
    }),
  )
  .filter((p) => p.kind !== 'nc')
  .map((p, i) => ({ ...p, id: `B:${p.name}#${i}` }));
export const pinName = (id: string) => id.slice(2).split('#')[0];
export const PWM = new Set(['D3', 'D5', 'D6', 'D9', 'D10', 'D11']);
export const isDigital = (n?: string) => !!n && (/^D\d+$/.test(n) || /^A\d$/.test(n));
export const isAnalog = (n?: string) => !!n && /^A\d$/.test(n);
const isPower = (n: string) => n === '5V' || n === '3V3' || n === 'Vin' || n === 'IOREF';
/** SDA/SCL on the Uno are the same wires as A4/A5 */
const same = (n: string) => (n === 'SDA' ? 'A4' : n === 'SCL' ? 'A5' : n);
/** pin numbers as a program sees them: D0–D13 → 0–13, A0–A5 → 14–19 */
export const pinNum = (n: string) => (n.startsWith('A') ? 14 + Number(n.slice(1)) : Number(n.slice(1)));
export const numName = (k: number) => (k >= 14 ? `A${k - 14}` : `D${k}`);

/* ---------- parts ---------- */

export type CompType = 'led' | 'button' | 'pot' | 'ldr' | 'pir' | 'dht' | 'sonar' | 'servo' | 'buzzer' | 'motor' | 'relay' | 'lcd';
export type Comp = { id: string; type: CompType; x: number; y: number };
export type Wire = { a: string; b: string };

export const COMP: Record<CompType, { name: T2; group: 'in' | 'out' | 'motion'; hint: T2; w: number; h: number; pins: { id: string; label: string; x: number }[] }> = {
  led: { name: t('Светодиод', 'LED'), group: 'out', hint: t('«+» на цифровой вывод (с ~ — можно менять яркость), «−» на GND. Резистор уже стоит.', '“+” to a digital pin (one with ~ can dim), “−” to GND. The resistor is built in.'), w: 70, h: 110, pins: [{ id: 'a', label: '+', x: 22 }, { id: 'k', label: '−', x: 48 }] },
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
    const power = (pid: string, label = 'VCC') => need(g(pid) === '5V' || g(pid) === '3V3', `${label} → ${g(pid)}`, L(`${label} — на 5V`, `${label} to 5V`));
    const gnd = (pid: string) => need(g(pid) === 'GND', 'GND ✓', L('GND — на GND', 'GND to GND'));
    const dig = (pid: string, label: string) => need(isDigital(g(pid)), `${label} ${on(g(pid))}`, L(`${label} — на цифровой вывод`, `${label} to a digital pin`));
    const ana = (pid: string, label: string) => need(isAnalog(g(pid)), `${label} ${on(g(pid))}`, L(`${label} — на аналоговый A0–A5`, `${label} to an analog pin A0–A5`));
    let list: Check[] = [];
    const sig: string[] = [];
    switch (c.type) {
      case 'led':
        list = [dig('a', '«+»'), need(g('k') === 'GND', L('«−» на GND', '“−” on GND'), L('«−» — на GND', '“−” to GND'))];
        sig.push('a');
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
        list = [need(ends.includes('5V') && ends.includes('GND'), L('края на 5V и GND', 'ends on 5V and GND'), L('крайние — на 5V и GND', 'the outer legs to 5V and GND')), ana('w', 'OUT')];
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
        list = [gnd('g'), need(g('v') === '5V', '5V ✓', L('питание — на 5V', 'power to 5V')), dig('s', 'SIG')];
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
      case 'lcd':
        list = [gnd('g'), power('v'), need(g('d') === 'A4', 'SDA → A4', L('SDA — на A4 (или SDA)', 'SDA to A4 (or SDA)')), need(g('c') === 'A5', 'SCL → A5', L('SCL — на A5 (или SCL)', 'SCL to A5 (or SCL)'))];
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
  const n = (c: Comp, p: string) => pinNum(an.at[`${c.id}:${p}`]!);
  const pname = (c: Comp, p: string) => {
    const k = n(c, p);
    return k >= 14 ? `A${k - 14}` : String(k);
  };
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
  cs.push('  Serial.begin(9600);');

  // read the inputs
  if (knob) (pyLoop.push(`value = analog_read(KNOB)          # 0…1023`), cl.push('  int value = analogRead(KNOB);          // 0…1023'));
  if (sonar) (pyLoop.push('cm = distance(TRIG, ECHO)'), cl.push('  digitalWrite(TRIG, HIGH); delayMicroseconds(10); digitalWrite(TRIG, LOW);', '  float cm = pulseIn(ECHO, HIGH, 30000) * 0.0343 / 2;'));
  if (pir) (pyLoop.push('motion = digital_read(PIR)'), cl.push('  int motion = digitalRead(PIR);'));
  if (dht) (pyLoop.push('temp = temperature(DHT)', 'hum = humidity(DHT)'), cl.push('  float temp = dht.readTemperature();', '  float hum = dht.readHumidity();'));
  if (btn) (pyLoop.push('pressed = digital_read(BTN) == LOW   # ' + L('нажата — LOW', 'pressed reads LOW')), cl.push('  bool pressed = digitalRead(BTN) == LOW;'));
  // drive the outputs
  if (led) {
    if (btn) (pyLoop.push('digital_write(LED, HIGH if pressed else LOW)'), cl.push('  digitalWrite(LED, pressed);'));
    else if (pir) (pyLoop.push('digital_write(LED, motion)'), cl.push('  digitalWrite(LED, motion);'));
    else if (knob && pwmLed) (pyLoop.push(`analog_write(LED, value // 4)     # ${L('яркость 0…255', 'brightness 0…255')}`), cl.push('  analogWrite(LED, value / 4);'));
    else if (sonar) (pyLoop.push('digital_write(LED, HIGH if cm < 20 else LOW)'), cl.push('  digitalWrite(LED, cm < 20);'));
    else (pyLoop.push(`digital_write(LED, (millis() // 500) % 2)   # ${L('мигаем', 'blink')}`), cl.push('  digitalWrite(LED, (millis() / 500) % 2);'));
  }
  if (servo) {
    if (knob) (pyLoop.push('servo_write(SERVO, value * 180 // 1023)'), cl.push('  servo.write(map(value, 0, 1023, 0, 180));'));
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
  const show = sonar ? 'cm' : dht ? 'temp' : knob ? 'value' : pir ? 'motion' : btn ? 'pressed' : null;
  if (show) {
    // every tenth pass, so the monitor stays readable
    py.push('n = 0');
    pyLoop.push('n += 1', 'if n % 10 == 0:', `    print(${show})`);
    cl.push(`  Serial.println(${show});`);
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
}

export interface BoardState {
  digital: Map<number, number>;
  pwm: Map<number, number>;
  modes: Map<number, string>;
  tones: Map<number, { freq: number; until: number }>;
  servo: Map<number, number>;
  lcd: [string, string];
  serial: string[];
  t: number;
  status: 'run' | 'done' | 'error' | 'stopped';
  err: { msg: string; line: number } | null;
  line: number;
  warned: Set<string>;
}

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

  constructor(src: string, comps: Comp[], an: Analysis, inputs: Inputs, lang: Lang) {
    this.lang = lang;
    this.comps = comps;
    this.an = an;
    this.inputs = inputs;
    this.st = { digital: new Map(), pwm: new Map(), modes: new Map(), tones: new Map(), servo: new Map(), lcd: ['', ''], serial: [], t: 0, status: 'run', err: null, line: 0, warned: new Set() };
    try {
      this.gen = run(compile(src, lang), this.host(), lang);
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
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 19) return v;
    throw new PyError(this.L(`Нет такого вывода: ${fmtVal(v)}. Цифровые 0–13, аналоговые A0–A5`, `No such pin: ${fmtVal(v)}. Digital 0–13, analog A0–A5`), line);
  }

  private host() {
    const num = (v: Val) => (typeof v === 'number' ? v : typeof v === 'boolean' ? (v ? 1 : 0) : 0);
    return {
      consts: { HIGH: 1, LOW: 0, OUTPUT: 'OUTPUT', INPUT: 'INPUT', INPUT_PULLUP: 'INPUT_PULLUP', A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, LED_BUILTIN: 13 } as Record<string, Val>,
      acts: new Set(['delay']),
      fns: {
        pin_mode: (a: Val[], line: number) => {
          this.st.modes.set(this.pin(a[0], line), String(a[1]));
          return null;
        },
        digital_write: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          if (!this.on(k) && k !== 13) this.warn(`dw${k}`, this.L(`К выводу ${numName(k)} ничего не подключено`, `Nothing is wired to ${numName(k)}`));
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
          if (this.st.digital.has(k)) return this.st.digital.get(k)!;
          if (mode === 'INPUT_PULLUP') return 1;
          // a pin with nothing on it "floats" and reads noise
          this.warn(`fl${k}`, this.L(`${numName(k)} висит в воздухе — читается случайное значение. Нужен INPUT_PULLUP или подключённый датчик`, `${numName(k)} is floating and reads noise. Use INPUT_PULLUP or wire a sensor`));
          return Math.random() < 0.5 ? 1 : 0;
        },
        analog_read: (a: Val[], line: number) => {
          let k = this.pin(a[0], line);
          if (k < 6 && !this.on(k)) k += 14; // analog_read(0) means A0
          const s = this.on(k);
          if (k < 14) throw new PyError(this.L('analog_read работает только с A0–A5', 'analog_read only works on A0–A5'), line);
          if (s?.comp.type === 'pot') return Math.round(this.inputs.knob);
          if (s?.comp.type === 'ldr') return Math.round(this.inputs.light);
          this.warn(`ar${k}`, this.L(`К ${numName(k)} ничего не подключено — шум`, `Nothing on ${numName(k)}: noise`));
          return 300 + Math.round(Math.random() * 400);
        },
        analog_write: (a: Val[], line: number) => {
          const k = this.pin(a[0], line);
          const v = Math.max(0, Math.min(255, Math.round(num(a[1]))));
          if (!PWM.has(numName(k))) {
            this.warn(`pw${k}`, this.L(`У ${numName(k)} нет ШИМ — он только включается и выключается. ШИМ: ~3, 5, 6, 9, 10, 11`, `${numName(k)} has no PWM: it only switches on and off. PWM: ~3, 5, 6, 9, 10, 11`));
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
          if (!this.comps.some((c) => c.type === 'lcd' && this.an.valid[c.id])) this.warn('lcd', this.L('Экран не подключён (GND, 5V, SDA → A4, SCL → A5)', 'The screen is not wired (GND, 5V, SDA → A4, SCL → A5)'));
          this.st.lcd[row] = text;
          return null;
        },
        lcd_clear: () => {
          this.st.lcd = ['', ''];
          return null;
        },
        print: (a: Val[]) => {
          this.log(a.map(fmtVal).join(' '));
          return null;
        },
      },
    };
  }

  /** advance by dt seconds; the program keeps its own clock, so many short delays inside one frame add up exactly */
  step(dt: number) {
    if (this.st.status !== 'run') return;
    this.st.t += dt;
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
        if (y.value.t === 'act') {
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

  stop() {
    if (this.st.status === 'run') this.st.status = 'stopped';
  }

  /* what the parts show */
  level(k: number | undefined) {
    if (k === undefined) return 0;
    if (this.st.pwm.has(k)) return this.st.pwm.get(k)! / 255;
    return this.st.digital.get(k) ?? 0;
  }
}
