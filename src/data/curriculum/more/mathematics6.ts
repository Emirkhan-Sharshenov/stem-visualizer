import type { PointTuple } from '../types';

/* Mathematics, grade 6: worked examples, stories and common mistakes for every topic. */

export const MATHEMATICS_6_MORE: Record<string, PointTuple[]> = {
  'm6-divisibility': [
    ['Цикады знают простые числа', 'Cicadas know primes', 'Американские цикады выходят раз в 13 или 17 лет. Одно из объяснений: простой период редко совпадает с циклами врагов.', 'American cicadas emerge every 13 or 17 years. One explanation: a prime period rarely matches the cycles of their enemies.'],
    ['Почему работает признак на 9', 'Why the rule for 9 works', '352 = 3 · 100 + 5 · 10 + 2 = 3 · 99 + 5 · 9 + (3 + 5 + 2). Первые части делятся на 9, значит, всё решает сумма цифр.', '352 = 3 · 100 + 5 · 10 + 2 = 3 · 99 + 5 · 9 + (3 + 5 + 2). The first parts divide by 9, so the digit sum decides.'],
    ['Решето Эратосфена', 'The sieve of Eratosthenes', 'Выпиши числа до 100, вычеркни кратные 2, 3, 5 и 7. Останутся простые, 25 штук (1 не считается). Дальше 7 идти не нужно: 11² уже больше 100.', 'Write numbers to 100, cross out multiples of 2, 3, 5 and 7. The 25 primes remain (1 does not count). No need to go past 7: 11² is over 100.'],
    ['Простые числа и твои пароли', 'Primes guard your passwords', 'Перемножить два огромных простых легко, а разложить обратно не успеет и суперкомпьютер. На этом держится шифр RSA.', 'Multiplying two huge primes is easy, but undoing it would defeat a supercomputer. The RSA cipher rests on that.'],
  ],
  'm6-gcd-lcm': [
    ['Разбор: одинаковые подарки', 'Worked example: equal gifts', '48 конфет и 36 мандаринов. НОД = 12: двенадцать подарков по 4 конфеты и 3 мандарина. «Наибольшее число одинаковых» — это НОД.', '48 sweets and 36 tangerines. The GCD is 12: twelve gifts of 4 sweets and 3 tangerines. “The greatest number of equal sets” means GCD.'],
    ['Разбор: когда встретятся автобусы', 'Worked example: buses meet', 'Один ходит каждые 12 минут, другой каждые 18. НОК = 36: снова вместе через 36 минут. «Когда снова одновременно» — это НОК.', 'One runs every 12 minutes, another every 18. The LCM is 36, so they meet after 36 minutes. “When again together” means LCM.'],
    ['Алгоритм Евклида', 'Euclid’s algorithm', 'НОД(252; 105): 252 = 2 · 105 + 42, 105 = 2 · 42 + 21, 42 = 2 · 21. Ответ 21. Этому способу больше 2000 лет, и компьютеры используют его до сих пор.', 'GCD(252; 105): 252 = 2 · 105 + 42, 105 = 2 · 42 + 21, 42 = 2 · 21. Answer 21. The method is over 2000 years old and computers still use it.'],
  ],
  'm6-fraction-property': [
    ['Разбор: сократить большую дробь', 'Worked example: a big fraction', '84/126: делим на 2 — 42/63, на 3 — 14/21, на 7 — 2/3. Не нашёл НОД сразу — сокращай по шагам.', '84/126: divide by 2, 42/63; by 3, 14/21; by 7, 2/3. If you do not see the GCD, reduce in steps.'],
    ['Частая ошибка', 'A common mistake', 'Нельзя зачёркивать слагаемые: (3 + 5)/(3 + 7) — это 8/10, а не 5/7. Сокращают только множители.', 'You cannot cross out addends: (3 + 5)/(3 + 7) is 8/10, not 5/7. Only factors cancel.'],
    ['Кто забил лучше', 'Who scored better', 'Азамат забил 7 из 10, Айгуль 11 из 15. Приводим к 30: 21/30 и 22/30. Айгуль чуть точнее.', 'Azamat scored 7 of 10, Aigul 11 of 15. Over 30 that is 21/30 and 22/30. Aigul is slightly more accurate.'],
  ],
  'm6-fraction-add': [
    ['Разбор: бассейн и две трубы', 'Worked example: two pipes', 'Одна труба наполняет за 3 часа, другая за 6. За час вместе 1/3 + 1/6 = 1/2 бассейна, значит, за 2 часа. Складывать часы нельзя, складывают части.', 'One pipe fills a pool in 3 hours, another in 6. Together in an hour: 1/3 + 1/6 = 1/2, so 2 hours. You add parts, not hours.'],
    ['Бесконечный торт', 'The endless cake', '1/2 + 1/4 + 1/8 + 1/16… Каждый раз съедаешь половину остатка. Сумма подходит к 1 сколь угодно близко, но не превышает.', '1/2 + 1/4 + 1/8 + 1/16… each time you eat half of what is left. The sum gets as near to 1 as you like but never exceeds it.'],
    ['Проверка прикидкой', 'Check by estimate', '5/6 + 7/8: оба почти 1, ответ чуть меньше 2. Точно: 20/24 + 21/24 = 41/24 = 1 17/24. Сходится.', '5/6 + 7/8: both near 1, so a bit under 2. Exactly: 20/24 + 21/24 = 41/24 = 1 17/24. It fits.'],
  ],
  'm6-fraction-mult': [
    ['Почему умножение уменьшает', 'Why multiplying shrinks', 'Умножить на 1/2 — взять половину. Поэтому 8 · 1/2 = 4, меньше 8. А делить на 1/2 — спросить, сколько половинок в восьми: 16.', 'Multiplying by 1/2 means taking half, so 8 · 1/2 = 4. Dividing by 1/2 asks how many halves fit in eight: 16.'],
    ['Разбор: смешанные числа', 'Worked example: mixed numbers', '2 1/4 · 1 1/3 = 9/4 · 4/3 = 3. Сначала в неправильные, потом сокращай крест-накрест. Умножать целые и дробные части отдельно нельзя.', '2 1/4 · 1 1/3 = 9/4 · 4/3 = 3. Turn into improper fractions, then cancel across. Do not multiply wholes and fractions separately.'],
    ['Сложи лист семь раз', 'Fold a sheet seven times', 'После каждого сгиба остаётся половина площади: (1/2)⁷ = 1/128. А толщина растёт в 128 раз — поэтому обычный лист больше семи раз руками почти не сложить.', 'Each fold leaves half the area: (1/2)⁷ = 1/128. Thickness grows 128 times, so an ordinary sheet can hardly be folded by hand more than seven times.'],
  ],
  'm6-fraction-of-number': [
    ['Как не перепутать', 'How to tell them apart', 'Известно целое — умножай, известна часть — дели. Ответ проверь здравым смыслом: целое должно быть больше своей части.', 'If you know the whole, multiply; if you know the part, divide. Check with common sense: the whole must exceed its part.'],
    ['Разбор: остаток от остатка', 'Worked example: part of the rest', 'Из 60 км в первый день прошли 1/3, во второй — 1/2 остатка. 20 км, остаток 40, ещё 20. Осталось 20. Вторая дробь — уже от 40!', 'Of 60 km you walk 1/3 the first day and 1/2 of the rest the second. 20 km, 40 left, 20 more. 20 remain. The second fraction is of 40!'],
    ['Восточная задача о верблюдах', 'The camel puzzle', '17 верблюдов завещали: 1/2, 1/3 и 1/9. Мудрец добавил своего: 18 → 9, 6 и 2, всего 17, и забрал своего. Секрет: 1/2 + 1/3 + 1/9 = 17/18, а не 1.', '17 camels are left as 1/2, 1/3 and 1/9. A sage lends his own: 18 → 9, 6 and 2, making 17, and he takes his back. The secret: 1/2 + 1/3 + 1/9 = 17/18, not 1.'],
  ],
  'm6-ratio': [
    ['Разбор: разделить в отношении', 'Worked example: dividing in a ratio', 'Бетон: цемент и песок 1 : 3, нужно 20 вёдер. Частей 4, одна — 5 вёдер. Цемента 5, песка 15.', 'Concrete: cement to sand 1 : 3, 20 buckets needed. Four parts, 5 buckets each: 5 of cement, 15 of sand.'],
    ['Измерь высоту дерева', 'Measure a tree', 'Твой рост 150 см, тень 100 см, тень дерева 6 м. x : 6 = 150 : 100, x = 9 м. Фалес, по преданию, так измерил пирамиду.', 'You are 150 cm tall with a 100 cm shadow; the tree’s is 6 m. x : 6 = 150 : 100, x = 9 m. Thales is said to have measured a pyramid this way.'],
    ['Формат бумаги A4', 'The A4 sheet', 'Стороны A4 относятся как 1,414 : 1. Сложи пополам — A5 с тем же отношением. Поэтому копир уменьшает лист без полей.', 'The sides of A4 are in the ratio 1.414 : 1. Fold it and A5 has the same ratio, so a copier shrinks a page without odd margins.'],
  ],
  'm6-proportional': [
    ['Частая ошибка', 'A common mistake', '«3 маляра красят дом 6 дней, 6 маляров — 12 дней»? Нет, быстрее: 3 дня. Спроси себя: станет больше — второе вырастет или упадёт?', '“3 painters take 6 days, so 6 take 12”? No, faster: 3 days. Ask: if one grows, does the other grow or fall?'],
    ['Разбор: кошки и мышки', 'Worked example: cats and mice', '3 кошки ловят 3 мышей за 3 минуты. Сколько кошек поймают 100 мышей за 100 минут? Те же 3: каждая ловит одну за 3 минуты.', '3 cats catch 3 mice in 3 minutes. How many catch 100 in 100 minutes? The same 3: each gets one per 3 minutes.'],
    ['Не всё пропорционально', 'Not everything is proportional', 'В 10 лет рост 140 см, в 20 он не станет 280. Одна сушилка сушит 5 рубашек час, 10 рубашек — тоже час. Проверь, честно ли работает «вдвое».', 'At 10 you are 140 cm, at 20 not 280. Five shirts dry on a line in an hour, ten also in an hour. Check that “twice” really holds.'],
  ],
  'm6-scale': [
    ['Разбор: дорога по карте', 'Worked example: a road on a map', 'Масштаб 1 : 500 000, на карте 7 см. 1 см = 5 км, дорога 35 км. Извилины удлиняют её — померь ниткой.', 'Scale 1 : 500,000, 7 cm on the map. 1 cm = 5 km, so 35 km. Bends make it longer: measure with a thread.'],
    ['Какой масштаб крупнее', 'Which scale is larger', '1 : 10 000 крупнее, чем 1 : 1 000 000: дробь больше и видны дома. Мелкий масштаб показывает страну, крупный — улицу.', '1 : 10,000 is larger than 1 : 1,000,000: the fraction is bigger and you see houses. A small scale shows a country, a large one a street.'],
    ['Масштаб бывает и больше единицы', 'Scales above one', 'Схему часов рисуют 5 : 1, клетку в учебнике 1000 : 1. Чтобы узнать настоящий размер, раздели.', 'A watch is drawn at 5 : 1, a cell in a textbook at 1000 : 1. To find the real size, divide.'],
    ['Солнечная система на футбольном поле', 'The Solar System on a pitch', 'Пусть Солнце — мяч 22 см. Тогда Земля — зёрнышко 2 мм в 24 метрах от него, а Нептун — горошина в 700 м.', 'Let the Sun be a 22 cm ball. Then the Earth is a 2 mm seed 24 metres away and Neptune a pea at 700 m.'],
  ],
  'm6-integers': [
    ['Числа, которых боялись', 'The numbers people feared', 'В Китае 2000 лет назад долги выкладывали чёрными палочками, доходы — красными. А в Европе ещё в XVIII веке спорили, может ли число быть «меньше ничего».', 'In China 2000 years ago debts were laid out in black rods, income in red. In Europe people still argued in the 18th century whether a number can be “less than nothing”.'],
    ['Разбор: перепад температур', 'Worked example: temperature range', 'Днём +7, ночью −12. Разница 7 − (−12) = 19 градусов. На прямой: 7 шагов до нуля и ещё 12.', '+7 by day, −12 at night. The difference is 7 − (−12) = 19 degrees. On the line: 7 steps to zero and 12 more.'],
    ['Ниже моря', 'Below the sea', 'Берег Мёртвого моря — около −430 м, пик Победы 7439 м. Разница 7439 − (−430) = 7869 м. Ноль выбирают люди: у высоты это уровень моря.', 'The Dead Sea shore is at about −430 m, Victory Peak at 7439 m. The difference is 7439 − (−430) = 7869 m. People choose the zero: for height it is sea level.'],
  ],
  'm6-signed-ops': [
    ['Почему минус на минус — плюс', 'Why minus times minus is plus', 'Посмотри на ряд: −3 · 2 = −6, −3 · 1 = −3, −3 · 0 = 0. Каждый раз +3. Значит, −3 · (−1) = 3. Иначе узор сломается.', 'Look at the row: −3 · 2 = −6, −3 · 1 = −3, −3 · 0 = 0. Each step adds 3. So −3 · (−1) = 3, or the pattern breaks.'],
    ['Долги и доходы', 'Debts and income', '−5 + 8: долг 5, получил 8, осталось 3. −(−5): долг простили — стал богаче на 5. С деньгами знаки понятнее.', '−5 + 8: owe 5, get 8, keep 3. −(−5): a debt forgiven leaves you 5 richer. Signs make more sense with money.'],
    ['Частая ошибка', 'A common mistake', '«Минус и минус даёт плюс» — только для умножения и деления. −3 + (−4) = −7, а не 7. И −3² = −9, а (−3)² = 9.', '“Two minuses make a plus” is only for multiplying and dividing. −3 + (−4) = −7, not 7. And −3² = −9 but (−3)² = 9.'],
  ],
  'm6-linear-equations': [
    ['Слово «алгебра»', 'The word “algebra”', 'Его дал аль-Хорезми из Хорезма: «аль-джабр» — перенос отнятого в другую часть. От его имени пошло и слово «алгоритм».', 'It comes from al-Khwarizmi of Khwarazm: “al-jabr”, moving a subtracted term to the other side. His name also gave us “algorithm”.'],
    ['Разбор: со скобками и дробью', 'Worked example: brackets and fractions', '(x + 1)/2 − x/3 = 2. Умножим на 6: 3(x + 1) − 2x = 12 → x + 3 = 12 → x = 9. Проверка: 5 − 3 = 2.', '(x + 1)/2 − x/3 = 2. Multiply by 6: 3(x + 1) − 2x = 12 → x + 3 = 12 → x = 9. Check: 5 − 3 = 2.'],
    ['Нет корней или все', 'None or all', '2x + 3 = 2x + 5 → 0 = 2: корней нет. 2(x + 1) = 2x + 2 → 0 = 0: подходит любое число. Это тоже ответы.', '2x + 3 = 2x + 5 → 0 = 2: no roots. 2(x + 1) = 2x + 2 → 0 = 0: any number works. These are answers too.'],
  ],
  'm6-modulus': [
    ['Модуль — это расстояние', 'Modulus is distance', '|a − b| — расстояние между точками. От −3 до 5: |−3 − 5| = 8. Порядок не важен: от дома до школы столько же, сколько обратно.', '|a − b| is the distance between points. From −3 to 5: |−3 − 5| = 8. Order does not matter: home to school is as far as back.'],
    ['Разбор: уравнение с модулем', 'Worked example: an equation', '|x − 2| = 5: точки на расстоянии 5 от двойки — это 7 и −3. А |x| = −4 решений не имеет.', '|x − 2| = 5: the points 5 away from 2 are 7 and −3. But |x| = −4 has no solution.'],
    ['Точность детали', 'How exact a part is', 'На чертеже 20 ± 0,1 мм. Деталь годна, если |d − 20| ≤ 0,1. 19,93 — годна, 20,15 — брак.', 'A drawing says 20 ± 0.1 mm. The part passes if |d − 20| ≤ 0.1. 19.93 passes, 20.15 fails.'],
  ],
  'm6-brackets': [
    ['Почему знаки меняются', 'Why signs change', 'Было 100 сомов, купил хлеб за 30, но вернули 5: 100 − (30 − 5) = 100 − 30 + 5 = 75. Вычли лишние 5 — вернули.', 'You had 100 som and bought bread for 30 with 5 off: 100 − (30 − 5) = 100 − 30 + 5 = 75. You took 5 too much, so you give it back.'],
    ['Разбор: упростить и вычислить', 'Worked example: simplify first', '3(2a − 1) − 2(a − 4) = 6a − 3 − 2a + 8 = 4a + 5. При a = 10 сразу 45. Следи: −2 · (−4) = +8.', '3(2a − 1) − 2(a − 4) = 6a − 3 − 2a + 8 = 4a + 5. At a = 10 it is 45 at once. Mind that −2 · (−4) = +8.'],
    ['Частая ошибка', 'A common mistake', '2a + 3b — это не 5ab: сантиметры с килограммами не складывают. И x + x = 2x, а x · x = x².', '2a + 3b is not 5ab: you do not add centimetres to kilograms. And x + x = 2x, while x · x = x².'],
  ],
  'm6-coordinates': [
    ['Муха Декарта', 'Descartes’ fly', 'Рассказывают, что Декарт, лёжа в кровати, следил за мухой на потолке и понял: её место задают два расстояния до стен. Легенда, но идея верна.', 'They say Descartes lay watching a fly on the ceiling and saw that two distances to the walls fix its place. A legend, but the idea is right.'],
    ['Где это работает', 'Where it is used', 'Пиксель на экране, место в кинотеатре, клетка e4, точка на карте — везде два числа. На экране ось y идёт вниз.', 'A pixel on a screen, a cinema seat, the square e4, a point on a map: two numbers each. On a screen the y axis points down.'],
    ['Разбор: площадь по клеткам', 'Worked example: area by coordinates', 'A(1; 1), B(5; 1), C(5; 4). AB = 4, BC = 3, угол прямой, площадь 4 · 3 : 2 = 6.', 'A(1; 1), B(5; 1), C(5; 4). AB = 4, BC = 3, a right angle, so the area is 4 · 3 : 2 = 6.'],
    ['Частая ошибка', 'A common mistake', '(3; 5) и (5; 3) — разные точки. Запомни: сначала иди по коридору (x), потом поднимайся на лифте (y).', '(3; 5) and (5; 3) are different points. Remember: first along the corridor (x), then up in the lift (y).'],
  ],
  'm6-circle': [
    ['Измерь π сам', 'Measure π yourself', 'Обмотай ниткой кружку, измерь длину и диаметр, раздели. Выйдет около 3,1. Чем больше круг, тем точнее. Архимед получил число между 3 10/71 и 3 1/7.', 'Wrap a thread round a mug, measure it and the diameter, divide. You get about 3.1; a bigger circle is more exact. Archimedes put it between 3 10/71 and 3 1/7.'],
    ['Почему площадь πr²', 'Why the area is πr²', 'Разрежь круг на узкие дольки и сложи валетом: получится почти прямоугольник высотой r и шириной в полокружности πr. Площадь πr · r.', 'Cut a circle into thin slices and lay them head to tail: nearly a rectangle of height r and width half the circumference, πr. The area is πr · r.'],
    ['Верёвка вокруг Земли', 'A rope round the Earth', 'Удлини верёвку по экватору на 1 метр. Зазор станет 1 : (2π) ≈ 16 см по всей Земле! Радиус планеты не важен.', 'Lengthen a rope round the equator by 1 metre. The gap becomes 1 : (2π) ≈ 16 cm all round the Earth! The planet’s radius does not matter.'],
    ['Разбор: оборот колеса', 'Worked example: a wheel’s turn', 'Колесо диаметром 70 см: 3,14 · 0,7 ≈ 2,2 м за оборот. На километр — 455 оборотов. Так считает велокомпьютер.', 'A 70 cm wheel covers 3.14 · 0.7 ≈ 2.2 m a turn. A kilometre takes 455 turns. That is how a bike computer works.'],
  ],
  'm6-perpendicular': [
    ['Разбор: кратчайший путь', 'Worked example: the shortest way', 'Плывёшь к берегу — плыви под прямым углом. Любой наклонный путь — гипотенуза, а она длиннее катета.', 'Swimming to shore, swim at a right angle. Any slanting way is a hypotenuse, longer than a leg.'],
    ['Проверь угольником и сгибом', 'Check with a fold', 'Сложи лист пополам, потом ещё раз край к краю. Развернёшь — сгибы перпендикулярны. Так можно проверить угол стола без инструментов.', 'Fold a sheet in half, then again edge to edge. Unfolded, the creases are perpendicular. Check a table’s corner this way with no tools.'],
    ['Рельсы сходятся?', 'Do rails meet?', 'Рельсы параллельны, но вдали будто сходятся: дальнее кажется меньше. Художники рисуют точку схода, а на шаре «прямые» и правда встречаются — как меридианы на полюсе.', 'Rails are parallel but seem to meet far off, since distant things look smaller. Artists draw a vanishing point; on a sphere “straight” lines do meet, like meridians at the pole.'],
  ],
  'm6-symmetry': [
    ['Орнамент юрты', 'The yurt’s ornament', 'Кыргызский шырдак вырезают из двух сложенных войлоков: узор и фон получаются зеркальными, и ничего не пропадает. Найди оси симметрии на ковре.', 'A Kyrgyz shyrdak is cut from two layers of felt: pattern and background mirror each other and nothing is wasted. Find the axes of symmetry in the rug.'],
    ['Разбор: сколько осей', 'Worked example: how many axes', 'Квадрат — 4, прямоугольник — 2 (диагональ не ось!), равносторонний треугольник — 3, круг — бесконечно много, параллелограмм — 0. Проверь сгибом.', 'Square 4, rectangle 2 (a diagonal is not one!), equilateral triangle 3, circle endless, parallelogram 0. Check by folding.'],
    ['Почему снежинка шестилучевая', 'Why snowflakes have six arms', 'Молекулы воды во льду складываются шестиугольниками, и кристалл повторяет эту форму. Восемь лучей на открытке — ошибка художника.', 'Water molecules in ice form hexagons and the crystal follows. Eight arms on a postcard are the artist’s mistake.'],
  ],
  'm6-sets': [
    ['Разбор: два кружка', 'Worked example: two clubs', 'В классе 30 человек: 15 играют в футбол, 12 в шахматы, 5 в то и другое. Хотя бы в одно: 15 + 12 − 5 = 22. Ни во что: 8.', 'In a class of 30, 15 play football, 12 chess, 5 both. At least one: 15 + 12 − 5 = 22. Neither: 8.'],
    ['Пустое множество', 'The empty set', 'Множество живых динозавров пусто: ∅. Оно входит в любое множество. А {0} не пусто: в нём есть элемент — ноль.', 'The set of living non-bird dinosaurs is empty: ∅. It is part of every set. But {0} is not empty: it holds one element, zero.'],
    ['Поиск в интернете', 'Searching the web', '«И» — пересечение, «или» — объединение, «кроме» — разность. Фильтр «красные, до 1000 сомов, размер 38» пересекает три множества.', '“And” is intersection, “or” union, “except” difference. The filter “red, under 1000 som, size 38” intersects three sets.'],
  ],
};
