// The robot driven by a Python program: the worlds it can be dropped into and one simulation step.
// Kept free of React so the example programs can be checked headless.

import { compile, fmtVal, PyError, run, Val, Yield } from './py';
import { bodyCorners, customTrack, clampPower, hitsWall, lightAt, makeRobot, nearestAround, onRobot, RANGE_MAX, rangeAt, Robot, ROOMS, Seg, stepRobot, Track, TRACKS, Vec } from './robot';

type T2 = { ru: string; en: string };
export const PY_DT = 1 / 240;
export const PY_CTRL = 1 / 50;

const box = (x0: number, y0: number, x1: number, y1: number): Seg[] => [
  [{ x: x0, y: y0 }, { x: x1, y: y0 }],
  [{ x: x1, y: y0 }, { x: x1, y: y1 }],
  [{ x: x1, y: y1 }, { x: x0, y: y1 }],
  [{ x: x0, y: y1 }, { x: x0, y: y0 }],
];
const BORDER = box(1, 1, 239, 149);
const UP = -Math.PI / 2;

export interface World {
  id: string;
  name: T2;
  goal: T2;
  start: { x: number; y: number; th: number };
  walls: Seg[];
  stars?: Vec[];
  track?: Track;
  exit?: { x: number; y: number; r: number };
  /** stop this far from the wall ahead, cm */
  stopAt?: number;
  /** an olympiad task: points for the cargo, the return to base and the time, as at robot contests */
  olymp?: boolean;
  /** coloured squares on the floor, read by color(); the robot must stop on the red one */
  colors?: boolean;
  /** a sumo ring: a dark disc with a white edge and a rival robot on it */
  sumo?: { x: number; y: number; r: number };
  cone: number;
  starter: string;
  example: string;
}

const starPoints = (x: number, y: number, side: number) => {
  const out: Vec[] = [];
  let p = { x, y };
  let h = 0;
  for (let i = 0; i < 5; i++) {
    p = { x: p.x + side * Math.cos(h), y: p.y + side * Math.sin(h) };
    out.push(p);
    h += (144 * Math.PI) / 180;
  }
  return out;
};

