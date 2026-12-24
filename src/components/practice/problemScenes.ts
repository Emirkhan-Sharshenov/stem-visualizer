/* Animated scenes for calculation problems. Each one draws the numbers of the task itself; the unknown stays «?»
   until the learner has answered. Scenes loop every SCENE_SECONDS and never show a value that gives the answer away. */
import { alpha, arrow, backdrop, ball, C, circle, clamp, ease, Frame, hash, line, mixColor, rrect, SimDef, spectrumColor, tag, TAU, text, wave } from '../sims/kit';
import { prop, propAt } from '../sims/props';

export const SCENE_SECONDS = 7;
type N = Record<string, number>;
type Scene = (f: Frame, n: N, ans: string) => void;

const GY = 430;
const num = (x: number, f: Frame, d = 2) => {
  const s = String(Math.round(x * 10 ** d) / 10 ** d);
  return f.lang === 'ru' ? s.replace('.', ',') : s;
};
/** 0 → 1 over the working part of the loop, then holds */
const run = (t: number) => clamp((t - 0.6) / 4.8);

function ground(f: Frame, y = GY) {
  const { ctx, w, h } = f;
  const g = ctx.createLinearGradient(0, y, 0, h);
  g.addColorStop(0, '#2B313B');
  g.addColorStop(1, '#15181E');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, w, h - y);
  line(ctx, [[0, y], [w, y]], '#5A6372', 2);
}
/** a measuring arrow between two points of a horizontal line */
function span(f: Frame, x1: number, x2: number, y: number, label: string, color: string = C.sky) {
  line(f.ctx, [[x1, y - 8], [x1, y + 8]], color, 2);
  line(f.ctx, [[x2, y - 8], [x2, y + 8]], color, 2);
  line(f.ctx, [[x1, y], [x2, y]], color, 2);
  tag(f.ctx, label, (x1 + x2) / 2, y, { color, size: 15 });
}
function rise(f: Frame, x: number, y1: number, y2: number, label: string, color: string = C.sky) {
  line(f.ctx, [[x - 8, y1], [x + 8, y1]], color, 2);
  line(f.ctx, [[x - 8, y2], [x + 8, y2]], color, 2);
  line(f.ctx, [[x, y1], [x, y2]], color, 2);
  tag(f.ctx, label, x, (y1 + y2) / 2, { color, size: 15 });
}
const given = (f: Frame, s: string, x: number, y: number, color: string = C.text) => tag(f.ctx, s, x, y, { color, size: 16 });
/** the quantity to find */
const find = (f: Frame, name: string, ans: string, x: number, y: number) => tag(f.ctx, `${name} = ${ans}`, x, y, { color: ans === '?' ? C.amber : C.green, size: 19 });

