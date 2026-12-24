import type { Frame, Lang, SimDef } from './kit';
import { setFontScale } from './kit';
import { fitCanvas } from '../../lib/canvas';
import type { PartInfo } from '../../lib/three/ThreeStage';

/* The look shared by every process scene. Engines draw flat shapes; here each solid shape gets light from above
   and the finished frame a soft glow, so a hundred scenes gain depth without being redrawn one by one. */

export interface Hit {
  info: PartInfo;
  x: number;
  y: number;
  r?: number;
  w?: number;
  h?: number;
}

const shades = new Map<string, [string, string]>();
/** a lighter top and a darker bottom for a plain "#rrggbb" colour */
function shade(hex: string): [string, string] {
  let s = shades.get(hex);
  if (!s) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    const up = ch.map((c) => Math.round(c + (255 - c) * 0.2));
    const down = ch.map((c) => Math.round(c * 0.72));
    s = [`rgb(${up.join(',')})`, `rgb(${down.join(',')})`];
    shades.set(hex, s);
  }
  return s;
}

const MIN = 9; // thinner shapes are lines and marks: leave them flat
const MAX = 420; // larger ones are backgrounds

/** makes opaque plain fills on this context shaded; safe to call every frame */
function volumize(ctx: CanvasRenderingContext2D) {
  const c = ctx as CanvasRenderingContext2D & { __volume?: boolean };
  if (c.__volume) return;
  c.__volume = true;
  let top = Infinity;
  let bottom = -Infinity;
  const grow = (a: number, b: number) => {
    top = Math.min(top, a);
    bottom = Math.max(bottom, b);
  };
  const begin = ctx.beginPath.bind(ctx);
  const arcTo = ctx.arcTo.bind(ctx);
  const arc = ctx.arc.bind(ctx);
  const ellipse = ctx.ellipse.bind(ctx);
  const fill = ctx.fill.bind(ctx) as (...a: unknown[]) => void;
  const fillRect = ctx.fillRect.bind(ctx);
  const lit = (y0: number, y1: number, paint: () => void) => {
    const color = ctx.fillStyle;
    const h = y1 - y0;
    if (typeof color !== 'string' || color[0] !== '#' || h < MIN || h > MAX) return paint();
    const [a, b] = shade(color);
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, a);
    g.addColorStop(0.45, color);
    g.addColorStop(1, b);
    ctx.fillStyle = g;
    paint();
    ctx.fillStyle = color;
  };
  ctx.beginPath = () => {
    top = Infinity;
    bottom = -Infinity;
    begin();
  };
  ctx.arcTo = (x1, y1, x2, y2, r) => {
    grow(Math.min(y1, y2), Math.max(y1, y2));
    arcTo(x1, y1, x2, y2, r);
  };
  ctx.arc = (x, y, r, a, b, ccw) => {
    grow(y - r, y + r);
    arc(x, y, r, a, b, ccw);
  };
  ctx.ellipse = (x, y, rx, ry, rot, a, b, ccw) => {
    const e = Math.hypot(rx * Math.sin(rot), ry * Math.cos(rot));
    grow(y - e, y + e);
    ellipse(x, y, rx, ry, rot, a, b, ccw);
  };
  ctx.fill = ((...args: unknown[]) => lit(top, bottom, () => fill(...args))) as typeof ctx.fill;
  ctx.fillRect = (x, y, w, h) => (Math.abs(w) < MIN ? fillRect(x, y, w, h) : lit(Math.min(y, y + h), Math.max(y, y + h), () => fillRect(x, y, w, h)));
}

let small: HTMLCanvasElement | null = null;
/** a cheap bloom: a tiny copy of the frame, darkened so only bright parts remain, laid back over it */
function bloom(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, w: number, h: number) {
  small ??= document.createElement('canvas');
  if (small.width !== 240) {
    small.width = 240;
    small.height = 135;
  }
  const s = small.getContext('2d');
  if (!s) return;
  s.globalCompositeOperation = 'copy';
  s.drawImage(canvas, 0, 0, 240, 135);
  s.globalCompositeOperation = 'multiply';
  s.drawImage(small, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.22;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(small, 0, 0, w, h);
  ctx.restore();
}

/** draws one frame of a simulation and returns its clickable parts */
export function renderSim(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, sim: SimDef, o: { t: number; p: Record<string, number>; mode: string; lang: Lang; thumb?: boolean }): Hit[] {
  // a gallery preview keeps its own small canvas and is scaled down; the stage draws at full size
  const { w, h } = o.thumb ? { w: 960, h: 540 } : fitCanvas(canvas, ctx);
  if (o.thumb) ctx.setTransform(canvas.width / w, 0, 0, canvas.width / w, 0, 0);
  volumize(ctx);
  const hits: Hit[] = [];
  // the stage is usually shown narrower than its drawing size: enlarge labels so they stay legible
  const shown = canvas.clientWidth || w;
  setFontScale(o.thumb ? 1 : Math.min(1.9, Math.max(1.1, (w / shown) * 0.86)));
  const f: Frame = {
    ctx,
    w,
    h,
    t: o.t,
    p: o.p,
    mode: o.mode,
    lang: o.lang,
    L: (ru, en) => (o.lang === 'ru' ? ru : en),
    hit: (info, x, y, r) => hits.push({ info, x, y, r }),
    hitRect: (info, x, y, ww, hh) => hits.push({ info, x, y, w: ww, h: hh }),
  };
  ctx.save();
  sim.draw(f);
  ctx.restore();
  if (!o.thumb) bloom(canvas, ctx, w, h);
  return hits;
}

export function findHit(hits: Hit[], x: number, y: number): Hit | null {
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (h.r !== undefined ? Math.hypot(x - h.x, y - h.y) <= h.r + 4 : x >= h.x && x <= h.x + h.w! && y >= h.y && y <= h.y + h.h!) return h;
  }
  return null;
}