export const WORLDS: World[] = [
  {
    id: 'square',
    name: { ru: 'Квадрат', en: 'Square' },
    goal: { ru: 'Объедь квадрат со стороной 60 см через все звёзды. Напиши это циклом for — четыре строки вместо восьми.', en: 'Drive a 60 cm square through every star. Write it with a for loop: four lines instead of eight.' },
    start: { x: 60, y: 120, th: UP },
    stars: [{ x: 60, y: 60 }, { x: 120, y: 60 }, { x: 120, y: 120 }, { x: 60, y: 120 }],
    walls: BORDER,
    cone: 0.26,
    starter: `# Вперёд на 60 см и поворот направо на 90°
forward(60)
right(90)
# Допиши: повтори это 4 раза
# for i in range(4):
#     ...
`,
    example: `# Квадрат: 4 раза «сторона + поворот»
for i in range(4):
    forward(60)
    right(90)
`,
  },
  {
    id: 'star',
    name: { ru: 'Звезда', en: 'Star' },
    goal: { ru: 'Нарисуй звезду со стороной 100 см. Робот должен развернуться на 720° за 5 поворотов — какой угол у одного?', en: 'Draw a star with 100 cm sides. The robot turns 720° in 5 turns: what is one angle?' },
    start: { x: 70, y: 62, th: 0 },
    stars: starPoints(70, 62, 100),
    walls: BORDER,
    cone: 0.26,
    starter: `side = 100
angle = 90   # подбери угол
for i in range(5):
    forward(side)
    right(angle)
`,
    example: `side = 100
angle = 720 / 5   # = 144°
for i in range(5):
    forward(side)
    right(angle)
`,
  },
  {
    id: 'wall',
    name: { ru: 'Стоп у стены', en: 'Stop at the wall' },
    goal: { ru: 'Подъедь к стене и остановись в 20 см от неё (±2 см). Расстояние даёт sonar(). Робот не знает, где стена, — только то, что видит датчик.', en: 'Drive to the wall and stop 20 cm from it (±2 cm). sonar() gives the distance. The robot does not know where the wall is, only what the sensor sees.' },
    start: { x: 30, y: 75, th: 0 },
    walls: ROOMS[0].walls,
    stopAt: 20,
    cone: 0.26,
    starter: `motors(50, 50)        # оба мотора на 50 %
while sonar() > 20:   # пока стена дальше 20 см…
    pass              # …ничего не делаем, едем
stop()
wait(1)
print("Стоп на", sonar(), "см")   # почему не ровно 20?
`,
    example: `# П-регулятор: чем дальше стена, тем быстрее едем
kp = 3
while True:
    e = sonar() - 20          # ошибка, см
    p = max(-60, min(60, kp * e))
    if abs(e) < 0.5:
        p = 0
    elif abs(p) < 10:
        p = 10 * e / abs(e)   # ниже ~8 % мотор не трогается с места
    motors(p, p)
`,
  },
  {
    id: 'line',
    name: { ru: 'По линии', en: 'Line' },
    goal: { ru: 'Пройди полный круг по чёрной линии. Датчики light_left() и light_right() дают 0–100: белое ≈ 92, чёрное ≈ 8.', en: 'Drive a full lap along the black line. light_left() and light_right() give 0–100: white ≈ 92, black ≈ 8.' },
    start: { x: TRACKS[0].start.x, y: TRACKS[0].start.y, th: TRACKS[0].start.th },
    track: TRACKS[0],
    walls: [],
    cone: 0.26,
    starter: `# Релейный алгоритм на двух датчиках
while True:
    if light_left() < 50:      # левый на чёрном — линия ушла влево
        motors(5, 45)
    elif light_right() < 50:   # правый на чёрном — линия ушла вправо
        motors(45, 5)
    else:
        motors(45, 45)
`,
    example: `# П-регулятор: поворачиваем тем сильнее, чем больше разница датчиков
speed = 45
kp = 0.5
while True:
    e = light_left() - light_right()
    motors(speed + kp * e, speed - kp * e)
`,
  },
  {
    id: 'maze',
    name: { ru: 'Лабиринт', en: 'Maze' },
    goal: { ru: 'Выведи робота к выходу по правилу правой руки: держи стену справа (sonar_right()), а стена впереди (sonar()) — поворачивай налево.', en: 'Take the robot to the exit by the right-hand rule: keep the wall on the right (sonar_right()); a wall ahead (sonar()) means turn left.' },
    start: ROOMS[2].start,
    walls: ROOMS[2].walls,
    exit: ROOMS[2].goal,
    cone: 0.13,
    starter: `# Правило правой руки — допиши условия
while True:
    if sonar() < 16:
        motors(-30, 30)       # стена впереди: налево на месте
    else:
        motors(60, 60)
`,
    example: `side = 12      # держим стену справа на 12 см
kp = 5
while True:
    front = sonar()
    right = sonar_right()
    if front < 16:
        motors(-33, 33)        # стена впереди: налево
    elif right > 45:
        motors(60, 12)         # стена справа кончилась: направо
    else:
        u = max(-36, min(36, kp * (right - side)))
        motors(60 + u, 60 - u)
`,
  },
  {
    id: 'olymp',
    name: { ru: 'Олимпиада', en: 'Olympiad' },
    goal: {
      ru: 'Задача в духе олимпиад по робототехнике: забери три груза по порядку (жёлтые звёзды), объедь склад в центре и вернись на базу (оранжевый круг). Баллы: 15 за каждый груз, 25 за возвращение и до 30 за скорость. Удар о стену заканчивает попытку.',
      en: 'A task in the spirit of robotics contests: pick up three loads in order (the yellow stars), go round the warehouse in the middle and return to base (the orange circle). Points: 15 per load, 25 for the return and up to 30 for speed. Hitting a wall ends the attempt.',
    },
    start: { x: 25, y: 125, th: UP },
    walls: [...BORDER, ...box(90, 60, 150, 100)],
    stars: [{ x: 25, y: 40 }, { x: 200, y: 40 }, { x: 200, y: 120 }],
    exit: { x: 25, y: 125, r: 14 },
    olymp: true,
    cone: 0.26,
    starter: `# Первый груз прямо впереди. Допиши маршрут дальше
forward(85)
right(90)
`,
    example: `# Маршрут: вверх, направо, вниз и обратно на базу
def leg(d):
    forward(d, 70)
    right(90, 70)

leg(85)
leg(175)
leg(80)
forward(175, 70)
`,
  },
  {
    id: 'colors',
    name: { ru: 'Цвета', en: 'Colours' },
    goal: {
      ru: 'На полу четыре цветных квадрата, и каждый запуск они меняются местами. Датчик цвета color() говорит, что под роботом: "red", "green", "blue", "yellow" или "white". Остановись точно на красном.',
      en: 'Four coloured squares lie on the floor, and every run they swap places. The colour sensor color() says what is under the robot: "red", "green", "blue", "yellow" or "white". Stop right on the red one.',
    },
    start: { x: 22, y: 75, th: 0 },
    walls: [],
    colors: true,
    cone: 0.26,
    starter: `# Едем вперёд и печатаем, какой цвет под датчиком
for i in range(8):
    forward(25)
    print(color())
`,
    example: `# Едем, пока не увидим красный, — и стоп
while color() != "red":
    motors(35, 35)
stop()
print("Красный найден!")
`,
  },
  {
    id: 'sumo',
    name: { ru: 'Робо-сумо', en: 'Robot sumo' },
    goal: {
      ru: 'Вытолкни робота-соперника с ринга и сам не выпади. Ринг чёрный, край белый: light() > 50 — ты на краю. sonar() видит соперника впереди. Соперник ищет тебя, крутясь на месте, и атакует, когда увидит.',
      en: 'Push the rival robot out of the ring without falling out yourself. The ring is black with a white edge: light() > 50 means you are on the edge. sonar() sees the rival ahead. The rival spins looking for you and attacks once it sees you.',
    },
    start: { x: 85, y: 75, th: 0 },
    walls: [],
    sumo: { x: 120, y: 75, r: 62 },
    cone: 0.3,
    starter: `# Ищем соперника и толкаем
while True:
    if light() > 50:          # белый край под нами — назад и развернуться
        motors(-60, -60)
        wait(0.3)
        right(120)
    elif sonar() < 60:        # соперник впереди — полный вперёд
        motors(90, 90)
    else:
        motors(30, -30)       # крутимся и ищем
`,
    example: `# Атака на полной мощности, защита от края и память о том, где соперник был виден
turn = 1                  # куда крутиться при поиске: 1 — вправо, -1 — влево
while True:
    if light() > 50:          # край ринга
        motors(-80, -80)
        wait(0.35)
        right(150, 80)
    elif sonar() < 90:        # соперник прямо — толкаем
        motors(100, 100)
    elif sonar_left() < 60:   # слева — запоминаем и поворачиваем туда
        turn = -1
        motors(-55, 55)
    elif sonar_right() < 60:
        turn = 1
        motors(55, -55)
    else:
        motors(45 * turn, -45 * turn)
`,
  },
  {
    id: 'custom',
    name: { ru: 'Своя карта', en: 'My map' },
    goal: {
      ru: 'Нарисуй свою карту: стены и финиш — для лабиринта, или линию — для гонки. Поставь старт, напиши программу и поделись картой с друзьями по ссылке.',
      en: 'Draw your own map: walls and a finish for a maze, or a line for a race. Place the start, write a program and share the map with friends by a link.',
    },
    start: { x: 30, y: 30, th: 0 },
    walls: BORDER,
    cone: 0.2,
    starter: `# Правило правой руки: подойдёт для большинства лабиринтов
while True:
    if sonar() < 16:
        motors(-33, 33)
    elif sonar_right() > 45:
        motors(60, 12)
    else:
        motors(60, 60)
`,
    example: `# Для линии: П-регулятор на двух датчиках
speed = 45
kp = 0.5
while True:
    e = light_left() - light_right()
    motors(speed + kp * e, speed - kp * e)
`,
  },
  {
    id: 'free',
    name: { ru: 'Песочница', en: 'Sandbox' },
    goal: { ru: 'Свободное поле: рисуй узоры следом робота. Попробуй спираль, цветок из квадратов или свою функцию def.', en: 'An open field: draw patterns with the robot’s trail. Try a spiral, a flower of squares or your own def function.' },
    start: { x: 120, y: 75, th: 0 },
    walls: [],
    cone: 0.26,
    starter: `# Спираль: каждая сторона длиннее предыдущей
for i in range(1, 16):
    forward(i * 4)
    right(90)
`,
    example: `# Цветок из шести квадратов
def square(a):
    for i in range(4):
        forward(a)
        right(90)

for k in range(6):
    square(30)
    right(60)
`,
  },
];

