// A small two-wheeled robot on a table, seen from above. World units are centimetres, y points down (as on the
// canvas), heading 0 looks along +x and grows clockwise on screen. Motors do not jump to a new speed: each wheel
// follows its command with a short lag, like a real gear motor with inertia.

export type Vec = { x: number; y: number };
export type Seg = [Vec, Vec];

export const ROBOT = {
  /** distance between the wheels */
  base: 12,
  /** body size */
  len: 17,
  wid: 15,
  /** wheel speed at 100 % power */
  vmax: 40,
  /** motor lag: time to reach ~63 % of a new speed */
  tau: 0.12,
  /** below this power a gear motor cannot overcome its own friction and stays put */
  dead: 8,
  /** wheel radius, for revolutions and odometry */
  wheelR: 2.8,
};

export interface Robot {
  x: number;
  y: number;
  th: number;
  /** wheel speeds now, cm/s */
  vl: number;
  vr: number;
  /** motor commands, −100…100 % */
  pl: number;
  pr: number;
  /** distance each wheel has rolled (the encoders), cm */
  el: number;
  er: number;
  trail: Vec[];
  crashed: boolean;
}

export const makeRobot = (x: number, y: number, th: number): Robot => ({ x, y, th, vl: 0, vr: 0, pl: 0, pr: 0, el: 0, er: 0, trail: [{ x, y }], crashed: false });

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const clampPower = (p: number) => clamp(p, -100, 100);

/** one physics step */
export function stepRobot(r: Robot, dt: number) {
  const k = 1 - Math.exp(-dt / ROBOT.tau);
  const eff = (p: number) => (Math.abs(p) < ROBOT.dead ? 0 : clampPower(p));
  r.vl += ((eff(r.pl) / 100) * ROBOT.vmax - r.vl) * k;
  r.vr += ((eff(r.pr) / 100) * ROBOT.vmax - r.vr) * k;
  const v = (r.vl + r.vr) / 2;
  const w = (r.vl - r.vr) / ROBOT.base; // left faster → turns right (clockwise on screen)
  const mid = r.th + (w * dt) / 2;
  r.x += v * Math.cos(mid) * dt;
  r.y += v * Math.sin(mid) * dt;
  r.th += w * dt;
  r.el += r.vl * dt;
  r.er += r.vr * dt;
  const last = r.trail[r.trail.length - 1];
  if (Math.hypot(r.x - last.x, r.y - last.y) > 1.5) {
    r.trail.push({ x: r.x, y: r.y });
    if (r.trail.length > 4000) r.trail.splice(0, 1000);
  }
}

/** a point fixed on the robot: `f` cm ahead of the axle, `s` cm to the right */
export function onRobot(r: Robot, f: number, s: number): Vec {
  const c = Math.cos(r.th);
  const sn = Math.sin(r.th);
  return { x: r.x + c * f - sn * s, y: r.y + sn * f + c * s };
}

/** the four corners of the body */
export function bodyCorners(r: Robot): Vec[] {
  const b = -ROBOT.len * 0.35;
  const f = ROBOT.len * 0.65;
  const h = ROBOT.wid / 2;
  return [onRobot(r, f, -h), onRobot(r, f, h), onRobot(r, b, h), onRobot(r, b, -h)];
}

/* ---------- lines on the table ---------- */

export interface Track {
  id: string;
  name: { ru: string; en: string };
  pts: Vec[];
  length: number;
  start: { x: number; y: number; th: number };
  /** lap times for three stars, seconds */
  stars: [number, number, number];
  /** cells of segment indices for quick distance queries */
  grid: Map<string, number[]>;
}

export const FIELD = { w: 240, h: 150 };
const LINE_HALF = 1.25; // a 2.5 cm black tape
const CELL = 10;

