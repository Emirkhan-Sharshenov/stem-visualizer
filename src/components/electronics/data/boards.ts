import type { Item, Pin, PinKind } from '../types';

const t = (ru: string, en: string) => ({ ru, en });
/** pins from a space-separated list, all of one kind; `Name:kind` overrides it for one pin */
export const P = (list: string, kind: PinKind): Pin[] =>
  list.split(' ').map((s) => {
    const [n, k] = s.split(':');
    return [n.replace(/_/g, ' '), (k as PinKind) || kind];
  });

export const BOARDS: Item[] = [
  /* ------------------------------------------------------------------ Uno */
  {
    id: 'uno',
    cat: 'boards',
    brand: 'Arduino',
    year: 2010,
    title: 'Arduino Uno R3',
    tagline: t('С неё начинает почти каждый', 'Where nearly everyone begins'),
    level: 1,
    short: t(
      'Самая известная учебная плата. Простой 8-битный микроконтроллер ATmega328P, «терпеливая» логика 5 В и гнёзда, в которые провода вставляются без пайки. Под неё написаны тысячи уроков, а платы расширения (шилды) надеваются сверху.',
      'The best-known learning board. A simple 8-bit ATmega328P microcontroller, forgiving 5 V logic and sockets that take jumper wires without soldering. Thousands of tutorials are written for it, and add-on boards (shields) plug on top.',
    ),
    stats: [
      [t('Частота', 'Clock'), '16 МГц'],
      [t('Флеш', 'Flash'), '32 КБ'],
      [t('ОЗУ', 'RAM'), '2 КБ'],
      [t('Выводы', 'GPIO'), '14 + 6'],
      [t('Логика', 'Logic'), '5 В'],
      [t('Цена', 'Price'), '≈ $25'],
    ],
    specs: [
      [t('Микроконтроллер', 'Microcontroller'), t('ATmega328P (8 бит, AVR)', 'ATmega328P (8-bit AVR)')],
      [t('Тактовая частота', 'Clock'), t('16 МГц', '16 MHz')],
      [t('Флеш-память', 'Flash'), t('32 КБ, из них 0,5 КБ занимает загрузчик', '32 KB, 0.5 KB of it taken by the bootloader')],
      [t('ОЗУ / EEPROM', 'RAM / EEPROM'), t('2 КБ / 1 КБ', '2 KB / 1 KB')],
      [t('Цифровые выводы', 'Digital pins'), t('14, из них 6 с ШИМ', '14, 6 with PWM')],
      [t('Аналоговые входы', 'Analog inputs'), t('6, АЦП 10 бит', '6, 10-bit ADC')],
      [t('Логика', 'Logic level'), t('5 В', '5 V')],
      [t('Питание', 'Power'), t('5 В по USB или 7–12 В через разъём / Vin', '5 V over USB or 7–12 V through the jack / Vin')],
      [t('Ток с одного вывода', 'Current per pin'), t('20 мА (предел 40 мА)', '20 mA (40 mA absolute max)')],
      [t('Интерфейсы', 'Interfaces'), t('UART, I²C, SPI', 'UART, I²C, SPI')],
      [t('Размер, вес', 'Size, weight'), t('68,6 × 53,4 мм, 25 г', '68.6 × 53.4 mm, 25 g')],
    ],
    strengths: [
      t('Прощает ошибки: логика 5 В и крепкие выводы переживают многое', 'Forgiving: 5 V logic and sturdy pins survive a lot'),
      t('Огромное сообщество — на любой вопрос уже есть ответ и пример', 'A huge community: every question already has an answer and an example'),
      t('Сотни шилдов: драйверы моторов, реле, экраны ставятся сверху без проводов', 'Hundreds of shields: motor drivers, relays and screens stack on top without wiring'),
      t('Микроконтроллер в панельке — сгоревший чип можно заменить', 'The chip sits in a socket, so a burnt one can be swapped'),
    ],
    pitfalls: [
      t('Не больше 20 мА с вывода: светодиоду нужен резистор, мотору и реле — драйвер или транзистор', 'No more than 20 mA per pin: an LED needs a resistor, motors and relays need a driver or a transistor'),
      t('Сервоприводы и моторы не питают от вывода 5V платы — нужен свой источник и общий GND', 'Do not power servos and motors from the board’s 5V pin: give them their own supply and a shared GND'),
      t('Модули на 3,3 В нельзя подключать напрямую к сигналам 5 В — нужен преобразователь уровней', '3.3 V modules must not go straight to 5 V signals: use a level shifter'),
      t('Выводы 0 и 1 заняты связью с USB: если на них что-то висит, скетч может не загрузиться', 'Pins 0 and 1 are shared with USB: anything on them can stop an upload'),
    ],
    pinNotes: [
      { title: t('Питание', 'Power'), text: t('5V и 3.3V — выходы для датчиков (3.3V — не больше 50 мА), GND — общая «земля» всей схемы, Vin — вход 7–12 В.', '5V and 3.3V are outputs for sensors (3.3V gives at most 50 mA), GND is the shared ground, Vin is the 7–12 V input.') },
      { title: t('Цифровые и ШИМ', 'Digital and PWM'), text: t('D0–D13 — входы и выходы с уровнями 0 и 5 В. Значок «~» у 3, 5, 6, 9, 10, 11 — ШИМ: analogWrite() плавно меняет яркость и скорость.', 'D0–D13 are inputs and outputs at 0 and 5 V. The “~” on 3, 5, 6, 9, 10, 11 marks PWM: analogWrite() sets brightness and speed smoothly.') },
      { title: t('Аналоговые входы', 'Analog inputs'), text: t('A0–A5 измеряют 0–5 В и выдают число 0–1023 (analogRead). Если не хватает цифровых выводов, они работают и как D14–D19.', 'A0–A5 measure 0–5 V as a number 0–1023 (analogRead). They also work as digital pins D14–D19.') },
      { title: t('Шины', 'Buses'), text: t('UART — D0/D1; I²C — SDA/SCL (они же A4/A5); SPI — D10–D13 и разъём ICSP.', 'UART on D0/D1; I²C on SDA/SCL (the same as A4/A5); SPI on D10–D13 and the ICSP header.') },
      { title: t('Прерывания', 'Interrupts'), text: t('D2 и D3 мгновенно реагируют на сигнал, даже когда программа занята, — attachInterrupt(). Удобно для энкодеров колёс.', 'D2 and D3 react to a signal at once, even while the program is busy: attachInterrupt(). Handy for wheel encoders.') },
    ],
    code: {
      title: t('Первый скетч: мигаем встроенным светодиодом', 'First sketch: blink the built-in LED'),
      lang: 'C++',
      src: t(
        `// Светодиод «L» уже есть на плате и подключён к выводу 13.
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);   // вывод 13 — выход
  Serial.begin(9600);             // связь с компьютером по USB
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);  // 5 В — горит
  Serial.println("горит");          // видно в мониторе порта
  delay(500);                       // полсекунды
  digitalWrite(LED_BUILTIN, LOW);   // 0 В — погас
  Serial.println("погас");
  delay(500);
}`,
        `// The "L" LED is already on the board, wired to pin 13.
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);   // pin 13 is an output
  Serial.begin(9600);             // talk to the computer over USB
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);  // 5 V: on
  Serial.println("on");             // shows in the Serial Monitor
  delay(500);                       // half a second
  digitalWrite(LED_BUILTIN, LOW);   // 0 V: off
  Serial.println("off");
  delay(500);
}`,
      ),
    },
    ideas: [
      t('Первый двухмоторный робот с шилдом драйвера', 'A first two-motor robot with a driver shield'),
      t('Робот, объезжающий препятствия по ультразвуковому дальномеру', 'An obstacle-avoiding robot with an ultrasonic rangefinder'),
      t('Робот, едущий по линии', 'A line-following robot'),
      t('Рука-манипулятор на сервоприводах', 'A robot arm on hobby servos'),
      t('Метеостанция с экраном и датчиками', 'A weather station with a screen and sensors'),
    ],
    facts: [
      t('«Uno» по-итальянски «один» — в честь выхода Arduino 1.0.', '“Uno” is Italian for “one”, marking the release of Arduino 1.0.'),
      t('Arduino придумали в итальянском городе Ивреа; имя взяли у бара, где встречались авторы, а бар назван в честь короля Ардуина, жившего тысячу лет назад.', 'Arduino was born in Ivrea, Italy; it is named after the bar where its makers met, and the bar after King Arduin, who lived a thousand years ago.'),
      t('Схемы платы открыты всем — поэтому у неё столько совместимых клонов.', 'Its design files are open to all, which is why there are so many compatible clones.'),
    ],
    row: ['ATmega328P', '16 MHz', '32 KB', '2 KB', '14 + 6', '6 × 10 bit', '—', '5 V', '≈ $25'],
    model: {
      pcb: {
        w: 6.86,
        d: 5.34,
        color: 0x00838f,
        holes: [[-1.98, -2.42], [3.08, -1.52], [3.08, 1.28], [-2.1, 2.42]],
        silk: [
          { t: 'UNO', x: 1.35, z: -0.25, s: 0.62 },
          { t: 'ARDUINO', x: 0.9, z: -0.95, s: 0.3 },
          { t: 'DIGITAL (PWM~)', x: 0.0, z: -1.9, s: 0.2 },
          { t: 'POWER', x: -0.6, z: 1.95, s: 0.18 },
          { t: 'ANALOG IN', x: 1.75, z: 1.95, s: 0.18 },
        ],
      },
      parts: [
        { kind: 'chip', x: 1.3, z: 1.05, w: 3.56, d: 0.75, h: 0.35, legs: 'dip', text: 'ATMEGA328P', name: t('Микроконтроллер ATmega328P', 'ATmega328P microcontroller'), note: t('Мозг платы — целый маленький компьютер в одной микросхеме. Хранит программу (скетч), выполняет её 16 миллионов тактов в секунду и управляет всеми выводами. Стоит в панельке, его можно вынуть и заменить.', 'The brain: a whole small computer in one chip. It stores the program (the sketch), runs it at 16 million ticks a second and drives every pin. It sits in a socket, so it can be pulled out and replaced.') },
        { kind: 'usbb', x: -3.05, z: -1.15, w: 1.6, d: 1.2, h: 1.1, name: t('Разъём USB-B', 'USB-B socket'), note: t('Сюда подключают кабель от компьютера (квадратный «принтерный» USB). Через него плата получает 5 В, новую программу и общается с компьютером.', 'The cable from the computer goes here (the square “printer” USB). It brings 5 V, the new program and the link to the computer.') },
        { kind: 'chip', x: -1.45, z: -1.0, w: 0.5, d: 0.5, h: 0.1, legs: 'qfp', name: t('Мост USB — ATmega16U2', 'USB bridge: ATmega16U2'), note: t('Переводчик между компьютером и главным чипом: превращает USB в простой последовательный порт (UART). Через него загружается скетч и идёт текст монитора порта.', 'The translator between the computer and the main chip: it turns USB into a plain serial port (UART). Sketches upload through it and the Serial Monitor text runs through it.') },
        { kind: 'jack', x: -2.85, z: 1.65, w: 1.45, d: 0.9, h: 1.1, name: t('Разъём питания 7–12 В', 'Power jack, 7–12 V'), note: t('Круглый разъём 5,5 × 2,1 мм для блока питания или батарей, плюс в центре. Нужен, когда робот ездит без USB-кабеля. Выше 12 В не подавать — перегреется стабилизатор.', 'A 5.5 × 2.1 mm barrel jack for an adapter or batteries, centre positive. Used when the robot drives without a USB cable. Do not exceed 12 V or the regulator overheats.') },
        { kind: 'box', x: -1.85, z: 2.05, w: 0.66, d: 0.36, h: 0.16, color: 0x1a1b1f, name: t('Стабилизатор 5 В', '5 V regulator'), note: t('Превращает 7–12 В с разъёма в ровные 5 В для всей платы. Лишнее напряжение уходит в тепло, поэтому под нагрузкой он тёплый. Моторы от него питать нельзя.', 'Turns 7–12 V from the jack into a steady 5 V for the board. The extra voltage becomes heat, so it gets warm. It cannot power motors.') },
        { kind: 'cap', x: -1.05, z: 1.55, w: 0.62, d: 0.62, h: 0.55, name: t('Конденсаторы 47 мкФ', '47 µF capacitors'), note: t('Маленькие «запасы» энергии до и после стабилизатора. Сглаживают провалы напряжения, чтобы микроконтроллер не перезагружался, когда рядом резко что-то включилось.', 'Small energy reserves before and after the regulator. They smooth out dips so the chip does not reset when something nearby switches on.') },
        { kind: 'cap', x: -0.35, z: 1.55, w: 0.62, d: 0.62, h: 0.55 },
        { kind: 'led', x: 0.15, z: -1.45, w: 0.2, d: 0.12, h: 0.08, color: 0xff9e2c, name: t('Светодиод L (вывод 13)', 'LED L (pin 13)'), note: t('Встроенный светодиод на выводе 13. С него начинается почти каждый первый скетч — мигать можно, не подключив ни одной детали.', 'A built-in LED on pin 13. Nearly every first sketch starts here: you can blink it without wiring a single part.') },
        { kind: 'led', x: 0.15, z: -1.15, w: 0.2, d: 0.12, h: 0.08, color: 0xffd23c, name: t('Светодиоды TX и RX', 'TX and RX LEDs'), note: t('Мигают, когда плата отправляет (TX) и принимает (RX) данные по USB. Если они часто мигают при загрузке — связь с компьютером работает.', 'They flash when the board sends (TX) and receives (RX) data over USB. Quick flicker during an upload means the link works.') },
        { kind: 'led', x: 2.75, z: -1.05, w: 0.2, d: 0.12, h: 0.08, color: 0x46ff7a, name: t('Светодиод ON', 'ON LED'), note: t('Горит зелёным, когда на плату подано питание. Не горит — проверь кабель, батареи и нет ли замыкания 5V на GND.', 'Glows green when the board has power. If it is dark, check the cable, the batteries and whether 5V is shorted to GND.') },
        { kind: 'button', x: -2.75, z: -2.3, w: 0.6, d: 0.6, h: 0.4, name: t('Кнопка RESET', 'RESET button'), note: t('Перезапускает программу с самого начала, как перезагрузка компьютера. Сам скетч не стирается.', 'Restarts the program from the very beginning, like rebooting a computer. The sketch is not erased.') },
        { kind: 'crystal', x: -0.95, z: -0.25, w: 1.1, d: 0.45, h: 0.35, name: t('Кварц 16 МГц', '16 MHz crystal'), note: t('Точный «метроном» в металлическом корпусе: задаёт такт USB-мосту. На нём держатся delay(), millis() и скорость порта.', 'A precise metronome in a metal can: it times the USB bridge. delay(), millis() and serial speeds rely on it.') },
      ],
      headers: [
        { x: -0.25, z: -2.42, along: 'x', style: 'female', pins: P('SCL:bus SDA:bus AREF:nc GND:gnd D13 D12 D11~ D10~ D9~ D8', 'digital'), name: t('Цифровые выводы 0–13', 'Digital pins 0–13'), note: t('Каждый вывод — вход (кнопка, датчик) или выход (светодиод, сигнал драйверу). Выводы с «~» умеют ШИМ. Слева — GND, AREF и линии I²C SDA и SCL.', 'Each pin is an input (a button, a sensor) or an output (an LED, a driver signal). Pins with “~” can do PWM. On the left are GND, AREF and the I²C lines SDA and SCL.') },
        { x: 2.2, z: -2.42, along: 'x', style: 'female', pins: P('D7 D6~ D5~ D4 D3~ D2 TX→1:bus RX←0:bus', 'digital') },
        { x: -0.1, z: 2.42, along: 'x', style: 'female', pins: P('NC:nc IOREF:power RESET:ctrl 3.3V:power 5V:power GND:gnd GND:gnd Vin:power', 'power'), name: t('Разъём питания POWER', 'POWER header'), note: t('Отсюда берут питание датчики и модули: 5V, 3.3V и GND. Vin — вход 7–12 В, соединён с разъёмом питания. RESET — для внешней кнопки перезапуска.', 'Sensors and modules take power here: 5V, 3.3V and GND. Vin is the 7–12 V input tied to the jack. RESET is for an external reset button.') },
        { x: 2.3, z: 2.42, along: 'x', style: 'female', pins: P('A0 A1 A2 A3 A4:bus A5:bus', 'analog'), name: t('Аналоговые входы A0–A5', 'Analog inputs A0–A5'), note: t('Измеряют напряжение 0–5 В и дают число 0–1023. Сюда подключают потенциометры, датчики света и линии, джойстики. A4 и A5 — это ещё и шина I²C.', 'They measure 0–5 V as a number 0–1023. Potentiometers, light and line sensors and joysticks go here. A4 and A5 double as the I²C bus.') },
        { x: 3.12, z: -0.1, along: 'z', style: 'male', pins: P('MISO 5V:power SCK', 'bus'), row2: P('MOSI RESET:ctrl GND:gnd', 'bus'), name: t('Разъём ICSP', 'ICSP header'), note: t('Шесть контактов, чтобы прошить микроконтроллер внешним программатором — например, записать загрузчик в новый чип. Здесь же выведена шина SPI.', 'Six pins to program the chip with an external programmer, for example to burn a bootloader into a new chip. The SPI bus is here too.') },
      ],
    },
  },

  /* ------------------------------------------------------------------ Nano */
  {
    id: 'nano',
    cat: 'boards',
    brand: 'Arduino',
    year: 2008,
    title: 'Arduino Nano',
    tagline: t('Uno, которую можно вставить в макетку', 'An Uno that fits a breadboard'),
    level: 1,
    short: t(
      'Тот же мозг, что у Uno, но размером с палец. Ножки снизу вставляются прямо в макетную плату, поэтому Nano любят для маленьких роботов и готовых устройств, где каждый сантиметр на счету.',
      'The same brain as the Uno in a board the size of a finger. Its pins push straight into a breadboard, so the Nano is loved for small robots and finished gadgets where every centimetre counts.',
    ),
    stats: [
      [t('Частота', 'Clock'), '16 МГц'],
      [t('Флеш', 'Flash'), '32 КБ'],
      [t('ОЗУ', 'RAM'), '2 КБ'],
      [t('Выводы', 'GPIO'), '22'],
      [t('Логика', 'Logic'), '5 В'],
      [t('Цена', 'Price'), '≈ $4–25'],
    ],
    specs: [
      [t('Микроконтроллер', 'Microcontroller'), t('ATmega328P в корпусе TQFP', 'ATmega328P in a TQFP package')],
      [t('Частота', 'Clock'), t('16 МГц', '16 MHz')],
      [t('Память', 'Memory'), t('32 КБ флеш, 2 КБ ОЗУ, 1 КБ EEPROM', '32 KB flash, 2 KB RAM, 1 KB EEPROM')],
      [t('Выводы', 'Pins'), t('14 цифровых (6 ШИМ) + 8 аналоговых A0–A7', '14 digital (6 PWM) + 8 analog A0–A7')],
      [t('USB', 'USB'), t('Mini-USB, мост CH340 или FT232', 'Mini-USB through a CH340 or FT232 bridge')],
      [t('Питание', 'Power'), t('5 В по USB или 7–12 В на вывод VIN', '5 V over USB or 7–12 V into VIN')],
      [t('Размер', 'Size'), t('45 × 18 мм, 7 г', '45 × 18 mm, 7 g')],
    ],
    strengths: [
      t('Маленькая и лёгкая — помещается в любой корпус', 'Small and light: fits any case'),
      t('Вставляется в макетку, паять ничего не нужно', 'Plugs into a breadboard, no soldering'),
      t('Тот же код и библиотеки, что у Uno', 'The same code and libraries as the Uno'),
      t('Клоны стоят дешевле обеда', 'Clones cost less than lunch'),
    ],
    pitfalls: [
      t('Клонам с чипом CH340 может понадобиться драйвер на компьютере', 'Clones with a CH340 chip may need a driver on the computer'),
      t('У старых клонов в Arduino IDE выбирают «ATmega328P (Old Bootloader)»', 'Older clones need “ATmega328P (Old Bootloader)” in the Arduino IDE'),
      t('A6 и A7 — только аналоговые входы, цифровым выходом их не сделать', 'A6 and A7 are analog-only: they cannot be digital outputs'),
      t('Стабилизатор маленький: от VIN 12 В плата заметно греется', 'The regulator is tiny: 12 V on VIN makes it hot'),
    ],
    pinNotes: [
      { title: t('Две гребёнки по 15', 'Two rows of 15'), text: t('Ножки идут по длинным сторонам с шагом 2,54 мм — ровно как дырки макетной платы. Плата встаёт поперёк центральной канавки.', 'Pins run along both long edges at 2.54 mm, exactly like breadboard holes. The board sits across the centre gap.') },
      { title: t('Питание', 'Power'), text: t('5V и 3V3 — выходы, VIN — вход 7–12 В, GND — две «земли».', '5V and 3V3 are outputs, VIN is the 7–12 V input, there are two GNDs.') },
      { title: t('Аналог', 'Analog'), text: t('A0–A7: восемь аналоговых входов, на два больше, чем у Uno.', 'A0–A7: eight analog inputs, two more than the Uno.') },
    ],
    code: {
      title: t('Кнопка включает светодиод', 'A button switches an LED'),
      lang: 'C++',
      src: t(
        `const int BTN = 2;          // кнопка между D2 и GND
const int LED = 13;

void setup() {
  pinMode(BTN, INPUT_PULLUP); // встроенный подтягивающий резистор
  pinMode(LED, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(BTN) == LOW;  // нажата — LOW
  digitalWrite(LED, pressed);
}`,
        `const int BTN = 2;          // a button between D2 and GND
const int LED = 13;

void setup() {
  pinMode(BTN, INPUT_PULLUP); // the built-in pull-up resistor
  pinMode(LED, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(BTN) == LOW;  // pressed reads LOW
  digitalWrite(LED, pressed);
}`,
      ),
    },
    ideas: [
      t('Мини-сумо робот', 'A mini sumo robot'),
      t('Компактный робот-линейщик', 'A compact line follower'),
      t('Пульт управления с джойстиком', 'A remote control with a joystick'),
      t('Носимые устройства и гирлянды', 'Wearables and light strings'),
    ],
    facts: [
      t('Nano появилась раньше Uno — в 2008 году.', 'The Nano came out before the Uno, in 2008.'),
      t('Есть «Nano Every», «Nano 33 IoT» и «Nano ESP32» — того же размера, но с другими чипами.', 'There are the “Nano Every”, “Nano 33 IoT” and “Nano ESP32”: the same size with other chips.'),
    ],
    row: ['ATmega328P', '16 MHz', '32 KB', '2 KB', '22', '8 × 10 bit', '—', '5 V', '≈ $4–25'],
    model: {
      pcb: { w: 4.5, d: 1.8, color: 0x0b5ea8, holes: [[-2.1, -0.75], [2.1, -0.75], [-2.1, 0.75], [2.1, 0.75]], silk: [{ t: 'NANO', x: 0.55, z: 0.32, s: 0.28 }] },
      parts: [
        { kind: 'chip', x: 0.55, z: 0, w: 0.7, d: 0.7, h: 0.1, legs: 'qfp', rot: 45, name: t('ATmega328P (TQFP)', 'ATmega328P (TQFP)'), note: t('Тот же микроконтроллер, что у Uno, но в плоском корпусе для поверхностного монтажа. Поэтому заменить его уже нельзя.', 'The same chip as on the Uno in a flat surface-mount package, so it cannot be swapped.') },
        { kind: 'usbmicro', x: -2.05, z: 0, w: 0.9, d: 0.75, h: 0.4, rot: 90, name: t('Mini-USB', 'Mini-USB'), note: t('Питание 5 В, загрузка программы и связь с компьютером.', '5 V power, uploading and the link to the computer.') },
        { kind: 'chip', x: -0.95, z: 0.1, w: 0.5, d: 0.4, h: 0.12, legs: 'soic', text: 'CH340', under: true, name: t('Мост USB (CH340)', 'USB bridge (CH340)'), note: t('Под платой: превращает USB в UART. Дешёвый и надёжный, но Windows иногда просит для него драйвер.', 'Under the board: it turns USB into UART. Cheap and reliable, but Windows sometimes wants a driver for it.') },
        { kind: 'button', x: -0.35, z: 0, w: 0.45, d: 0.35, h: 0.3, name: t('Кнопка RESET', 'RESET button'), note: t('Перезапуск программы.', 'Restarts the program.') },
        { kind: 'led', x: 1.5, z: -0.35, w: 0.15, d: 0.1, h: 0.06, color: 0xff9e2c, name: t('Светодиоды L, TX, RX, PWR', 'LEDs L, TX, RX, PWR'), note: t('Четыре крошечных светодиода: встроенный на D13, обмен по USB и питание.', 'Four tiny LEDs: the built-in one on D13, USB traffic and power.') },
        { kind: 'led', x: 1.5, z: -0.1, w: 0.15, d: 0.1, h: 0.06, color: 0xffd23c },
        { kind: 'led', x: 1.5, z: 0.15, w: 0.15, d: 0.1, h: 0.06, color: 0x46ff7a },
        { kind: 'crystal', x: 1.0, z: 0, w: 0.35, d: 0.2, h: 0.12, under: true, name: t('Резонатор 16 МГц', '16 MHz resonator'), note: t('Задаёт такт микроконтроллеру. Находится снизу платы.', 'Sets the chip’s clock. It is on the underside.') },
        { kind: 'box', x: 1.65, z: 0.5, w: 0.3, d: 0.25, h: 0.12, color: 0x1a1b1f, under: true, name: t('Стабилизатор 5 В', '5 V regulator'), note: t('Маленький стабилизатор для питания от VIN. Выдерживает мало — греется уже от 12 В.', 'A small regulator for VIN. It cannot take much: 12 V already makes it hot.') },
        { kind: 'box', x: 2.1, z: 0, w: 0.2, d: 0.7, h: 0.16, color: 0x101010, name: t('Разъём ICSP', 'ICSP pads'), note: t('Площадки для прошивки внешним программатором (SPI).', 'Pads for programming with an external programmer (SPI).') },
      ],
      headers: [
        { x: 0, z: -0.76, along: 'x', style: 'down', pins: P('D12 D11~ D10~ D9~ D8 D7 D6~ D5~ D4 D3~ D2 GND:gnd RST:ctrl RX0:bus TX1:bus', 'digital').reverse(), name: t('Цифровые выводы', 'Digital pins'), note: t('D0–D13, ШИМ на 3, 5, 6, 9, 10, 11. Ножки торчат вниз — плату вставляют в макетку.', 'D0–D13, PWM on 3, 5, 6, 9, 10, 11. The pins point down so the board plugs into a breadboard.') },
        { x: 0, z: 0.76, along: 'x', style: 'down', pins: P('D13 3V3:power REF:nc A0:analog A1:analog A2:analog A3:analog A4:bus A5:bus A6:analog A7:analog 5V:power RST:ctrl GND:gnd VIN:power', 'digital').reverse(), name: t('Аналог и питание', 'Analog and power'), note: t('A0–A7, 5V, 3V3, VIN и GND.', 'A0–A7, 5V, 3V3, VIN and GND.') },
      ],
    },
  },

  /* ------------------------------------------------------------------ Mega */
  {
    id: 'mega',
    cat: 'boards',
    brand: 'Arduino',
    year: 2010,
    title: 'Arduino Mega 2560 R3',
    tagline: t('Когда выводов Uno не хватает', 'When the Uno runs out of pins'),
    level: 2,
    short: t(
      'Большая сестра Uno: 54 цифровых вывода, 16 аналоговых и четыре последовательных порта. Её берут для роботов с кучей датчиков и моторов, 3D-принтеров и станков.',
      'The Uno’s big sister: 54 digital pins, 16 analog and four serial ports. It is picked for robots with lots of sensors and motors, 3D printers and machines.',
    ),
    stats: [
      [t('Частота', 'Clock'), '16 МГц'],
      [t('Флеш', 'Flash'), '256 КБ'],
      [t('ОЗУ', 'RAM'), '8 КБ'],
      [t('Выводы', 'GPIO'), '54 + 16'],
      [t('Логика', 'Logic'), '5 В'],
      [t('Цена', 'Price'), '≈ $45'],
    ],
    specs: [
      [t('Микроконтроллер', 'Microcontroller'), t('ATmega2560 (8 бит, AVR)', 'ATmega2560 (8-bit AVR)')],
      [t('Частота', 'Clock'), t('16 МГц', '16 MHz')],
      [t('Память', 'Memory'), t('256 КБ флеш, 8 КБ ОЗУ, 4 КБ EEPROM', '256 KB flash, 8 KB RAM, 4 KB EEPROM')],
      [t('Цифровые выводы', 'Digital pins'), t('54, из них 15 с ШИМ', '54, 15 with PWM')],
      [t('Аналоговые входы', 'Analog inputs'), t('16 (A0–A15), 10 бит', '16 (A0–A15), 10 bit')],
      [t('UART', 'UART'), t('4 аппаратных порта', '4 hardware ports')],
      [t('Размер', 'Size'), t('101,6 × 53,3 мм, 37 г', '101.6 × 53.3 mm, 37 g')],
    ],
    strengths: [
      t('Много выводов — хватит на десяток датчиков и моторов', 'Plenty of pins for a dozen sensors and motors'),
      t('Четыре UART: GPS, Bluetooth и компьютер одновременно', 'Four UARTs: GPS, Bluetooth and the computer at once'),
      t('Совместима с большинством шилдов Uno', 'Fits most Uno shields'),
      t('В 8 раз больше памяти для программы', '8 times more program memory'),
    ],
    pitfalls: [
      t('Большая — в маленького робота не влезет', 'Large: it will not fit a small robot'),
      t('I²C здесь на выводах 20/21, а не на A4/A5 — некоторые шилды не заработают', 'I²C is on pins 20/21, not A4/A5, so some shields will not work'),
      t('Тот же 8-битный чип на 16 МГц: быстрее Uno она не считает', 'The same 8-bit 16 MHz core: it computes no faster than an Uno'),
    ],
    pinNotes: [
      { title: t('Двойная гребёнка', 'The double header'), text: t('Справа два ряда D22–D53 — удобно для клавиатур, светодиодных матриц и множества кнопок.', 'On the right, two rows D22–D53: handy for keypads, LED matrices and lots of buttons.') },
      { title: t('Связь', 'Communication'), text: t('TX0/RX0 — USB, TX1–TX3/RX1–RX3 (14–19) — ещё три порта, SDA/SCL — 20/21.', 'TX0/RX0 go to USB, TX1–TX3/RX1–RX3 (14–19) are three more ports, SDA/SCL are 20/21.') },
      { title: t('Аналог', 'Analog'), text: t('A0–A15 по нижнему краю.', 'A0–A15 along the bottom edge.') },
    ],
    code: {
      title: t('Второй порт: данные от Bluetooth-модуля', 'A second port: data from a Bluetooth module'),
      lang: 'C++',
      src: t(
        `// HC-05: TX модуля → RX1 (19), RX модуля → TX1 (18)
void setup() {
  Serial.begin(9600);    // компьютер
  Serial1.begin(9600);   // Bluetooth
}

void loop() {
  if (Serial1.available()) {
    char c = Serial1.read();   // команда с телефона
    Serial.print("получено: ");
    Serial.println(c);
  }
}`,
        `// HC-05: module TX → RX1 (19), module RX → TX1 (18)
void setup() {
  Serial.begin(9600);    // the computer
  Serial1.begin(9600);   // Bluetooth
}

void loop() {
  if (Serial1.available()) {
    char c = Serial1.read();   // a command from the phone
    Serial.print("got: ");
    Serial.println(c);
  }
}`,
      ),
    },
    ideas: [
      t('Шестиногий шагающий робот на 18 сервоприводах', 'A six-legged walker on 18 servos'),
      t('Управление 3D-принтером (плата RAMPS)', 'Driving a 3D printer (the RAMPS board)'),
      t('Робот с GPS, компасом и Bluetooth', 'A robot with GPS, a compass and Bluetooth'),
    ],
    facts: [
      t('Большинство самодельных 3D-принтеров 2010-х работали на Mega с шилдом RAMPS.', 'Most home-built 3D printers of the 2010s ran on a Mega with a RAMPS shield.'),
      t('У ATmega2560 100 ножек — в 3,5 раза больше, чем у ATmega328P.', 'The ATmega2560 has 100 legs, 3.5 times more than the ATmega328P.'),
    ],
    row: ['ATmega2560', '16 MHz', '256 KB', '8 KB', '54 + 16', '16 × 10 bit', '—', '5 V', '≈ $45'],
    model: {
      pcb: { w: 10.16, d: 5.33, color: 0x00838f, holes: [[-3.6, -2.42], [1.48, -1.52], [1.48, 1.28], [-3.73, 2.42], [4.45, -2.42], [4.45, 2.42]], silk: [{ t: 'MEGA 2560', x: 0.0, z: -0.3, s: 0.45 }, { t: 'ARDUINO', x: -0.3, z: -0.95, s: 0.28 }] },
      parts: [
        { kind: 'chip', x: 0.4, z: 0.75, w: 1.4, d: 1.4, h: 0.12, legs: 'qfp', rot: 45, text: 'ATMEGA2560', name: t('Микроконтроллер ATmega2560', 'ATmega2560 microcontroller'), note: t('100 ножек, 256 КБ флеш, 8 КБ ОЗУ. Тот же 8-битный AVR, что у Uno, только с большим числом выводов и памяти.', '100 legs, 256 KB flash, 8 KB RAM. The same 8-bit AVR as the Uno with far more pins and memory.') },
        { kind: 'usbb', x: -4.7, z: -1.15, w: 1.6, d: 1.2, h: 1.1, name: t('USB-B', 'USB-B'), note: t('Питание, загрузка и связь с компьютером.', 'Power, uploads and the computer link.') },
        { kind: 'chip', x: -3.0, z: -1.0, w: 0.5, d: 0.5, h: 0.1, legs: 'qfp', name: t('Мост ATmega16U2', 'ATmega16U2 bridge'), note: t('Переводит USB в UART, как на Uno.', 'Turns USB into UART, as on the Uno.') },
        { kind: 'jack', x: -4.5, z: 1.65, w: 1.45, d: 0.9, h: 1.1, name: t('Разъём питания', 'Power jack'), note: t('7–12 В, плюс в центре.', '7–12 V, centre positive.') },
        { kind: 'box', x: -3.4, z: 2.05, w: 0.66, d: 0.36, h: 0.16, color: 0x1a1b1f, name: t('Стабилизатор 5 В', '5 V regulator'), note: t('Делает 5 В из напряжения разъёма.', 'Makes 5 V from the jack voltage.') },
        { kind: 'crystal', x: -1.8, z: -0.2, w: 1.1, d: 0.45, h: 0.35, name: t('Кварц 16 МГц', '16 MHz crystal'), note: t('Тактирует USB-мост.', 'Clocks the USB bridge.') },
        { kind: 'button', x: -4.4, z: -2.3, w: 0.6, d: 0.6, h: 0.4, name: t('RESET', 'RESET'), note: t('Перезапуск программы.', 'Restarts the program.') },
        { kind: 'led', x: -1.2, z: -1.45, w: 0.2, d: 0.12, h: 0.08, color: 0xff9e2c, name: t('Светодиоды L, TX, RX, ON', 'LEDs L, TX, RX, ON'), note: t('Встроенный на D13, обмен по USB и питание.', 'The built-in one on D13, USB traffic and power.') },
      ],
      headers: [
        { x: -1.85, z: -2.42, along: 'x', style: 'female', pins: P('SCL:bus SDA:bus AREF:nc GND:gnd D13~ D12~ D11~ D10~ D9~ D8~', 'digital'), name: t('ШИМ-выводы 2–13', 'PWM pins 2–13'), note: t('Как у Uno, но ШИМ есть на всех 2–13.', 'Like the Uno, but PWM on every pin 2–13.') },
        { x: 0.6, z: -2.42, along: 'x', style: 'female', pins: P('D7~ D6~ D5~ D4~ D3~ D2~ TX0:bus RX0:bus', 'digital') },
        { x: 2.9, z: -2.42, along: 'x', style: 'female', pins: P('TX3:bus RX3:bus TX2:bus RX2:bus TX1:bus RX1:bus SDA:bus SCL:bus', 'bus'), name: t('Связь: UART1–3 и I²C', 'Comms: UART1–3 and I²C'), note: t('Ещё три последовательных порта (14–19) и I²C на 20/21.', 'Three more serial ports (14–19) and I²C on 20/21.') },
        { x: -1.7, z: 2.42, along: 'x', style: 'female', pins: P('NC:nc IOREF:power RESET:ctrl 3.3V:power 5V:power GND:gnd GND:gnd Vin:power', 'power'), name: t('Питание', 'Power'), note: t('5V, 3.3V, GND и вход Vin.', '5V, 3.3V, GND and the Vin input.') },
        { x: 0.7, z: 2.42, along: 'x', style: 'female', pins: P('A0 A1 A2 A3 A4 A5 A6 A7', 'analog'), name: t('Аналоговые входы A0–A15', 'Analog inputs A0–A15'), note: t('Шестнадцать входов 0–5 В.', 'Sixteen 0–5 V inputs.') },
        { x: 2.9, z: 2.42, along: 'x', style: 'female', pins: P('A8 A9 A10 A11 A12 A13 A14 A15', 'analog') },
        { x: 4.7, z: 0, along: 'z', style: 'female', pins: P('5V:power D22 D24 D26 D28 D30 D32 D34 D36 D38 D40 D42 D44 D46 D48 D50:bus D52:bus GND:gnd', 'digital'), row2: P('5V:power D23 D25 D27 D29 D31 D33 D35 D37 D39 D41 D43 D45 D47 D49 D51:bus D53:bus GND:gnd', 'digital'), name: t('Двойная гребёнка D22–D53', 'Double header D22–D53'), note: t('32 дополнительных цифровых вывода. Здесь же SPI: 50–53.', '32 extra digital pins. SPI is here too: 50–53.') },
      ],
    },
  },

  /* ------------------------------------------------------------------ ESP32 */
  {
    id: 'esp32',
    cat: 'boards',
    brand: 'DOIT · Espressif',
    year: 2016,
    title: 'ESP32 DevKit V1',
    tagline: t('Wi-Fi и Bluetooth за пять долларов', 'Wi-Fi and Bluetooth for five dollars'),
    level: 2,
    short: t(
      'Два ядра по 240 МГц, Wi-Fi и Bluetooth в одном модуле — и всё это дешевле Uno. Робота на ESP32 можно водить с телефона через браузер. Но логика у неё 3,3 В, и с 5-вольтовыми модулями нужно осторожнее.',
      'Two 240 MHz cores, Wi-Fi and Bluetooth in one module, all for less than an Uno. A robot on an ESP32 can be driven from a phone’s browser. But its logic is 3.3 V, so 5 V modules need care.',
    ),
    stats: [
      [t('Частота', 'Clock'), '240 МГц'],
      [t('Флеш', 'Flash'), '4 МБ'],
      [t('ОЗУ', 'RAM'), '520 КБ'],
      [t('Выводы', 'GPIO'), '25'],
      [t('Логика', 'Logic'), '3,3 В'],
      [t('Цена', 'Price'), '≈ $5'],
    ],
    specs: [
      [t('Чип', 'Chip'), t('ESP32-D0WD, 2 ядра Xtensa LX6', 'ESP32-D0WD, 2 Xtensa LX6 cores')],
      [t('Частота', 'Clock'), t('до 240 МГц', 'up to 240 MHz')],
      [t('Память', 'Memory'), t('4 МБ флеш, 520 КБ ОЗУ', '4 MB flash, 520 KB RAM')],
      [t('Беспроводная связь', 'Wireless'), t('Wi-Fi 802.11 b/g/n, Bluetooth 4.2 + BLE', 'Wi-Fi 802.11 b/g/n, Bluetooth 4.2 + BLE')],
      [t('АЦП / ЦАП', 'ADC / DAC'), t('15 каналов 12 бит / 2 канала 8 бит', '15 channels 12 bit / 2 channels 8 bit')],
      [t('ШИМ', 'PWM'), t('16 каналов на любых выводах', '16 channels on almost any pin')],
      [t('Касание', 'Touch'), t('10 сенсорных входов', '10 touch inputs')],
      [t('Питание', 'Power'), t('5 В по micro-USB или VIN; логика 3,3 В', '5 V over micro-USB or VIN; 3.3 V logic')],
    ],
    strengths: [
      t('Wi-Fi и Bluetooth уже внутри', 'Wi-Fi and Bluetooth built in'),
      t('В 15 раз быстрее Uno и в 250 раз больше ОЗУ', '15 times faster than an Uno with 250 times the RAM'),
      t('Программируется в Arduino IDE и на MicroPython', 'Programs in the Arduino IDE and in MicroPython'),
      t('Очень дешёвая', 'Very cheap'),
    ],
    pitfalls: [
      t('Логика 3,3 В: 5 В на вход может сжечь вывод', '3.3 V logic: 5 V into a pin can kill it'),
      t('АЦП2 не работает, пока включён Wi-Fi; для датчиков бери выводы АЦП1 (32–39)', 'ADC2 does not work while Wi-Fi is on; use ADC1 pins (32–39) for sensors'),
      t('Выводы 34–39 — только входы', 'Pins 34–39 are inputs only'),
      t('GPIO 0, 2, 12, 15 влияют на загрузку — не вешай на них то, что тянет уровень', 'GPIO 0, 2, 12, 15 affect boot: keep pull-ups/downs off them'),
    ],
    pinNotes: [
      { title: t('Питание', 'Power'), text: t('VIN — вход 5 В, 3V3 — выход стабилизатора, GND — земля.', 'VIN is the 5 V input, 3V3 the regulator output, GND the ground.') },
      { title: t('Почти любой вывод — что угодно', 'Almost any pin can do anything'), text: t('ШИМ, I²C, SPI и UART можно назначить почти на любой GPIO. По умолчанию I²C — 21/22, SPI — 18/19/23/5.', 'PWM, I²C, SPI and UART can be routed to almost any GPIO. By default I²C is 21/22 and SPI is 18/19/23/5.') },
      { title: t('Кнопки BOOT и EN', 'BOOT and EN buttons'), text: t('EN — перезапуск. Если загрузка зависла на «Connecting…», зажми BOOT.', 'EN restarts. If an upload hangs on “Connecting…”, hold BOOT.') },
    ],
    code: {
      title: t('Робот, которым управляют из браузера', 'A robot driven from a browser'),
      lang: 'C++',
      src: t(
        `#include <WiFi.h>
#include <WebServer.h>
WebServer server(80);

void setup() {
  WiFi.softAP("Robot", "12345678");   // своя точка доступа
  server.on("/go",   [] { /* моторы вперёд */ server.send(200, "text/plain", "go"); });
  server.on("/stop", [] { /* моторы стоп  */ server.send(200, "text/plain", "stop"); });
  server.begin();
}

void loop() {
  server.handleClient();   // телефон: http://192.168.4.1/go
}`,
        `#include <WiFi.h>
#include <WebServer.h>
WebServer server(80);

void setup() {
  WiFi.softAP("Robot", "12345678");   // its own access point
  server.on("/go",   [] { /* motors forward */ server.send(200, "text/plain", "go"); });
  server.on("/stop", [] { /* motors stop    */ server.send(200, "text/plain", "stop"); });
  server.begin();
}

void loop() {
  server.handleClient();   // phone: http://192.168.4.1/go
}`,
      ),
    },
    ideas: [
      t('Робот с управлением с телефона по Wi-Fi', 'A robot driven from a phone over Wi-Fi'),
      t('Робот с камерой (ESP32-CAM)', 'A robot with a camera (ESP32-CAM)'),
      t('Умный дом и датчики, которые пишут в интернет', 'Smart home and sensors that log to the internet'),
      t('Балансирующий робот на двух колёсах', 'A two-wheeled balancing robot'),
    ],
    facts: [
      t('ESP32 делает шанхайская компания Espressif; продано больше миллиарда чипов семейства.', 'The ESP32 is made by Espressif of Shanghai; over a billion chips of the family have been sold.'),
      t('Змейка из меди на краю модуля — это антенна Wi-Fi, напечатанная прямо на плате.', 'The copper zigzag at the module’s end is the Wi-Fi antenna, printed right on the board.'),
    ],
    row: ['ESP32 (2 × LX6)', '240 MHz', '4 MB', '520 KB', '25', '15 × 12 bit', 'Wi-Fi + BT', '3.3 V', '≈ $5'],
    model: {
      pcb: { w: 5.2, d: 2.8, color: 0x1a1b22, silk: [{ t: 'ESP32 DEVKIT V1', x: -1.3, z: 0.85, s: 0.2 }] },
      parts: [
        { kind: 'can', x: 0.75, z: 0, w: 1.8, d: 1.6, h: 0.32, text: 'ESP-WROOM-32', name: t('Модуль ESP-WROOM-32', 'ESP-WROOM-32 module'), note: t('Под металлической крышкой — чип ESP32 с двумя ядрами, 4 МБ флеш-памяти и кварц. Крышка экранирует радиопомехи.', 'Under the metal lid are the dual-core ESP32 chip, 4 MB of flash and a crystal. The lid shields radio noise.') },
        { kind: 'antenna', x: 2.15, z: 0, w: 0.75, d: 1.4, n: 6, name: t('Антенна Wi-Fi и Bluetooth', 'Wi-Fi and Bluetooth antenna'), note: t('Медная змейка, напечатанная на плате. Не закрывай её металлом и не клади рядом провода — связь станет хуже.', 'A copper zigzag printed on the board. Keep metal and wires away from it or the signal gets worse.') },
        { kind: 'usbmicro', x: -2.45, z: 0, w: 0.75, d: 0.6, h: 0.3, rot: 90, name: t('Micro-USB', 'Micro-USB'), note: t('Питание 5 В, прошивка и монитор порта.', '5 V power, flashing and the serial monitor.') },
        { kind: 'chip', x: -1.35, z: -0.35, w: 0.5, d: 0.5, h: 0.09, legs: 'qfp', text: 'CP2102', name: t('Мост USB — CP2102', 'USB bridge: CP2102'), note: t('Превращает USB в UART для прошивки.', 'Turns USB into UART for flashing.') },
        { kind: 'box', x: -1.35, z: 0.55, w: 0.65, d: 0.35, h: 0.16, color: 0x1a1b1f, text: 'AMS1117', name: t('Стабилизатор 3,3 В', '3.3 V regulator'), note: t('Делает 3,3 В из 5 В USB или VIN. Даёт до ~800 мА — с запасом для ESP32, но не для моторов.', 'Makes 3.3 V from USB or VIN 5 V. Up to ~800 mA: plenty for the ESP32 but not for motors.') },
        { kind: 'button', x: -1.95, z: -0.85, w: 0.45, d: 0.35, h: 0.3, name: t('Кнопка EN (сброс)', 'EN button (reset)'), note: t('Перезапуск программы.', 'Restarts the program.') },
        { kind: 'button', x: -1.95, z: 0.85, w: 0.45, d: 0.35, h: 0.3, name: t('Кнопка BOOT', 'BOOT button'), note: t('Удерживай при загрузке, если прошивка не начинается. Ещё её можно читать в программе как GPIO 0.', 'Hold it during an upload if flashing will not start. Programs can also read it as GPIO 0.') },
        { kind: 'led', x: -0.45, z: -0.55, w: 0.15, d: 0.1, h: 0.06, color: 0x3c7cff, name: t('Светодиоды питания и GPIO 2', 'Power and GPIO 2 LEDs'), note: t('Красный — питание, синий — на GPIO 2: им удобно мигать в первой программе.', 'Red for power, blue on GPIO 2: handy to blink in a first program.') },
        { kind: 'led', x: -0.45, z: 0.55, w: 0.15, d: 0.1, h: 0.06, color: 0xff3b3b },
      ],
      headers: [
        { x: 0, z: -1.27, along: 'x', style: 'down', pins: P('EN:ctrl VP:analog VN:analog D34:analog D35:analog D32:analog D33:analog D25 D26 D27 D14 D12 D13 GND:gnd VIN:power', 'digital').reverse(), name: t('Левый ряд: входы АЦП и VIN', 'Left row: ADC inputs and VIN'), note: t('Аналоговые входы АЦП1 (32–39) работают и при включённом Wi-Fi. 34–39 — только входы.', 'ADC1 inputs (32–39) work even with Wi-Fi on. 34–39 are inputs only.') },
        { x: 0, z: 1.27, along: 'x', style: 'down', pins: P('D23:bus D22:bus TX0:bus RX0:bus D21:bus D19:bus D18:bus D5 D17 D16 D4 D2 D15 GND:gnd 3V3:power', 'digital').reverse(), name: t('Правый ряд: I²C, SPI и 3V3', 'Right row: I²C, SPI and 3V3'), note: t('I²C по умолчанию 21 (SDA) и 22 (SCL), SPI — 18, 19, 23, 5.', 'I²C defaults to 21 (SDA) and 22 (SCL), SPI to 18, 19, 23, 5.') },
      ],
    },
  },

  /* ------------------------------------------------------------------ NodeMCU */
  {
    id: 'nodemcu',
    cat: 'boards',
    brand: 'NodeMCU · Amica',
    year: 2015,
    title: 'NodeMCU (ESP8266)',
    tagline: t('Первая дешёвая плата с Wi-Fi', 'The first cheap Wi-Fi board'),
    level: 2,
    short: t(
      'Предшественница ESP32: одно ядро, Wi-Fi без Bluetooth, один аналоговый вход. Зато она стоит пару долларов и отлично подходит для простых устройств, которые отправляют данные в интернет.',
      'The ESP32’s predecessor: one core, Wi-Fi without Bluetooth, one analog input. But it costs a couple of dollars and is great for simple gadgets that send data to the internet.',
    ),
    stats: [
      [t('Частота', 'Clock'), '80 МГц'],
      [t('Флеш', 'Flash'), '4 МБ'],
      [t('ОЗУ', 'RAM'), '≈ 80 КБ'],
      [t('Выводы', 'GPIO'), '11'],
      [t('Логика', 'Logic'), '3,3 В'],
      [t('Цена', 'Price'), '≈ $3'],
    ],
    specs: [
      [t('Чип', 'Chip'), t('ESP8266EX, 1 ядро Tensilica L106', 'ESP8266EX, 1 Tensilica L106 core')],
      [t('Частота', 'Clock'), t('80 МГц (можно 160)', '80 MHz (160 possible)')],
      [t('Память', 'Memory'), t('4 МБ флеш, ≈ 80 КБ ОЗУ для программы', '4 MB flash, ≈ 80 KB RAM for programs')],
      [t('Связь', 'Wireless'), t('Wi-Fi 802.11 b/g/n', 'Wi-Fi 802.11 b/g/n')],
      [t('Аналоговый вход', 'Analog input'), t('1 (A0), 10 бит, 0–3,3 В', '1 (A0), 10 bit, 0–3.3 V')],
      [t('Питание', 'Power'), t('5 В по micro-USB или VIN', '5 V over micro-USB or VIN')],
    ],
    strengths: [
      t('Wi-Fi за копейки', 'Wi-Fi for pennies'),
      t('Огромное количество готовых проектов умного дома', 'Countless smart-home projects'),
      t('Работает в Arduino IDE', 'Works in the Arduino IDE'),
    ],
    pitfalls: [
      t('Подписи D0–D8 не совпадают с номерами GPIO: D4 — это GPIO 2', 'The D0–D8 labels are not GPIO numbers: D4 is GPIO 2'),
      t('Всего один аналоговый вход', 'Only one analog input'),
      t('Логика 3,3 В', '3.3 V logic'),
      t('Мало свободных выводов для робота с множеством датчиков', 'Few spare pins for a robot with many sensors'),
    ],
    pinNotes: [
      { title: t('D-номера и GPIO', 'D numbers and GPIO'), text: t('D0 = GPIO16, D1 = 5, D2 = 4, D3 = 0, D4 = 2, D5 = 14, D6 = 12, D7 = 13, D8 = 15. I²C обычно D1/D2.', 'D0 = GPIO16, D1 = 5, D2 = 4, D3 = 0, D4 = 2, D5 = 14, D6 = 12, D7 = 13, D8 = 15. I²C is usually D1/D2.') },
      { title: t('Выводы SD и CMD', 'The SD and CMD pins'), text: t('Они подключены к флеш-памяти — не трогай их.', 'They are wired to the flash memory: leave them alone.') },
    ],
    code: {
      title: t('Подключиться к Wi-Fi', 'Join a Wi-Fi network'),
      lang: 'C++',
      src: t(
        `#include <ESP8266WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.begin("ИмяСети", "пароль");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println(WiFi.localIP());   // адрес платы в сети
}

void loop() {}`,
        `#include <ESP8266WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.begin("NetworkName", "password");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println(WiFi.localIP());   // the board's address
}

void loop() {}`,
      ),
    },
    ideas: [t('Датчик температуры, который пишет в облако', 'A temperature sensor that logs to the cloud'), t('Управление лампой с телефона', 'A lamp switched from a phone'), t('Простой Wi-Fi-робот', 'A simple Wi-Fi robot')],
    facts: [t('ESP8266 вышел в 2014 году как Wi-Fi-модуль для Arduino, но оказалось, что он сам мощнее Arduino.', 'The ESP8266 came out in 2014 as a Wi-Fi add-on for Arduino, until people realised it was more powerful than the Arduino itself.')],
    row: ['ESP8266EX', '80 MHz', '4 MB', '≈ 80 KB', '11', '1 × 10 bit', 'Wi-Fi', '3.3 V', '≈ $3'],
    model: {
      pcb: { w: 4.8, d: 2.6, color: 0x1a1b22, silk: [{ t: 'NodeMCU', x: -1.6, z: 0.75, s: 0.24 }] },
      parts: [
        { kind: 'can', x: 0.85, z: 0, w: 1.5, d: 1.2, h: 0.28, text: 'ESP-12E', name: t('Модуль ESP-12E', 'ESP-12E module'), note: t('Чип ESP8266 и 4 МБ флеш под металлическим экраном.', 'The ESP8266 chip and 4 MB of flash under a metal shield.') },
        { kind: 'antenna', x: 1.95, z: 0, w: 0.6, d: 1.1, n: 5, name: t('Антенна Wi-Fi', 'Wi-Fi antenna'), note: t('Печатная антенна на конце модуля.', 'A printed antenna at the module’s end.') },
        { kind: 'usbmicro', x: -2.25, z: 0, w: 0.75, d: 0.6, h: 0.3, rot: 90, name: t('Micro-USB', 'Micro-USB'), note: t('Питание и прошивка.', 'Power and flashing.') },
        { kind: 'chip', x: -1.2, z: -0.3, w: 0.5, d: 0.5, h: 0.09, legs: 'qfp', text: 'CP2102', name: t('Мост CP2102', 'CP2102 bridge'), note: t('USB ↔ UART.', 'USB ↔ UART.') },
        { kind: 'box', x: -1.2, z: 0.55, w: 0.65, d: 0.35, h: 0.16, color: 0x1a1b1f, name: t('Стабилизатор 3,3 В', '3.3 V regulator'), note: t('Питает модуль.', 'Powers the module.') },
        { kind: 'button', x: -1.85, z: -0.85, w: 0.45, d: 0.35, h: 0.3, name: t('RST', 'RST'), note: t('Сброс.', 'Reset.') },
        { kind: 'button', x: -1.85, z: 0.85, w: 0.45, d: 0.35, h: 0.3, name: t('FLASH', 'FLASH'), note: t('Кнопка на GPIO 0: режим прошивки или обычная кнопка в программе.', 'A button on GPIO 0: flash mode or an ordinary button in a program.') },
      ],
      headers: [
        { x: 0, z: -1.15, along: 'x', style: 'down', pins: P('A0:analog RSV:nc RSV:nc SD3:nc SD2:nc SD1:nc CMD:nc SD0:nc CLK:nc GND:gnd 3V3:power EN:ctrl RST:ctrl GND:gnd VIN:power', 'nc').reverse(), name: t('Левый ряд', 'Left row'), note: t('A0, питание и выводы флеш-памяти (их не трогать).', 'A0, power and the flash pins (leave those alone).') },
        { x: 0, z: 1.15, along: 'x', style: 'down', pins: P('D0 D1:bus D2:bus D3 D4 3V3:power GND:gnd D5:bus D6:bus D7:bus D8:bus RX:bus TX:bus GND:gnd 3V3:power', 'digital').reverse(), name: t('Правый ряд: D0–D8', 'Right row: D0–D8'), note: t('Девять цифровых выводов, UART и питание.', 'Nine digital pins, UART and power.') },
      ],
    },
  },

  /* ------------------------------------------------------------------ Pico */
  {
    id: 'pico',
    cat: 'boards',
    brand: 'Raspberry Pi',
    year: 2021,
    title: 'Raspberry Pi Pico',
    tagline: t('Микроконтроллер, который понимает Python', 'A microcontroller that speaks Python'),
    level: 2,
    short: t(
      'Плата на собственном чипе RP2040 от Raspberry Pi: два ядра, много памяти и прошивка простым перетаскиванием файла. Её любят программировать на MicroPython — тот же Python, что в нашей лаборатории.',
      'A board on Raspberry Pi’s own RP2040 chip: two cores, lots of memory and flashing by dragging a file. It is loved for MicroPython, the same Python as in our lab.',
    ),
    stats: [
      [t('Частота', 'Clock'), '133 МГц'],
      [t('Флеш', 'Flash'), '2 МБ'],
      [t('ОЗУ', 'RAM'), '264 КБ'],
      [t('Выводы', 'GPIO'), '26'],
      [t('Логика', 'Logic'), '3,3 В'],
      [t('Цена', 'Price'), '≈ $4'],
    ],
    specs: [
      [t('Чип', 'Chip'), t('RP2040, 2 ядра ARM Cortex-M0+', 'RP2040, 2 ARM Cortex-M0+ cores')],
      [t('Частота', 'Clock'), t('133 МГц', '133 MHz')],
      [t('Память', 'Memory'), t('264 КБ ОЗУ, 2 МБ флеш', '264 KB RAM, 2 MB flash')],
      [t('АЦП', 'ADC'), t('3 канала, 12 бит', '3 channels, 12 bit')],
      [t('PIO', 'PIO'), t('8 программируемых «автоматов» ввода-вывода', '8 programmable I/O state machines')],
      [t('Питание', 'Power'), t('1,8–5,5 В на VSYS', '1.8–5.5 V on VSYS')],
      [t('Размер', 'Size'), t('51 × 21 мм', '51 × 21 mm')],
    ],
    strengths: [
      t('Прошивка: зажал BOOTSEL — плата стала флешкой, перетащил файл', 'Flashing: hold BOOTSEL, it shows up as a drive, drop the file on'),
      t('MicroPython из коробки', 'MicroPython out of the box'),
      t('Много ОЗУ и два ядра за $4', 'Lots of RAM and two cores for $4'),
      t('PIO позволяет делать свои интерфейсы', 'PIO lets you build your own interfaces'),
    ],
    pitfalls: [
      t('Логика 3,3 В', '3.3 V logic'),
      t('Нет Wi-Fi (есть у Pico W)', 'No Wi-Fi (the Pico W has it)'),
      t('Всего три аналоговых входа', 'Only three analog inputs'),
      t('Контакты по краю — без гребёнки в макетку не вставить', 'Pads on the edge: no breadboard without soldering headers'),
    ],
    pinNotes: [
      { title: t('GP0–GP28', 'GP0–GP28'), text: t('Любой из них может быть ШИМ, а UART, I²C и SPI выбираются из нескольких вариантов выводов.', 'Any of them can do PWM, and UART, I²C and SPI can be placed on several pin choices.') },
      { title: t('Питание', 'Power'), text: t('VBUS — 5 В от USB, VSYS — вход питания 1,8–5,5 В, 3V3(OUT) — выход для датчиков.', 'VBUS is 5 V from USB, VSYS is the 1.8–5.5 V supply input, 3V3(OUT) powers sensors.') },
      { title: t('АЦП', 'ADC'), text: t('GP26–GP28 — аналоговые входы ADC0–ADC2.', 'GP26–GP28 are the analog inputs ADC0–ADC2.') },
    ],
    code: {
      title: t('MicroPython: мигаем светодиодом', 'MicroPython: blink the LED'),
      lang: 'MicroPython',
      src: t(
        `from machine import Pin
import time

led = Pin(25, Pin.OUT)   # встроенный светодиод

while True:
    led.toggle()          # включить/выключить
    time.sleep(0.5)`,
        `from machine import Pin
import time

led = Pin(25, Pin.OUT)   # the built-in LED

while True:
    led.toggle()          # on/off
    time.sleep(0.5)`,
      ),
    },
    ideas: [t('Робот на MicroPython', 'A robot in MicroPython'), t('Светодиодные ленты WS2812 через PIO', 'WS2812 LED strips via PIO'), t('Игровой пульт (USB-клавиатура)', 'A game controller (USB keyboard)')],
    facts: [t('Цифры в названии RP2040: 2 ядра, тип ядра M0 (0), log₂ ОЗУ/16 КБ ≈ 4, флеш 0 — она снаружи.', 'The RP2040 name: 2 cores, an M0 core (0), log₂(RAM/16 KB) ≈ 4, and 0 flash on chip — it is external.'), t('Pico стоит $4 — в 6 раз дешевле Uno.', 'The Pico costs $4, a sixth of an Uno.')],
    row: ['RP2040 (2 × M0+)', '133 MHz', '2 MB', '264 KB', '26', '3 × 12 bit', '—', '3.3 V', '≈ $4'],
    model: {
      pcb: { w: 5.1, d: 2.1, color: 0x2e8b3e, holes: [[-2.35, -0.57], [-2.35, 0.57], [2.35, -0.57], [2.35, 0.57]], silk: [{ t: 'Raspberry Pi Pico', x: 0.3, z: 0.55, s: 0.17 }] },
      parts: [
        { kind: 'chip', x: 0.45, z: -0.1, w: 0.7, d: 0.7, h: 0.09, legs: 'qfp', text: 'RP2040', name: t('Микроконтроллер RP2040', 'RP2040 microcontroller'), note: t('Собственный чип Raspberry Pi: два ядра Cortex-M0+ по 133 МГц и 264 КБ ОЗУ.', 'Raspberry Pi’s own chip: two 133 MHz Cortex-M0+ cores and 264 KB of RAM.') },
        { kind: 'chip', x: -0.65, z: -0.15, w: 0.5, d: 0.4, h: 0.1, legs: 'soic', name: t('Флеш-память 2 МБ', '2 MB flash memory'), note: t('Здесь хранится программа и файлы MicroPython.', 'The program and the MicroPython files live here.') },
        { kind: 'usbmicro', x: -2.35, z: 0, w: 0.75, d: 0.6, h: 0.3, rot: 90, name: t('Micro-USB', 'Micro-USB'), note: t('Питание и прошивка. С зажатой BOOTSEL плата появляется на компьютере как флешка.', 'Power and flashing. With BOOTSEL held it shows up on the computer as a drive.') },
        { kind: 'button', x: -1.55, z: 0.35, w: 0.5, d: 0.4, h: 0.3, color: 0xf2f2ee, name: t('Кнопка BOOTSEL', 'BOOTSEL button'), note: t('Держи её при подключении USB — и в плату можно скопировать файл прошивки .uf2.', 'Hold it while plugging in USB, and you can copy a .uf2 firmware file onto the board.') },
        { kind: 'led', x: -1.8, z: -0.45, w: 0.15, d: 0.1, h: 0.06, color: 0x46ff7a, name: t('Светодиод на GP25', 'LED on GP25'), note: t('Встроенный светодиод для первой программы.', 'The built-in LED for a first program.') },
        { kind: 'crystal', x: 1.35, z: 0.3, w: 0.32, d: 0.25, h: 0.1, name: t('Кварц 12 МГц', '12 MHz crystal'), note: t('Задаёт такт; из него чип делает 133 МГц.', 'Sets the clock that the chip multiplies to 133 MHz.') },
        { kind: 'box', x: 2.35, z: 0, w: 0.25, d: 0.6, h: 0.04, color: 0xd9b45c, name: t('Отладочный порт SWD', 'SWD debug port'), note: t('Три контакта для пошаговой отладки внешним отладчиком.', 'Three pads for step-by-step debugging with an external probe.') },
      ],
      headers: [
        { x: 0, z: -0.89, along: 'x', style: 'pads', pins: P('GP0:bus GP1:bus GND:gnd GP2 GP3 GP4:bus GP5:bus GND:gnd GP6 GP7 GP8 GP9 GND:gnd GP10 GP11 GP12 GP13 GND:gnd GP14 GP15', 'digital'), name: t('Контакты 1–20', 'Pads 1–20'), note: t('Края с полукруглыми выемками («castellated») — плату можно припаять прямо на другую плату.', 'Castellated edges: the board can be soldered straight onto another board.') },
        { x: 0, z: 0.89, along: 'x', style: 'pads', pins: P('VBUS:power VSYS:power GND:gnd 3V3_EN:ctrl 3V3:power ADC_VREF:analog GP28:analog AGND:gnd GP27:analog GP26:analog RUN:ctrl GP22 GND:gnd GP21 GP20 GP19 GP18 GND:gnd GP17 GP16', 'digital'), name: t('Контакты 21–40', 'Pads 21–40'), note: t('Питание, АЦП (GP26–28) и RUN (сброс).', 'Power, the ADC (GP26–28) and RUN (reset).') },
      ],
    },
  },

  /* ------------------------------------------------------------------ Blue Pill */
  {
    id: 'bluepill',
    cat: 'boards',
    brand: 'STM32F103C8T6',
    year: 2015,
    title: 'STM32 Blue Pill',
    tagline: t('32 бита за пару долларов', '32 bits for a couple of dollars'),
    level: 3,
    short: t(
      'Дешёвая плата на промышленном микроконтроллере ST. Быстрее Uno в разы и знакомит с миром ARM, на котором работают настоящие изделия. Но и капризнее: нужен программатор, а у клонов бывают сюрпризы.',
      'A cheap board on an industrial ST microcontroller. Several times faster than an Uno and a door to the ARM world real products run on. But fussier: it needs a programmer, and clones can surprise you.',
    ),
    stats: [
      [t('Частота', 'Clock'), '72 МГц'],
      [t('Флеш', 'Flash'), '64 КБ'],
      [t('ОЗУ', 'RAM'), '20 КБ'],
      [t('Выводы', 'GPIO'), '32'],
      [t('Логика', 'Logic'), '3,3 В'],
      [t('Цена', 'Price'), '≈ $2–3'],
    ],
    specs: [
      [t('Чип', 'Chip'), t('STM32F103C8T6, ARM Cortex-M3', 'STM32F103C8T6, ARM Cortex-M3')],
      [t('Частота', 'Clock'), t('72 МГц', '72 MHz')],
      [t('Память', 'Memory'), t('64 КБ флеш, 20 КБ ОЗУ', '64 KB flash, 20 KB RAM')],
      [t('АЦП', 'ADC'), t('10 каналов, 12 бит', '10 channels, 12 bit')],
      [t('Таймеры', 'Timers'), t('4 таймера, аппаратные энкодерные входы', '4 timers with hardware encoder inputs')],
      [t('Прошивка', 'Flashing'), t('ST-Link (SWD) или USB-UART', 'ST-Link (SWD) or a USB-UART')],
    ],
    strengths: [t('В 4,5 раза быстрее Uno', '4.5 times faster than an Uno'), t('Аппаратное чтение энкодеров — идеально для колёс робота', 'Hardware encoder reading: ideal for robot wheels'), t('Многие выводы терпят 5 В', 'Many pins tolerate 5 V'), t('Очень дешёвая', 'Very cheap')],
    pitfalls: [t('Нужен программатор ST-Link', 'It needs an ST-Link programmer'), t('На многих клонах стоит чип-подделка', 'Many clones carry a counterfeit chip'), t('Неверный резистор на USB у старых плат', 'Older boards have the wrong USB resistor'), t('Документация сложнее, чем у Arduino', 'The documentation is harder than Arduino’s')],
    pinNotes: [
      { title: t('Порты A, B, C', 'Ports A, B, C'), text: t('Выводы называются по порту и номеру: PA0, PB7, PC13. Встроенный светодиод — на PC13 и горит при LOW.', 'Pins are named by port and number: PA0, PB7, PC13. The built-in LED is on PC13 and lights on LOW.') },
      { title: t('Перемычки BOOT0/BOOT1', 'BOOT0/BOOT1 jumpers'), text: t('Выбирают, откуда стартовать: из флеш-памяти (обычно) или из загрузчика для прошивки по UART.', 'They choose where to start: from flash (usually) or from the bootloader to flash over UART.') },
    ],
    code: {
      title: t('Arduino на STM32: мигаем PC13', 'Arduino on STM32: blink PC13'),
      lang: 'C++',
      src: t(
        `void setup() {
  pinMode(PC13, OUTPUT);
}

void loop() {
  digitalWrite(PC13, LOW);    // светодиод горит при LOW
  delay(200);
  digitalWrite(PC13, HIGH);
  delay(800);
}`,
        `void setup() {
  pinMode(PC13, OUTPUT);
}

void loop() {
  digitalWrite(PC13, LOW);    // the LED lights on LOW
  delay(200);
  digitalWrite(PC13, HIGH);
  delay(800);
}`,
      ),
    },
    ideas: [t('Робот с точной одометрией по энкодерам', 'A robot with precise encoder odometry'), t('Полётный контроллер для дрона', 'A drone flight controller'), t('Знакомство с STM32CubeIDE', 'A first look at STM32CubeIDE')],
    facts: [t('Прозвище «Blue Pill» — «синяя таблетка» — из фильма «Матрица».', 'The “Blue Pill” nickname comes from the film The Matrix.'), t('Есть и «Black Pill» на более мощном STM32F411.', 'There is also a “Black Pill” on the stronger STM32F411.')],
    row: ['STM32F103C8T6', '72 MHz', '64 KB', '20 KB', '32', '10 × 12 bit', '—', '3.3 V', '≈ $2–3'],
    model: {
      pcb: { w: 5.3, d: 2.25, color: 0x1f4fb5, silk: [{ t: 'BOOT0  BOOT1', x: -2.2, z: -0.45, s: 0.12 }] },
      parts: [
        { kind: 'chip', x: 0.35, z: 0, w: 0.7, d: 0.7, h: 0.1, legs: 'qfp', rot: 45, text: 'STM32', name: t('Микроконтроллер STM32F103', 'STM32F103 microcontroller'), note: t('32-битное ядро ARM Cortex-M3 на 72 МГц. Такие чипы стоят в стиральных машинах, принтерах и дронах.', 'A 32-bit ARM Cortex-M3 core at 72 MHz. Chips like it run washing machines, printers and drones.') },
        { kind: 'usbmicro', x: 2.4, z: 0, w: 0.75, d: 0.6, h: 0.3, rot: -90, name: t('Micro-USB', 'Micro-USB'), note: t('Питание. Для загрузки через USB нужен особый загрузчик.', 'Power. Uploading over USB needs a special bootloader.') },
        { kind: 'box', x: -1.8, z: 0, w: 0.75, d: 0.5, h: 0.25, color: 0x111111, name: t('Перемычки BOOT0 / BOOT1', 'BOOT0 / BOOT1 jumpers'), note: t('Две жёлтые перемычки выбирают режим старта.', 'Two yellow jumpers pick the start mode.') },
        { kind: 'box', x: -1.95, z: -0.13, w: 0.2, d: 0.2, h: 0.4, y: 0.25, color: 0xf2c230 },
        { kind: 'box', x: -1.65, z: -0.13, w: 0.2, d: 0.2, h: 0.4, y: 0.25, color: 0xf2c230 },
        { kind: 'button', x: -0.75, z: 0.55, w: 0.5, d: 0.4, h: 0.3, name: t('RESET', 'RESET'), note: t('Сброс.', 'Reset.') },
        { kind: 'crystal', x: 1.2, z: -0.45, w: 0.45, d: 0.25, h: 0.25, name: t('Кварц 8 МГц', '8 MHz crystal'), note: t('Внутренний умножитель делает из 8 МГц 72 МГц.', 'An internal multiplier turns 8 MHz into 72 MHz.') },
        { kind: 'led', x: 1.4, z: 0.55, w: 0.15, d: 0.1, h: 0.06, color: 0x46ff7a, name: t('Светодиод на PC13', 'LED on PC13'), note: t('Горит при LOW.', 'Lights on LOW.') },
        { kind: 'box', x: -2.55, z: 0, w: 0.25, d: 1.0, h: 0.6, color: 0x141417, name: t('Разъём SWD', 'SWD header'), note: t('Четыре вывода для программатора ST-Link: 3.3V, SWDIO, SWCLK, GND.', 'Four pins for an ST-Link programmer: 3.3V, SWDIO, SWCLK, GND.') },
      ],
      headers: [
        { x: 0, z: -1.0, along: 'x', style: 'down', pins: P('B12 B13:bus B14:bus B15:bus A8 A9:bus A10:bus A11 A12 A15 B3 B4 B5 B6:bus B7:bus B8 B9 5V:power GND:gnd 3V3:power', 'digital').reverse(), name: t('Верхний ряд', 'Top row'), note: t('Порт B и часть порта A, питание.', 'Port B and part of port A, power.') },
        { x: 0, z: 1.0, along: 'x', style: 'down', pins: P('VB:power C13 C14 C15 A0:analog A1:analog A2:analog A3:analog A4:analog A5:analog A6:analog A7:analog B0:analog B1:analog B10:bus B11:bus R:ctrl 3V3:power GND:gnd GND:gnd', 'digital').reverse(), name: t('Нижний ряд', 'Bottom row'), note: t('Аналоговые A0–A7, B0, B1 и сброс.', 'Analog A0–A7, B0, B1 and reset.') },
      ],
    },
  },

  /* ------------------------------------------------------------------ Raspberry Pi 4 */
  {
    id: 'rpi4',
    cat: 'boards',
    brand: 'Raspberry Pi',
    year: 2019,
    title: 'Raspberry Pi 4 Model B',
    tagline: t('Настоящий компьютер размером с открытку', 'A real computer the size of a postcard'),
    level: 3,
    short: t(
      'Это уже не микроконтроллер, а полноценный компьютер с Linux: экран, клавиатура, интернет. На нём запускают компьютерное зрение, нейросети и ROS. А моторами обычно командует отдельная плата Arduino по USB.',
      'Not a microcontroller but a full Linux computer: screen, keyboard, internet. It runs computer vision, neural networks and ROS. The motors are usually handled by a separate Arduino over USB.',
    ),
    stats: [
      [t('Частота', 'Clock'), '1,5 ГГц'],
      [t('Память', 'Storage'), 'microSD'],
      [t('ОЗУ', 'RAM'), '1–8 ГБ'],
      [t('Выводы', 'GPIO'), '26'],
      [t('Логика', 'Logic'), '3,3 В'],
      [t('Цена', 'Price'), '≈ $35–75'],
    ],
    specs: [
      [t('Процессор', 'Processor'), t('Broadcom BCM2711, 4 ядра Cortex-A72', 'Broadcom BCM2711, 4 Cortex-A72 cores')],
      [t('ОЗУ', 'RAM'), t('1, 2, 4 или 8 ГБ LPDDR4', '1, 2, 4 or 8 GB LPDDR4')],
      [t('Связь', 'Networking'), t('Wi-Fi 5, Bluetooth 5.0, гигабитный Ethernet', 'Wi-Fi 5, Bluetooth 5.0, gigabit Ethernet')],
      [t('USB', 'USB'), t('2 × USB 3.0, 2 × USB 2.0', '2 × USB 3.0, 2 × USB 2.0')],
      [t('Видео', 'Video'), t('2 × micro-HDMI, до 4K', '2 × micro-HDMI, up to 4K')],
      [t('Питание', 'Power'), t('5 В 3 А через USB-C', '5 V 3 A over USB-C')],
      [t('Камера / дисплей', 'Camera / display'), t('разъёмы CSI и DSI', 'CSI and DSI connectors')],
    ],
    strengths: [t('Полноценный Linux, Python, OpenCV', 'Full Linux, Python, OpenCV'), t('Камера и нейросети на борту робота', 'Cameras and neural networks on the robot'), t('Wi-Fi, Ethernet, USB — всё есть', 'Wi-Fi, Ethernet and USB built in'), t('40-контактный GPIO совместим с тысячами модулей', 'The 40-pin GPIO fits thousands of add-ons')],
    pitfalls: [t('Ест 3 А — нужен хороший блок питания или аккумулятор', 'Draws 3 A: it needs a good power supply or battery'), t('Linux не реального времени: точные импульсы для моторов лучше отдать Arduino', 'Linux is not real-time: leave precise motor pulses to an Arduino'), t('Нет аналоговых входов', 'No analog inputs'), t('Выдёргивать питание без выключения — риск испортить microSD', 'Pulling the power without shutting down can corrupt the microSD')],
    pinNotes: [
      { title: t('40 контактов GPIO', '40 GPIO pins'), text: t('Нечётные (1, 3, 5…) — ближний к центру ряд, чётные — к краю. 3V3, 5V и восемь GND вперемешку с сигналами.', 'Odd pins (1, 3, 5…) are the inner row, even pins the outer. 3V3, 5V and eight GNDs sit among the signals.') },
      { title: t('Шины', 'Buses'), text: t('I²C — GPIO2/3, SPI — GPIO 9–11, UART — GPIO 14/15, аппаратный ШИМ — GPIO 12/13/18/19.', 'I²C on GPIO2/3, SPI on GPIO 9–11, UART on GPIO 14/15, hardware PWM on GPIO 12/13/18/19.') },
    ],
    code: {
      title: t('Python и gpiozero: светодиод на GPIO 17', 'Python with gpiozero: an LED on GPIO 17'),
      lang: 'Python',
      src: t(
        `from gpiozero import LED, DistanceSensor
from time import sleep

led = LED(17)
sonar = DistanceSensor(echo=24, trigger=23)  # Echo — через делитель до 3,3 В!

while True:
    d = sonar.distance * 100      # см
    print(f"{d:.0f} см")
    led.value = d < 20            # близко — горит
    sleep(0.1)`,
        `from gpiozero import LED, DistanceSensor
from time import sleep

led = LED(17)
sonar = DistanceSensor(echo=24, trigger=23)  # Echo through a divider to 3.3 V!

while True:
    d = sonar.distance * 100      # cm
    print(f"{d:.0f} cm")
    led.value = d < 20            # close: on
    sleep(0.1)`,
      ),
    },
    ideas: [t('Робот с камерой, который узнаёт предметы', 'A robot with a camera that recognises objects'), t('Робот на ROS 2 с лидаром', 'A ROS 2 robot with a lidar'), t('Робот-телеприсутствие с видео в браузере', 'A telepresence robot streaming to a browser')],
    facts: [t('Первый Raspberry Pi (2012) задумывали, чтобы школьники снова учились программировать, а не только пользоваться компьютером.', 'The first Raspberry Pi (2012) was meant to get schoolchildren programming again, not just using computers.'), t('Продано больше 60 миллионов плат Raspberry Pi.', 'Over 60 million Raspberry Pi boards have been sold.')],
    row: ['BCM2711 (4 × A72)', '1.5 GHz', 'microSD', '1–8 GB', '26', '—', 'Wi-Fi 5 + BT 5', '3.3 V', '≈ $35–75'],
    model: {
      pcb: { w: 8.5, d: 5.6, color: 0x2e8b3e, holes: [[-3.75, -2.45], [2.05, -2.45], [-3.75, 2.45], [2.05, 2.45]], silk: [{ t: 'Raspberry Pi 4 Model B', x: -3.3, z: 0.95, s: 0.24 }] },
      parts: [
        { kind: 'can', x: -1.0, z: -0.25, w: 1.5, d: 1.5, h: 0.2, text: 'BCM2711', name: t('Процессор BCM2711', 'BCM2711 processor'), note: t('Четыре ядра Cortex-A72 по 1,5 ГГц под металлической крышкой — в сотню раз мощнее любого микроконтроллера здесь.', 'Four 1.5 GHz Cortex-A72 cores under a metal lid: a hundred times more powerful than any microcontroller here.') },
        { kind: 'chip', x: 0.8, z: -0.25, w: 1.0, d: 1.4, h: 0.12, legs: 'none', name: t('Оперативная память LPDDR4', 'LPDDR4 RAM'), note: t('1–8 ГБ — как у ноутбука.', '1–8 GB, like a laptop.') },
        { kind: 'can', x: -2.6, z: -0.6, w: 1.0, d: 0.8, h: 0.15, name: t('Модуль Wi-Fi и Bluetooth', 'Wi-Fi and Bluetooth module'), note: t('Под экраном — радиочип; рядом печатная антенна.', 'A radio chip under the shield, with a printed antenna next to it.') },
        { kind: 'eth', x: 3.55, z: -1.75, w: 2.1, d: 1.6, h: 1.35, rot: -90, name: t('Гигабитный Ethernet', 'Gigabit Ethernet'), note: t('Разъём сетевого кабеля — надёжнее Wi-Fi.', 'A network cable socket: more reliable than Wi-Fi.') },
        { kind: 'usba', x: 3.55, z: 0.15, w: 1.7, d: 1.45, h: 1.55, rot: -90, color: 0x2b5cd6, name: t('USB 3.0 (синие)', 'USB 3.0 (blue)'), note: t('Быстрые порты для камер и накопителей.', 'Fast ports for cameras and drives.') },
        { kind: 'usba', x: 3.55, z: 1.95, w: 1.7, d: 1.45, h: 1.55, rot: -90, color: 0x1a1b1f, name: t('USB 2.0', 'USB 2.0'), note: t('Клавиатура, мышь, Arduino.', 'Keyboard, mouse, an Arduino.') },
        { kind: 'usbc', x: -3.25, z: 2.45, w: 0.9, d: 0.75, h: 0.32, name: t('USB-C — питание', 'USB-C: power'), note: t('Только питание: 5 В, 3 А.', 'Power only: 5 V, 3 A.') },
        { kind: 'hdmi', x: -1.95, z: 2.45, w: 0.75, d: 0.75, h: 0.3, name: t('Два micro-HDMI', 'Two micro-HDMI'), note: t('Можно подключить два монитора 4K.', 'Two 4K monitors can be connected.') },
        { kind: 'hdmi', x: -0.6, z: 2.45, w: 0.75, d: 0.75, h: 0.3 },
        { kind: 'jack', x: 0.9, z: 2.25, w: 0.7, d: 1.2, h: 0.6, rot: 90, name: t('Аудио и композитный видеовыход', 'Audio and composite video'), note: t('Разъём 3,5 мм для наушников.', 'A 3.5 mm socket for headphones.') },
        { kind: 'box', x: -0.2, z: 1.4, w: 0.25, d: 1.9, h: 0.55, color: 0xf0ede4, rot: 90, name: t('Разъём камеры CSI', 'CSI camera connector'), note: t('Сюда ленточным шлейфом подключают камеру.', 'A camera plugs in here with a ribbon cable.') },
        { kind: 'box', x: -3.95, z: 0.2, w: 0.25, d: 1.9, h: 0.55, color: 0xf0ede4, name: t('Разъём дисплея DSI', 'DSI display connector'), note: t('Для сенсорного экрана.', 'For a touch screen.') },
        { kind: 'box', x: -3.7, z: 0, w: 1.2, d: 1.1, h: 0.13, color: 0x9aa0a8, under: true, name: t('Слот microSD', 'microSD slot'), note: t('Снизу: на карте памяти вся система — Linux и твои программы.', 'Underneath: the memory card holds the whole system, Linux and your programs.') },
      ],
      headers: [
        {
          x: -1.05,
          z: -2.45,
          along: 'x',
          style: 'male',
          pins: P('3V3:power GPIO2_SDA:bus GPIO3_SCL:bus GPIO4 GND:gnd GPIO17 GPIO27 GPIO22 3V3:power GPIO10_MOSI:bus GPIO9_MISO:bus GPIO11_SCLK:bus GND:gnd ID_SD:nc GPIO5 GPIO6 GPIO13_PWM GPIO19_PWM GPIO26 GND:gnd', 'digital'),
          row2: P('5V:power 5V:power GND:gnd GPIO14_TXD:bus GPIO15_RXD:bus GPIO18_PWM GND:gnd GPIO23 GPIO24 GND:gnd GPIO25 GPIO8_CE0:bus GPIO7_CE1:bus ID_SC:nc GND:gnd GPIO12_PWM GND:gnd GPIO16 GPIO20 GPIO21', 'digital'),
          name: t('40-контактный GPIO', '40-pin GPIO header'),
          note: t('Сюда подключают датчики, светодиоды и платы расширения (HAT). Логика 3,3 В — 5 В на входе сожжёт процессор.', 'Sensors, LEDs and add-on boards (HATs) go here. 3.3 V logic: 5 V on an input will kill the processor.'),
        },
      ],
    },
  },
];