/** a map drawn by a learner: walls, a line to follow, the start and the finish (all in cm) */
export interface CustomMap {
  walls: [number, number, number, number][];
  line: [number, number][];
  start: [number, number, number];
  exit: [number, number] | null;
}
export const EMPTY_MAP: CustomMap = { walls: [], line: [], start: [30, 30, 0], exit: null };

/** the world for a drawn map, built on the "custom" mission's texts and programs */
export function customWorld(m: CustomMap): World {
  const base = WORLDS.find((w) => w.id === 'custom')!;
  const track = customTrack(m.line.map(([x, y]) => ({ x, y }))) ?? undefined;
  const walls: Seg[] = [...BORDER, ...m.walls.map(([a, b, c, d]) => [{ x: a, y: b }, { x: c, y: d }] as Seg)];
  return {
    ...base,
    walls: track ? [] : walls,
    track,
    start: track ? track.start : { x: m.start[0], y: m.start[1], th: (m.start[2] * Math.PI) / 180 },
    exit: !track && m.exit ? { x: m.exit[0], y: m.exit[1], r: 14 } : undefined,
  };
}

export type PyStatus = 'run' | 'done' | 'win' | 'crash' | 'error' | 'lost' | 'timeout' | 'stopped';

type Pending = { t: 'move'; sign: number; dist: number; e0: number; top: number; settle: number } | { t: 'turn'; top: number; settle: number } | { t: 'wait'; until: number };

