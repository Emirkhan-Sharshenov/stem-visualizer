import type { PointTuple } from '../types';

/* Mathematics, grade 11: worked examples, stories and common mistakes for every topic. */

export const MATHEMATICS_11_MORE: Record<string, PointTuple[]> = {
  'm11-derivative': [
    ['Разбор: по определению', 'Worked example: from the definition', 'f = x². Δy = (x + Δx)² − x² = 2xΔx + Δx². Делим на Δx: 2x + Δx → 2x. При x = 3 наклон 6.', 'f = x². Δy = (x + Δx)² − x² = 2xΔx + Δx². Divide by Δx: 2x + Δx → 2x. At x = 3 the slope is 6.'],
    ['Спидометр', 'The speedometer', 'Средняя скорость — путь за час, а спидометр показывает «сейчас»: путь за крошечный миг, делённый на миг. Это и есть производная.', 'Average speed is distance per hour, but a speedometer shows “now”: distance over a tiny moment divided by that moment. That is a derivative.'],
    ['Спор Ньютона и Лейбница', 'Newton against Leibniz', 'Оба открыли её независимо. Спор о первенстве рассорил учёных Англии и Европы на поколения. Обозначение dy/dx — от Лейбница, точка над буквой — от Ньютона.', 'Both found it independently. The quarrel over who was first divided England and the Continent for generations. The notation dy/dx is Leibniz’s, the dot Newton’s.'],
  ],
  'm11-derivative-rules': [
    ['Разбор: всё вместе', 'Worked example: all at once', '(x² sin 3x)′ = 2x sin 3x + 3x² cos 3x. Сначала произведение, внутри — сложная функция.', '(x² sin 3x)′ = 2x sin 3x + 3x² cos 3x. First the product rule, inside it the chain rule.'],
    ['Частая ошибка', 'A common mistake', '(uv)′ ≠ u′v′. Проверь на x · x: было бы 1 · 1 = 1, а верно 2x. И (sin 2x)′ = 2 cos 2x, двойку не теряй.', '(uv)′ ≠ u′v′. Try x · x: it would be 1 · 1 = 1, but the truth is 2x. And (sin 2x)′ = 2 cos 2x, keep the two.'],
    ['Функция, равная своей скорости', 'The function equal to its own rate', '(eˣ)′ = eˣ: чем больше, тем быстрее растёт. Поэтому e появляется всюду, где рост зависит от размера: бактерии, деньги, распад.', '(eˣ)′ = eˣ: the larger it is, the faster it grows. So e shows up wherever growth depends on size: bacteria, money, decay.'],
  ],
  'm11-derivative-use': [
    ['Разбор: коробка', 'Worked example: a box', 'Из листа 12 × 12 вырезают углы x. V = x(12 − 2x)². V′ = 12(x − 2)(x − 6) = 0 → x = 2, V = 128. При x = 6 объём ноль.', 'Cut corners x from a 12 × 12 sheet. V = x(12 − 2x)². V′ = 12(x − 2)(x − 6) = 0 → x = 2, V = 128. At x = 6 the volume is zero.'],
    ['Почему банка такая', 'Why a can looks like that', 'Меньше всего жести при высоте, равной диаметру. Настоящие банки выше: дно толще, и рука должна обхватить. Математика даёт начало, жизнь поправляет.', 'Least metal is used when height equals diameter. Real cans are taller: the ends are thicker and a hand must fit round. Maths gives the start, life corrects it.'],
    ['Частая ошибка', 'A common mistake', 'f′ = 0 ещё не экстремум: у x³ в нуле производная ноль, а функция растёт. Нужна смена знака.', 'f′ = 0 is not yet an extremum: x³ has zero slope at zero but keeps rising. The sign must change.'],
  ],
  'm11-antiderivative': [
    ['Разбор: найти C', 'Worked example: find C', 'v = 6t + 2, x(0) = 5. x = 3t² + 2t + C, C = 5. Через 2 с: 12 + 4 + 5 = 21. Константа — это «откуда начали».', 'v = 6t + 2, x(0) = 5. x = 3t² + 2t + C, C = 5. After 2 s: 12 + 4 + 5 = 21. The constant is where you started.'],
    ['Проверяй за секунду', 'Check in a second', 'Продифференцируй ответ. ∫cos 2x dx = ½ sin 2x + C: производная ½ · 2 cos 2x = cos 2x. Верно.', 'Differentiate your answer. ∫cos 2x dx = ½ sin 2x + C: its derivative is ½ · 2 cos 2x = cos 2x. Right.'],
    ['Частая ошибка', 'A common mistake', '∫x⁻¹ dx нельзя брать по правилу степени: вышло бы деление на ноль. Там живёт ln|x|.', '∫x⁻¹ dx does not follow the power rule: you would divide by zero. That is where ln|x| lives.'],
    ['Не всё берётся', 'Not everything can be done', 'У e^(−x²) первообразная есть, но её нельзя записать обычными функциями. А ведь это колокол Гаусса. Значения считают численно.', 'e^(−x²) has an antiderivative, but no formula of ordinary functions gives it. Yet it is Gauss’s bell. Its values are found numerically.'],
  ],
  'm11-integral': [
    ['Разбор: между линиями', 'Worked example: between curves', 'y = x и y = x²: пересекаются в 0 и 1. ∫₀¹(x − x²)dx = 1/2 − 1/3 = 1/6. Верхняя минус нижняя.', 'y = x and y = x² meet at 0 and 1. ∫₀¹(x − x²)dx = 1/2 − 1/3 = 1/6. Upper minus lower.'],
    ['Бочки Кеплера', 'Kepler’s barrels', 'В 1613 году Кеплера возмутило, как торговец мерил вино палкой, и он стал складывать бочку из тонких дисков. До интеграла оставалось полвека.', 'In 1613 Kepler was annoyed by how a merchant measured wine with a stick, so he summed a barrel out of thin discs. The integral was half a century away.'],
    ['Частая ошибка', 'A common mistake', '∫₀^{2π} sin x dx = 0: площадь под осью считается с минусом. Чтобы найти площадь, раздели на части: 2 + 2 = 4.', '∫₀^{2π} sin x dx = 0: area below the axis counts as negative. For the true area split it: 2 + 2 = 4.'],
    ['Путь по графику скорости', 'Distance from a speed graph', 'Площадь под v(t) — пройденный путь. Фитнес-браслет делает ровно это: складывает маленькие v · Δt.', 'The area under v(t) is the distance. A fitness band does just that: it adds small v · Δt.'],
  ],
  'm11-function-study': [
    ['Разбор: дробная функция', 'Worked example: a fraction', 'y = x + 1/x. x ≠ 0. y′ = 1 − 1/x² = 0 → x = ±1. В 1 минимум 2, в −1 максимум −2. Минимум выше максимума — так бывает из-за разрыва.', 'y = x + 1/x. x ≠ 0. y′ = 1 − 1/x² = 0 → x = ±1. At 1 a minimum 2, at −1 a maximum −2. The minimum is above the maximum, thanks to the gap.'],
    ['Вторая производная', 'The second derivative', 'f″ > 0 — выгнута вниз, как чаша, f″ < 0 — как горка. Где меняется — перегиб: там эпидемия перестаёт разгоняться.', 'f″ > 0 is a cup, f″ < 0 a hill. Where it changes is an inflection: there an epidemic stops speeding up.'],
    ['Асимптоты', 'Asymptotes', 'y = (2x + 1)/(x − 3): вертикальная x = 3, горизонтальная y = 2, потому что при больших x единицы не важны.', 'y = (2x + 1)/(x − 3): vertical x = 3, horizontal y = 2, since for large x the ones do not matter.'],
  ],
  'm11-exponential': [
    ['Разбор: лекарство в крови', 'Worked example: a drug in the blood', 'Каждые 4 часа остаётся половина. m = 400 · (1/2)^(t/4). Через 12 ч: 400 : 8 = 50 мг. Поэтому таблетки пьют по часам.', 'Half remains every 4 hours. m = 400 · (1/2)^(t/4). After 12 h: 400 : 8 = 50 mg. That is why pills are taken on time.'],
    ['Кувшинки на пруду', 'Lilies on a pond', 'Каждый день их вдвое больше, на 30-й пруд закрыт. Когда был закрыт наполовину? На 29-й. Показательный рост долго не заметен.', 'They double every day and cover the pond on day 30. When was it half covered? Day 29. Exponential growth stays unnoticed for long.'],
    ['Показательная против степенной', 'Exponential against power', 'x¹⁰⁰ кажется огромным, но 2ˣ обгонит его примерно при x = 1000 и дальше уйдёт навсегда.', 'x¹⁰⁰ looks huge, but 2ˣ overtakes it near x = 1000 and then stays ahead for ever.'],
    ['Число e из банка', 'The number e from a bank', '1 сом под 100 %: раз в год — 2, каждый месяц — 2,61, каждый день — 2,71, непрерывно — e = 2,718… Больше не станет.', '1 som at 100 %: yearly 2, monthly 2.61, daily 2.71, continuously e = 2.718… It gets no bigger.'],
  ],
  'm11-logarithm': [
    ['Разбор: вычислить', 'Worked example: evaluate', 'log₆ 4 + log₆ 9 = log₆ 36 = 2. log₂ 48 − log₂ 3 = log₂ 16 = 4. lg 0,001 = −3.', 'log₆ 4 + log₆ 9 = log₆ 36 = 2. log₂ 48 − log₂ 3 = log₂ 16 = 4. lg 0.001 = −3.'],
    ['«Удлинил жизнь астрономам»', '“Lengthened astronomers’ lives”', 'Непер в 1614 году превратил умножение в сложение. Лаплас сказал, что логарифмы удлинили жизнь астрономов вдвое. Логарифмическая линейка служила до 1970-х.', 'In 1614 Napier turned multiplication into addition. Laplace said logarithms doubled an astronomer’s life. The slide rule served into the 1970s.'],
    ['Частая ошибка', 'A common mistake', 'log(a + b) ≠ log a + log b. Складываются логарифмы произведения: lg(10 · 10) = 2, а lg(10 + 10) ≈ 1,3.', 'log(a + b) ≠ log a + log b. Logs of a product add: lg(10 · 10) = 2, while lg(10 + 10) ≈ 1.3.'],
    ['Сколько цифр в числе', 'How many digits', 'У 2¹⁰⁰: 100 · lg 2 ≈ 30,1, значит, 31 цифра. Логарифм — почти длина записи числа.', 'In 2¹⁰⁰: 100 · lg 2 ≈ 30.1, so 31 digits. A logarithm is nearly the length of a number.'],
  ],
  'm11-log-equations': [
    ['Разбор: посторонний корень', 'Worked example: an extra root', 'log₂ x + log₂(x − 2) = 3 → x(x − 2) = 8 → 4 и −2. Но x > 2, значит, только 4.', 'log₂ x + log₂(x − 2) = 3 → x(x − 2) = 8 → 4 and −2. But x > 2, so only 4.'],
    ['Разбор: неравенство', 'Worked example: an inequality', 'log₀,₅(x − 1) > −2. Основание меньше 1 — знак меняется: x − 1 < 4. И x − 1 > 0. Ответ (1; 5).', 'log₀.₅(x − 1) > −2. The base is under 1, so the sign flips: x − 1 < 4. And x − 1 > 0. The answer is (1; 5).'],
    ['Землетрясения', 'Earthquakes', 'Магнитуда больше на 1 — размах колебаний в 10 раз, энергия примерно в 32. Семёрка сильнее пятёрки по энергии в 1000 раз.', 'One more in magnitude means 10 times the shaking and about 32 times the energy. A seven has 1000 times the energy of a five.'],
    ['Разбор: когда удвоится', 'Worked example: time to double', '1,08ᵗ = 2 → t = ln 2 : ln 1,08 ≈ 9,0 года. Логарифм достаёт неизвестное из показателя.', '1.08ᵗ = 2 → t = ln 2 : ln 1.08 ≈ 9.0 years. A logarithm brings the unknown down from the exponent.'],
  ],
  'm11-probability': [
    ['Разбор: тест наугад', 'Worked example: guessing a test', '5 вопросов по 4 варианта. Ровно 3 верных: C₅³ · (1/4)³ · (3/4)² = 10 · 9/1024 ≈ 8,8 %. Не меньше трёх — около 10 %.', '5 questions with 4 options. Exactly 3 right: C₅³ · (1/4)³ · (3/4)² = 10 · 9/1024 ≈ 8.8 %. At least three: about 10 %.'],
    ['Положительный анализ', 'A positive test', 'Болезнь у 1 из 1000, тест ошибается в 1 % случаев. Из 1000 положительных около 11: один больной и десять здоровых. Шанс болезни лишь 9 %, поэтому тест повторяют.', 'A disease affects 1 in 1000, a test errs in 1 % of cases. Of 1000 people about 11 test positive: one ill, ten healthy. The chance of illness is only 9 %, so tests are repeated.'],
    ['Частая ошибка', 'A common mistake', 'Складывать «или», когда события пересекаются. Король или пика: 4/52 + 13/52 − 1/52 = 16/52. Короля пик посчитали дважды.', 'Adding “or” when events overlap. King or spade: 4/52 + 13/52 − 1/52 = 16/52. The king of spades was counted twice.'],
  ],
  'm11-exp-equations': [
    ['Разбор: логарифм нужен', 'Worked example: a log is needed', '3ˣ = 7 к одному основанию не свести: x = log₃ 7 ≈ 1,77. Проверка: 3^1,77 ≈ 7.', '3ˣ = 7 cannot share a base: x = log₃ 7 ≈ 1.77. Check: 3^1.77 ≈ 7.'],
    ['Разбор: вынести степень', 'Worked example: take out a power', '2^(x+2) + 2ˣ = 40 → 2ˣ(4 + 1) = 40 → 2ˣ = 8 → x = 3.', '2^(x+2) + 2ˣ = 40 → 2ˣ(4 + 1) = 40 → 2ˣ = 8 → x = 3.'],
    ['Частая ошибка', 'A common mistake', 'После t = 2ˣ корень t = −1 не «даёт минус», а просто выпадает: степень всегда положительна. И 2ˣ · 3ˣ = 6ˣ, а не 6²ˣ.', 'After t = 2ˣ the root t = −1 just drops out: a power is always positive. And 2ˣ · 3ˣ = 6ˣ, not 6²ˣ.'],
    ['Когда остынет чай', 'When the tea cools', 'Разность с комнатой убывает как 70 · 0,95ᵗ. До 35 градусов разницы: 0,95ᵗ = 0,5, t ≈ 13,5 минуты.', 'The difference from the room falls as 70 · 0.95ᵗ. To a difference of 35: 0.95ᵗ = 0.5, t ≈ 13.5 minutes.'],
  ],
  'm11-statistics': [
    ['Разбор: честная ли лотерея', 'Worked example: is a lottery fair', 'Билет 100 сомов. Приз 5000 с вероятностью 0,01. E = 50 − 100 = −50: в среднем теряешь половину. Все лотереи устроены так.', 'A ticket costs 100 som, the prize is 5000 with chance 0.01. E = 50 − 100 = −50: on average you lose half. All lotteries work so.'],
    ['Почему опрос 1000 человек точен', 'Why polling 1000 is enough', 'Ошибка около 1/√n: для 1000 это 3 %, и неважно, 7 миллионов в стране или 300. Чтобы ошибка уменьшилась вдвое, нужно вчетверо больше людей.', 'The error is about 1/√n: for 1000 it is 3 %, whether the country has 7 million or 300. To halve it you need four times the people.'],
    ['Разбор: два стрелка', 'Worked example: two archers', 'У обоих среднее 8. Первый 8, 8, 8, второй 6, 8, 10. σ₁ = 0, σ₂ = √(8/3) ≈ 1,6. Среднее одно, надёжность разная.', 'Both average 8. One hits 8, 8, 8, the other 6, 8, 10. σ₁ = 0, σ₂ = √(8/3) ≈ 1.6. Same mean, different reliability.'],
  ],
  'm11-space-coords': [
    ['Разбор: диагональ куба', 'Worked example: the cube’s diagonal', '(0; 0; 0) и (1; 1; 1): √3. Угол с ребром: cos φ = 1/√3, φ ≈ 54,7°.', '(0; 0; 0) and (1; 1; 1): √3. The angle with an edge: cos φ = 1/√3, φ ≈ 54.7°.'],
    ['Уравнение плоскости', 'The equation of a plane', 'Ax + By + Cz + D = 0, и вектор (A; B; C) ей перпендикулярен. Расстояние от (1; 2; 3) до x + 2y + 2z = 2: (1 + 4 + 6 − 2) : 3 = 3.', 'Ax + By + Cz + D = 0, and the vector (A; B; C) is perpendicular to it. From (1; 2; 3) to x + 2y + 2z = 2: (1 + 4 + 6 − 2) : 3 = 3.'],
    ['Дрон и игра', 'Drones and games', 'Каждая вершина 3D-модели — тройка чисел. Яркость грани считают по углу между светом и перпендикуляром к ней — это скалярное произведение.', 'Every vertex of a 3D model is three numbers. A face’s brightness comes from the angle between the light and its perpendicular: a dot product.'],
    ['Муха в комнате', 'The spider in the room', 'Комната 3 × 4 × 5. По воздуху между углами √50 ≈ 7,07. По стенам — разверни их в плоскость: √((3 + 4)² + 5²) = √74 ≈ 8,6.', 'A room 3 × 4 × 5. Through the air between corners √50 ≈ 7.07. Along the walls, unfold them: √((3 + 4)² + 5²) = √74 ≈ 8.6.'],
  ],
  'm11-cylinder-cone': [
    ['Разбор: бак', 'Worked example: a tank', 'R = 0,5 м, h = 1,2 м. V = π · 0,25 · 1,2 ≈ 0,942 м³ = 942 л. На краску с крышкой и дном: 2πR(R + h) ≈ 5,3 м².', 'R = 0.5 m, h = 1.2 m. V = π · 0.25 · 1.2 ≈ 0.942 m³ = 942 l. To paint with both ends: 2πR(R + h) ≈ 5.3 m².'],
    ['Наполовину полный бокал', 'The half-full cone', 'Конус налит до половины высоты. Объём — (1/2)³ = 1/8, а не половина. Почти всё — в верхней части.', 'A cone is filled to half its height. The volume is (1/2)³ = 1/8, not a half. Nearly all of it is at the top.'],
    ['Песочная горка', 'A heap of sand', 'Песок сам ложится конусом с углом около 34°. По окружности основания узнают объём кучи, не взвешивая: C = 12,6 м → R = 2, h ≈ 1,35, V ≈ 5,6 м³.', 'Sand settles in a cone at about 34°. The girth of its base gives the volume without weighing: C = 12.6 m → R = 2, h ≈ 1.35, V ≈ 5.6 m³.'],
  ],
  'm11-sphere': [
    ['Любимый чертёж Архимеда', 'Archimedes’ favourite', 'Шар в цилиндре занимает ровно 2/3 его объёма и 2/3 поверхности. Архимед просил вырезать этот рисунок на своей могиле, по нему её потом и нашёл Цицерон.', 'A ball fills exactly 2/3 of its cylinder’s volume and surface. Archimedes asked for this drawing on his tomb, and Cicero later found it by that.'],
    ['Разбор: арбузы', 'Worked example: watermelons', 'Диаметр 30 см против 20: объём больше в 1,5³ ≈ 3,4 раза. Если цена вдвое выше, бери большой.', 'Diameter 30 cm against 20: the volume is 1.5³ ≈ 3.4 times. If it costs twice as much, take the big one.'],
    ['Почему ёж сворачивается', 'Why animals curl up', 'У шара наименьшая поверхность при данном объёме, меньше теряется тепла. Поэтому кошка в холод — клубок, а юрта близка к полушарию.', 'A ball has the least surface for its volume and loses the least heat. So a cold cat curls up, and a yurt is close to a half-ball.'],
    ['Карта всегда врёт', 'Maps always lie', 'Сферу нельзя развернуть без искажений: доказал Гаусс. На обычной карте Гренландия с Африку, а на деле в 14 раз меньше.', 'A sphere cannot be flattened without distortion, as Gauss proved. On a common map Greenland looks like Africa; it is 14 times smaller.'],
  ],
  'm11-volumes': [
    ['Почему треть', 'Why a third', 'Куб делится на три одинаковые пирамиды с вершиной в одном углу. Сделай из картона три — сложи куб.', 'A cube splits into three equal pyramids meeting at one corner. Make three from card and build the cube.'],
    ['Разбор: юрта', 'Worked example: a yurt', 'Цилиндр R = 3, h = 1,5 и конус высотой 1,5: 9π · 1,5 + 9π · 1,5 : 3 = 18π ≈ 57 м³. На 8 человек — по 7 м³ воздуха.', 'A cylinder R = 3, h = 1.5 with a cone 1.5 high: 9π · 1.5 + 9π · 1.5 : 3 = 18π ≈ 57 m³. For 8 people, 7 m³ of air each.'],
    ['Стопка монет', 'A stack of coins', 'Сдвинь стопку наискосок — объём тот же: слои не изменились. Это и есть принцип Кавальери.', 'Push a stack of coins slantwise: the volume stays, the layers are the same. That is Cavalieri’s principle.'],
    ['Разбор: отношение объёмов', 'Worked example: ratio of volumes', 'Плоскость отсекла от пирамиды верх на половине высоты. Верх (1/2)³ = 1/8, низ 7/8.', 'A plane cuts a pyramid at half its height. The top is (1/2)³ = 1/8, the bottom 7/8.'],
  ],
  'm11-frustum': [
    ['Папирус, которому 3800 лет', 'A 3800-year-old papyrus', 'В Московском папирусе египтяне верно нашли объём усечённой пирамиды: стороны 4 и 2, высота 6. 6 : 3 · (16 + 8 + 4) = 56.', 'In the Moscow Papyrus Egyptians correctly found the volume of a truncated pyramid with sides 4 and 2, height 6: 6 : 3 · (16 + 8 + 4) = 56.'],
    ['Разбор: ведро', 'Worked example: a bucket', 'R = 15, r = 10, h = 25 см. V = π · 25 : 3 · (225 + 150 + 100) ≈ 12 435 см³ ≈ 12,4 л.', 'R = 15, r = 10, h = 25 cm. V = π · 25 : 3 · (225 + 150 + 100) ≈ 12,435 cm³ ≈ 12.4 l.'],
    ['Частая ошибка', 'A common mistake', 'Брать средний радиус: π · 12,5² · 25 ≈ 12 272 — близко, но меньше. Для острых конусов ошибка растёт до четверти.', 'Using the average radius: π · 12.5² · 25 ≈ 12,272 is close but too small. For sharp cones the error grows to a quarter.'],
    ['Почему стаканчики в стопке', 'Why paper cups stack', 'Они усечённые конусы: входят друг в друга, и сто штук занимают мало места. Цилиндры так не сложишь.', 'They are frustums: they nest, and a hundred take little room. Cylinders cannot do that.'],
  ],
  'm11-rotation-solids': [
    ['Разбор: параболоид', 'Worked example: a paraboloid', 'y = √x от 0 до 4 вокруг оси x: V = π∫x dx = π · 16 : 2 = 8π. Ровно половина цилиндра π · 4 · 4 = 16π.', 'y = √x from 0 to 4 round the x axis: V = π∫x dx = π · 16 : 2 = 8π. Exactly half the cylinder π · 4 · 4 = 16π.'],
    ['Труба Гавриила', 'Gabriel’s horn', 'Вращай y = 1/x от 1 до бесконечности. Объём π, а поверхность бесконечна: можно наполнить краской, но нельзя покрасить.', 'Rotate y = 1/x from 1 to infinity. The volume is π, the surface infinite: you can fill it with paint but not paint it.'],
    ['Гончарный круг и токарный станок', 'Potter’s wheel and lathe', 'Мастер задаёт только профиль, остальное делает вращение. Так рождаются пиала, ваза и ножка стола.', 'The craftsman gives only the profile, rotation does the rest. A bowl, a vase and a table leg are born this way.'],
    ['Теорема Гульдина', 'Guldin’s theorem', 'Объём = площадь фигуры · путь её центра. Бублик: круг r = 2, центр в 5 от оси: 4π · 10π = 40π² ≈ 395.', 'Volume = area of the figure · path of its centre. A bagel: a disc r = 2, centre 5 from the axis: 4π · 10π = 40π² ≈ 395.'],
  ],
};
