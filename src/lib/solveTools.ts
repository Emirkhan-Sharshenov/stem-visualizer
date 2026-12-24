import type { SimRef } from '../data/curriculum';
import { topicById } from '../data/curriculum';
import type { ProblemGen } from './problems';

/* ---------- which simulation belongs to a problem ---------- */

const F: SimRef = { process: 'electrostatics', mode: 'field' };
const KEPLER: SimRef = { process: 'solar_system', mode: 'kepler' };
/** problems whose topic has only a full-page lab or none at all */
const EXTRA: Record<string, SimRef> = {
  coulomb: F,
  'law:p10-charge:0': F,
  'field-strength': F,
  'law:p10-field:0': F,
  'uni-gauss': F,
  'robo-pwm': { moment: 'moment_circuit' },
  'robo-ohm': { moment: 'moment_circuit' },
  'robo-stepper': { robot: 'parts' },
  'robo-tilt': { robot: 'parts' },
  'law:p7-gravity:0': { process: 'weight' },
  'law:p9-gravitation:0': KEPLER,
  'law:p9-circular:0': { process: 'solar_system', mode: 'orbits' },
  'orbit-speed': KEPLER,
  'astro-kepler': KEPLER,
  'law:p9-nucleus:0': { process: 'nucleus_structure', mode: 'binding' },
  'chem-neutrons': { process: 'nucleus_structure', mode: 'binding' },
  'astro-light-time': { process: 'solar_system', mode: 'orbits' },
  'astro-meteor': { process: 'solar_system', mode: 'orbits' },
  'astro-phase': { process: 'solar_system', mode: 'moon' },
  'astro-longitude': { process: 'solar_system', mode: 'seasons' },
  'astro-lifetime': { process: 'stars', mode: 'life' },
  'uni-mass-luminosity': { process: 'stars', mode: 'life' },
  'astro-galactic-year': { process: 'stars', mode: 'expansion' },
  'astro-age': { process: 'stars', mode: 'expansion' },
  'uni-redshift': { process: 'stars', mode: 'expansion' },
  'astro-transit': { process: 'shadows', mode: 'eclipse' },
  'hydrogen-jump': { process: 'wave_optics', mode: 'spectra' },
  'uni-box': { process: 'wave_optics', mode: 'spectra' },
  'uni-oscillator': { process: 'lc_ac', mode: 'lc' },
  'uni-half-life': { process: 'kinetics', mode: 'rate' },
  'uni-lotka': { process: 'ecosystem', mode: 'predator' },
  'uni-det': { geom: 'vectors' },
  'uni-eigen': { geom: 'transform2d' },
  'chem-shell': { table: 'category' },
  'uni-sigma-bonds': { process: 'chem_links', mode: 'organic' },
  'uni-carriers': { moment: 'moment_mendel' },
  'uni-calvin': { moment: 'moment_photosynthesis' },
  'uni-nernst': { moment: 'moment_electrolysis' },
  'uni-integral': { solid: 'rotation' },
  'uni-sigma': { graph: 'stats' },
};

const usable = (s?: SimRef): s is SimRef => !!s && !('lab' in s);
export const simOfTopic = (topicId: string): SimRef | undefined => {
  const s = topicById(topicId)?.sim;
  return usable(s) ? s : undefined;
};
export const simOfProblem = (gen: ProblemGen): SimRef | undefined => EXTRA[gen.id] ?? gen.topics.map(simOfTopic).find(usable);

/* ---------- a formula hint cut out of the worked solution ---------- */

/** their solutions start with an example-specific step, which would give the answer away */
const NO_HINT = new Set(['m-derivative', 'm-extremum', 'm-modulus', 'm-frac-eq', 'm-dot', 'uni-derivative', 'uni-limit', 'moles']);

