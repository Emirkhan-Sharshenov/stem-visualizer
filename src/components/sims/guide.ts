import { wavelengthAt } from './engines/electro';
import { T2, tx } from './kit';

/* What to look for in every process simulation: a hint worth noticing, extra readings the engine itself does not
   give, and goals the learner reaches with the sliders. Keyed `<sim>:<mode>`. */

type P = Record<string, number>;

export interface Goal {
  id: string;
  text: T2;
  /** a nudge while the goal is open, the explanation once it is reached */
  hint: T2;
  /** `m(i)` is the number in the engine's own i-th reading */
  check: (p: P, m: (i: number) => number) => boolean;
}
export interface GuideEntry {
  tip: T2;
  metrics?: (p: P, t: number) => { label: T2; value: string; tone?: 'good' | 'bad' }[];
  goals?: Goal[];
}

const g = (id: string, ru: string, en: string, hRu: string, hEn: string, check: Goal['check']): Goal => ({ id, text: tx(ru, en), hint: tx(hRu, hEn), check });
const near = (a: number, b: number, d = 1e-6) => Math.abs(a - b) <= d;
const deg = (x: number) => (x * 180) / Math.PI;
const fix = (x: number, d = 1) => x.toFixed(d);

/** shadow size over object size for the scene's geometry (lamp to screen 700, travel of the object 640) */
const spread = (p: P) => 700 / (640 * p.d);
const waveLen = (p: P) => wavelengthAt(p.pos);
const neutrons = (p: P) => 3 * (1 - p.mod) * 0.9 + 0.1;
const lcT = (p: P) => 4 * Math.sqrt(p.L * p.C);
const starLife = (p: P) => 10 * p.mass ** -2.5;

