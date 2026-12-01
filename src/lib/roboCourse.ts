// A ready school course in robotics: eight 45-minute lessons, each with a plan, a topic from the textbook (its quiz
// is the check of the theory), lab practice that counts itself as done, assessment criteria and homework.
// A teacher assigns the whole course with one button; the course is also shown on the robotics landing page.

type T2 = { ru: string; en: string };
const t = (ru: string, en: string): T2 => ({ ru, en });

export interface Lesson {
  n: number;
  title: T2;
  goal: T2;
  /** the textbook topic whose quiz checks the theory */
  topic: string;
  /** lab practice keys from labTasks.ts */
  labs: string[];
  /** the lesson, step by step: minutes and what happens */
  plan: [number, T2][];
  /** marks: what is enough for 5, 4 and 3 */
  marks: [T2, T2, T2];
  homework: T2;
  terms: T2;
}

export const COURSE: Lesson[] = [
  {
    n: 1,
    title: t('Что такое робот', 'What a robot is'),
    goal: t('Понять, из чего состоит любой робот: датчики, «мозг»-микроконтроллер, исполнители и питание.', 'See what every robot is made of: sensors, a microcontroller “brain”, actuators and power.'),
    topic: 'r5-what',
    labs: ['parts-assembly-uno', 'parts-quiz-uno'],
    plan: [
      [5, t('Разговор: какие роботы вас окружают (пылесос, лифт, банкомат). Чем робот отличается от простой машины?', 'Talk: which robots are around us (a vacuum cleaner, a lift, a cash machine)? How is a robot different from a plain machine?')],
      [10, t('Теория: схема «датчики → контроллер → исполнители». Разбираем учебного робота в «Детали 3D».', 'Theory: the “sensors → controller → actuators” chain. Take the classroom robot apart in Parts 3D.')],
      [20, t('Практика: собрать Arduino Uno из деталей и пройти викторину «Найди деталь».', 'Practice: assemble an Arduino Uno from its pieces and pass the find-the-part quiz.')],
      [10, t('Тест по теме и обсуждение: какие датчики нужны роботу-пылесосу?', 'The topic quiz and a talk: which sensors does a robot vacuum need?')],
    ],
    marks: [
      t('Собрал плату, прошёл викторину без подсказок, сам назвал датчики и исполнители у трёх роботов.', 'Assembled the board, passed the quiz without hints, named the sensors and actuators of three robots.'),
      t('Собрал плату и прошёл викторину, с одной-двумя ошибками.', 'Assembled the board and passed the quiz with one or two mistakes.'),
      t('Собрал плату с подсказками учителя.', 'Assembled the board with the teacher’s help.'),
    ],
    homework: t('Найти дома три устройства с датчиками и записать: что измеряет датчик и что делает устройство.', 'Find three devices with sensors at home and write down what the sensor measures and what the device does.'),
    terms: t('робот, датчик, микроконтроллер, исполнительное устройство', 'robot, sensor, microcontroller, actuator'),
  },
  {
    n: 2,
    title: t('Алгоритм: программа из блоков', 'Algorithms: a program from blocks'),
    goal: t('Составлять линейные алгоритмы из команд движения и видеть, как робот их выполняет.', 'Build linear algorithms from motion commands and watch the robot carry them out.'),
    topic: 'r5-algo',
    labs: ['robot-first', 'robot-square'],
    plan: [
      [5, t('Игра «робот-ученик»: один ученик даёт команды, другой их выполняет буквально.', 'The “robot pupil” game: one student gives commands, another follows them literally.')],
      [10, t('Теория: алгоритм, команда, исполнитель. Энкодер считает обороты колёс, гироскоп — угол поворота.', 'Theory: an algorithm, a command, an executor. An encoder counts wheel turns, a gyroscope the turn angle.')],
      [25, t('Практика в «Блоках»: «Первые шаги», затем квадрат. Включить «Эта же программа на Python» и сравнить.', 'Practice in Blocks: First steps, then a square. Turn on “The same program in Python” and compare.')],
      [5, t('Итог: сколько команд в квадрате? Можно ли короче? (подводка к циклам)', 'Summing up: how many commands make a square? Can it be shorter? (leads to loops)')],
    ],
    marks: [t('Обе миссии, программа без лишних команд, объясняет каждую.', 'Both missions, no spare commands, explains each one.'), t('Обе миссии выполнены.', 'Both missions done.'), t('Выполнена первая миссия.', 'The first mission done.')],
    homework: t('Написать на бумаге алгоритм проезда робота по комнате от двери до окна.', 'Write on paper an algorithm that drives the robot from the door to the window.'),
    terms: t('алгоритм, команда, энкодер, гироскоп', 'algorithm, command, encoder, gyroscope'),
  },
  {
    n: 3,
    title: t('Циклы и первый код на Python', 'Loops and the first Python code'),
    goal: t('Заменять повторы циклом и перейти от блоков к тексту программы на Python.', 'Replace repetition with a loop and move from blocks to a Python program.'),
    topic: 'r5-loop',
    labs: ['robot-star', 'robot-py-square', 'robot-py-star'],
    plan: [
      [5, t('Вспоминаем квадрат из 8 блоков. Как сказать «повтори 4 раза»?', 'Recall the 8-block square. How do you say “repeat 4 times”?')],
      [10, t('Теория: цикл for i in range(n), отступы в Python, номер строки в ошибке.', 'Theory: the for i in range(n) loop, indentation in Python, the line number in an error.')],
      [25, t('Практика: звезда из блоков, затем квадрат и звезда на Python. Кнопка 🐞 — выполнить по шагам и смотреть переменные.', 'Practice: a star from blocks, then a square and a star in Python. The 🐞 button runs it step by step showing the variables.')],
      [5, t('Тест по теме.', 'The topic quiz.')],
    ],
    marks: [t('Все три миссии, сам объясняет угол поворота звезды (144°).', 'All three missions; explains the star’s 144° turn.'), t('Две миссии на Python.', 'Both Python missions.'), t('Звезда из блоков.', 'The block star.')],
    homework: t('Придумать программу-узор в «Песочнице» и прислать её текст.', 'Make a pattern program in the Sandbox and send its text.'),
    terms: t('цикл, тело цикла, отступ, отладка', 'loop, loop body, indentation, debugging'),
  },
  {
    n: 4,
    title: t('Первая схема на Arduino', 'The first Arduino circuit'),
    goal: t('Собрать и запрограммировать цепь со светодиодом и кнопкой: цифровой выход и вход.', 'Build and program a circuit with an LED and a button: a digital output and input.'),
    topic: 'r10-led',
    labs: ['bench-blink', 'bench-button'],
    plan: [
      [5, t('Зачем светодиоду резистор? Закон Ома на пальцах.', 'Why does an LED need a resistor? Ohm’s law in plain words.')],
      [10, t('Теория: пины, HIGH/LOW, digital_write и digital_read. Гайд по электронике: главы про ток и светодиод.', 'Theory: pins, HIGH/LOW, digital_write and digital_read. The electronics guide chapters on current and LEDs.')],
      [25, t('Практика на верстаке: «Мигалка» и «Кнопка». Включить мультиметр и измерить напряжение на пине. Сравнить с кодом Arduino C++.', 'Practice on the workbench: Blink and Button. Turn on the multimeter and measure the pin voltage. Compare with the Arduino C++ code.')],
      [5, t('Тест по теме.', 'The topic quiz.')],
    ],
    marks: [t('Обе схемы собраны без «собрать за меня», объясняет роль резистора.', 'Both circuits built without “wire it for me”; explains the resistor.'), t('Обе схемы работают.', 'Both circuits work.'), t('Работает «Мигалка».', 'Blink works.')],
    homework: t('Посчитать резистор для светодиода от 5 В при токе 15 мА.', 'Work out the resistor for an LED on 5 V at 15 mA.'),
    terms: t('пин, цифровой сигнал, резистор, макетная плата', 'pin, digital signal, resistor, breadboard'),
  },
  {
    n: 5,
    title: t('Аналоговые сигналы и ШИМ', 'Analogue signals and PWM'),
    goal: t('Читать аналоговые датчики (0–1023) и плавно управлять яркостью и сервоприводом.', 'Read analogue sensors (0–1023) and smoothly control brightness and a servo.'),
    topic: 'r10-pwm',
    labs: ['bench-dimmer', 'bench-night', 'bench-servo'],
    plan: [
      [5, t('Как сделать светодиод «наполовину» включённым, если пин умеет только 0 и 5 В?', 'How can an LED be “half on” if a pin only does 0 and 5 V?')],
      [10, t('Теория: АЦП, analog_read, ШИМ и коэффициент заполнения. Виджеты АЦП и ШИМ в гайде.', 'Theory: the ADC, analog_read, PWM and duty cycle. The ADC and PWM widgets in the guide.')],
      [25, t('Практика: «Диммер», «Ночник», «Сервопривод». Мультиметр в режиме осциллографа: увидеть импульсы ШИМ.', 'Practice: Dimmer, Night light, Servo. The multimeter’s scope view shows the PWM pulses.')],
      [5, t('Тест по теме.', 'The topic quiz.')],
    ],
    marks: [t('Все три схемы, объясняет map() и заполнение ШИМ.', 'All three circuits; explains map() and the PWM duty.'), t('Две схемы.', 'Two circuits.'), t('Одна схема.', 'One circuit.')],
    homework: t('Какое значение analog_write даст 40 % яркости? Посчитать и проверить на верстаке.', 'Which analog_write value gives 40 % brightness? Work it out and check on the bench.'),
    terms: t('АЦП, аналоговый сигнал, ШИМ, сервопривод', 'ADC, analogue signal, PWM, servo'),
  },
  {
    n: 6,
    title: t('Дальномер и обратная связь', 'The rangefinder and feedback'),
    goal: t('Использовать ультразвуковой дальномер и строить программу, которая реагирует на мир.', 'Use an ultrasonic rangefinder and write a program that reacts to the world.'),
    topic: 'r7-sonar',
    labs: ['bench-parking', 'robot-py-wall'],
    plan: [
      [5, t('Как летучая мышь видит в темноте? s = v · t / 2.', 'How does a bat see in the dark? s = v · t / 2.')],
      [10, t('Теория: HC-SR04, конус луча, условие if/else, обратная связь.', 'Theory: the HC-SR04, the beam cone, if/else, feedback.')],
      [25, t('Практика: «Парктроник» на верстаке, затем «Стоп у стены» на Python — остановиться в 20 ± 2 см.', 'Practice: the parking sensor on the bench, then Stop at the wall in Python: stop at 20 ± 2 cm.')],
      [5, t('Тест по теме.', 'The topic quiz.')],
    ],
    marks: [t('Робот останавливается регулятором (скорость зависит от расстояния).', 'The robot stops with a controller (speed depends on distance).'), t('Обе миссии выполнены.', 'Both missions done.'), t('Парктроник работает.', 'The parking sensor works.')],
    homework: t('Посчитать время эха для 1 м и 3 м (скорость звука 343 м/с).', 'Work out the echo time for 1 m and 3 m (sound travels at 343 m/s).'),
    terms: t('ультразвук, эхо, условие, обратная связь', 'ultrasound, echo, condition, feedback'),
  },
  {
    n: 7,
    title: t('Езда по линии: регуляторы', 'Line following: controllers'),
    goal: t('Сравнить релейное управление и П-регулятор и собрать гоночного робота по бюджету.', 'Compare relay control with a P controller and build a racing robot within budget.'),
    topic: 'r8-p',
    labs: ['robot-py-line', 'workshop-linebot'],
    plan: [
      [5, t('Видео гонок роботов по линии. Почему одни виляют, а другие едут гладко?', 'Line-racing robots: why do some wobble and others run smoothly?')],
      [10, t('Теория: ошибка e, u = Kp · e, датчики света. Вкладка «Езда по линии» — подобрать Kp.', 'Theory: the error e, u = Kp · e, light sensors. The Line following tab: tune Kp.')],
      [25, t('Практика: круг по линии на Python, затем заказ «Робот для гонок по линии» в мастерской и список покупок.', 'Practice: a lap on the line in Python, then the “line-racing robot” order in the workshop and its shopping list.')],
      [5, t('Кубок линии недели: кто быстрее? Тест по теме.', 'The weekly Line Cup: who is fastest? The topic quiz.')],
    ],
    marks: [t('П-регулятор, круг быстрее 20 с, заказ на 3 звезды.', 'A P controller, a lap under 20 s, the order on 3 stars.'), t('Круг пройден, заказ выполнен.', 'The lap done, the order filled.'), t('Круг пройден релейным алгоритмом.', 'A lap with the relay algorithm.')],
    homework: t('Объяснить письменно, что будет при слишком большом Kp.', 'Explain in writing what happens with too large a Kp.'),
    terms: t('регулятор, ошибка, коэффициент Kp, перерегулирование', 'controller, error, gain Kp, overshoot'),
  },
  {
    n: 8,
    title: t('Проект: лабиринт и робо-сумо', 'Project: the maze and robot sumo'),
    goal: t('Применить всё вместе: выйти из лабиринта по правилу правой руки и победить в робо-сумо.', 'Bring it all together: escape the maze by the right-hand rule and win at robot sumo.'),
    topic: 'r9-maze',
    labs: ['robot-py-maze', 'robot-py-sumo', 'workshop-smartbot'],
    plan: [
      [5, t('Правила турнира: лабиринт на время и сумо. Кубки недели в рейтинге.', 'Tournament rules: the maze against the clock and sumo. The weekly cups in the rating.')],
      [10, t('Теория: правило правой руки, конечный автомат (поиск → атака → защита от края).', 'Theory: the right-hand rule, a state machine (search → attack → keep off the edge).')],
      [25, t('Практика: лабиринт и сумо на Python; кто закончил — заказ «Робот, который видит».', 'Practice: the maze and sumo in Python; those done take the “robot that sees” order.')],
      [5, t('Финал турнира на проекторе, награждение, сертификат «Основы робототехники».', 'The final on the projector, prizes, the Robotics basics certificate.')],
    ],
    marks: [t('Лабиринт, победа в сумо и заказ мастерской.', 'The maze, a sumo win and the workshop order.'), t('Лабиринт и сумо.', 'The maze and sumo.'), t('Лабиринт.', 'The maze.')],
    homework: t('Описать, как собрать такого робота вживую: детали из списка покупок и программа.', 'Describe how to build such a robot for real: the parts from the shopping list and the program.'),
    terms: t('правило правой руки, конечный автомат, состояние, стратегия', 'right-hand rule, state machine, state, strategy'),
  },
];

/** everything a lesson asks of the student, as assignment references (a topic id or 'lab:<key>') */
export const lessonRefs = (l: Lesson) => [l.topic, ...l.labs.map((k) => `lab:${k}`)];
export const COURSE_TASKS = COURSE.reduce((n, l) => n + lessonRefs(l).length, 0);