function clock(f: Frame, x: number, y: number, k: number, label: string) {
  circle(f.ctx, x, y, 34, '#1B2029', '#8C96A6', 3);
  for (let i = 0; i < 12; i++) line(f.ctx, [[x + 27 * Math.sin((i / 12) * TAU), y - 27 * Math.cos((i / 12) * TAU)], [x + 31 * Math.sin((i / 12) * TAU), y - 31 * Math.cos((i / 12) * TAU)]], '#8C96A6', 2);
  line(f.ctx, [[x, y], [x + 24 * Math.sin(k * TAU), y - 24 * Math.cos(k * TAU)]], C.amber, 3);
  given(f, label, x, y + 56);
}
function flame(f: Frame, x: number, y: number, s = 1) {
  for (let i = 0; i < 3; i++) {
    const hh = (44 - i * 12) * s * (1 + 0.1 * Math.sin(f.t * 13 + i));
    f.ctx.fillStyle = ['#F76B15', '#FFB020', '#8FC4FF'][i];
    f.ctx.globalAlpha = 0.85;
    f.ctx.beginPath();
    f.ctx.moveTo(x - (13 - i * 4) * s, y);
    f.ctx.quadraticCurveTo(x - (13 - i * 4) * s, y - hh * 0.5, x + Math.sin(f.t * 9 + i) * 2, y - hh);
    f.ctx.quadraticCurveTo(x + (13 - i * 4) * s, y - hh * 0.5, x + (13 - i * 4) * s, y);
    f.ctx.fill();
  }
  f.ctx.globalAlpha = 1;
}
function coilSpring(f: Frame, x: number, y1: number, y2: number, turns = 11, w = 20) {
  const pts: [number, number][] = [[x, y1]];
  const a = y1 + 12;
  const b = y2 - 12;
  for (let i = 0; i <= turns * 2; i++) pts.push([x + (i === 0 || i === turns * 2 ? 0 : i % 2 ? w : -w), a + ((b - a) * i) / (turns * 2)]);
  pts.push([x, y2]);
  line(f.ctx, pts, '#C9D2DF', 4);
}
function water(f: Frame, x: number, y: number, w: number, h: number, a = 0.45, color = '#3C8CE8') {
  const g = f.ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, alpha(color, a));
  g.addColorStop(1, alpha(color, Math.min(1, a + 0.35)));
  f.ctx.fillStyle = g;
  f.ctx.fillRect(x, y, w, h);
  line(f.ctx, [[x, y], [x + w, y]], alpha('#BFE0FF', 0.8), 2);
}
/** a resistor drawn as a ceramic body with its value */
function resistor(f: Frame, x: number, y: number, label: string, glow = 0) {
  if (glow) circle(f.ctx, x, y, 62, alpha('#F76B15', 0.22 * glow));
  rrect(f.ctx, x - 48, y - 17, 96, 34, 9);
  f.ctx.fillStyle = mixColor('#C8A66E', '#E5532B', glow * 0.7);
  f.ctx.fill();
  ['#8A3B1B', '#1D2025', '#C9302C'].forEach((c, i) => {
    f.ctx.fillStyle = c;
    f.ctx.fillRect(x - 30 + i * 20, y - 17, 7, 34);
  });
  given(f, label, x, y - 38);
}
/** electrons walking along a closed path */
function flow(f: Frame, pts: [number, number][], speed: number, gap = 38) {
  const segs = pts.slice(1).map((q, i) => ({ a: pts[i], b: q, l: Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]) }));
  const total = segs.reduce((s, q) => s + q.l, 0);
  for (let d = (f.t * speed) % gap; d < total; d += gap) {
    let r = d;
    for (const q of segs) {
      if (r <= q.l) {
        circle(f.ctx, q.a[0] + ((q.b[0] - q.a[0]) * r) / q.l, q.a[1] + ((q.b[1] - q.a[1]) * r) / q.l, 4.5, C.sky);
        break;
      }
      r -= q.l;
    }
  }
}
function battery(f: Frame, x: number, y: number, label: string) {
  rrect(f.ctx, x - 34, y - 62, 68, 124, 10);
  f.ctx.fillStyle = '#2A2F39';
  f.ctx.fill();
  rrect(f.ctx, x - 34, y - 62, 68, 44, 10);
  f.ctx.fillStyle = '#D98A2B';
  f.ctx.fill();
  f.ctx.fillStyle = '#C9D2DF';
  f.ctx.fillRect(x - 11, y - 73, 22, 12);
  text(f.ctx, '+', x, y - 40, { size: 24, color: '#fff' });
  text(f.ctx, '−', x, y + 40, { size: 24, color: '#fff' });
  given(f, label, x, y + 88);
}
function vehicle(f: Frame, kind: number, x: number, y: number, dist: number) {
  const { ctx } = f;
  if (kind === 1) {
    if (!prop(ctx, 'bus', x - 110, y - 86, 220, 89)) {
      rrect(ctx, x - 105, y - 80, 210, 66, 10);
      ctx.fillStyle = '#F2B51E';
      ctx.fill();
    }
  } else if (kind === 2) {
    if (!prop(ctx, 'car', x - 90, y - 70, 180, 75)) {
      rrect(ctx, x - 85, y - 45, 170, 34, 12);
      ctx.fillStyle = '#D9363E';
      ctx.fill();
    }
  } else {
    // a cyclist: rendered wheels, drawn frame and rider
    for (const dx of [-42, 42]) if (!propAt(ctx, 'bike_wheel', x + dx, y - 29, 58, 58, dist / 29)) circle(ctx, x + dx, y - 29, 28, undefined, '#C9D2DF', 4);
    line(ctx, [[x - 42, y - 29], [x - 14, y - 68], [x + 30, y - 68], [x - 2, y - 29], [x - 42, y - 29]], '#E5484D', 5);
    line(ctx, [[x + 42, y - 29], [x + 28, y - 80], [x + 40, y - 84]], '#E5484D', 5);
    line(ctx, [[x - 14, y - 68], [x - 18, y - 80]], '#C9D2DF', 4);
    const a = dist / 29;
    for (const s of [0, Math.PI]) {
      const px = x - 2 + 13 * Math.cos(a + s);
      const py = y - 27 + 13 * Math.sin(a + s);
      line(ctx, [[x - 16, y - 84], [x + 14 + 4 * Math.cos(a + s), y - 58 + 7 * Math.sin(a + s)], [px, py]], s ? '#2F3E5F' : '#3E5282', 9);
    }
    line(ctx, [[x - 16, y - 86], [x + 8, y - 122]], '#4B7BE0', 18);
    line(ctx, [[x + 8, y - 118], [x + 24, y - 96], [x + 38, y - 85]], '#E2A983', 7);
    ball(ctx, x + 16, y - 140, 12, '#E2A983');
    ctx.fillStyle = '#F5A524';
    ctx.beginPath();
    ctx.arc(x + 16, y - 143, 13, Math.PI, 0);
    ctx.fill();
  }
}
const cube = (f: Frame, id: string, x: number, y: number, s: number) => {
  if (!prop(f.ctx, id, x, y, s, s)) {
    rrect(f.ctx, x, y, s, s, 6);
    f.ctx.fillStyle = '#8A94A3';
    f.ctx.fill();
  }
};
const crate = (f: Frame, x: number, y: number, w: number, h: number) => {
  if (!prop(f.ctx, 'crate_wood', x, y, w, h)) {
    rrect(f.ctx, x, y, w, h, 5);
    f.ctx.fillStyle = '#B98A50';
    f.ctx.fill();
  }
};
function beaker(f: Frame, x: number, y: number, w: number, h: number, level: number, a = 0.4, color = '#3C8CE8') {
  water(f, x + 4, y + h - level, w - 8, level - 4, a, color);
  if (!prop(f.ctx, 'beaker', x - 4, y, w + 8, h)) line(f.ctx, [[x, y], [x, y + h], [x + w, y + h], [x + w, y]], '#D5D8DE', 3);
}
function thermometer(f: Frame, x: number, y: number, k: number) {
  f.ctx.fillStyle = '#E5383B';
  f.ctx.fillRect(x - 3, y + 200 - 170 * k, 6, 170 * k + 15);
  if (!prop(f.ctx, 'thermometer', x - 23, y, 46, 240)) {
    line(f.ctx, [[x - 9, y + 10], [x - 9, y + 205]], '#D5D8DE', 2);
    line(f.ctx, [[x + 9, y + 10], [x + 9, y + 205]], '#D5D8DE', 2);
    circle(f.ctx, x, y + 217, 17, '#E5383B');
  }
}

