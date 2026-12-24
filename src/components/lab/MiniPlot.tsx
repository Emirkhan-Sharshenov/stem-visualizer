import React, { useId, useState } from 'react';

type P = [number, number];

/** about five round tick values covering [a, b] */
function ticks(a: number, b: number) {
  const raw = (b - a) / 4 || 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * pow).find((s) => s >= raw * 0.999) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + step * 1e-6; v += step) out.push(Math.abs(v) < step * 1e-6 ? 0 : v);
  return out;
}

export function short(v: number, lang: 'ru' | 'en') {
  const a = Math.abs(v);
  const s = a !== 0 && (a >= 1e5 || a < 1e-3) ? v.toExponential(1) : String(Number(v.toPrecision(a >= 1000 ? 4 : 3)));
  return lang === 'ru' ? s.replace('.', ',') : s;
}

/** A small one-series chart: a curve or measured points, with the current state marked and a readout under the pointer */
export const MiniPlot: React.FC<{ lang: 'ru' | 'en'; points: P[]; line?: boolean; now?: P | null; xLabel: string; yLabel: string }> = ({ lang, points, line = true, now, xLabel, yLabel }) => {
  const [hover, setHover] = useState<P | null>(null);
  const clip = useId();
  const pts = points.filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  if (!pts.length) return null;
  const W = 640;
  const H = 280;
  const pad = { l: 58, r: 16, t: 28, b: 42 };
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  let x0 = Math.min(...xs);
  let x1 = Math.max(...xs);
  let y0 = Math.min(...ys);
  let y1 = Math.max(...ys);
  // start a positive scale at zero unless the change is a small part of the value
  if (y0 > 0 && y0 < y1 * 0.6) y0 = 0;
  if (x0 === x1) [x0, x1] = [x0 - 1, x1 + 1];
  if (y0 === y1) [y0, y1] = [y0 - 1, y1 + 1];
  y1 += (y1 - y0) * 0.06;
  if (!line) {
    const dx = (x1 - x0) * 0.05;
    x0 -= dx;
    x1 += dx;
    if (y0 !== 0) y0 -= (y1 - y0) * 0.06;
  }
  const X = (v: number) => pad.l + ((v - x0) / (x1 - x0)) * (W - pad.l - pad.r);
  const Y = (v: number) => H - pad.b - ((v - y0) / (y1 - y0)) * (H - pad.t - pad.b);
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setHover(pts.reduce((b, q) => (Math.abs(X(q[0]) - px) < Math.abs(X(b[0]) - px) ? q : b)));
  };
  const mark = hover ?? now ?? null;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block w-full max-w-[640px] mx-auto h-auto touch-pan-y select-none" role="img" aria-label={`${yLabel} — ${xLabel}`} onPointerMove={move} onPointerLeave={() => setHover(null)}>
      <clipPath id={clip}>
        <rect x={pad.l} y={pad.t - 6} width={W - pad.l - pad.r} height={H - pad.t - pad.b + 12} />
      </clipPath>
      {ticks(y0, y1).map((v) => (
        <g key={`y${v}`}>
          <line x1={pad.l} x2={W - pad.r} y1={Y(v)} y2={Y(v)} stroke="currentColor" className="text-line" />
          <text x={pad.l - 8} y={Y(v) + 4} textAnchor="end" className="fill-ink-2 font-mono" fontSize="12">
            {short(v, lang)}
          </text>
        </g>
      ))}
      {ticks(x0, x1).map((v) => (
        <text key={`x${v}`} x={X(v)} y={H - pad.b + 18} textAnchor="middle" className="fill-ink-2 font-mono" fontSize="12">
          {short(v, lang)}
        </text>
      ))}
      <text x={pad.l} y={16} className="fill-ink" fontSize="13" fontWeight="600">
        {yLabel}
      </text>
      <text x={W - pad.r} y={H - 6} textAnchor="end" className="fill-ink-2" fontSize="12.5">
        {xLabel}
      </text>
      <g clipPath={`url(#${clip})`}>
        {line && <polyline points={pts.map((q) => `${X(q[0])},${Y(q[1])}`).join(' ')} fill="none" stroke="currentColor" className="text-accent" strokeWidth="2.5" strokeLinejoin="round" />}
        {!line && pts.map((q, i) => <circle key={i} cx={X(q[0])} cy={Y(q[1])} r="5" className="fill-accent" stroke="var(--color-surface, #fff)" strokeWidth="1.5" />)}
      </g>
      {mark && (
        <g>
          <line x1={X(mark[0])} x2={X(mark[0])} y1={pad.t} y2={H - pad.b} stroke="currentColor" className="text-ink-3" strokeDasharray="4 4" />
          <circle cx={X(mark[0])} cy={Y(mark[1])} r="6" className="fill-accent" stroke="var(--color-surface, #fff)" strokeWidth="2" />
          <text x={X(mark[0]) + (X(mark[0]) > W * 0.7 ? -10 : 10)} y={Math.max(pad.t + 10, Y(mark[1]) - 12)} textAnchor={X(mark[0]) > W * 0.7 ? 'end' : 'start'} className="fill-ink font-mono" fontSize="13" fontWeight="600">
            {short(mark[0], lang)} → {short(mark[1], lang)}
          </text>
        </g>
      )}
    </svg>
  );
};
