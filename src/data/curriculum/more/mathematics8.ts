import type { PointTuple } from '../types';

/* Mathematics, grade 8: worked examples, stories and common mistakes for every topic. */

export const MATHEMATICS_8_MORE: Record<string, PointTuple[]> = {
  'm8-rational-fractions': [
    ['Разбор: сложить дроби', 'Worked example: add fractions', '1/(x − 1) − 2/(x² − 1) = (x + 1 − 2)/((x − 1)(x + 1)) = 1/(x + 1). Но x ≠ 1 осталось: исходная дробь там не существует.', '1/(x − 1) − 2/(x² − 1) = (x + 1 − 2)/((x − 1)(x + 1)) = 1/(x + 1). Still x ≠ 1: the original does not exist there.'],
    ['«Доказательство», что 1 = 2', '“Proof” that 1 = 2', 'a = b → a² = ab → a² − b² = ab − b² → (a − b)(a + b) = b(a − b) → a + b = b → 2 = 1. Где ошибка? Разделили на a − b, то есть на ноль.', 'a = b → a² = ab → a² − b² = ab − b² → (a − b)(a + b) = b(a − b) → a + b = b → 2 = 1. The error? Dividing by a − b, which is zero.'],
    ['Две линзы и два резистора', 'Lenses and resistors', '1/R = 1/R₁ + 1/R₂ → R = R₁R₂/(R₁ + R₂). Для 6 и 3 Ом: 18 : 9 = 2 Ом. Физика полна таких дробей.', '1/R = 1/R₁ + 1/R₂ → R = R₁R₂/(R₁ + R₂). For 6 and 3 Ω: 18 : 9 = 2 Ω. Physics is full of such fractions.'],
  ],
  'm8-sqrt': [
    ['Почему √2 не дробь', 'Why √2 is no fraction', 'Пусть √2 = m/n несократимо. Тогда m² = 2n², m чётно, m = 2k, и n² = 2k² — n тоже чётно. Противоречие. По легенде, за это открытие пифагорейца утопили.', 'Let √2 = m/n in lowest terms. Then m² = 2n², m is even, m = 2k, and n² = 2k², so n is even too. A contradiction. Legend says the Pythagorean who found it was drowned.'],
    ['Корень без калькулятора', 'Roots without a calculator', '√20: возьми 4,5. 20 : 4,5 = 4,444. Среднее 4,472 — верно до тысячных. Так считали ещё в Вавилоне.', '√20: try 4.5. 20 : 4.5 = 4.444. The average 4.472 is right to thousandths. Babylon already did it this way.'],
    ['Частая ошибка', 'A common mistake', '√(9 + 16) = √25 = 5, а не 3 + 4 = 7. Корень разбивается только по множителям. И √((−5)²) = 5, не −5.', '√(9 + 16) = √25 = 5, not 3 + 4 = 7. Roots split only over factors. And √((−5)²) = 5, not −5.'],
  ],
  'm8-quadratic': [
    ['Откуда формула', 'Where the formula comes from', 'x² + 6x = 16. Дополним до квадрата: (x + 3)² = 25, x + 3 = ±5, x = 2 или −8. Проделай то же с буквами — получишь формулу корней.', 'x² + 6x = 16. Complete the square: (x + 3)² = 25, x + 3 = ±5, x = 2 or −8. Do it with letters and you get the formula.'],
    ['Разбор: сколько летит мяч', 'Worked example: a ball’s flight', 'h = 1,5 + 14t − 5t². Упадёт при 5t² − 14t − 1,5 = 0: D = 196 + 30 = 226, t = (14 + 15,03)/10 ≈ 2,9 с. Отрицательный корень отбрасываем.', 'h = 1.5 + 14t − 5t². It lands when 5t² − 14t − 1.5 = 0: D = 196 + 30 = 226, t = (14 + 15.03)/10 ≈ 2.9 s. Drop the negative root.'],
    ['Частая ошибка', 'A common mistake', 'В x² − 3x − 10 = 0 коэффициенты −3 и −10, знак входит в них. D = 9 + 40 = 49, а не 9 − 40. Корни 5 и −2.', 'In x² − 3x − 10 = 0 the coefficients are −3 and −10, signs included. D = 9 + 40 = 49, not 9 − 40. Roots 5 and −2.'],
    ['Аль-Хорезми рисовал уравнения', 'Al-Khwarizmi drew equations', 'В IX веке он решал x² + 10x = 39 чертежом: к квадрату x² приставил прямоугольники и достроил угол 25. (x + 5)² = 64, x = 3.', 'In the 9th century he solved x² + 10x = 39 by drawing: he put rectangles beside x² and filled the corner with 25. (x + 5)² = 64, x = 3.'],
  ],
  'm8-vieta': [
    ['Корень за секунду', 'A root in a second', 'Если a + b + c = 0, один корень 1, другой c/a. 3x² − 5x + 2 = 0: 3 − 5 + 2 = 0 → 1 и 2/3.', 'If a + b + c = 0, one root is 1 and the other c/a. 3x² − 5x + 2 = 0: 3 − 5 + 2 = 0 → 1 and 2/3.'],
    ['Разбор: не решая', 'Worked example: without solving', 'x² − 6x + 4 = 0. Найди x₁² + x₂²: (x₁ + x₂)² − 2x₁x₂ = 36 − 8 = 28. Сами корни некрасивые, а ответ целый.', 'x² − 6x + 4 = 0. Find x₁² + x₂²: (x₁ + x₂)² − 2x₁x₂ = 36 − 8 = 28. The roots are ugly, the answer whole.'],
    ['Знаки корней', 'Signs of the roots', 'q < 0 — корни разных знаков. q > 0 — одинаковых, и знак противоположен p. x² + 7x + 10: оба отрицательны, −2 и −5.', 'q < 0: opposite signs. q > 0: the same, opposite to p. x² + 7x + 10: both negative, −2 and −5.'],
    ['Юрист, читавший шифры', 'The lawyer who broke ciphers', 'Франсуа Виет днём был советником короля Франции и разгадывал испанские шифры, а математикой занимался на досуге. Он первым стал обозначать коэффициенты буквами.', 'François Viète was adviser to the king of France and broke Spanish ciphers; mathematics was his hobby. He was the first to use letters for coefficients.'],
  ],
  'm8-inequalities': [
    ['Почему знак меняется', 'Why the sign flips', '2 < 5. Умножим на −1: −2 и −5. На прямой они отразились, и теперь −2 правее: −2 > −5.', '2 < 5. Multiply by −1: −2 and −5. They are mirrored on the line and now −2 is on the right: −2 > −5.'],
    ['Разбор: двойное неравенство', 'Worked example: a double inequality', '−3 ≤ 5 − 2x < 9. Вычтем 5: −8 ≤ −2x < 4. Делим на −2: 4 ≥ x > −2. Ответ (−2; 4].', '−3 ≤ 5 − 2x < 9. Subtract 5: −8 ≤ −2x < 4. Divide by −2: 4 ≥ x > −2. The answer is (−2; 4].'],
    ['Сколько поездок окупит карту', 'When a pass pays off', 'Проездной 900 сомов, поездка 20. 20x > 900 → x > 45. Выгодно с 46-й поездки. В жизни «больше» важнее, чем «равно».', 'A pass costs 900 som, a ride 20. 20x > 900 → x > 45. It pays from the 46th ride. In life “more than” matters more than “equals”.'],
  ],
  'm8-integer-powers': [
    ['Почему a⁰ = 1', 'Why a⁰ = 1', '2³ = 8, 2² = 4, 2¹ = 2: каждый шаг вниз делит на 2. Дальше 2⁰ = 1, 2⁻¹ = 1/2. Правило продолжает узор.', '2³ = 8, 2² = 4, 2¹ = 2: each step down halves. Next 2⁰ = 1, 2⁻¹ = 1/2. The rule carries on the pattern.'],
    ['Разбор: сколько Земель в Солнце', 'Worked example: Earths in the Sun', 'Масса Солнца 2 · 10³⁰, Земли 6 · 10²⁴ кг. (2 : 6) · 10⁶ ≈ 0,33 · 10⁶ = 330 000. Числа отдельно, степени отдельно.', 'The Sun has 2 · 10³⁰ kg, the Earth 6 · 10²⁴. (2 : 6) · 10⁶ ≈ 0.33 · 10⁶ = 330,000. Numbers apart, powers apart.'],
    ['Лестница масштабов', 'The ladder of scales', 'Атом 10⁻¹⁰ м, вирус 10⁻⁷, клетка 10⁻⁵, человек 10⁰, Земля 10⁷, Солнечная система 10¹³. Каждый шаг степени — в 10 раз.', 'Atom 10⁻¹⁰ m, virus 10⁻⁷, cell 10⁻⁵, a person 10⁰, the Earth 10⁷, the Solar System 10¹³. Each step of the exponent is ten times.'],
    ['Частая ошибка', 'A common mistake', '2⁻³ — это не −8, а 1/8. Минус в показателе переворачивает, а не меняет знак. (1/2)⁻² = 4.', '2⁻³ is not −8 but 1/8. A minus in the exponent flips the number, not its sign. (1/2)⁻² = 4.'],
  ],
  'm8-statistics': [
    ['Разбор: одна контрольная', 'Worked example: one test', 'Баллы 2, 3, 4, 4, 5, 5, 5, 10. Среднее 38 : 8 = 4,75, медиана (4 + 5) : 2 = 4,5, мода 5, размах 8. Десятка сдвинула среднее, а медиану почти нет.', 'Marks 2, 3, 4, 4, 5, 5, 5, 10. Mean 38 : 8 = 4.75, median (4 + 5) : 2 = 4.5, mode 5, range 8. The ten moved the mean but hardly the median.'],
    ['Самолёты с пробоинами', 'Planes full of holes', 'В войну предлагали бронировать места, где у вернувшихся самолётов пробоины. Абрахам Вальд сказал: наоборот, где их нет — сбитые туда и получили. Спрашивай, кого нет в данных.', 'In the war it was suggested to armour planes where the returning ones had holes. Abraham Wald said the opposite: where there are none, for the lost ones were hit there. Ask who is missing from the data.'],
    ['Опрос не того, кого надо', 'Asking the wrong people', 'В 1936 году журнал опросил более двух миллионов человек и ошибся с президентом США: опрашивали в основном состоятельных. Гэллап угадал, спросив около 50 тысяч. Важнее правильно выбрать, чем много.', 'In 1936 a magazine polled over two million people and got the US president wrong: they were mostly the well-off. Gallup got it right with some 50 thousand. Choosing well beats asking many.'],
  ],
  'm8-fractional-equations': [
    ['Разбор: обгон по реке', 'Worked example: a river trip', '24 км по течению и обратно за 5 ч, течение 2 км/ч. 24/(v + 2) + 24/(v − 2) = 5 → 5v² − 48v − 20 = 0 → D = 2704 = 52², v = 10 км/ч.', '24 km downstream and back take 5 h, current 2 km/h. 24/(v + 2) + 24/(v − 2) = 5 → 5v² − 48v − 20 = 0 → D = 2704 = 52², v = 10 km/h.'],
    ['Почему появляются лишние корни', 'Why extra roots appear', 'Умножая на x − 2, мы при x = 2 умножаем на ноль, а 0 = 0 верно всегда. Так пролезает чужой. Спасает проверка знаменателя.', 'Multiplying by x − 2 means multiplying by zero at x = 2, and 0 = 0 always holds. That lets a stranger in. Checking the denominator throws it out.'],
    ['Разбор: работа вдвоём', 'Worked example: working together', 'Вдвоём 6 часов, один на 5 часов быстрее другого. 1/x + 1/(x + 5) = 1/6 → x² − 7x − 30 = 0 → x = 10. Поодиночке 10 и 15 часов.', 'Together 6 hours, one is 5 hours faster. 1/x + 1/(x + 5) = 1/6 → x² − 7x − 30 = 0 → x = 10. Alone they take 10 and 15 hours.'],
  ],
  'm8-quadrilaterals': [
    ['Семья фигур', 'The family of shapes', 'Каждый квадрат — ромб, прямоугольник и параллелограмм. Но не наоборот. Как «каждый беркут — птица».', 'Every square is a rhombus, a rectangle and a parallelogram, but not the other way round. Like “every eagle is a bird”.'],
    ['Проверка двери', 'Checking a door frame', 'Равные стороны ещё не дают прямых углов. Столяр измеряет диагонали: равны — рама прямоугольная. Это теорема в деле.', 'Equal sides do not make right angles. A joiner measures the diagonals: if equal, the frame is rectangular. A theorem at work.'],
    ['Разбор: ромб', 'Worked example: a rhombus', 'Диагонали 6 и 8. Половины 3 и 4 образуют прямоугольный треугольник: сторона 5, периметр 20, площадь 6 · 8 : 2 = 24.', 'Diagonals 6 and 8. Halves 3 and 4 make a right triangle: side 5, perimeter 20, area 6 · 8 : 2 = 24.'],
    ['Домкрат и пантограф', 'Jacks and lamps', 'Ромб меняет углы, сохраняя стороны. Поэтому ромбический домкрат поднимает машину, а параллелограмм держит лампу ровно при любом наклоне.', 'A rhombus changes its angles while its sides stay. So a scissor jack lifts a car, and a parallelogram keeps a desk lamp level at any tilt.'],
  ],
  'm8-trapezoid': [
    ['Разбор: средняя линия и диагональ', 'Worked example: midline and diagonal', 'Основания 6 и 10: средняя линия 8. Диагональ делит её на 3 и 5 — средние линии двух треугольников.', 'Bases 6 and 10: the midline is 8. A diagonal cuts it into 3 and 5, the midlines of two triangles.'],
    ['Почему плотина — трапеция', 'Why a dam is a trapezium', 'Давление воды растёт с глубиной, поэтому низ шире. Так же устроены насыпи дорог и горные арыки.', 'Water pressure grows with depth, so the base is wider. Road banks and mountain irrigation channels are built alike.'],
    ['Разбор: равнобедренная трапеция', 'Worked example: isosceles trapezium', 'Основания 4 и 10, бок 5. Опустим высоты: снизу по (10 − 4) : 2 = 3. Высота √(25 − 9) = 4, площадь 7 · 4 = 28.', 'Bases 4 and 10, sides 5. Drop heights: (10 − 4) : 2 = 3 at each end. Height √(25 − 9) = 4, area 7 · 4 = 28.'],
  ],
  'm8-areas': [
    ['Формула Герона', 'Heron’s formula', 'По трём сторонам: p — полупериметр, S = √(p(p − a)(p − b)(p − c)). Для 13, 14, 15: p = 21, S = √(21 · 8 · 7 · 6) = 84.', 'From three sides: p is half the perimeter, S = √(p(p − a)(p − b)(p − c)). For 13, 14, 15: p = 21, S = √(21 · 8 · 7 · 6) = 84.'],
    ['Разбор: участок странной формы', 'Worked example: an odd plot', 'Раздели на прямоугольники и треугольники и сложи. Или впиши в прямоугольник и вычти углы. Землемеры делают так до сих пор.', 'Split it into rectangles and triangles and add. Or box it in and subtract the corners. Surveyors still do this.'],
    ['Вершина может гулять', 'The apex may wander', 'Двигай вершину треугольника параллельно основанию: площадь не меняется, ведь основание и высота те же. Периметр при этом растёт сколько угодно.', 'Slide the apex parallel to the base: the area stays, as base and height are the same. The perimeter can grow without limit.'],
    ['Формула Пика', 'Pick’s formula', 'Многоугольник с вершинами в клеточках: S = внутренние точки + граничные : 2 − 1. Квадрат 2 × 2: 1 + 8 : 2 − 1 = 4.', 'A polygon with corners on grid points: S = inner points + border : 2 − 1. A 2 × 2 square: 1 + 8 : 2 − 1 = 4.'],
  ],
  'm8-pythagoras': [
    ['Доказательство без слов', 'A proof without words', 'В квадрат со стороной a + b положи четыре одинаковых треугольника двумя способами. В одном случае пустым остаётся c², в другом — a² и b². Значит, они равны.', 'In a square of side a + b lay four equal triangles in two ways. In one the gap is c², in the other a² and b². So they are equal.'],
    ['Глиняная табличка', 'The clay tablet', 'Вавилоняне знали тройки за тысячу с лишним лет до Пифагора: на табличке Плимптон 322 есть 119, 120, 169.', 'Babylonians knew triples over a thousand years before Pythagoras: the tablet Plimpton 322 has 119, 120, 169.'],
    ['Разбор: далеко ли горизонт', 'Worked example: how far is the horizon', 'С высоты h видно d ≈ √(2Rh). С горы 1000 м: √(2 · 6 400 000 · 1000) ≈ 113 000 м. Глаза на высоте 1,6 м видят всего на 4,5 км.', 'From height h you see d ≈ √(2Rh). From 1000 m: √(2 · 6,400,000 · 1000) ≈ 113,000 m. Eyes at 1.6 m see only 4.5 km.'],
    ['Разбор: телевизор 55 дюймов', 'Worked example: a 55-inch TV', 'Это диагональ: 140 см при сторонах 16 : 9. √(16² + 9²) ≈ 18,36, ширина 140 · 16 : 18,36 ≈ 122 см, высота 69.', 'That is the diagonal: 140 cm with sides 16 : 9. √(16² + 9²) ≈ 18.36, so the width is 140 · 16 : 18.36 ≈ 122 cm, the height 69.'],
  ],
  'm8-thales-midline': [
    ['Листок в линейку вместо линейки', 'Lined paper as a ruler', 'Чтобы разделить полоску на 5 частей, положи её наискосок между линиями тетради через 5 промежутков. Линии параллельны, и части выйдут равными.', 'To split a strip into 5, lay it slantwise across 5 gaps of lined paper. The lines are parallel, so the parts are equal.'],
    ['Разбор: ширина озера', 'Worked example: a lake’s width', 'Точки A и B по берегам. Выбери C, найди середины CA и CB, измерь между ними: 45 м. Значит, AB = 90 м.', 'A and B are on opposite shores. Pick C, find the midpoints of CA and CB, measure between them: 45 m. So AB = 90 m.'],
    ['Любой четырёхугольник прячет параллелограмм', 'A hidden parallelogram', 'Соедини середины сторон любого, даже кривого, четырёхугольника — выйдет параллелограмм. Стороны его — средние линии при диагоналях.', 'Join the midpoints of the sides of any quadrilateral, however odd, and you get a parallelogram. Its sides are midlines parallel to the diagonals.'],
  ],
  'm8-similar': [
    ['Разбор: дерево и тень', 'Worked example: tree and shadow', 'Палка 1,5 м, тень 2 м. Тень дерева 16 м. 16 : 2 = 8 раз, высота 1,5 · 8 = 12 м. Лучи Солнца параллельны, поэтому углы равны.', 'A 1.5 m stick has a 2 m shadow, the tree 16 m. 16 : 2 = 8 times, so 1.5 · 8 = 12 m. Sunbeams are parallel, so the angles match.'],
    ['Как работает камера', 'How a camera works', 'Предмет и его изображение — подобные треугольники с общей вершиной в объективе. Человек 1,8 м в 9 м, фокус 50 мм: картинка 1800 · 50 : 9000 = 10 мм.', 'Object and image are similar triangles meeting in the lens. A person 1.8 m tall at 9 m, focus 50 mm: the picture is 1800 · 50 : 9000 = 10 mm.'],
    ['Частая ошибка', 'A common mistake', 'Стороны вдвое больше — площадь в 4, а не в 2 раза. Модель машины 1 : 10 требует краски в 100 раз меньше, а весит (из того же материала) в 1000 раз меньше.', 'Sides twice as long mean 4 times the area, not 2. A 1 : 10 model car needs 100 times less paint and, in the same material, weighs 1000 times less.'],
    ['Высота в прямоугольном', 'The height to the hypotenuse', 'Она делит треугольник на два, подобных ему и друг другу. Отсюда h² = произведению отрезков гипотенузы: 4 и 9 дают h = 6.', 'It splits the triangle into two similar to it and each other. So h² is the product of the parts of the hypotenuse: 4 and 9 give h = 6.'],
  ],
  'm8-trig-acute': [
    ['Разбор: высота горы', 'Worked example: a mountain’s height', 'С 2 км вершина видна под углом 27°. tg 27° ≈ 0,51, высота 2000 · 0,51 ≈ 1020 м. Угол измерит приложение в телефоне.', 'From 2 km away the top is at 27°. tan 27° ≈ 0.51, so 2000 · 0.51 ≈ 1020 m. A phone app can measure the angle.'],
    ['Как запомнить', 'How to remember', 'Синус — «на-против», косинус — «при-лежит». Проверка: при крутом подъёме синус велик, а косинус мал.', 'SOH-CAH-TOA: sine opposite over hypotenuse, cosine adjacent over hypotenuse, tangent opposite over adjacent. Check: on a steep slope sine is large, cosine small.'],
    ['Таблица на пальцах', 'The table on your fingers', 'sin 0°, 30°, 45°, 60°, 90° — это √0/2, √1/2, √2/2, √3/2, √4/2. Косинус — то же наоборот.', 'sin 0°, 30°, 45°, 60°, 90° are √0/2, √1/2, √2/2, √3/2, √4/2. Cosine is the same backwards.'],
    ['Слово-ошибка', 'A mistranslated word', 'В Индии полухорду звали «джива», арабы записали «джиба», а переводчик прочёл «джайб» — пазуха, по-латыни sinus. Так синус стал «пазухой».', 'India called the half-chord “jiva”, Arabs wrote “jiba”, and a translator read “jaib”, a fold, in Latin sinus. So sine means “fold”.'],
  ],
  'm8-circle-angles': [
    ['Лучшее место у ворот', 'The best shooting spot', 'Все точки, откуда ворота видны под одним углом, лежат на дуге. Ближе к воротам дуга меньше, а угол больше.', 'All points from which the goal looks equally wide lie on an arc. Nearer arcs are smaller and the angle wider.'],
    ['Разбор: вписанный угол', 'Worked example: an inscribed angle', 'Дуга 80° — центральный угол 80°, вписанный 40°. Любая точка на остальной окружности видит эту дугу под 40°.', 'An 80° arc: central angle 80°, inscribed 40°. Every point on the rest of the circle sees the arc at 40°.'],
    ['Найди центр круга угольником', 'Find the centre with a set square', 'Приложи прямой угол к окружности: стороны пересекут её в концах диаметра. Два диаметра — и центр найден. Так размечают доски и трубы.', 'Put a right angle’s corner on the circle: its sides meet it at the ends of a diameter. Two diameters give the centre. Carpenters do this.'],
  ],
  'm8-inscribed-circles': [
    ['Разбор: два радиуса', 'Worked example: both radii', 'Треугольник 6, 8, 10. R = 10 : 2 = 5. r = 2S : P = 48 : 24 = 2. Формула S = p · r работает для любого треугольника.', 'Triangle 6, 8, 10. R = 10 : 2 = 5. r = 2S : P = 48 : 24 = 2. The formula S = p · r holds for any triangle.'],
    ['Где поставить колодец', 'Where to dig the well', 'На равном расстоянии от трёх сёл — центр описанной окружности. На равном расстоянии от трёх дорог — вписанной.', 'Equally far from three villages: the centre of the circumscribed circle. Equally far from three roads: the inscribed one.'],
    ['Когда центр снаружи', 'When the centre is outside', 'У остроугольного центр описанной внутри, у прямоугольного — на гипотенузе, у тупоугольного — снаружи. А центр вписанной всегда внутри.', 'For an acute triangle the circumcentre is inside, for a right one on the hypotenuse, for an obtuse one outside. The incentre is always inside.'],
  ],
  'm8-tangent-circle': [
    ['Разбор: длина касательной', 'Worked example: tangent length', 'R = 5, точка в 13 от центра. √(169 − 25) = 12. Прямой угол — у точки касания, а не у внешней точки.', 'R = 5, the point is 13 from the centre. √(169 − 25) = 12. The right angle is at the point of contact, not at the outer point.'],
    ['Искры точильного круга', 'Sparks off a grindstone', 'Они летят по касательной, потому что в этот миг скорость направлена так. Камень из пращи и грязь с колеса — тоже.', 'They fly along the tangent, for that is where the velocity points at that instant. So do a stone from a sling and mud from a wheel.'],
    ['Разбор: треугольник с вписанной окружностью', 'Worked example: tangents in a triangle', 'Стороны 7, 8, 9. Отрезки касательных x, y, z: x + y = 7, y + z = 8, x + z = 9. Сумма 12, значит, x = 4, y = 3, z = 5.', 'Sides 7, 8, 9. Tangent lengths x, y, z: x + y = 7, y + z = 8, x + z = 9. Their sum is 12, so x = 4, y = 3, z = 5.'],
  ],
  'm8-remarkable-points': [
    ['Уравновесь картон', 'Balance the cardboard', 'Вырежи треугольник, проведи две медианы и поставь точку пересечения на кончик карандаша. Не падает: это центр тяжести.', 'Cut out a triangle, draw two medians and set the crossing point on a pencil tip. It balances: it is the centre of gravity.'],
    ['Прямая Эйлера', 'Euler’s line', 'Центр тяжести, ортоцентр и центр описанной окружности всегда на одной прямой. Две тысячи лет геометры этого не замечали, пока Эйлер не доказал в 1765 году.', 'The centroid, orthocentre and circumcentre always lie on one line. Geometers missed it for two thousand years until Euler proved it in 1765.'],
    ['Разбор: медиана на части', 'Worked example: a median’s parts', 'Медиана 12: от вершины до центроида 8, до стороны 4. В координатах центроид — среднее вершин: (0; 0), (6; 0), (0; 9) → (2; 3).', 'A median of 12: 8 from vertex to centroid, 4 to the side. In coordinates the centroid is the mean of the corners: (0; 0), (6; 0), (0; 9) → (2; 3).'],
  ],
};
