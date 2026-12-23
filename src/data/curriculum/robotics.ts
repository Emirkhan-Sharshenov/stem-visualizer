import { PointTuple, Section, section } from './types';
import { MORE } from './roboticsMore';
import { NEW_TOPICS } from './roboticsNew';

/* Robotics, from "what is a robot" in grade 5 to manipulators and machine vision in grade 11. Most topics open the robot
   lab on the matching tab: a program of blocks, line following, or the rangefinder. */

const R = 'robotics';

const BASE = [
  section(R, 5, 'intro', ['Что такое робот', 'What a robot is'], [
    {
      id: 'r5-what',
      title: ['Робот: чувствует, думает, действует', 'A robot senses, thinks and acts'],
      intro: [
        'Робот — машина, которая сама получает сведения об окружающем мире через датчики, решает, что делать, по программе и действует с помощью моторов и других исполнительных устройств.',
        'A robot is a machine that gathers information about the world through sensors, decides what to do by a program and acts through motors and other actuators.',
      ],
      points: [
        ['Три части любого робота', 'The three parts of any robot', 'Датчики (глаза и уши робота), контроллер (его «мозг» — маленький компьютер с программой) и исполнительные устройства: моторы, колёса, захваты, динамики, светодиоды.', 'Sensors (the robot’s eyes and ears), a controller (its “brain”, a small computer running a program) and actuators: motors, wheels, grippers, speakers, LEDs.'],
        ['Цикл «датчик → решение → действие»', 'The sense → think → act loop', 'Робот повторяет этот цикл десятки раз в секунду: измерил, сравнил с тем, что нужно, повернул колёса — и снова измерил.', 'A robot repeats this loop dozens of times a second: measure, compare with what is wanted, turn the wheels, and measure again.'],
        ['Откуда слово', 'Where the word comes from', 'Слово «робот» придумал чешский писатель Карел Чапек для пьесы 1920 года. Сегодня роботы собирают машины, моют полы, исследуют Марс и помогают хирургам.', 'The word “robot” comes from a 1920 play by the Czech writer Karel Čapek. Today robots build cars, clean floors, explore Mars and assist surgeons.'],
      ],
      sim: { robot: 'parts' },
    },
    {
      id: 'r5-algo',
      title: ['Алгоритм и программа', 'Algorithms and programs'],
      intro: [
        'Алгоритм — точная последовательность команд, выполнив которую исполнитель решает задачу. Программа — тот же алгоритм, записанный на языке, понятном роботу.',
        'An algorithm is an exact sequence of commands that solves a task. A program is that algorithm written in a language the robot understands.',
      ],
      points: [
        ['Исполнитель и его команды', 'A performer and its commands', 'У учебного робота есть система команд: «вперёд на 30 см», «повернуть направо на 90°», «повторить». Ничего, кроме этих команд, он делать не умеет.', 'A classroom robot has a set of commands: “forward 30 cm”, “turn right 90°”, “repeat”. It can do nothing beyond them.'],
        ['Точность важна', 'Precision matters', 'Робот не догадывается, что вы имели в виду. Если написать «вперёд 60» вместо «вперёд 120», он остановится на полпути — и будет прав.', 'A robot does not guess what you meant. Write “forward 60” instead of “forward 120” and it stops halfway, exactly as told.'],
        ['Отладка', 'Debugging', 'Ошибки в программе ищут, запуская её по шагам и сравнивая, что сделал робот и что должен был. Подсвеченный блок показывает, какая команда выполняется сейчас.', 'Bugs are found by running the program step by step and comparing what the robot did with what it should do. The highlighted block shows the command running now.'],
      ],
      sim: { robot: 'code' },
    },
    {
      id: 'r5-loop',
      title: ['Циклы: повторить N раз', 'Loops: repeat N times'],
      intro: [
        'Цикл — команда «повторить» с телом: блоки внутри неё выполняются заданное число раз. Так длинная программа становится короткой.',
        'A loop is a “repeat” command with a body: the blocks inside run a set number of times. A long program becomes a short one.',
      ],
      points: [
        ['Квадрат в 4 блока', 'A square in 4 blocks', 'Вместо восьми команд пишем: повторить 4 раза { вперёд 60; направо 90 }. Чтобы объехать любой правильный многоугольник, поворачиваем на внешний угол 360° / n.', 'Instead of eight commands: repeat 4 times { forward 60; right 90 }. To drive any regular polygon, turn by the exterior angle 360° / n.'],
        ['Звезда', 'A star', 'Пятиконечная звезда — тоже цикл из 5 повторов, но робот поворачивает на 144°: за весь путь он обернётся дважды (5 · 144° = 720°).', 'A five-pointed star is also a loop of 5, but the robot turns 144°: over the whole path it spins round twice (5 · 144° = 720°).'],
        ['Вложенные циклы', 'Nested loops', 'Цикл может стоять внутри цикла: повторить 3 раза { повторить 4 раза { … } } — это 12 повторов тела.', 'A loop can sit inside a loop: repeat 3 times { repeat 4 times { … } } runs the body 12 times.'],
      ],
      formula: '\\alpha = \\dfrac{360^\\circ}{n}',
      sim: { robot: 'py' },
    },
  ]),

  section(R, 6, 'motion', ['Как робот движется', 'How a robot moves'], [
    {
      id: 'r6-motor',
      title: ['Электродвигатель', 'The electric motor'],
      intro: [
        'Колёса робота крутят электродвигатели постоянного тока. Ток в обмотке, помещённой в магнитное поле, создаёт силу Ампера, и вал начинает вращаться.',
        'A robot’s wheels are driven by DC motors. Current in a coil inside a magnetic field feels the Ampère force, and the shaft starts to turn.',
      ],
      points: [
        ['Скорость и направление', 'Speed and direction', 'Чем больше напряжение, тем быстрее вращается мотор. Поменяли полярность — мотор крутится в другую сторону, робот едет назад.', 'The higher the voltage, the faster the motor spins. Reverse the polarity and it turns the other way: the robot drives backwards.'],
        ['Зона нечувствительности', 'The dead zone', 'На очень малой мощности мотор гудит, но не трогается: не хватает силы, чтобы преодолеть трение в редукторе. У учебных моторов это около 5–10 % мощности.', 'At very low power a motor hums but does not move: there is not enough force to overcome the friction in its gearbox. For classroom motors it is about 5–10 % power.'],
        ['Инерция', 'Inertia', 'Мотор не разгоняется и не останавливается мгновенно: у вала, колёс и самого робота есть масса. Это нужно учитывать, когда робот должен встать точно в нужном месте.', 'A motor does not speed up or stop instantly: the shaft, wheels and robot all have mass. This matters when a robot has to stop at an exact spot.'],
      ],
      sim: { robot: 'parts' },
    },
    {
      id: 'r6-gear',
      title: ['Редуктор и передаточное число', 'Gearboxes and gear ratio'],
      intro: [
        'Мотор крутится очень быстро, но слабо. Редуктор — набор шестерён — уменьшает скорость вращения и во столько же раз увеличивает вращающий момент.',
        'A motor spins very fast but weakly. A gearbox, a set of gears, cuts the speed and raises the torque by the same factor.',
      ],
      points: [
        ['Передаточное число', 'Gear ratio', 'Если ведущая шестерня имеет 10 зубьев, а ведомая 40, передаточное число i = 40 / 10 = 4: выходной вал крутится в 4 раза медленнее и в 4 раза сильнее.', 'If the driving gear has 10 teeth and the driven one 40, the ratio is i = 40 / 10 = 4: the output turns 4 times slower and 4 times stronger.'],
        ['Золотое правило механики', 'The golden rule of mechanics', 'Выигрыш в силе равен проигрышу в скорости — как у рычага. Мощность на выходе не больше, чем на входе (часть теряется на трение).', 'What you gain in force you lose in speed, just like a lever. Output power is never more than input power (some is lost to friction).'],
        ['Что выбрать', 'What to choose', 'Для гонки по линии нужен небольшой редуктор (быстро), для робота-сумоиста или подъёмника — большой (сильно).', 'A line racer wants a small ratio (fast); a sumo robot or a lift wants a big one (strong).'],
      ],
      formula: 'i = \\dfrac{z_2}{z_1} = \\dfrac{n_1}{n_2}',
      sim: { moment: 'moment_lever' },
    },
    {
      id: 'r6-wheel',
      title: ['Колёса, обороты и путь', 'Wheels, turns and distance'],
      intro: [
        'За один оборот колесо прокатывается на длину своей окружности 2πr. Посчитав обороты, робот узнаёт, сколько он проехал.',
        'In one turn a wheel rolls the length of its rim, 2πr. By counting turns the robot knows how far it has gone.',
      ],
      points: [
        ['Пример', 'An example', 'Колесо радиусом 2,8 см за оборот проезжает 2 · 3,14 · 2,8 ≈ 17,6 см. Чтобы проехать 60 см, нужно 60 / 17,6 ≈ 3,4 оборота.', 'A wheel of radius 2.8 cm rolls 2 · 3.14 · 2.8 ≈ 17.6 cm per turn. To cover 60 cm it needs 60 / 17.6 ≈ 3.4 turns.'],
        ['Энкодер', 'The encoder', 'Обороты считает энкодер — диск с прорезями и датчиком на валу мотора. Он даёт сотни импульсов за оборот, поэтому путь измеряется с точностью до миллиметров.', 'Turns are counted by an encoder: a slotted disc and a sensor on the motor shaft. It gives hundreds of pulses per turn, so distance is known to the millimetre.'],
        ['Проскальзывание', 'Slipping', 'Если колесо буксует, обороты есть, а пути нет. Поэтому по энкодерам робот точно знает, сколько провернулись колёса, но не всегда — где он сам.', 'If a wheel slips, it turns without moving. So encoders tell exactly how far the wheels turned, but not always where the robot is.'],
      ],
      formula: 's = 2\\pi r N',
      sim: { robot: 'code' },
    },
    {
      id: 'r6-turn',
      title: ['Как поворачивает двухколёсный робот', 'How a two-wheeled robot turns'],
      intro: [
        'У большинства учебных роботов два ведущих колеса с отдельными моторами (дифференциальный привод). Робот поворачивает, когда колёса крутятся с разной скоростью.',
        'Most classroom robots have two driven wheels with their own motors (differential drive). The robot turns when the wheels run at different speeds.',
      ],
      points: [
        ['Три способа повернуть', 'Three ways to turn', 'Одно колесо быстрее другого — плавная дуга. Одно колесо стоит — поворот вокруг него. Колёса крутятся в разные стороны — разворот на месте вокруг середины оси.', 'One wheel faster than the other: a smooth arc. One wheel stopped: a pivot around it. Wheels in opposite directions: a spin on the spot about the axle centre.'],
        ['Сколько проедет колесо', 'How far a wheel rolls', 'При развороте на месте каждое колесо идёт по окружности радиусом b / 2, где b — расстояние между колёсами. Для поворота на угол α колесо проходит π · b · α / 360°.', 'Spinning on the spot, each wheel follows a circle of radius b / 2, where b is the wheel spacing. To turn by α a wheel rolls π · b · α / 360°.'],
        ['Скорость и поворот', 'Speed and turning rate', 'Скорость робота — среднее скоростей колёс, а скорость поворота пропорциональна их разности: ω = (v_л − v_п) / b.', 'The robot’s speed is the average of the wheel speeds, and its turning rate is proportional to their difference: ω = (v_L − v_R) / b.'],
      ],
      formula: 'v = \\dfrac{v_L + v_R}{2},\\quad \\omega = \\dfrac{v_L - v_R}{b}',
      sim: { robot: 'code' },
    },
  ]),

  section(R, 7, 'sensors', ['Датчики', 'Sensors'], [
    {
      id: 'r7-sensors',
      title: ['Какими бывают датчики', 'Kinds of sensors'],
      intro: [
        'Датчик превращает величину из окружающего мира — свет, расстояние, касание, наклон — в электрический сигнал, который может прочитать контроллер.',
        'A sensor turns something in the world (light, distance, touch, tilt) into an electrical signal the controller can read.',
      ],
      points: [
        ['Цифровые', 'Digital', 'Отвечают «да» или «нет», 1 или 0: кнопка нажата или нет, есть препятствие или нет.', 'Answer yes or no, 1 or 0: a button is pressed or not, an obstacle is there or not.'],
        ['Аналоговые', 'Analogue', 'Дают число в диапазоне: яркость, температуру, расстояние. Контроллер переводит напряжение в число встроенным АЦП, например от 0 до 1023.', 'Give a value in a range: brightness, temperature, distance. The controller turns the voltage into a number with its built-in ADC, for example 0 to 1023.'],
        ['Шум и калибровка', 'Noise and calibration', 'Показания датчика всегда немного дрожат. Перед работой датчик калибруют: измеряют «белое» и «чёрное» или «далеко» и «близко» на настоящем поле.', 'Readings always jitter a little. Sensors are calibrated first: measure “white” and “black” or “far” and “near” on the real field.'],
      ],
      sim: { robot: 'parts' },
    },
    {
      id: 'r7-light',
      title: ['Датчик линии', 'The line sensor'],
      intro: [
        'Датчик отражённого света светит вниз светодиодом и измеряет фотодиодом, сколько света вернулось. Белый лист отражает много, чёрная лента — мало.',
        'A reflected-light sensor shines an LED down and measures with a photodiode how much light comes back. White paper reflects a lot, black tape little.',
      ],
      points: [
        ['Порог', 'The threshold', 'Чтобы решить, где линия, берут середину между белым и чёрным: если белое = 92, а чёрное = 8, порог = 50. Меньше порога — под датчиком линия.', 'To tell where the line is, take the midpoint of white and black: if white = 92 and black = 8, the threshold is 50. Below it, the sensor is over the line.'],
        ['Край линии', 'The edge of the line', 'Датчик видит пятно шириной около сантиметра, поэтому на краю ленты показания плавно меняются. Это помогает плавному регулятору: он видит, насколько робот сместился.', 'The sensor sees a spot about a centimetre wide, so readings change smoothly at the edge of the tape. A smooth controller uses this to see how far the robot has drifted.'],
        ['Один или два датчика', 'One sensor or two', 'С одним датчиком робот едет по краю ленты и виляет. С двумя — по обе стороны ленты — он видит, в какую сторону ушла линия, и едет ровнее.', 'With one sensor the robot rides the edge of the tape and wobbles. With two, one on each side, it sees which way the line went and drives straighter.'],
      ],
      formula: 'T = \\dfrac{L_{\\text{white}} + L_{\\text{black}}}{2}',
      sim: { robot: 'line' },
    },
    {
      id: 'r7-sonar',
      title: ['Ультразвуковой дальномер', 'The ultrasonic rangefinder'],
      intro: [
        'Дальномер, как летучая мышь, посылает короткий ультразвуковой щелчок (40 кГц) и ждёт эхо. По времени полёта звука он вычисляет расстояние.',
        'Like a bat, a rangefinder sends a short ultrasonic click (40 kHz) and waits for the echo. From the sound’s travel time it works out the distance.',
      ],
      points: [
        ['Почему пополам', 'Why divide by two', 'Звук летит до стены и обратно, поэтому расстояние — половина пути: s = v · t / 2. Скорость звука в воздухе около 343 м/с.', 'Sound travels to the wall and back, so the distance is half the path: s = v · t / 2. The speed of sound in air is about 343 m/s.'],
        ['Пример', 'An example', 'Эхо пришло через 1,2 мс: s = 343 · 0,0012 / 2 ≈ 0,21 м = 21 см. На каждый сантиметр расстояния уходит около 58 мкс.', 'The echo came back after 1.2 ms: s = 343 · 0.0012 / 2 ≈ 0.21 m = 21 cm. Each centimetre takes about 58 µs.'],
        ['Ограничения', 'Limits', 'Луч расходится конусом, поэтому датчик видит ближайший предмет в этом конусе. Мягкие и наклонные поверхности отражают плохо, а мерить чаще 10–20 раз в секунду нельзя: надо дождаться эха.', 'The beam spreads in a cone, so the sensor reports the nearest thing inside it. Soft and slanted surfaces reflect badly, and it cannot measure much more than 10–20 times a second: it must wait for the echo.'],
      ],
      formula: 's = \\dfrac{v\\,t}{2}',
      sim: { robot: 'range' },
    },
    {
      id: 'r7-encoder',
      title: ['Энкодер и гироскоп', 'Encoders and the gyroscope'],
      intro: [
        'Чтобы ехать точно, робот должен знать, как он сам движется. Энкодеры считают обороты колёс, а гироскоп измеряет, как быстро и на сколько робот поворачивается.',
        'To move precisely a robot must know how it moves itself. Encoders count wheel turns; a gyroscope measures how fast and how far the robot turns.',
      ],
      points: [
        ['Езда прямо', 'Driving straight', 'Два одинаковых мотора всё равно крутятся чуть по-разному. Робот сравнивает энкодеры левого и правого колеса (или курс по гироскопу) и подправляет мощность, чтобы ехать прямо.', 'Two identical motors still run slightly differently. The robot compares the left and right encoders (or the gyro heading) and corrects the power to drive straight.'],
        ['Поворот на угол', 'Turning by an angle', 'Гироскоп показывает угол поворота. Робот крутится, пока угол не станет нужным, и сбавляет скорость к концу, чтобы не проскочить по инерции.', 'The gyro reports the turned angle. The robot spins until the angle is right, slowing down near the end so inertia does not carry it past.'],
        ['Абсолютный курс', 'Absolute heading', 'Если каждый поворот отсчитывать от направления на старте, а не от предыдущего, мелкие ошибки не накапливаются — квадрат замыкается.', 'If every turn is measured from the starting heading rather than the previous one, small errors do not add up and the square closes.'],
      ],
      sim: { robot: 'code' },
    },
  ]),

  section(R, 8, 'control', ['Управление с обратной связью', 'Feedback control'], [
    {
      id: 'r8-feedback',
      title: ['Обратная связь', 'Feedback'],
      intro: [
        'Управление с обратной связью — когда робот всё время измеряет результат своих действий и исправляет их. Без обратной связи он действует «вслепую», по заранее заданному времени.',
        'Feedback control means the robot keeps measuring the result of its actions and correcting them. Without feedback it acts blind, by preset times.',
      ],
      points: [
        ['Разомкнутое управление', 'Open loop', '«Включи моторы на 2 секунды» — робот не знает, куда приехал. Сел аккумулятор или пол скользкий — и он не доедет.', '“Run the motors for 2 seconds”: the robot does not know where it ended up. A weak battery or a slippery floor and it falls short.'],
        ['Замкнутое управление', 'Closed loop', '«Едь, пока до стены больше 25 см» — робот смотрит на датчик и сам решает, когда хватит. Так он справляется с помехами.', '“Drive while the wall is more than 25 cm away”: the robot watches the sensor and decides when to stop. It copes with disturbances.'],
        ['Ошибка', 'The error', 'В основе любого регулятора — ошибка e: разница между тем, что нужно, и тем, что есть. Задача регулятора — свести её к нулю.', 'Every controller is built on the error e: the difference between what is wanted and what is. Its job is to drive the error to zero.'],
      ],
      formula: 'e = x_{\\text{target}} - x',
      sim: { robot: 'range' },
    },
    {
      id: 'r8-relay',
      title: ['Релейный регулятор', 'Bang-bang control'],
      intro: [
        'Релейный регулятор знает только два действия: «влево» или «вправо», «вкл» или «выкл» — как терморегулятор в утюге.',
        'A bang-bang controller knows only two actions: left or right, on or off, like the thermostat in an iron.',
      ],
      points: [
        ['Как едет по линии', 'How it follows a line', 'Датчик видит чёрное — поворот в одну сторону, белое — в другую. Робот всё время перескакивает через край ленты и виляет змейкой.', 'The sensor sees black: turn one way; white: turn the other. The robot keeps crossing the edge of the tape and zig-zags.'],
        ['Плюсы', 'Pros', 'Очень простой, его легко запрограммировать и понять. На медленной скорости и плавных трассах работает надёжно.', 'Very simple, easy to program and understand. At low speed on smooth tracks it is reliable.'],
        ['Минусы', 'Cons', 'Чем выше скорость, тем сильнее раскачка; на крутых поворотах робот вылетает. Нужна более плавная реакция — пропорциональная.', 'The faster it goes, the more it sways; on sharp turns it flies off. It needs a smoother, proportional response.'],
      ],
      sim: { robot: 'line' },
    },
    {
      id: 'r8-p',
      title: ['П-регулятор', 'The P controller'],
      intro: [
        'Пропорциональный регулятор реагирует тем сильнее, чем больше ошибка: управляющее воздействие u = Kp · e. Маленькое отклонение — мягкая поправка, большое — резкая.',
        'A proportional controller reacts harder the bigger the error: the control signal is u = Kp · e. A small deviation gets a gentle correction, a big one a sharp one.',
      ],
      points: [
        ['По линии', 'On a line', 'Ошибка — разность показаний левого и правого датчиков. Мощность моторов: левый = база + u, правый = база − u.', 'The error is the difference between the left and right sensors. Motor power: left = base + u, right = base − u.'],
        ['Коэффициент Kp', 'The gain Kp', 'Маленький Kp — робот реагирует вяло и не успевает в поворот. Слишком большой — перерегулирование: робот раскачивается всё сильнее.', 'A small Kp reacts sluggishly and misses turns. Too big overcorrects: the robot sways more and more.'],
        ['Статическая ошибка', 'Steady-state error', 'Когда ошибка мала, u тоже мало и может оказаться меньше мощности, с которой мотор трогается. Робот встаёт, не доехав до цели: остаётся ошибка около (мёртвая зона) / Kp.', 'When the error is small, u is small too and may fall below the power a motor needs to move. The robot stops short of the target, leaving an error of about (dead zone) / Kp.'],
      ],
      formula: 'u = K_p\\, e',
      sim: { robot: 'range' },
    },
    {
      id: 'r8-pid',
      title: ['ПД- и ПИД-регулятор', 'PD and PID control'],
      intro: [
        'К пропорциональной части добавляют ещё две: дифференциальную (как быстро меняется ошибка) и интегральную (сколько ошибки накопилось). Получается ПИД — самый распространённый регулятор в технике.',
        'Two more parts are added to the proportional one: the derivative (how fast the error changes) and the integral (how much error has built up). Together they make PID, the most common controller in engineering.',
      ],
      points: [
        ['Д — гасит раскачку', 'D damps the swaying', 'Если ошибка быстро уменьшается, Д-часть заранее притормаживает поворот, чтобы робот не проскочил линию. Это как плавно отпускать руль на выходе из поворота.', 'If the error is shrinking fast, the D part eases the turn early so the robot does not overshoot the line, like straightening the wheel smoothly out of a bend.'],
        ['И — убирает остаток', 'I removes what is left', 'Интеграл суммирует ошибку во времени. Даже маленькая, но долгая ошибка накапливается и доталкивает робота до цели.', 'The integral adds the error up over time. Even a small but lasting error grows and pushes the robot to the target.'],
        ['Настройка', 'Tuning', 'Обычно сначала подбирают Kp до лёгкой раскачки, потом добавляют Kd, пока раскачка не исчезнет, и только потом немного Ki.', 'Usually Kp is raised until a slight sway appears, then Kd is added until it disappears, and only then a little Ki.'],
      ],
      formula: 'u = K_p e + K_i \\int e\\,dt + K_d \\dfrac{de}{dt}',
      sim: { robot: 'line' },
    },
  ]),

  section(R, 9, 'behaviour', ['Поведение и навигация', 'Behaviour and navigation'], [
    {
      id: 'r9-fsm',
      title: ['Конечный автомат', 'State machines'],
      intro: [
        'Сложное поведение удобно описывать состояниями: в каждом состоянии робот делает своё, а при определённых событиях переходит в другое.',
        'Complex behaviour is easiest to describe with states: in each state the robot does one thing, and certain events move it to another.',
      ],
      points: [
        ['Пример: объезд препятствий', 'Example: avoiding obstacles', 'Состояние «едет» → препятствие ближе порога → «назад» → через 0,3 с → «поворот» → путь свободен → снова «едет».', 'State “drive” → obstacle closer than the threshold → “back up” → after 0.3 s → “turn” → the way is clear → “drive” again.'],
        ['Почему это удобно', 'Why it helps', 'Каждое состояние простое, а все переходы видны на схеме. Так легко найти, где робот «застревает», и добавить новое поведение.', 'Each state is simple and every transition is visible on a diagram. It is easy to see where the robot gets stuck and to add new behaviour.'],
        ['Где используют', 'Where it is used', 'Светофоры, лифты, торговые автоматы и игровые персонажи тоже устроены как конечные автоматы.', 'Traffic lights, lifts, vending machines and game characters are state machines too.'],
      ],
      sim: { robot: 'range' },
    },
    {
      id: 'r9-python',
      title: ['Программа робота на Python', 'A robot program in Python'],
      intro: [
        'Блоки удобны для начала, но настоящие роботы программируют текстом. Python — один из главных языков робототехники: на нём пишут для micro:bit, ESP32, LEGO Spike и больших роботов на ROS.',
        'Blocks are handy to start with, but real robots are programmed in text. Python is one of the main languages of robotics: it runs on micro:bit, ESP32, LEGO Spike and big robots on ROS.',
      ],
      points: [
        ['Команды и датчики', 'Commands and sensors', 'forward(60) — проехать 60 см, right(90) — повернуть, sonar() — расстояние до стены. Команда — это вызов функции со скобками, а датчик — функция, которая возвращает число.', 'forward(60) drives 60 cm, right(90) turns, sonar() gives the distance to a wall. A command is a function call with brackets, and a sensor is a function that returns a number.'],
        ['Цикл и условие', 'Loops and conditions', 'for i in range(4): повторяет блок 4 раза. while sonar() > 20: — повторяет, пока условие верно. if … elif … else выбирает действие. Тело блока сдвинуто отступом в 4 пробела.', 'for i in range(4): repeats a block 4 times. while sonar() > 20: repeats while the condition holds. if … elif … else picks an action. The body of a block is indented by 4 spaces.'],
        ['Бесконечный цикл управления', 'The endless control loop', 'Программа регулятора — это while True: прочитать датчики → посчитать ошибку → задать моторы. Так же устроен loop() у Arduino.', 'A controller program is while True: read the sensors → work out the error → set the motors. An Arduino loop() works the same way.'],
      ],
      formula: 'u = K_p \\cdot (\\text{left} - \\text{right})',
      sim: { robot: 'py' },
    },
    {
      id: 'r9-maze',
      title: ['Лабиринт: правило правой руки', 'Mazes: the right-hand rule'],
      intro: [
        'Если всё время держаться правой рукой за стену, рано или поздно выйдешь из лабиринта, у которого все стены связаны с внешней. Робот делает то же с боковым дальномером.',
        'Keep your right hand on the wall and you will eventually leave any maze whose walls are all connected to the outer one. A robot does the same with a side rangefinder.',
      ],
      points: [
        ['Три правила', 'Three rules', 'Стена впереди — повернуть налево. Стена справа кончилась — повернуть направо. Иначе ехать вдоль стены, держа до неё постоянное расстояние П-регулятором.', 'A wall ahead: turn left. The right wall ends: turn right. Otherwise drive along the wall, keeping a constant distance with a P controller.'],
        ['Когда не работает', 'When it fails', 'Если выход находится у «острова» — стены, не связанной с внешней, — робот будет ходить вокруг острова бесконечно. Тогда нужны алгоритмы с картой.', 'If the exit is by an “island”, a wall not connected to the outer one, the robot circles the island forever. Then you need algorithms with a map.'],
        ['Узкий луч', 'A narrow beam', 'В коридоре широкий луч переднего дальномера может задевать боковые стены и «видеть» стену впереди, которой нет. Поэтому датчики ставят и настраивают под задачу.', 'In a corridor a wide front beam can catch the side walls and “see” a wall ahead that is not there. So sensors are placed and tuned for the task.'],
      ],
      sim: { robot: 'range' },
    },
    {
      id: 'r9-odometry',
      title: ['Одометрия: где я?', 'Odometry: where am I?'],
      intro: [
        'Одометрия — вычисление положения робота по энкодерам и гироскопу: каждый миг он прибавляет к координатам пройденный путь в направлении своего курса.',
        'Odometry works out the robot’s position from its encoders and gyro: at every moment it adds the distance travelled, in the direction of its heading, to its coordinates.',
      ],
      points: [
        ['Формулы', 'The formulas', 'За малое время Δt робот с скоростью v и курсом θ сдвигается на Δx = v · cos θ · Δt и Δy = v · sin θ · Δt.', 'In a short time Δt a robot with speed v and heading θ moves by Δx = v · cos θ · Δt and Δy = v · sin θ · Δt.'],
        ['Накопление ошибки', 'Error builds up', 'Каждое измерение чуть неточно, и ошибки складываются. Через несколько метров робот «думает», что он в одном месте, а на самом деле — в другом.', 'Each measurement is slightly off, and the errors add up. After a few metres the robot thinks it is in one place while it is really in another.'],
        ['Как исправляют', 'How it is fixed', 'Положение уточняют по ориентирам: линиям на поле, стенам, маякам, GPS или камере. Роботы-пылесосы и марсоходы совмещают одометрию с картой (SLAM).', 'The position is corrected by landmarks: lines on the field, walls, beacons, GPS or a camera. Robot vacuums and Mars rovers combine odometry with a map (SLAM).'],
      ],
      formula: 'x \\mathrel{+}= v\\cos\\theta\\,\\Delta t,\\quad y \\mathrel{+}= v\\sin\\theta\\,\\Delta t',
      sim: { robot: 'code' },
    },
  ]),

  section(R, 10, 'electronics', ['Электроника робота', 'Robot electronics'], [
    {
      id: 'r10-mcu',
      title: ['Микроконтроллер', 'The microcontroller'],
      intro: [
        'Микроконтроллер — маленький компьютер на одной микросхеме: процессор, память и выводы для датчиков и моторов. Популярная учебная плата — Arduino на ATmega328P с частотой 16 МГц.',
        'A microcontroller is a small computer on one chip: a processor, memory and pins for sensors and motors. A popular classroom board is the Arduino with an ATmega328P running at 16 MHz.',
      ],
      points: [
        ['setup и loop', 'setup and loop', 'Программа Arduino состоит из двух частей: setup() выполняется один раз при включении, а loop() повторяется бесконечно — это и есть цикл «датчик → решение → действие».', 'An Arduino program has two parts: setup() runs once at power-up and loop() repeats forever. That is the sense → think → act loop.'],
        ['Цифровые выводы', 'Digital pins', 'Цифровой вывод может выдавать 0 или 5 В (включить светодиод, реле) или читать, нажата ли кнопка.', 'A digital pin can output 0 or 5 V (to light an LED or switch a relay) or read whether a button is pressed.'],
        ['Аналоговые входы', 'Analogue inputs', 'Аналоговый вход измеряет напряжение 0–5 В и превращает его в число 0–1023 (10-битный АЦП). Так читают датчик света или потенциометр.', 'An analogue input measures 0–5 V and turns it into a number 0–1023 (a 10-bit ADC). That is how a light sensor or a potentiometer is read.'],
      ],
      formula: 'N = \\dfrac{U}{5\\,\\text{В}} \\cdot 1023',
      sim: { robot: 'parts' },
    },
    {
      id: 'r10-led',
      title: ['Светодиод и резистор', 'An LED and its resistor'],
      intro: [
        'Светодиод нельзя подключать к выводу напрямую: ток будет слишком большим, и он сгорит. Последовательно ставят резистор, который ограничивает ток.',
        'An LED must not be wired straight to a pin: the current would be too large and burn it. A resistor in series limits the current.',
      ],
      points: [
        ['Расчёт', 'The calculation', 'На красном светодиоде падает около 2 В, нужный ток — 20 мА. От 5 В на резистор остаётся 3 В, по закону Ома R = 3 В / 0,02 А = 150 Ом.', 'A red LED drops about 2 V and wants 20 mA. From 5 V, 3 V is left for the resistor; by Ohm’s law R = 3 V / 0.02 A = 150 Ω.'],
        ['Полярность', 'Polarity', 'Светодиод пропускает ток только в одну сторону: длинная ножка (анод) — к плюсу, короткая (катод) — к минусу.', 'An LED passes current only one way: the long leg (anode) to plus, the short one (cathode) to minus.'],
        ['Предел вывода', 'Pin limit', 'Вывод Arduino выдерживает до 40 мА, но лучше не больше 20. Мотор от вывода не запитать — для него нужен драйвер.', 'An Arduino pin can take up to 40 mA, but 20 is safer. A motor cannot run off a pin; it needs a driver.'],
      ],
      formula: 'R = \\dfrac{U - U_{\\text{LED}}}{I}',
      sim: { moment: 'moment_circuit' },
    },
    {
      id: 'r10-pwm',
      title: ['ШИМ и драйвер мотора', 'PWM and the motor driver'],
      intro: [
        'Микроконтроллер умеет выдавать только 0 или 5 В. Чтобы мотор крутился вполсилы, напряжение быстро включают и выключают — это широтно-импульсная модуляция (ШИМ).',
        'A microcontroller can only output 0 or 5 V. To run a motor at half power the voltage is switched on and off very fast: pulse-width modulation (PWM).',
      ],
      points: [
        ['Скважность', 'Duty cycle', 'Если напряжение включено 30 % времени, мотор «чувствует» в среднем 30 % напряжения. Команда analogWrite(пин, 77) даёт 77 / 255 ≈ 30 %.', 'If the voltage is on 30 % of the time, the motor feels 30 % of it on average. analogWrite(pin, 77) gives 77 / 255 ≈ 30 %.'],
        ['Почему не мигает', 'Why it does not flicker', 'Импульсы идут сотни раз в секунду (у Arduino около 490 Гц), а мотор и колёса из-за инерции не успевают за ними и крутятся ровно.', 'The pulses come hundreds of times a second (about 490 Hz on an Arduino), and the motor and wheels, having inertia, cannot follow them and turn smoothly.'],
        ['H-мост', 'The H-bridge', 'Драйвер мотора (H-мост) — четыре ключа, которые подают на мотор ток большой силы от аккумулятора и могут менять его направление. Контроллер лишь говорит драйверу, что делать.', 'A motor driver (H-bridge) is four switches that feed the motor a large current from the battery and can reverse it. The controller only tells the driver what to do.'],
      ],
      formula: 'U_{\\text{ср}} = D \\cdot U,\\quad D = \\dfrac{t_{\\text{вкл}}}{T}',
    },
    {
      id: 'r10-servo',
      title: ['Сервопривод', 'The servo'],
      intro: [
        'Сервопривод — мотор с редуктором, датчиком угла и своим регулятором внутри. Ему говорят нужный угол, и он сам поворачивается и держит его.',
        'A servo is a motor with a gearbox, an angle sensor and its own controller inside. You tell it an angle and it turns there and holds it.',
      ],
      points: [
        ['Управляющий сигнал', 'The control signal', 'Каждые 20 мс (50 раз в секунду) серво получает импульс. Длина импульса задаёт угол: около 1 мс — 0°, 1,5 мс — 90°, 2 мс — 180°.', 'Every 20 ms (50 times a second) the servo gets a pulse. Its length sets the angle: about 1 ms is 0°, 1.5 ms is 90°, 2 ms is 180°.'],
        ['Внутри — обратная связь', 'Feedback inside', 'Потенциометр на выходном валу сообщает текущий угол, и встроенный регулятор крутит мотор, пока угол не совпадёт с заданным.', 'A potentiometer on the output shaft reports the angle, and the built-in controller drives the motor until it matches the one asked for.'],
        ['Где применяют', 'Where it is used', 'Поворот датчика-«головы», руль машинки, суставы манипулятора и шагающих роботов.', 'Turning a sensor “head”, steering a model car, joints of robot arms and walking robots.'],
      ],
      formula: '\\varphi \\approx 180^\\circ \\cdot \\dfrac{t - 1\\,\\text{мс}}{1\\,\\text{мс}}',
      sim: { robot: 'parts' },
    },
  ]),

  section(R, 11, 'arms', ['Манипуляторы и умные роботы', 'Robot arms and smart robots'], [
    {
      id: 'r11-dof',
      title: ['Манипулятор и степени свободы', 'Robot arms and degrees of freedom'],
      intro: [
        'Манипулятор — «рука» робота из звеньев, соединённых шарнирами. Число независимых движений, которые он может сделать, называют числом степеней свободы.',
        'A manipulator is a robot “arm” of links joined by joints. The number of independent motions it can make is its number of degrees of freedom.',
      ],
      points: [
        ['Сколько нужно', 'How many are needed', 'Чтобы поставить предмет в любую точку пространства и повернуть как угодно, нужно 6 степеней свободы: 3 на положение и 3 на ориентацию. Рука человека от плеча до кисти имеет 7.', 'To place an object anywhere in space at any angle takes 6 degrees of freedom: 3 for position and 3 for orientation. A human arm from shoulder to wrist has 7.'],
        ['Рабочая зона', 'The workspace', 'Все точки, до которых может дотянуться схват, образуют рабочую зону. Для двух звеньев длиной l₁ и l₂ это кольцо с радиусами |l₁ − l₂| и l₁ + l₂.', 'All the points the gripper can reach form the workspace. For two links of lengths l₁ and l₂ it is a ring with radii |l₁ − l₂| and l₁ + l₂.'],
        ['Промышленные роботы', 'Industrial robots', 'На заводах шестиосевые манипуляторы сваривают кузова, красят и собирают электронику с точностью до долей миллиметра.', 'In factories six-axis arms weld car bodies, paint and assemble electronics to fractions of a millimetre.'],
      ],
      sim: { robot: 'arm' },
    },
    {
      id: 'r11-fk',
      title: ['Прямая кинематика', 'Forward kinematics'],
      intro: [
        'Прямая задача кинематики: по углам в суставах найти, где окажется схват. Для плоской руки из двух звеньев это делается тригонометрией.',
        'The forward kinematics problem: from the joint angles, find where the gripper ends up. For a flat two-link arm it is plain trigonometry.',
      ],
      points: [
        ['Формулы', 'The formulas', 'Первое звено длиной l₁ повёрнуто на θ₁, второе длиной l₂ — ещё на θ₂ относительно первого. Тогда x = l₁ cos θ₁ + l₂ cos(θ₁ + θ₂), y = l₁ sin θ₁ + l₂ sin(θ₁ + θ₂).', 'The first link of length l₁ is turned by θ₁, the second of length l₂ by a further θ₂. Then x = l₁ cos θ₁ + l₂ cos(θ₁ + θ₂), y = l₁ sin θ₁ + l₂ sin(θ₁ + θ₂).'],
        ['Пример', 'An example', 'l₁ = l₂ = 10 см, θ₁ = 90°, θ₂ = −90°: x = 0 + 10 · cos 0° = 10 см, y = 10 + 10 · sin 0° = 10 см.', 'l₁ = l₂ = 10 cm, θ₁ = 90°, θ₂ = −90°: x = 0 + 10 · cos 0° = 10 cm, y = 10 + 10 · sin 0° = 10 cm.'],
        ['Смысл', 'What it means', 'Конец каждого звена — сумма векторов, как на тригонометрическом круге: вектор первого звена плюс вектор второго.', 'The end of each link is a sum of vectors, as on the unit circle: the first link’s vector plus the second’s.'],
      ],
      formula: 'x = l_1\\cos\\theta_1 + l_2\\cos(\\theta_1+\\theta_2)',
      sim: { robot: 'arm' },
    },
    {
      id: 'r11-ik',
      title: ['Обратная кинематика', 'Inverse kinematics'],
      intro: [
        'Обратная задача важнее на практике: нужно взять предмет в точке (x; y) — какие углы поставить в суставах? Для двух звеньев ответ даёт теорема косинусов.',
        'The inverse problem matters more in practice: to pick something up at (x; y), what joint angles are needed? For two links the law of cosines answers it.',
      ],
      points: [
        ['Угол в «локте»', 'The elbow angle', 'Расстояние от плеча до цели d² = x² + y². По теореме косинусов cos θ₂ = (d² − l₁² − l₂²) / (2 l₁ l₂).', 'The distance from shoulder to target is d² = x² + y². By the law of cosines cos θ₂ = (d² − l₁² − l₂²) / (2 l₁ l₂).'],
        ['Два решения', 'Two solutions', 'Обычно в одну точку можно попасть двумя способами — «локоть вверх» и «локоть вниз». Робот выбирает тот, где не задевает препятствия.', 'A point can usually be reached two ways, “elbow up” and “elbow down”. The robot picks the one that avoids obstacles.'],
        ['Нет решения', 'No solution', 'Если |cos θ₂| > 1, точка дальше, чем дотянется рука, или ближе, чем она может согнуться, — цель вне рабочей зоны.', 'If |cos θ₂| > 1 the point is farther than the arm reaches or nearer than it can fold: the target is outside the workspace.'],
      ],
      formula: '\\cos\\theta_2 = \\dfrac{x^2 + y^2 - l_1^2 - l_2^2}{2\\,l_1 l_2}',
      sim: { robot: 'arm' },
    },
    {
      id: 'r11-vision',
      title: ['Зрение и искусственный интеллект', 'Vision and artificial intelligence'],
      intro: [
        'Современные роботы видят мир камерами и лидарами, а понимают увиденное с помощью нейросетей: узнают людей, предметы, разметку дороги.',
        'Modern robots see the world with cameras and lidars and make sense of it with neural networks: they recognise people, objects and road markings.',
      ],
      points: [
        ['Камера', 'The camera', 'Изображение — это таблица пикселей. Простейшее зрение ищет пиксели нужного цвета (например, красный мяч) и наводится на их центр.', 'An image is a grid of pixels. The simplest vision looks for pixels of a colour (say a red ball) and steers toward their centre.'],
        ['Лидар', 'Lidar', 'Лидар вращает лазерный дальномер и за секунду измеряет тысячи расстояний вокруг — получается «облако точек», по которому строят карту комнаты.', 'A lidar spins a laser rangefinder and measures thousands of distances a second, making a “point cloud” from which a map of the room is built.'],
        ['Нейросети', 'Neural networks', 'Нейросеть учится на тысячах примеров: ей показывают снимки с подписями, и она начинает узнавать предметы сама. Так работают беспилотные автомобили и роботы-сортировщики.', 'A neural network learns from thousands of examples: shown labelled pictures, it learns to recognise objects itself. Self-driving cars and sorting robots work this way.'],
      ],
    },
  ]),
];

/* every topic gets its extra detail (roboticsMore.ts), and each section its new topics (roboticsNew.ts) */
const toPoint = ([tr, te, xr, xe]: PointTuple) => ({ title: { ru: tr, en: te }, text: { ru: xr, en: xe } });
export const ROBOTICS: Section[] = BASE.map((s) => {
  const added = NEW_TOPICS[s.id] ? section(R, s.grade, s.id.split('-').slice(2).join('-'), [s.title.ru, s.title.en], NEW_TOPICS[s.id]).topics : [];
  return {
    ...s,
    topics: [...s.topics, ...added].map((t) => {
      const more = MORE[t.id] ?? [];
      return { ...t, points: [...t.points, ...more.map(toPoint)], keywords: [...t.keywords, ...more.flatMap((p) => [p[0], p[1]]).map((k) => k.toLowerCase())] };
    }),
  };
});
