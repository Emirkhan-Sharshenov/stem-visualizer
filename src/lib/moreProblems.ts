import type { ProblemGen } from './problems';

/*
 * Problems for the parts of the textbook that had none: astronomy, the human body, organic chemistry, the university
 * section and a few school topics. Numbers are fresh every time; wrong options are typical slips.
 */

type Rand = () => number;
type Two = [ru: string, en: string];
interface Made { q: Two; a: number; u?: Two; w: number[]; d?: number; s: Two }

const int = (r: Rand, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const pick = <T,>(r: Rand, arr: T[]) => arr[Math.floor(r() * arr.length)];
const round = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const minus = (s: string) => s.replace('-', '−');
/** a number as the English text writes it, and with a decimal comma for the Russian one */
const e = (x: number) => minus(String(round(x, 4)));
const n = (x: number) => e(x).replace('.', ',');

const g = (id: string, subject: ProblemGen['subject'], grade: number, topics: string[], title: Two, make: (r: Rand) => Made): ProblemGen => ({
  id, subject, grade, topics, title: { ru: title[0], en: title[1] },
  make: (r) => {
    const m = make(r);
    const d = m.d ?? 2;
    const two = (x: Two) => ({ ru: x[0], en: x[1] });
    return { prompt: two(m.q), answer: round(m.a, d), unit: m.u && two(m.u), wrong: m.w.map((x) => round(x, d)), digits: d, solution: two(m.s) };
  },
});

const MIN: Two = ['мин', 'min'];
const YEARS: Two = ['лет', 'years'];
const L: Two = ['л', 'L'];
const G: Two = ['г', 'g'];
const KG: Two = ['кг', 'kg'];
const N: Two = ['Н', 'N'];
const DEG: Two = ['°', '°'];
const PCT: Two = ['%', '%'];
const KMS: Two = ['км/с', 'km/s'];
const GMOL: Two = ['г/моль', 'g/mol'];
const EV: Two = ['эВ', 'eV'];
const MV: Two = ['мВ', 'mV'];

const ASTRONOMY: ProblemGen[] = [
  g('astro-light-time', 'astronomy', 11, ['a11-what'], ['Сколько летит сигнал', 'How long a signal travels'], (r) => {
    const D = pick(r, [54, 90, 180, 270, 630, 900]);
    return { q: [`До космического аппарата ${D} млн км. За сколько минут дойдёт радиосигнал? c = 300 000 км/с.`, `A spacecraft is ${D} million km away. How many minutes does a radio signal take? c = 300,000 km/s.`], a: D / 18, u: MIN, w: [D / 0.3, D / 3, D / 36], d: 1, s: [`t = ${D} 000 000 / 300 000 = ${n(D / 0.3)} с = ${n(D / 18)} мин`, `t = ${D},000,000 / 300,000 = ${e(D / 0.3)} s = ${e(D / 18)} min`] };
  }),
  g('astro-culmination', 'astronomy', 11, ['a11-sphere', 'p11-sky'], ['Высота звезды в кульминации', 'A star at its highest'], (r) => {
    const f = pick(r, [40, 43, 51, 56, 60]);
    const dl = pick(r, [-17, -8, 9, 19, 29]);
    const h = 90 - f + dl;
    return { q: [`Широта ${f}°, склонение звезды ${n(dl)}°. На какой высоте над южным горизонтом она в верхней кульминации?`, `The latitude is ${f}°, a star’s declination is ${e(dl)}°. How high above the southern horizon does it culminate?`], a: h, u: DEG, w: [90 - f - dl, 90 - f, f + dl], s: [`h = 90° − φ + δ = 90 − ${f} ${dl < 0 ? '−' : '+'} ${Math.abs(dl)} = ${h}°`, `h = 90° − φ + δ = 90 − ${f} ${dl < 0 ? '−' : '+'} ${Math.abs(dl)} = ${h}°`] };
  }),
  g('astro-noon-sun', 'astronomy', 11, ['a11-ecliptic'], ['Солнце в полдень', 'The noon Sun'], (r) => {
    const f = int(r, 36, 60);
    const summer = r() < 0.5;
    const h = 90 - f + (summer ? 23.4 : -23.4);
    return { q: [`На какой высоте Солнце в истинный полдень в день ${summer ? 'летнего' : 'зимнего'} солнцестояния на широте ${f}° с. ш.? Наклон оси 23,4°.`, `How high is the Sun at true noon on the ${summer ? 'summer' : 'winter'} solstice at latitude ${f}° N? The axis tilt is 23.4°.`], a: h, u: DEG, w: [90 - f, 90 - f - (summer ? 23.4 : -23.4), f - 23.4], d: 1, s: [`h = 90 − ${f} ${summer ? '+' : '−'} 23,4 = ${n(h)}°`, `h = 90 − ${f} ${summer ? '+' : '−'} 23.4 = ${e(h)}°`] };
  }),
  g('astro-phase', 'astronomy', 11, ['a11-moon'], ['Когда наступит фаза', 'When the phase comes'], (r) => {
    const k = pick(r, [1, 2, 3]);
    const p: Two = ([['первая четверть', 'first quarter'], ['полнолуние', 'full Moon'], ['последняя четверть', 'last quarter']] as Two[])[k - 1];
    return { q: [`Сегодня новолуние. Через сколько суток наступит ${p[0]}? Лунный месяц 29,5 суток.`, `Today is new Moon. In how many days is the ${p[1]}? The lunar month is 29.5 days.`], a: (29.5 * k) / 4, u: ['сут', 'days'], w: [1, 2, 3, 4].filter((x) => x !== k).map((x) => (29.5 * x) / 4), d: 1, s: [`Это ${k}/4 месяца: 29,5 · ${k} / 4 ≈ ${n(round((29.5 * k) / 4, 1))} сут`, `That is ${k}/4 of the month: 29.5 · ${k} / 4 ≈ ${e(round((29.5 * k) / 4, 1))} days`] };
  }),
  g('astro-longitude', 'astronomy', 11, ['a11-time'], ['Время и долгота', 'Time and longitude'], (r) => {
    const d = pick(r, [5, 10, 15, 20, 30, 45]);
    return { q: [`Города отличаются по долготе на ${d}°. На сколько минут раньше полдень наступит в восточном?`, `Two towns differ by ${d}° in longitude. How many minutes earlier is noon in the eastern one?`], a: d * 4, u: MIN, w: [d, d * 15, d / 15], s: [`Земля проходит 360° за 24 ч, то есть 1° за 4 мин: ${d} · 4 = ${d * 4} мин`, `The Earth turns 360° in 24 h, that is 1° in 4 min: ${d} · 4 = ${d * 4} min`] };
  }),
  g('astro-kepler', 'astronomy', 11, ['a11-kepler', 'p11-kepler'], ['Третий закон Кеплера', 'Kepler’s third law'], (r) => {
    const k = pick(r, [2, 3, 4, 5]);
    const a = k * k;
    return { q: [`Астероид обращается вокруг Солнца на расстоянии ${a} а. е. Каков его период?`, `An asteroid orbits the Sun at ${a} AU. What is its period?`], a: k ** 3, u: YEARS, w: [a, a * a, k], s: [`T² = a³ = ${a}³ = ${a ** 3}, T = ${k ** 3} лет`, `T² = a³ = ${a}³ = ${a ** 3}, T = ${k ** 3} years`] };
  }),
  g('astro-weight', 'astronomy', 11, ['a11-gravity', 'p7-weight'], ['Вес на другой планете', 'Weight on another planet'], (r) => {
    const m = int(r, 8, 18) * 5;
    const [ru, en, gp] = pick(r, [['на Луне', 'on the Moon', 1.6], ['на Марсе', 'on Mars', 3.7], ['на Юпитере', 'on Jupiter', 24.8], ['на Венере', 'on Venus', 8.9]] as [string, string, number][]);
    return { q: [`Сколько будет весить ${ru} человек массой ${m} кг? g = ${n(gp)} м/с².`, `What does a ${m} kg person weigh ${en}? g = ${e(gp)} m/s².`], a: m * gp, u: N, w: [m * 9.8, m, m / gp], d: 0, s: [`P = m · g = ${m} · ${n(gp)} = ${n(m * gp)} Н. Масса осталась ${m} кг`, `P = m · g = ${m} · ${e(gp)} = ${e(m * gp)} N. The mass is still ${m} kg`] };
  }),
  g('astro-volume', 'astronomy', 11, ['a11-planets'], ['Во сколько раз больше планета', 'How much bigger is the planet'], (r) => {
    const k = pick(r, [5, 6, 9, 10, 11]);
    return { q: [`Радиус планеты в ${k} раз больше земного. Во сколько раз больше её объём?`, `A planet’s radius is ${k} times the Earth’s. How many times larger is its volume?`], a: k ** 3, w: [k, k * k, k * 3], s: [`V ~ R³: ${k}³ = ${k ** 3}`, `V ~ R³: ${k}³ = ${k ** 3}`] };
  }),
  g('astro-meteor', 'astronomy', 11, ['a11-small'], ['Энергия метеора', 'A meteor’s energy'], (r) => {
    const m = int(r, 1, 5);
    const v = pick(r, [20, 30, 40, 60]);
    return { q: [`Метеорная частица массой ${m} г влетает в атмосферу со скоростью ${v} км/с. Какова её кинетическая энергия?`, `A ${m} g grain enters the atmosphere at ${v} km/s. What is its kinetic energy?`], a: 0.5 * m * v * v, u: ['кДж', 'kJ'], w: [m * v * v, 0.5 * m * v, (m * v * v) / 2000], d: 1, s: [`E = mv²/2 = 0,00${m} · ${v * 1000}² / 2 = ${n(0.5 * m * v * v * 1000)} Дж = ${n(0.5 * m * v * v)} кДж`, `E = mv²/2 = 0.00${m} · ${v * 1000}² / 2 = ${e(0.5 * m * v * v * 1000)} J = ${e(0.5 * m * v * v)} kJ`] };
  }),
  g('astro-sun-loss', 'astronomy', 11, ['a11-sun', 'p11-solar-system'], ['Сколько массы теряет Солнце', 'Mass lost by the Sun'], (r) => {
    const T = pick(r, [10, 30, 60, 100, 300]);
    return { q: [`Солнце превращает в излучение 4,2 млн тонн вещества каждую секунду. Сколько миллионов тонн оно потеряет за ${T} с?`, `The Sun turns 4.2 million tonnes of matter into light every second. How many million tonnes does it lose in ${T} s?`], a: 4.2 * T, u: ['млн т', 'million t'], w: [T / 4.2, 42 * T, 4.2 + T], d: 1, s: [`Δm = 4,2 · ${T} = ${n(4.2 * T)} млн т. Это E/c², следствие E = mc²`, `Δm = 4.2 · ${T} = ${e(4.2 * T)} million t. It is E/c², from E = mc²`] };
  }),
  g('astro-parallax', 'astronomy', 11, ['a11-star-props', 'p11-stars'], ['Расстояние по параллаксу', 'Distance from parallax'], (r) => {
    const p = pick(r, [0.05, 0.1, 0.2, 0.25, 0.5]);
    return { q: [`Параллакс звезды ${n(p)}″. Сколько до неё световых лет? 1 пк = 3,26 св. года.`, `A star’s parallax is ${e(p)}″. How many light years away is it? 1 pc = 3.26 ly.`], a: 3.26 / p, u: ['св. лет', 'ly'], w: [1 / p, 3.26 * p, 1 / p / 3.26], d: 2, s: [`d = 1 / p = ${n(1 / p)} пк, · 3,26 = ${n(3.26 / p)} св. года`, `d = 1 / p = ${e(1 / p)} pc, · 3.26 = ${e(3.26 / p)} ly`] };
  }),
  g('astro-wien', 'astronomy', 11, ['a11-star-props', 'p11-spectra'], ['Цвет и температура звезды', 'Star colour and temperature'], (r) => {
    const T = pick(r, [2900, 4000, 5800, 7250, 10000]);
    return { q: [`Температура звезды ${T} К. На какой длине волны максимум излучения? λ = 2 900 000 / T (нм).`, `A star is at ${T} K. At what wavelength does it shine brightest? λ = 2,900,000 / T (nm).`], a: 2900000 / T, u: ['нм', 'nm'], w: [290000 / T, T / 2.9, 5800000 / T], d: 0, s: [`λ = 2 900 000 / ${T} = ${n(2900000 / T)} нм: чем горячее, тем короче волна и голубее свет`, `λ = 2,900,000 / ${T} = ${e(2900000 / T)} nm: the hotter, the shorter the wave and the bluer the light`] };
  }),
  g('astro-luminosity', 'astronomy', 11, ['a11-hr', 'p11-stars'], ['Светимость звезды', 'A star’s luminosity'], (r) => {
    const R = pick(r, [5, 6, 10, 20]);
    const T = pick(r, [2, 3]);
    return { q: [`Радиус звезды в ${R} раз больше солнечного, температура — в ${T} раза. Во сколько раз больше её светимость?`, `A star has ${R} times the Sun’s radius and ${T} times its temperature. How many times brighter is it?`], a: R * R * T ** 4, w: [R * T, R * R * T, R * T ** 4], s: [`L ~ R² · T⁴ = ${R}² · ${T}⁴ = ${R * R * T ** 4}`, `L ~ R² · T⁴ = ${R}² · ${T}⁴ = ${R * R * T ** 4}`] };
  }),
  g('astro-lifetime', 'astronomy', 11, ['a11-evolution'], ['Сколько живёт звезда', 'How long a star lives'], (r) => {
    const k = pick(r, [2, 3, 4]);
    const M = k * k;
    return { q: [`Солнцу отпущено около 10 млрд лет. Сколько миллионов лет проживёт звезда массой ${M} Солнц? t ~ 1 / M²·⁵.`, `The Sun gets about 10 billion years. How many million years does a star of ${M} solar masses live? t ~ 1 / M²·⁵.`], a: 10000 / k ** 5, u: ['млн лет', 'million years'], w: [10000 / M, 10000 * k, 10000 / M / M], d: 0, s: [`${M}²·⁵ = ${k}⁵ = ${k ** 5}, 10 000 / ${k ** 5} ≈ ${n(round(10000 / k ** 5, 0))} млн лет`, `${M}²·⁵ = ${k}⁵ = ${k ** 5}, 10,000 / ${k ** 5} ≈ ${e(round(10000 / k ** 5, 0))} million years`] };
  }),
  g('astro-galactic-year', 'astronomy', 11, ['a11-milky-way'], ['Круги по Галактике', 'Laps round the Galaxy'], (r) => {
    const k = pick(r, [2, 3, 5, 10, 20]);
    return { q: [`Солнце обходит центр Галактики за 230 млн лет. Сколько оборотов оно сделает за ${230 * k} млн лет?`, `The Sun circles the Galaxy in 230 million years. How many laps does it make in ${230 * k} million years?`], a: k, u: ['об.', 'laps'], w: [k * 10, k * 2, k / 2], d: 1, s: [`${230 * k} / 230 = ${k}`, `${230 * k} / 230 = ${k}`] };
  }),
  g('astro-hubble', 'astronomy', 11, ['a11-galaxies', 'p11-galaxies-cosmology'], ['Закон Хаббла', 'Hubble’s law'], (r) => {
    const k = pick(r, [10, 20, 50, 100, 200]);
    return { q: [`Галактика удаляется со скоростью ${70 * k} км/с. Каково расстояние до неё? H = 70 км/с на Мпк.`, `A galaxy recedes at ${70 * k} km/s. How far is it? H = 70 km/s per Mpc.`], a: k, u: ['Мпк', 'Mpc'], w: [70 * k, k * 7, k / 10], s: [`r = v / H = ${70 * k} / 70 = ${k} Мпк`, `r = v / H = ${70 * k} / 70 = ${k} Mpc`] };
  }),
  g('astro-age', 'astronomy', 11, ['a11-big-bang'], ['Возраст Вселенной по Хабблу', 'Age of the Universe from Hubble'], (r) => {
    const H = pick(r, [50, 65, 70, 75, 100]);
    return { q: [`Оцени возраст Вселенной при H = ${H} км/с на Мпк: t ≈ 978 / H (млрд лет).`, `Estimate the age of the Universe for H = ${H} km/s per Mpc: t ≈ 978 / H (billion years).`], a: 978 / H, u: ['млрд лет', 'billion years'], w: [H / 9.78, 978 / H / 2, 1956 / H], d: 1, s: [`t ≈ 978 / ${H} ≈ ${n(round(978 / H, 1))} млрд лет. Чем быстрее расширение, тем моложе Вселенная`, `t ≈ 978 / ${H} ≈ ${e(round(978 / H, 1))} billion years. The faster the expansion, the younger the Universe`] };
  }),
  g('astro-transit', 'astronomy', 11, ['a11-exoplanets'], ['Планета перед звездой', 'A planet crossing its star'], (r) => {
    const k = pick(r, [5, 8, 10, 20]);
    return { q: [`Радиус планеты в ${k} раз меньше радиуса звезды. На сколько процентов упадёт блеск при транзите?`, `A planet’s radius is ${k} times smaller than its star’s. By what percentage does the light drop in a transit?`], a: 100 / k / k, u: PCT, w: [100 / k, 100 / k ** 3, 200 / k], s: [`Закрывается доля площади (1/${k})² = 1/${k * k} = ${n(100 / k / k)} %`, `The covered share of area is (1/${k})² = 1/${k * k} = ${e(100 / k / k)} %`] };
  }),
];

const PHYSICS: ProblemGen[] = [
  g('barometer-height', 'physics', 7, ['p7-atmosphere'], ['Высота по барометру', 'Height from a barometer'], (r) => {
    const dp = int(r, 3, 25);
    return { q: [`У подножия холма давление 760 мм рт. ст., на вершине ${760 - dp} мм рт. ст. Какова высота холма, если на каждые 12 м давление падает на 1 мм рт. ст.?`, `At the foot of a hill the pressure is 760 mmHg, at the top ${760 - dp} mmHg. How high is it if pressure falls by 1 mmHg every 12 m?`], a: dp * 12, u: ['м', 'm'], w: [dp, dp / 12, 760 - dp], d: 1, s: [`Δp = 760 − ${760 - dp} = ${dp} мм рт. ст.; h = ${dp} · 12 = ${dp * 12} м`, `Δp = 760 − ${760 - dp} = ${dp} mmHg; h = ${dp} · 12 = ${dp * 12} m`] };
  }),
  g('golden-rule', 'physics', 7, ['p7-golden-rule'], ['Выигрыш в силе — проигрыш в пути', 'Gain force, lose distance'], (r) => {
    const k = pick(r, [2, 3, 4]);
    const h = pick(r, [0.5, 1, 1.5, 2, 3]);
    return { q: [`Простой механизм даёт выигрыш в силе в ${k} раза. Груз надо поднять на ${n(h)} м. Какой длины верёвку придётся вытянуть (без трения)?`, `A simple machine multiplies force ${k} times. A load must rise ${e(h)} m. How much rope must be pulled (no friction)?`], a: k * h, u: ['м', 'm'], w: [h, h / k, k + h], s: [`Во сколько раз выиграли в силе, во столько проиграли в пути: ${k} · ${n(h)} = ${n(k * h)} м`, `What is gained in force is lost in distance: ${k} · ${e(h)} = ${e(k * h)} m`] };
  }),
  g('humidity', 'physics', 8, ['p8-humidity'], ['Относительная влажность', 'Relative humidity'], (r) => {
    const [T, ps] = pick(r, [[10, 9.4], [15, 12.8], [20, 17.3], [25, 23]]);
    const a = round(ps * pick(r, [0.3, 0.4, 0.5, 0.6, 0.8]), 1);
    return { q: [`При ${T} °C в кубометре воздуха ${n(a)} г пара, а насыщенный содержит ${n(ps)} г. Какова влажность?`, `At ${T} °C a cubic metre of air holds ${e(a)} g of vapour; saturated air holds ${e(ps)} g. What is the humidity?`], a: (a / ps) * 100, u: PCT, w: [(1 - a / ps) * 100, a, ps - a], d: 0, s: [`φ = ${n(a)} / ${n(ps)} · 100 % ≈ ${n(round((a / ps) * 100, 0))} %`, `φ = ${e(a)} / ${e(ps)} · 100 % ≈ ${e(round((a / ps) * 100, 0))} %`] };
  }),
  g('shadow', 'physics', 8, ['p8-light-straight'], ['Высота по тени', 'Height from a shadow'], (r) => {
    const st = pick(r, [1, 1.5, 2]);
    const k = pick(r, [6, 8, 10, 12]);
    const sh = pick(r, [0.8, 1.2, 2.5]);
    return { q: [`Палка высотой ${n(st)} м даёт тень ${n(sh)} м, а дерево — тень ${n(sh * k)} м. Какой высоты дерево?`, `A ${e(st)} m stick casts a ${e(sh)} m shadow and a tree a ${e(sh * k)} m one. How tall is the tree?`], a: st * k, u: ['м', 'm'], w: [sh * k, (sh * sh * k) / st, sh * k + st], s: [`Треугольники подобны: H = ${n(st)} · ${n(sh * k)} / ${n(sh)} = ${n(st * k)} м`, `The triangles are similar: H = ${e(st)} · ${e(sh * k)} / ${e(sh)} = ${e(st * k)} m`] };
  }),
  g('mirror-angle', 'physics', 8, ['p8-reflection'], ['Угол между лучами', 'The angle between rays'], (r) => {
    const a = pick(r, [20, 25, 35, 40, 50, 65]);
    return { q: [`Луч падает на зеркало под углом ${a}° к его поверхности. Каков угол между падающим и отражённым лучами?`, `A ray hits a mirror at ${a}° to its surface. What is the angle between the incident and reflected rays?`], a: 180 - 2 * a, u: DEG, w: [2 * a, 90 - a, a], s: [`Угол падения считают от перпендикуляра: 90 − ${a} = ${90 - a}°, между лучами вдвое больше: ${180 - 2 * a}°`, `Incidence is measured from the perpendicular: 90 − ${a} = ${90 - a}°, and between the rays twice that: ${180 - 2 * a}°`] };
  }),
  g('rocket', 'physics', 9, ['p9-rocket'], ['Скорость ракеты', 'A rocket’s speed'], (r) => {
    const M = pick(r, [0.2, 0.4, 0.5]);
    const m = pick(r, [0.02, 0.04, 0.05]);
    const u = pick(r, [200, 300, 400]);
    return { q: [`Модель ракеты массой ${n(M)} кг без топлива разом выбрасывает ${n(m)} кг газа со скоростью ${u} м/с. Какую скорость она получит?`, `A model rocket of ${e(M)} kg without fuel ejects ${e(m)} kg of gas at once at ${u} m/s. What speed does it get?`], a: (m * u) / M, u: ['м/с', 'm/s'], w: [u, (M * u) / m, (m * u) / (M + m)], d: 1, s: [`Импульс сохраняется: M·v = m·u, v = ${n(m)} · ${u} / ${n(M)} = ${n((m * u) / M)} м/с`, `Momentum is conserved: M·v = m·u, v = ${e(m)} · ${u} / ${e(M)} = ${e((m * u) / M)} m/s`] };
  }),
  g('orbit-speed', 'physics', 9, ['p9-satellites'], ['Скорость спутника', 'A satellite’s speed'], (r) => {
    const h = pick(r, [400, 600, 1000, 2000, 6400]);
    const v = Math.sqrt(398600 / (6400 + h));
    return { q: [`С какой скоростью движется спутник на высоте ${h} км? R = 6400 км, GM = 398 600 км³/с².`, `How fast does a satellite move at a height of ${h} km? R = 6400 km, GM = 398,600 km³/s².`], a: v, u: KMS, w: [Math.sqrt(398600 / h), v * Math.SQRT2, 398600 / (6400 + h)], s: [`v = √(GM / (R + h)) = √(398 600 / ${6400 + h}) ≈ ${n(round(v))} км/с`, `v = √(GM / (R + h)) = √(398,600 / ${6400 + h}) ≈ ${e(round(v))} km/s`] };
  }),
  g('decay-charge', 'physics', 9, ['p9-decay-rules', 'p11-detection'], ['Цепочка распадов', 'A decay chain'], (r) => {
    const [ru, en, Z] = pick(r, [['Уран-238', 'Uranium-238', 92], ['Торий-232', 'Thorium-232', 90], ['Радий-226', 'Radium-226', 88]] as [string, string, number][]);
    const a = int(r, 1, 4);
    const b = int(r, 1, 3);
    return { q: [`${ru} (Z = ${Z}) испытал альфа-распадов: ${a}, бета-распадов: ${b}. Каким стал заряд ядра Z?`, `${en} (Z = ${Z}) went through alpha decays: ${a}, beta decays: ${b}. What is the nuclear charge Z now?`], a: Z - 2 * a + b, w: [Z - 2 * a - b, Z - 4 * a + b, Z - 2 * a], s: [`Альфа уменьшает Z на 2, бета увеличивает на 1: ${Z} − 2 · ${a} + ${b} = ${Z - 2 * a + b}`, `Alpha lowers Z by 2, beta raises it by 1: ${Z} − 2 · ${a} + ${b} = ${Z - 2 * a + b}`] };
  }),
  g('joule-heat', 'physics', 10, ['p10-joule'], ['Тепло от тока', 'Heat from a current'], (r) => {
    const I = pick(r, [2, 3, 5]);
    const R = pick(r, [10, 20, 40]);
    const tt = pick(r, [1, 2, 5, 10]);
    const Q = (I * I * R * tt * 60) / 1000;
    return { q: [`По спирали сопротивлением ${R} Ом ${tt} мин идёт ток ${I} А. Сколько тепла выделится?`, `A ${I} A current flows for ${tt} min through a ${R} Ω coil. How much heat is released?`], a: Q, u: ['кДж', 'kJ'], w: [Q / 60, Q / I, Q * 2], s: [`Q = I²Rt = ${I}² · ${R} · ${tt * 60} = ${n(Q)} кДж`, `Q = I²Rt = ${I}² · ${R} · ${tt * 60} = ${e(Q)} kJ`] };
  }),
  g('grating', 'physics', 11, ['p11-diffraction'], ['Дифракционная решётка', 'A diffraction grating'], (r) => {
    const N0 = pick(r, [100, 200, 250, 500]);
    const lam = pick(r, [400, 500, 600]);
    const s = (lam * N0) / 1e6;
    const a = (Math.asin(s) * 180) / Math.PI;
    return { q: [`На дифракционную решётку падает свет ${lam} нм. Штрихов на миллиметр: ${N0}. Под каким углом виден максимум первого порядка?`, `Light of ${lam} nm falls on a grating with ${N0} lines per millimetre. At what angle is the first-order maximum?`], a, u: DEG, w: [a / 2, 90 - a, s * 100], d: 1, s: [`d = 1/${N0} мм, sin φ = λ / d = ${n(s)}, φ ≈ ${n(round(a, 1))}°`, `d = 1/${N0} mm, sin φ = λ / d = ${e(s)}, φ ≈ ${e(round(a, 1))}°`] };
  }),
  g('hydrogen-jump', 'physics', 11, ['p11-bohr', 'cu-quantum'], ['Квантовый скачок в водороде', 'A quantum jump in hydrogen'], (r) => {
    const lo = pick(r, [1, 2]);
    const hi = lo + int(r, 1, 3);
    const E = 13.6 * (1 / lo ** 2 - 1 / hi ** 2);
    return { q: [`Электрон в атоме водорода переходит с уровня ${hi} на уровень ${lo}. Какова энергия фотона? Eₙ = −13,6 / n² эВ.`, `An electron in hydrogen drops from level ${hi} to level ${lo}. What is the photon energy? Eₙ = −13.6 / n² eV.`], a: E, u: EV, w: [13.6 * (1 / lo - 1 / hi), 13.6 / lo ** 2, 13.6 / (hi - lo) ** 2], s: [`E = 13,6 · (1/${lo ** 2} − 1/${hi ** 2}) ≈ ${n(round(E))} эВ`, `E = 13.6 · (1/${lo ** 2} − 1/${hi ** 2}) ≈ ${e(round(E))} eV`] };
  }),
  g('binding', 'physics', 11, ['p11-nucleus'], ['Энергия связи ядра', 'Nuclear binding energy'], (r) => {
    const [ru, en, dm, A] = pick(r, [['гелия-4', 'helium-4', 0.0304, 4], ['лития-7', 'lithium-7', 0.0421, 7], ['углерода-12', 'carbon-12', 0.0989, 12], ['кислорода-16', 'oxygen-16', 0.137, 16]] as [string, string, number, number][]);
    const E = dm * 931.5;
    return { q: [`Дефект массы ядра ${ru} равен ${n(dm)} а. е. м. Какова энергия связи на один нуклон? 1 а. е. м. = 931,5 МэВ.`, `The mass defect of ${en} is ${e(dm)} u. What is the binding energy per nucleon? 1 u = 931.5 MeV.`], a: E / A, u: ['МэВ', 'MeV'], w: [E, E / (A / 2), E / A / A], s: [`E = ${n(dm)} · 931,5 ≈ ${n(round(E, 1))} МэВ; на нуклон: ${n(round(E, 1))} / ${A} ≈ ${n(round(E / A))} МэВ`, `E = ${e(dm)} · 931.5 ≈ ${e(round(E, 1))} MeV; per nucleon: ${e(round(E, 1))} / ${A} ≈ ${e(round(E / A))} MeV`] };
  }),
];

const BIOLOGY: ProblemGen[] = [
  g('bio-microscope', 'biology', 5, ['b5-microscope'], ['Настоящий размер клетки', 'The real size of a cell'], (r) => {
    const ok = pick(r, [10, 15]);
    const ob = pick(r, [4, 10, 40]);
    const real = pick(r, [20, 50, 100]);
    const M = ok * ob;
    return { q: [`Окуляр ×${ok}, объектив ×${ob}. На фото, снятом через микроскоп, клетка длиной ${n((real * M) / 1000)} мм. Каков её настоящий размер в микрометрах?`, `Eyepiece ×${ok}, objective ×${ob}. In a photo through the microscope a cell is ${e((real * M) / 1000)} mm long. What is its real size in micrometres?`], a: real, u: ['мкм', 'µm'], w: [(real * M) / ok, (real * M) / ob, real * M], d: 1, s: [`Увеличение ${ok} · ${ob} = ${M}. ${n(real * M)} мкм / ${M} = ${real} мкм`, `Magnification ${ok} · ${ob} = ${M}. ${e(real * M)} µm / ${M} = ${real} µm`] };
  }),
  g('bio-germination', 'biology', 6, ['b6-germination', 'b6-seed'], ['Всхожесть семян', 'Germination rate'], (r) => {
    const N0 = pick(r, [50, 80, 120, 200]);
    const p = pick(r, [60, 75, 80, 85, 90, 95]);
    const up = (N0 * p) / 100;
    return { q: [`Посеяли ${N0} семян, взошло ${n(up)}. Какова всхожесть?`, `${N0} seeds were sown and ${e(up)} came up. What is the germination rate?`], a: p, u: PCT, w: [100 - p, up, 10000 / p], d: 0, s: [`${n(up)} / ${N0} · 100 % = ${p} %`, `${e(up)} / ${N0} · 100 % = ${p} %`] };
  }),
  g('bio-transpiration', 'biology', 6, ['b6-transpiration'], ['Сколько воды испарит дерево', 'Water given off by a tree'], (r) => {
    const S = pick(r, [40, 80, 120, 200]);
    const q = pick(r, [30, 50, 75]);
    const h = pick(r, [8, 10, 12]);
    return { q: [`Площадь листьев дерева ${S} м², каждый квадратный метр испаряет ${q} г воды в час. Сколько литров уйдёт за ${h} ч?`, `A tree has ${S} m² of leaves and each square metre gives off ${q} g of water an hour. How many litres go in ${h} h?`], a: (S * q * h) / 1000, u: L, w: [(S * q) / 1000, S * q * h, (S * h) / q], d: 1, s: [`${S} · ${q} · ${h} = ${S * q * h} г = ${n((S * q * h) / 1000)} л`, `${S} · ${q} · ${h} = ${S * q * h} g = ${e((S * q * h) / 1000)} L`] };
  }),
  g('bio-heart', 'biology', 8, ['b8-heart', 'b8-blood-flow'], ['Минутный объём сердца', 'Cardiac output'], (r) => {
    const f = pick(r, [60, 70, 80, 120, 150]);
    const V = pick(r, [60, 70, 80, 100]);
    return { q: [`Пульс ${f} ударов в минуту, за удар левый желудочек выбрасывает ${V} мл крови. Сколько литров он перекачает за минуту?`, `The pulse is ${f} beats a minute and the left ventricle ejects ${V} mL a beat. How many litres does it pump in a minute?`], a: (f * V) / 1000, u: L, w: [(f * V) / 100, (f + V) / 10, (f * V) / 2000], s: [`${f} · ${V} = ${f * V} мл = ${n((f * V) / 1000)} л`, `${f} · ${V} = ${f * V} mL = ${e((f * V) / 1000)} L`] };
  }),
  g('bio-breathing', 'biology', 8, ['b8-breathing-movements', 'b8-respiratory-organs'], ['Воздух, дошедший до альвеол', 'Air that reaches the alveoli'], (r) => {
    const f = pick(r, [12, 14, 16, 20]);
    const V = pick(r, [400, 500, 600]);
    return { q: [`Человек делает ${f} вдохов в минуту по ${V} мл, но 150 мл каждого вдоха остаётся в дыхательных путях. Сколько литров в минуту доходит до альвеол?`, `A person takes ${f} breaths a minute of ${V} mL, but 150 mL of each stays in the airways. How many litres a minute reach the alveoli?`], a: (f * (V - 150)) / 1000, u: L, w: [(f * V) / 1000, (f * V - 150) / 1000, (f * (V + 150)) / 1000], s: [`${f} · (${V} − 150) = ${f * (V - 150)} мл = ${n((f * (V - 150)) / 1000)} л`, `${f} · (${V} − 150) = ${f * (V - 150)} mL = ${e((f * (V - 150)) / 1000)} L`] };
  }),
  g('bio-calories', 'biology', 8, ['b8-energy', 'b8-nutrients'], ['Энергия обеда', 'Energy of a meal'], (r) => {
    const p = int(r, 2, 6) * 5;
    const f = int(r, 2, 6) * 5;
    const c = int(r, 6, 16) * 5;
    const E = 4 * p + 9 * f + 4 * c;
    return { q: [`В обеде ${p} г белков, ${f} г жиров и ${c} г углеводов. Сколько в нём килокалорий? Белки и углеводы дают по 4 ккал/г, жиры — 9.`, `A meal has ${p} g of protein, ${f} g of fat and ${c} g of carbohydrate. How many kilocalories? Protein and carbohydrate give 4 kcal/g, fat 9.`], a: E, u: ['ккал', 'kcal'], w: [4 * (p + f + c), 9 * p + 4 * f + 4 * c, 9 * (p + f + c)], s: [`4 · ${p} + 9 · ${f} + 4 · ${c} = ${E} ккал`, `4 · ${p} + 9 · ${f} + 4 · ${c} = ${E} kcal`] };
  }),
  g('bio-blood-volume', 'biology', 8, ['b8-blood-composition', 'b8-internal-env'], ['Сколько в тебе плазмы', 'How much plasma you have'], (r) => {
    const m = int(r, 8, 18) * 5;
    const V = 0.07 * m;
    return { q: [`Кровь составляет около 7 % массы тела, плазма — 55 % крови. Сколько килограммов плазмы у человека массой ${m} кг?`, `Blood is about 7 % of body mass and plasma is 55 % of blood. How many kilograms of plasma does a ${m} kg person have?`], a: V * 0.55, u: KG, w: [V, V * 0.45, m * 0.55], s: [`Кровь: 0,07 · ${m} = ${n(V)} кг; плазма: 0,55 · ${n(V)} ≈ ${n(round(V * 0.55))} кг`, `Blood: 0.07 · ${m} = ${e(V)} kg; plasma: 0.55 · ${e(V)} ≈ ${e(round(V * 0.55))} kg`] };
  }),
  g('bio-nerve', 'biology', 8, ['b8-nervous-structure', 'b8-reflexes'], ['Скорость нервного сигнала', 'Speed of a nerve signal'], (r) => {
    const s = pick(r, [0.6, 0.9, 1.2, 1.8]);
    const v = pick(r, [60, 90, 120]);
    return { q: [`Сигнал идёт по нерву длиной ${n(s)} м со скоростью ${v} м/с. Сколько миллисекунд он в пути?`, `A signal runs along a ${e(s)} m nerve at ${v} m/s. How many milliseconds does it take?`], a: (s / v) * 1000, u: ['мс', 'ms'], w: [s * v, (s / v) * 100, v / s], d: 1, s: [`t = s / v = ${n(s)} / ${v} с ≈ ${n(round((s / v) * 1000, 1))} мс`, `t = s / v = ${e(s)} / ${v} s ≈ ${e(round((s / v) * 1000, 1))} ms`] };
  }),
  g('bio-glasses', 'biology', 8, ['b8-vision', 'p8-eye'], ['Очки при близорукости', 'Glasses for short sight'], (r) => {
    const d = pick(r, [0.2, 0.25, 0.4, 0.5, 1]);
    return { q: [`Близорукий человек чётко видит не дальше ${n(d)} м. Какие линзы нужны, чтобы видеть далёкие предметы?`, `A short-sighted person sees clearly only up to ${e(d)} m. What lenses let them see distant things?`], a: -1 / d, u: ['дптр', 'D'], w: [1 / d, -d, -2 / d], s: [`Рассеивающие: D = −1 / ${n(d)} = ${n(-1 / d)} дптр`, `Diverging: D = −1 / ${e(d)} = ${e(-1 / d)} D`] };
  }),
  g('bio-kidneys', 'biology', 8, ['b8-kidneys'], ['Обратное всасывание в почках', 'Reabsorption in the kidneys'], (r) => {
    const V = pick(r, [150, 160, 180, 200]);
    const u = pick(r, [1.2, 1.5, 1.8, 2]);
    return { q: [`За сутки образуется ${V} л первичной мочи и ${n(u)} л вторичной. Какая доля воды вернулась в кровь?`, `In a day ${V} L of primary urine and ${e(u)} L of final urine form. What share of water returned to the blood?`], a: (1 - u / V) * 100, u: PCT, w: [(u / V) * 100, V - u, 100 - u * 5], d: 1, s: [`(${V} − ${n(u)}) / ${V} · 100 % ≈ ${n(round((1 - u / V) * 100, 1))} %`, `(${V} − ${e(u)}) / ${V} · 100 % ≈ ${e(round((1 - u / V) * 100, 1))} %`] };
  }),
  g('bio-vitamin', 'biology', 8, ['b8-vitamins'], ['Норма витамина C', 'The daily vitamin C'], (r) => {
    const per = pick(r, [20, 40, 45, 60, 180]);
    return { q: [`В 100 г продукта ${per} мг витамина C. Сколько граммов съесть, чтобы получить 90 мг?`, `100 g of a food has ${per} mg of vitamin C. How many grams give 90 mg?`], a: 9000 / per, u: G, w: [per * 0.9, 90 + per, 900 / per], d: 0, s: [`m = 90 / ${per} · 100 = ${n(9000 / per)} г`, `m = 90 / ${per} · 100 = ${e(9000 / per)} g`] };
  }),
  g('bio-muscle', 'biology', 8, ['b8-muscles'], ['Работа мышц', 'Work done by muscles'], (r) => {
    const m = pick(r, [2, 3, 5, 8]);
    const h = pick(r, [0.4, 0.5, 0.6]);
    const k = pick(r, [10, 15, 20]);
    const A = m * 9.8 * h * k;
    return { q: [`Гантель массой ${m} кг подняли на ${n(h)} м, и так ${k} раз. Какую работу по подъёму совершили мышцы? g = 9,8 м/с².`, `A ${m} kg dumbbell is lifted ${e(h)} m, ${k} times. How much lifting work did the muscles do? g = 9.8 m/s².`], a: A, u: ['Дж', 'J'], w: [m * 9.8 * h, m * h * k, A * 2], d: 0, s: [`A = mgh · ${k} = ${m} · 9,8 · ${n(h)} · ${k} ≈ ${n(round(A, 0))} Дж`, `A = mgh · ${k} = ${m} · 9.8 · ${e(h)} · ${k} ≈ ${e(round(A, 0))} J`] };
  }),
];

/** M of CnH2n+2, CnH2n, CnH2n−2 */
const HC = (c: number, h: number) => 12 * c + h;
const SUB = (x: number) => String(x).split('').map((c) => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('');
const CHEMISTRY: ProblemGen[] = [
  g('chem-neutrons', 'chemistry', 8, ['c8-atom', 'c11-atom-models'], ['Сколько нейтронов в ядре', 'Neutrons in a nucleus'], (r) => {
    const [ru, en, A, Z] = pick(r, [['натрия-23', 'sodium-23', 23, 11], ['железа-56', 'iron-56', 56, 26], ['хлора-37', 'chlorine-37', 37, 17], ['золота-197', 'gold-197', 197, 79], ['углерода-14', 'carbon-14', 14, 6]] as [string, string, number, number][]);
    return { q: [`Сколько нейтронов в ядре ${ru}? Порядковый номер ${Z}.`, `How many neutrons are in a ${en} nucleus? The atomic number is ${Z}.`], a: A - Z, w: [Z, A, A + Z], s: [`N = A − Z = ${A} − ${Z} = ${A - Z}`, `N = A − Z = ${A} − ${Z} = ${A - Z}`] };
  }),
  g('chem-shell', 'chemistry', 8, ['c8-electrons', 'c11-quantum-numbers'], ['Ёмкость электронного слоя', 'Capacity of a shell'], (r) => {
    const k = int(r, 2, 5);
    return { q: [`Сколько электронов самое большее помещается на ${k}-м энергетическом уровне?`, `What is the largest number of electrons in energy level ${k}?`], a: 2 * k * k, w: [k * k, 2 * k, 8 * k], s: [`N = 2n² = 2 · ${k}² = ${2 * k * k}`, `N = 2n² = 2 · ${k}² = ${2 * k * k}`] };
  }),
  g('chem-room-oxygen', 'chemistry', 8, ['c8-air'], ['Кислород в комнате', 'Oxygen in a room'], (r) => {
    const [a, b, h] = [pick(r, [3, 4, 5]), pick(r, [4, 5, 6]), pick(r, [2.5, 3])];
    const V = a * b * h;
    return { q: [`Комната ${a} × ${b} × ${n(h)} м. Сколько в ней кубометров кислорода? Его в воздухе 21 % по объёму.`, `A room is ${a} × ${b} × ${e(h)} m. How many cubic metres of oxygen does it hold? Air is 21 % oxygen by volume.`], a: V * 0.21, u: ['м³', 'm³'], w: [V, V * 0.78, V / 21], d: 1, s: [`V = ${n(V)} м³; 0,21 · ${n(V)} ≈ ${n(round(V * 0.21, 1))} м³`, `V = ${e(V)} m³; 0.21 · ${e(V)} ≈ ${e(round(V * 0.21, 1))} m³`] };
  }),
  g('chem-vant-hoff', 'chemistry', 9, ['c9-rate'], ['Правило Вант-Гоффа', 'Van ’t Hoff’s rule'], (r) => {
    const G0 = pick(r, [2, 3]);
    const k = pick(r, [2, 3, 4]);
    const T = pick(r, [10, 20, 30]);
    return { q: [`Температурный коэффициент реакции ${G0}. Во сколько раз она ускорится при нагреве с ${T} до ${T + 10 * k} °C?`, `A reaction’s temperature coefficient is ${G0}. How many times faster is it when heated from ${T} to ${T + 10 * k} °C?`], a: G0 ** k, w: [G0 * k, G0 * k * 10, G0 ** (k + 1)], s: [`${G0}^(${10 * k}/10) = ${G0 ** k}`, `${G0}^(${10 * k}/10) = ${G0 ** k}`] };
  }),
  g('chem-equilibrium', 'chemistry', 11, ['c11-equilibrium', 'c9-equilibrium'], ['Константа равновесия', 'The equilibrium constant'], (r) => {
    const a = pick(r, [0.1, 0.2, 0.5]);
    const b = pick(r, [0.2, 0.4, 0.5]);
    const c = pick(r, [0.4, 0.6, 1]);
    const K = (c * c) / (a * b);
    return { q: [`H₂ + I₂ ⇌ 2HI. В равновесии [H₂] = ${n(a)}, [I₂] = ${n(b)}, [HI] = ${n(c)} моль/л. Чему равна константа K?`, `H₂ + I₂ ⇌ 2HI. At equilibrium [H₂] = ${e(a)}, [I₂] = ${e(b)}, [HI] = ${e(c)} mol/L. What is K?`], a: K, w: [c / (a * b), (2 * c) / (a * b), 1 / K], d: 2, s: [`K = [HI]² / ([H₂] · [I₂]) = ${n(c)}² / (${n(a)} · ${n(b)}) ≈ ${n(round(K))}`, `K = [HI]² / ([H₂] · [I₂]) = ${e(c)}² / (${e(a)} · ${e(b)}) ≈ ${e(round(K))}`] };
  }),
  g('chem-iron-ore', 'chemistry', 9, ['c9-metallurgy', 'c9-iron'], ['Железо из руды', 'Iron from ore'], (r) => {
    const m = pick(r, [1, 2, 5, 10]);
    const w = pick(r, [60, 70, 80, 90]);
    const Fe = (m * 1000 * w * 112) / 100 / 160;
    return { q: [`В ${m} т руды ${w} % Fe₂O₃. Сколько килограммов железа можно получить? M(Fe₂O₃) = 160, M(Fe) = 56 г/моль.`, `${m} t of ore is ${w} % Fe₂O₃. How many kilograms of iron can it give? M(Fe₂O₃) = 160, M(Fe) = 56 g/mol.`], a: Fe, u: KG, w: [Fe / 2, (m * 1000 * 112) / 160, m * 10 * w], d: 0, s: [`Fe₂O₃: ${n(m * 10 * w)} кг, доля железа 112/160 = 0,7: ${n(Fe)} кг`, `Fe₂O₃: ${e(m * 10 * w)} kg, the share of iron 112/160 = 0.7: ${e(Fe)} kg`] };
  }),
  g('chem-electrolysis', 'chemistry', 11, ['c11-electrolysis'], ['Сколько меди осядет', 'Copper laid down by a current'], (r) => {
    const I = pick(r, [1, 2, 5, 10]);
    const h = pick(r, [1, 2, 3]);
    const m = (64 * I * h * 3600) / (2 * 96500);
    return { q: [`Через раствор CuSO₄ ${h} ч идёт ток ${I} А. Сколько меди осядет на катоде? M = 64 г/моль, F = 96 500 Кл/моль.`, `A ${I} A current flows for ${h} h through CuSO₄ solution. How much copper is deposited? M = 64 g/mol, F = 96,500 C/mol.`], a: m, u: G, w: [m * 2, m / 60, m / 2], s: [`m = M·I·t / (2F) = 64 · ${I} · ${h * 3600} / 193 000 ≈ ${n(round(m))} г`, `m = M·I·t / (2F) = 64 · ${I} · ${h * 3600} / 193,000 ≈ ${e(round(m))} g`] };
  }),
  g('org-alkane-mass', 'chemistry', 10, ['c10-alkanes', 'c10-butlerov', 'c9-hydrocarbons'], ['Молярная масса алкана', 'Molar mass of an alkane'], (r) => {
    const c = int(r, 3, 10);
    const h = 2 * c + 2;
    return { q: [`В молекуле алкана атомов углерода: ${c}. Какова его молярная масса?`, `An alkane molecule has carbon atoms: ${c}. What is its molar mass?`], a: HC(c, h), u: GMOL, w: [HC(c, 2 * c), HC(c, 2 * c - 2), 12 * c], s: [`CₙH₂ₙ₊₂ = C${SUB(c)}H${SUB(h)}: 12 · ${c} + ${h} = ${HC(c, h)} г/моль`, `CₙH₂ₙ₊₂ = C${SUB(c)}H${SUB(h)}: 12 · ${c} + ${h} = ${HC(c, h)} g/mol`] };
  }),
  g('org-burning', 'chemistry', 10, ['c10-alkanes', 'c10-oil-gas'], ['Кислород для горения', 'Oxygen for burning'], (r) => {
    const [ru, en, c] = pick(r, [['метана CH₄', 'methane CH₄', 1], ['пропана C₃H₈', 'propane C₃H₈', 3], ['пентана C₅H₁₂ (газ)', 'pentane C₅H₁₂ (gas)', 5]] as [string, string, number][]);
    const V = pick(r, [2, 5, 10, 20]);
    const k = (3 * c + 1) / 2;
    return { q: [`Сколько литров кислорода нужно, чтобы полностью сжечь ${V} л ${ru}? Объёмы при одинаковых условиях.`, `How many litres of oxygen burn ${V} L of ${en} completely? Volumes are under the same conditions.`], a: V * k, u: L, w: [V, V * c, (V * k) / 0.21], d: 1, s: [`Объёмов O₂ на один объём газа: ${k}. ${V} · ${k} = ${V * k} л`, `One volume of gas takes ${k} volumes of O₂: ${V} · ${k} = ${V * k} L`] };
  }),
  g('org-bromine', 'chemistry', 10, ['c10-alkenes', 'c10-alkynes', 'c10-dienes'], ['Обесцвечивание бромной воды', 'Decolourising bromine water'], (r) => {
    const [ru, en, k] = pick(r, [['этилена C₂H₄', 'ethylene C₂H₄', 1], ['ацетилена C₂H₂', 'acetylene C₂H₂', 2], ['бутадиена C₄H₆', 'butadiene C₄H₆', 2]] as [string, string, number][]);
    const nu = pick(r, [0.1, 0.2, 0.5]);
    const m = nu * k * 160;
    return { q: [`Сколько граммов брома присоединит ${n(nu)} моль ${ru} полностью? M(Br₂) = 160 г/моль.`, `How many grams of bromine does ${e(nu)} mol of ${en} add completely? M(Br₂) = 160 g/mol.`], a: m, u: G, w: [nu * (3 - k) * 160, m / 4, nu * 80 * 3], s: [`Молекул Br₂ на одну молекулу: ${k}. ${n(nu)} · ${k} · 160 = ${n(m)} г`, `Br₂ molecules per molecule: ${k}. ${e(nu)} · ${k} · 160 = ${e(m)} g`] };
  }),
  g('org-nitration', 'chemistry', 10, ['c10-arenes'], ['Нитробензол с учётом выхода', 'Nitrobenzene with yield'], (r) => {
    const k = pick(r, [1, 2, 5]);
    const y = pick(r, [70, 80, 90]);
    return { q: [`Из ${78 * k} г бензола получили нитробензол с выходом ${y} %. Какова его масса? M(C₆H₆) = 78, M(C₆H₅NO₂) = 123 г/моль.`, `${78 * k} g of benzene gave nitrobenzene with a ${y} % yield. What is its mass? M(C₆H₆) = 78, M(C₆H₅NO₂) = 123 g/mol.`], a: 1.23 * k * y, u: G, w: [123 * k, 0.78 * k * y, (12300 * k) / y], d: 1, s: [`ν = ${k} моль, теоретически ${123 * k} г, на деле ${123 * k} · 0,${y / 10} = ${n(1.23 * k * y)} г`, `ν = ${k} mol, in theory ${123 * k} g, in fact ${123 * k} · 0.${y / 10} = ${e(1.23 * k * y)} g`] };
  }),
  g('org-fermentation', 'chemistry', 10, ['c10-carbohydrates', 'c10-alcohols', 'c9-biomolecules'], ['Брожение глюкозы', 'Fermenting glucose'], (r) => {
    const m = pick(r, [90, 180, 360, 450]);
    const k = m / 180;
    return { q: [`C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂. Сколько литров CO₂ (н. у.) выделится из ${m} г глюкозы?`, `C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂. How many litres of CO₂ (at STP) come from ${m} g of glucose?`], a: 44.8 * k, u: L, w: [22.4 * k, 134.4 * k, 88 * k], d: 1, s: [`ν(глюкозы) = ${m} / 180 = ${n(k)} моль, CO₂ вдвое больше: ${n(2 * k)} · 22,4 = ${n(44.8 * k)} л`, `ν(glucose) = ${m} / 180 = ${e(k)} mol, twice as much CO₂: ${e(2 * k)} · 22.4 = ${e(44.8 * k)} L`] };
  }),
  g('org-silver-mirror', 'chemistry', 10, ['c10-aldehydes'], ['Серебряное зеркало', 'The silver mirror'], (r) => {
    const m = pick(r, [2.2, 4.4, 8.8, 11]);
    const Ag = (m / 44) * 216;
    return { q: [`Сколько серебра выделит ${n(m)} г ацетальдегида CH₃CHO? На 1 моль альдегида — 2 моль Ag. M = 44 и 108 г/моль.`, `How much silver does ${e(m)} g of acetaldehyde CH₃CHO give? 1 mol of aldehyde makes 2 mol of Ag. M = 44 and 108 g/mol.`], a: Ag, u: G, w: [Ag / 2, Ag * 2, (m / 108) * 44], d: 1, s: [`ν = ${n(m)} / 44 = ${n(m / 44)} моль, m(Ag) = 2 · ${n(m / 44)} · 108 = ${n(Ag)} г`, `ν = ${e(m)} / 44 = ${e(m / 44)} mol, m(Ag) = 2 · ${e(m / 44)} · 108 = ${e(Ag)} g`] };
  }),
  g('org-vinegar', 'chemistry', 10, ['c10-carboxylic', 'c9-alcohols-acids'], ['Уксус и сода', 'Vinegar and soda'], (r) => {
    const k = pick(r, [1, 2, 3, 5]);
    const m = (k * 0.1 * 60) / 0.06;
    return { q: [`Сколько граммов 6 %-го уксуса погасят ${n(8.4 * k)} г соды NaHCO₃? M(CH₃COOH) = 60, M(NaHCO₃) = 84 г/моль.`, `How many grams of 6 % vinegar react with ${e(8.4 * k)} g of baking soda NaHCO₃? M(CH₃COOH) = 60, M(NaHCO₃) = 84 g/mol.`], a: m, u: G, w: [6 * k, 8.4 * k, (8.4 * k) / 0.06], d: 1, s: [`ν = ${n(0.1 * k)} моль, кислоты ${n(6 * k)} г, раствора ${n(6 * k)} / 0,06 = ${n(m)} г`, `ν = ${e(0.1 * k)} mol, ${e(6 * k)} g of acid, solution ${e(6 * k)} / 0.06 = ${e(m)} g`] };
  }),
  g('org-peptide', 'chemistry', 10, ['c10-amino-acids', 'c10-proteins'], ['Масса пептида', 'Mass of a peptide'], (r) => {
    const k = int(r, 3, 8);
    const M = 75 * k - 18 * (k - 1);
    return { q: [`Пептид собран из остатков глицина (M = 75 г/моль), их ${k}. Какова его молярная масса?`, `A peptide is made of glycine units (M = 75 g/mol): ${k} of them. What is its molar mass?`], a: M, u: GMOL, w: [75 * k, 57 * k, 75 * k + 18 * (k - 1)], s: [`Связей ${k - 1}, на каждой теряется H₂O: 75 · ${k} − 18 · ${k - 1} = ${M} г/моль`, `There are ${k - 1} bonds and each loses H₂O: 75 · ${k} − 18 · ${k - 1} = ${M} g/mol`] };
  }),
  g('org-polymer', 'chemistry', 10, ['c10-polymer-basics', 'c10-plastics'], ['Степень полимеризации', 'Degree of polymerisation'], (r) => {
    const [ru, en, m] = pick(r, [['полиэтилена', 'polyethylene', 28], ['полипропилена', 'polypropylene', 42], ['полистирола', 'polystyrene', 104]] as [string, string, number][]);
    const k = pick(r, [500, 1000, 2000, 5000]);
    return { q: [`Молярная масса ${ru} ${m * k} г/моль, звена — ${m} г/моль. Какова степень полимеризации?`, `The molar mass of ${en} is ${m * k} g/mol and of its unit ${m} g/mol. What is the degree of polymerisation?`], a: k, w: [k * 2, k / 2, k * 10], s: [`n = ${m * k} / ${m} = ${k}`, `n = ${m * k} / ${m} = ${k}`] };
  }),
  g('org-ester', 'chemistry', 10, ['c10-esters-fats'], ['Сложный эфир', 'Making an ester'], (r) => {
    const k = pick(r, [0.5, 1, 2]);
    const y = pick(r, [60, 65, 80]);
    const m = (88 * k * y) / 100;
    return { q: [`Из ${n(60 * k)} г уксусной кислоты и избытка этанола получили этилацетат с выходом ${y} %. Какова его масса? M = 60 и 88 г/моль.`, `${e(60 * k)} g of acetic acid and excess ethanol gave ethyl acetate with a ${y} % yield. What is its mass? M = 60 and 88 g/mol.`], a: m, u: G, w: [88 * k, (60 * k * y) / 100, (106 * k * y) / 100], d: 1, s: [`ν = ${n(k)} моль, теоретически ${n(88 * k)} г, с выходом ${y} %: ${n(m)} г`, `ν = ${e(k)} mol, in theory ${e(88 * k)} g, at ${y} % yield: ${e(m)} g`] };
  }),
];

const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]];
const UNIVERSITY: ProblemGen[] = [
  g('uni-derivative', 'physics', 12, ['pu-calculus-kinematics'], ['Скорость через производную', 'Velocity by differentiation'], (r) => {
    const [a, b, tt] = [int(r, 1, 4), int(r, 2, 6), int(r, 2, 4)];
    const v = 3 * a * tt * tt + b;
    return { q: [`x(t) = ${a}t³ + ${b}t (м). Какова скорость при t = ${tt} с?`, `x(t) = ${a}t³ + ${b}t (m). What is the velocity at t = ${tt} s?`], a: v, u: ['м/с', 'm/s'], w: [a * tt ** 3 + b * tt, 6 * a * tt, (a * tt ** 3 + b * tt) / tt], s: [`v = x′ = ${3 * a}t² + ${b} = ${3 * a} · ${tt * tt} + ${b} = ${v} м/с`, `v = x′ = ${3 * a}t² + ${b} = ${3 * a} · ${tt * tt} + ${b} = ${v} m/s`] };
  }),
  g('uni-oscillator', 'physics', 12, ['pu-oscillator'], ['Собственная частота', 'Natural frequency'], (r) => {
    const w = pick(r, [2, 4, 5, 10]);
    const m = pick(r, [0.5, 2, 3]);
    return { q: [`Груз ${n(m)} кг на пружине жёсткостью ${n(m * w * w)} Н/м. На какой частоте ω наступит резонанс при слабом затухании?`, `A ${e(m)} kg mass hangs on a ${e(m * w * w)} N/m spring. At what ω does resonance come if damping is weak?`], a: w, u: ['рад/с', 'rad/s'], w: [w * w, w / (2 * Math.PI), m * w], s: [`ω₀ = √(k / m) = √(${n(m * w * w)} / ${n(m)}) = ${w} рад/с`, `ω₀ = √(k / m) = √(${e(m * w * w)} / ${e(m)}) = ${w} rad/s`] };
  }),
  g('uni-relativity', 'physics', 12, ['pu-relativity', 'p11-postulates'], ['Замедление времени', 'Time dilation'], (r) => {
    const [b, gm] = pick(r, [[0.6, 1.25], [0.8, 5 / 3], [0.96, 25 / 7]]);
    const tt = pick(r, [3, 6, 9, 12]);
    return { q: [`Корабль летит со скоростью ${n(b)}c. На нём прошло ${tt} лет. Сколько прошло на Земле?`, `A ship flies at ${e(b)}c. ${tt} years pass on board. How many pass on Earth?`], a: tt * gm, u: YEARS, w: [tt / gm, tt * (1 + b), tt * gm * gm], d: 1, s: [`γ = 1 / √(1 − ${n(b)}²) ≈ ${n(round(gm))}; t = ${tt} · γ ≈ ${n(round(tt * gm, 1))} лет`, `γ = 1 / √(1 − ${e(b)}²) ≈ ${e(round(gm))}; t = ${tt} · γ ≈ ${e(round(tt * gm, 1))} years`] };
  }),
  g('uni-gauss', 'physics', 12, ['pu-gauss'], ['Поле заряженной нити', 'Field of a charged wire'], (r) => {
    const lam = pick(r, [1, 2, 5]);
    const d = pick(r, [0.1, 0.2, 0.3, 0.5]);
    const E = (18 * lam) / d;
    return { q: [`Нить заряжена с плотностью ${lam} мкКл/м. Каково поле на расстоянии ${n(d)} м? E = 2kλ/r, k = 9·10⁹.`, `A wire carries ${lam} µC/m. What is the field ${e(d)} m away? E = 2kλ/r, k = 9·10⁹.`], a: E, u: ['кВ/м', 'kV/m'], w: [E / 2, E / d, E * d], d: 1, s: [`E = 2 · 9·10⁹ · ${lam}·10⁻⁶ / ${n(d)} = ${n(E)} кВ/м`, `E = 2 · 9·10⁹ · ${lam}·10⁻⁶ / ${e(d)} = ${e(E)} kV/m`] };
  }),
  g('uni-wave', 'physics', 12, ['pu-maxwell'], ['Поля в электромагнитной волне', 'Fields in an EM wave'], (r) => {
    const E = pick(r, [30, 60, 150, 300, 600]);
    return { q: [`Амплитуда электрического поля волны ${E} В/м. Какова амплитуда магнитного? E = cB.`, `The electric field amplitude of a wave is ${E} V/m. What is the magnetic one? E = cB.`], a: E / 300, u: ['мкТл', 'µT'], w: [E / 30, E * 3, 300 / E], d: 3, s: [`B = E / c = ${E} / (3·10⁸) = ${n(E / 300)} мкТл`, `B = E / c = ${E} / (3·10⁸) = ${e(E / 300)} µT`] };
  }),
  g('uni-box', 'physics', 12, ['pu-schrodinger'], ['Уровни в потенциальной яме', 'Levels in a potential well'], (r) => {
    const E1 = pick(r, [0.4, 0.5, 1.2, 2]);
    const k = int(r, 2, 4);
    return { q: [`Энергия основного состояния в бесконечной яме ${n(E1)} эВ. Какой фотон нужен для перехода с 1-го на уровень ${k}?`, `The ground state of an infinite well is ${e(E1)} eV. What photon takes it from level 1 to level ${k}?`], a: E1 * (k * k - 1), u: EV, w: [E1 * k * k, E1 * (k - 1), E1 * k], s: [`Eₙ = n²E₁: ΔE = (${k * k} − 1) · ${n(E1)} = ${n(E1 * (k * k - 1))} эВ`, `Eₙ = n²E₁: ΔE = (${k * k} − 1) · ${e(E1)} = ${e(E1 * (k * k - 1))} eV`] };
  }),
  g('uni-entropy', 'physics', 12, ['pu-entropy', 'p10-second-law'], ['Энтропия при передаче тепла', 'Entropy of heat flow'], (r) => {
    const Q = pick(r, [600, 1200, 2400]);
    const [h, c] = pick(r, [[400, 300], [600, 300], [500, 250]]);
    const S = Q / c - Q / h;
    return { q: [`${Q} Дж тепла перешло от тела при ${h} К к телу при ${c} К. На сколько выросла общая энтропия?`, `${Q} J of heat flowed from a body at ${h} K to one at ${c} K. By how much did total entropy grow?`], a: S, u: ['Дж/К', 'J/K'], w: [Q / c, Q / h, Q / (h - c)], s: [`ΔS = ${Q}/${c} − ${Q}/${h} = ${n(S)} Дж/К > 0: процесс необратим`, `ΔS = ${Q}/${c} − ${Q}/${h} = ${e(S)} J/K > 0: the process is irreversible`] };
  }),
  g('uni-sigma-bonds', 'chemistry', 12, ['cu-hybrid', 'c10-carbon-hybrid'], ['Сколько σ-связей', 'Counting σ bonds'], (r) => {
    const c = int(r, 2, 6);
    return { q: [`Сколько σ-связей в молекуле алкана C${SUB(c)}H${SUB(2 * c + 2)}?`, `How many σ bonds are in the alkane C${SUB(c)}H${SUB(2 * c + 2)}?`], a: 3 * c + 1, w: [2 * c + 2, 4 * c, 3 * c - 1], s: [`C–H: ${2 * c + 2}, C–C: ${c - 1}, всего ${3 * c + 1}`, `C–H: ${2 * c + 2}, C–C: ${c - 1}, ${3 * c + 1} in all`] };
  }),
  g('uni-gibbs', 'chemistry', 12, ['cu-gibbs'], ['Когда реакция пойдёт сама', 'When a reaction goes by itself'], (r) => {
    const H = pick(r, [60, 90, 120, 178]);
    const S = pick(r, [100, 150, 160, 200]);
    return { q: [`ΔH = ${H} кДж/моль, ΔS = ${S} Дж/(моль·К). Выше какой температуры реакция самопроизвольна?`, `ΔH = ${H} kJ/mol, ΔS = ${S} J/(mol·K). Above what temperature is the reaction spontaneous?`], a: (H * 1000) / S, u: ['К', 'K'], w: [(H * 1000) / S - 273, H * S * 0.1, (S * 1000) / H], d: 0, s: [`ΔG = ΔH − TΔS < 0 при T > ${H * 1000} / ${S} ≈ ${n(round((H * 1000) / S, 0))} К`, `ΔG = ΔH − TΔS < 0 when T > ${H * 1000} / ${S} ≈ ${e(round((H * 1000) / S, 0))} K`] };
  }),
  g('uni-half-life', 'chemistry', 12, ['cu-kinetics'], ['Реакция первого порядка', 'A first-order reaction'], (r) => {
    const k = pick(r, [0.01, 0.02, 0.05, 0.1]);
    const T = 0.693 / k;
    return { q: [`Константа скорости реакции первого порядка ${n(k)} мин⁻¹. Каков период полупревращения?`, `A first-order rate constant is ${e(k)} min⁻¹. What is the half-life?`], a: T, u: MIN, w: [1 / k, 0.693 * k * 100, 0.5 / k], d: 1, s: [`t½ = ln 2 / k = 0,693 / ${n(k)} ≈ ${n(round(T, 1))} мин`, `t½ = ln 2 / k = 0.693 / ${e(k)} ≈ ${e(round(T, 1))} min`] };
  }),
  g('uni-nernst', 'chemistry', 12, ['cu-nernst'], ['Потенциал в разбавленном растворе', 'Potential in a dilute solution'], (r) => {
    const [ru, en, E0, z] = pick(r, [['медного', 'copper', 0.34, 2], ['серебряного', 'silver', 0.8, 1], ['цинкового', 'zinc', -0.76, 2]] as [string, string, number, number][]);
    const p = pick(r, [1, 2, 3]);
    const E = E0 - (0.059 / z) * p;
    return { q: [`E° ${ru} электрода ${n(E0)} В. Каков потенциал при концентрации ионов 10^(−${p}) моль/л (25 °C)?`, `E° of a ${en} electrode is ${e(E0)} V. What is the potential at an ion concentration of 10^(−${p}) mol/L (25 °C)?`], a: E, u: ['В', 'V'], w: [E0 + (0.059 / z) * p, E0, E0 - 0.59 * p], d: 3, s: [`E = E° + (0,059/${z}) · lg c = ${n(E0)} − ${n((0.059 / z) * p)} ≈ ${n(round(E, 3))} В`, `E = E° + (0.059/${z}) · lg c = ${e(E0)} − ${e((0.059 / z) * p)} ≈ ${e(round(E, 3))} V`] };
  }),
  g('uni-gene-length', 'biology', 12, ['bu-dogma'], ['Длина кодирующего участка', 'Length of a coding region'], (r) => {
    const k = pick(r, [99, 149, 199, 299]);
    return { q: [`Белок состоит из ${k} аминокислот. Сколько нуклеотидов в кодирующей части мРНК вместе со стоп-кодоном?`, `A protein has ${k} amino acids. How many nucleotides are in the coding part of its mRNA, stop codon included?`], a: 3 * (k + 1), w: [3 * k, k + 1, 6 * (k + 1)], s: [`3 · (${k} + 1) = ${3 * (k + 1)}`, `3 · (${k} + 1) = ${3 * (k + 1)}`] };
  }),
  g('uni-michaelis', 'biology', 12, ['bu-enzymes', 'b10-enzymes'], ['Скорость фермента', 'An enzyme’s rate'], (r) => {
    const V = pick(r, [60, 100, 120, 200]);
    const K = pick(r, [1, 2, 5]);
    const k = pick(r, [1, 3, 4, 9]);
    const v = (V * k) / (k + 1);
    return { q: [`Vmax = ${V} мкмоль/мин, Km = ${K} мМ. Какова скорость при [S] = ${K * k} мМ?`, `Vmax = ${V} µmol/min, Km = ${K} mM. What is the rate at [S] = ${K * k} mM?`], a: v, u: ['мкмоль/мин', 'µmol/min'], w: [V, V / (k + 1), V * k], d: 1, s: [`v = Vmax·[S] / (Km + [S]) = ${V} · ${K * k} / ${K + K * k} = ${n(v)}`, `v = Vmax·[S] / (Km + [S]) = ${V} · ${K * k} / ${K + K * k} = ${e(v)}`] };
  }),
  g('uni-membrane', 'biology', 12, ['bu-membrane'], ['Равновесный потенциал иона', 'An ion’s equilibrium potential'], (r) => {
    const [ru, en, o, i] = pick(r, [['K⁺', 'K⁺', 5, 140], ['K⁺', 'K⁺', 4, 150], ['Na⁺', 'Na⁺', 145, 12], ['Na⁺', 'Na⁺', 140, 14]] as [string, string, number, number][]);
    const E = 61.5 * Math.log10(o / i);
    return { q: [`Концентрация ${ru} снаружи ${o} мМ, внутри ${i} мМ. Каков равновесный потенциал при 37 °C? E = 61,5 · lg(снаружи/внутри).`, `${en} is ${o} mM outside and ${i} mM inside. What is the equilibrium potential at 37 °C? E = 61.5 · lg(out/in).`], a: E, u: MV, w: [-E, E / 2, 61.5 * (o / i)], d: 0, s: [`E = 61,5 · lg(${o}/${i}) ≈ ${n(round(E, 0))} мВ`, `E = 61.5 · lg(${o}/${i}) ≈ ${e(round(E, 0))} mV`] };
  }),
  g('uni-carriers', 'biology', 12, ['bu-hardy'], ['Сколько носителей гена', 'How many carriers'], (r) => {
    const k = pick(r, [10, 20, 50, 100]);
    const q = 1 / k;
    const c = 2 * q * (1 - q) * 100;
    return { q: [`Рецессивная болезнь встречается у 1 из ${k * k} человек. Какой процент людей — носители?`, `A recessive disease affects 1 in ${k * k} people. What percentage are carriers?`], a: c, u: PCT, w: [q * 100, c / 2, q * q * 100], s: [`q = 1/${k} = ${n(q)}, p = ${n(1 - q)}, 2pq = ${n(c)} %`, `q = 1/${k} = ${e(q)}, p = ${e(1 - q)}, 2pq = ${e(c)} %`] };
  }),
  g('uni-lotka', 'biology', 12, ['bu-lotka'], ['Равновесие хищника и жертвы', 'Predator and prey in balance'], (r) => {
    const al = pick(r, [0.4, 0.5, 0.6, 0.8]);
    const be = pick(r, [0.01, 0.02, 0.05]);
    return { q: [`x′ = ${n(al)}x − ${n(be)}xy. При каком числе хищников y число жертв не меняется?`, `x′ = ${e(al)}x − ${e(be)}xy. For what number of predators y do the prey stay constant?`], a: al / be, w: [be / al, al * be * 1000, (2 * al) / be], s: [`x′ = 0 при y = α / β = ${n(al)} / ${n(be)} = ${n(al / be)}`, `x′ = 0 at y = α / β = ${e(al)} / ${e(be)} = ${e(al / be)}`] };
  }),
  g('uni-calvin', 'biology', 12, ['bu-photosynthesis-biochem'], ['Цена глюкозы', 'What glucose costs'], (r) => {
    const k = int(r, 2, 10);
    return { q: [`Сколько молекул АТФ потратит цикл Кальвина на молекулы глюкозы, если их ${k}? На каждую CO₂ идёт 3 АТФ.`, `How many ATP does the Calvin cycle spend on glucose molecules if there are ${k}? Each CO₂ costs 3 ATP.`], a: 18 * k, w: [3 * k, 12 * k, 6 * k], s: [`В глюкозе 6 атомов углерода: 6 · 3 = 18 АТФ, · ${k} = ${18 * k}`, `Glucose has 6 carbons: 6 · 3 = 18 ATP, · ${k} = ${18 * k}`] };
  }),
  g('uni-limit', 'mathematics', 12, ['mu-limits'], ['Раскрыть неопределённость', 'Resolve 0/0'], (r) => {
    const a = int(r, 2, 9);
    return { q: [`Чему равен предел (x² − ${a * a}) / (x − ${a}) при x → ${a}?`, `What is the limit of (x² − ${a * a}) / (x − ${a}) as x → ${a}?`], a: 2 * a, w: [0, a, a * a], s: [`(x − ${a})(x + ${a}) / (x − ${a}) = x + ${a} → ${2 * a}`, `(x − ${a})(x + ${a}) / (x − ${a}) = x + ${a} → ${2 * a}`] };
  }),
  g('uni-taylor', 'mathematics', 12, ['mu-taylor'], ['Экспонента рядом Тейлора', 'The exponential by Taylor'], (r) => {
    const x = pick(r, [0.1, 0.2, 0.3, 0.4]);
    const v = 1 + x + (x * x) / 2;
    return { q: [`Оцени e^${n(x)} первыми тремя членами ряда Тейлора.`, `Estimate e^${e(x)} with the first three terms of the Taylor series.`], a: v, w: [1 + x, 1 + x + x * x, x + (x * x) / 2], d: 3, s: [`1 + x + x²/2 = 1 + ${n(x)} + ${n((x * x) / 2)} = ${n(v)}`, `1 + x + x²/2 = 1 + ${e(x)} + ${e((x * x) / 2)} = ${e(v)}`] };
  }),
  g('uni-integral', 'mathematics', 12, ['mu-integrals'], ['Объём тела вращения', 'Volume of revolution'], (r) => {
    const a = pick(r, [2, 3, 4]);
    const k = pick(r, [1, 2, 3]);
    const c = (k * k * a ** 3) / 3;
    return { q: [`Прямая y = ${k === 1 ? '' : k}x на отрезке от 0 до ${a} вращается вокруг оси x. Каков объём тела? π ≈ 3,14.`, `The line y = ${k === 1 ? '' : k}x from 0 to ${a} turns about the x axis. What is the volume? π ≈ 3.14.`], a: 3.14 * c, w: [3.14 * k * k * a ** 3, c, (3.14 * k * a * a) / 2], d: 1, s: [`V = π∫y²dx = π · ${k * k} · ${a}³ / 3 ≈ ${n(round(3.14 * c, 1))}: это конус`, `V = π∫y²dx = π · ${k * k} · ${a}³ / 3 ≈ ${e(round(3.14 * c, 1))}: it is a cone`] };
  }),
  g('uni-cooling', 'mathematics', 12, ['mu-ode'], ['Закон остывания', 'Newton’s cooling'], (r) => {
    const T0 = pick(r, [84, 92, 100]);
    const h = pick(r, [5, 10, 15]);
    const k = pick(r, [2, 3]);
    const T = 20 + (T0 - 20) / 2 ** k;
    return { q: [`Чай ${T0} °C стоит в комнате 20 °C. Разность температур уменьшается вдвое каждые ${h} мин. Какой он будет через ${h * k} мин?`, `Tea at ${T0} °C stands in a 20 °C room. The temperature difference halves every ${h} min. How hot is it after ${h * k} min?`], a: T, u: ['°C', '°C'], w: [T0 / 2 ** k, (T0 - 20) / 2 ** k, T0 - (T0 - 20) / 2 ** k], d: 1, s: [`T = 20 + ${T0 - 20} / 2^${k} = ${n(T)} °C`, `T = 20 + ${T0 - 20} / 2^${k} = ${e(T)} °C`] };
  }),
  g('uni-det', 'mathematics', 12, ['mu-matrices'], ['Определитель 2 × 2', 'A 2 × 2 determinant'], (r) => {
    const [a, b, c, d] = [int(r, 2, 7), int(r, 1, 5), int(r, 1, 5), int(r, 2, 7)];
    return { q: [`Найди определитель матрицы со строками (${a}; ${b}) и (${c}; ${d}).`, `Find the determinant of the matrix with rows (${a}; ${b}) and (${c}; ${d}).`], a: a * d - b * c, w: [a * d + b * c, a * b - c * d, a * c - b * d], s: [`ad − bc = ${a} · ${d} − ${b} · ${c} = ${n(a * d - b * c)}`, `ad − bc = ${a} · ${d} − ${b} · ${c} = ${e(a * d - b * c)}`] };
  }),
  g('uni-eigen', 'mathematics', 12, ['mu-eigen'], ['Наибольшее собственное значение', 'The largest eigenvalue'], (r) => {
    const a = int(r, 2, 8);
    const b = int(r, 1, 5);
    return { q: [`Каково наибольшее собственное значение матрицы со строками (${a}; ${b}) и (${b}; ${a})?`, `What is the largest eigenvalue of the matrix with rows (${a}; ${b}) and (${b}; ${a})?`], a: a + b, w: [a - b, 2 * a, a * a - b * b], s: [`(${a} − λ)² = ${b * b} → λ = ${a} ± ${b}, наибольшее ${a + b}`, `(${a} − λ)² = ${b * b} → λ = ${a} ± ${b}, the largest is ${a + b}`] };
  }),
  g('uni-complex', 'mathematics', 12, ['mu-complex'], ['Модуль произведения', 'Modulus of a product'], (r) => {
    const [a, b, c] = pick(r, TRIPLES);
    const k = pick(r, [2, 3, 4]);
    return { q: [`z = ${a} + ${b}i. Чему равен модуль числа ${k}i · z?`, `z = ${a} + ${b}i. What is the modulus of ${k}i · z?`], a: k * c, w: [c, k * (a + b), c + k], s: [`|z| = √(${a}² + ${b}²) = ${c}; модули умножаются: ${k} · ${c} = ${k * c}`, `|z| = √(${a}² + ${b}²) = ${c}; moduli multiply: ${k} · ${c} = ${k * c}`] };
  }),
  g('uni-sigma', 'mathematics', 12, ['mu-probability'], ['Погрешность среднего', 'Error of the mean'], (r) => {
    const s = pick(r, [2, 5, 10, 12]);
    const k = pick(r, [4, 5, 10, 20]);
    return { q: [`Стандартное отклонение измерения σ = ${s}. Каково стандартное отклонение среднего по ${k * k} измерениям?`, `One measurement has σ = ${s}. What is the standard deviation of the mean of ${k * k} measurements?`], a: s / k, w: [s / (k * k), s, s * k], d: 3, s: [`σ/√n = ${s} / √${k * k} = ${n(s / k)}`, `σ/√n = ${s} / √${k * k} = ${e(s / k)}`] };
  }),
  g('uni-mass-luminosity', 'astronomy', 12, ['au-stellar-structure'], ['Масса и светимость', 'Mass and luminosity'], (r) => {
    const k = pick(r, [2, 3, 4]);
    return { q: [`Для звёзд главной последовательности L ~ M³·⁵. Во сколько раз ярче Солнца звезда массой ${k * k} Солнц?`, `On the main sequence L ~ M³·⁵. How many times brighter than the Sun is a star of ${k * k} solar masses?`], a: k ** 7, w: [k * k, (k * k) ** 3, (k * k) ** 4], s: [`${k * k}³·⁵ = ${k}⁷ = ${k ** 7}`, `${k * k}³·⁵ = ${k}⁷ = ${k ** 7}`] };
  }),
  g('uni-schwarzschild', 'astronomy', 12, ['au-black-holes'], ['Радиус чёрной дыры', 'Radius of a black hole'], (r) => {
    const M = pick(r, [5, 10, 20, 36, 65]);
    return { q: [`Радиус Шварцшильда Солнца 2,95 км. Каков он у чёрной дыры массой ${M} Солнц?`, `The Sun’s Schwarzschild radius is 2.95 km. What is it for a black hole of ${M} solar masses?`], a: 2.95 * M, u: ['км', 'km'], w: [2.95 * Math.sqrt(M), 2.95 * M * M, (2.95 * M) / 2], d: 1, s: [`r = 2GM/c² растёт прямо пропорционально массе: 2,95 · ${M} = ${n(2.95 * M)} км`, `r = 2GM/c² grows in proportion to mass: 2.95 · ${M} = ${e(2.95 * M)} km`] };
  }),
  g('uni-redshift', 'astronomy', 12, ['au-cosmology'], ['Красное смещение', 'Redshift'], (r) => {
    const z = pick(r, [0.5, 1, 2, 3, 5]);
    const l = pick(r, [122, 486, 656]);
    return { q: [`Линия водорода ${l} нм пришла от галактики с z = ${n(z)}. На какой длине волны её увидит телескоп?`, `A hydrogen line of ${l} nm comes from a galaxy at z = ${e(z)}. At what wavelength does a telescope see it?`], a: l * (1 + z), u: ['нм', 'nm'], w: [l * z, l / (1 + z), l + z], d: 0, s: [`λ = λ₀(1 + z) = ${l} · ${n(1 + z)} = ${n(l * (1 + z))} нм`, `λ = λ₀(1 + z) = ${l} · ${e(1 + z)} = ${e(l * (1 + z))} nm`] };
  }),
];

export const MORE_PROBLEMS: ProblemGen[] = [...ASTRONOMY, ...PHYSICS, ...BIOLOGY, ...CHEMISTRY, ...UNIVERSITY];