function buildTrack(id: string, name: Track['name'], fn: (t: number) => Vec, stars: Track['stars'], startT = 0): Track {
  const raw: Vec[] = [];
  const N = 2000;
  for (let i = 0; i < N; i++) raw.push(fn(i / N));
  // resample to ~1 cm spacing
  const pts: Vec[] = [raw[0]];
  let acc = 0;
  for (let i = 1; i <= N; i++) {
    const a = raw[i - 1];
    const b = raw[i % N];
    acc += Math.hypot(b.x - a.x, b.y - a.y);
    if (acc >= 1) {
      pts.push(b);
      acc = 0;
    }
  }
  let length = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    length += Math.hypot(b.x - a.x, b.y - a.y);
  }
  const grid = new Map<string, number[]>();
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const x0 = Math.floor((Math.min(a.x, b.x) - 4) / CELL);
    const x1 = Math.floor((Math.max(a.x, b.x) + 4) / CELL);
    const y0 = Math.floor((Math.min(a.y, b.y) - 4) / CELL);
    const y1 = Math.floor((Math.max(a.y, b.y) + 4) / CELL);
    for (let gx = x0; gx <= x1; gx++)
      for (let gy = y0; gy <= y1; gy++) {
        const key = `${gx},${gy}`;
        const arr = grid.get(key);
        if (arr) arr.push(i);
        else grid.set(key, [i]);
      }
  }
  const s = fn(startT);
  const s2 = fn(startT + 0.002);
  return { id, name, pts, length, grid, stars, start: { x: s.x, y: s.y, th: Math.atan2(s2.y - s.y, s2.x - s.x) } };
}

/** a closed line through the points a learner clicked, smoothed (Catmull-Rom) */
export function customTrack(pts: Vec[]): Track | null {
  if (pts.length < 3) return null;
  const n = pts.length;
  const at = (i: number) => pts[((i % n) + n) % n];
  const fn = (t: number): Vec => {
    const f = t * n;
    const i = Math.floor(f);
    const u = f - i;
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c = (a: number, b: number, c2: number, d: number) => 0.5 * (2 * b + (-a + c2) * u + (2 * a - 5 * b + 4 * c2 - d) * u * u + (-a + 3 * b - 3 * c2 + d) * u * u * u);
    return { x: c(p0.x, p1.x, p2.x, p3.x), y: c(p0.y, p1.y, p2.y, p3.y) };
  };
  return buildTrack('custom', { ru: 'Своя трасса', en: 'Custom track' }, fn, [999, 999, 999], 0.02);
}

function segDist(p: Vec, a: Vec, b: Vec) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy || 1;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l2, 0, 1);
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

/** distance from a point to the line and the index of the nearest segment (−1 if far away) */
export function nearestOnTrack(tr: Track, p: Vec): { d: number; i: number } {
  const arr = tr.grid.get(`${Math.floor(p.x / CELL)},${Math.floor(p.y / CELL)}`);
  if (!arr) return { d: Infinity, i: -1 };
  let best = Infinity;
  let bi = -1;
  for (const i of arr) {
    const d = segDist(p, tr.pts[i], tr.pts[(i + 1) % tr.pts.length]);
    if (d < best) {
      best = d;
      bi = i;
    }
  }
  return { d: best, i: bi };
}

/** like nearestOnTrack, but only looks at the stretch around segment `near` (for following progress along a lap) */
export function nearestAround(tr: Track, p: Vec, near: number, win = 30): { d: number; i: number } {
  if (near < 0) return nearestOnTrack(tr, p);
  const N = tr.pts.length;
  let best = Infinity;
  let bi = -1;
  for (let k = -win; k <= win; k++) {
    const i = (((near + k) % N) + N) % N;
    const d = segDist(p, tr.pts[i], tr.pts[(i + 1) % N]);
    if (d < best) {
      best = d;
      bi = i;
    }
  }
  return best < 12 ? { d: best, i: bi } : nearestOnTrack(tr, p);
}