/** one run of a program in a world */
export class PySim {
  w: World;
  r: Robot;
  out: string[] = [];
  status: PyStatus = 'run';
  err: { msg: string; line: number } | null = null;
  line = 0;
  t = 0;
  got = 0;
  /** lap progress along the line, in points of the track */
  prog = 0;
  idx = -1;
  offFor = 0;
  restFor = 0;
  hd: number;
  /** this run's floor squares */
  tiles: { x: number; c: string }[] = [];
  private onRed = 0;
  /** values the program sends to plot(), up to three series, and the sensors recorded as the robot drives */
  plots: number[][] = [];
  hist: { front: number[]; ll: number[]; lr: number[]; vl: number[]; vr: number[] } = { front: [], ll: [], lr: [], vl: [], vr: [] };
  private histT = 0;
  /** the rival in the sumo ring */
  foe: Robot | null = null;
  private foeTurn = 1;
  private foePow = 60;
  private gen: Generator<Yield, void, void> | null = null;
  private pending: Pending | null = null;
  private ctrl = 0;
  /** set by motors(): the next move starts from the heading the robot has then, not the last one held */
  private free = false;
  private lang: 'ru' | 'en';

  /** step debugger, as on the workbench: the world stands still while waiting for the next step */
  debug = false;
  waitStep = false;
  vars: [string, string][] = [];
  /** in a duel the rival is another learner's program: a second simulation that drives `foe` */
  rival: PySim | null = null;
  constructor(w: World, src: string | null, lang: 'ru' | 'en', debug = false, foeSrc?: string) {
    this.debug = debug;
    this.w = w;
    this.lang = lang;
    this.r = makeRobot(w.start.x, w.start.y, w.start.th);
    this.hd = w.start.th;
    if (w.colors) {
      const cs = ['red', 'green', 'blue', 'yellow'].sort(() => Math.random() - 0.5);
      this.tiles = cs.map((c, i) => ({ x: 70 + i * 45, c }));
    }
    if (w.sumo) {
      // the rival starts somewhere on the far half of the ring, turned any way
      const an = (Math.random() - 0.5) * 2.2;
      this.foe = makeRobot(w.sumo.x + Math.cos(an) * 34, w.sumo.y + Math.sin(an) * 34, Math.random() * Math.PI * 2);
      this.foeTurn = Math.random() < 0.5 ? 1 : -1;
      this.foePow = 55 + Math.random() * 20;
      if (foeSrc !== undefined) {
        // a fair bout: face to face across the centre lines, as in a real tournament
        // (each turned a little at random, so two equal programs do not always stall)
        const j = () => (Math.random() - 0.5) * 0.35;
        const th = j();
        this.r = makeRobot(w.sumo.x - 35, w.sumo.y, th);
        this.hd = th;
        this.rival = new PySim({ ...w, start: { x: w.sumo.x + 35, y: w.sumo.y, th: Math.PI + j() } }, foeSrc, lang);
        this.rival.foe = this.r;
        this.foe = this.rival.r;
      }
    }
    if (src === null) {
      this.status = 'stopped';
      return;
    }
    try {
      const prog = compile(src, lang);
      this.gen = run(prog, this.host(), lang, debug);
    } catch (e) {
      this.fail(e);
    }
  }

