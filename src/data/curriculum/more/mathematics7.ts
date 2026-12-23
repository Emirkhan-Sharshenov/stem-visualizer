import type { PointTuple } from '../types';

/* Mathematics, grade 7: worked examples, stories and common mistakes for every topic. */

export const MATHEMATICS_7_MORE: Record<string, PointTuple[]> = {
  'm7-expressions': [
    ['Фокус с датой рождения', 'A birthday trick', 'Месяц умножь на 5, прибавь 6, умножь на 4, прибавь 9, умножь на 5, прибавь день. Вычти 165 — видны месяц и день: выражение равно 100m + d + 165.', 'Month times 5, plus 6, times 4, plus 9, times 5, plus the day. Subtract 165 and you see month and day: the expression is 100m + d + 165.'],
    ['Разбор: доказать делимость', 'Worked example: prove divisibility', 'Сумма трёх чисел подряд: n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1). Всегда делится на 3. Буква проверила сразу все числа.', 'Three numbers in a row: n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1). Always divisible by 3. One letter checked every number at once.'],
    ['Один пример — не доказательство', 'An example is no proof', 'n² + n + 41 даёт простые числа при n от 0 до 39, а при n = 40 — уже 41². Сорок удач подряд ничего не доказали.', 'n² + n + 41 gives primes for n from 0 to 39, but at n = 40 it is 41². Forty lucky cases proved nothing.'],
  ],
  'm7-linear-equation': [
    ['Разбор: смешать растворы', 'Worked example: mixing solutions', 'Сколько воды долить к 200 г 15 % раствора соли, чтобы стало 10 %? Соли 30 г: 30/(200 + x) = 0,1 → 200 + x = 300 → x = 100 г.', 'How much water turns 200 g of 15 % salt solution into 10 %? There are 30 g of salt: 30/(200 + x) = 0.1 → 200 + x = 300 → x = 100 g.'],
    ['Сколько прожил Диофант', 'How long Diophantus lived', 'Задача с его надгробия: x/6 + x/12 + x/7 + 5 + x/2 + 4 = x. Слагаемые дают 75x/84 + 9 = x, откуда x = 84 года.', 'The riddle of his tomb: x/6 + x/12 + x/7 + 5 + x/2 + 4 = x. It gives 75x/84 + 9 = x, so x = 84 years.'],
    ['Частая ошибка', 'A common mistake', '5x = 2x → делим на x → 5 = 2, «корней нет»? Нет: x = 0. На выражение с x делить нельзя, оно может быть нулём. Перенеси: 3x = 0.', '5x = 2x → divide by x → 5 = 2, “no roots”? Wrong: x = 0. Never divide by something with x, it may be zero. Move it: 3x = 0.'],
  ],
  'm7-linear-function': [
    ['Разбор: какой тариф выгоднее', 'Worked example: which plan', 'Тариф А: 200 + 1x, Б: 3x. Равны при 200 + x = 3x, x = 100 минут. Говоришь меньше — бери Б, больше — А. На графике это точка пересечения.', 'Plan A: 200 + 1x, plan B: 3x. Equal when 200 + x = 3x, x = 100 minutes. Talk less, take B; more, take A. On a graph it is where the lines cross.'],
    ['Градусы Фаренгейта', 'Degrees Fahrenheit', 'F = 1,8C + 32 — прямая. Там, где F = C, выходит −40: при этой температуре обе шкалы показывают одно число.', 'F = 1.8C + 32 is a straight line. Where F = C you get −40: at that temperature both scales read the same.'],
    ['Разбор: прямая через две точки', 'Worked example: line through two points', '(1; 5) и (3; 11): k = (11 − 5) : (3 − 1) = 3. Подставим: 5 = 3 · 1 + b, b = 2. Ответ y = 3x + 2.', '(1; 5) and (3; 11): k = (11 − 5) : (3 − 1) = 3. Substitute: 5 = 3 · 1 + b, b = 2. So y = 3x + 2.'],
    ['Уклон дороги', 'A road’s slope', 'Знак «12 %» на перевале — это k = 0,12: на 100 м пути вперёд дорога поднимается на 12 м.', 'The “12 %” sign on a mountain pass is k = 0.12: for every 100 m forward the road climbs 12 m.'],
  ],
  'm7-powers': [
    ['Разбор: что больше', 'Worked example: which is larger', '2³⁰ или 3²⁰? 2³⁰ = (2³)¹⁰ = 8¹⁰, 3²⁰ = (3²)¹⁰ = 9¹⁰. Второе больше. Приводи к одному показателю.', '2³⁰ or 3²⁰? 2³⁰ = (2³)¹⁰ = 8¹⁰, 3²⁰ = (3²)¹⁰ = 9¹⁰. The second. Bring them to one exponent.'],
    ['Бумага до Луны', 'Paper to the Moon', 'Лист 0,1 мм сложить 42 раза: 2⁴² ≈ 4,4 · 10¹² слоёв, толщина 440 000 км — дальше Луны. На деле столько не согнёшь, но степень такова.', 'Fold a 0.1 mm sheet 42 times: 2⁴² ≈ 4.4 · 10¹² layers, 440,000 km thick, past the Moon. You cannot really do it, but such is the power.'],
    ['Частая ошибка', 'A common mistake', '2³ · 2⁴ = 2⁷, а не 4⁷ и не 2¹². А 2³ + 2⁴ свойством не сложить: это просто 8 + 16 = 24.', '2³ · 2⁴ = 2⁷, not 4⁷ or 2¹². And 2³ + 2⁴ has no rule: it is just 8 + 16 = 24.'],
    ['Последняя цифра', 'The last digit', 'На что кончается 7¹⁰⁰? Последние цифры 7, 9, 3, 1 повторяются по четыре. 100 делится на 4 — ответ 1.', 'What does 7¹⁰⁰ end in? Last digits go 7, 9, 3, 1 in fours. 100 divides by 4, so the answer is 1.'],
  ],
  'm7-polynomials': [
    ['Умножение как площадь', 'Multiplying as area', '(a + 2)(b + 3) — площадь прямоугольника из четырёх комнат: ab, 3a, 2b и 6. Поэтому каждый член умножают на каждый.', '(a + 2)(b + 3) is the area of a rectangle with four rooms: ab, 3a, 2b and 6. That is why every term meets every other.'],
    ['Разбор: быстрый счёт', 'Worked example: quick sums', '23 · 14 = (20 + 3)(10 + 4) = 200 + 80 + 30 + 12 = 322. Столбик делает то же самое, только прячет.', '23 · 14 = (20 + 3)(10 + 4) = 200 + 80 + 30 + 12 = 322. Long multiplication does the same but hides it.'],
    ['Частая ошибка', 'A common mistake', '5a − (2a − 3) = 3a + 3, а не 3a − 3. Минус перед скобкой меняет знак у каждого члена.', '5a − (2a − 3) = 3a + 3, not 3a − 3. The minus flips every sign in the bracket.'],
    ['Числа — это тоже многочлены', 'Numbers are polynomials too', '352 = 3x² + 5x + 2 при x = 10. Поэтому сложение столбиком и приведение подобных — одно и то же.', '352 = 3x² + 5x + 2 at x = 10. So adding in columns and collecting like terms are one and the same.'],
  ],
  'm7-short-mult': [
    ['Частая ошибка', 'A common mistake', '(a + b)² ≠ a² + b². Проверь: (3 + 4)² = 49, а 9 + 16 = 25. Потеряно 2ab = 24.', '(a + b)² ≠ a² + b². Check: (3 + 4)² = 49 but 9 + 16 = 25. The missing part is 2ab = 24.'],
    ['Квадраты на 5 в уме', 'Squaring numbers ending in 5', '65²: 6 · 7 = 42, приписываем 25 — 4225. Почему: (10a + 5)² = 100a(a + 1) + 25.', '65²: 6 · 7 = 42, write 25 after it: 4225. Why: (10a + 5)² = 100a(a + 1) + 25.'],
    ['Квадрат суммы на картинке', 'See the square', 'Нарисуй квадрат со стороной a + b и раздели линиями: внутри квадрат a², квадрат b² и два прямоугольника ab. Формула видна без вычислений.', 'Draw a square of side a + b and split it: inside are a², b² and two rectangles ab. The formula shows without any sums.'],
    ['Разбор: выделить полный квадрат', 'Worked example: complete the square', 'x² − 6x + 10 = (x − 3)² + 1. Квадрат не меньше нуля, значит, наименьшее значение 1 при x = 3.', 'x² − 6x + 10 = (x − 3)² + 1. A square is never below zero, so the least value is 1 at x = 3.'],
  ],
  'm7-systems': [
    ['Куры и кролики', 'Hens and rabbits', '35 голов, 94 ноги. x + y = 35, 2x + 4y = 94. Из второго минус два первых: 2y = 24, y = 12 кроликов, 23 курицы. Этой китайской задаче полторы тысячи лет.', '35 heads, 94 legs. x + y = 35, 2x + 4y = 94. Subtract twice the first: 2y = 24, y = 12 rabbits, 23 hens. This Chinese puzzle is some fifteen hundred years old.'],
    ['Разбор: сложение с подготовкой', 'Worked example: prepare, then add', '{3x + 2y = 16; 5x − y = 5}. Второе умножим на 2 и сложим: 13x = 26, x = 2, y = 5. Проверка: 6 + 10 = 16.', '{3x + 2y = 16; 5x − y = 5}. Double the second and add: 13x = 26, x = 2, y = 5. Check: 6 + 10 = 16.'],
    ['Разбор: лодка и течение', 'Worked example: boat and current', '60 км по течению за 3 ч, обратно за 5. v + u = 20, v − u = 12. Лодка 16, течение 4 км/ч.', '60 km downstream in 3 h, back in 5. v + u = 20, v − u = 12. The boat does 16, the current 4 km/h.'],
    ['Телефон решает систему', 'Your phone solves systems', 'Спутники GPS сообщают время, и телефон составляет четыре уравнения с четырьмя неизвестными: три координаты и ошибка своих часов.', 'GPS satellites send the time and the phone sets up four equations in four unknowns: three coordinates and its own clock error.'],
  ],
  'm7-monomials': [
    ['Разбор: стандартный вид', 'Worked example: standard form', '−2a²b · 3ab³ · (−1/2 a) = 3a⁴b⁴. Числа: −2 · 3 · (−1/2) = 3. Буквы: a² · a · a = a⁴, b · b³ = b⁴. Степень 8.', '−2a²b · 3ab³ · (−1/2 a) = 3a⁴b⁴. Numbers: −2 · 3 · (−1/2) = 3. Letters: a² · a · a = a⁴, b · b³ = b⁴. Degree 8.'],
    ['Частая ошибка', 'A common mistake', '(3x²)³ = 27x⁶, а не 3x⁶ и не 27x⁵. В куб возводится и число, а показатели умножаются.', '(3x²)³ = 27x⁶, not 3x⁶ or 27x⁵. The number is cubed too, and exponents multiply.'],
    ['Одночлены вокруг нас', 'Monomials around us', 'Площадь круга πr², кинетическая энергия ½mv², объём куба a³ — физика и геометрия говорят одночленами.', 'The area of a circle πr², kinetic energy ½mv², the volume of a cube a³: physics and geometry speak in monomials.'],
  ],
  'm7-factoring': [
    ['Разбор: решить через множители', 'Worked example: solve by factoring', 'x³ − 4x² + 4x = 0 → x(x − 2)² = 0 → x = 0 или 2. Произведение равно нулю, когда равен нулю хотя бы один множитель.', 'x³ − 4x² + 4x = 0 → x(x − 2)² = 0 → x = 0 or 2. A product is zero when at least one factor is.'],
    ['Порядок действий', 'What to try first', 'Сначала общий множитель, потом формула, потом группировка. 2x² − 50 = 2(x² − 25) = 2(x − 5)(x + 5).', 'First a common factor, then a formula, then grouping. 2x² − 50 = 2(x² − 25) = 2(x − 5)(x + 5).'],
    ['Быстрый счёт', 'Quick sums', '87² − 13² = (87 − 13)(87 + 13) = 74 · 100 = 7400. Множители сделали трудное лёгким.', '87² − 13² = (87 − 13)(87 + 13) = 74 · 100 = 7400. Factors made it easy.'],
    ['Проверь себя', 'Check yourself', 'Перемножь скобки обратно или подставь x = 1: x² − x − 6 = −6 и (1 − 3)(1 + 2) = −6. Совпало.', 'Multiply back or put x = 1: x² − x − 6 = −6 and (1 − 3)(1 + 2) = −6. They match.'],
  ],
  'm7-function-concept': [
    ['Автомат с напитками', 'A vending machine', 'Нажал кнопку — получил один и тот же напиток. Это функция. Если кнопка выдаёт то чай, то сок — уже нет. А две кнопки с чаем — можно.', 'Press a button, get the same drink every time: a function. If one button gives now tea, now juice, it is not. Two buttons for tea are fine.'],
    ['Разбор: функция или нет', 'Worked example: function or not', 'y = x² — да. Окружность — нет: одному x отвечают два y. «Ученик → его рост» — да. «Рост → ученик» — нет.', 'y = x²: yes. A circle: no, one x has two y’s. “Pupil → height”: yes. “Height → pupil”: no.'],
    ['Разбор: область определения', 'Worked example: the domain', 'y = √(x − 2) / (x − 5): нужно x ≥ 2 и x ≠ 5. Ищи два запрета: деление на ноль и корень из отрицательного.', 'y = √(x − 2) / (x − 5) needs x ≥ 2 and x ≠ 5. Look for two bans: dividing by zero and the root of a negative.'],
  ],
  'm7-geo-angles': [
    ['Разбор: углы при пересечении', 'Worked example: crossing lines', 'Один из углов на 40° больше другого. Они смежные: x + x + 40 = 180, x = 70. Углы 70°, 110°, 70°, 110°.', 'One angle is 40° larger than another. They are adjacent: x + x + 40 = 180, x = 70. The angles are 70°, 110°, 70°, 110°.'],
    ['Почему вертикальные равны', 'Why vertical angles are equal', 'Угол 1 + угол 2 = 180° и угол 3 + угол 2 = 180°. Значит, угол 1 = угол 3. Две строчки — и доказано для любых прямых.', 'Angle 1 + angle 2 = 180° and angle 3 + angle 2 = 180°. So angle 1 = angle 3. Two lines prove it for all.'],
    ['Ножницы', 'Scissors', 'Раскрой ножницы: угол между ручками равен углу между лезвиями. Это вертикальные углы в твоей руке.', 'Open a pair of scissors: the angle between the handles equals the angle between the blades. Vertical angles in your hand.'],
  ],
  'm7-triangle-equality': [
    ['Частая ошибка', 'A common mistake', 'По трём углам треугольники не равны: бывают большой и маленький с одними углами. А «две стороны и угол не между ними» могут дать два разных треугольника.', 'Three angles do not make triangles equal: a big and a small one can share them. And “two sides and an angle not between them” may give two different triangles.'],
    ['Измерить реку, не переходя', 'Measure a river from one bank', 'Говорят, Фалес делал так: отметь на берегу точку, отложи равный отрезок и построй такой же треугольник на своей стороне. Ширина реки окажется у тебя под ногами.', 'Thales is said to have done it so: mark a point, step off an equal length and build the same triangle on your side. The river’s width lies at your feet.'],
    ['Разбор: доказательство', 'Worked example: a proof', 'AB и CD пересекаются в O, AO = OB, CO = OD. Углы AOC и BOD вертикальные. Треугольники равны по первому признаку, значит, AC = BD.', 'AB and CD cross at O, AO = OB, CO = OD. Angles AOC and BOD are vertical. The triangles are equal by the first test, so AC = BD.'],
  ],
  'm7-isosceles': [
    ['Разбор: углы', 'Worked example: angles', 'Угол при вершине 40°: при основании (180 − 40) : 2 = 70°. Если дан угол 40° без уточнения, разбери два случая: 40, 70, 70 или 40, 40, 100.', 'Apex angle 40°: base angles (180 − 40) : 2 = 70°. If a 40° angle is given without saying which, take two cases: 40, 70, 70 or 40, 40, 100.'],
    ['Плотницкий уровень', 'The builder’s level', 'Равнобедренная рамка с отвесом из вершины: если нить идёт через середину основания, оно горизонтально. Так строили тысячи лет.', 'An isosceles frame with a plumb line: if it crosses the middle of the base, the base is level. People built this way for thousands of years.'],
    ['Ослиный мост', 'The bridge of asses', 'Так в средние века звали теорему о равных углах при основании: на ней «застревали» слабые ученики. Самое короткое доказательство — сравнить треугольник с его отражением.', 'The Middle Ages gave this name to the theorem on equal base angles, where weak pupils got stuck. The shortest proof compares the triangle with its mirror image.'],
  ],
  'm7-parallel': [
    ['Аксиома, которую доказывали 2000 лет', 'Two thousand years on one axiom', 'Её пытались вывести из других, а Лобачевский и Бойяи отказались от неё — и получили новую геометрию без противоречий. Она пригодилась Эйнштейну.', 'People tried to derive it from the others; Lobachevsky and Bolyai dropped it and got a new geometry free of contradictions. Curved geometries later served Einstein.'],
    ['Разбор: угол между прямыми', 'Worked example: find the angle', 'a ∥ b, односторонние углы x и 3x − 20. x + 3x − 20 = 180, x = 50°, второй 130°.', 'a ∥ b, same-side angles x and 3x − 20. x + 3x − 20 = 180, x = 50°, the other 130°.'],
    ['Кажутся кривыми', 'They look bent', 'Наклонные штрихи заставляют глаз видеть параллельные прямые изогнутыми. Поэтому в геометрии доказывают, а не «видно по рисунку».', 'Slanted strokes make the eye see parallel lines as bent. That is why geometry proves things instead of “it shows in the picture”.'],
  ],
  'm7-angle-sum': [
    ['Доказательство в одну линию', 'A one-line proof', 'Проведи через вершину прямую, параллельную основанию. Два угла основания «переедут» наверх как накрест лежащие и вместе с третьим составят 180°.', 'Draw a line through the apex parallel to the base. The base angles move up as alternate angles and with the third make 180°.'],
    ['Треугольник на глобусе', 'A triangle on a globe', 'От полюса спустись по двум меридианам через 90° до экватора: все три угла прямые, сумма 270°. На сфере другие законы.', 'From the pole go down two meridians 90° apart to the equator: all three angles are right, sum 270°. A sphere has other laws.'],
    ['Разбор: внешний угол', 'Worked example: the exterior angle', 'Внешний угол 120°, один из дальних внутренних 50°. Другой: 120 − 50 = 70°, третий: 60°.', 'An exterior angle is 120°, one remote interior is 50°. The other is 120 − 50 = 70°, the third 60°.'],
  ],
  'm7-right-triangle': [
    ['Почему против 30° половина', 'Why 30° gives a half', 'Отрази треугольник с углами 30 и 60 через длинный катет — получится равносторонний. Маленький катет — половина его стороны.', 'Reflect a 30–60 triangle in its long leg and you get an equilateral one. The short leg is half its side.'],
    ['Разбор: пандус', 'Worked example: a ramp', 'Ступенька 0,6 м, угол пандуса 30°. Длина 0,6 · 2 = 1,2 м. Но для коляски это слишком круто: по нормам уклон намного меньше, около 5°.', 'A 0.6 m step with a 30° ramp: the length is 0.6 · 2 = 1.2 m. But that is too steep for a wheelchair: norms ask for about 5°.'],
    ['Лестница у стены', 'A ladder at the wall', 'Самый безопасный угол — около 75°: отставь низ на четверть длины. Круче — опрокинешься, положе — низ поедет.', 'The safest angle is about 75°: set the foot a quarter of the length away. Steeper you tip back, flatter the foot slides.'],
  ],
  'm7-triangle-inequality': [
    ['Разбор: какой может быть третья', 'Worked example: the third side', 'Стороны 5 и 9. Третья больше 9 − 5 = 4 и меньше 9 + 5 = 14. В равнобедренном: 5, 5, 9 (5 + 5 > 9) и 5, 9, 9 — оба бывают.', 'Sides 5 and 9. The third is over 9 − 5 = 4 and under 9 + 5 = 14. Isosceles: 5, 5, 9 (5 + 5 > 9) and 5, 9, 9 both exist.'],
    ['Задача Герона', 'Heron’s problem', 'Из дома к реке за водой и к костру: где подойти к берегу? Отрази костёр в реке и проведи прямую. Так же отражается свет: он выбирает кратчайший путь.', 'From home to the river and on to the campfire: where to reach the bank? Reflect the fire in the river and draw a straight line. Light reflects the same way, by the shortest path.'],
    ['Тропинка через газон', 'The path across the lawn', 'Люди протаптывают её, потому что одна сторона короче суммы двух. Умные архитекторы сначала смотрят, где ходят, а потом кладут плитку.', 'People wear it because one side is shorter than the other two together. Wise architects watch where people walk, then lay the paving.'],
  ],
  'm7-circle-construct': [
    ['Разбор: биссектриса', 'Worked example: a bisector', 'Дуга из вершины отметит на сторонах A и B. Две равные дуги из A и B встретятся в C. Луч из вершины в C делит угол пополам: треугольники равны по трём сторонам.', 'An arc from the vertex marks A and B. Equal arcs from A and B meet at C. The ray to C halves the angle: the triangles match by three sides.'],
    ['Что построить нельзя', 'What cannot be built', 'Две тысячи лет искали, как циркулем и линейкой разделить любой угол натрое и построить квадрат, равный кругу. В XIX веке доказали: невозможно.', 'For two thousand years people tried to trisect any angle and to square the circle with compass and ruler. The 19th century proved it impossible.'],
    ['Почему люк круглый', 'Why manhole covers are round', 'Ширина круга одинакова во всех направлениях, поэтому крышка не провалится. Квадратная провалилась бы по диагонали.', 'A circle is equally wide in every direction, so the lid cannot fall in. A square one could drop along the diagonal.'],
    ['Шестиугольник за минуту', 'A hexagon in a minute', 'Не меняя раствора циркуля, отложи радиус по окружности: ровно 6 раз. Соедини точки — правильный шестиугольник.', 'Keep the compass at the radius and step round the circle: exactly 6 times. Join the points for a regular hexagon.'],
  ],
};
