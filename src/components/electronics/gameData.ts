// "Robot workshop": the rules a device must obey (pins, power, logic levels, drivers) and the customers' orders.
// Everything is computed from the parts a player puts in the box, so the same checks work for a free project.

import type { T2 } from './types';

const t = (ru: string, en: string): T2 => ({ ru, en });

export type Cap =
  | 'brain'
  | 'vision'
  | 'light-sense'
  | 'distance'
  | 'line'
  | 'motion'
  | 'tilt'
  | 'temp'
  | 'knob'
  | 'display'
  | 'sound'
  | 'light'
  | 'drive'
  | 'servo'
  | 'stepper'
  | 'switch'
  | 'battery'
  | 'regulator'
  | 'wifi'
  | 'bluetooth';

export const CAP_NAMES: Record<Cap, T2> = {
  brain: t('управляющая плата', 'a control board'),
  vision: t('камера и нейросети', 'a camera and neural networks'),
  'light-sense': t('чувствует свет', 'senses light'),
  distance: t('меряет расстояние', 'measures distance'),
  line: t('видит линию', 'sees a line'),
  motion: t('замечает движение', 'notices motion'),
  tilt: t('чувствует поворот', 'feels turning'),
  temp: t('меряет температуру', 'measures temperature'),
  knob: t('ручка настройки', 'a setting knob'),
  display: t('показывает текст', 'shows text'),
  sound: t('издаёт звук', 'makes sound'),
  light: t('светится', 'lights up'),
  drive: t('ездит на колёсах', 'drives on wheels'),
  servo: t('поворачивает на угол', 'turns to an angle'),
  stepper: t('точно поворачивает шагами', 'turns precisely in steps'),
  switch: t('включает мощную нагрузку', 'switches a big load'),
  battery: t('работает от батарей', 'runs on batteries'),
  regulator: t('стабильные 5 В для сервоприводов', 'steady 5 V for servos'),
  wifi: t('Wi-Fi', 'Wi-Fi'),
  bluetooth: t('Bluetooth', 'Bluetooth'),
};

/** what a part brings to a device and what it costs it */
export interface Spec {
  price: number;
  caps: Cap[];
  /** pins it takes: digital, PWM, analog, I²C (shared bus), UART */
  dig?: number;
  pwm?: number;
  ana?: number;
  i2c?: boolean;
  uart?: boolean;
  /** current from the 5 V rail, mA */
  ma?: number;
  /** its signals are 5 V: on a 3.3 V board they need a level shifter */
  logic5?: boolean;
  /** a DC motor that needs a driver channel */
  motor?: boolean;
  /** a driver: how many DC motors it can drive */
  channels?: number;
  /** a board: what it offers */
  board?: { dig: number; pwm: number; ana: number; logic: 3.3 | 5; wifi?: boolean; bt?: boolean; computer?: boolean; ma5v: number };
}