  private L(ru: string, en: string) {
    return this.lang === 'ru' ? ru : en;
  }

  private fail(e: unknown) {
    this.status = 'error';
    this.r.pl = this.r.pr = 0;
    if (e instanceof PyError) this.err = { msg: e.message, line: e.line };
    else this.err = { msg: String((e as Error)?.message ?? e), line: this.line };
  }

  sensors(): Vec[] {
    return [onRobot(this.r, 8, -2), onRobot(this.r, 8, 2)];
  }
  /** the colour under a point of the floor */
  colorAt(p: Vec) {
    const t = this.tiles.find((q) => Math.abs(p.x - q.x) < 15 && Math.abs(p.y - 75) < 15);
    return t ? t.c : 'white';
  }
  light(p: Vec) {
    if (this.w.colors) {
      const c = this.colorAt(p);
      return Math.round((c === 'white' ? 92 : c === 'yellow' ? 80 : c === 'green' ? 45 : c === 'red' ? 35 : 25) + (Math.random() - 0.5) * 2);
    }
    const g = this.w.sumo;
    if (g) return Math.round((Math.hypot(p.x - g.x, p.y - g.y) > g.r - 5 ? 92 : 10) + (Math.random() - 0.5) * 2);
    return this.w.track ? Math.round(lightAt(this.w.track, p) + (Math.random() - 0.5) * 2) : 92;
  }
  range(side: 'front' | 'right' | 'left') {
    const f = this.foe;
    if (f) {
      // pressed against the rival, the sensor's own front is already inside its body: it reads a couple of centimetres
      const off = side === 'front' ? 0 : side === 'right' ? Math.PI / 2 : -Math.PI / 2;
      const d = Math.hypot(f.x - this.r.x, f.y - this.r.y);
      let da = Math.atan2(f.y - this.r.y, f.x - this.r.x) - this.r.th - off;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      if (d < 21 && Math.abs(da) < 0.45) return Math.round(Math.max(1, d - 16) * 10) / 10 + 1;
    }
    return Math.round(rangeAt(this.r, side, this.obstacles(), this.w.cone).d * 10) / 10;
  }
  /** what a rangefinder can see: the walls, or the rival's body in the sumo ring */
  obstacles(): Seg[] {
    if (!this.foe) return this.w.walls;
    const c = bodyCorners(this.foe);
    return c.map((p, i) => [p, c[(i + 1) % 4]] as Seg);
  }
  /** the rival: waits a second (the start signal), spins to find the robot, charges, and keeps off the edge */
  private foeBrain() {
    const f = this.foe!;
    const g = this.w.sumo!;
    if (this.t < 1) return;
    const dx = this.r.x - f.x;
    const dy = this.r.y - f.y;
    let da = Math.atan2(dy, dx) - f.th;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    const ahead = onRobot(f, 12, 0);
    const touching = Math.hypot(dx, dy) < 18;
    if (!touching && Math.hypot(ahead.x - g.x, ahead.y - g.y) > g.r - 4) {
      f.pl = -45;
      f.pr = -20;
    } else if (touching && Math.abs(da) < 0.45) {
      f.pl = f.pr = this.foePow; // locked: shove straight ahead
    } else if (Math.abs(da) < 0.3 && Math.hypot(dx, dy) < 110) {
      f.pl = this.foePow + da * 30;
      f.pr = this.foePow - da * 30;
    } else {
      f.pl = 32 * this.foeTurn;
      f.pr = -32 * this.foeTurn;
    }
  }
  /** two bodies in contact: a robot whose front faces the other pushes it along its own heading; the pair moves by
   *  the sum of the pushes (so the stronger one wins and two equal ones stall), and the bodies never overlap */
  private shove(ax: number, ay: number, bx: number, by: number) {
    const a = this.r;
    const b = this.foe!;
    const minD = 15.5;
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 0.01;
    if (d >= minD + 0.3) return;
    const push = (r: Robot, o: Robot) => {
      const v = (r.vl + r.vr) / 2;
      let da = Math.atan2(o.y - r.y, o.x - r.x) - r.th;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      return v > 0 && Math.abs(da) < 0.8 ? { x: Math.cos(r.th) * v, y: Math.sin(r.th) * v } : null;
    };
    const pa = push(a, b);
    const pb = push(b, a);
    if (pa || pb) {
      const vx = ((pa?.x ?? 0) + (pb?.x ?? 0)) * 0.7;
      const vy = ((pa?.y ?? 0) + (pb?.y ?? 0)) * 0.7;
      // the one not pushing keeps whatever its own wheels add along the push
      a.x = ax + vx * PY_DT + (pa ? 0 : a.x - ax);
      a.y = ay + vy * PY_DT + (pa ? 0 : a.y - ay);
      b.x = bx + vx * PY_DT + (pb ? 0 : b.x - bx);
      b.y = by + vy * PY_DT + (pb ? 0 : b.y - by);
    }
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d2 = Math.hypot(dx, dy) || 0.01;
    if (d2 < minD) {
      const o = (minD - d2) / 2;
      b.x += (dx / d2) * o;
      b.y += (dy / d2) * o;
      a.x -= (dx / d2) * o;
      a.y -= (dy / d2) * o;
    }
  }