const SCENES: Record<string, Scene> = {
  drive(f, n, ans) {
    const { ctx, L, t } = f;
    const k = run(t);
    ground(f);
    for (let i = 0; i < 9; i++) propAt(ctx, 'tree_top', 60 + i * 115, GY - 24, 46 + hash(i) * 26, 46 + hash(i) * 26, i);
    ctx.fillStyle = '#1C2027';
    ctx.fillRect(0, GY + 8, 960, 60);
    for (let i = 0; i < 16; i++) line(ctx, [[i * 64 + 10, GY + 38], [i * 64 + 42, GY + 38]], alpha('#fff', 0.5), 3);
    // the front bumper goes from the start line to the finish line
    const x = 130 + 690 * k - (n.bus === 1 ? 110 : 75);
    line(ctx, [[130, GY - 130], [130, GY + 8]], C.green, 3);
    line(ctx, [[820, GY - 130], [820, GY + 8]], C.red, 3);
    vehicle(f, n.bus, x, GY + 32, 690 * k);
    arrow(ctx, x + 100, GY - 40, x + 160, GY - 40, { color: C.sky, width: 4 });
    span(f, 130, 820, GY + 88, n.s ? `s = ${num(n.s, f)} ${L('км', 'km')}` : 's', C.sky);
    clock(f, 480, 90, k * Math.min(1, n.h), `t = ${n.h < 1 ? `${num(n.h * 60, f)} ${L('мин', 'min')}` : `${num(n.h, f)} ${L('ч', 'h')}`}`);
    if (n.v) {
      given(f, `v = ${n.v} ${L('км/ч', 'km/h')}`, 200, 90);
      find(f, 's', ans, 760, 90);
    } else find(f, 'v', ans, 760, 90);
  },
  density(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f);
    const id = n.rho < 1 ? 'cube_ice' : n.rho < 5 ? 'cube_aluminium' : 'cube_iron';
    const s = 70 + 90 * Math.cbrt(n.V / 200);
    const y = GY - 26 - s + (1 - ease(t, 0.3, 1.4)) * -120;
    prop(ctx, 'scale', 330, GY - 30, 300, 36);
    cube(f, id, 480 - s / 2, y, s);
    if (id === 'cube_iron' && n.rho > 8) {
      // copper is reddish and lead bluish, tint the same metal block
      rrect(ctx, 480 - s / 2, y, s, s, 6);
      ctx.fillStyle = n.rho < 10 ? alpha('#C8622A', 0.45) : alpha('#7A86A8', 0.35);
      ctx.fill();
    }
    given(f, `m = ${num(n.m * ease(t, 1.2, 2), f, 1)} ${L('г', 'g')}`, 480, GY + 30, C.sky);
    rise(f, 480 + s / 2 + 90, y, y + s, `V = ${n.V} ${L('см³', 'cm³')}`);
    find(f, 'ρ', ans, 480, 80);
  },
  gravity(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f);
    const s = 60 + 60 * Math.cbrt(n.m / 90);
    const y = 230 + 26 * Math.exp(-t * 0.8) * Math.cos(t * 7);
    ctx.fillStyle = '#4A5260';
    ctx.fillRect(330, 60, 300, 14);
    coilSpring(f, 480, 74, y);
    if (!prop(ctx, 'weight', 480 - s / 2, y - 6, s, s * 1.1)) ball(ctx, 480, y + s / 2, s / 2, '#59616E');
    given(f, `m = ${n.m} ${L('кг', 'kg')}`, 480 + s / 2 + 90, y + s * 0.6);
    arrow(ctx, 480, y + s, 480, y + s + 80, { color: C.red, width: 5 });
    find(f, 'F', ans, 330, y + s + 50);
    given(f, `g = 10 ${L('Н/кг', 'N/kg')}`, 800, 90, C.dim);
  },
  spring(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f);
    const k = ease(t, 0.6, 2.6);
    const x0 = 380;
    const x1 = x0 + (60 + n.x * 14) * k;
    ctx.fillStyle = '#4A5260';
    ctx.fillRect(90, 190, 24, 170);
    const pts: [number, number][] = [[114, 275]];
    for (let i = 0; i <= 28; i++) pts.push([130 + ((x1 - 30 - 130) * i) / 28, 275 + (i === 0 || i === 28 ? 0 : i % 2 ? 26 : -26)]);
    pts.push([x1, 275]);
    line(ctx, pts, '#C9D2DF', 5);
    circle(ctx, x1, 275, 9, '#F5A524');
    line(ctx, [[x0, 180], [x0, 370]], alpha('#fff', 0.35), 2, [6, 6]);
    if (k > 0.4) span(f, x0, x1, 372, `x = ${n.x} ${L('см', 'cm')}`);
    arrow(ctx, x1 + 14, 275, x1 + 14 + 90 * k + 10, 275, { color: C.sky, width: 5 });
    arrow(ctx, x1 - 20, 225, x1 - 30 - 90 * k, 225, { color: C.amber, width: 5 });
    find(f, 'F', ans, x1 - 70, 186);
    given(f, `k = ${n.k} ${L('Н/м', 'N/m')}`, 230, 130);
  },
  press(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f);
    const w = 90 + n.S * 0.9;
    const y = GY - 170 - (1 - ease(t, 0.2, 1.2)) * 100;
    crate(f, 480 - w / 2, y, w, 170);
    const k = ease(t, 1.1, 2);
    for (let i = 0; i < 7; i++) {
      const x = 480 - w / 2 + 10 + ((w - 20) * i) / 6;
      arrow(ctx, x, GY + 6, x, GY + 6 + 50 * k + 2, { color: C.red, width: 3 });
    }
    arrow(ctx, 480, y + 60, 480, y + 145, { color: C.amber, width: 6 });
    given(f, `F = ${n.F} ${L('Н', 'N')}`, 480 + w / 2 + 90, y + 80, C.amber);
    span(f, 480 - w / 2, 480 + w / 2, GY + 84, `S = ${n.S} ${L('см²', 'cm²')}`);
    find(f, 'p', ans, 480, 90);
  },
  depth(f, n, ans) {
    const { ctx, L, t } = f;
    water(f, 0, 110, 960, 430, 0.35);
    const y = 130 + 320 * ease(t, 0.4, 3.6);
    propAt(ctx, 'fish', 180 + ((t * 40) % 700), 230, 70, 41);
    propAt(ctx, 'person_float', 480, y, 90, 145);
    for (let i = 0; i < 8; i++) circle(ctx, 505 + 10 * Math.sin(t * 3 + i), y - 60 - ((t * 60 + i * 34) % 270), 3 + hash(i) * 4, undefined, alpha('#DDF0FF', y - 60 - ((t * 60 + i * 34) % 270) > 116 ? 0.8 : 0), 1.5);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const len = 18 + ((y - 110) / 340) * 42;
      arrow(ctx, 480 + Math.cos(a) * (85 + len), y + Math.sin(a) * (85 + len), 480 + Math.cos(a) * 85, y + Math.sin(a) * 85, { color: C.red, width: 3 });
    }
    rise(f, 250, 110, y, `h = ${n.h} ${L('м', 'm')}`);
    given(f, `ρ = 1000 ${L('кг/м³', 'kg/m³')}`, 800, 160, C.dim);
    find(f, 'p', ans, 760, 60);
  },
  buoy(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f, 480);
    const s = 60 + 70 * Math.cbrt(n.V / 2000);
    const y = 70 + 190 * ease(t, 0.5, 2.4);
    const level = 270 + 24 * ease(t, 1.2, 2.2);
    line(ctx, [[480, 0], [480, y]], '#C9D2DF', 3);
    cube(f, 'cube_aluminium', 480 - s / 2, y, s);
    beaker(f, 310, 130, 340, 350, level, 0.35);
    given(f, `V = ${n.V} ${L('см³', 'cm³')}`, 760, y + s / 2);
    if (t > 1.8) {
      arrow(ctx, 480 - s / 2 - 22, y + s, 480 - s / 2 - 22, y + s - 90, { color: C.green, width: 6 });
      find(f, 'F', ans, 200, y + s / 2);
    }
    given(f, `ρ = 1000 ${L('кг/м³', 'kg/m³')}`, 160, 90, C.dim);
  },
  pull(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f);
    const k = run(t);
    const x = n.mu ? 160 + 420 * k : 160 + 420 * (n.m ? k * k : k);
    if (n.s) {
      if (!prop(ctx, 'cart', x, GY - 72, 210, 40)) ctx.fillRect(x, GY - 66, 210, 34);
      for (const d of [40, 170]) propAt(ctx, 'wheel', x + d, GY - 21, 42, 42, x / 21);
      crate(f, x + 55, GY - 156, 100, 84);
    } else crate(f, x + 20, GY - 130, 170, 130);
    arrow(ctx, x + 205, GY - 70, x + 315, GY - 70, { color: C.sky, width: 6 });
    if (n.F) given(f, `F = ${n.F} ${L('Н', 'N')}`, x + 260, GY - 104, C.sky);
    if (n.m) given(f, `m = ${n.m} ${L('кг', 'kg')}`, x + 105, GY - 154);
    if (n.s) {
      span(f, 160, 580, GY + 50, `s = ${n.s} ${L('м', 'm')}`);
      find(f, 'A', ans, 480, 100);
    } else if (n.mu) {
      arrow(ctx, x + 18, GY - 12, x - 80, GY - 12, { color: C.red, width: 6 });
      given(f, `μ = ${num(n.mu, f)}`, 480, GY + 40, C.amber);
      for (let i = 0; i < 60; i++) line(ctx, [[i * 16, GY + 2], [i * 16 + 6, GY + 9]], alpha('#F5A524', 0.5), 2);
      find(f, L('Fтр', 'Ff'), ans, 480, 100);
    } else find(f, 'a', ans, 480, 100);
  },
  crane(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f, 470);
    const k = run(t);
    const y = 400 - 230 * k;
    prop(ctx, 'crane', 120, 64, 420, 406);
    line(ctx, [[470, 78], [470, y]], '#C9D2DF', 3);
    if (!prop(ctx, 'crate_blue', 425, y, 90, 70)) ctx.fillRect(425, y, 90, 70);
    if (n.h) {
      rise(f, 590, y + 70, 470, k > 0.15 ? `h = ${n.h} ${L('м', 'm')}` : 'h');
      given(f, `m = ${n.m} ${L('кг', 'kg')}`, 340, y + 35);
      find(f, 'E', ans, 780, 120);
    } else {
      clock(f, 780, 270, k, `t = ${n.s} ${L('с', 's')}`);
      given(f, `A = ${n.A} ${L('Дж', 'J')}`, 640, y + 35, C.sky);
      find(f, 'N', ans, 780, 120);
    }
  },
  lever(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f);
    const u = 330 / Math.max(n.l1, n.l2);
    const a = 0.1 * (1 - ease(t, 1, 3)) * -1;
    const py = GY - 110;
    ctx.fillStyle = '#59616E';
    ctx.beginPath();
    ctx.moveTo(480, py);
    ctx.lineTo(435, GY);
    ctx.lineTo(525, GY);
    ctx.fill();
    ctx.save();
    ctx.translate(480, py);
    ctx.rotate(a);
    rrect(ctx, -370, -12, 740, 16, 6);
    ctx.fillStyle = '#C79A5E';
    ctx.fill();
    prop(ctx, 'weight', -n.l1 * u - 32, -82, 64, 70);
    ctx.restore();
    circle(ctx, 480, py - 4, 8, '#D5DAE2');
    const xr = 480 + n.l2 * u;
    const yr = py + Math.sin(a) * n.l2 * u;
    arrow(ctx, xr, yr - 110, xr, yr - 14, { color: C.sky, width: 6 });
    given(f, `F₁ = ${n.F1} ${L('Н', 'N')}`, 480 - n.l1 * u, py - 120 - Math.sin(a) * n.l1 * u);
    span(f, 480 - n.l1 * u, 480, GY + 26, `${n.l1} ${L('см', 'cm')}`);
    span(f, 480, xr, GY + 62, `${n.l2} ${L('см', 'cm')}`);
    find(f, 'F₂', ans, clamp(xr, 560, 850), yr - 134);
  },
  ride(f, n, ans) {
    const { ctx, L, t } = f;
    const k = run(t);
    const v = n.a ? n.v0 + n.a * n.s * k : n.v;
    const vmax = n.a ? n.v0 + n.a * n.s : 20;
    const d = n.a ? (n.v0 * k + (n.a * n.s * k * k) / 2) * n.s : n.v * t;
    ground(f);
    const shift = (d * 14) % 115;
    for (let i = -1; i < 10; i++) propAt(ctx, 'tree_top', i * 115 - shift + 60, GY - 22, 58, 58, 1);
    ctx.fillStyle = '#1C2027';
    ctx.fillRect(0, GY + 8, 960, 60);
    const dash = (d * 22) % 64;
    for (let i = -1; i < 17; i++) line(ctx, [[i * 64 - dash + 10, GY + 38], [i * 64 - dash + 42, GY + 38]], alpha('#fff', 0.5), 3);
    vehicle(f, 2, 430, GY + 34, d * 10);
    for (let i = 0; i < 6; i++) line(ctx, [[320 - i * 8 - hash(i) * 40, GY - 20 - i * 9], [320 - i * 8 - hash(i) * 40 - (v / Math.max(1, vmax)) * 70, GY - 20 - i * 9]], alpha('#fff', 0.25), 2);
    arrow(ctx, 540, GY - 6, 560 + (v / Math.max(1, vmax)) * 130, GY - 6, { color: C.sky, width: 6 });
    if (n.a) {
      given(f, `v₀ = ${n.v0} ${L('м/с', 'm/s')}`, 170, 80);
      given(f, `a = ${n.a} ${L('м/с²', 'm/s²')}`, 170, 124);
      clock(f, 480, 90, k, `t = ${n.s} ${L('с', 's')}`);
      find(f, 'v', ans, 780, 100);
    } else {
      given(f, `m = ${n.m} ${L('кг', 'kg')}`, 430, GY - 90);
      given(f, `v = ${n.v} ${L('м/с', 'm/s')}`, 690, GY - 44, C.sky);
      find(f, 'E', ans, 480, 100);
    }
  },
  fall(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f, 480);
    const top = 90;
    const u = 390;
    if (n.up) {
      // up and back: height follows 1 − (1 − 2k)²
      const k = clamp((t - 0.5) / 5);
      const y = 460 - u * 0.9 * (1 - (1 - 2 * k) ** 2);
      line(ctx, [[480, 460], [480, 460 - u * 0.9]], alpha('#fff', 0.25), 2, [5, 7]);
      if (!propAt(ctx, 'ball_red', 480, y, 44, 44, k * 6)) ball(ctx, 480, y, 20, C.red);
      if (k < 0.5) arrow(ctx, 520, y, 520, y - 90 * (1 - 2 * k) - 6, { color: C.sky, width: 5 });
      given(f, `v = ${n.up} ${L('м/с', 'm/s')}`, 640, 430, C.sky);
      rise(f, 330, 460 - u * 0.9, 480, 'h');
      find(f, 'h', ans, 180, 260);
      return;
    }
    const k = clamp((t - 0.6) / 2.6);
    ctx.fillStyle = '#4A5260';
    ctx.fillRect(0, top + 18, 220, 390);
    for (let i = 0; i < 40; i++) line(ctx, [[(i % 8) * 28, top + 40 + Math.floor(i / 8) * 76], [(i % 8) * 28 + 16, top + 40 + Math.floor(i / 8) * 76]], alpha('#fff', 0.08), 3);
    const x = n.side ? 240 + 470 * k : 300;
    const y = top + (480 - top - 16) * k * k;
    for (let i = 1; i <= 8; i++) {
      const q = i / 8;
      if (q > k) break;
      circle(ctx, n.side ? 240 + 470 * q : 300, top + (480 - top - 16) * q * q, 4, alpha('#fff', 0.35));
    }
    if (!propAt(ctx, 'ball_metal', x, y, 36, 36)) ball(ctx, x, y, 16, '#8A94A3');
    if (n.side) {
      arrow(ctx, 262, top, 340, top, { color: C.sky, width: 5 });
      given(f, `v = ${n.side} ${L('м/с', 'm/s')}`, 420, top - 26, C.sky);
      tag(ctx, `h = ${n.h} ${L('м', 'm')}`, 110, 300, { color: C.sky, size: 16 });
      if (k > 0.95) span(f, 220, 710, 505, 'L');
      find(f, 'L', ans, 760, 200);
    } else {
      rise(f, 420, top, 480, 'h');
      clock(f, 640, 200, k, `t = ${n.s} ${L('с', 's')}`);
      find(f, 'h', ans, 640, 380);
    }
  },
  crash(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f);
    const hit = 2.4;
    const v2 = n.m1 / (n.m1 + n.m2);
    const pace = 130;
    const w1 = 90 + n.m1 * 0.6;
    const w2 = 90 + n.m2 * 0.6;
    const x1 = 470 - w1 - Math.max(0, hit - t) * pace + Math.max(0, t - hit) * pace * v2 * 0.9;
    const x2 = 474 + Math.max(0, t - hit) * pace * v2 * 0.9;
    [[x1, w1, n.m1], [x2, w2, n.m2]].forEach(([x, w, m], i) => {
      if (!prop(ctx, 'cart', x, GY - 72, w, 38)) ctx.fillRect(x, GY - 66, w, 30);
      for (const d of [0.22, 0.78]) propAt(ctx, 'wheel', x + w * d, GY - 20, 40, 40, x / 20);
      const s = 44 + m * 0.36;
      prop(ctx, i ? 'crate_blue' : 'crate_wood', x + w / 2 - s / 2, GY - 72 - s * 0.83, s, s * 0.83);
      given(f, `${m} ${L('кг', 'kg')}`, x + w / 2, GY - 96 - s * 0.83);
    });
    if (t < hit) {
      arrow(ctx, x1 + 10, GY + 34, x1 + 110, GY + 34, { color: C.sky, width: 5 });
      given(f, `${n.v1} ${L('м/с', 'm/s')}`, x1 + 60, GY + 66, C.sky);
    } else arrow(ctx, 430, GY + 34, 440 + 100 * v2, GY + 34, { color: C.amber, width: 5 });
    find(f, 'v', ans, 480, 90);
  },
  swing(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f, 490);
    ctx.fillStyle = '#4A5260';
    ctx.fillRect(330, 50, 300, 14);
    const len = n.l ? 120 + n.l * 60 : 270;
    // short pendulums really swing faster: the picture keeps the ratio
    const w = n.l ? TAU / (1.1 * Math.sqrt(n.l) + 0.4) : TAU / 1.4;
    const a = 0.38 * Math.cos(t * w);
    const x = 480 + len * Math.sin(a);
    const y = 64 + len * Math.cos(a);
    line(ctx, [[480, 64], [480, 64 + len + 40]], alpha('#fff', 0.2), 2, [5, 7]);
    line(ctx, [[480, 64], [x, y]], '#D5DAE2', 3);
    if (!propAt(ctx, 'ball_amber', x, y, 54, 54)) ball(ctx, x, y, 26, C.amber);
    if (n.l) {
      rise(f, 280, 64, 64 + len, `l = ${num(n.l, f)} ${L('м', 'm')}`);
      find(f, 'T', ans, 760, 200);
    } else {
      given(f, `N = ${n.N}`, 220, 160, C.sky);
      clock(f, 220, 260, run(t), `t = ${num(n.s, f)} ${L('с', 's')}`);
      find(f, 'ν', ans, 760, 200);
    }
  },
  bob(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f, 490);
    ctx.fillStyle = '#4A5260';
    ctx.fillRect(330, 50, 300, 14);
    const y = 270 + 55 * Math.cos(t * 4);
    line(ctx, [[380, 270], [580, 270]], alpha('#fff', 0.3), 2, [6, 6]);
    coilSpring(f, 480, 64, y);
    if (!prop(ctx, 'weight', 436, y - 6, 88, 97)) ball(ctx, 480, y + 40, 38, '#59616E');
    given(f, `m = ${num(n.m, f)} ${L('кг', 'kg')}`, 640, y + 45);
    given(f, `k = ${num(n.k, f)} ${L('Н/м', 'N/m')}`, 310, 170);
    // the trace of the motion
    const pts: [number, number][] = [];
    for (let i = 0; i <= 60; i++) pts.push([700 + i * 4, 270 + 55 * Math.cos((t - i * 0.04) * 4)]);
    line(ctx, pts, C.sky, 3);
    find(f, 'T', ans, 790, 130);
  },
  circle(f, n, ans) {
    const { ctx, L, t } = f;
    const R = 160;
    const cx = 400;
    const cy = 280;
    circle(ctx, cx, cy, R, undefined, alpha('#fff', 0.3), 2);
    const a = (t / SCENE_SECONDS) * TAU * 3;
    const x = cx + R * Math.cos(a);
    const y = cy + R * Math.sin(a);
    line(ctx, [[cx, cy], [x, y]], alpha('#C9D2DF', 0.6), 2);
    circle(ctx, cx, cy, 6, '#C9D2DF');
    if (!propAt(ctx, 'ball_green', x, y, 50, 50, a)) ball(ctx, x, y, 24, C.green);
    arrow(ctx, x, y, x - 100 * Math.sin(a), y + 100 * Math.cos(a), { color: C.sky, width: 5 });
    arrow(ctx, x, y, x - 85 * Math.cos(a), y - 85 * Math.sin(a), { color: C.amber, width: 5 });
    given(f, `R = ${n.R} ${L('м', 'm')}`, cx, cy + 34);
    given(f, `v = ${n.v} ${L('м/с', 'm/s')}`, 760, 200, C.sky);
    find(f, 'a', ans, 760, 280);
  },
  boil(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f, 500);
    const k = run(t);
    prop(ctx, 'burner', 425, 420, 110, 77);
    flame(f, 480, 424, 1.1);
    line(ctx, [[330, 382], [630, 382]], '#8C96A6', 6);
    const full = 150 + 22 * Math.min(n.m, 5) * 0.8;
    const level = n.steam ? full * (1 - 0.55 * k) : full;
    beaker(f, 360, 120, 240, 260, level, 0.4, n.ice ? '#4F9BEA' : mixColor('#3C8CE8', '#E5783C', n.dt ? (k * n.dt) / 160 : 0.25));
    if (n.ice) for (let i = 0; i < 6; i++) {
      const s = 58 * (1 - k * 0.96);
      if (s > 5) propAt(ctx, 'cube_ice', 410 + (i % 3) * 68, 380 - level + 30 + Math.floor(i / 3) * 62 + 3 * Math.sin(t * 2 + i), s, s, 0.2 * Math.sin(i * 2));
    }
    if (n.steam) for (let i = 0; i < 16; i++) {
      const q = (t * 0.5 + hash(i)) % 1;
      circle(ctx, 400 + hash(i, 1) * 160 + 14 * Math.sin(t * 2 + i), 380 - level - q * 190, 8 + q * 20, alpha('#E8F1FF', 0.2 * (1 - q)));
      circle(ctx, 385 + hash(i, 2) * 190, 374 - ((t * 0.9 + hash(i, 3)) % 1) * (level - 12), 3 + 4 * hash(i, 4), undefined, alpha('#fff', 0.6), 1.5);
    }
    thermometer(f, 700, 140, n.ice ? 0.12 : n.steam ? 0.9 : 0.15 + (k * n.dt) / 130);
    given(f, n.ice ? '0 °C' : n.steam ? '100 °C' : `Δt = ${n.dt} °C`, 800, 220, C.sky);
    given(f, `m = ${num(n.m, f)} ${L('кг', 'kg')}`, 260, 260);
    find(f, 'Q', ans, 480, 70);
  },
  mix(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f);
    const k = ease(t, 1.2, 3.6);
    const cold = '#3C8CE8';
    const hot = '#E5532B';
    const share = (n.m2 * k) / (n.m1 + n.m2 * k);
    const u = 20;
    beaker(f, 200, 210, 220, 220, 20 + (n.m1 + n.m2 * k) * u, 0.45, mixColor(cold, hot, (n.t1 + (n.t2 - n.t1) * share) / 100));
    ctx.save();
    ctx.translate(620, 250);
    ctx.rotate(-0.55 * ease(t, 0.5, 1.4) * (1 - ease(t, 3.8, 4.6)));
    beaker(f, -90, -90, 190, 200, 16 + n.m2 * u * (1 - k), 0.45, hot);
    ctx.restore();
    if (k > 0.02 && k < 0.98) {
      ctx.strokeStyle = alpha(hot, 0.8);
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(505, 215);
      ctx.quadraticCurveTo(380, 190, 350, 400);
      ctx.stroke();
    }
    given(f, `${n.m1} ${L('кг', 'kg')}, ${n.t1} °C`, 210, 470, C.sky);
    given(f, `${n.m2} ${L('кг', 'kg')}, ${n.t2} °C`, 700, 470, C.red);
    find(f, 't', ans, 480, 80);
  },
  circuit(f, n, ans) {
    const { ctx, L, t } = f;
    const path: [number, number][] = [[200, 210], [200, 130], [480, 130], [760, 130], [760, 390], [480, 390], [200, 390], [200, 330]];
    line(ctx, path, '#C77A3A', 6);
    const I = n.I ?? (n.U ?? n.E) / ((n.R ?? 1) + (n.r ?? 0));
    flow(f, path, 30 + 40 * Math.min(3, I));
    battery(f, 200, 270, n.E ? `ε = ${num(n.E, f)} ${L('В', 'V')}${n.r ? `, r = ${num(n.r, f)} ${L('Ом', 'Ω')}` : ''}` : n.U ? `U = ${num(n.U, f)} ${L('В', 'V')}` : 'U');
    if (n.R) resistor(f, 480, 130, `R = ${n.R} ${L('Ом', 'Ω')}`, n.s ? run(t) : 0);
    else {
      circle(ctx, 480, 106, 60, alpha(C.yellow, 0.18 + 0.06 * Math.sin(t * 8)));
      if (!prop(ctx, 'bulb', 448, 44, 64, 96)) circle(ctx, 480, 110, 26, C.yellow);
    }
    // ammeter
    circle(ctx, 760, 260, 40, '#E8EDF5', '#5A6372', 4);
    text(ctx, 'A', 760, 262, { size: 28, color: '#1B2029' });
    if (n.I) given(f, `I = ${num(n.I, f)} ${L('А', 'A')}`, 760, 325, C.sky);
    if (n.s) {
      clock(f, 480, 240, run(t), `t = ${n.s} ${L('с', 's')}`);
      find(f, 'Q', ans, 480, 450);
    } else find(f, n.I ? 'P' : 'I', ans, 480, 270);
  },
  resistors(f, n, ans) {
    const { ctx, L } = f;
    const O = L('Ом', 'Ω');
    if (n.par) {
      line(ctx, [[90, 260], [300, 260], [300, 170], [660, 170], [660, 260], [870, 260]], '#C77A3A', 6);
      line(ctx, [[300, 260], [300, 350], [660, 350], [660, 260]], '#C77A3A', 6);
      const sum = 1 / n.R1 + 1 / n.R2;
      flow(f, [[90, 260], [300, 260], [300, 170], [660, 170], [660, 260], [870, 260]], 110 * (1 / n.R1 / sum) + 20);
      flow(f, [[300, 260], [300, 350], [660, 350], [660, 260]], 110 * (1 / n.R2 / sum) + 20);
      resistor(f, 480, 170, `R₁ = ${n.R1} ${O}`);
      resistor(f, 480, 350, `R₂ = ${n.R2} ${O}`);
    } else {
      line(ctx, [[90, 250], [870, 250]], '#C77A3A', 6);
      flow(f, [[90, 250], [870, 250]], 70);
      resistor(f, 330, 250, `R₁ = ${n.R1} ${O}`);
      resistor(f, 630, 250, `R₂ = ${n.R2} ${O}`);
    }
    find(f, 'R', ans, 480, 460);
  },
  lens(f, n, ans) {
    const { ctx, L, t } = f;
    const cy = 270;
    const cx = 420;
    line(ctx, [[30, cy], [930, cy]], alpha('#fff', 0.35), 2);
    const u = n.d ? Math.min(330 / n.d, 440 / ((n.F * n.d) / (n.d - n.F))) : 2.2;
    const F = n.F * u;
    ctx.fillStyle = alpha('#9CD0FF', 0.35);
    ctx.beginPath();
    ctx.moveTo(cx, cy - 150);
    ctx.quadraticCurveTo(cx + 44, cy, cx, cy + 150);
    ctx.quadraticCurveTo(cx - 44, cy, cx, cy - 150);
    ctx.fill();
    ctx.strokeStyle = '#CFE8FF';
    ctx.lineWidth = 2;
    ctx.stroke();
    const s = ease(t, 0.5, 3);
    const ray = (pts: [number, number][]) => {
      const total = pts.slice(1).reduce((q, b, i) => q + Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]), 0);
      line(ctx, pts, C.yellow, 3, [total * s, total * 2]);
    };
    for (const sgn of [-1, 1]) {
      circle(ctx, cx + sgn * F, cy, 5, C.amber);
      text(ctx, 'F', cx + sgn * F, cy + 24, { size: 15, color: C.amber });
    }
    if (n.d) {
      const d = n.d * u;
      const im = ((n.F * n.d) / (n.d - n.F)) * u;
      const hh = 70;
      const hi = (hh * im) / d;
      arrow(ctx, cx - d, cy, cx - d, cy - hh, { color: C.sky, width: 6 });
      ray([[cx - d, cy - hh], [cx, cy - hh], [cx + im, cy + hi]]);
      ray([[cx - d, cy - hh], [cx + im, cy + hi]]);
      if (s > 0.95) arrow(ctx, cx + im, cy, cx + im, cy + hi, { color: C.red, width: 6 });
      span(f, cx - d, cx, 440, `d = ${n.d} ${L('см', 'cm')}`);
      span(f, cx, cx + im, 440, 'f', C.amber);
      given(f, `F = ${n.F} ${L('см', 'cm')}`, 160, 70);
      find(f, 'f', ans, 720, 70);
    } else {
      for (const dy of [-90, -45, 45, 90]) ray([[60, cy + dy], [cx, cy + dy], [cx + F, cy], [cx + F * 1.7, cy - dy * 0.7]]);
      span(f, cx, cx + F, 440, `F = ${n.F} ${L('см', 'cm')}`);
      find(f, 'D', ans, 720, 70);
    }
  },
  wave(f, n, ans) {
    const { ctx, L, t } = f;
    if (n.nm) {
      const col = n.nm < 380 ? '#A78BFA' : spectrumColor(n.nm);
      const lam = n.nm * 0.4;
      wave(ctx, 60, 900, 270, 70, lam, t * 5, col, 6);
      const x0 = 480 - lam / 2;
      span(f, x0, x0 + lam, 400, `λ = ${n.nm} ${L('нм', 'nm')}`);
      if (n.nm < 380) given(f, L('ультрафиолет — глазом не видно', 'ultraviolet, invisible to the eye'), 480, 470, C.dim);
      find(f, 'E', ans, 480, 90);
      return;
    }
    // a loudspeaker and layers of air
    rrect(ctx, 50, 170, 90, 200, 10);
    ctx.fillStyle = '#2A2F39';
    ctx.fill();
    circle(ctx, 95 + 4 * Math.sin(t * 10), 270, 34, '#59616E', '#8C96A6', 4);
    for (let i = 0; i < 46; i++) {
      const x = 165 + i * 17;
      const c = Math.cos((x / 170) * TAU - t * 5);
      line(ctx, [[x + 7 * Math.sin((x / 170) * TAU - t * 5), 190], [x + 7 * Math.sin((x / 170) * TAU - t * 5), 350]], alpha('#8FC4FF', 0.25 + 0.6 * Math.max(0, c)), 4);
    }
    span(f, 400, 570, 400, 'λ', C.amber);
    given(f, `ν = ${n.nu} ${L('Гц', 'Hz')}`, 180, 110, C.sky);
    given(f, `v = ${n.v} ${L('м/с', 'm/s')}`, 420, 110, C.sky);
    find(f, 'λ', ans, 740, 110);
  },
  gas(f, n, ans) {
    const { ctx, L, t } = f;
    const k = n.V2 ? ease(t, 0.8, 3.4) : 0;
    const full = 300;
    const hgt = n.V2 ? full * (1 - (1 - n.V2 / n.V1) * k) : 230;
    const bot = 460;
    const x = 330;
    const w = 300;
    ctx.fillStyle = alpha('#F5A524', 0.08 + 0.12 * (full / hgt - 1) * 0.3);
    ctx.fillRect(x, bot - hgt, w, hgt);
    const speed = n.T ? n.T / 250 : 1.4;
    for (let i = 0; i < 46; i++) {
      const tri = (q: number) => 1 - Math.abs(((q % 2) + 2) % 2 - 1);
      circle(ctx, x + 10 + (w - 20) * tri(hash(i) * 2 + t * speed * (0.3 + 0.4 * hash(i, 1))), bot - 10 - (hgt - 20) * tri(hash(i, 2) * 2 + t * speed * (0.3 + 0.4 * hash(i, 3))), 5, C.amber);
    }
    line(ctx, [[x, 90], [x, bot], [x + w, bot], [x + w, 90]], '#C9D2DF', 7);
    if (!prop(ctx, 'piston', x + 4, bot - hgt - 100, w - 8, 100)) ctx.fillRect(x + 4, bot - hgt - 40, w - 8, 40);
    if (n.V2) {
      for (const dx of [80, 220]) arrow(ctx, x + dx, bot - hgt - 175, x + dx, bot - hgt - 110, { color: C.sky, width: 5 });
      given(f, `p₁ = ${n.p1} ${L('кПа', 'kPa')}, V₁ = ${n.V1} ${L('л', 'L')}`, 165, 130);
      given(f, `V₂ = ${n.V2} ${L('л', 'L')}`, 790, 210, C.sky);
      find(f, 'p₂', ans, 790, 130);
    } else {
      given(f, `ν = ${n.nu} ${L('моль', 'mol')}`, 160, 200);
      given(f, `T = ${n.T} ${L('К', 'K')}`, 160, 250, C.red);
      given(f, `V = ${num(n.V, f)} ${L('м³', 'm³')}`, 160, 300, C.sky);
      find(f, 'p', ans, 790, 230);
    }
  },
  charges(f, n, ans) {
    const { ctx, L, t } = f;
    const d = 160 + n.r * 640;
    const x1 = 480 - d / 2;
    const x2 = 480 + d / 2;
    const cy = 250;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      for (const x of [x1, x2]) {
        const q = 44 + ((t * 30 + i * 13) % 40);
        circle(ctx, x + Math.cos(a) * q, cy + Math.sin(a) * q, 2.5, alpha('#FF8A8A', 1 - (q - 44) / 40));
      }
    }
    for (const [x, q] of [[x1, n.q1], [x2, n.q2]]) {
      const r = 22 + q * 2.6;
      if (!propAt(ctx, 'ball_red', x, cy, r * 2, r * 2)) ball(ctx, x, cy, r, C.red);
      text(ctx, '+', x, cy + 1, { size: 26, color: '#fff' });
      given(f, `${q} ${L('мкКл', 'µC')}`, x, cy - 74);
    }
    arrow(ctx, x1 - 44, cy, x1 - 120, cy, { color: C.amber, width: 6 });
    arrow(ctx, x2 + 44, cy, x2 + 120, cy, { color: C.amber, width: 6 });
    span(f, x1, x2, 360, `r = ${num(n.r, f)} ${L('м', 'm')}`);
    find(f, 'F', ans, 480, 90);
  },
  capacitor(f, n, ans) {
    const { ctx, L, t } = f;
    const k = ease(t, 0.6, 3.6);
    line(ctx, [[180, 200], [180, 110], [620, 110], [620, 200]], '#C77A3A', 6);
    line(ctx, [[180, 330], [180, 430], [620, 430], [620, 320]], '#C77A3A', 6);
    if (k < 1 && k > 0) flow(f, [[620, 200], [620, 110], [180, 110], [180, 200]], 90 * (1 - k) + 10);
    battery(f, 180, 265, `U = ${n.U} ${L('В', 'V')}`);
    ctx.fillStyle = '#C9D2DF';
    ctx.fillRect(500, 200, 240, 18);
    ctx.fillRect(500, 302, 240, 18);
    for (let i = 0; i < Math.round(9 * k); i++) {
      const x = 520 + i * 25;
      text(ctx, '+', x, 186, { size: 20, color: C.red });
      text(ctx, '−', x, 338, { size: 20, color: C.sky });
      arrow(ctx, x, 222, x, 298, { color: alpha('#F5A524', 0.7), width: 2 });
    }
    given(f, `C = ${n.C} ${L('мкФ', 'µF')}`, 830, 260);
    find(f, n.energy ? 'W' : 'q', ans, 400, 270);
  },
  decay(f, n, ans) {
    const { ctx, L, t } = f;
    // half-lives passed so far
    const p = run(t) * n.k;
    const cols = 20;
    for (let i = 0; i < 200; i++) {
      const x = 130 + (i % cols) * 27;
      const y = 120 + Math.floor(i / cols) * 34;
      const dead = hash(i, 5) > 0.5 ** p;
      if (dead) circle(ctx, x, y, 7, undefined, alpha('#8C96A6', 0.4), 1.5);
      else ball(ctx, x, y, 9, C.green);
    }
    given(f, `N₀ = ${n.N0}`, 790, 130);
    given(f, `T = ${n.T} ${L('сут', 'days')}`, 790, 180, C.sky);
    clock(f, 790, 270, run(t), `t = ${n.T * n.k} ${L('сут', 'days')}`);
    find(f, 'N', ans, 390, 500);
  },
  solution(f, n, ans) {
    const { ctx, L, t } = f;
    ground(f, 480);
    const k = ease(t, 0.8, 3.2);
    if (n.salt) {
      beaker(f, 340, 170, 280, 310, 90 + n.water * 0.85, 0.35, '#7FB6E8');
      for (let i = 0; i < 60; i++) {
        const q = clamp((t - 0.6 - hash(i) * 2) / 1.2);
        if (q <= 0) continue;
        const y = 90 + (330 * q);
        circle(ctx, 450 + hash(i, 1) * 60 + (q > 0.6 ? (hash(i, 2) - 0.5) * 180 * (q - 0.6) * 2.4 : 0), y, 4, alpha('#fff', q < 0.6 ? 0.95 : 0.95 - (q - 0.6) * 1.6));
      }
      given(f, `${L('соль', 'salt')}: ${n.salt} ${L('г', 'g')}`, 480, 60);
      given(f, `${L('вода', 'water')}: ${n.water} ${L('г', 'g')}`, 480, 510, C.sky);
    } else {
      const h0 = 110;
      const extra = Math.min(150, (h0 * n.add) / n.m) * k;
      beaker(f, 340, 170, 280, 310, h0 + extra, 0.75 / (1 + (k * n.add) / n.m) + 0.1, '#7C6BE8');
      if (k > 0 && k < 1) line(ctx, [[480, 0], [480, 480 - h0 - extra]], alpha('#8FC4FF', 0.8), 12);
      given(f, `${n.m} ${L('г', 'g')}, ${n.w1} %`, 200, 420);
      given(f, `+ ${n.add} ${L('г воды', 'g of water')}`, 660, 90, C.sky);
    }
    find(f, 'ω', ans, 790, 300);
  },
  transformer(f, n, ans) {
    const { ctx, L, t } = f;
    ctx.lineWidth = 46;
    ctx.strokeStyle = '#4A5260';
    ctx.strokeRect(330, 140, 300, 260);
    const e = Math.sin(t * 5);
    line(ctx, [[330, 140], [630, 140], [630, 400], [330, 400], [330, 140]], alpha(C.amber, 0.25 + 0.4 * Math.abs(e)), 4, [16, 12]);
    const wind = (x: number, count: number, color: string) => {
      for (let i = 0; i < count; i++) line(ctx, [[x - 34, 185 + (170 * i) / Math.max(1, count - 1)], [x + 34, 180 + (170 * i) / Math.max(1, count - 1)]], color, 5);
    };
    const c1 = 16;
    wind(330, c1, '#D9773A');
    wind(630, Math.max(2, Math.round((c1 * n.N2) / n.N1)), '#3A9BD9');
    wave(ctx, 90, 260, 270, 46, 90, t * 5, C.red, 4);
    wave(ctx, 700, 870, 270, 46 * Math.min(1, Math.max(0.1, n.N2 / n.N1)), 90, t * 5, C.sky, 4);
    given(f, `U₁ = ${n.U1} ${L('В', 'V')}`, 175, 180, C.red);
    given(f, `N₁ = ${n.N1}`, 330, 460);
    given(f, `N₂ = ${n.N2}`, 630, 460);
    find(f, 'U₂', ans, 785, 180);
  },
  refract(f, n, ans) {
    const { ctx, L, t } = f;
    ctx.fillStyle = alpha('#5B9CFF', 0.08 + (n.n - 1) * 0.16);
    ctx.fillRect(0, 280, 960, 260);
    line(ctx, [[0, 280], [960, 280]], alpha('#CFE8FF', 0.8), 2);
    line(ctx, [[480, 80], [480, 500]], alpha('#fff', 0.3), 2, [6, 7]);
    const a = 0.85;
    const b = Math.asin(Math.sin(a) / n.n);
    const p0: [number, number] = [480 - 240 * Math.tan(a) * 0.9, 280 - 216];
    const p2: [number, number] = [480 + 200 * Math.tan(b), 480];
    line(ctx, [p0, [480, 280], p2], alpha(C.yellow, 0.8), 4);
    // a pulse that slows down in the denser medium
    const l1 = Math.hypot(480 - p0[0], 216);
    const l2 = Math.hypot(p2[0] - 480, 200);
    const T1 = l1 / 200;
    const q = t % (T1 + (l2 * n.n) / 200);
    const [x, y] = q < T1 ? [p0[0] + ((480 - p0[0]) * q) / T1, p0[1] + (216 * q) / T1] : [480 + ((p2[0] - 480) * (q - T1) * 200) / n.n / l2, 280 + (200 * (q - T1) * 200) / n.n / l2];
    ball(ctx, x, y, 10, '#FFE27A', 1);
    given(f, `${L('воздух', 'air')}: c = 300 ${L('тыс. км/с', 'thousand km/s')}`, 740, 150, C.dim);
    given(f, `n = ${num(n.n, f)}`, 200, 400, C.sky);
    find(f, 'v', ans, 740, 400);
  },
};

export const hasScene = (id: string | undefined): id is string => !!id && id in SCENES;

/** wraps a scene as a simulation, so it goes through the same renderer (volume, glow, sharp text) */
export const sceneSim = (id: string, n: N, ans: string): SimDef => ({
  id: `scene:${id}`,
  title: { ru: '', en: '' },
  duration: SCENE_SECONDS,
  draw: (f) => {
    backdrop(f.ctx, f.w, f.h);
    SCENES[id](f, n, ans);
  },
});