export const SPECS: Record<string, Spec> = {
  uno: { price: 25, caps: ['brain'], board: { dig: 14, pwm: 6, ana: 6, logic: 5, ma5v: 500 } },
  nano: { price: 6, caps: ['brain'], board: { dig: 14, pwm: 6, ana: 8, logic: 5, ma5v: 400 } },
  mega: { price: 45, caps: ['brain'], board: { dig: 54, pwm: 15, ana: 16, logic: 5, ma5v: 500 } },
  esp32: { price: 5, caps: ['brain', 'wifi', 'bluetooth'], board: { dig: 25, pwm: 16, ana: 15, logic: 3.3, wifi: true, bt: true, ma5v: 500 } },
  nodemcu: { price: 3, caps: ['brain', 'wifi'], board: { dig: 9, pwm: 9, ana: 1, logic: 3.3, wifi: true, ma5v: 400 } },
  pico: { price: 4, caps: ['brain'], board: { dig: 26, pwm: 16, ana: 3, logic: 3.3, ma5v: 400 } },
  bluepill: { price: 3, caps: ['brain'], board: { dig: 32, pwm: 15, ana: 10, logic: 3.3, ma5v: 300 } },
  rpi4: { price: 55, caps: ['brain', 'vision', 'wifi', 'bluetooth'], ma: 3000, board: { dig: 26, pwm: 4, ana: 0, logic: 3.3, wifi: true, bt: true, computer: true, ma5v: 1000 } },
  hcsr04: { price: 1, caps: ['distance'], dig: 2, ma: 15, logic5: true },
  tcrt5000: { price: 0.5, caps: ['line'], ana: 1, ma: 20 },
  mpu6050: { price: 2, caps: ['tilt'], i2c: true, ma: 5 },
  dht11: { price: 1, caps: ['temp'], dig: 1, ma: 3 },
  pir: { price: 1, caps: ['motion'], dig: 1, ma: 1 },
  ldr: { price: 0.1, caps: ['light-sense'], ana: 1 },
  pot: { price: 0.3, caps: ['knob'], ana: 1, ma: 1 },
  ttmotor: { price: 1, caps: [], motor: true },
  sg90: { price: 2, caps: ['servo'], pwm: 1, ma: 250 },
  mg996r: { price: 5, caps: ['servo'], pwm: 1, ma: 1000 },
  stepper: { price: 2, caps: ['stepper'], dig: 4, ma: 240 },
  l298n: { price: 2, caps: [], channels: 2, pwm: 2, dig: 4, ma: 40 },
  tb6612: { price: 3, caps: [], channels: 2, pwm: 2, dig: 5, ma: 2 },
  battery4aa: { price: 1, caps: ['battery'] },
  lm2596: { price: 1, caps: ['regulator'] },
  relay: { price: 1, caps: ['switch'], dig: 1, ma: 70 },
  led: { price: 0.05, caps: ['light'], dig: 1, ma: 15 },
  buzzer: { price: 0.3, caps: ['sound'], dig: 1, ma: 20 },
  lcd1602: { price: 3, caps: ['display'], i2c: true, ma: 30, logic5: true },
  oled: { price: 3, caps: ['display'], i2c: true, ma: 20 },
  hc05: { price: 4, caps: ['bluetooth'], uart: true, ma: 40 },
};

export type Box = Record<string, number>;

export interface Verdict {
  cost: number;
  caps: Map<Cap, number>;
  errors: T2[];
  warnings: T2[];
  board?: string;
  pins: { dig: number; pwm: number; ana: number; capDig: number; capPwm: number; capAna: number };
  ma: number;
}