  private host() {
    const n = (a: Val[], i: number, d = 0) => (typeof a[i] === 'number' ? (a[i] as number) : d);
    return {
      acts: new Set(['forward', 'back', 'left', 'right', 'wait']),
      fns: {
        motors: (a: Val[], line: number) => {
          if (a.length < 2) throw new PyError(this.L('motors(левый, правый) — нужны две мощности от −100 до 100', 'motors(left, right) needs two powers from −100 to 100'), line);
          this.free = true;
          this.r.pl = clampPower(n(a, 0));
          this.r.pr = clampPower(n(a, 1));
          return null;
        },
        stop: () => ((this.r.pl = this.r.pr = 0), null),
        distance: () => this.range('front'),
        color: () => this.colorAt(onRobot(this.r, 8, 0)),
        plot: (a: Val[]) => {
          a.slice(0, 3).forEach((v, i) => {
            const s = (this.plots[i] ??= []);
            s.push(typeof v === 'number' ? v : typeof v === 'boolean' ? (v ? 1 : 0) : 0);
            if (s.length > 600) s.splice(0, 200);
          });
          return null;
        },
        sonar: () => this.range('front'),
        sonar_right: () => this.range('right'),
        sonar_left: () => this.range('left'),
        light_left: () => this.light(this.sensors()[0]),
        light_right: () => this.light(this.sensors()[1]),
        light: () => this.light(onRobot(this.r, 8, 0)),
        encoder: () => Math.round(((this.r.el + this.r.er) / 2) * 10) / 10,
        gyro: () => Math.round((((this.r.th - this.w.start.th) * 180) / Math.PI) * 10) / 10,
        time: () => Math.round(this.t * 100) / 100,
        print: (a: Val[]) => {
          this.out.push(a.map(fmtVal).join(' '));
          if (this.out.length > 300) this.out.splice(0, 100);
          return null;
        },
      },
    };
  }

  private act(y: Extract<Yield, { t: 'act' }>) {
    const [v, pw] = y.args;
    const top = Math.max(15, Math.min(100, pw ?? 60));
    if (this.free) {
      this.hd = this.r.th;
      this.free = false;
    }
    if (y.name === 'wait') this.pending = { t: 'wait', until: this.t + Math.max(0, v ?? 0) };
    else if (y.name === 'forward' || y.name === 'back') this.pending = { t: 'move', sign: y.name === 'forward' ? 1 : -1, dist: Math.abs(v ?? 0), e0: (this.r.el + this.r.er) / 2, top, settle: 0 };
    else {
      this.hd += ((y.name === 'right' ? 1 : -1) * (v ?? 0) * Math.PI) / 180;
      this.pending = { t: 'turn', top, settle: 0 };
    }
  }

