import type { PointTuple } from '../types';

/* Mathematics, grade 5: worked examples, stories and common mistakes for every topic. */

export const MATHEMATICS_5_MORE: Record<string, PointTuple[]> = {
  'm5-natural': [
    ['Почему цифр десять', 'Why ten digits', 'Потому что пальцев десять. Вавилоняне считали шестидесятками, и след остался: 60 минут, 360 градусов. Компьютеру хватает двух цифр: 0 и 1.', 'Because we have ten fingers. Babylonians counted in sixties and left a trace: 60 minutes, 360 degrees. A computer needs only two digits, 0 and 1.'],
    ['Как появился ноль', 'How zero appeared', 'Римляне писали CCCLII и обходились без нуля, но умножать так мучительно. Ноль как цифру придумали в Индии, через арабских учёных он дошёл до Европы. Без него не отличить 52 от 502.', 'Romans wrote CCCLII and had no zero, but multiplying that way is torture. Zero as a digit came from India and reached Europe through Arab scholars. Without it 52 and 502 look alike.'],
    ['Разбор: цена деления', 'Worked example: scale division', 'На линейке между 20 и 30 десять делений: (30 − 20) : 10 = 1. На мензурке между 100 и 150 пять: 50 : 5 = 10 мл. Сначала цена деления, потом показание.', 'Between 20 and 30 on a ruler there are ten marks: (30 − 20) : 10 = 1. On a jug between 100 and 150 there are five: 50 : 5 = 10 ml. First find the scale division, then read.'],
  ],
  'm5-operations': [
    ['Разбор: порядок действий', 'Worked example: order of operations', '40 − 2 · (3 + 4)² : 7. Скобки: 7. Степень: 49. Слева направо: 2 · 49 = 98, 98 : 7 = 14. Вычитание: 40 − 14 = 26.', '40 − 2 · (3 + 4)² : 7. Brackets: 7. Power: 49. Left to right: 2 · 49 = 98, 98 : 7 = 14. Subtract: 40 − 14 = 26.'],
    ['Маленький Гаусс', 'Little Gauss', 'Учитель велел сложить числа от 1 до 100. По преданию, Гаусс сразу ответил 5050: он сложил парами 1 + 100, 2 + 99… — 50 пар по 101.', 'A teacher told the class to add 1 to 100. The story says Gauss answered 5050 at once: he paired 1 + 100, 2 + 99… giving 50 pairs of 101.'],
    ['Почему нельзя делить на ноль', 'Why you can’t divide by zero', '6 : 0 = ? значит «на что умножить 0, чтобы вышло 6?» Такого числа нет. А 0 : 0 подошло бы любое, и ответа тоже нет.', '6 : 0 = ? means “what times 0 makes 6?” There is no such number. For 0 : 0 any number would do, so there is no single answer either.'],
    ['Где помогает остаток', 'Where remainders help', 'Сегодня среда. Какой день через 100 дней? 100 = 7 · 14 + 2 — значит, пятница. Остатки управляют календарём, часами и шифрами.', 'Today is Wednesday. What day is it in 100 days? 100 = 7 · 14 + 2, so Friday. Remainders run calendars, clocks and ciphers.'],
  ],
  'm5-powers-expr': [
    ['Зёрна на шахматной доске', 'Grains on the chessboard', 'На первую клетку зерно, на каждую следующую вдвое больше. На последней 2⁶³ — больше девяти миллиардов миллиардов. Степень растёт быстрее, чем кажется.', 'One grain on the first square, twice as many on each next. The last holds 2⁶³, over nine billion billion. Powers grow faster than you expect.'],
    ['Частая ошибка', 'A common mistake', '5² — это 5 · 5 = 25, а не 5 · 2 = 10. И 2³ = 8, а не 6. Проверь себя картинкой: 5² — квадрат из 25 клеток.', '5² is 5 · 5 = 25, not 5 · 2 = 10. And 2³ = 8, not 6. Check with a picture: 5² is a square of 25 cells.'],
    ['Разбор: составить формулу', 'Worked example: make a formula', 'Такси: посадка 80 сомов и 20 за километр. Цена 80 + 20x. За 7 км: 80 + 140 = 220. Одна запись отвечает на все поездки сразу.', 'A taxi costs 80 som plus 20 per kilometre: 80 + 20x. For 7 km: 80 + 140 = 220. One line answers for every trip.'],
  ],
  'm5-equations': [
    ['Уравнение — это весы', 'An equation is a balance', 'Равенство держится, если с обеими чашами делать одно и то же. Снял с одной 15 — сними и с другой: x + 15 = 40 → x = 25.', 'It stays level if you do the same to both pans. Take 15 from one, take it from the other: x + 15 = 40 → x = 25.'],
    ['Разбор: задача на возраст', 'Worked example: an age problem', 'Отец втрое старше сына, вместе им 48. Сын x, отец 3x: 4x = 48, x = 12. Отцу 36. Проверка: 12 + 36 = 48.', 'A father is three times his son’s age; together they are 48. Son x, father 3x: 4x = 48, x = 12. The father is 36. Check: 12 + 36 = 48.'],
    ['Угадай число: секрет фокуса', 'A number trick explained', 'Задумай число, прибавь 5, удвой, вычти 10, раздели на 2. Получилось исходное: ((x + 5) · 2 − 10) : 2 = x. Буква раскрыла фокус.', 'Think of a number, add 5, double, subtract 10, halve. You get it back: ((x + 5) · 2 − 10) : 2 = x. A letter gave the trick away.'],
    ['Частая ошибка', 'A common mistake', 'x − 8 = 20 → x = 12? Нет, x = 28: уменьшаемое находят сложением. А вот 20 − x = 8 → x = 12. Подставь ответ — и ошибка видна.', 'x − 8 = 20 → x = 12? No, x = 28: to undo a subtraction, add. But 20 − x = 8 → x = 12. Put the answer back and a mistake shows.'],
  ],
  'm5-rounding': [
    ['Разбор: округление с переносом', 'Worked example: rounding with a carry', '2 997 до десятков: последняя 7, прибавляем: 9 + 1 = 10, перенос, 3 000. Округляй сразу от исходного числа: 446 до сотен — 400, а не 450 → 500.', '2,997 to tens: the last digit is 7, so go up: 9 + 1 = 10, carry, 3,000. Always round the original: 446 to hundreds is 400, not 450 → 500.'],
    ['Когда правило не годится', 'When the rule does not fit', '43 ученика едут на автобусах по 20 мест: 43 : 20 = 2,15. По правилу 2, но трое останутся — нужны 3 автобуса. Сначала думай о смысле.', '43 pupils travel in 20-seat buses: 43 : 20 = 2.15. The rule says 2 but three are left behind, so 3 buses are needed. Think of the meaning first.'],
    ['Ошибка, видная сразу', 'An error you spot at once', 'Калькулятор показал 298 · 51 = 1 519,8. Прикидка 300 · 50 = 15 000 говорит: промахнулся запятой. Так проверяют себя инженеры и врачи.', 'The calculator shows 298 · 51 = 1,519.8. The estimate 300 · 50 = 15,000 says a decimal point slipped. Engineers and doctors check themselves this way.'],
  ],
  'm5-units': [
    ['Зонд, погибший из-за единиц', 'The probe lost to units', 'В 1999 году марсианский зонд погиб: одна программа считала в фунтах, другая в ньютонах. Потеряли больше ста миллионов долларов. Всегда пиши единицы.', 'In 1999 a Mars probe was lost because one program used pounds and another newtons. Over a hundred million dollars went with it. Always write the units.'],
    ['Разбор: км/ч в м/с', 'Worked example: km/h to m/s', '72 км/ч = 72 000 м : 3600 с = 20 м/с. Короче: раздели на 3,6. Обратно: 15 м/с · 3,6 = 54 км/ч.', '72 km/h = 72,000 m : 3600 s = 20 m/s. In short, divide by 3.6. Back: 15 m/s · 3.6 = 54 km/h.'],
    ['Частая ошибка', 'A common mistake', '1 ч 30 мин — это 1,5 ч, а не 1,3. В часе 60 минут, поэтому 0,3 ч = 18 минут.', '1 h 30 min is 1.5 h, not 1.3. An hour has 60 minutes, so 0.3 h = 18 minutes.'],
  ],
  'm5-motion': [
    ['Разбор: навстречу', 'Worked example: head-on', 'Из Бишкека и Каракола (400 км) выехали машины 70 и 90 км/ч. Сближение 160 км/ч, время 400 : 160 = 2,5 ч. Первая проедет 175 км, вторая 225. Сумма 400 — верно.', 'Cars leave Bishkek and Karakol (400 km apart) at 70 and 90 km/h. They close at 160 km/h: 400 : 160 = 2.5 h. The first covers 175 km, the second 225. The sum is 400, correct.'],
    ['Разбор: средняя скорость', 'Worked example: average speed', 'Туда 60 км/ч, обратно 40, путь 120 км. Время 2 + 3 = 5 ч, средняя 240 : 5 = 48, а не 50! Среднюю считают от всего пути и времени.', 'There at 60 km/h, back at 40, 120 km each way. Time 2 + 3 = 5 h, average 240 : 5 = 48, not 50! Use the whole distance and time.'],
    ['По реке', 'On a river', 'По течению скорости складываются, против — вычитаются. Лодка 12, течение 3: туда 15, обратно 9 км/ч. На 45 км уйдёт 3 и 5 часов.', 'Downstream speeds add, upstream they subtract. Boat 12, current 3: 15 there, 9 back. For 45 km it takes 3 and 5 hours.'],
  ],
  'm5-fractions': [
    ['Хлебы Древнего Египта', 'Loaves of ancient Egypt', 'Египтяне писали почти только доли с единицей: 3/4 = 1/2 + 1/4. Так удобно делить 3 лепёшки на четверых: каждому половина и ещё четверть.', 'Egyptians wrote almost only unit fractions: 3/4 = 1/2 + 1/4. It suits sharing 3 loaves among four: each gets a half and a quarter.'],
    ['Частая ошибка', 'A common mistake', '1/8 больше 1/6, ведь 8 больше 6? Нет: чем на большее число частей разрезали пирог, тем меньше кусок. 1/8 < 1/6.', 'Is 1/8 bigger than 1/6 because 8 is bigger? No: the more slices, the smaller each. 1/8 < 1/6.'],
    ['Разбор: доля от чего', 'Worked example: a part of what', 'Прочитали 2/5 книги из 150 страниц: 150 : 5 = 30, 30 · 2 = 60 страниц. Осталось 3/5 — 90. Доля без целого ничего не говорит.', 'You read 2/5 of a 150-page book: 150 : 5 = 30, 30 · 2 = 60 pages. The rest is 3/5, or 90. A fraction means nothing without its whole.'],
  ],
  'm5-fraction-ops': [
    ['Почему знаменатель не складывают', 'Why denominators stay', 'Знаменатель — это имя доли, как «яблоко». 3 яблока + 2 яблока = 5 яблок. 3 восьмых + 2 восьмых = 5 восьмых.', 'The denominator is the name of the part, like “apple”. 3 apples + 2 apples = 5 apples. 3 eighths + 2 eighths = 5 eighths.'],
    ['Разбор: вычесть из целого', 'Worked example: from a whole', '1 − 3/7: пишем 1 = 7/7, получаем 4/7. И 5 − 2/3 = 4 3/3 − 2/3 = 4 1/3. Единица превращается в любые доли.', '1 − 3/7: write 1 = 7/7 and get 4/7. And 5 − 2/3 = 4 3/3 − 2/3 = 4 1/3. A one turns into any parts you need.'],
    ['Доли в музыке', 'Fractions in music', 'Такт 4/4 вмещает четыре четверти: половинная + две четверти = 2/4 + 1/4 + 1/4. Музыкант складывает дроби на ходу.', 'A 4/4 bar holds four quarters: a half note and two quarters are 2/4 + 1/4 + 1/4. Musicians add fractions on the fly.'],
  ],
  'm5-mixed': [
    ['Разбор: занять единицу', 'Worked example: borrowing one', '5 1/4 − 2 3/4. Из 1/4 не вычесть 3/4, занимаем: 4 5/4 − 2 3/4 = 2 2/4 = 2 1/2.', '5 1/4 − 2 3/4. You cannot take 3/4 from 1/4, so borrow: 4 5/4 − 2 3/4 = 2 2/4 = 2 1/2.'],
    ['Где они в жизни', 'Mixed numbers in life', 'Полтора литра, два с четвертью часа, 7½ размер — всё это смешанные числа. Но считать, особенно умножать, удобнее неправильной дробью.', 'One and a half litres, two and a quarter hours, a 7½ shoe are all mixed numbers. But for calculating, above all multiplying, improper fractions are easier.'],
    ['Частая ошибка', 'A common mistake', '3 2/5 — это 3 + 2/5, а не 3 · 2/5. Поэтому 3 2/5 = 17/5, а произведение было бы 6/5.', '3 2/5 means 3 + 2/5, not 3 · 2/5. So 3 2/5 = 17/5, while the product would be 6/5.'],
  ],
  'm5-decimals': [
    ['Частая ошибка', 'A common mistake', '0,15 больше 0,3, потому что 15 больше 3? Нет: 0,30 > 0,15. Длина записи ничего не решает, сравнивай по разрядам.', 'Is 0.15 more than 0.3 because 15 is more than 3? No: 0.30 > 0.15. Length decides nothing; compare place by place.'],
    ['Разбор: умножение', 'Worked example: multiplying', '1,2 · 0,35: 12 · 35 = 420. Знаков 1 + 2 = 3, значит 0,420 = 0,42. Прикидка: чуть больше 0,35 — похоже.', '1.2 · 0.35: 12 · 35 = 420. Places 1 + 2 = 3, so 0.420 = 0.42. Estimate: a bit over 0.35, which fits.'],
    ['Разбор: деление на дробь', 'Worked example: dividing by a decimal', '4,5 : 0,15. Сдвинем запятые на два знака: 450 : 15 = 30. Ответ больше делимого — это нормально: маленьких частей помещается много.', '4.5 : 0.15. Move both points two places: 450 : 15 = 30. The answer is bigger than the start, and that is fine: many small parts fit.'],
    ['Кто придумал', 'Who came up with them', 'Самаркандский учёный аль-Каши в XV веке уже свободно считал десятичными дробями. Европа привыкла к ним после книги Стевина 1585 года.', 'Al-Kashi of Samarkand worked freely with decimals in the 15th century. Europe took to them after Stevin’s book of 1585.'],
  ],
  'm5-percent': [
    ['Разбор: скидка на скидку', 'Worked example: discount on discount', 'Куртка 5000, скидка 20 %, потом ещё 10 %. 5000 · 0,8 = 4000, 4000 · 0,9 = 3600. Всего 28 %, а не 30: вторая скидка — от меньшей цены.', 'A 5000 jacket, 20 % off, then 10 % more. 5000 · 0.8 = 4000, 4000 · 0.9 = 3600. That is 28 % in all, not 30: the second is off a smaller price.'],
    ['Ловушка: туда и обратно', 'There and back', 'Цена выросла на 50 %, потом упала на 50 %. Было 100, стало 150, потом 75. Процент всегда от чего-то — спроси, от чего.', 'A price rises 50 %, then falls 50 %: 100, then 150, then 75. A percentage is always of something, so ask of what.'],
    ['Считай в уме', 'In your head', '10 % — сдвинь запятую. 5 % — половина от этого. 15 % от 640: 64 + 32 = 96. А 16 % от 25 равно 25 % от 16, то есть 4.', '10 %: move the point. 5 %: half of that. 15 % of 640: 64 + 32 = 96. And 16 % of 25 equals 25 % of 16, which is 4.'],
  ],
  'm5-mean': [
    ['Когда среднее обманывает', 'When the mean misleads', 'У девяти человек зарплата 20 тысяч, у десятого 820. Средняя 100 тысяч, но её не получает никто. Тогда берут медиану — число посередине: 20.', 'Nine people earn 20 thousand, the tenth 820. The mean is 100 thousand, yet nobody earns it. Then the median, the middle number, is better: 20.'],
    ['Разбор: какая оценка нужна', 'Worked example: the mark you need', 'Оценки 4, 3, 5, 4. Чтобы средняя стала 4,2, нужна сумма 4,2 · 5 = 21, а есть 16. Значит, нужна 5.', 'Marks 4, 3, 5, 4. For a mean of 4.2 you need a sum of 4.2 · 5 = 21 and have 16. So you need a 5.'],
    ['Как врут графики', 'How charts lie', 'Если ось начать не с нуля, а с 95, разница 96 и 98 выглядит втрое большей. Первым делом смотри на числа у оси.', 'Start the axis at 95 instead of zero and 98 looks three times 96. Look at the numbers on the axis first.'],
  ],
  'm5-lines-angles': [
    ['Почему 360 градусов', 'Why 360 degrees', 'Это выбрали в Вавилоне. 360 делится на 2, 3, 4, 5, 6, 8, 9, 10, 12, и год почти 360 дней. Половина круга — 180, четверть — 90.', 'Babylon chose it. 360 divides by 2, 3, 4, 5, 6, 8, 9, 10, 12, and a year is almost 360 days. Half a turn is 180, a quarter 90.'],
    ['Разбор: угол на часах', 'Worked example: clock angles', 'Между соседними часами 360 : 12 = 30°. В 4:00 угол 120°. А в 3:30 не 90°: часовая ушла на полделения, получится 75°.', 'Between hours there are 360 : 12 = 30°. At 4:00 the angle is 120°. At 3:30 it is not 90°: the hour hand has moved half a step, so it is 75°.'],
    ['Прямой угол из верёвки', 'A right angle from rope', 'Строители Египта, по преданию, завязывали 12 узлов и складывали треугольник 3, 4, 5. Угол получался ровно 90°. Попробуй сам.', 'Egyptian builders are said to have tied 12 knots and laid a 3, 4, 5 triangle. The angle came out exactly 90°. Try it.'],
  ],
  'm5-areas': [
    ['Разбор: ремонт', 'Worked example: tiling', 'Пол 3 × 4 м, плитка 30 × 30 см. 12 м² : 0,09 м² = 133,3. Нужно 134 и ещё около 10 % на подрезку — 148 штук.', 'A 3 × 4 m floor, tiles 30 × 30 cm. 12 m² : 0.09 m² = 133.3. You need 134 and about 10 % for cutting: 148.'],
    ['Один забор — разные участки', 'Same fence, different plots', 'Периметр 40 м: 1 × 19 даёт 19 м², 5 × 15 — 75, а квадрат 10 × 10 — 100. Самый выгодный прямоугольник — квадрат.', 'A 40 m fence: 1 × 19 gives 19 m², 5 × 15 gives 75, a 10 × 10 square 100. The best rectangle is a square.'],
    ['Частая ошибка', 'A common mistake', 'Стороны удвоили — площадь выросла не в 2, а в 4 раза. Пицца 40 см — это четыре по 20, а не две.', 'Double the sides and the area grows not 2 but 4 times. A 40 cm pizza equals four of 20 cm, not two.'],
  ],
  'm5-volume': [
    ['Разбор: сколько воды в аквариуме', 'Worked example: a fish tank', '50 × 30 × 40 см = 60 000 см³ = 60 л, масса воды 60 кг. Камень подняли — вода опустилась на 2 см: его объём 50 · 30 · 2 = 3000 см³.', '50 × 30 × 40 cm = 60,000 cm³ = 60 l, or 60 kg of water. Lift out a stone and the level drops 2 cm: its volume is 50 · 30 · 2 = 3000 cm³.'],
    ['Развёртка', 'The net', 'Разрежь коробку по рёбрам и разложи: шесть прямоугольников. У куба 11 разных развёрток. Найди хотя бы пять и склей.', 'Cut a box along its edges and flatten it: six rectangles. A cube has 11 different nets. Find at least five and fold them.'],
    ['Почему слон с толстыми ногами', 'Why elephants have thick legs', 'Увеличь зверя вдвое: объём и вес вырастут в 8 раз, а сечение ног только в 4. Поэтому муравья размером с дом быть не может.', 'Double an animal: volume and weight grow 8 times, leg section only 4. That is why a house-sized ant is impossible.'],
  ],
  'm5-triangles': [
    ['Почему мосты из треугольников', 'Why bridges use triangles', 'Квадрат из четырёх палочек легко складывается в ромб, а треугольник не сложить. Поэтому фермы мостов, кранов и крыш — из треугольников.', 'A square of four sticks easily squashes into a rhombus, a triangle cannot. So bridges, cranes and roofs are built of triangles.'],
    ['Разбор: бывает ли такой', 'Worked example: can it exist', 'Стороны 3, 4, 8? 3 + 4 = 7 < 8 — концы не сойдутся. 5, 6, 10: 11 > 10 — бывает. Проверяй две меньшие против большей.', 'Sides 3, 4, 8? 3 + 4 = 7 < 8, the ends do not meet. 5, 6, 10: 11 > 10, it exists. Check the two shorter against the longest.'],
    ['Оторви углы', 'Tear off the corners', 'Вырежи любой бумажный треугольник, оторви три угла и приложи друг к другу. Всегда выйдет прямая линия — 180°.', 'Cut any paper triangle, tear off its three corners and put them together. They always make a straight line, 180°.'],
  ],
};