/** checks a box of parts against the rules of electronics */
export function judge(box: Box): Verdict {
  const ids = Object.keys(box).filter((k) => box[k] > 0 && SPECS[k]);
  const each = (fn: (s: Spec, n: number, id: string) => void) => ids.forEach((id) => fn(SPECS[id], box[id], id));
  let cost = 0;
  const caps = new Map<Cap, number>();
  each((s, n) => {
    cost += s.price * n;
    s.caps.forEach((c) => caps.set(c, (caps.get(c) ?? 0) + n));
  });
  const errors: T2[] = [];
  const warnings: T2[] = [];
  const boards = ids.filter((id) => SPECS[id].board);
  const micro = boards.filter((id) => !SPECS[id].board!.computer);
  const computer = boards.find((id) => SPECS[id].board!.computer);
  const nBoards = boards.reduce((a, id) => a + box[id], 0);
  // the board that drives the pins: a microcontroller if there is one, else the computer
  const main = micro[0] ?? computer;
  if (!main) errors.push(t('Нет управляющей платы — некому выполнять программу.', 'No control board: nothing runs the program.'));
  if (micro.reduce((a, id) => a + box[id], 0) > 1) errors.push(t('Два микроконтроллера в одном устройстве — лишнее. Оставь один (компьютер Raspberry Pi + один микроконтроллер — можно).', 'Two microcontrollers in one device is too many. Keep one (a Raspberry Pi computer plus one microcontroller is fine).'));
  if (nBoards > 2) errors.push(t('Слишком много плат.', 'Too many boards.'));
  const B = main ? SPECS[main].board! : undefined;
  // pins
  let dig = 0;
  let pwm = 0;
  let ana = 0;
  let i2c = false;
  let uart = 0;
  each((s, n) => {
    if (s.board) return;
    dig += (s.dig ?? 0) * n;
    pwm += (s.pwm ?? 0) * n;
    ana += (s.ana ?? 0) * n;
    if (s.i2c) i2c = true;
    if (s.uart) uart += n;
  });
  // the I²C bus takes two pins (on the Uno they are A4/A5), a UART module two
  if (i2c) dig += 2;
  dig += uart * 2;
  const pins = { dig, pwm, ana, capDig: B?.dig ?? 0, capPwm: B?.pwm ?? 0, capAna: B?.ana ?? 0 };
  if (B) {
    // analog inputs can also act as digital pins on most boards
    const spareAna = Math.max(0, B.ana - ana);
    if (pwm > B.pwm) errors.push(t(`Нужно ${pwm} выводов с ШИМ, а у платы ${B.pwm}. Возьми плату побольше (Mega, ESP32).`, `${pwm} PWM pins are needed but the board has ${B.pwm}. Take a bigger board (Mega, ESP32).`));
    if (ana > B.ana) errors.push(B.ana === 0 ? t('У Raspberry Pi нет аналоговых входов: аналоговые датчики подключают через Arduino или АЦП.', 'A Raspberry Pi has no analog inputs: analog sensors go through an Arduino or an ADC.') : t(`Нужно ${ana} аналоговых входов, а у платы ${B.ana}.`, `${ana} analog inputs are needed but the board has ${B.ana}.`));
    if (dig + pwm > B.dig + spareAna) errors.push(t(`Не хватает выводов: нужно ${dig + pwm}, а у платы ${B.dig}${spareAna ? ` (+${spareAna} свободных аналоговых)` : ''}.`, `Not enough pins: ${dig + pwm} needed, the board has ${B.dig}${spareAna ? ` (+${spareAna} spare analog)` : ''}.`));
    if (B.logic === 3.3) {
      const five = ids.filter((id) => SPECS[id].logic5);
      if (five.length) warnings.push(t('Плата на 3,3 В, а некоторые модули отвечают сигналом 5 В (дальномер HC-SR04, экран LCD). Нужен делитель или преобразователь уровней.', 'The board is 3.3 V but some modules answer with 5 V signals (the HC-SR04, the LCD). A divider or level shifter is needed.'));
    }
  }
  // motors and drivers
  const motors = ids.filter((id) => SPECS[id].motor).reduce((a, id) => a + box[id], 0);
  const channels = ids.reduce((a, id) => a + (SPECS[id].channels ?? 0) * box[id], 0);
  if (motors && channels < motors) errors.push(channels ? t(`Драйверу не хватает каналов: моторов ${motors}, каналов ${channels} (один драйвер — два мотора).`, `The drivers lack channels: ${motors} motors, ${channels} channels (one driver, two motors).`) : t('Моторы нельзя подключать к плате напрямую — нужен драйвер (L298N или TB6612).', 'Motors cannot go straight to the board: a driver is needed (L298N or TB6612).'));
  if (motors) caps.set('drive', motors);
  if (channels && !motors) warnings.push(t('Драйвер есть, а моторов нет — он лишний.', 'There is a driver but no motors: it is not needed.'));
  if (motors === 1) warnings.push(t('С одним мотором робот будет ездить только по кругу — для поворотов нужны два.', 'With one motor the robot only drives in circles: two are needed to steer.'));
  // power
  let ma = 0;
  each((s, n) => !s.board && (ma += (s.ma ?? 0) * n));
  const hasBattery = (caps.get('battery') ?? 0) > 0;
  const hasReg = (caps.get('regulator') ?? 0) > 0;
  const servoMa = ids.filter((id) => SPECS[id].caps.includes('servo')).reduce((a, id) => a + (SPECS[id].ma ?? 0) * box[id], 0);
  if ((motors || servoMa || computer || ids.includes('stepper')) && !hasBattery) errors.push(t('Моторам, сервоприводам и Raspberry Pi нужен свой источник — добавь батареи. От USB компьютера они не потянут.', 'Motors, servos and a Raspberry Pi need their own supply: add batteries. A computer’s USB cannot power them.'));
  if (B && servoMa > B.ma5v * 0.6 && !hasReg) errors.push(t(`Сервоприводам нужно до ${servoMa} мА — вывод 5V платы столько не даст, плата будет перезагружаться. Добавь преобразователь LM2596.`, `The servos need up to ${servoMa} mA: the board’s 5V pin cannot give that and the board will keep resetting. Add an LM2596 converter.`));
  if (computer && !hasReg) errors.push(t('Raspberry Pi нужны ровные 5 В и 3 А — от батарей только через преобразователь LM2596.', 'A Raspberry Pi needs a steady 5 V at 3 A: from batteries only through an LM2596 converter.'));
  if (computer && micro.length === 0 && motors) warnings.push(t('Linux не выдаёт точных импульсов для моторов — обычно рядом ставят Arduino.', 'Linux does not make precise motor pulses: an Arduino usually sits next to it.'));
  if (hasReg && !hasBattery) errors.push(t('Преобразователю нужен вход — добавь батареи.', 'The converter needs an input: add batteries.'));
  if (ids.includes('hc05') && B?.bt) warnings.push(t('У платы уже есть Bluetooth — модуль HC-05 лишний.', 'The board already has Bluetooth: the HC-05 is not needed.'));
  if (B?.bt) caps.set('bluetooth', (caps.get('bluetooth') ?? 0) + 1);
  if (B?.wifi && !caps.has('wifi')) caps.set('wifi', 1);
  return { cost: Math.round(cost * 100) / 100, caps, errors, warnings, board: main, pins, ma };
}