/** a closed polyline with its corners rounded to radius `r`, as a function of 0…1 along it */
function rounded(P: Vec[], r: number): (t: number) => Vec {
  const pts: Vec[] = [];
  const n = P.length;
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n];
    const b = P[i];
    const c = P[(i + 1) % n];
    const la = Math.hypot(a.x - b.x, a.y - b.y);
    const lc = Math.hypot(c.x - b.x, c.y - b.y);
    const ua = { x: (a.x - b.x) / la, y: (a.y - b.y) / la };
    const uc = { x: (c.x - b.x) / lc, y: (c.y - b.y) / lc };
    const half = Math.acos(Math.max(-1, Math.min(1, ua.x * uc.x + ua.y * uc.y))) / 2;
    const cut = Math.min(r / Math.tan(half), la / 2, lc / 2);
    const p0 = { x: b.x + ua.x * cut, y: b.y + ua.y * cut };
    const p1 = { x: b.x + uc.x * cut, y: b.y + uc.y * cut };
    // a quadratic curve through the corner is close enough to an arc for a tape line
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      pts.push({ x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * b.x + t * t * p1.x, y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * b.y + t * t * p1.y });
    }
  }
  const lens = pts.map((q, i) => Math.hypot(pts[(i + 1) % pts.length].x - q.x, pts[(i + 1) % pts.length].y - q.y));
  const total = lens.reduce((x, y) => x + y, 0);
  return (t) => {
    let d = (((t % 1) + 1) % 1) * total;
    for (let i = 0; i < pts.length; i++) {
      if (d <= lens[i] || i === pts.length - 1) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        const f = lens[i] ? Math.min(1, d / lens[i]) : 0;
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      }
      d -= lens[i];
    }
    return pts[0];
  };
}

/** what a reflected-light sensor reads over the table: ~92 on white, ~8 on the black line, smooth at the edge */
export function lightAt(tr: Track, p: Vec) {
  const { d } = nearestOnTrack(tr, p);
  // the sensor sees a spot about 1.6 cm across, so the edge is a ramp, not a step
  const dark = clamp((LINE_HALF + 0.8 - d) / 1.6, 0, 1);
  return 92 - 84 * dark;
}

const TAU = Math.PI * 2;
export const TRACKS: Track[] = [
  buildTrack(
    'oval',
    { ru: 'Овал', en: 'Oval' },
    (t) => {
      // a stadium: two straights and two half-circles
      const r = 42;
      const L = 90;
      const per = 2 * L + TAU * r;
      let s = t * per;
      const cx = 120;
      const cy = 75;
      if (s < L) return { x: cx - L / 2 + s, y: cy - r };
      s -= L;
      if (s < Math.PI * r) {
        const a = -Math.PI / 2 + s / r;
        return { x: cx + L / 2 + r * Math.cos(a), y: cy + r * Math.sin(a) };
      }
      s -= Math.PI * r;
      if (s < L) return { x: cx + L / 2 - s, y: cy + r };
      s -= L;
      const a = Math.PI / 2 + s / r;
      return { x: cx - L / 2 + r * Math.cos(a), y: cy + r * Math.sin(a) };
    },
    [24, 18, 14],
    0.1,
  ),
  buildTrack(
    'eight',
    { ru: 'Восьмёрка', en: 'Figure eight' },
    (t) => {
      const a = t * TAU;
      return { x: 120 + 92 * Math.sin(a), y: 75 + 50 * Math.sin(a) * Math.cos(a) * 1.25 };
    },
    [26, 19, 15],
  ),
  buildTrack(
    'wave',
    { ru: 'Серпантин', en: 'Serpentine' },
    (t) => {
      const a = t * TAU;
      const r = 50 + 12 * Math.sin(5 * a);
      return { x: 120 + r * 1.75 * Math.cos(a), y: 75 + r * Math.sin(a) * 1.05 };
    },
    [34, 26, 20],
  ),
  buildTrack(
    'sharp',
    { ru: 'Прямые углы', en: 'Right angles' },
    rounded(
      [{ x: 30, y: 25 }, { x: 210, y: 25 }, { x: 210, y: 125 }, { x: 155, y: 125 }, { x: 155, y: 72 }, { x: 90, y: 72 }, { x: 90, y: 125 }, { x: 30, y: 125 }],
      9,
    ),
    [44, 30, 20],
    0.06,
  ),
];

/* ---------- walls and the rangefinder ---------- */