  /** the controller: finish the command in progress, or let the program run on */
  private control() {
    const p = this.pending;
    const r = this.r;
    const lim = (x: number, m: number) => Math.max(-m, Math.min(m, x));
    const eh = ((this.hd - r.th) * 180) / Math.PI;
    if (p?.t === 'move') {
      const rem = p.dist - p.sign * ((r.el + r.er) / 2 - p.e0);
      let pw = lim(rem * 4, p.top);
      if (Math.abs(rem) > 0.5 && Math.abs(pw) < 10) pw = 10 * Math.sign(rem);
      const corr = lim(eh * 1.5, 15);
      r.pl = p.sign * pw + corr;
      r.pr = p.sign * pw - corr;
      if (Math.abs(rem) < 0.5 && Math.abs(r.vl + r.vr) < 3) p.settle += PY_CTRL;
      if (p.settle > 0.1) {
        r.pl = r.pr = 0;
        this.pending = null;
      }
    } else if (p?.t === 'turn') {
      let pw = lim(eh * 0.9, p.top * 0.6);
      if (Math.abs(eh) > 0.4 && Math.abs(pw) < 10) pw = 10 * Math.sign(eh);
      r.pl = pw;
      r.pr = -pw;
      if (Math.abs(eh) < 0.6 && Math.abs(r.vl - r.vr) < 1.5) p.settle += PY_CTRL;
      if (p.settle > 0.1) {
        r.pl = r.pr = 0;
        this.pending = null;
      }
    } else if (p?.t === 'wait' && this.t >= p.until) this.pending = null;
    if (this.pending || !this.gen) return;
    try {
      for (let guard = 0; guard < 500; guard++) {
        const y = this.gen.next();
        if (y.done) {
          this.status = 'done';
          r.pl = r.pr = 0;
          this.gen = null;
        } else if (y.value.t === 'line') {
          this.line = y.value.line;
          this.vars = y.value.vars;
          if (this.debug) {
            this.waitStep = true;
            return;
          }
          continue;
        } else if (y.value.t === 'act') {
          this.line = y.value.line;
          this.act(y.value);
        }
        break;
      }
    } catch (e) {
      this.fail(e);
    }
  }

  stepLine() {
    this.waitStep = false;
  }
  resume() {
    this.debug = false;
    this.waitStep = false;
  }

  get running() {
    return this.status === 'run' || this.status === 'done';
  }

  stop() {
    if (this.status === 'run') this.status = 'stopped';
    this.gen = null;
    this.pending = null;
    this.r.pl = this.r.pr = 0;
  }

  /** advance by `dt` seconds of simulated time */
  step(dt: number) {
    if (this.waitStep) return;
    const ends = this.status !== 'run' && this.status !== 'done';
    let left = dt;
    while (left > 1e-9) {
      left -= PY_DT;
      if (ends) {
        stepRobot(this.r, PY_DT);
        if (this.foe) stepRobot(this.foe, PY_DT);
        continue;
      }
      this.ctrl += PY_DT;
      if (this.ctrl >= PY_CTRL && this.status === 'run') {
        this.ctrl -= PY_CTRL;
        this.control();
        if (this.rival) {
          this.rival.t = this.t;
          if (this.rival.status === 'run') this.rival.control();
        } else if (this.foe) this.foeBrain();
        if ((this.status as PyStatus) === 'error') return;
      }
      const was = this.foe && [this.r.x, this.r.y, this.foe.x, this.foe.y];
      stepRobot(this.r, PY_DT);
      if (this.foe && was) {
        stepRobot(this.foe, PY_DT);
        this.shove(was[0], was[1], was[2], was[3]);
      }
      this.t += PY_DT;
      this.record();
      this.check();
      if (this.status !== 'run' && this.status !== 'done') {
        if (this.status !== 'win' || this.foe) this.r.pl = this.r.pr = 0;
        if (this.foe) this.foe.pl = this.foe.pr = 0;
        this.gen = null;
        this.pending = null;
        if (this.status === 'crash') this.r.vl = this.r.vr = 0;
        return;
      }
      if (this.status === 'done' && this.finishedEarly()) return;
    }
  }

  /** the sensors over time, for the chart under the field */
  private record() {
    this.histT += PY_DT;
    if (this.histT < 0.05) return;
    this.histT = 0;
    const h = this.hist;
    const push = (a: number[], v: number) => {
      a.push(v);
      if (a.length > 600) a.splice(0, 200);
    };
    if (this.w.walls.length || this.foe) push(h.front, Math.min(150, this.range('front')));
    if (this.w.track || this.w.sumo || this.w.colors) {
      const [a, b] = this.sensors();
      push(h.ll, this.light(a));
      push(h.lr, this.light(b));
    }
    push(h.vl, this.r.vl);
    push(h.vr, this.r.vr);
  }