export const GUIDE: Record<string, GuideEntry> = {
  /* ---------- heat and mechanics ---------- */
  'heat_transfer:conduction': {
    tip: tx('Поставь теплопроводность 0.3, потом 2 и сравни, когда упадёт последний гвоздик. Воск плавится по очереди, потому что тепло идёт вдоль стержня постепенно.', 'Try conductivity 0.3, then 2, and compare when the last pin drops. The wax melts pin by pin because heat travels along the rod gradually.'),
    goals: [
      g('best', 'Возьми материал, который проводит тепло лучше всех', 'Pick the material that conducts heat best', 'Чем больше теплопроводность, тем раньше падают гвоздики. Поэтому дно кастрюли делают из металла.', 'The higher the conductivity, the sooner the pins drop. That is why pan bases are made of metal.', (p) => p.k >= 1.9),
      g('worst', 'Сделай ручку, которая почти не нагреется', 'Make a handle that hardly warms up', 'Плохой проводник держит тепло у пламени: так работают деревянные и пластиковые ручки.', 'A poor conductor keeps the heat near the flame: that is how wooden and plastic handles work.', (p) => p.k <= 0.4),
    ],
  },
  'heat_transfer:convection': {
    tip: tx('Тёплые частицы оранжевые, холодные синие. Проследи за одной: она поднимается над горелкой, остывает и опускается у стенки.', 'Warm particles are orange, cold ones blue. Follow one: it rises above the burner, cools and sinks by the wall.'),
    goals: [
      g('strong', 'Разгони круговорот воды до предела', 'Drive the circulation as hard as you can', 'Сильнее нагрев — больше разница плотностей, быстрее поток.', 'More heating means a bigger density difference and a faster flow.', (p) => p.power >= 1.5),
      g('slow', 'Сделай конвекцию еле заметной', 'Make the convection barely visible', 'Без нагрева снизу вода перемешивалась бы очень медленно.', 'Without heating from below the water would mix very slowly.', (p) => p.power <= 0.5),
    ],
  },
  'heat_transfer:radiation': {
    tip: tx('Источник один, расстояние одинаковое, а тёмный сосуд нагревается сильнее: он поглощает излучение, блестящий его отражает.', 'Same source, same distance, yet the dark can gets hotter: it absorbs radiation while the shiny one reflects it.'),
    goals: [g('max', 'Увеличь разницу температур двух сосудов', 'Widen the temperature gap between the cans', 'Чем мощнее источник, тем заметнее роль цвета. Поэтому летом ходят в светлом.', 'The stronger the source, the more colour matters. That is why people wear light clothes in summer.', (p) => p.sun >= 1.5)],
  },
  'heat_balance:default': {
    tip: tx('Увеличь массу воды: итоговая температура станет ближе к начальной температуре воды. У воды очень большая теплоёмкость.', 'Add more water: the final temperature moves towards the water’s starting one. Water has a very large heat capacity.'),
    goals: [
      g('hot', 'Нагрей воду металлом выше 40 °C', 'Heat the water with the metal above 40 °C', 'Помогают горячий металл, большая теплоёмкость и малое количество воды.', 'A hot metal, a high heat capacity and little water all help.', (_p, m) => m(3) > 40),
      g('cold', 'Опусти в воду металл горячее 200 °C так, чтобы она не нагрелась выше 25 °C', 'Drop in metal hotter than 200 °C without warming the water above 25 °C', 'Много воды и металл с малой теплоёмкостью, например свинец.', 'Plenty of water and a metal with a low heat capacity, such as lead.', (p, m) => p.tm > 200 && m(3) <= 25),
    ],
  },
  'pressure:solid': {
    tip: tx('Вес бруска во всех трёх положениях один и тот же. Меняется только площадь опоры, а с ней и давление.', 'The block weighs the same in all three positions. Only the contact area changes, and the pressure with it.'),
    goals: [
      g('heavy', 'Доведи вес бруска до 50 Н и больше', 'Bring the block’s weight to 50 N or more', 'Вес P = mg: каждый килограмм добавляет почти 10 Н.', 'Weight P = mg: each kilogram adds nearly 10 N.', (p) => p.m * 9.8 >= 50),
      g('light', 'Сделай давление наименьшим из возможных', 'Make the pressure as low as possible', 'Самый лёгкий брусок, лежащий плашмя.', 'The lightest block lying flat.', (p) => p.m <= 1),
    ],
  },
  'pressure:liquid': {
    tip: tx('Струя из нижнего отверстия бьёт дальше всех. Давление зависит от глубины и плотности, а от ширины сосуда не зависит.', 'The lowest jet shoots furthest. Pressure depends on depth and density, and not on how wide the vessel is.'),
    goals: [
      g('high', 'Получи у дна больше 5 кПа', 'Get more than 5 kPa at the bottom', 'p = ρgh: нужны высокий столб и плотная жидкость.', 'p = ρgh: you need a tall column and a dense liquid.', (_p, m) => m(0) > 5),
      g('low', 'Получи у дна меньше 2 кПа', 'Get less than 2 kPa at the bottom', 'Опусти уровень: глубина уменьшает давление во столько же раз.', 'Lower the level: pressure falls in the same proportion as depth.', (_p, m) => m(0) < 2),
    ],
  },
  'pressure:manometer': {
    tip: tx('Поверни датчик в любую сторону на той же глубине, и показание не изменится: жидкость давит одинаково во все стороны.', 'Turn the sensor any way at the same depth and the reading stays: a liquid presses equally in all directions.'),
    goals: [
      g('dense', 'Замени воду жидкостью плотнее воды', 'Replace the water with a denser liquid', 'На той же глубине плотная жидкость давит сильнее.', 'At the same depth a denser liquid presses harder.', (p) => p.rho > 1100),
      g('oil', 'Измерь давление в жидкости легче воды', 'Measure pressure in a liquid lighter than water', 'Керосин и масло легче воды, поэтому давление меньше.', 'Kerosene and oil are lighter than water, so the pressure is lower.', (p) => p.rho < 900),
    ],
  },
  'pressure:atmosphere': {
    tip: tx('Ртуть в трубке держит не пустота сверху, а воздух снаружи: он давит на ртуть в чашке.', 'It is not the vacuum above that holds the mercury up but the air outside, pressing on the mercury in the dish.'),
    goals: [
      g('bishkek', 'Подними прибор на высоту Бишкека, около 800 м', 'Take the instrument up to Bishkek, about 800 m', 'Давление здесь около 695 мм рт. ст., и это норма для города.', 'The pressure here is about 695 mmHg, which is normal for the city.', (p) => near(p.alt, 750)),
      g('issyk', 'Поставь опыт на берегу Иссык-Куля, около 1600 м', 'Run it on the shore of Issyk-Kul, about 1600 m', 'Воздуха над головой меньше, и столб ртути ниже.', 'There is less air overhead, so the column is shorter.', (p) => p.alt >= 1500 && p.alt <= 1750),
      g('half', 'Поднимись туда, где столб ниже 500 мм', 'Climb to where the column is below 500 mm', 'На таких перевалах кислорода уже заметно не хватает.', 'On passes this high oxygen is already noticeably short.', (_p, m) => m(0) < 500),
    ],
  },
  'work_power:lift': {
    tip: tx('Измени только время подъёма: работа останется прежней, а мощность изменится.', 'Change only the lifting time: the work stays the same while the power changes.'),
    goals: [
      g('power', 'Подними не меньше 400 кг за 3 секунды или быстрее', 'Lift at least 400 kg in 3 seconds or less', 'Большая работа за малое время — это большая мощность.', 'A lot of work in little time means high power.', (p) => p.m >= 400 && p.time <= 3),
      g('same', 'Получи ту же мощность, что вначале, но с другим грузом', 'Get the starting power with a different load', 'Во сколько раз изменил массу, во столько же раз измени время.', 'Change the time by the same factor as the mass.', (p) => !near(p.m, 200) && near(p.m / p.time, 200 / 6, 0.01)),
    ],
  },
  'work_power:incline': {
    tip: tx('Наклонная плоскость даёт выигрыш в силе, но не в работе: путь становится длиннее.', 'A ramp saves force but not work: the path gets longer.'),
    goals: [
      g('eff', 'Доведи КПД до 90 % и выше', 'Bring the efficiency to 90 % or more', 'Мешает трение. Крутая плоскость тоже поднимает КПД.', 'Friction is the obstacle. A steeper ramp helps efficiency too.', (_p, m) => m(3) >= 90),
      g('easy', 'Втащи груз силой меньше 30 Н', 'Pull the load up with less than 30 N', 'Пологий и гладкий склон.', 'A gentle and smooth slope.', (_p, m) => m(0) < 30),
      g('waste', 'Сделай плоскость, где больше половины работы уходит в тепло', 'Build a ramp where over half the work turns to heat', 'Чем положе и шершавее, тем больше потери на трение.', 'The gentler and rougher the ramp, the bigger the friction loss.', (_p, m) => m(3) < 50),
    ],
  },
  'equilibrium:kinds': { tip: tx('Посмотри, куда идёт центр тяжести при толчке. Поднимается — равновесие устойчивое, опускается — неустойчивое.', 'Watch where the centre of gravity goes after a push. If it rises, the balance is stable; if it falls, unstable.') },
  'equilibrium:tipping': {
    tip: tx('Тело падает в тот миг, когда отвес из центра тяжести выходит за край опоры.', 'The body falls the moment the plumb line from its centre of gravity leaves the base.'),
    metrics: (p) => [{ label: tx('Предельный угол', 'Tipping angle'), value: `${fix(deg(Math.atan(1 / p.hw)), 0)}°` }],
    goals: [
      g('stable', 'Сделай тело, которое держится до наклона 45° и больше', 'Build a body that stands up to a 45° tilt or more', 'Низкое и широкое. Так строят гоночные машины.', 'Low and wide, the way racing cars are built.', (p) => p.hw <= 1.01),
      g('tippy', 'Сделай тело, которое падает раньше 20°', 'Build a body that falls before 20°', 'Высокое и узкое, как двухэтажный автобус с пассажирами наверху.', 'Tall and narrow, like a double-decker with everyone upstairs.', (p) => deg(Math.atan(1 / p.hw)) < 20),
    ],
  },
  'weight:default': {
    tip: tx('Сила тяжести всё время одна и та же, а вес меняется. При свободном падении весы показывают ноль.', 'Gravity never changes here, while weight does. In free fall the scales read zero.'),
    goals: [
      g('heavy', 'Пусть весы хотя бы на миг покажут больше 1000 Н', 'Make the scales read over 1000 N, if only for a moment', 'Нужен тяжёлый пассажир и разгон вверх: P = m(g + a).', 'You need a heavy passenger and an upward start: P = m(g + a).', (_p, m) => m(1) > 1000),
      g('child', 'Посади в лифт школьника массой не больше 35 кг', 'Put a pupil of 35 kg or less in the lift', 'Вес меньше, но невесомость наступает при том же падении.', 'The weight is smaller, but weightlessness comes in the very same fall.', (p) => p.m <= 35),
    ],
  },
  'inertia:stop': {
    tip: tx('Тележка остановилась, а кубик едет дальше: остановить его может только трение. Ремень в машине делает то же самое.', 'The cart stops while the cube keeps going: only friction can stop it. A seat belt does the same job in a car.'),
    metrics: (p) => [{ label: tx('Наибольшее торможение кубика μg', 'Cube’s greatest braking μg'), value: `${fix(p.mu * 9.8, 1)} м/с²` }],
    goals: [
      g('ice', 'Пусть кубик скользит как по льду', 'Let the cube slide as if on ice', 'При малом трении тормозить почти нечем.', 'With little friction there is hardly anything to brake it.', (p) => p.mu <= 0.06),
      g('grip', 'Сделай так, чтобы кубик тормозил быстрее 5 м/с²', 'Make the cube brake harder than 5 m/s²', 'Торможение равно μg, поэтому нужно μ больше 0,5.', 'The braking is μg, so μ must exceed 0.5.', (p) => p.mu * 9.8 > 5),
    ],
  },
  'inertia:start': {
    tip: tx('Кубик не «отлетает назад»: он остаётся на месте, а тележка уезжает из-под него.', 'The cube is not thrown back: it stays put while the cart drives out from under it.'),
    metrics: (p) => [{ label: tx('Наибольший разгон без скольжения μg', 'Greatest start without slipping μg'), value: `${fix(p.mu * 9.8, 1)} м/с²` }],
    goals: [
      g('slip', 'Выдерни тележку из-под почти гладкого кубика', 'Pull the cart from under a nearly smooth cube', 'Так выдёргивают скатерть из-под посуды.', 'That is the tablecloth trick.', (p) => p.mu <= 0.06),
      g('hold', 'Дай кубику наибольшее сцепление с тележкой', 'Give the cube the best grip on the cart', 'Трение разгоняет кубик вместе с тележкой.', 'Friction accelerates the cube along with the cart.', (p) => p.mu >= 0.59),
    ],
  },
  'density:default': { tip: tx('Объёмы кубиков равны, а массы разные. Всплывает не лёгкое, а то, что менее плотное, чем вода.', 'The cubes have equal volumes and different masses. What floats is not the light one but the one less dense than water.') },
  'relative_motion:river': {
    tip: tx('Течение сносит лодку, но не меняет время переправы, если она всё время направлена поперёк реки.', 'The current carries the boat along but does not change the crossing time while the boat points straight across.'),
    metrics: (p) => [
      { label: tx('Скорость относительно берега', 'Speed relative to the bank'), value: `${fix(Math.hypot(p.vb, p.vr), 2)} м/с` },
      { label: tx('Снос на реке 100 м', 'Drift on a 100 m river'), value: `${fix((100 * p.vr) / p.vb, 0)} м` },
      { label: tx('Время переправы 100 м', 'Time to cross 100 m'), value: `${fix(100 / p.vb, 0)} с` },
    ],
    goals: [
      g('five', 'Получи скорость относительно берега ровно 5 м/с', 'Get exactly 5 m/s relative to the bank', 'Скорости складываются по теореме Пифагора: вспомни треугольник 3–4–5.', 'The velocities add by Pythagoras: think of the 3–4–5 triangle.', (p) => near(Math.hypot(p.vb, p.vr), 5)),
      g('drift', 'Сделай снос больше ширины реки', 'Make the drift longer than the river is wide', 'Течение должно быть быстрее лодки.', 'The current has to be faster than the boat.', (p) => p.vr > p.vb),
      g('frame', 'Посмотри на переправу с плывущего бревна', 'Watch the crossing from a drifting log', 'Для бревна течения нет, и лодка плывёт прямо.', 'For the log there is no current, and the boat goes straight.', (p) => p.frame === 1),
    ],
  },
  'relative_motion:wheel': {
    tip: tx('Нижняя точка катящегося колеса в каждый миг неподвижна относительно дороги, а верхняя движется вдвое быстрее машины.', 'The lowest point of a rolling wheel is at rest on the road at each instant, while the top moves twice as fast as the car.'),
    goals: [g('axle', 'Перейди в систему отсчёта оси колеса', 'Switch to the axle’s frame of reference', 'Относительно оси каждая точка просто бежит по окружности.', 'Relative to the axle each point simply goes round a circle.', (p) => p.frame === 1)],
  },

  /* ---------- electricity ---------- */
  'electrostatics:rub': { tip: tx('Трение не создаёт заряд, а только переносит электроны. Сколько ушло с одного тела, столько пришло на другое.', 'Rubbing creates no charge, it only moves electrons. Whatever one body lost, the other gained.') },
  'electrostatics:field': {
    tip: tx('Линии гуще там, где поле сильнее. Они начинаются на плюсе, заканчиваются на минусе и никогда не пересекаются.', 'Lines are denser where the field is stronger. They start on plus, end on minus and never cross.'),
    goals: [
      g('like', 'Сделай заряды одноимёнными', 'Make the charges alike', 'Линии расталкиваются, и между равными зарядами есть точка, где поле равно нулю.', 'The lines push apart, and between equal charges there is a point of zero field.', (p) => p.q2 > 0),
      g('single', 'Оставь только один заряд', 'Leave just one charge', 'Линии одиночного заряда идут по радиусам.', 'The lines of a lone charge run along the radii.', (p) => p.q2 === 0),
    ],
  },
  'electrostatics:conductor': { tip: tx('Внутри металла поле равно нулю: электроны сдвигаются, пока не погасят внешнее. Поэтому в машине безопасно во время грозы.', 'Inside a metal the field is zero: electrons shift until they cancel the outer one. That is why a car is safe in a thunderstorm.') },
  'electrostatics:capacitor': {
    tip: tx('Сдвинь пластины вдвое ближе, и ёмкость вырастет вдвое.', 'Halve the gap between the plates and the capacitance doubles.'),
    goals: [
      g('big', 'Собери конденсатор больше 300 пФ', 'Build a capacitor above 300 pF', 'C = εε₀S/d: возьми диэлектрик и сблизь пластины.', 'C = εε₀S/d: add a dielectric and bring the plates together.', (_p, m) => m(0) > 300),
      g('small', 'Сделай ёмкость меньше 25 пФ', 'Bring the capacitance below 25 pF', 'Воздух между пластинами и наибольший зазор.', 'Air between the plates and the widest gap.', (_p, m) => m(0) < 25),
      g('energy', 'Запаси больше 20 нДж', 'Store more than 20 nJ', 'W = CU²/2: напряжение источника то же, значит нужна ёмкость.', 'W = CU²/2: the source voltage is fixed, so you need capacitance.', (_p, m) => m(3) > 20),
    ],
  },
  'current_media:metal': {
    tip: tx('При нагреве ионы колеблются сильнее и чаще сбивают электроны с пути. Поэтому сопротивление металла растёт.', 'Heated ions vibrate harder and knock electrons off course more often. That is why a metal’s resistance grows.'),
    goals: [
      g('hot', 'Утрой сопротивление меди', 'Triple the copper’s resistance', 'Нить лампы накаливания в холодном состоянии проводит намного лучше, чем раскалённая.', 'A bulb’s filament conducts far better cold than white-hot.', (_p, m) => m(0) >= 3),
      g('ice', 'Охлади медь до 0 °C', 'Cool the copper to 0 °C', 'Чем холоднее металл, тем лучше он проводит.', 'The colder the metal, the better it conducts.', (p) => p.T === 0),
    ],
  },
  'current_media:semi': {
    tip: tx('Кремний ведёт себя наоборот, чем металл: нагрев создаёт новые пары электрон — дырка, и сопротивление падает.', 'Silicon does the opposite of a metal: heat creates new electron–hole pairs and the resistance falls.'),
    goals: [
      g('hot', 'Уменьши сопротивление кремния в 10 раз', 'Cut silicon’s resistance tenfold', 'На этом работают термисторы — датчики температуры.', 'Thermistors, the temperature sensors, work this way.', (_p, m) => m(0) <= 0.1),
      g('cold', 'Преврати кремний почти в изолятор', 'Turn silicon almost into an insulator', 'На холоде свободных электронов почти не остаётся.', 'In the cold hardly any free electrons are left.', (p) => p.T <= -50),
    ],
  },
  'current_media:vacuum': {
    tip: tx('В вакууме некому переносить заряд, пока раскалённый катод не выпустит электроны.', 'In a vacuum nothing can carry charge until the hot cathode releases electrons.'),
    goals: [
      g('off', 'Останови ток, не трогая анод', 'Stop the current without touching the anode', 'Холодный катод не испускает электроны, и лампа не проводит.', 'A cold cathode emits no electrons, so the tube does not conduct.', (p) => p.heat === 0),
      g('max', 'Получи наибольшее облако электронов у катода', 'Get the largest electron cloud at the cathode', 'Чем горячее катод, тем больше электронов вырывается наружу.', 'The hotter the cathode, the more electrons escape.', (p) => p.heat >= 0.99),
    ],
  },
  'current_media:gas': {
    tip: tx('Один электрон выбивает другой, тот — следующие: лавина растёт, и газ начинает светиться.', 'One electron knocks out another, which frees more: the avalanche grows and the gas starts to glow.'),
    goals: [
      g('flash', 'Зажги самый яркий разряд', 'Light the brightest discharge', 'Так устроены неоновая трубка и молния.', 'A neon tube and a lightning bolt work this way.', (p) => p.U >= 0.99),
      g('dark', 'Верни газу свойства изолятора', 'Turn the gas back into an insulator', 'Без напряжения ионов почти нет, и ток не идёт.', 'With no voltage there are hardly any ions and no current.', (p) => p.U === 0),
    ],
  },
  'magnetism:magnet': { tip: tx('Опилки сами выстраиваются вдоль линий поля. Каждая из них становится маленьким магнитом.', 'The filings line up along the field by themselves. Each one becomes a tiny magnet.') },
  'magnetism:earth': { tip: tx('Северный конец стрелки указывает туда, где у Земли находится южный магнитный полюс: притягиваются разные полюса.', 'A compass needle’s north end points to what is magnetically the Earth’s south pole: opposite poles attract.') },
  'magnetism:lorentz': {
    tip: tx('Сила всегда перпендикулярна скорости: она поворачивает частицу, но не разгоняет её.', 'The force is always perpendicular to the velocity: it turns the particle without speeding it up.'),
    metrics: (p) => [
      { label: tx('Радиус окружности', 'Radius of the circle'), value: `×${fix(p.v / p.B, 2)}` },
      { label: tx('Период обращения', 'Period'), value: `×${fix(1 / p.B, 2)}` },
    ],
    goals: [
      g('wide', 'Увеличь радиус окружности в 4 раза', 'Make the circle four times wider', 'R = mv/(qB): быстрая частица в слабом поле.', 'R = mv/(qB): a fast particle in a weak field.', (p) => p.v / p.B >= 3.99),
      g('other', 'Закрути частицу в другую сторону', 'Turn the particle the other way', 'Направление силы зависит от знака заряда.', 'The direction of the force depends on the sign of the charge.', (p) => p.q < 0),
      g('same', 'Измени скорость и поле так, чтобы радиус остался прежним', 'Change speed and field while keeping the radius', 'Радиус зависит от отношения v к B.', 'The radius depends on the ratio of v to B.', (p) => !near(p.v, 1) && near(p.v, p.B)),
    ],
  },
  'magnetism:domains': {
    tip: tx('Железо состоит из намагниченных областей. Без внешнего поля они направлены вразнобой, и магнита снаружи не видно.', 'Iron is made of magnetised domains. With no outer field they point every which way, and no magnet shows outside.'),
    goals: [
      g('sat', 'Поверни все домены по полю', 'Turn every domain along the field', 'Когда все повернулись, дальше железо не намагнитить: это насыщение.', 'Once all have turned the iron cannot be magnetised further: that is saturation.', (p) => p.H >= 0.99),
      g('none', 'Выключи поле и посмотри на домены', 'Switch the field off and look at the domains', 'Их поля гасят друг друга.', 'Their fields cancel out.', (p) => p.H === 0),
    ],
  },
  'lc_ac:lc': {
    tip: tx('Энергия переходит из конденсатора в катушку и обратно, как у маятника из высоты в скорость.', 'Energy swings from capacitor to coil and back, the way a pendulum trades height for speed.'),
    goals: [
      g('slow', 'Увеличь период до 12 секунд', 'Stretch the period to 12 seconds', 'T = 2π√(LC): увеличь и катушку, и конденсатор.', 'T = 2π√(LC): enlarge both the coil and the capacitor.', (p) => near(lcT(p), 12, 0.05)),
      g('fast', 'Сделай период вдвое короче, чем вначале', 'Make the period half of the starting one', 'Произведение LC нужно уменьшить в 4 раза.', 'The product LC has to become four times smaller.', (p) => near(lcT(p), 2, 0.05)),
      g('ideal', 'Собери контур, в котором колебания не затухают', 'Build a circuit whose oscillation never dies', 'Без сопротивления энергия не уходит в тепло.', 'With no resistance no energy turns to heat.', (p) => p.R === 0),
    ],
  },
  'lc_ac:self': {
    tip: tx('Лампа с катушкой загорается позже: растущий ток создаёт ЭДС, которая мешает ему расти.', 'The lamp in series with the coil lights later: a growing current creates an EMF that opposes its growth.'),
    metrics: (p) => [{ label: tx('Запаздывание τ = L/R', 'Delay τ = L/R'), value: `×${fix(p.L / 1.5, 2)}` }],
    goals: [
      g('late', 'Удвой запаздывание лампы', 'Double the lamp’s delay', 'Запаздывание пропорционально индуктивности.', 'The delay is proportional to the inductance.', (p) => p.L >= 2.99),
      g('quick', 'Сделай запаздывание почти незаметным', 'Make the delay almost invisible', 'Маленькая катушка слабо сопротивляется изменению тока.', 'A small coil hardly resists changes in current.', (p) => p.L <= 0.51),
    ],
  },
  'lc_ac:ac': {
    tip: tx('Напряжение 220 В в розетке — это действующее значение. На пике оно достигает 311 В.', 'The 220 V in a socket is the effective value. At its peak it reaches 311 V.'),
    goals: [
      g('fast', 'Раскрути рамку до наибольшей частоты', 'Spin the loop at the highest frequency', 'В сети Кыргызстана рамка генератора дала бы 50 оборотов в секунду.', 'For Kyrgyzstan’s mains the generator loop would turn 50 times a second.', (p) => p.f >= 0.49),
      g('slow', 'Растяни синусоиду вдвое', 'Stretch the sine curve to twice its length', 'Вдвое меньше частота — вдвое больше период.', 'Half the frequency means twice the period.', (p) => near(p.f, 0.1, 0.001)),
    ],
  },
  'em_waves:wave': {
    tip: tx('Электрическое и магнитное поля достигают максимума одновременно и направлены под прямым углом друг к другу.', 'The electric and magnetic fields peak together and point at right angles to each other.'),
    metrics: (p) => [{ label: tx('Частота', 'Frequency'), value: `×${fix(1 / p.lambda, 2)}` }],
    goals: [
      g('short', 'Удвой частоту волны', 'Double the wave’s frequency', 'c = λν: вдвое короче волна — вдвое выше частота.', 'c = λν: half the wavelength means twice the frequency.', (p) => near(p.lambda, 0.5)),
      g('long', 'Удвой длину волны', 'Double the wavelength', 'Скорость та же, частота упала вдвое.', 'The speed is the same and the frequency has halved.', (p) => near(p.lambda, 2)),
    ],
  },
  'em_waves:radio': { tip: tx('По воздуху летит не звук, а радиоволна. Звук только меняет её силу или частоту, и приёмник читает эти изменения.', 'It is not sound that flies through the air but a radio wave. Sound only varies its strength or frequency, and the receiver reads those changes.') },
  'em_waves:spectrum': {
    tip: tx('Видимый свет занимает крохотную полоску шкалы. Остальное мы замечаем только приборами.', 'Visible light is a tiny strip of the scale. We notice the rest only with instruments.'),
    metrics: (p) => [{ label: tx('Частота, Гц', 'Frequency, Hz'), value: (3e8 / waveLen(p)).toExponential(1) }],
    goals: [
      g('red', 'Найди красный свет', 'Find red light', 'Его волны самые длинные из видимых: от 620 до 780 нм.', 'Its waves are the longest visible ones: from 620 to 780 nm.', (p) => waveLen(p) > 6.2e-7 && waveLen(p) < 7.7e-7),
      g('wifi', 'Найди волну Wi-Fi и микроволновки, около 12 см', 'Find the Wi-Fi and microwave oven wave, about 12 cm', 'Это сверхвысокие частоты, 2,4 ГГц.', 'These are microwaves at 2.4 GHz.', (p) => waveLen(p) > 0.1 && waveLen(p) < 0.15),
      g('xray', 'Найди рентген: длина волны размером с атом', 'Find X-rays: a wavelength the size of an atom', 'Около 0,1 нм. Поэтому рентгеном рассматривают кристаллы.', 'About 0.1 nm. That is why X-rays are used to look at crystals.', (p) => waveLen(p) > 5e-11 && waveLen(p) < 2e-10),
    ],
  },

  /* ---------- light ---------- */
  'shadows:point': {
    tip: tx('У точечного источника тень резкая, а её размер зависит только от расстояний.', 'A point source gives a sharp shadow whose size depends only on the distances.'),
    metrics: (p) => [{ label: tx('Тень больше предмета', 'Shadow over object'), value: `×${fix(spread(p), 2)}` }],
    goals: [
      g('giant', 'Сделай тень втрое больше предмета', 'Make the shadow three times the object', 'Придвинь предмет к лампе. Так работает театр теней.', 'Bring the object near the lamp. That is how shadow theatre works.', (p) => spread(p) >= 3),
      g('true', 'Сделай тень почти в размер предмета', 'Make the shadow nearly the object’s size', 'Предмет должен стоять вплотную к экрану.', 'The object has to stand right by the screen.', (p) => spread(p) <= 1.4),
    ],
  },
  'shadows:wide': {
    tip: tx('Из полутени видна часть лампы, из полной тени — ничего. Чем больше лампа, тем мягче край тени.', 'From the penumbra you see part of the lamp, from the umbra none. The larger the lamp, the softer the edge.'),
    metrics: (p) => [
      { label: tx('Полная тень', 'Umbra'), value: `×${fix((120 - 24 * spread(p)) / 96, 2)}` },
      { label: tx('Полутень с каждой стороны', 'Penumbra on each side'), value: `×${fix((120 * (spread(p) - 1)) / 96, 2)}` },
    ],
    goals: [
      g('sharp', 'Сделай край тени самым чётким', 'Make the shadow’s edge as sharp as possible', 'Подвинь предмет к экрану: полутень сожмётся.', 'Move the object to the screen: the penumbra shrinks.', (p) => p.d >= 0.79),
      g('soft', 'Почти убери полную тень', 'Nearly get rid of the umbra', 'У большой лампы вблизи тень размывается. Поэтому фотографы ставят софтбоксы.', 'Close to a large lamp the shadow washes out. That is why photographers use softboxes.', (p) => p.d <= 0.31),
    ],
  },
  'shadows:eclipse': { tip: tx('Затмения бывают не каждый месяц: орбита Луны наклонена на 5°, и обычно тень проходит мимо.', 'Eclipses do not happen every month: the Moon’s orbit is tilted by 5° and the shadow usually misses.') },
  'wave_optics:dispersion': { tip: tx('Фиолетовый луч отклоняется сильнее красного: у стекла для него больше показатель преломления.', 'Violet bends more than red: glass has a larger refractive index for it.') },
  'wave_optics:interference': {
    tip: tx('Две светлые волны вместе могут дать темноту — там, где гребень одной приходится на впадину другой.', 'Two light waves together can make darkness, where one’s crest meets the other’s trough.'),
    metrics: (p) => [{ label: tx('Расстояние между полосами', 'Fringe spacing'), value: `×${fix(p.nm / 600 / p.d, 2)}` }],
    goals: [
      g('wide', 'Раздвинь полосы вдвое', 'Spread the fringes to twice the spacing', 'Δx = λL/d: красный свет и близкие щели.', 'Δx = λL/d: red light and close slits.', (p) => p.nm / 600 / p.d >= 2),
      g('dense', 'Сожми полосы вдвое', 'Squeeze the fringes to half the spacing', 'Раздвинь щели или возьми синий свет.', 'Move the slits apart or take blue light.', (p) => p.nm / 600 / p.d <= 0.5),
      g('violet', 'Проведи опыт с фиолетовым светом', 'Run the experiment with violet light', 'Длина волны меньше 440 нм.', 'A wavelength below 440 nm.', (p) => p.nm < 440),
    ],
  },
  'wave_optics:grating': {
    tip: tx('Чем чаще штрихи, тем дальше друг от друга цвета. Поверхность компакт-диска — такая же решётка.', 'The closer the lines, the further apart the colours. A CD’s surface is such a grating too.'),
    metrics: (p) => [
      { label: tx('Штрихов на миллиметр', 'Lines per millimetre'), value: fix(1000 / p.period, 0) },
      { label: tx('Угол зелёного луча, k = 1', 'Green light angle, k = 1'), value: `${fix(deg(Math.asin(0.55 / p.period)), 1)}°` },
    ],
    goals: [
      g('wide', 'Отклони зелёный луч больше чем на 25°', 'Deflect green light by more than 25°', 'd·sin φ = kλ: уменьши период решётки.', 'd·sin φ = kλ: make the period smaller.', (p) => deg(Math.asin(0.55 / p.period)) > 25),
      g('narrow', 'Отклони зелёный луч меньше чем на 10°', 'Deflect green light by less than 10°', 'Редкие штрихи почти не разводят цвета.', 'Sparse lines hardly separate the colours.', (p) => deg(Math.asin(0.55 / p.period)) < 10),
    ],
  },
  'wave_optics:polar': {
    tip: tx('Два прозрачных фильтра вместе могут не пропустить свет совсем. Так гасят блики на воде и экранах.', 'Two clear filters together can block light completely. That is how glare on water and screens is cut.'),
    metrics: (p) => [{ label: tx('Проходит света', 'Light let through'), value: `${fix(Math.cos((p.angle * Math.PI) / 180) ** 2 * 100, 0)} %` }],
    goals: [
      g('dark', 'Погаси свет полностью', 'Put the light out completely', 'Оси фильтров должны быть перпендикулярны.', 'The filters’ axes have to be perpendicular.', (p) => p.angle === 90),
      g('half', 'Пропусти ровно половину света', 'Let exactly half the light through', 'I = I₀cos²φ. Косинус какого угла в квадрате равен 1/2?', 'I = I₀cos²φ. Which angle’s cosine squared is 1/2?', (p) => p.angle === 45),
      g('quarter', 'Пропусти ровно четверть света', 'Let exactly a quarter through', 'cos 60° = 1/2, а в квадрате — 1/4.', 'cos 60° = 1/2, and squared it is 1/4.', (p) => p.angle === 60),
    ],
  },
  'wave_optics:spectra': {
    tip: tx('Набор линий у каждого элемента свой, как отпечаток пальца. Гелий нашли на Солнце раньше, чем на Земле.', 'Each element has its own set of lines, like a fingerprint. Helium was found on the Sun before it was found on Earth.'),
    goals: [
      g('na', 'Найди газ с яркой жёлтой линией', 'Find the gas with a bright yellow line', 'Это натрий: им светят оранжево-жёлтые уличные лампы.', 'It is sodium, the glow of orange-yellow street lamps.', (p) => p.el === 1),
      g('ne', 'Найди газ красных рекламных трубок', 'Find the gas of red advertising tubes', 'Это неон: у него много линий в красной части.', 'It is neon, with many lines in the red.', (p) => p.el === 2),
    ],
  },

  /* ---------- nuclei and space ---------- */
  'nuclear:decay': { tip: tx('Предсказать распад одного ядра нельзя, а половину из сотен — можно довольно точно.', 'No one can predict when one nucleus will decay, yet half of hundreds can be foretold quite well.') },
  'nuclear:kinds': { tip: tx('Альфа-частицу задержит лист бумаги, бета — лист алюминия, а гамму ослабляет толстый слой свинца.', 'Paper stops alpha, a sheet of aluminium stops beta, and gamma needs thick lead to weaken it.') },
  'nuclear:fission': {
    tip: tx('Реактор держат на границе: каждое деление в среднем вызывает ровно одно следующее.', 'A reactor is kept on the edge: each fission causes on average exactly one more.'),
    metrics: (p) => {
      const k = neutrons(p);
      return [
        { label: tx('Коэффициент размножения k', 'Multiplication factor k'), value: fix(k, 2), tone: k > 1.3 ? 'bad' : 'good' },
        { label: tx('Цепная реакция', 'Chain reaction'), value: k > 1 ? '↑' : '↓', tone: k > 1.3 ? 'bad' : 'good' },
      ];
    },
    goals: [
      g('stop', 'Заглуши реактор: сделай k меньше 1', 'Shut the reactor down: bring k below 1', 'Опусти стержни глубже, чтобы они поглощали больше нейтронов.', 'Lower the rods so that they absorb more neutrons.', (p) => neutrons(p) < 1),
      g('edge', 'Найди самую медленную из растущих реакций', 'Find the slowest reaction that still grows', 'k должен быть чуть больше единицы.', 'k has to be just above one.', (p) => neutrons(p) > 1 && neutrons(p) < 1.25),
      g('burst', 'Посмотри, что будет без стержней', 'See what happens with no rods at all', 'Число делений растёт лавиной. В бомбе это длится миллионные доли секунды.', 'The number of fissions avalanches. In a bomb this takes millionths of a second.', (p) => p.mod === 0),
    ],
  },
  'nuclear:fusion': { tip: tx('Ядра отталкиваются, поэтому для слияния нужны сотни миллионов градусов. Солнцу помогает огромное давление.', 'Nuclei repel, so fusion needs hundreds of millions of degrees. The Sun gets help from its enormous pressure.') },
  'nucleus_structure:binding': { tip: tx('Ядро легче своих частей. Недостающая масса ушла энергией: E = mc².', 'A nucleus is lighter than its parts. The missing mass left as energy: E = mc².') },
  'nucleus_structure:quarks': { tip: tx('Сложи заряды кварков: у протона uud получается +1, у нейтрона udd — ноль.', 'Add up the quarks’ charges: uud in the proton makes +1, udd in the neutron makes zero.') },
  'nucleus_structure:anti': { tip: tx('При аннигиляции рождаются два гамма-кванта, летящие в противоположные стороны. На этом основана ПЭТ в больницах.', 'Annihilation produces two gamma rays flying in opposite directions. Hospital PET scans rely on it.') },
  'solar_system:orbits': {
    tip: tx('Дальние планеты движутся медленнее, и путь у них длиннее. Нептун со дня открытия сделал чуть больше одного оборота.', 'Outer planets move more slowly along a longer path. Neptune has made just over one orbit since it was discovered.'),
    metrics: (p, t) => [{ label: tx('Прошло лет', 'Years passed'), value: fix(t * p.speed, 1) }],
    goals: [
      g('jupiter', 'Ускорь время, чтобы за показ Юпитер прошёл несколько кругов', 'Speed time up so that Jupiter goes round several times', 'Год Юпитера — почти 12 земных лет.', 'Jupiter’s year lasts almost 12 Earth years.', (p) => p.speed >= 1.5),
      g('slow', 'Замедли время, чтобы проследить за Меркурием', 'Slow time down to follow Mercury', 'Год Меркурия длится 88 суток.', 'Mercury’s year lasts 88 days.', (p) => p.speed <= 0.11),
    ],
  },
  'solar_system:kepler': {
    tip: tx('Закрашенные площади равны: рядом со звездой планета летит быстрее, вдали медленнее.', 'The shaded areas are equal: the planet flies faster near its star and slower far away.'),
    metrics: (p) => [{ label: tx('Во сколько раз быстрее вблизи', 'Times faster when closest'), value: `×${fix((1 + p.e) / (1 - p.e), 2)}` }],
    goals: [
      g('circle', 'Сделай орбиту окружностью', 'Turn the orbit into a circle', 'При e = 0 скорость постоянна. Орбита Земли почти такая: e = 0,017.', 'At e = 0 the speed is constant. Earth’s orbit is nearly so: e = 0.017.', (p) => p.e === 0),
      g('comet', 'Вытяни орбиту так, чтобы скорость менялась в 4 раза и больше', 'Stretch the orbit until the speed varies fourfold or more', 'Скорости относятся как (1 + e) к (1 − e). Так летают кометы.', 'The speeds are as (1 + e) to (1 − e). Comets fly like this.', (p) => (1 + p.e) / (1 - p.e) >= 3.99),
    ],
  },
  'solar_system:moon': { tip: tx('Луна всегда освещена наполовину. Фаза зависит от того, какую часть этой половины видно с Земли.', 'The Moon is always half lit. The phase depends on how much of that half we see from Earth.') },
  'solar_system:seasons': { tip: tx('Лето наступает не из-за расстояния: в июле Земля даже дальше от Солнца, чем в январе. Всё дело в наклоне оси.', 'Summer is not about distance: in July the Earth is even farther from the Sun than in January. The tilt of the axis does it.') },
  'stars:hr': { tip: tx('Холодные звёзды красные, горячие голубые. Красный гигант яркий только потому, что огромный.', 'Cool stars are red, hot ones blue. A red giant is bright only because it is huge.') },
  'stars:life': {
    tip: tx('Массивной звезде топлива дано больше, но сжигает она его несравнимо быстрее и живёт меньше.', 'A massive star has more fuel but burns it so much faster that it lives a shorter life.'),
    metrics: (p) => {
      const l = starLife(p);
      return [
        { label: tx('Срок жизни', 'Lifetime'), value: l >= 1 ? `${fix(l, l < 10 ? 1 : 0)} млрд лет` : `${fix(l * 1000, 0)} млн лет` },
        { label: tx('Срок в жизнях Солнца', 'Lifetime, Suns'), value: `×${l / 10 >= 0.01 ? fix(l / 10, 2) : fix(l / 10, 4)}` },
      ];
    },
    goals: [
      g('nova', 'Доведи звезду до вспышки сверхновой с нейтронной звездой в конце', 'Take a star to a supernova that leaves a neutron star', 'Масса должна быть больше 8, но не больше 20 солнечных.', 'The mass must be over 8 and no more than 20 Suns.', (p) => p.mass > 8 && p.mass <= 20),
      g('hole', 'Получи чёрную дыру', 'Get a black hole', 'Остаток самых массивных звёзд не удержать ничем.', 'Nothing can hold up the remains of the most massive stars.', (p) => p.mass > 20),
      g('long', 'Найди звезду, которая проживёт больше 50 млрд лет', 'Find a star that lives over 50 billion years', 'Это красный карлик. Ни один из них ещё не успел умереть от старости.', 'It is a red dwarf. Not one of them has had time to die of old age.', (p) => starLife(p) > 50),
    ],
  },
  'stars:expansion': { tip: tx('Далёкие галактики удаляются быстрее близких, и так это выглядит из любой точки. Центра у расширения нет.', 'Distant galaxies recede faster than near ones, and it looks so from anywhere. The expansion has no centre.') },
  'heat_engine:ice': { tip: tx('Из четырёх тактов работу даёт один. Остальные три поршень проходит за счёт маховика и других цилиндров.', 'Only one of the four strokes does work. The flywheel and the other cylinders carry the piston through the rest.') },
  'heat_engine:cycle': {
    tip: tx('Даже идеальная машина не может превратить в работу всё тепло: часть неизбежно уходит холодильнику.', 'Even an ideal engine cannot turn all heat into work: some always goes to the cold side.'),
    goals: [
      g('best', 'Доведи предельный КПД до 80 % и выше', 'Bring the efficiency limit to 80 % or more', 'η = 1 − T₂/T₁: горячее нагреватель, холоднее холодильник.', 'η = 1 − T₂/T₁: a hotter source and a colder sink.', (_p, m) => m(0) >= 80),
      g('zero', 'Сделай машину, которая не может работать', 'Make an engine that cannot work at all', 'Без разницы температур работы не получить, сколько бы тепла ни было.', 'With no temperature difference there is no work, however much heat there is.', (p) => p.T1 === p.T2),
    ],
  },

  /* ---------- chemistry ---------- */
  'dissociation:dissolve': { tip: tx('Молекулы воды поворачиваются к Na⁺ кислородом, а к Cl⁻ водородом, и вместе вытягивают ионы из кристалла.', 'Water molecules turn their oxygen to Na⁺ and their hydrogen to Cl⁻, and together they pull the ions out of the crystal.') },
  'dissociation:strength': {
    tip: tx('Сильная кислота — не то же самое, что концентрированная. Сила говорит о том, какая доля молекул распалась на ионы.', 'A strong acid is not the same as a concentrated one. Strength tells what share of the molecules has split into ions.'),
    goals: [
      g('strong', 'Сделай электролит сильным, с распадом почти всех молекул', 'Make a strong electrolyte with nearly all molecules split', 'Так ведут себя HCl, HNO₃ и щёлочи.', 'HCl, HNO₃ and alkalis behave this way.', (p) => p.alpha >= 0.95),
      g('weak', 'Подбери степень диссоциации как у уксуса, меньше 5 %', 'Match vinegar: less than 5 % split', 'Почти все молекулы уксусной кислоты остаются целыми.', 'Almost all molecules of acetic acid stay whole.', (p) => p.alpha < 0.05),
    ],
  },
  'dissociation:ph': {
    tip: tx('Один шаг pH — это десятикратная разница. При pH 3 ионов H⁺ в 10 000 раз больше, чем при pH 7.', 'One step of pH is a tenfold change. At pH 3 there are 10,000 times more H⁺ ions than at pH 7.'),
    goals: [
      g('neutral', 'Приготовь нейтральный раствор', 'Make a neutral solution', 'При pH 7 ионов H⁺ и OH⁻ поровну.', 'At pH 7 there are equal numbers of H⁺ and OH⁻.', (p) => p.ph === 7),
      g('stomach', 'Сделай среду как в желудке', 'Match the stomach', 'Желудочный сок имеет pH примерно от 1 до 2.', 'Gastric juice has a pH of roughly 1 to 2.', (p) => p.ph >= 1 && p.ph <= 2),
      g('soap', 'Сделай среду как у мыльного раствора', 'Match soapy water', 'Мыло щелочное: pH от 9 до 10.', 'Soap is alkaline: pH from 9 to 10.', (p) => p.ph >= 9 && p.ph <= 10),
    ],
  },
  'kinetics:rate': {
    tip: tx('Скорость падает сама: реагента становится меньше, и столкновения случаются реже.', 'The rate falls by itself: there is less reactant left, so collisions grow rarer.'),
    goals: [
      g('hot', 'Ускорь реакцию в 10 раз одним нагревом', 'Speed the reaction up tenfold by heating alone', 'По правилу Вант-Гоффа каждые 10 °C ускоряют реакцию в 2–4 раза.', 'By van ’t Hoff’s rule every 10 °C speeds a reaction up 2–4 times.', (p, m) => !p.cat && p.c <= 1 && m(0) >= 10),
      g('cat', 'Обгони исходную скорость при 20 °C', 'Beat the starting rate at 20 °C', 'Катализатор снижает энергию активации.', 'A catalyst lowers the activation energy.', (p, m) => p.T === 20 && m(0) > 1),
      g('slow', 'Замедли реакцию, как в холодильнике', 'Slow the reaction down like a fridge does', 'Холод и малая концентрация. Поэтому еда в холоде портится медленнее.', 'Cold and a low concentration. That is why food keeps longer in the cold.', (_p, m) => m(0) <= 0.4),
    ],
  },
  'kinetics:equilibrium': {
    tip: tx('В равновесии реакция не остановилась: прямая и обратная идут с одинаковой скоростью.', 'At equilibrium the reaction has not stopped: forward and reverse run at the same rate.'),
    goals: [
      g('product', 'Сдвинь равновесие к продукту B', 'Shift the equilibrium towards product B', 'Реакция идёт с выделением тепла, значит её надо охладить.', 'The reaction gives off heat, so cool it.', (p) => p.T === 0),
      g('back', 'Сдвинь равновесие к исходному веществу A', 'Shift the equilibrium back to A', 'Нагрев помогает той реакции, которая поглощает тепло.', 'Heating favours the reaction that absorbs heat.', (p) => p.T === 2),
      g('calm', 'Посмотри на равновесие без добавления вещества', 'Watch the equilibrium with nothing added', 'Без вмешательства концентрации больше не меняются.', 'Left alone, the concentrations no longer change.', (p) => p.add === 0),
    ],
  },
  'separation:filter': { tip: tx('Фильтр задерживает песок, но пропускает соль: растворённые частицы намного меньше пор бумаги.', 'The filter keeps sand and lets salt through: dissolved particles are far smaller than the paper’s pores.') },
  'separation:evaporate': { tip: tx('Вода уходит, а соль остаётся. Так добывают соль из морской и озёрной воды.', 'The water leaves and the salt stays. Salt is won from sea and lake water this way.') },
  'separation:distill': { tip: tx('Вещества разделяются, потому что кипят при разной температуре. Пар охлаждается и снова становится жидкостью.', 'The substances part because they boil at different temperatures. The vapour cools and turns to liquid again.') },
  'separation:magnet': { tip: tx('В смеси железо сохраняет свои свойства, и магнит его вытаскивает. В сульфиде железа магнит уже не помог бы.', 'In a mixture iron keeps its properties and a magnet pulls it out. In iron sulphide a magnet would no longer help.') },
  'polymerization:addition': { tip: tx('Раскрывается только одна из двух связей. Побочных продуктов нет: вся масса мономера переходит в полимер.', 'Only one of the two bonds opens. There are no by-products: all the monomer’s mass ends up in the polymer.') },
  'polymerization:peptide': { tip: tx('На каждую новую связь отщепляется одна молекула воды. Из 20 аминокислот так собраны все белки тела.', 'Each new bond releases one molecule of water. All your body’s proteins are built this way from 20 amino acids.') },
  'blast_furnace:default': { tip: tx('Железо из руды восстанавливает в основном не сам кокс, а угарный газ, который из него образуется.', 'What reduces the ore is mostly not the coke itself but the carbon monoxide that forms from it.') },
  'stoichiometry:mole': { tip: tx('Моль — это просто число, как дюжина, только очень большое: 6,02·10²³ штук.', 'A mole is just a number, like a dozen, only a very large one: 6.02·10²³ items.') },
  'stoichiometry:conc': {
    tip: tx('Массу соли делят на массу всего раствора, а не воды. Это самая частая ошибка в таких задачах.', 'Divide the salt’s mass by the mass of the whole solution, not of the water. This is the commonest mistake in such problems.'),
    goals: [
      g('quarter', 'Приготовь раствор ровно 25 %', 'Make a solution of exactly 25 %', 'Соли должно быть втрое меньше, чем воды.', 'There has to be three times less salt than water.', (p) => near(p.m / (p.m + p.V), 0.25, 1e-4)),
      g('mole', 'Раствори один моль соли', 'Dissolve one mole of salt', 'Молярная масса NaCl — 58,5 г/моль.', 'The molar mass of NaCl is 58.5 g/mol.', (p) => p.m >= 59),
      g('weak', 'Сделай раствор слабее 3 %', 'Make a solution weaker than 3 %', 'Мало соли и много воды. В морской воде около 3,5 %.', 'Little salt and much water. Sea water has about 3.5 %.', (p) => p.m / (p.m + p.V) < 0.03),
    ],
  },
  'chem_links:metal': { tip: tx('Каждая стрелка — реакция. Идя по цепочке назад и вперёд, можно получить любое вещество ряда.', 'Every arrow is a reaction. Going along the chain either way you can obtain any substance in it.') },
  'chem_links:nonmetal': { tip: tx('У неметаллов цепочка ведёт к кислоте, у металлов — к основанию. Соль получается и там и там.', 'For non-metals the chain leads to an acid, for metals to a base. Both can end in a salt.') },
  'chem_links:organic': { tip: tx('Из одного углеводорода можно получить спирт, альдегид, кислоту и эфир: меняется только группа на конце молекулы.', 'One hydrocarbon can give an alcohol, an aldehyde, an acid and an ester: only the group at the end changes.') },
  'chem_links:tests': { tip: tx('Реактив подбирают так, чтобы он дал видимый признак: осадок, газ или цвет.', 'A reagent is chosen for the sign it gives: a precipitate, a gas or a colour.') },

  /* ---------- biology ---------- */
  'cell_division:mitosis': { tip: tx('Следи за набором хромосом: ДНК удваивается ещё до начала деления, поэтому клетки получаются одинаковыми.', 'Keep an eye on the chromosome set: DNA doubles before division starts, so the two cells come out identical.') },
  'cell_division:meiosis': { tip: tx('Одно удвоение и два деления: хромосом становится вдвое меньше. Сравни набор в начале и в конце.', 'One doubling and two divisions: the number of chromosomes halves. Compare the set at the start and the end.') },
  'cell_division:embryo': { tip: tx('Сначала клетки делятся, а зародыш не растёт: клетки просто становятся мельче.', 'At first the cells divide while the embryo does not grow: the cells just get smaller.') },
  'ecosystem:chain': { tip: tx('На следующий уровень переходит около 10 % энергии. Поэтому хищников всегда меньше, чем их добычи.', 'About 10 % of the energy passes to the next level. That is why predators are always fewer than their prey.') },
  'ecosystem:predator': {
    tip: tx('Пик хищников всегда приходит позже пика жертв: чтобы вырастить рысят, сначала нужны зайцы.', 'The predators’ peak always comes after the prey’s: lynxes need hares before they can raise cubs.'),
    metrics: (p) => [
      { label: tx('В среднем зайцев', 'Hares on average'), value: fix(0.5 / (0.011 * p.hunt), 0) },
      { label: tx('В среднем рысей', 'Lynxes on average'), value: fix((0.55 * p.birth) / 0.028, 0) },
    ],
    goals: [
      g('lynx', 'Увеличь среднее число рысей до 27, меняя только зайцев', 'Raise the average lynx number to 27 by changing only the hares', 'Чем быстрее размножаются зайцы, тем больше рысей. Самих зайцев в среднем не прибавится.', 'The faster hares breed, the more lynxes there are. Hares themselves do not gain on average.', (p) => (0.55 * p.birth) / 0.028 >= 27 && near(p.hunt, 1)),
      g('hare', 'Подними среднее число зайцев выше 70', 'Raise the average number of hares above 70', 'Сделай рысей неудачливыми охотниками.', 'Make the lynxes unlucky hunters.', (p) => 0.5 / (0.011 * p.hunt) > 70),
    ],
  },
  'ecosystem:population': {
    tip: tx('Быстрее всего популяция растёт не в начале и не в конце, а когда занята половина ёмкости среды.', 'A population grows fastest neither at the start nor at the end but when half the carrying capacity is filled.'),
    metrics: (p) => [{ label: tx('Быстрее всего растёт при N', 'Grows fastest at N'), value: fix(p.K / 2, 0) }],
    goals: [
      g('rich', 'Дай популяции больше всего ресурсов', 'Give the population the most resources', 'Кривая поднимется выше, но форма останется S-образной.', 'The curve rises higher but keeps its S shape.', (p) => p.K >= 500),
      g('poor', 'Уменьши ёмкость среды до 100', 'Cut the carrying capacity to 100', 'Рост остановится намного раньше.', 'Growth stops much sooner.', (p) => p.K === 100),
    ],
  },
  'ecosystem:succession': { tip: tx('Каждое сообщество готовит место для следующего: лишайники делают почву, травы — тень для деревьев.', 'Each community prepares the place for the next: lichens make soil, grasses and shrubs shelter young trees.') },
  'ecosystem:carbon': { tip: tx('Дыхание и фотосинтез почти уравновешены. Лишний углерод в воздух добавляет сжигание древнего топлива.', 'Respiration and photosynthesis nearly balance. The extra carbon in the air comes from burning ancient fuel.') },
  'ecosystem:tolerance': {
    tip: tx('Вид ограничивает тот фактор, который ближе всего к пределу, даже если всё остальное прекрасно.', 'A species is held back by whichever factor is nearest its limit, even if everything else is perfect.'),
    metrics: (p) => [{ label: tx('Жизнедеятельность', 'Activity'), value: `${fix(Math.exp(-(((p.T - 20) / 7) ** 2)) * 100, 0)} %`, tone: p.T < 6 || p.T > 34 ? 'bad' : 'good' }],
    goals: [
      g('stress', 'Найди температуру, при которой рыба жива, но угнетена', 'Find a temperature where the fish lives but struggles', 'Это промежуток между оптимумом и гибелью, например 28–33 °C.', 'It lies between the optimum and death, for example 28–33 °C.', (p) => (p.T > 26 && p.T <= 34) || (p.T >= 6 && p.T < 14)),
      g('limit', 'Перейди предел выносливости', 'Go past the limit of tolerance', 'За пределом вид не выживает, сколько бы ни было корма.', 'Past the limit the species dies no matter how much food there is.', (p) => p.T < 6 || p.T > 34),
    ],
  },
  'blood:composition': { tip: tx('Больше половины крови — жёлтая плазма. Эритроцитов в одной капле миллионы.', 'More than half of blood is yellow plasma. A single drop holds millions of red cells.') },
  'blood:clotting': { tip: tx('Тромбоциты только закрывают прореху, а прочным сгусток делает сеть из нитей фибрина.', 'Platelets only plug the gap; it is the net of fibrin threads that makes the clot strong.') },
  'blood:immunity': { tip: tx('Антитело подходит к своему антигену, как ключ к замку. Память о нём остаётся, и на этом работают прививки.', 'An antibody fits its antigen like a key in a lock. The memory of it stays, and vaccines rely on that.') },
  'blood:groups': {
    tip: tx('Смотри на антигены донора и антитела реципиента: если они совпали, клетки слипаются.', 'Look at the donor’s antigens and the recipient’s antibodies: if they match, the cells clump.'),
    goals: [
      g('ok', 'Найди совместимую пару', 'Find a compatible pair', 'У донора не должно быть антигенов, чужих для реципиента.', 'The donor must have no antigens foreign to the recipient.', (p) => p.donor === 0 || p.donor === p.rec || p.rec === 3),
      g('univ', 'Перелей кровь I группы человеку с другой группой', 'Give group O blood to someone of another group', 'На эритроцитах группы O нет антигенов A и B.', 'Group O red cells carry neither A nor B antigens.', (p) => p.donor === 0 && p.rec !== 0),
      g('ab', 'Перелей человеку с IV группой кровь II или III группы', 'Give a group AB person blood of group A or B', 'У группы AB нет антител против A и B. В больнице всё равно переливают одногруппную кровь.', 'Group AB has no antibodies against A or B. Hospitals still give blood of the same group.', (p) => p.rec === 3 && (p.donor === 1 || p.donor === 2)),
    ],
  },
  'plant_life:germination': { tip: tx('Корешок всегда выходит первым: ростку сначала нужна вода, а питание пока есть в самом семени.', 'The root always comes first: the seedling needs water, while food is still stored in the seed.') },
  'plant_life:flower': { tip: tx('Двойное оплодотворение: один спермий даёт зародыш, второй — запас пищи для него.', 'Double fertilisation: one sperm makes the embryo, the other its food store.') },
  'plant_life:transport': {
    tip: tx('Воду наверх тянет испарение с листьев, без насоса. Так она поднимается даже на стометровое дерево.', 'Evaporation from the leaves pulls water up with no pump at all. It climbs even a hundred-metre tree this way.'),
    metrics: (p) => [{ label: tx('Скорость подъёма воды', 'Rate of water rise'), value: `×${fix(p.light, 1)}` }],
    goals: [
      g('dry', 'Создай жаркий сухой день', 'Make a hot dry day', 'Испарение растёт, и вода бежит быстрее.', 'Evaporation rises and the water runs faster.', (p) => p.light >= 1.4),
      g('damp', 'Создай пасмурную погоду', 'Make overcast weather', 'Испарения почти нет, и подъём воды замедляется.', 'There is hardly any evaporation and the rise slows down.', (p) => p.light <= 0.3),
    ],
  },
  'plant_life:respiration': { tip: tx('Растение дышит круглые сутки. Днём это незаметно, потому что фотосинтез даёт кислорода больше, чем нужно.', 'A plant breathes day and night. By day it goes unnoticed because photosynthesis makes more oxygen than is used.') },
  'microbes:bacteria': {
    tip: tx('Удвоение обманчиво: долго почти ничего не видно, а потом колония заполняет всё за несколько делений.', 'Doubling is deceptive: for a long time little shows, then a few divisions fill everything.'),
    goals: [
      g('thousand', 'Вырасти больше 1000 бактерий за один показ', 'Grow more than 1000 bacteria in one run', 'Нужно не меньше 10 делений: 2¹⁰ = 1024.', 'You need at least 10 divisions: 2¹⁰ = 1024.', (_p, m) => m(0) > 1000),
      g('slow', 'Сделай время деления втрое длиннее самого короткого', 'Make the division time three times the shortest one', 'Так холод сдерживает бактерий в продуктах.', 'This is how cold holds back bacteria in food.', (p) => p.gen >= 2.99),
    ],
  },
  'microbes:euglena': { tip: tx('На свету эвглена питается как растение, в темноте — как животное.', 'In the light Euglena feeds like a plant, in the dark like an animal.') },
  'microbes:paramecium': { tip: tx('У туфельки два ядра: большое управляет клеткой, малое нужно для размножения.', 'Paramecium has two nuclei: the large one runs the cell, the small one is for reproduction.') },
  'microbes:virus': { tip: tx('У вируса нет своего обмена веществ: копии себя он собирает руками чужой клетки.', 'A virus has no metabolism of its own: it gets another cell to build its copies.') },
  'evolution:selection': {
    tip: tx('Бабочки не меняют цвет сами. Просто заметных съедают раньше, чем они оставят потомство.', 'The moths do not change colour. The visible ones just get eaten before they can breed.'),
    goals: [
      g('clean', 'Очисти воздух: сделай кору светлой', 'Clean the air: make the bark pale', 'На светлой коре птицам заметны тёмные бабочки.', 'On pale bark birds spot the dark moths.', (p) => p.soot <= 0.11),
      g('black', 'Закопти кору полностью', 'Cover the bark with soot completely', 'Так было возле фабрик Манчестера в XIX веке.', 'So it was near Manchester’s mills in the 19th century.', (p) => p.soot >= 0.99),
    ],
  },
  'evolution:history': { tip: tx('Если сжать историю Земли в сутки, человек разумный появится за несколько секунд до полуночи.', 'Squeeze the Earth’s history into one day and Homo sapiens appears a few seconds before midnight.') },
  'evolution:humans': { tip: tx('Человек не произошёл от современных обезьян: у нас с ними был общий предок.', 'Humans did not come from today’s apes: we share a common ancestor with them.') },
  'evolution:origin': { tip: tx('Опыт Миллера не создал жизнь. Он показал, что её «кирпичики» могли возникнуть сами.', 'Miller’s experiment did not create life. It showed that its building blocks could arise by themselves.') },
  'enzymes:lock': {
    tip: tx('Фермент выходит из реакции таким же, каким вошёл, и сразу берётся за следующую молекулу.', 'An enzyme leaves the reaction just as it came in and takes the next molecule at once.'),
    goals: [g('block', 'Останови фермент ингибитором', 'Stop the enzyme with an inhibitor', 'Он занимает место субстрата. Так действуют многие лекарства.', 'It takes the substrate’s place. Many medicines work like that.', (p) => p.inhib === 1)],
  },
  'enzymes:activity': {
    tip: tx('Холод только замедляет фермент, а жар разрушает его навсегда. Поэтому температура выше 42 °C смертельно опасна.', 'Cold only slows an enzyme, while heat destroys it for good. That is why a body temperature above 42 °C is deadly.'),
    goals: [
      g('half', 'Замедли фермент холодом примерно вдвое', 'Slow the enzyme by about half with cold', 'Кислотность не трогай, меняй только температуру.', 'Leave the pH alone and change only the temperature.', (p, m) => p.T < 37 && p.ph === 7 && m(0) >= 40 && m(0) <= 60),
      g('dead', 'Разрушь фермент нагревом', 'Destroy the enzyme with heat', 'Белок разворачивается, как при варке яйца.', 'The protein unfolds, as in a boiled egg.', (p, m) => p.T > 45 && m(0) <= 5),
      g('acid', 'Выключи фермент кислотой при 37 °C', 'Switch the enzyme off with acid at 37 °C', 'Поэтому слюнная амилаза в желудке перестаёт работать.', 'That is why salivary amylase stops working in the stomach.', (p, m) => p.T === 37 && p.ph < 6 && m(0) <= 20),
    ],
  },
  'enzymes:atp': { tip: tx('Запаса АТФ хватает на пару секунд бега. За сутки тело обновляет её количество, близкое к своему весу.', 'Stored ATP lasts a couple of seconds of sprinting. In a day the body recycles close to its own weight of it.') },
  'body_systems:skin': {
    tip: tx('Следи за сосудами: в жару они расширяются и отдают тепло, на холоде сужаются.', 'Watch the vessels: in heat they widen and give off warmth, in cold they narrow.'),
    goals: [
      g('sweat', 'Заставь потовые железы работать', 'Make the sweat glands work', 'Испаряясь, пот уносит тепло. Нужна жара выше 35 °C.', 'As it evaporates sweat carries heat away. You need over 35 °C.', (p) => p.T >= 35),
      g('frost', 'Посмотри, как кожа бережёт тепло на морозе', 'See how the skin saves heat in the frost', 'Сосуды сужаются, и кожа бледнеет.', 'The vessels narrow and the skin turns pale.', (p) => p.T <= 0),
    ],
  },
  'body_systems:insulin': {
    tip: tx('Сахар после еды растёт у всех. Важно, вернётся ли он к норме.', 'Everyone’s sugar rises after a meal. What matters is whether it comes back to normal.'),
    goals: [g('type1', 'Убери инсулин и сравни кривую сахара', 'Take insulin away and compare the sugar curve', 'Глюкоза остаётся в крови, потому что клетки не могут её взять.', 'Glucose stays in the blood because the cells cannot take it in.', (p) => p.diabetes === 0)],
  },
  'body_systems:sleep': { tip: tx('За ночь проходит 4–6 циклов. К утру быстрый сон длиннее, поэтому последние сны запоминаются лучше.', 'A night holds 4–6 cycles. REM grows longer towards morning, so the last dreams are remembered best.') },
  'body_systems:hearing': {
    tip: tx('Высокие звуки возбуждают начало улитки, низкие — её вершину. Мозг узнаёт высоту по месту.', 'High sounds excite the base of the cochlea and low ones its tip. The brain tells pitch by place.'),
    metrics: (p) => [{ label: tx('Длина волны в воздухе', 'Wavelength in air'), value: 343 / p.freq >= 1 ? `${fix(343 / p.freq, 1)} м` : `${fix(34300 / p.freq, 1)} см` }],
    goals: [
      g('wave', 'Подбери звук с длиной волны от 3 до 4 см', 'Find a sound with a wavelength of 3 to 4 cm', 'Длина волны λ = v/ν, скорость звука 343 м/с.', 'λ = v/ν, and sound travels at 343 m/s.', (p) => 343 / p.freq >= 0.03 && 343 / p.freq <= 0.04),
      g('teen', 'Включи звук, который не слышит большинство взрослых', 'Play a sound most adults cannot hear', 'С возрастом теряются частоты выше 15–16 кГц.', 'Frequencies above 15–16 kHz are lost with age.', (p) => p.freq >= 17000),
    ],
  },
  'development:butterfly': { tip: tx('Гусеница и бабочка едят разное и не мешают друг другу. В этом выгода полного превращения.', 'The caterpillar and the butterfly eat different food and do not compete. That is the benefit of complete metamorphosis.') },
  'development:frog': { tip: tx('Головастик похож на рыбку: у него жабры, хвост и двухкамерное сердце.', 'A tadpole is like a little fish: it has gills, a tail and a two-chambered heart.') },
  'development:worm': { tip: tx('Когда сегмент сужается, он удлиняется, когда укорачивается — толстеет. Волна сокращений и двигает червя.', 'When a segment narrows it lengthens, and when it shortens it thickens. The wave of contractions moves the worm.') },
  'organisms:fungi': { tip: tx('То, что мы собираем в лесу, — лишь плодовое тело. Сам гриб — сеть нитей в почве.', 'What we pick in the forest is only the fruiting body. The fungus itself is a web of threads in the soil.') },
  'organisms:hydra': { tip: tx('Стрекательная клетка срабатывает быстрее, чем можно заметить. Из маленького кусочка гидра вырастает заново.', 'A stinging cell fires faster than the eye can see. A small piece of a hydra grows into a whole one.') },
  'organisms:worms': { tip: tx('Паразиту нужны два хозяина. Прерви цепь в одном месте, и заражения не будет.', 'The parasite needs two hosts. Break the chain in one place and there is no infection.') },
  'organisms:mollusc': { tip: tx('Улитка ползёт по собственной слизи, а растения соскребает тёркой с тысячами зубчиков.', 'A snail glides on its own slime and scrapes plants with a rasp of thousands of tiny teeth.') },
  'organisms:arthropods': { tip: tx('Хитиновый панцирь не растёт, поэтому животное его сбрасывает. Сосчитай ноги: у рака 10, у паука 8, у насекомых 6.', 'The chitin shell does not grow, so the animal sheds it. Count the legs: 10 in a crayfish, 8 in a spider, 6 in insects.') },
  'organisms:reptile': { tip: tx('Яйцо с оболочками позволило рептилиям жить вдали от воды. Лягушкам вода для икры по-прежнему нужна.', 'An egg with membranes let reptiles live far from water. Frogs still need water for their spawn.') },
  'organisms:bird': { tip: tx('Свежий воздух проходит через лёгкие птицы и на вдохе, и на выдохе. На высоте это спасает.', 'Fresh air passes through a bird’s lungs on both the in-breath and the out-breath. At height this saves it.') },
  'organisms:plants': { tip: tx('Сосчитай семядоли, лепестки и посмотри на жилки: этого хватит, чтобы отличить однодольное от двудольного.', 'Count the seed leaves and petals and look at the veins: that is enough to tell a monocot from a dicot.') },
  'organisms:shoots': { tip: tx('Картофелина — это побег, а не корень: её «глазки» — почки.', 'A potato is a shoot and not a root: its “eyes” are buds.') },

  /* ---------- everyday ---------- */
  'everyday:measure': {
    tip: tx('Погрешность равна половине цены деления: точнее прибора измерить нельзя.', 'The error is half a division: you cannot measure better than your instrument.'),
    goals: [
      g('fine', 'Возьми самую точную мензурку', 'Take the most accurate cylinder', 'Чем мельче деления, тем меньше погрешность.', 'The finer the marks, the smaller the error.', (p) => p.div === 1),
      g('rough', 'Возьми самую грубую мензурку и сравни результат', 'Take the roughest cylinder and compare the result', 'Объём жидкости тот же, а ответ другой.', 'The volume is the same and the answer differs.', (p) => p.div === 10),
    ],
  },
  'everyday:humidity': {
    tip: tx('Запотевшие очки — это точка росы: стёкла холоднее неё, и пар превращается в капли.', 'Fogged glasses show the dew point: the lenses are colder than it and vapour turns to drops.'),
    goals: [
      g('full', 'Насыть воздух паром полностью', 'Saturate the air completely', 'При 100 % испарения нет, и оба термометра показывают одно и то же.', 'At 100 % nothing evaporates, and both thermometers agree.', (p) => p.rh === 100),
      g('dry', 'Опусти точку росы ниже 5 °C', 'Bring the dew point below 5 °C', 'Сухой воздух, как зимой в отапливаемой комнате.', 'Dry air, as in a heated room in winter.', (_p, m) => m(0) < 5),
    ],
  },
  'everyday:fuse': {
    tip: tx('Приборы включены параллельно, поэтому их токи складываются в общем проводе.', 'The appliances are in parallel, so their currents add up in the shared wire.'),
    goals: [
      g('blow', 'Перегрузи сеть, чтобы сработал предохранитель', 'Overload the line until the fuse blows', 'Сложи токи: предел 16 А.', 'Add up the currents: the limit is 16 A.', (_p, m) => m(0) > 16),
      g('one', 'Оставь самую малую нагрузку', 'Leave the smallest load', 'Один прибор берёт 4,5 А, до предела далеко.', 'One appliance takes 4.5 A, far below the limit.', (p) => p.load === 1),
    ],
  },
  'greenhouse:default': {
    tip: tx('Парниковые газы пропускают солнечный свет, но задерживают тепло Земли. Без них было бы около −18 °C.', 'Greenhouse gases let sunlight in but hold back the Earth’s heat. Without them it would be about −18 °C.'),
    goals: [
      g('old', 'Верни уровень CO₂ до промышленной эпохи', 'Return CO₂ to its pre-industrial level', 'Тогда было 280 ppm.', 'It was 280 ppm then.', (p) => p.co2 === 280),
      g('double', 'Удвой доиндустриальный уровень CO₂', 'Double the pre-industrial CO₂', '2 × 280 = 560 ppm. По этому числу сравнивают климатические модели.', '2 × 280 = 560 ppm. Climate models are compared at this number.', (p) => p.co2 === 560),
    ],
  },
};