export interface Room {
  id: string;
  name: { ru: string; en: string };
  walls: Seg[];
  start: { x: number; y: number; th: number };
  /** the finish zone, if the room has one */
  goal?: { x: number; y: number; r: number };
}

const box = (x0: number, y0: number, x1: number, y1: number): Seg[] => [
  [{ x: x0, y: y0 }, { x: x1, y: y0 }],
  [{ x: x1, y: y0 }, { x: x1, y: y1 }],
  [{ x: x1, y: y1 }, { x: x0, y: y1 }],
  [{ x: x0, y: y1 }, { x: x0, y: y0 }],
];
const seg = (x0: number, y0: number, x1: number, y1: number): Seg => [{ x: x0, y: y0 }, { x: x1, y: y1 }];

export const ROOMS: Room[] = [
  {
    id: 'wall',
    name: { ru: 'Стоп у стены', en: 'Stop at the wall' },
    walls: [...box(2, 2, 238, 148)],
    start: { x: 30, y: 75, th: 0 },
  },
  {
    id: 'obstacles',
    name: { ru: 'Комната с коробками', en: 'Room with boxes' },
    walls: [...box(2, 2, 238, 148), ...box(70, 30, 95, 55), ...box(150, 90, 180, 118), ...box(110, 100, 125, 115), ...box(185, 25, 205, 45), ...box(40, 100, 60, 120)],
    start: { x: 30, y: 40, th: 0.3 },
  },
  {
    id: 'maze',
    name: { ru: 'Лабиринт', en: 'Maze' },
    walls: [
      ...box(2, 2, 238, 148),
      seg(2, 50, 80, 50),
      seg(80, 50, 80, 100),
      seg(130, 2, 130, 100),
      seg(40, 100, 80, 100),
      seg(130, 100, 180, 100),
      seg(180, 50, 180, 100),
      seg(180, 50, 202, 50),
    ],
    start: { x: 25, y: 25, th: 0 },
    goal: { x: 212, y: 25, r: 16 },
  },
];

/** distance along a ray to the nearest wall */
function rayHit(o: Vec, dir: number, walls: Seg[], max: number) {
  const dx = Math.cos(dir);
  const dy = Math.sin(dir);
  let best = max;
  for (const [a, b] of walls) {
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((a.x - o.x) * ey - (a.y - o.y) * ex) / den;
    const u = ((a.x - o.x) * dy - (a.y - o.y) * dx) / den;
    if (t > 0 && u >= 0 && u <= 1 && t < best) best = t;
  }
  return best;
}

export const RANGE_MAX = 250;
/** an ultrasonic rangefinder (like the HC-SR04): a cone about 30° wide, it answers with the nearest echo */
export function rangeAt(r: Robot, side: 'front' | 'right' | 'left', walls: Seg[], cone = 0.26) {
  const off = side === 'front' ? 0 : side === 'right' ? Math.PI / 2 : -Math.PI / 2;
  const o = side === 'front' ? onRobot(r, ROBOT.len * 0.65, 0) : onRobot(r, 2, side === 'right' ? ROBOT.wid / 2 : -ROBOT.wid / 2);
  let best = RANGE_MAX;
  for (let k = -3; k <= 3; k++) best = Math.min(best, rayHit(o, r.th + off + (k / 3) * cone, walls, RANGE_MAX));
  return { d: best, from: o, dir: r.th + off, cone };
}

/** true if the body overlaps a wall */
export function hitsWall(r: Robot, walls: Seg[]) {
  const c = bodyCorners(r);
  const edges: Seg[] = c.map((p, i) => [p, c[(i + 1) % 4]]);
  const cross = (a: Vec, b: Vec, c2: Vec, d: Vec) => {
    const o = (p: Vec, q: Vec, s: Vec) => (q.x - p.x) * (s.y - p.y) - (q.y - p.y) * (s.x - p.x);
    return o(a, b, c2) * o(a, b, d) < 0 && o(c2, d, a) * o(c2, d, b) < 0;
  };
  for (const [a, b] of walls) for (const [p, q] of edges) if (cross(a, b, p, q)) return true;
  return false;
}
