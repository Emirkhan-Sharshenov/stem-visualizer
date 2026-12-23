import type { PointTuple } from '../types';

/* Mathematics, grade 9: worked examples, stories and common mistakes for every topic. */

export const MATHEMATICS_9_MORE: Record<string, PointTuple[]> = {
  'm9-function': [
    ['Разбор: прочитай график', 'Worked example: read the graph', 'Температура за день: в 4 ч минимум −3, в 9 ч ноль, в 15 ч максимум 8. Возрастает на [4; 15], положительна после 9. Свойства функции — это рассказ о дне.', 'Temperature over a day: minimum −3 at 4 h, zero at 9 h, maximum 8 at 15 h. Rising on [4; 15], positive after 9. Properties of a function tell the story of the day.'],
    ['Чётная и нечётная', 'Even and odd', 'f(−x) = f(x) — график симметричен оси y (x²). f(−x) = −f(x) — симметричен началу координат (x³). Большинство функций ни те, ни другие: x² + x.', 'f(−x) = f(x): symmetric about the y axis (x²). f(−x) = −f(x): symmetric about the origin (x³). Most are neither: x² + x.'],
    ['Частая ошибка', 'A common mistake', 'f(x + 3) сдвигает график влево, а не вправо: прежнее значение теперь достигается на 3 раньше. Проверь вершину: (x + 3)² = 0 при x = −3.', 'f(x + 3) moves the graph left, not right: the old value now comes 3 earlier. Check the vertex: (x + 3)² = 0 at x = −3.'],
  ],
  'm9-quadratic-function': [
    ['Разбор: выгодная цена', 'Worked example: the best price', 'При цене p покупают 100 − p штук. Выручка p(100 − p) — парабола ветвями вниз, вершина p = 50. Выручка 2500.', 'At price p, 100 − p items sell. Income p(100 − p) is a downward parabola with vertex p = 50. Income 2500.'],
    ['Почему тарелка параболическая', 'Why dishes are parabolic', 'Все лучи, параллельные оси, отражаются в одну точку — фокус. Там стоит приёмник. А в фаре наоборот: лампа в фокусе, луч ровный.', 'All rays parallel to the axis reflect to one point, the focus, where the receiver sits. In a headlight it is the reverse: the lamp at the focus, a straight beam.'],
    ['Разбор: построить за минуту', 'Worked example: a sketch in a minute', 'y = x² − 4x + 3. Вершина x = 2, y = −1. Нули 1 и 3. При x = 0 y = 3, симметрично x = 4. Пять точек — график готов.', 'y = x² − 4x + 3. Vertex x = 2, y = −1. Zeros 1 and 3. At x = 0 y = 3, and by symmetry at x = 4. Five points and it is done.'],
  ],
  'm9-quadratic-inequality': [
    ['Разбор: дробь', 'Worked example: a fraction', '(x − 1)/(x + 2) ≥ 0. Нули 1 и −2, на прямой знаки + − +. Ответ x < −2 или x ≥ 1. Минус два выколота всегда: там деление на ноль.', '(x − 1)/(x + 2) ≥ 0. Marks at 1 and −2, signs + − +. The answer is x < −2 or x ≥ 1. Minus two is always excluded: division by zero.'],
    ['Чётная степень не меняет знак', 'Even powers keep the sign', '(x − 1)²(x − 4) < 0: у точки 1 знак не меняется. Ответ x < 4, кроме x = 1. Чередовать знаки вслепую нельзя.', '(x − 1)²(x − 4) < 0: the sign does not change at 1. The answer is x < 4 except x = 1. Do not alternate signs blindly.'],
    ['Частая ошибка', 'A common mistake', 'x² > 9 — это не x > 3, а x < −3 или x > 3. И x² < 9 — это −3 < x < 3. Нарисуй параболу.', 'x² > 9 is not x > 3 but x < −3 or x > 3. And x² < 9 means −3 < x < 3. Draw the parabola.'],
  ],
  'm9-systems-nonlinear': [
    ['Разбор: участок', 'Worked example: a plot', 'Периметр 34, диагональ 13. x + y = 17, x² + y² = 169. 2xy = 289 − 169 = 120, xy = 60: стороны 5 и 12.', 'Perimeter 34, diagonal 13. x + y = 17, x² + y² = 169. 2xy = 289 − 169 = 120, xy = 60: sides 5 and 12.'],
    ['Сначала нарисуй', 'Draw first', 'x² + y² = 25 и y = x + 1: окружность и прямая, две точки (3; 4) и (−4; −3). Рисунок сразу скажет, сколько ответов ждать.', 'x² + y² = 25 and y = x + 1: a circle and a line, two points (3; 4) and (−4; −3). A sketch tells how many answers to expect.'],
    ['Где упадёт метеорит', 'Where a meteorite fell', 'Три станции знают расстояние до вспышки — это три окружности. Их общая точка и есть место. Так же находят очаг землетрясения.', 'Three stations know the distance to a flash: three circles. Their common point is the place. Earthquake centres are found the same way.'],
  ],
  'm9-graph-transform': [
    ['Разбор: по шагам', 'Worked example: step by step', 'y = −2(x − 1)² + 3: парабола x² вправо на 1, растянуть в 2, перевернуть, вверх на 3. Вершина (1; 3), ветви вниз.', 'y = −2(x − 1)² + 3: take x², right 1, stretch by 2, flip, up 3. Vertex (1; 3), opening down.'],
    ['Громкость и высота звука', 'Loudness and pitch', 'y = 2f(x) — громче, y = f(2x) — выше: волна сжата вдвое. Звуковой редактор работает этими преобразованиями.', 'y = 2f(x) is louder, y = f(2x) higher: the wave is squeezed in two. Sound editors work with these moves.'],
    ['Частая ошибка', 'A common mistake', 'f(2x) сжимает график вдвое, а не растягивает. И порядок важен: сначала растянуть, потом сдвинуть — не то же, что наоборот.', 'f(2x) squeezes the graph, it does not stretch it. And order matters: stretch then shift is not shift then stretch.'],
  ],
  'm9-ineq-two-vars': [
    ['Разбор: проверочная точка', 'Worked example: a test point', '2x − y < 4: рисуем прямую y = 2x − 4 и подставляем (0; 0): 0 < 4 верно, значит, берём сторону с началом координат.', '2x − y < 4: draw y = 2x − 4 and try (0; 0): 0 < 4 is true, so take the side with the origin.'],
    ['Что печь пекарю', 'What should the baker bake', 'Мука и время ограничивают хлеб и пироги неравенствами, и решения образуют многоугольник. Наибольшая прибыль всегда в его вершине. За эту идею дали Нобелевскую премию Канторовичу.', 'Flour and time limit bread and pies by inequalities, and the options form a polygon. The best profit is always at a corner. Kantorovich won a Nobel Prize for this idea.'],
    ['Рисунок из неравенств', 'Drawing with inequalities', 'x² + y² ≤ 25 и y ≥ 0 — полукруг. Добавь ещё пару неравенств — получишь лицо или логотип. Так фигуры задают в графике.', 'x² + y² ≤ 25 and y ≥ 0: a half-disc. Add a few more and you get a face or a logo. Computer graphics define shapes this way.'],
  ],
  'm9-biquadratic': [
    ['Разбор: полностью', 'Worked example: in full', 'x⁴ − 13x² + 36 = 0, t = x²: t² − 13t + 36 = 0 → 4 и 9. x = ±2, ±3. Четыре корня.', 'x⁴ − 13x² + 36 = 0, t = x²: t² − 13t + 36 = 0 → 4 and 9. x = ±2, ±3. Four roots.'],
    ['Дуэль за кубическое уравнение', 'A duel over cubics', 'В 1535 году Тарталья победил на математическом поединке: умел решать кубические. Кардано выведал секрет под клятвой и напечатал. А для пятой степени Абель доказал: общей формулы нет.', 'In 1535 Tartaglia won a mathematical contest by solving cubics. Cardano got the secret under oath and published it. For the fifth degree Abel proved that no general formula exists.'],
    ['Разбор: другая замена', 'Worked example: another substitution', '(x² + x)² − 8(x² + x) + 12 = 0. t = x² + x: t = 2 или 6. x² + x − 2 = 0 → 1, −2; x² + x − 6 = 0 → 2, −3.', '(x² + x)² − 8(x² + x) + 12 = 0. t = x² + x: t = 2 or 6. x² + x − 2 = 0 → 1, −2; x² + x − 6 = 0 → 2, −3.'],
  ],
  'm9-arithmetic': [
    ['Разбор: сколько мест в театре', 'Worked example: theatre seats', 'В первом ряду 20 мест, в каждом следующем на 2 больше, рядов 15. a₁₅ = 20 + 28 = 48, S = (20 + 48) · 15 : 2 = 510.', 'The first row has 20 seats, each next 2 more, 15 rows. a₁₅ = 20 + 28 = 48, S = (20 + 48) · 15 : 2 = 510.'],
    ['Частая ошибка', 'A common mistake', 'До n-го члена не n шагов, а n − 1: до пятого этажа поднимаются на четыре пролёта.', 'The nth term is n − 1 steps away, not n: the fifth floor is four flights up from the first.'],
    ['Падение и нечётные числа', 'Falling and odd numbers', 'За секунды падения тело проходит 5, 15, 25, 35 м: 1 : 3 : 5 : 7. Это заметил Галилей. А сумма первых n нечётных равна n².', 'Second by second a falling body covers 5, 15, 25, 35 m: 1 : 3 : 5 : 7. Galileo noticed it. And the first n odd numbers add up to n².'],
  ],
  'm9-geometric': [
    ['Почему пирамида рушится', 'Why pyramid schemes collapse', 'Каждый приводит шестерых: 6, 36, 216… На 13-м шаге нужно 6¹³ ≈ 13 миллиардов человек — больше, чем живёт на Земле.', 'Each brings six: 6, 36, 216… Step 13 needs 6¹³ ≈ 13 billion people, more than live on Earth.'],
    ['Разбор: вклад', 'Worked example: savings', '10 000 под 12 % годовых с процентами на проценты. Через 6 лет 10 000 · 1,12⁶ ≈ 19 738. Правило 72: 72 : 12 = 6 лет до удвоения.', '10,000 at 12 % a year, compounded. In 6 years 10,000 · 1.12⁶ ≈ 19,738. Rule of 72: 72 : 12 = 6 years to double.'],
    ['Ахиллес и черепаха', 'Achilles and the tortoise', 'Зенон: пока догонит, она отойдёт, и так без конца. Но 10 + 1 + 0,1 + … = 10 : (1 − 0,1) = 11,1… м. Бесконечно много шагов, а сумма конечна.', 'Zeno: by the time he gets there she has moved on, for ever. But 10 + 1 + 0.1 + … = 10 : (1 − 0.1) = 11.1… m. Endless steps, finite sum.'],
    ['Разбор: 0,777… в дробь', 'Worked example: 0.777…', '0,7 + 0,07 + … : b = 0,7, q = 0,1. S = 0,7 : 0,9 = 7/9. Так же 0,999… = 1 — ровно, а не почти.', '0.7 + 0.07 + … : b = 0.7, q = 0.1. S = 0.7 : 0.9 = 7/9. Likewise 0.999… = 1 exactly, not nearly.'],
  ],
  'm9-combinatorics': [
    ['Колода, которой ещё не было', 'A deck never seen before', '52 карты можно разложить 52! ≈ 8 · 10⁶⁷ способами. Хорошо перетасованная колода почти наверняка лежит так впервые в истории.', '52 cards can be ordered in 52! ≈ 8 · 10⁶⁷ ways. A well-shuffled deck is almost certainly in an order never seen before.'],
    ['Разбор: порядок важен?', 'Worked example: does order matter?', 'Староста и заместитель из 25: 25 · 24 = 600. Двое дежурных: 600 : 2 = 300. Спроси: поменяю местами — что-то изменится?', 'A leader and a deputy from 25: 25 · 24 = 600. Two on duty: 600 : 2 = 300. Ask: if I swap them, does anything change?'],
    ['Крепкий ли пароль', 'How strong is a password', '4 цифры — 10 000 вариантов. 8 букв и цифр (62 знака) — 62⁸ ≈ 2 · 10¹⁴. 12 знаков — в 15 миллионов раз больше. Длина сильнее хитрости.', '4 digits: 10,000 options. 8 letters and digits (62 signs): 62⁸ ≈ 2 · 10¹⁴. 12 signs: 15 million times more. Length beats cunning.'],
  ],
  'm9-probability': [
    ['Парадокс дней рождения', 'The birthday paradox', 'В группе из 23 человек шанс, что у двоих совпадёт день рождения, больше половины. Ведь пар целых 253. В классе из 30 — 71 %.', 'Among 23 people the chance that two share a birthday is over a half, for there are 253 pairs. In a class of 30 it is 71 %.'],
    ['Разбор: хотя бы один', 'Worked example: at least one', 'Три броска кубика: хотя бы одна шестёрка? Проще наоборот: 1 − (5/6)³ = 1 − 125/216 = 91/216 ≈ 42 %.', 'Three dice throws: at least one six? Go the other way: 1 − (5/6)³ = 1 − 125/216 = 91/216 ≈ 42 %.'],
    ['Ошибка игрока', 'The gambler’s fallacy', 'Пять орлов подряд — теперь «должна» решка? Нет, снова 1/2: у монеты нет памяти. На этой ошибке зарабатывают казино.', 'Five heads in a row, so tails is “due”? No, it is 1/2 again: a coin has no memory. Casinos live off this mistake.'],
    ['Три двери', 'Three doors', 'За одной приз. Ты выбрал, ведущий открыл пустую из других и предлагает сменить. Меняй: шанс вырастет с 1/3 до 2/3.', 'One hides a prize. You pick, the host opens an empty one of the others and offers a swap. Take it: the chance goes from 1/3 to 2/3.'],
  ],
  'm9-statistics': [
    ['Разбор: дисперсия', 'Worked example: variance', 'Числа 2, 4, 6. Среднее 4, отклонения −2, 0, 2, квадраты 4, 0, 4. Дисперсия 8 : 3 ≈ 2,7. У 3, 4, 5 среднее то же, а дисперсия 0,7: разброс меньше.', 'Numbers 2, 4, 6. Mean 4, deviations −2, 0, 2, squares 4, 0, 4. Variance 8 : 3 ≈ 2.7. For 3, 4, 5 the mean is the same, the variance 0.7: less spread.'],
    ['Связь — ещё не причина', 'Correlation is not cause', 'Летом растут и продажи мороженого, и число утонувших. Мороженое не виновато: причина — жара. Ищи третий фактор.', 'In summer both ice cream sales and drownings rise. Ice cream is not to blame: the cause is heat. Look for a third factor.'],
    ['Четыре набора с одинаковыми числами', 'Four sets, same numbers', 'У «квартета Энскомба» средние, дисперсии и линия тренда совпадают, а графики совсем разные. Сначала нарисуй данные, потом считай.', 'Anscombe’s quartet has four sets with the same means, variances and trend line but utterly different plots. Draw the data first, then calculate.'],
  ],
  'm9-vectors': [
    ['Разбор: лодка через реку', 'Worked example: crossing a river', 'Лодка 4 м/с поперёк, течение 3 м/с. Скорость √(16 + 9) = 5 м/с, но к другому берегу приближает только 4. Реку 200 м пересечёт за 50 с, снесёт на 150 м.', 'A boat at 4 m/s across, current 3 m/s. Speed √(16 + 9) = 5 m/s, but only 4 brings the far bank nearer. A 200 m river takes 50 s with a 150 m drift.'],
    ['Сумма сил может быть нулём', 'Forces can cancel', 'Три друга тянут верёвки под 120° с равной силой, и узел стоит. 5 + 5 может быть и 10, и 0: решает направление.', 'Three friends pull ropes at 120° equally hard and the knot stays. 5 + 5 may be 10 or 0: direction decides.'],
    ['Как бежит герой игры', 'How a game hero runs', 'Каждый кадр: новое положение = старое + скорость · время. Если нажать вверх и вправо, вектор делят на его длину, иначе по диагонали герой бежал бы в 1,4 раза быстрее.', 'Each frame: new position = old + velocity · time. With up and right pressed the vector is divided by its length, or the hero would run 1.4 times faster diagonally.'],
  ],
  'm9-coordinates': [
    ['Разбор: какой треугольник', 'Worked example: what triangle', 'A(0; 0), B(4; 3), C(1; 7). AB = 5, BC = √(9 + 16) = 5, AC = √50. 25 + 25 = 50: прямоугольный и равнобедренный.', 'A(0; 0), B(4; 3), C(1; 7). AB = 5, BC = √(9 + 16) = 5, AC = √50. 25 + 25 = 50: right-angled and isosceles.'],
    ['Разбор: найти центр', 'Worked example: find the centre', 'x² + y² − 6x + 4y − 12 = 0 → (x − 3)² + (y + 2)² = 25. Центр (3; −2), радиус 5.', 'x² + y² − 6x + 4y − 12 = 0 → (x − 3)² + (y + 2)² = 25. Centre (3; −2), radius 5.'],
    ['Геометрия стала алгеброй', 'Geometry became algebra', 'Книга Декарта 1637 года соединила две науки. Теперь «окружность» — это уравнение, и компьютер может её нарисовать.', 'Descartes’ book of 1637 joined two sciences. Now a “circle” is an equation and a computer can draw it.'],
  ],
  'm9-sine-cosine-law': [
    ['Разбор: обойти болото', 'Worked example: round the swamp', 'Прошёл 5 км, повернул, прошёл 8 км; угол между отрезками 60°. Напрямик: √(25 + 64 − 2 · 40 · 0,5) = √49 = 7 км.', 'You walk 5 km, turn and walk 8; the angle between is 60°. Straight across: √(25 + 64 − 2 · 40 · 0.5) = √49 = 7 km.'],
    ['Как измеряли страны', 'How countries were measured', 'Измерь одну базу и углы — остальное даст теорема синусов. Цепочкой треугольников Струве измерил дугу в 2800 км от Норвегии до Чёрного моря.', 'Measure one baseline and the angles; the law of sines does the rest. With a chain of triangles Struve measured an arc of 2800 km from Norway to the Black Sea.'],
    ['Какую теорему брать', 'Which law to use', 'Две стороны и угол между ними или три стороны — косинусов. Сторона и два угла — синусов. Дан угол против стороны — проверь, не два ли ответа.', 'Two sides and the angle between, or three sides: cosines. A side and two angles: sines. An angle opposite a given side: check for two answers.'],
  ],
  'm9-regular-polygons': [
    ['Почему соты шестиугольные', 'Why honeycombs are hexagons', 'Без щелей плоскость заполняют только правильные треугольники, квадраты и шестиугольники. У шестиугольника на ту же площадь меньше всего стенок — меньше воска.', 'Only equilateral triangles, squares and hexagons tile the plane without gaps. For the same area the hexagon needs the least wall, so the least wax.'],
    ['Архимед и 96 сторон', 'Archimedes and 96 sides', 'Он вписал в круг и описал вокруг него 96-угольник и зажал π: 223/71 < π < 22/7. А аль-Каши в Самарканде дошёл до 16 верных знаков.', 'He drew 96-sided polygons in and around a circle and trapped π: 223/71 < π < 22/7. Al-Kashi in Samarkand reached 16 correct decimals.'],
    ['Разбор: пиццы', 'Worked example: pizzas', 'Одна 30 см или две по 20? π · 15² = 225π против 2 · 100π = 200π. Одна большая — больше.', 'One 30 cm pizza or two of 20? π · 15² = 225π against 2 · 100π = 200π. The single big one is more.'],
    ['Гаусс и 17 сторон', 'Gauss and 17 sides', 'В 19 лет Гаусс доказал, что правильный 17-угольник можно построить циркулем и линейкой. Этого не знали с античности, и он решил стать математиком.', 'At 19 Gauss proved that a regular 17-gon can be built with compass and ruler. Nobody had known since antiquity, and he decided to become a mathematician.'],
  ],
  'm9-motions': [
    ['Семнадцать узоров', 'Seventeen patterns', 'Узоров, повторяющихся на плоскости, по видам симметрии ровно 17. Мастера украшали ими стены за века до доказательства.', 'By symmetry there are exactly 17 kinds of repeating pattern in the plane. Craftsmen covered walls with them centuries before the proof.'],
    ['Разбор: в координатах', 'Worked example: in coordinates', 'Точка (3; 1). Относительно оси x: (3; −1). Начала координат: (−3; −1). Поворот на 90° против часовой: (−1; 3). Перенос на (2; 5): (5; 6).', 'The point (3; 1). In the x axis: (3; −1). In the origin: (−3; −1). Rotated 90° anticlockwise: (−1; 3). Shifted by (2; 5): (5; 6).'],
    ['Две симметрии дают поворот', 'Two mirrors make a turn', 'Отрази фигуру в двух пересекающихся прямых — она повернётся на удвоенный угол между ними. Поэтому в угловом зеркале 90° ты видишь себя неперевёрнутым.', 'Reflect in two crossing lines and the figure turns by twice the angle between them. So in a 90° corner mirror you see yourself unreversed.'],
  ],
  'm9-dot-product': [
    ['Разбор: угол между векторами', 'Worked example: the angle', 'a = (3; 4), b = (4; 3). a · b = 24, длины 5 и 5. cos φ = 24/25 = 0,96, φ ≈ 16°.', 'a = (3; 4), b = (4; 3). a · b = 24, lengths 5 and 5. cos φ = 24/25 = 0.96, φ ≈ 16°.'],
    ['Знак говорит о направлении', 'The sign tells the direction', 'Больше нуля — угол острый, ноль — прямой, меньше нуля — тупой. Так игра узнаёт, видит ли тебя враг: впереди ты или за спиной.', 'Positive: acute, zero: right, negative: obtuse. That is how a game knows whether an enemy can see you: ahead or behind.'],
    ['Работа силы', 'Work in physics', 'A = F · s — это скалярное произведение. Тянешь санки под углом 60°: 100 Н · 10 м · 0,5 = 500 Дж. Несёшь сумку горизонтально — работа силы рук ноль.', 'W = F · s is a dot product. Pulling a sledge at 60°: 100 N · 10 m · 0.5 = 500 J. Carry a bag level and the lifting force does zero work.'],
    ['Как рекомендуют фильмы', 'How films are recommended', 'Твои оценки — вектор, друга — другой. Чем меньше угол, тем ближе вкусы. Сервис советует то, что понравилось «соседям».', 'Your ratings are a vector, a friend’s another. The smaller the angle, the closer your tastes. The service suggests what your “neighbours” liked.'],
  ],
  'm9-arc-sector': [
    ['Разбор: дворник', 'Worked example: a windscreen wiper', 'Щётка от 20 до 60 см, угол 120°. Площадь (60² − 20²) · π · 120 : 360 ≈ 3351 см². Сектор минус сектор.', 'The blade runs from 20 to 60 cm over 120°. Area (60² − 20²) · π · 120 : 360 ≈ 3351 cm². Sector minus sector.'],
    ['Кусок Земли', 'A piece of the Earth', 'Один градус широты — 6371 · π : 180 ≈ 111 км. Бишкек на 42,9° с. ш. — в 4770 км от экватора.', 'One degree of latitude is 6371 · π : 180 ≈ 111 km. Bishkek at 42.9° N is 4770 km from the equator.'],
    ['Конус из сектора', 'A cone from a sector', 'Вырежи сектор и сверни — получится конус. Полукруг радиусом 10 даёт конус с радиусом основания 5: длина дуги стала окружностью.', 'Cut out a sector and roll it: a cone. A half-disc of radius 10 gives a base radius of 5: the arc became the circle.'],
    ['Почему дальше от центра быстрее', 'Why the outside is faster', 'На карусели все поворачиваются на один угол, но l = Rα: кто на краю, проходит больший путь за то же время.', 'On a merry-go-round all turn by the same angle, but l = Rα: those at the edge travel farther in the same time.'],
  ],
};
