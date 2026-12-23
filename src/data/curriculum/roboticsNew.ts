import type { TopicInput } from './types';

/* New robotics topics, added to the end of their sections: everything the labs now have — the colour sensor, the
   gyroscope and IR, sensor charts, sumo strategy, maps and path finding, debugging, contests, the breadboard and the
   multimeter, buses and displays, addressable LEDs, steppers, power, programming the arm and a project from idea to
   robot. Keyed by section id. */

export const NEW_TOPICS: Record<string, TopicInput[]> = {
  'robotics-7-sensors': [
    {
      id: 'r7-color',
      title: ['Датчик цвета', 'The colour sensor'],
      intro: [
        'Датчик цвета освещает поверхность белым светом и измеряет, сколько вернулось красного, зелёного и синего. По соотношению трёх чисел робот узнаёт цвет: красную метку, зелёную зону, синий кубик.',
        'A colour sensor lights a surface with white light and measures how much red, green and blue comes back. From the ratio of the three numbers the robot tells the colour: a red mark, a green zone, a blue cube.',
      ],
      points: [
        ['Как устроен', 'How it works', 'У популярного TCS3200 матрица фотодиодов под красным, зелёным и синим фильтрами. Каждая группа выдаёт сигнал тем сильнее, чем больше света своего цвета на неё попало.', 'The popular TCS3200 has an array of photodiodes under red, green and blue filters. Each group gives a stronger signal the more light of its colour falls on it.'],
        ['От чисел к цвету', 'From numbers to a colour', 'Красная бумага: R = 180, G = 40, B = 35 — красный канал намного больше остальных. Белая: все три большие и почти равные. Чёрная: все три маленькие.', 'Red paper: R = 180, G = 40, B = 35, red far above the rest. White: all three large and nearly equal. Black: all three small.'],
        ['Калибровка', 'Calibration', 'Перед работой датчик показывают на белое и на чёрное и пересчитывают каждый канал в проценты. Без калибровки жёлтый под лампой легко спутать с белым.', 'Before use the sensor is shown white and black and each channel is rescaled to per cent. Uncalibrated, yellow under a lamp is easily mistaken for white.'],
        ['Код', 'The code', 'while color() != "red": motors(35, 35) — робот едет, пока не увидит красное, затем stop(). Так в лаборатории решают задачу «Цвета», где квадраты каждый раз меняются местами.', 'while color() != "red": motors(35, 35) — the robot drives until it sees red, then stop(). That is how the lab’s Colours task is solved, where the squares swap places every run.'],
        ['Расстояние и свет', 'Distance and light', 'Датчик держат в 5–10 мм от поверхности и закрывают от внешнего света бленды. Глянцевая поверхность даёт блик, и цвет читается хуже, чем у матовой.', 'The sensor is held 5–10 mm from the surface and shielded from outside light. A glossy surface makes a glare and reads worse than a matte one.'],
        ['Где используют', 'Where it is used', 'Сортировка деталей и фруктов на конвейере, задачи олимпиад с цветными зонами, принтеры, проверяющие цвет краски, умные лампы, подстраивающиеся под свет комнаты.', 'Sorting parts and fruit on a conveyor, olympiad tasks with coloured zones, printers checking ink colour, smart lamps that match the room light.'],
      ],
      sim: { robot: 'py' },
    },
    {
      id: 'r7-imu',
      title: ['Гироскоп и акселерометр MPU-6050', 'The MPU-6050 gyro and accelerometer'],
      intro: [
        'MPU-6050 — микросхема, в которой есть трёхосевой акселерометр (ускорение и сила тяжести) и трёхосевой гироскоп (скорость поворота). По ним робот знает свой наклон и как он поворачивается.',
        'The MPU-6050 is a chip with a three-axis accelerometer (acceleration and gravity) and a three-axis gyroscope (turn rate). From them a robot knows its tilt and how it turns.',
      ],
      points: [
        ['Акселерометр', 'The accelerometer', 'В покое он показывает силу тяжести 1 g, направленную вниз. Если плату наклонить, сила тяжести «распределяется» между осями, и по их соотношению находят угол: θ = atan(a_x / a_z).', 'At rest it shows gravity, 1 g pointing down. Tilt the board and gravity is shared between the axes; their ratio gives the angle: θ = atan(a_x / a_z).'],
        ['Гироскоп', 'The gyroscope', 'Гироскоп измеряет скорость поворота в °/с. Чтобы узнать угол, её складывают по времени: за 0,5 с при 40 °/с робот повернётся на 20°.', 'The gyro measures the turn rate in °/s. To get an angle it is added up over time: 0.5 s at 40 °/s turns the robot 20°.'],
        ['Комплементарный фильтр', 'The complementary filter', 'Акселерометр точен в среднем, но дрожит от толчков; гироскоп плавный, но «уплывает». Их смешивают: угол = 0,98 · (угол + ω · Δt) + 0,02 · угол_акселерометра. Получается и плавно, и без дрейфа.', 'The accelerometer is right on average but shakes with bumps; the gyro is smooth but drifts. They are blended: angle = 0.98 · (angle + ω · Δt) + 0.02 · accel_angle. Smooth and drift-free.'],
        ['Подключение по I²C', 'Wiring over I²C', 'Четыре провода: VCC, GND, SCL и SDA. На Arduino Uno SDA — это A4, SCL — A5. На ту же шину можно повесить OLED-экран: у каждого устройства свой адрес (у MPU-6050 — 0x68).', 'Four wires: VCC, GND, SCL and SDA. On an Arduino Uno SDA is A4 and SCL is A5. An OLED screen can share the bus: each device has its own address (0x68 for the MPU-6050).'],
        ['Электронный уровень', 'A spirit level', 'Миссия верстака: наклон tilt_x() переводят в число огней ленты: lit = (tx + 45) / 90 · 8. Ровно — горит половина, наклон вправо — больше, влево — меньше.', 'The bench mission: the tilt tilt_x() becomes a number of lit LEDs: lit = (tx + 45) / 90 · 8. Level lights half; tilt right lights more, left fewer.'],
        ['Где применяют', 'Where it is used', 'Телефон поворачивает экран, квадрокоптер держит горизонт, робот-балансир стоит на двух колёсах, фитнес-браслет считает шаги — везде похожие датчики.', 'A phone rotates its screen, a drone holds the horizon, a balancing robot stands on two wheels, a fitness band counts steps: similar sensors everywhere.'],
      ],
      formula: '\\theta = \\arctan\\dfrac{a_x}{a_z}',
      sim: { lab: 'electronics' },
    },
    {
      id: 'r7-ir',
      title: ['Инфракрасные датчики и пульт', 'Infrared sensors and the remote'],
      intro: [
        'Инфракрасный свет невидим для глаза, но его легко излучать и ловить. На нём работают пульты, датчики препятствий, датчики края стола и датчики движения.',
        'Infrared light is invisible to the eye but easy to emit and detect. Remotes, obstacle sensors, table-edge sensors and motion sensors all use it.',
      ],
      points: [
        ['ИК-пульт', 'The IR remote', 'Пульт мигает ИК-светодиодом с частотой 38 кГц, и в этих вспышках закодирован номер кнопки. Приёмник VS1838B выделяет только сигнал 38 кГц, поэтому лампы и солнце ему почти не мешают.', 'A remote flashes an IR LED at 38 kHz with the button code hidden in the flashes. The VS1838B receiver picks out only the 38 kHz signal, so lamps and sunlight hardly disturb it.'],
        ['Код', 'The code', 'key = ir_read(IR) — пустая строка, если ничего не нажато, или имя кнопки: if key == "right": stepper(STEP, 256). На Arduino то же делает библиотека IRremote.', 'key = ir_read(IR) gives an empty string if nothing is pressed, or the button name: if key == "right": stepper(STEP, 256). On an Arduino the IRremote library does the same.'],
        ['Датчик препятствия', 'The obstacle sensor', 'ИК-светодиод светит вперёд, фотодиод ловит отражение. Если предмет близко — отражение сильное, датчик выдаёт 0. Дальность 2–30 см регулируют винтом на модуле.', 'An IR LED shines ahead and a photodiode catches the reflection. A near object reflects strongly and the sensor outputs 0. The 2–30 cm range is set with a screw on the module.'],
        ['Датчик движения PIR', 'The PIR motion sensor', 'Пироэлектрический датчик замечает изменение теплового излучения: человек прошёл — на выходе 1. Он не измеряет расстояние, а только сообщает «что-то тёплое двигалось». Им включают свет и сигнализацию.', 'A pyroelectric sensor notices a change in heat radiation: a person walked by and the output is 1. It does not measure distance, only “something warm moved”. Lights and alarms use it.'],
        ['Камера телефона видит ИК', 'A phone camera sees IR', 'Наведи пульт на камеру телефона и нажми кнопку: на экране видно, как мигает светодиод. Так проверяют, работает ли пульт.', 'Point a remote at a phone camera and press a button: the screen shows the LED flashing. That is how a remote is tested.'],
      ],
      sim: { lab: 'electronics' },
    },
  ],
  'robotics-8-control': [
    {
      id: 'r8-plot',
      title: ['Графики датчиков и настройка регулятора', 'Sensor charts and tuning a controller'],
      intro: [
        'Глазом трудно заметить, что робот раскачивается чуть сильнее, чем вчера. График показаний датчика или ошибки за последние секунды сразу показывает, как ведёт себя регулятор.',
        'It is hard to see by eye that a robot sways a little more than yesterday. A chart of the sensor or error over the last seconds shows at once how the controller behaves.',
      ],
      points: [
        ['plot() в лаборатории', 'plot() in the lab', 'Команда plot(e) рисует значение на графике под полем — до трёх линий сразу: plot(e, u). Так же работает плоттер последовательного порта в Arduino IDE: Serial.println(e).', 'plot(e) draws a value on the chart under the field, up to three lines at once: plot(e, u). The Arduino IDE serial plotter works the same way: Serial.println(e).'],
        ['Как читать график', 'Reading the chart', 'Плавно уходящая к нулю ошибка — хорошо. Волны, которые затухают, — Kp великоват, добавь Kd. Волны, которые растут, — регулятор неустойчив, уменьши Kp.', 'An error easing to zero is good. Waves that die out: Kp is a bit large, add Kd. Waves that grow: the controller is unstable, cut Kp.'],
        ['Перерегулирование', 'Overshoot', 'Если ошибка проскакивает через ноль и уходит в другую сторону, это перерегулирование. Его меряют в процентах от начальной ошибки и стараются держать меньше 10–20 %.', 'If the error swings past zero to the other side, that is overshoot. It is measured as a share of the starting error and kept under 10–20 %.'],
        ['Время установления', 'Settling time', 'Время, за которое ошибка входит в узкую полосу около нуля и больше из неё не выходит. Чем оно меньше, тем быстрее робот выходит на линию или встаёт у стены.', 'The time for the error to enter a narrow band around zero and stay there. The shorter it is, the faster the robot gets onto the line or settles at the wall.'],
        ['Записывай опыты', 'Keep a log', 'Инженеры записывают: Kp, Kd, скорость, время круга, что видно на графике. Через десяток опытов становится понятно, куда двигать коэффициенты.', 'Engineers note down Kp, Kd, speed, lap time and what the chart shows. After a dozen runs it is clear which way to move the gains.'],
      ],
      sim: { robot: 'py' },
    },
  ],
  'robotics-9-behaviour': [
    {
      id: 'r9-sumo',
      title: ['Робо-сумо: стратегия', 'Robot sumo: strategy'],
      intro: [
        'В робо-сумо два робота стоят на круглом ринге и стараются вытолкнуть друг друга за край. Побеждает не самый сильный, а тот, чья программа лучше ищет соперника и бережёт себя от края.',
        'In robot sumo two robots on a round ring try to push each other over the edge. The winner is not the strongest but the one whose program finds the rival better and keeps itself off the edge.',
      ],
      points: [
        ['Ринг', 'The ring', 'Ринг чёрный с белой полосой по краю. Датчик линии снизу видит белое — значит, робот на краю и должен немедленно отъехать назад и развернуться.', 'The ring is black with a white band at the edge. A line sensor underneath that sees white means the robot is at the edge and must back off and turn at once.'],
        ['Приоритеты', 'Priorities', 'Проверки идут по важности: сначала край (иначе проиграешь сам), потом соперник впереди (атака), потом соперник сбоку (поворот к нему), и только потом поиск.', 'Checks go by importance: first the edge (or you lose by yourself), then a rival ahead (attack), then a rival to the side (turn to it), and only then search.'],
        ['Память о сопернике', 'Remembering the rival', 'Если соперник пропал из виду, разумно крутиться туда, где его видели в последний раз: turn = −1, если он был слева. Без памяти робот теряет время, поворачиваясь в другую сторону.', 'If the rival vanishes, spin toward where it was last seen: turn = −1 if it was on the left. Without memory the robot wastes time turning the wrong way.'],
        ['Физика толкания', 'The physics of pushing', 'Толкает тот, у кого больше сила тяги, а она ограничена сцеплением колёс: F ≤ μ · m · g. Поэтому сумоисты тяжёлые, низкие, с липкими шинами и ровным передним ножом.', 'The one with more traction pushes, and traction is limited by grip: F ≤ μ · m · g. That is why sumo robots are heavy, low, with sticky tyres and a flat front blade.'],
        ['Арена', 'The arena', 'В лаборатории можно выставить свою программу бойцом и сразиться с программами других учеников. Роботы стоят друг напротив друга, и у обоих одинаковые датчики — побеждает алгоритм.', 'In the lab you can put your program in the arena as a fighter and take on other learners’ programs. The robots face each other with the same sensors, so the algorithm wins.'],
        ['Правила соревнований', 'Contest rules', 'На настоящих турнирах ринг 77 см (мини-сумо) или 154 см, робот до 10 × 10 см и 500 г (мини) или 20 × 20 см и 3 кг. После сигнала роботы ждут 5 секунд — нельзя бросаться сразу.', 'At real contests the ring is 77 cm (mini sumo) or 154 cm, the robot up to 10 × 10 cm and 500 g (mini) or 20 × 20 cm and 3 kg. After the signal robots wait 5 seconds before moving.'],
      ],
      formula: 'F_{\\text{тяги}} \\le \\mu\\, m\\, g',
      sim: { robot: 'py' },
    },
    {
      id: 'r9-maps',
      title: ['Карта и поиск пути', 'Maps and path finding'],
      intro: [
        'Когда у робота есть карта, он может не блуждать, а сразу найти кратчайший путь. Поле делят на клетки, отмечают стены и запускают алгоритм поиска.',
        'When a robot has a map it need not wander: it can find the shortest path at once. The field is split into cells, walls are marked and a search algorithm runs.',
      ],
      points: [
        ['Сетка', 'The grid', 'Поле 240 × 150 см с клеткой 15 см — это 16 × 10 клеток. Каждая клетка либо свободна, либо занята стеной. Карта — просто таблица из нулей и единиц.', 'A 240 × 150 cm field with 15 cm cells is 16 × 10 cells. Each cell is free or taken by a wall. The map is just a table of noughts and ones.'],
        ['Волновой алгоритм', 'The wave algorithm', 'От финиша пускают «волну»: соседним клеткам пишут 1, их соседям — 2 и так далее, обходя стены. Потом робот едет со старта по убывающим числам — это кратчайший путь. Это поиск в ширину (BFS).', 'A “wave” spreads from the finish: neighbouring cells get 1, theirs 2 and so on, round the walls. Then the robot drives from the start along falling numbers: the shortest path. This is breadth-first search (BFS).'],
        ['Почему не правая рука', 'Why not the right hand', 'Правило правой руки не знает карты и проходит все тупики. Волновой алгоритм видит всё поле сразу и выбирает путь без лишних заездов — но для него нужна карта.', 'The right-hand rule knows no map and walks every dead end. The wave algorithm sees the whole field and picks a path with no detours, but it needs the map.'],
        ['A* и навигаторы', 'A* and navigators', 'Навигаторы и роботы-доставщики используют алгоритм A*: он похож на волну, но сначала проверяет клетки, которые ближе к цели «по прямой», и поэтому работает быстрее на больших картах.', 'Navigators and delivery robots use A*: like the wave, but it tries cells closer to the goal “as the crow flies” first, so it is faster on big maps.'],
        ['Своя карта', 'Your own map', 'В лаборатории «Своя карта» можно нарисовать стены, линию, старт и финиш, написать программу и отправить карту другу ссылкой. Хорошая тренировка — нарисовать лабиринт с «островом» и проверить, где ломается правило правой руки.', 'In the lab’s My map you draw walls, a line, a start and a finish, write a program and send the map to a friend by a link. Good practice: draw a maze with an “island” and see where the right-hand rule fails.'],
        ['SLAM', 'SLAM', 'Если карты заранее нет, робот строит её сам и одновременно определяет по ней своё место — это SLAM. Так работают роботы-пылесосы с лидаром.', 'With no map in advance, a robot builds one and locates itself on it at the same time: SLAM. Robot vacuums with lidars work this way.'],
      ],
      sim: { robot: 'py' },
    },
    {
      id: 'r9-debug',
      title: ['Отладка программ', 'Debugging programs'],
      intro: [
        'Программа почти никогда не работает с первого раза. Отладка — поиск и исправление ошибок — главный навык программиста роботов. Её делают не наугад, а по шагам.',
        'A program almost never works first time. Debugging, finding and fixing errors, is a robot programmer’s key skill. It is done step by step, not by guessing.',
      ],
      points: [
        ['Три вида ошибок', 'Three kinds of bugs', 'Синтаксические — нет двоеточия, лишний отступ: программа не запустится. Ошибки выполнения — деление на ноль, нет такой функции: программа остановится. Логические — программа работает, но делает не то: их найти труднее всего.', 'Syntax errors (a missing colon, a stray indent) stop the program starting. Runtime errors (division by zero, no such function) stop it running. Logic errors make it run but do the wrong thing: the hardest to find.'],
        ['Пошаговый режим', 'Step mode', 'Кнопка 🐞 запускает программу по одной строке: подсвечена строка, которая выполнится следующей, а рядом видны значения всех переменных. Сравни, что ты ожидал, с тем, что получилось.', 'The 🐞 button runs the program one line at a time: the next line is highlighted and every variable’s value is shown alongside. Compare what you expected with what happened.'],
        ['print — лучший друг', 'print is your friend', 'print("e =", e) в цикле показывает, как меняется величина. На Arduino то же делают через Serial.println и монитор порта. Только не печатай каждый проход — раз в 10 проходов достаточно.', 'print("e =", e) in the loop shows how a value changes. On an Arduino Serial.println and the serial monitor do the same. Do not print every pass: once in 10 is enough.'],
        ['Деление пополам', 'Halving', 'Если непонятно, где ошибка, закомментируй половину программы. Ошибка пропала — она в закомментированной половине. Так за несколько шагов находят строку даже в длинной программе.', 'If you cannot see where the bug is, comment out half the program. If the bug goes, it is in that half. A few steps find the line even in a long program.'],
        ['Проверь железо', 'Check the hardware', 'Иногда программа права, а провод — нет. Мультиметр покажет, есть ли 5 В на датчике; монитор порта — меняются ли его показания. Предупреждения верстака подскажут, что к выводу ничего не подключено.', 'Sometimes the program is right and a wire is not. A multimeter shows whether a sensor gets 5 V; the serial monitor whether its readings change. The bench warns when nothing is wired to a pin.'],
        ['Спроси наставника', 'Ask the mentor', 'Если ошибка непонятна, кнопка «Спросить наставника» отправит ИИ-наставнику код и текст ошибки — он объяснит, что не так, простыми словами.', 'If a bug is unclear, the Ask the mentor button sends the AI mentor the code and the error, and it explains in plain words what is wrong.'],
      ],
      sim: { robot: 'py' },
    },
    {
      id: 'r9-contest',
      title: ['Соревнования и олимпиады по робототехнике', 'Robotics contests and olympiads'],
      intro: [
        'На соревнованиях робот должен выполнить задание за ограниченное время на незнакомом поле. Это учит думать о надёжности: робот, который работает девять раз из десяти, лучше быстрого, но капризного.',
        'At a contest a robot must do a task in limited time on an unfamiliar field. It teaches reliability: a robot that works nine times in ten beats a fast but fussy one.',
      ],
      points: [
        ['Какие бывают', 'What there is', 'WRO (Всемирная олимпиада роботов) — задачи на поле с кубиками и зонами. РобоФест, FIRST LEGO League, гонки по линии, сумо, Micromouse (лабиринт), футбол роботов. В Кыргызстане проводят республиканские олимпиады и отборы на WRO.', 'WRO (World Robot Olympiad) has field tasks with cubes and zones. Then RoboFest, FIRST LEGO League, line racing, sumo, Micromouse (mazes) and robot football. Kyrgyzstan holds national olympiads and WRO trials.'],
        ['Как считают баллы', 'How points are scored', 'Баллы дают за каждое выполненное действие: забрал груз, поставил в зону, вернулся на финиш. За скорость — бонус, за касание стены или выезд за поле — штраф или конец попытки.', 'Points come for each action done: picked a load, placed it in a zone, returned to the finish. Speed earns a bonus; touching a wall or leaving the field is a penalty or ends the attempt.'],
        ['Олимпиада в лаборатории', 'The olympiad in the lab', 'Задача «Олимпиада»: три груза, склад в центре и возврат на базу. 15 баллов за груз, 25 за возвращение, до 30 за скорость. Лучшее время недели попадает в общий рейтинг.', 'The Olympiad task: three loads, a warehouse in the middle and a return to base. 15 points per load, 25 for the return, up to 30 for speed. The best time of the week goes on the leaderboard.'],
        ['Надёжность', 'Reliability', 'Опытные команды не гонят на пределе: они ставят скорость, при которой робот проходит задание 10 раз подряд. Повороты по гироскопу и выравнивание о стены делают маршрут повторяемым.', 'Experienced teams do not run at the limit: they pick a speed at which the robot completes the task 10 times in a row. Gyro turns and squaring up against walls make the route repeatable.'],
        ['Функции для маршрута', 'Functions for the route', 'Маршрут удобно собирать из функций: def leg(d): forward(d, 70); right(90, 70). Изменилось поле — меняют пару чисел, а не всю программу.', 'A route is best built from functions: def leg(d): forward(d, 70); right(90, 70). If the field changes, you change a couple of numbers, not the whole program.'],
        ['Работа в команде', 'Teamwork', 'В команде делят роли: конструктор, программист, тестировщик, капитан. Ведут журнал: что меняли, что получилось. Судьи часто спрашивают, как вы пришли к решению.', 'A team splits roles: builder, programmer, tester, captain. Keep a log of what was changed and what came of it. Judges often ask how you reached your solution.'],
      ],
      sim: { robot: 'py' },
    },
  ],
  'robotics-10-electronics': [
    {
      id: 'r10-circuit',
      title: ['Закон Ома, макетная плата и мультиметр', 'Ohm’s law, the breadboard and the multimeter'],
      intro: [
        'Чтобы собрать схему робота и проверить её, нужны три вещи: закон Ома (сколько тока пойдёт), макетная плата (собрать без пайки) и мультиметр (измерить, что получилось).',
        'To build a robot circuit and check it you need three things: Ohm’s law (how much current will flow), a breadboard (to build without soldering) and a multimeter (to measure the result).',
      ],
      points: [
        ['Закон Ома', 'Ohm’s law', 'Ток в цепи равен напряжению, делённому на сопротивление: I = U / R. Резистор 1 кОм на 5 В пропускает 5 мА. Чем больше сопротивление, тем меньше ток.', 'The current equals the voltage divided by the resistance: I = U / R. A 1 kΩ resistor on 5 V passes 5 mA. More resistance, less current.'],
        ['Макетная плата', 'The breadboard', 'В плате ряды отверстий соединены внутри полосками: пять отверстий одного столбика — одна цепь. Вдоль краёв идут длинные шины «+» и «−» для питания. Детали втыкают, а соединяют проводами-перемычками.', 'Inside a breadboard the holes are joined in strips: the five holes of one column are one net. Long “+” and “−” rails along the edges carry power. Parts plug in and jumper wires join them.'],
        ['Типичная ошибка', 'A classic mistake', 'Если вставить обе ножки детали в одну полоску, она окажется закорочена сама на себя и работать не будет. Ножки ставят в разные столбики, а через центральную канавку — микросхемы.', 'Put both legs of a part in one strip and it is shorted on itself and will not work. Legs go in different columns, and chips straddle the central groove.'],
        ['Мультиметр: напряжение', 'The multimeter: voltage', 'В режиме V щупы ставят параллельно: чёрный на GND, красный на точку. На выводе с HIGH — 5 В, с LOW — 0, с ШИМ — среднее значение. Так проверяют, приходит ли питание к датчику.', 'On V the probes go in parallel: black on GND, red on the point. A HIGH pin reads 5 V, LOW 0, PWM the average. That is how you check a sensor gets power.'],
        ['Мультиметр: ток и прозвонка', 'Current and continuity', 'Чтобы измерить ток, мультиметр включают в разрыв цепи. Режим прозвонки пищит, если между щупами есть соединение, — так ищут оборванный провод или замыкание.', 'To measure current the meter goes into a break in the circuit. Continuity mode beeps when the probes are connected: that is how a broken wire or a short is found.'],
        ['Делитель напряжения', 'The voltage divider', 'Два резистора последовательно делят напряжение: U_вых = U · R₂ / (R₁ + R₂). Так 6 В батареи превращают в 3 В для аналогового входа, чтобы следить за зарядом.', 'Two resistors in series divide a voltage: U_out = U · R₂ / (R₁ + R₂). That turns a 6 V battery into 3 V for an analogue input to watch the charge.'],
      ],
      formula: 'I = \\dfrac{U}{R}',
      sim: { lab: 'electronics' },
    },
    {
      id: 'r10-bus',
      title: ['Шины I²C, UART и экраны', 'I²C and UART buses and screens'],
      intro: [
        'Сложные датчики и экраны общаются с контроллером не одним сигналом, а сообщениями по шине. Шина экономит выводы: по двум проводам I²C можно подключить десятки устройств.',
        'Complex sensors and screens talk to the controller in messages over a bus, not with one signal. A bus saves pins: dozens of devices can share the two I²C wires.',
      ],
      points: [
        ['I²C', 'I²C', 'Два провода: SDA (данные) и SCL (такты). У каждого устройства свой адрес: OLED — 0x3C, LCD 1602 с переходником — 0x27, MPU-6050 — 0x68. Контроллер обращается к нужному по адресу.', 'Two wires: SDA (data) and SCL (clock). Each device has its own address: an OLED is 0x3C, an LCD 1602 with a backpack 0x27, an MPU-6050 0x68. The controller calls the one it wants by address.'],
        ['UART', 'UART', 'Последовательный порт: TX одного устройства соединяют с RX другого и наоборот. Через UART работают монитор порта, Bluetooth-модуль HC-05 и GPS. Скорость обеих сторон должна совпадать, например 9600 бод.', 'The serial port: one device’s TX goes to the other’s RX and back. The serial monitor, the HC-05 Bluetooth module and GPS all use UART. Both sides must agree on speed, say 9600 baud.'],
        ['LCD 1602', 'The LCD 1602', 'Две строки по 16 символов. lcd_print(0, "Dist 25 cm") — вывести текст в первую строку. Удобен, чтобы робот показывал показания датчиков без компьютера.', 'Two lines of 16 characters. lcd_print(0, "Dist 25 cm") writes to the first line. Handy for a robot to show its readings without a computer.'],
        ['OLED 128×64', 'The OLED 128×64', 'Графический экран: 128 × 64 точки, каждая светится сама. Можно писать текст и рисовать: oled_text(0, 0, "Hi"), oled_circle(64, 32, 10), oled_rect, oled_line. Каждый кадр начинают с oled_clear().', 'A graphic screen: 128 × 64 dots that each light themselves. Text and drawing: oled_text(0, 0, "Hi"), oled_circle(64, 32, 10), oled_rect, oled_line. Each frame starts with oled_clear().'],
        ['Подтягивающие резисторы', 'Pull-up resistors', 'Линии I²C должны быть подтянуты к питанию резисторами 4,7–10 кОм. На готовых модулях они обычно уже стоят, поэтому всё работает «из коробки».', 'The I²C lines must be pulled up to power with 4.7–10 kΩ resistors. Ready modules usually have them on board, so everything works out of the box.'],
        ['Сканер шины', 'A bus scanner', 'Если экран не отвечает, запускают скетч-сканер: он перебирает адреса и печатает, кто откликнулся. Так узнают реальный адрес модуля и проверяют провода.', 'If a screen does not answer, run a scanner sketch: it tries every address and prints who replied. That reveals the module’s real address and checks the wiring.'],
      ],
      sim: { lab: 'electronics' },
    },
    {
      id: 'r10-neopixel',
      title: ['Адресные светодиоды NeoPixel', 'NeoPixel addressable LEDs'],
      intro: [
        'В ленте WS2812 (NeoPixel) у каждого светодиода свой маленький чип. По одному проводу DIN плата передаёт цвета по очереди: первый светодиод забирает свой и передаёт остальное дальше.',
        'In a WS2812 (NeoPixel) strip every LED has its own tiny chip. Over one DIN wire the board sends colours in turn: the first LED keeps its own and passes the rest along.',
      ],
      points: [
        ['Цвет — три числа', 'A colour is three numbers', 'pixel(NEO, 0, 255, 0, 0) — первый светодиод красный, pixel(NEO, 7, 0, 0, 255) — восьмой синий. pixels_fill(NEO, 255, 120, 0) красит всю ленту оранжевым.', 'pixel(NEO, 0, 255, 0, 0) makes the first LED red, pixel(NEO, 7, 0, 0, 255) the eighth blue. pixels_fill(NEO, 255, 120, 0) paints the whole strip orange.'],
        ['Бегущий огонёк', 'A running light', 'head = (millis() // 120) % 8 — номер светодиода, который горит сейчас; он сдвигается каждые 120 мс. Остальные гасят — и огонёк бежит по ленте.', 'head = (millis() // 120) % 8 is the number of the LED lit now; it moves every 120 ms. The others are turned off, so the light runs along the strip.'],
        ['Ток ленты', 'The strip’s current', 'Один светодиод на полной белой яркости берёт до 60 мА. Лента из 8 — до 0,5 А, из 60 — до 3,6 А! Длинные ленты питают от отдельного блока 5 В, а не от USB.', 'One LED at full white draws up to 60 mA. Eight take up to 0.5 A, sixty up to 3.6 A! Long strips get their own 5 V supply, not USB.'],
        ['Шкала-индикатор', 'A bar indicator', 'Ленту удобно делать шкалой: lit = value * 9 // 1024 огней по показанию потенциометра или наклону гироскопа. Так робот показывает заряд, расстояние или громкость.', 'A strip makes a handy bar: lit = value * 9 // 1024 LEDs from a potentiometer or the gyro tilt. A robot can show charge, distance or loudness this way.'],
        ['Совет', 'A tip', 'Между выводом и DIN ставят резистор 300–500 Ом, а на питание ленты — конденсатор 1000 мкФ. Это защищает первый светодиод от выбросов при включении.', 'A 300–500 Ω resistor goes between the pin and DIN and a 1000 µF capacitor across the strip’s supply. They protect the first LED from spikes at power-up.'],
      ],
      formula: 'I_{\\max} \\approx n \\cdot 60\\,\\text{мА}',
      sim: { lab: 'electronics' },
    },
    {
      id: 'r10-stepper',
      title: ['Шаговый двигатель', 'The stepper motor'],
      intro: [
        'Шаговый двигатель поворачивается не плавно, а точными шагами. Подали нужную последовательность импульсов — вал повернулся ровно на заданный угол, без всяких датчиков.',
        'A stepper motor turns not smoothly but in exact steps. Send the right sequence of pulses and the shaft turns exactly the angle asked for, with no sensors at all.',
      ],
      points: [
        ['Как устроен', 'How it works', 'Внутри — несколько обмоток вокруг зубчатого ротора. Включая обмотки по очереди, «перетягивают» ротор на один зуб. Порядок включения задаёт направление, частота — скорость.', 'Inside are several coils round a toothed rotor. Switching the coils in turn pulls the rotor on by one tooth. The order sets the direction, the rate sets the speed.'],
        ['28BYJ-48', 'The 28BYJ-48', 'Учебный шаговик с редуктором: 2048 шагов на оборот выходного вала, то есть шаг ≈ 0,18°. stepper(STEP, 512) поворачивает вал на четверть оборота (90°).', 'A classroom stepper with a gearbox: 2048 steps per output turn, so a step ≈ 0.18°. stepper(STEP, 512) turns the shaft a quarter turn (90°).'],
        ['Драйвер', 'The driver', '28BYJ-48 подключают через плату ULN2003: четыре входа IN1–IN4 на цифровые выводы и питание 5 В. Для больших шаговиков NEMA 17 в 3D-принтерах ставят драйверы A4988 с выводами STEP и DIR.', 'The 28BYJ-48 connects through a ULN2003 board: four inputs IN1–IN4 to digital pins and 5 V power. Big NEMA 17 steppers in 3D printers use A4988 drivers with STEP and DIR pins.'],
        ['Пропуск шагов', 'Skipped steps', 'Если нагрузка слишком велика или импульсы идут слишком быстро, ротор не успевает и «теряет» шаги. Тогда контроллер думает, что вал повернулся, а он стоит. Поэтому скорость шаговика ограничивают.', 'If the load is too heavy or pulses come too fast, the rotor cannot follow and loses steps. The controller then thinks the shaft turned while it did not, so stepper speed is limited.'],
        ['Где применяют', 'Where it is used', '3D-принтеры, станки с ЧПУ, сканеры, поворотные столы камер, жалюзи, телескопы — везде, где нужно точно повернуть или передвинуть на заданное расстояние.', '3D printers, CNC machines, scanners, camera turntables, blinds, telescopes: wherever something must be turned or moved an exact amount.'],
      ],
      formula: '\\varphi = \\dfrac{N}{2048} \\cdot 360^\\circ',
      sim: { lab: 'electronics' },
    },
    {
      id: 'r10-power',
      title: ['Питание робота', 'Powering a robot'],
      intro: [
        'Робот без хорошего питания ведёт себя странно: перезагружается, едет рывками, путает показания датчиков. Питание выбирают по току моторов и времени работы.',
        'A robot with poor power behaves oddly: it resets, jerks and misreads its sensors. Power is chosen from the motors’ current and the running time.',
      ],
      points: [
        ['Ёмкость и время работы', 'Capacity and running time', 'Ёмкость аккумулятора пишут в мА·ч. Аккумулятор 2000 мА·ч при токе 500 мА проработает около 2000 / 500 = 4 часов (на деле чуть меньше).', 'Battery capacity is given in mAh. A 2000 mAh battery at 500 mA lasts about 2000 / 500 = 4 hours (a little less in practice).'],
        ['Какие бывают', 'What there is', '4 батарейки АА дают 6 В. Литий-ионный аккумулятор 18650 — 3,7 В, два последовательно — 7,4 В. Литий-полимерные (LiPo) лёгкие и мощные, их ставят в дроны и гоночных роботов.', 'Four AA cells give 6 V. An 18650 lithium-ion cell gives 3.7 V; two in series give 7.4 V. Lithium polymer (LiPo) packs are light and powerful, used in drones and racing robots.'],
        ['Стабилизатор', 'The regulator', 'Плата Arduino сама понижает напряжение с 7–12 В до 5 В встроенным стабилизатором. Моторы же питают прямо от аккумулятора через драйвер, а не от вывода 5 В платы.', 'An Arduino board steps 7–12 V down to 5 V with its built-in regulator. The motors take power straight from the battery through the driver, not from the board’s 5 V pin.'],
        ['Общая земля', 'A common ground', 'Если у моторов и платы разные источники, их минусы (GND) обязательно соединяют. Без общей земли сигналы управления «висят в воздухе», и драйвер не понимает команд.', 'If the motors and the board have separate supplies, their minuses (GND) must be joined. Without a common ground the control signals float and the driver cannot read them.'],
        ['Безопасность', 'Safety', 'Литиевые аккумуляторы нельзя замыкать, разряжать «в ноль» и заряжать без специальной платы: они могут вздуться и загореться. Заряжают их под присмотром.', 'Lithium batteries must not be shorted, run flat or charged without a proper board: they can swell and catch fire. Charge them under supervision.'],
      ],
      formula: 't \\approx \\dfrac{C}{I}',
      sim: { robot: 'parts' },
    },
  ],
  'robotics-11-arms': [
    {
      id: 'r11-armcode',
      title: ['Программирование манипулятора', 'Programming a robot arm'],
      intro: [
        'Промышленную руку программируют двумя способами: обучением показом (оператор ставит позы, робот запоминает) и программой с координатами. Во втором случае обратную кинематику решает сам контроллер.',
        'An industrial arm is programmed two ways: by teaching (an operator sets poses and the robot records them) and by a program with coordinates. In the second, the controller solves the inverse kinematics itself.',
      ],
      points: [
        ['Команды', 'The commands', 'move_to(x, z, h) — привести захват в точку стола (x; z) на высоту h; grip() — сжать, release() — разжать. base(90), shoulder(60) поворачивают отдельный сустав.', 'move_to(x, z, h) brings the gripper to table point (x; z) at height h; grip() closes, release() opens. base(90) and shoulder(60) turn one joint.'],
        ['«Взять и положить»', 'Pick and place', 'Классическая последовательность: над предметом → опуститься → сжать → подняться → над целью → опуститься → разжать → подняться. Подъёмы нужны, чтобы не тащить предмет по столу и не задеть соседей.', 'The classic sequence: above the object → down → close → up → above the target → down → open → up. The lifts stop the object being dragged across the table and knocking others.'],
        ['Координаты из датчиков', 'Coordinates from sensors', 'Предметы лежат каждый раз по-новому, поэтому координаты берут не «на глаз», а от датчика: cube_x("red") и cube_z("red") — где лежит красный кубик. На заводе это делает камера.', 'Objects lie somewhere new each time, so coordinates come from a sensor, not by eye: cube_x("red") and cube_z("red") say where the red cube is. In a factory a camera does it.'],
        ['Функция на всё', 'One function for all', 'def carry(color, level): … — одна функция переносит кубик любого цвета на нужный ярус. Затем цикл for c in ["red", "green", "blue"]: carry(c, level) собирает башню по порядку.', 'def carry(color, level): … moves a cube of any colour to the right layer. Then for c in ["red", "green", "blue"]: carry(c, level) builds a tower in order.'],
        ['Траектория', 'The path', 'Если просто задать конечные углы, суставы поедут каждый со своей скоростью, и захват опишет кривую. Чтобы двигаться по прямой, путь делят на много малых шагов и решают кинематику для каждого.', 'Just setting the final angles makes each joint move at its own pace and the gripper traces a curve. To move in a straight line the path is split into many small steps, each solved with kinematics.'],
        ['Безопасность', 'Safety', 'Промышленный робот очень силён и быстр, поэтому его ставят в клетку со световым барьером: человек вошёл — робот остановился. Коллаборативные роботы (коботы) работают рядом с людьми, но медленно и с датчиками силы.', 'An industrial robot is very strong and fast, so it sits in a cage with a light curtain: a person enters and it stops. Collaborative robots (cobots) work beside people, but slowly and with force sensors.'],
      ],
      sim: { robot: 'arm' },
    },
    {
      id: 'r11-project',
      title: ['Проект: от идеи до робота', 'A project: from idea to robot'],
      intro: [
        'Настоящий робот начинается не с проводов, а с вопроса: какую задачу он решает? Дальше — список требований, выбор деталей в бюджет, сборка, программа и испытания.',
        'A real robot starts not with wires but with a question: what problem does it solve? Then a list of requirements, parts chosen within budget, assembly, a program and tests.',
      ],
      points: [
        ['Требования', 'Requirements', 'Запиши, что робот должен уметь: «ночью сам включать свет», «ездить по линии быстрее 20 с за круг». Требования проверяемы — по ним потом понятно, получилось или нет.', 'Write down what the robot must do: “switch the light on by itself at night”, “lap the line in under 20 s”. Requirements are testable: they show later whether it worked.'],
        ['Выбор деталей', 'Choosing parts', 'Для каждой задачи — своя деталь: свет — фоторезистор, расстояние — HC-SR04, Wi-Fi — ESP32. Проверь выводы, ток и уровни: хватит ли ШИМ-выводов, тянет ли питание моторы, совпадают ли 3,3 и 5 В.', 'Each job needs its part: light, a photoresistor; distance, an HC-SR04; Wi-Fi, an ESP32. Check pins, current and levels: enough PWM pins, enough power for the motors, matching 3.3 and 5 V.'],
        ['Бюджет и список покупок', 'Budget and shopping list', 'Сложи цены деталей, не забыв макетную плату, провода и кабель USB. В «Робо-мастерской» и на верстаке список покупок собирается сам и выгружается в таблицу.', 'Add up the part prices, not forgetting the breadboard, wires and a USB cable. In the Robot workshop and on the bench the shopping list builds itself and exports to a table.'],
        ['Сначала на симуляторе', 'Simulator first', 'Схему и программу удобно сначала проверить на верстаке: ничего не сгорит, а ошибки видны сразу. Потом та же программа запускается на настоящей плате Pico или ESP32.', 'It is handy to test the circuit and program on the bench first: nothing burns and bugs show at once. Then the same program runs on a real Pico or ESP32.'],
        ['Испытания', 'Testing', 'Проверяй по частям: сначала каждый датчик, потом моторы, потом всё вместе. Записывай результаты испытаний и сравнивай с требованиями.', 'Test in parts: each sensor first, then the motors, then everything together. Record the test results and compare them with the requirements.'],
        ['Защита проекта', 'Presenting the project', 'Расскажи: какую проблему решает робот, как он устроен, что не получилось и как ты это исправил. Видео работы робота убеждает лучше любых слов.', 'Explain what problem the robot solves, how it is built, what went wrong and how you fixed it. A video of the robot at work convinces better than any words.'],
      ],
      sim: { robot: 'parts' },
    },
  ],
};
