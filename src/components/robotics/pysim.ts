// The robot driven by a Python program: the worlds it can be dropped into and one simulation step.
// Kept free of React so the example programs can be checked headless.

import { compile, fmtVal, PyError, run, Val, Yield } from './py';
import { clampPower, hitsWall, lightAt, makeRobot, nearestAround, onRobot, RANGE_MAX, rangeAt, Robot, ROOMS, Seg, stepRobot, Track, TRACKS, Vec } from './robot';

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
  private gen: Generator<Yield, void, void> | null = null;
  private pending: Pending | null = null;
  private ctrl = 0;
  /** set by motors(): the next move starts from the heading the robot has then, not the last one held */
  private free = false;
  private lang: 'ru' | 'en';

  constructor(w: World, src: string | null, lang: 'ru' | 'en') {
    this.w = w;
    this.lang = lang;
    this.r = makeRobot(w.start.x, w.start.y, w.start.th);
    this.hd = w.start.th;
    if (src === null) {
      this.status = 'stopped';
      return;
    }
    try {
      const prog = compile(src, lang);
      this.gen = run(prog, this.host(), lang);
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
  light(p: Vec) {
    return this.w.track ? Math.round(lightAt(this.w.track, p) + (Math.random() - 0.5) * 2) : 92;
  }
  range(side: 'front' | 'right' | 'left') {
    return Math.round(rangeAt(this.r, side, this.w.walls, this.w.cone).d * 10) / 10;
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
      const y = this.gen.next();
      if (y.done) {
        this.status = 'done';
        r.pl = r.pr = 0;
        this.gen = null;
      } else if (y.value.t === 'act') {
        this.line = y.value.line;
        this.act(y.value);
      }
    } catch (e) {
      this.fail(e);
    }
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
    const ends = this.status !== 'run' && this.status !== 'done';
    let left = dt;
    while (left > 1e-9) {
      left -= PY_DT;
      if (ends) {
        stepRobot(this.r, PY_DT);
        continue;
      }
      this.ctrl += PY_DT;
      if (this.ctrl >= PY_CTRL && this.status === 'run') {
        this.ctrl -= PY_CTRL;
        this.control();
        if ((this.status as PyStatus) === 'error') return;
      }
      stepRobot(this.r, PY_DT);
      this.t += PY_DT;
      this.check();
      if (this.status !== 'run' && this.status !== 'done') {
        if (this.status !== 'win') this.r.pl = this.r.pr = 0;
        this.gen = null;
        this.pending = null;
        if (this.status === 'crash') this.r.vl = this.r.vr = 0;
        return;
      }
      if (this.status === 'done' && this.finishedEarly()) return;
    }
  }

  /** a program that ended: decide the outcome once the robot has rolled to a stop */
  private finishedEarly() {
    const r = this.r;
    if (Math.abs(r.vl) + Math.abs(r.vr) > 0.3) return false;
    const w = this.w;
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
    if (w.stars) {
      const s = w.stars[this.got];
      if (s && Math.hypot(r.x - s.x, r.y - s.y) < 9) this.got++;
    }
    if (w.exit && Math.hypot(r.x - w.exit.x, r.y - w.exit.y) < w.exit.r) this.status = 'win';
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
    if (this.t > 180) this.status = 'timeout';
  }

  lapShare() {
    return this.w.track ? Math.max(0, Math.min(1, this.prog / this.w.track.pts.length)) : 0;
  }
}

export { RANGE_MAX };