/** the formula part of a solution such as «v = s / t = 240 / 3 = 80 км/ч», without the numbers; null when there is none */
export function formulaHint(genId: string, solution: string | undefined, answer: string): string | null {
  if (!solution || NO_HINT.has(genId)) return null;
  const first = solution.split(/;|\.\s|, (?=[a-zа-я]\S* =)/i)[0];
  const parts = first.split(' = ');
  const kept: string[] = [];
  for (const p of parts) {
    const numbers = p.match(/\d+(?:[.,\s]\d+)*/g) ?? [];
    const plain = numbers.every((x) => ['1', '2', '3', '4', '100', '180', '360'].includes(x));
    if (!plain || p.includes('/π²') || !/[a-zа-яα-ωε]/i.test(p) || /[≈:]/.test(p) || /\d\s*(моль|mol|г|g|кг|kg|м|m|см|cm|с|s|Дж|J|В|V|А|A|Н|N|л|L)(?![a-zа-я₀-₉·/])/i.test(p.replace(/\d+[a-zа-я]/gi, ''))) break;
    kept.push(p);
  }
  if (kept.length < 2) return null;
  const hint = kept.join(' = ').replace(/\s*(⇒|→|=>)[^=]*$/, '').trim();
  const right = hint.slice(hint.indexOf(' = ') + 3);
  if (!hint.includes(' = ') || !/[·/+−√²³(*-]|[a-zа-яα-ω][₀-₉]?[a-zа-яα-ω]/i.test(right) || hint.includes(answer)) return null;
  return hint;
}

/* ---------- calculator ---------- */

const FN: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt,
  '√': Math.sqrt,
  sin: (x) => Math.sin((x * Math.PI) / 180),
  cos: (x) => Math.cos((x * Math.PI) / 180),
  tan: (x) => Math.tan((x * Math.PI) / 180),
  lg: Math.log10,
  ln: Math.log,
};

/** evaluates + − × ÷ ^ %, brackets, √, sin/cos/tan in degrees, lg, ln, π and e; NaN when the text is not a full expression */
export function calculate(src: string): number {
  const s = src.toLowerCase().replace(/\s+/g, '').replace(/,/g, '.').replace(/[×·*]/g, '*').replace(/[÷:]/g, '/').replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3');
  let i = 0;
  const eat = (c: string) => (s.startsWith(c, i) ? ((i += c.length), true) : false);
  const sum = (): number => {
    let v = product();
    for (;;) {
      if (eat('+')) v += product();
      else if (eat('-')) v -= product();
      else return v;
    }
  };
  const product = (): number => {
    let v = unary();
    for (;;) {
      if (eat('*')) v *= unary();
      else if (eat('/')) v /= unary();
      // 2π, 3(4+1), 2√3
      else if (i < s.length && /[(π√a-z]/.test(s[i])) v *= unary();
      else return v;
    }
  };
  const unary = (): number => (eat('-') ? -unary() : eat('+') ? unary() : power());
  const power = (): number => {
    let v = atom();
    while (eat('%')) v /= 100;
    return eat('^') ? v ** unary() : v;
  };
  const atom = (): number => {
    if (eat('(')) {
      const v = sum();
      // a bracket left open at the end closes itself
      if (eat(')') || i >= s.length) return v;
      i = Infinity;
      return NaN;
    }
    for (const name of Object.keys(FN)) if (eat(name)) return FN[name](atom());
    if (eat('π') || eat('pi')) return Math.PI;
    const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i));
    if (m) {
      i += m[0].length;
      return Number(m[0]);
    }
    if (eat('e')) return Math.E;
    // nothing readable here: jump past the end so that every loop stops
    i = Infinity;
    return NaN;
  };
  if (!s) return NaN;
  const v = sum();
  return i === s.length ? v : NaN;
}

export function showNumber(v: number, lang: 'ru' | 'en'): string {
  if (!Number.isFinite(v)) return '';
  const a = Math.abs(v);
  const s = a !== 0 && (a >= 1e9 || a < 1e-4) ? v.toExponential(4).replace(/\.?0+e/, 'e').replace('e+', 'e') : String(Number(v.toPrecision(9)));
  return lang === 'ru' ? s.replace('.', ',') : s;
}