  /** a program that ended: decide the outcome once the robot has rolled to a stop */
  private finishedEarly() {
    const r = this.r;
    if (Math.abs(r.vl) + Math.abs(r.vr) > 0.3) return false;
    const w = this.w;
    if (w.sumo) return false; // the bout goes on until someone is out of the ring
    if (w.olymp) {
      this.status = 'stopped';
      return true;
    }
    if (w.colors) {
      this.status = this.colorAt(onRobot(r, 8, 0)) === 'red' ? 'win' : 'stopped';
      return true;
    }
    if (w.stars) this.status = this.got >= w.stars.length ? 'win' : 'done';
    else if (w.stopAt !== undefined) this.status = Math.abs(this.range('front') - w.stopAt) <= 2 ? 'win' : 'done';
    else this.status = 'done';
    if (this.status === 'done') this.status = 'stopped';
    return true;
  }

  private check() {
    const w = this.w;
    const r = this.r;
    if (w.walls.length && hitsWall(r, w.walls)) {
      r.crashed = true;
      this.status = 'crash';
      return;
    }
    if (r.x < -10 || r.y < -10 || r.x > 250 || r.y > 160) {
      this.status = 'lost';
      return;
    }
    if (w.colors && this.status === 'run') {
      // a program that keeps running wins once the robot rests on red
      const rest = Math.abs(r.vl) + Math.abs(r.vr) < 0.3;
      this.onRed = rest && this.t > 0.5 && this.colorAt(onRobot(r, 8, 0)) === 'red' ? this.onRed + PY_DT : 0;
      if (this.onRed > 0.6) this.status = 'win';
    }
    if (w.sumo && this.foe) {
      const g = w.sumo;
      if (Math.hypot(r.x - g.x, r.y - g.y) > g.r + 2) this.status = 'lost';
      else if (Math.hypot(this.foe.x - g.x, this.foe.y - g.y) > g.r + 2) this.status = 'win';
      else if (this.t > 60) this.status = 'timeout';
      return;
    }
    if (w.stars) {
      const s = w.stars[this.got];
      if (s && Math.hypot(r.x - s.x, r.y - s.y) < 9) this.got++;
    }
    if (w.exit && Math.hypot(r.x - w.exit.x, r.y - w.exit.y) < w.exit.r && (!w.olymp || this.got >= (w.stars?.length ?? 0))) this.status = 'win';
    if (w.stopAt !== undefined && this.status === 'run') {
      // a program that keeps running (a regulator in a loop) wins once the robot rests in the zone
      const rest = Math.abs(r.vl) + Math.abs(r.vr) < 0.3;
      this.restFor = rest && this.t > 1 ? this.restFor + PY_DT : 0;
      if (this.restFor > 0.6 && Math.abs(this.range('front') - w.stopAt) <= 2) this.status = 'win';
    }
    if (w.track) {
      const f = onRobot(r, 8, 0);
      const near = nearestAround(w.track, f, this.idx);
      const N = w.track.pts.length;
      if (near.i >= 0 && near.d < 12) {
        if (this.idx >= 0) {
          let d = near.i - this.idx;
          if (d > N / 2) d -= N;
          if (d < -N / 2) d += N;
          this.prog += d;
        }
        this.idx = near.i;
        this.offFor = 0;
      } else this.offFor += PY_DT;
      if (this.offFor > 1) this.status = 'lost';
      if (this.prog >= N - 2) this.status = 'win';
    }
    if (this.t > (w.olymp ? 90 : 180)) this.status = 'timeout';
  }

  /** olympiad points: 15 per load, 25 for the return, up to 30 for speed */
  score() {
    if (!this.w.olymp) return 0;
    const back = this.status === 'win';
    return this.got * 15 + (back ? 25 : 0) + (back ? Math.max(0, Math.round(30 - Math.max(0, this.t - 20))) : 0);
  }

  lapShare() {
    return this.w.track ? Math.max(0, Math.min(1, this.prog / this.w.track.pts.length)) : 0;
  }
}

export { RANGE_MAX };