/* ---------- the orders ---------- */

export interface Order {
  id: string;
  client: T2;
  title: T2;
  story: T2;
  /** what the device must be able to do, and how many of each */
  needs: Partial<Record<Cap, number>>;
  budget: number;
  /** the cost of a good solution: three stars at or under it */
  par: number;
  /** parts that are off the shelf for this order (to keep the puzzle honest) */
  hint: T2;
}

export const ORDERS: Order[] = [
  {
    id: 'nightlight',
    client: t('Бабушка Айгуль', 'Grandma Aigul'),
    title: t('Ночник', 'A night light'),
    story: t('«Хочу, чтобы в коридоре ночью сам загорался свет, а днём не горел».', '“I want the hall light to come on by itself at night and stay off in the day.”'),
    needs: { brain: 1, 'light-sense': 1, light: 1 },
    budget: 12,
    par: 3.2,
    hint: t('Самая дешёвая плата с аналоговым входом справится.', 'The cheapest board with an analog input will do.'),
  },
  {
    id: 'parking',
    client: t('Водитель Нурлан', 'Driver Nurlan'),
    title: t('Парктроник', 'A parking sensor'),
    story: t('«Сдаю назад в гараж и всё время задеваю стену. Нужна пищалка: чем ближе — тем чаще».', '“I keep hitting the wall reversing into the garage. I need a beeper: the closer, the faster.”'),
    needs: { brain: 1, distance: 1, sound: 1 },
    budget: 15,
    par: 7.3,
    hint: t('Дальномер отвечает сигналом 5 В — плата на 5 В проще.', 'The rangefinder answers in 5 V: a 5 V board is simpler.'),
  },
  {
    id: 'weather',
    client: t('Учитель географии', 'The geography teacher'),
    title: t('Метеостанция с Wi-Fi', 'A Wi-Fi weather station'),
    story: t('«Пусть температура видна на экране в классе и отправляется в интернет».', '“Show the temperature on a screen in class and send it to the internet.”'),
    needs: { brain: 1, temp: 1, display: 1, wifi: 1 },
    budget: 20,
    par: 7,
    hint: t('Wi-Fi есть прямо на некоторых платах. Какой экран работает от 3,3 В?', 'Some boards have Wi-Fi built in. Which screen runs on 3.3 V?'),
  },
  {
    id: 'alarm',
    client: t('Магазин «Береке»', 'The Bereke shop'),
    title: t('Сигнализация', 'An alarm'),
    story: t('«Если ночью кто-то ходит по складу — сирена и прожектор на 220 В».', '“If someone walks in the store room at night: a siren and a 220 V floodlight.”'),
    needs: { brain: 1, motion: 1, sound: 1, switch: 1 },
    budget: 15,
    par: 5.3,
    hint: t('Прожектор плата сама не включит — нужен посредник.', 'The board cannot switch a floodlight itself: it needs a go-between.'),
  },
  {
    id: 'linebot',
    client: t('Кружок робототехники', 'The robotics club'),
    title: t('Робот для гонок по линии', 'A line-racing robot'),
    story: t('«Соревнования в субботу! Робот должен ехать по чёрной линии на двух колёсах».', '“The race is on Saturday! The robot must follow a black line on two wheels.”'),
    needs: { brain: 1, line: 2, drive: 2, battery: 1 },
    budget: 25,
    par: 9,
    hint: t('Сколько моторов на один драйвер? Нужна ли большая плата?', 'How many motors per driver? Is a big board needed?'),
  },
  {
    id: 'phonebot',
    client: t('Ученик 6 «Б»', 'A 6th-grader'),
    title: t('Машинка на пульте с телефона', 'A phone-controlled car'),
    story: t('«Хочу управлять машинкой с телефона и чтобы она сама тормозила перед стеной».', '“I want to drive a car from my phone, and it should brake before a wall by itself.”'),
    needs: { brain: 1, bluetooth: 1, drive: 2, distance: 1, battery: 1 },
    budget: 25,
    par: 16,
    hint: t('Bluetooth бывает отдельным модулем — а бывает уже на плате.', 'Bluetooth comes as a separate module or already on the board.'),
  },
  {
    id: 'arm',
    client: t('Завод «Ала-Тоо»', 'The Ala-Too factory'),
    title: t('Рука-манипулятор', 'A robot arm'),
    story: t('«Нужна учебная рука: 4 сустава, лёгкие детали до 50 г, управление четырьмя ручками».', '“A training arm: 4 joints, light parts up to 50 g, controlled with four knobs.”'),
    needs: { brain: 1, servo: 4, knob: 4, battery: 1, regulator: 1 },
    budget: 30,
    par: 14.2,
    hint: t('Сильные сервоприводы берут много тока. Хватит ли выводов ШИМ и аналоговых входов?', 'Strong servos draw a lot of current. Are there enough PWM pins and analog inputs?'),
  },
  {
    id: 'smartbot',
    client: t('Университет', 'The university'),
    title: t('Робот, который видит', 'A robot that sees'),
    story: t('«Робот должен узнавать предметы камерой, объезжать препятствия и держать курс по гироскопу».', '“The robot must recognise objects with a camera, avoid obstacles and hold its heading by a gyro.”'),
    needs: { brain: 1, vision: 1, drive: 2, distance: 1, tilt: 1, battery: 1, regulator: 1 },
    budget: 90,
    par: 70,
    hint: t('Нейросетям нужен компьютер, а точным импульсам моторов — микроконтроллер.', 'Neural networks need a computer; precise motor pulses need a microcontroller.'),
  },
];

/** stars for a solved order: 0 if it does not work */
export function stars(o: Order, v: Verdict) {
  const missing = (Object.entries(o.needs) as [Cap, number][]).filter(([c, n]) => (v.caps.get(c) ?? 0) < n);
  if (v.errors.length || missing.length) return { stars: 0, missing };
  let s = 1;
  if (v.cost <= o.budget) s = 2;
  if (v.cost <= o.par + 1e-9 && !v.warnings.length) s = 3;
  return { stars: s, missing };
}
