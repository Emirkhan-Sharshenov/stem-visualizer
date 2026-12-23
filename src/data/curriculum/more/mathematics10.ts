import type { PointTuple } from '../types';

/* Mathematics, grade 10: worked examples, stories and common mistakes for every topic. */

export const MATHEMATICS_10_MORE: Record<string, PointTuple[]> = {
  'm10-radians': [
    ['Почему не хватает градусов', 'Why not just degrees', '360 придумали люди, а радиан дан самим кругом: дуга, равная радиусу. Поэтому l = Rα и (sin x)′ = cos x без лишних множителей верны только в радианах.', 'People chose 360, but the radian comes from the circle itself: an arc equal to the radius. So l = Rα and (sin x)′ = cos x hold without extra factors only in radians.'],
    ['Разбор: любой угол', 'Worked example: any angle', 'sin 750° = sin(750 − 720) = sin 30° = 1/2. cos(−60°) = cos 60° = 1/2. sin(7π/6): III четверть, −1/2.', 'sin 750° = sin(750 − 720) = sin 30° = 1/2. cos(−60°) = cos 60° = 1/2. sin(7π/6): quadrant III, −1/2.'],
    ['Частая ошибка', 'A common mistake', 'Калькулятор в режиме RAD на sin 30 даёт −0,988, а не 0,5. Посмотри на экран: DEG или RAD?', 'A calculator in RAD mode gives −0.988 for sin 30, not 0.5. Look at the display: DEG or RAD?'],
  ],
  'm10-trig-formulas': [
    ['Разбор: точное значение', 'Worked example: an exact value', 'sin 75° = sin(45° + 30°) = √2/2 · √3/2 + √2/2 · 1/2 = (√6 + √2)/4 ≈ 0,966.', 'sin 75° = sin(45° + 30°) = √2/2 · √3/2 + √2/2 · 1/2 = (√6 + √2)/4 ≈ 0.966.'],
    ['Дальше всего — под 45°', 'Farthest at 45°', 'Дальность броска v² sin 2α / g. Синус наибольший при 2α = 90°. Без сопротивления воздуха лучший угол 45°, а 30° и 60° дают одну дальность.', 'Range is v² sin 2α / g. Sine peaks at 2α = 90°. Without air drag 45° is best, and 30° and 60° give the same range.'],
    ['Разбор: зная синус', 'Worked example: from the sine', 'sin α = 3/5, α во II четверти. cos α = −√(1 − 9/25) = −4/5: знак берём по четверти. sin 2α = 2 · 3/5 · (−4/5) = −24/25.', 'sin α = 3/5, α in quadrant II. cos α = −√(1 − 9/25) = −4/5: the quadrant gives the sign. sin 2α = 2 · 3/5 · (−4/5) = −24/25.'],
  ],
  'm10-trig-functions': [
    ['Нота ля', 'The note A', 'y = sin(2π · 440t): 440 колебаний в секунду. Октавой выше — 880. Скрипка и флейта звучат по-разному, потому что к главной синусоиде добавлены другие.', 'y = sin(2π · 440t): 440 vibrations a second. An octave up is 880. Violin and flute differ because other sine waves join the main one.'],
    ['Разбор: длина дня', 'Worked example: day length', 'В Бишкеке день от 9 до 15,4 часа. Примерно L = 12,2 + 3,2 sin(2πt/365), t — дни от 20 марта. 21 июня: 12,2 + 3,2 = 15,4.', 'In Bishkek the day runs from 9 to 15.4 hours. Roughly L = 12.2 + 3.2 sin(2πt/365), t days from 20 March. On 21 June: 12.2 + 3.2 = 15.4.'],
    ['Частая ошибка', 'A common mistake', 'У y = sin 2x период не 4π, а π: внутри вдвое быстрее, период вдвое короче. T = 2π : 2.', 'The period of y = sin 2x is π, not 4π: twice as fast inside means half the period. T = 2π : 2.'],
    ['Тень круга', 'The shadow of a circle', 'Точка бежит по кругу, а её тень на стене ходит вверх-вниз по синусу. Колебание — это круг, увиденный сбоку.', 'A point runs round a circle while its shadow on the wall moves as a sine. An oscillation is a circle seen from the side.'],
  ],
  'm10-trig-equations': [
    ['Разбор: сведение к квадратному', 'Worked example: a hidden quadratic', '2 sin²x − 3 sin x + 1 = 0. t = 1 или 1/2. x = π/2 + 2πn; x = (−1)ⁿ π/6 + πn.', '2 sin²x − 3 sin x + 1 = 0. t = 1 or 1/2. x = π/2 + 2πn; x = (−1)ⁿ π/6 + πn.'],
    ['Разбор: однородное', 'Worked example: a homogeneous one', 'sin x = √3 cos x. Если cos x = 0, то и sin x = 0, так не бывает. Делим: tg x = √3, x = π/3 + πn.', 'sin x = √3 cos x. If cos x = 0 then sin x = 0 too, impossible. Divide: tan x = √3, x = π/3 + πn.'],
    ['Частая ошибка', 'A common mistake', 'sin x cos x = sin x нельзя сократить на sin x: пропадут корни x = πn. Вынеси: sin x (cos x − 1) = 0.', 'Do not cancel sin x in sin x cos x = sin x: the roots x = πn vanish. Factor: sin x (cos x − 1) = 0.'],
  ],
  'm10-arcsin': [
    ['Почему такие промежутки', 'Why those intervals', 'Синус 1/2 имеют и 30°, и 150°, и 390°. Чтобы ответ был один, договорились: арксинус от −90° до 90°. Калькулятор даёт только его.', '30°, 150° and 390° all have sine 1/2. To get one answer we agree that arcsine lies between −90° and 90°. A calculator gives only that.'],
    ['Разбор: ловушка', 'Worked example: a trap', 'arcsin(sin 5π/6) — не 5π/6, а arcsin(1/2) = π/6. А sin(arcsin 0,3) = 0,3 всегда.', 'arcsin(sin 5π/6) is not 5π/6 but arcsin(1/2) = π/6. While sin(arcsin 0.3) = 0.3 always.'],
    ['Угол дороги', 'The angle of a road', 'Уклон 12 %: α = arctg 0,12 ≈ 6,8°. Кажется мало, но грузовику на таком спуске нужна пониженная передача.', 'A 12 % slope: α = arctan 0.12 ≈ 6.8°. It sounds small, but a lorry needs low gear on such a descent.'],
  ],
  'm10-trig-inequalities': [
    ['Разбор: по окружности', 'Worked example: on the circle', 'cos x ≥ 1/2. Дуга правее вертикали x = 1/2: от −π/3 до π/3. Ответ −π/3 + 2πk ≤ x ≤ π/3 + 2πk.', 'cos x ≥ 1/2. The arc to the right of the line x = 1/2: from −π/3 to π/3. The answer is −π/3 + 2πk ≤ x ≤ π/3 + 2πk.'],
    ['Ось синуса и ось косинуса', 'Which axis is which', 'Синус — высота, прямая горизонтальная. Косинус — вправо-влево, прямая вертикальная. Перепутал — ответ повернулся на 90°.', 'Sine is height, so the line is horizontal. Cosine is left-right, so it is vertical. Mix them up and the answer turns by 90°.'],
    ['Разбор: тангенс', 'Worked example: tangent', 'tg x < 1: период π, а не 2π. На (−π/2; π/2) подходит от −π/2 до π/4. Ответ −π/2 + πk < x < π/4 + πk.', 'tan x < 1: the period is π, not 2π. On (−π/2; π/2) it holds from −π/2 to π/4. The answer is −π/2 + πk < x < π/4 + πk.'],
    ['Когда глубины хватит', 'When it is deep enough', 'Глубина в порту 5 + 2 sin(πt/6) м, судну нужно 6. sin ≥ 1/2 — с 1-го до 5-го часа и снова через 12 часов. Неравенство стало расписанием.', 'Harbour depth is 5 + 2 sin(πt/6) m and a ship needs 6. sin ≥ 1/2 from hour 1 to hour 5 and again 12 hours later. An inequality became a timetable.'],
  ],
  'm10-nth-root': [
    ['Двенадцать клавиш', 'Twelve keys', 'Октава удваивает частоту за 12 равных шагов. Каждый — в ¹²√2 ≈ 1,0595 раза. Поэтому лады гитары к корпусу чаще.', 'An octave doubles the frequency in 12 equal steps, each ¹²√2 ≈ 1.0595 times. That is why guitar frets crowd towards the body.'],
    ['Разбор: средний рост', 'Worked example: average growth', 'Цены за 3 года выросли в 1,728 раза. За год ³√1,728 = 1,2, то есть 20 %, а не 72,8 : 3 ≈ 24 %.', 'Prices grew 1.728 times in 3 years. Per year ³√1.728 = 1.2, or 20 %, not 72.8 : 3 ≈ 24 %.'],
    ['Частая ошибка', 'A common mistake', '√x² = |x|, но ³√x³ = x. Чётный корень теряет знак, нечётный хранит.', '√x² = |x|, but ³√x³ = x. An even root loses the sign, an odd one keeps it.'],
  ],
  'm10-rational-powers': [
    ['Мышь, человек, слон', 'Mouse, man, elephant', 'Затраты энергии животных растут примерно как масса в степени 3/4. Зверь в 10 000 раз тяжелее ест лишь в 1000 раз больше: 10⁴ → 10³.', 'An animal’s energy use grows roughly as mass to the 3/4. A creature 10,000 times heavier eats only 1000 times more: 10⁴ → 10³.'],
    ['Разбор: вычислить', 'Worked example: evaluate', '27^(2/3) · 9^(−1/2) = 9 · 1/3 = 3. Сначала корень, потом степень: числа меньше.', '27^(2/3) · 9^(−1/2) = 9 · 1/3 = 3. Root first, then the power: the numbers stay small.'],
    ['Частая ошибка', 'A common mistake', '(−8)^(1/3) в школе не определяют, хотя ³√(−8) = −2. Иначе (−8)^(2/6) дало бы 2. Поэтому основание берут положительным.', 'School does not define (−8)^(1/3), though ³√(−8) = −2. Otherwise (−8)^(2/6) would give 2. So the base is taken positive.'],
  ],
  'm10-irrational-equations': [
    ['Разбор: два корня', 'Worked example: two roots', '√(2x + 1) − √x = 1. √(2x + 1) = 1 + √x → 2x + 1 = 1 + 2√x + x → x = 2√x → x = 0 или 4. Проверка: 1 − 0 = 1, 3 − 2 = 1. Оба годятся.', '√(2x + 1) − √x = 1. √(2x + 1) = 1 + √x → 2x + 1 = 1 + 2√x + x → x = 2√x → x = 0 or 4. Check: 1 − 0 = 1, 3 − 2 = 1. Both work.'],
    ['Решить взглядом', 'Solve at a glance', '√(x − 5) = −2: корень не бывает отрицательным, решений нет. √(x − 3) + √(2 − x) = 1: нужно x ≥ 3 и x ≤ 2 — тоже нет.', '√(x − 5) = −2: a root is never negative, no solutions. √(x − 3) + √(2 − x) = 1 needs x ≥ 3 and x ≤ 2: none either.'],
    ['Откуда чужие корни', 'Where strangers come from', '−2 = 2 неверно, но в квадрате 4 = 4 верно. Возведение стирает знак, и в ответ попадает лишнее.', '−2 = 2 is false, but squared, 4 = 4 is true. Squaring wipes out the sign and lets extras in.'],
    ['Глубина колодца', 'The depth of a well', 'Камень падает √(2h/g), звук идёт h/340. Всплеск через 3 с: √(h/5) + h/340 = 3. Замена t = √h даёт h ≈ 41 м (g = 10).', 'A stone falls for √(2h/g), sound takes h/340. A splash after 3 s: √(h/5) + h/340 = 3. Put t = √h and h ≈ 41 m (g = 10).'],
  ],
  'm10-inverse-function': [
    ['Шифр и ключ', 'Cipher and key', 'Зашифровали y = 3x + 7, расшифровать — обратной функцией x = (y − 7)/3. Если два разных письма шифруются одинаково, прочитать нельзя: обратной нет.', 'Encrypt with y = 3x + 7 and decrypt with the inverse x = (y − 7)/3. If two letters encrypt alike, there is no reading them: no inverse.'],
    ['Разбор: дробная функция', 'Worked example: a fraction', 'y = (x + 1)/(x − 2). y(x − 2) = x + 1 → x(y − 1) = 2y + 1 → f⁻¹(x) = (2x + 1)/(x − 1).', 'y = (x + 1)/(x − 2). y(x − 2) = x + 1 → x(y − 1) = 2y + 1 → f⁻¹(x) = (2x + 1)/(x − 1).'],
    ['Частая ошибка', 'A common mistake', 'f⁻¹(x) — это не 1/f(x). Для f = 2x обратная x/2, а 1/f = 1/(2x).', 'f⁻¹(x) is not 1/f(x). For f = 2x the inverse is x/2, while 1/f = 1/(2x).'],
  ],
  'm10-abs-equations': [
    ['Разбор: два модуля', 'Worked example: two moduli', '|x − 1| + |x − 5| = 6. Сумма расстояний до 1 и 5. Между ними она 4, значит, точка снаружи на 1 дальше: x = 0 или 6.', '|x − 1| + |x − 5| = 6 is the sum of distances to 1 and 5. Between them it is 4, so the point lies 1 outside: x = 0 or 6.'],
    ['Частая ошибка', 'A common mistake', '|2x − 1| = x − 3: корни −2 и 4/3 дают справа отрицательное число. Решений нет. Проверяй, что правая часть ≥ 0.', '|2x − 1| = x − 3: the roots −2 and 4/3 make the right side negative. No solutions. Check that it is ≥ 0.'],
    ['Где поставить остановку', 'Where to put the bus stop', 'Дома на улице в точках 1, 2, 10. Сумма расстояний |x − 1| + |x − 2| + |x − 10| наименьшая в медиане: x = 2.', 'Houses stand at 1, 2 and 10. The sum |x − 1| + |x − 2| + |x − 10| is least at the median: x = 2.'],
  ],
  'm10-polynomials': [
    ['Разбор: разложить', 'Worked example: factor it', 'x³ − 6x² + 11x − 6. Пробуем делители 6: P(1) = 0. Делим на x − 1: x² − 5x + 6 = (x − 2)(x − 3). Корни 1, 2, 3.', 'x³ − 6x² + 11x − 6. Try divisors of 6: P(1) = 0. Divide by x − 1: x² − 5x + 6 = (x − 2)(x − 3). Roots 1, 2, 3.'],
    ['Схема Горнера', 'Horner’s scheme', '2x³ − 3x² + 4x − 5 при x = 3: ((2 · 3 − 3) · 3 + 4) · 3 − 5 = 34. Три умножения вместо шести. Так считает компьютер.', '2x³ − 3x² + 4x − 5 at x = 3: ((2 · 3 − 3) · 3 + 4) · 3 − 5 = 34. Three multiplications instead of six. Computers do it this way.'],
    ['QR-код не боится пятен', 'QR codes survive stains', 'Данные записаны значениями многочлена с запасом. По уцелевшим точкам он восстанавливается, поэтому код читается, даже если до 30 % закрыто.', 'Data are stored as a polynomial with spare values. It can be rebuilt from what is left, so a code reads even with up to 30 % covered.'],
  ],
  'm10-axioms': [
    ['Почему качается четвёртая ножка', 'Why four legs wobble', 'Четвёртая ножка может не попасть в плоскость трёх других. Поэтому штатив фотоаппарата и треноги геодезистов — на трёх.', 'A fourth leg may miss the plane of the other three. So camera tripods and surveyors’ stands have three.'],
    ['Разбор: сколько плоскостей', 'Worked example: how many planes', 'Четыре точки, не лежащие в одной плоскости: троек C₄³ = 4 — грани тетраэдра. Через прямую и точку вне её — одна плоскость.', 'Four points not in one plane: C₄³ = 4 triples, the faces of a tetrahedron. A line and a point off it give one plane.'],
    ['Невозможные фигуры', 'Impossible figures', 'Треугольник Пенроуза и лестница Эшера рисуются на бумаге, но в пространстве не существуют. Чертёж может обмануть, аксиомы — нет.', 'The Penrose triangle and Escher’s stairs can be drawn but not built. A drawing may lie, axioms do not.'],
  ],
  'm10-parallel-space': [
    ['Развязка дорог', 'A road junction', 'Нижняя трасса и эстакада над ней — скрещивающиеся прямые: не встречаются и не параллельны. На плоскости такого не бывает.', 'The lower road and the flyover are skew lines: they neither meet nor run parallel. On a plane that cannot happen.'],
    ['Разбор: угол в кубе', 'Worked example: an angle in a cube', 'Угол между AB₁ и BC₁. Перенесём: BC₁ ∥ AD₁. Треугольник AB₁D₁ — из трёх диагоналей граней, равносторонний. Угол 60°.', 'The angle between AB₁ and BC₁. Move it: BC₁ ∥ AD₁. Triangle AB₁D₁ is made of three face diagonals, equilateral. The angle is 60°.'],
    ['Частая ошибка', 'A common mistake', '«Две прямые, параллельные плоскости, параллельны друг другу» — неверно. Два карандаша над столом могут смотреть в разные стороны.', '“Two lines parallel to a plane are parallel to each other” is false. Two pencils above a table may point different ways.'],
  ],
  'm10-perpendicular-space': [
    ['Как поставить столб', 'How to set a post', 'Проверь отвесом с двух сторон, не напротив друг друга. Две пересекающиеся прямые — и столб перпендикулярен всей земле.', 'Check it with a plumb line from two sides that are not opposite. Two crossing lines are enough, and the post is perpendicular to all the ground.'],
    ['Разбор: расстояние до стороны', 'Worked example: distance to a side', 'Из центра квадрата 6 × 6 поднят перпендикуляр 4. До стороны: √(4² + 3²) = 5. По теореме о трёх перпендикулярах.', 'From the centre of a 6 × 6 square rises a perpendicular of 4. To a side: √(4² + 3²) = 5, by the theorem of three perpendiculars.'],
    ['Угол крыши', 'The angle of a roof', 'Двугранный угол — это насколько раскрыта книга. Крышу в снежных местах делают круче 45°, чтобы снег сползал сам.', 'A dihedral angle is how far a book is open. Roofs in snowy places are steep, over 45°, so snow slides off.'],
  ],
  'm10-polyhedra': [
    ['Разбор: пирамида Хеопса', 'Worked example: the Great Pyramid', 'Основание 230 м, высота 147. Апофема √(147² + 115²) ≈ 187 м, боковая поверхность 4 · 230 · 187 : 2 ≈ 86 000 м² — 12 футбольных полей.', 'Base 230 m, height 147. Slant height √(147² + 115²) ≈ 187 m, side surface 4 · 230 · 187 : 2 ≈ 86,000 m², 12 football pitches.'],
    ['Футбольный мяч', 'The football', 'Классический мяч: 12 пятиугольников и 20 шестиугольников. Вершин 60, рёбер 90, граней 32: 60 − 90 + 32 = 2. Так же устроена молекула углерода C₆₀.', 'The classic ball: 12 pentagons and 20 hexagons. 60 vertices, 90 edges, 32 faces: 60 − 90 + 32 = 2. The carbon molecule C₆₀ has the same shape.'],
    ['Почему карандаш шестигранный', 'Why pencils are six-sided', 'Он не катится по столу, удобно лежит в руке, и из доски выходит больше карандашей, чем круглых.', 'It does not roll off the desk, sits well in the hand, and a slat yields more of them than round ones.'],
  ],
  'm10-regular-polyhedra': [
    ['Кости древних и новых игр', 'Dice old and new', 'Чтобы кубик был честным, все грани должны быть равноправны. Поэтому игральные кости делают в форме всех пяти тел: 4, 6, 8, 12 и 20 граней.', 'A fair die needs equal faces. So dice come in all five shapes: 4, 6, 8, 12 and 20 faces.'],
    ['Разбор: рёбра икосаэдра', 'Worked example: edges of an icosahedron', '20 треугольников, у каждого 3 стороны, каждое ребро общее: 60 : 2 = 30. Вершин: 2 + 30 − 20 = 12.', '20 triangles with 3 sides each, every edge shared: 60 : 2 = 30. Vertices: 2 + 30 − 20 = 12.'],
    ['Дружба тел', 'Dual solids', 'Соедини центры граней куба — получишь октаэдр, и наоборот. Додекаэдр так же дружит с икосаэдром, а тетраэдр — сам с собой.', 'Join the centres of a cube’s faces and you get an octahedron, and back again. The dodecahedron pairs with the icosahedron, the tetrahedron with itself.'],
    ['Вирусы любят икосаэдр', 'Viruses like the icosahedron', 'Оболочки многих вирусов — икосаэдры: из одинаковых белков проще собрать почти шар.', 'Many viruses have icosahedral shells: identical proteins build a near-sphere most easily.'],
  ],
  'm10-sections': [
    ['Разбор: сечение куба', 'Worked example: cutting a cube', 'Ребро 4, плоскость через три вершины у одного угла. Сечение — равносторонний треугольник со стороной 4√2, площадь √3/4 · 32 = 8√3 ≈ 13,9.', 'Edge 4, a plane through the three corners next to one vertex. The cut is an equilateral triangle of side 4√2, area √3/4 · 32 = 8√3 ≈ 13.9.'],
    ['Опыт с сыром', 'Try it with cheese', 'Вырежи кубик сыра и режь: квадрат, прямоугольник, треугольник, трапеция, пятиугольник, шестиугольник. Семиугольника не выйдет: граней всего шесть.', 'Cut a cheese cube: square, rectangle, triangle, trapezium, pentagon, hexagon. Never a heptagon: there are only six faces.'],
    ['Томограф режет без ножа', 'The scanner cuts without a knife', 'Компьютерная томография собирает сечения тела сотнями слоёв, а программа складывает их в объёмную модель.', 'A CT scan takes hundreds of sections of the body and a program stacks them into a 3D model.'],
  ],
};
