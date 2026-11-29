import type { Item } from '../types';
import { P } from './boards';

const t = (ru: string, en: string) => ({ ru, en });
const code = (ru: string, en: string, lang: 'C++' | 'MicroPython' = 'C++') => ({ lang, src: { ru, en } });

export const SENSORS: Item[] = [
  {
    id: 'hcsr04',
    cat: 'sensors',
    brand: 'Generic',
    year: 2012,
    title: 'HC-SR04',
    tagline: t('Летучая мышь для робота', 'A bat for your robot'),
    level: 1,
    short: t('Ультразвуковой дальномер: один «динамик» щёлкает на 40 кГц, второй ловит эхо. По времени эха плата считает расстояние до стены — от 2 до 400 см.', 'An ultrasonic rangefinder: one “speaker” clicks at 40 kHz, the other catches the echo. From the echo time the board works out the distance to a wall, 2 to 400 cm.'),
    stats: [[t('Дальность', 'Range'), '2–400 см'], [t('Точность', 'Accuracy'), '≈ 3 мм'], [t('Угол', 'Angle'), '≈ 15°'], [t('Питание', 'Supply'), '5 В'], [t('Ток', 'Current'), '15 мА'], [t('Цена', 'Price'), '≈ $1']],
    specs: [
      [t('Принцип', 'Principle'), t('эхолокация, s = v · t / 2', 'echo ranging, s = v · t / 2')],
      [t('Частота ультразвука', 'Ultrasound'), t('40 кГц', '40 kHz')],
      [t('Запуск', 'Trigger'), t('импульс 10 мкс на Trig', 'a 10 µs pulse on Trig')],
      [t('Ответ', 'Echo'), t('импульс на Echo длиной ≈ 58 мкс на каждый сантиметр', 'a pulse on Echo, ≈ 58 µs per centimetre')],
      [t('Частота замеров', 'Rate'), t('до ≈ 40 в секунду', 'up to ≈ 40 a second')],
      [t('Размер', 'Size'), t('45 × 20 × 15 мм', '45 × 20 × 15 mm')],
    ],
    strengths: [t('Дешёвый и простой', 'Cheap and simple'), t('Не зависит от цвета и освещения', 'Does not care about colour or light'), t('Хватает на комнату', 'Enough range for a room')],
    pitfalls: [t('Мягкое (ткань, мех) и наклонное отражает плохо', 'Soft (cloth, fur) and slanted surfaces reflect poorly'), t('Ближе 2 см не видит', 'Blind closer than 2 cm'), t('Два дальномера рядом мешают друг другу', 'Two rangefinders side by side confuse each other'), t('Echo выдаёт 5 В — для ESP32 и Raspberry Pi нужен делитель', 'Echo outputs 5 V: an ESP32 or Raspberry Pi needs a divider')],
    pinNotes: [{ title: t('Четыре вывода', 'Four pins'), text: t('VCC — 5 В, Trig — «щёлкни», Echo — «эхо пришло», GND — земля.', 'VCC is 5 V, Trig says “click”, Echo says “echo is back”, GND is ground.') }],
    code: {
      title: t('Расстояние в сантиметрах', 'Distance in centimetres'),
      ...code(
        `const int TRIG = 9, ECHO = 10;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);          // щелчок
  digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH);  // время до эха, мкс
  float cm = us * 0.0343 / 2;     // туда и обратно
  Serial.println(cm);
  delay(60);
}`,
        `const int TRIG = 9, ECHO = 10;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);          // the click
  digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH);  // time to the echo, µs
  float cm = us * 0.0343 / 2;     // there and back
  Serial.println(cm);
  delay(60);
}`,
      ),
    },
    ideas: [t('Объезд препятствий', 'Obstacle avoidance'), t('Парктроник', 'A parking sensor'), t('Ультразвуковой «радар» на сервоприводе', 'An ultrasonic “radar” on a servo')],
    facts: [t('Летучие мыши и дельфины пользуются тем же принципом — эхолокацией.', 'Bats and dolphins use the same trick: echolocation.'), t('Звук проходит 1 см за 29 мкс, поэтому на 1 см расстояния эхо идёт 58 мкс.', 'Sound covers 1 cm in 29 µs, so each centimetre of distance takes 58 µs of echo.')],
    row: [t('расстояние', 'distance'), '2–400 cm', 'Trig/Echo', '5 V', '≈ 3 mm', '≈ $1'],
    model: {
      pcb: { w: 4.5, d: 2.0, color: 0x1d5fa8, silk: [{ t: 'HC-SR04', x: -0.55, z: 0.75, s: 0.24 }, { t: 'T', x: -1.4, z: -0.85, s: 0.2 }, { t: 'R', x: 1.25, z: -0.85, s: 0.2 }] },
      parts: [
        { kind: 'transducer', x: -1.3, z: 0, w: 1.6, d: 1.6, h: 1.2, name: t('Излучатель (T)', 'Transmitter (T)'), note: t('Пьезодинамик: по команде Trig выдаёт 8 щелчков на 40 кГц — человек их не слышит.', 'A piezo speaker: on Trig it sends 8 clicks at 40 kHz, too high for people to hear.') },
        { kind: 'transducer', x: 1.3, z: 0, w: 1.6, d: 1.6, h: 1.2, name: t('Приёмник (R)', 'Receiver (R)'), note: t('Пьезомикрофон: ловит отражённый звук.', 'A piezo microphone: it catches the reflected sound.') },
        { kind: 'crystal', x: 0, z: 0.5, w: 0.7, d: 0.3, h: 0.3, name: t('Кварц', 'Crystal'), note: t('Отмеряет время с точностью до микросекунд.', 'Keeps time to the microsecond.') },
        { kind: 'chip', x: 0, z: -0.3, w: 0.5, d: 0.35, h: 0.1, under: true, name: t('Микросхемы усилителя', 'Amplifier chips'), note: t('Снизу: усиливают слабое эхо и формируют импульс Echo.', 'Underneath: they amplify the faint echo and shape the Echo pulse.') },
      ],
      headers: [{ x: 0, z: 1.0, along: 'x', style: 'male', pins: P('VCC:power Trig Echo GND:gnd', 'digital'), name: t('Выводы VCC, Trig, Echo, GND', 'Pins VCC, Trig, Echo, GND'), note: t('Ножки торчат вниз-назад; к Arduino — четыре провода.', 'Four wires to the Arduino.') }],
    },
  },
  {
    id: 'tcrt5000',
    cat: 'sensors',
    brand: 'Vishay · модуль',
    year: 2010,
    title: 'TCRT5000',
    tagline: t('Глаз, который смотрит в пол', 'An eye looking at the floor'),
    level: 1,
    short: t('Инфракрасный датчик отражения: светодиод светит в пол, фототранзистор ловит отражение. Белое отражает много, чёрная лента — мало. Пара таких датчиков — основа робота, едущего по линии.', 'An infrared reflection sensor: an LED shines on the floor, a phototransistor catches the reflection. White reflects a lot, black tape little. A pair of them is the heart of a line follower.'),
    stats: [[t('Высота', 'Height'), '2–10 мм'], [t('Лучше', 'Best'), '≈ 3 мм'], [t('Выходы', 'Outputs'), 'A0 + D0'], [t('Питание', 'Supply'), '3,3–5 В'], [t('Длина волны', 'Wavelength'), '950 нм'], [t('Цена', 'Price'), '≈ $0,5']],
    specs: [
      [t('Излучатель', 'Emitter'), t('ИК-светодиод 950 нм', '950 nm IR LED')],
      [t('Приёмник', 'Detector'), t('фототранзистор с фильтром дневного света', 'a phototransistor with a daylight filter')],
      [t('Аналоговый выход', 'Analog out'), t('напряжение: чем темнее, тем выше', 'a voltage: higher when darker')],
      [t('Цифровой выход', 'Digital out'), t('через компаратор LM393, порог — подстроечником', 'through an LM393 comparator, the threshold set by a trimmer')],
    ],
    strengths: [t('Быстрый: тысячи замеров в секунду', 'Fast: thousands of readings a second'), t('Простой код — один analogRead', 'Simple code: one analogRead'), t('Дешёвый', 'Cheap')],
    pitfalls: [t('Солнце и лампы с ИК-составляющей мешают', 'Sunlight and IR-rich lamps interfere'), t('Работает только очень близко к полу', 'Only works very close to the floor'), t('Глянцевая лента может «блестеть» как белая', 'Glossy tape can shine like white')],
    pinNotes: [{ title: t('VCC, GND, D0, A0', 'VCC, GND, D0, A0'), text: t('A0 — плавное значение, D0 — «да/нет» по порогу.', 'A0 gives a smooth value, D0 a yes/no by the threshold.') }],
    code: {
      title: t('Видит ли датчик линию', 'Does the sensor see the line'),
      ...code(
        `void setup() { Serial.begin(9600); }

void loop() {
  int v = analogRead(A0);      // 0…1023
  if (v > 600) Serial.println("чёрное — линия");
  else         Serial.println("белое — пол");
  delay(50);
}`,
        `void setup() { Serial.begin(9600); }

void loop() {
  int v = analogRead(A0);      // 0…1023
  if (v > 600) Serial.println("black: the line");
  else         Serial.println("white: the floor");
  delay(50);
}`,
      ),
    },
    ideas: [t('Робот-линейщик', 'A line follower'), t('Счётчик оборотов колеса', 'A wheel turn counter'), t('Граница ринга у робота-сумоиста', 'The ring edge for a sumo robot')],
    facts: [t('Пульт телевизора светит тем же инфракрасным светом — его видно через камеру телефона.', 'A TV remote uses the same infrared light, visible through a phone camera.')],
    row: [t('отражение', 'reflection'), '2–10 mm', 'A0 / D0', '3.3–5 V', '—', '≈ $0.5'],
    model: {
      pcb: { w: 3.2, d: 1.4, color: 0x1b1d24, silk: [{ t: 'TCRT5000', x: -1.3, z: 0.5, s: 0.18 }] },
      parts: [
        { kind: 'box', x: 1.0, z: 0, w: 1.0, d: 0.62, h: 0.6, color: 0x111114, name: t('Сборка TCRT5000', 'TCRT5000 assembly'), note: t('В одном корпусе — ИК-светодиод (синий) и фототранзистор (чёрный). Смотрят вниз, в пол.', 'One package holds the IR LED (blue) and the phototransistor (black). They look down at the floor.') },
        { kind: 'led', x: 0.85, z: 0.15, w: 0.4, d: 0.4, h: 0.85, color: 0x3c7cff },
        { kind: 'led', x: 0.85, z: -0.15, w: 0.4, d: 0.4, h: 0.85, color: 0x222222 },
        { kind: 'pot', x: -0.35, z: 0, w: 0.6, d: 0.6, h: 0.45, name: t('Подстроечный резистор', 'Trimmer'), note: t('Отвёрткой задаёшь порог, при котором D0 переключается.', 'A screwdriver sets the threshold at which D0 switches.') },
        { kind: 'chip', x: -0.25, z: -0.45, w: 0.45, d: 0.3, h: 0.1, text: 'LM393', name: t('Компаратор LM393', 'LM393 comparator'), note: t('Сравнивает сигнал с порогом и выдаёт цифровое «да/нет».', 'Compares the signal with the threshold and gives a digital yes/no.') },
        { kind: 'led', x: 0.25, z: 0.45, w: 0.15, d: 0.1, h: 0.06, color: 0x46ff7a, name: t('Индикатор', 'Indicator LED'), note: t('Загорается, когда D0 сработал — удобно настраивать порог.', 'Lights when D0 trips: handy for setting the threshold.') },
      ],
      headers: [{ x: -1.45, z: 0, along: 'z', style: 'male', pins: P('VCC:power GND:gnd D0 A0:analog', 'digital'), name: t('Выводы', 'Pins'), note: t('VCC, GND, D0, A0.', 'VCC, GND, D0, A0.') }],
    },
  },
  {
    id: 'mpu6050',
    cat: 'sensors',
    brand: 'InvenSense · GY-521',
    year: 2011,
    title: 'MPU-6050',
    tagline: t('Внутреннее ухо робота', 'The robot’s inner ear'),
    level: 2,
    short: t('Гироскоп и акселерометр в одной микросхеме: чувствует вращение и наклон по трём осям. По нему робот поворачивает точно на 90°, а балансирующий робот не падает.', 'A gyro and accelerometer in one chip: it feels turning and tilt on three axes. With it a robot turns exactly 90° and a balancing robot stays up.'),
    stats: [[t('Оси', 'Axes'), '6'], [t('Гироскоп', 'Gyro'), '±2000 °/с'], [t('Ускорение', 'Accel'), '±16 g'], [t('Шина', 'Bus'), 'I²C'], [t('Питание', 'Supply'), '3,3–5 В'], [t('Цена', 'Price'), '≈ $2']],
    specs: [
      [t('Гироскоп', 'Gyroscope'), t('3 оси, ±250…±2000 °/с, 16 бит', '3 axes, ±250…±2000 °/s, 16 bit')],
      [t('Акселерометр', 'Accelerometer'), t('3 оси, ±2…±16 g, 16 бит', '3 axes, ±2…±16 g, 16 bit')],
      [t('Интерфейс', 'Interface'), t('I²C, адрес 0x68 (0x69 при AD0 = 1)', 'I²C, address 0x68 (0x69 with AD0 = 1)')],
      [t('DMP', 'DMP'), t('встроенный процессор считает углы сам', 'a built-in processor that computes angles itself')],
    ],
    strengths: [t('Точные повороты', 'Precise turns'), t('Всего 4 провода', 'Only 4 wires'), t('Много готовых библиотек', 'Lots of ready libraries')],
    pitfalls: [t('Дрейф: угол из гироскопа медленно уплывает', 'Drift: the gyro angle slowly wanders'), t('Вибрация моторов шумит в акселерометре', 'Motor vibration adds noise to the accelerometer'), t('Курс (рыскание) без магнитометра не исправить', 'Heading (yaw) cannot be corrected without a magnetometer')],
    pinNotes: [{ title: t('I²C', 'I²C'), text: t('SDA → A4, SCL → A5 у Uno. XDA/XCL — для дополнительного датчика, INT — прерывание «данные готовы».', 'SDA → A4, SCL → A5 on an Uno. XDA/XCL are for an extra sensor, INT signals “data ready”.') }],
    code: {
      title: t('Угол поворота по гироскопу', 'Turn angle from the gyro'),
      ...code(
        `#include <Wire.h>
float yaw = 0; unsigned long last;

void setup() {
  Wire.begin();
  Wire.beginTransmission(0x68); Wire.write(0x6B); Wire.write(0); Wire.endTransmission();
  Serial.begin(9600); last = micros();
}

void loop() {
  Wire.beginTransmission(0x68); Wire.write(0x47); Wire.endTransmission(false);
  Wire.requestFrom(0x68, 2);
  int16_t raw = Wire.read() << 8 | Wire.read();
  float dt = (micros() - last) / 1e6; last = micros();
  yaw += raw / 131.0 * dt;   // °/с × с = °
  Serial.println(yaw);
}`,
        `#include <Wire.h>
float yaw = 0; unsigned long last;

void setup() {
  Wire.begin();
  Wire.beginTransmission(0x68); Wire.write(0x6B); Wire.write(0); Wire.endTransmission();
  Serial.begin(9600); last = micros();
}

void loop() {
  Wire.beginTransmission(0x68); Wire.write(0x47); Wire.endTransmission(false);
  Wire.requestFrom(0x68, 2);
  int16_t raw = Wire.read() << 8 | Wire.read();
  float dt = (micros() - last) / 1e6; last = micros();
  yaw += raw / 131.0 * dt;   // °/s × s = °
  Serial.println(yaw);
}`,
      ),
    },
    ideas: [t('Точные повороты робота', 'Precise robot turns'), t('Балансирующий робот', 'A balancing robot'), t('Шагомер и «умные» перчатки', 'A pedometer and smart gloves')],
    facts: [t('Внутри — микроскопические кремниевые грузики на пружинках (МЭМС). Такие же стоят в каждом телефоне.', 'Inside are microscopic silicon masses on springs (MEMS). Every phone has the same kind.')],
    row: [t('вращение и наклон', 'rotation and tilt'), '±2000 °/s', 'I²C', '3.3–5 V', '16 bit', '≈ $2'],
    model: {
      pcb: { w: 2.1, d: 1.6, color: 0x2c49b8, holes: [[-0.75, -0.55], [0.75, -0.55]], silk: [{ t: 'GY-521', x: -0.3, z: 0.4, s: 0.2 }, { t: 'X→ Y↑', x: 0.25, z: 0.05, s: 0.12 }] },
      parts: [
        { kind: 'chip', x: 0, z: -0.05, w: 0.4, d: 0.4, h: 0.09, legs: 'qfp', name: t('Микросхема MPU-6050', 'MPU-6050 chip'), note: t('4 × 4 мм, а внутри — гироскоп, акселерометр, термометр и свой процессор.', '4 × 4 mm, holding a gyro, an accelerometer, a thermometer and its own processor.') },
        { kind: 'box', x: -0.6, z: 0.1, w: 0.3, d: 0.2, h: 0.12, color: 0x1a1b1f, name: t('Стабилизатор 3,3 В', '3.3 V regulator'), note: t('Позволяет питать модуль от 5 В.', 'Lets the module run from 5 V.') },
        { kind: 'led', x: 0.65, z: 0.15, w: 0.12, d: 0.08, h: 0.05, color: 0x46ff7a, name: t('Светодиод питания', 'Power LED'), note: t('Горит, когда есть питание.', 'On when powered.') },
      ],
      headers: [{ x: 0, z: 0.68, along: 'x', style: 'male', pins: P('VCC:power GND:gnd SCL:bus SDA:bus XDA:bus XCL:bus AD0:ctrl INT:digital', 'bus'), name: t('Восемь выводов', 'Eight pins'), note: t('Для работы хватает четырёх: VCC, GND, SCL, SDA.', 'Four are enough: VCC, GND, SCL, SDA.') }],
    },
  },
  {
    id: 'dht11',
    cat: 'sensors',
    brand: 'Aosong',
    year: 2010,
    title: 'DHT11',
    tagline: t('Термометр и гигрометр в одном', 'A thermometer and hygrometer in one'),
    level: 1,
    short: t('Измеряет температуру и влажность воздуха и отдаёт их по одному проводу. Медленный и не очень точный, зато самый простой датчик для первой метеостанции.', 'Measures air temperature and humidity and sends them over a single wire. Slow and not very accurate, but the simplest sensor for a first weather station.'),
    stats: [[t('Температура', 'Temperature'), '0–50 °C'], [t('Точность', 'Accuracy'), '±2 °C'], [t('Влажность', 'Humidity'), '20–90 %'], [t('Замер', 'Reading'), '1 раз/с'], [t('Питание', 'Supply'), '3–5 В'], [t('Цена', 'Price'), '≈ $1']],
    specs: [[t('Влажность', 'Humidity'), t('±5 %', '±5 %')], [t('Интерфейс', 'Interface'), t('один провод, свой протокол', 'one wire, its own protocol')], [t('Старший брат', 'Big brother'), t('DHT22: −40…80 °C, ±0,5 °C', 'DHT22: −40…80 °C, ±0.5 °C')]],
    strengths: [t('Один сигнальный провод', 'One signal wire'), t('Готовая библиотека DHT', 'A ready DHT library')],
    pitfalls: [t('Не чаще раза в секунду', 'No more than once a second'), t('Ниже 0 °C не меряет', 'Nothing below 0 °C'), t('Нужен подтягивающий резистор 10 кОм (на модуле уже есть)', 'Needs a 10 kΩ pull-up (already on the module)')],
    pinNotes: [{ title: t('Три вывода модуля', 'Three module pins'), text: t('VCC, DATA (любой цифровой вывод), GND.', 'VCC, DATA (any digital pin), GND.') }],
    code: {
      title: t('Температура и влажность', 'Temperature and humidity'),
      ...code(
        `#include <DHT.h>
DHT dht(2, DHT11);   // DATA на D2

void setup() { Serial.begin(9600); dht.begin(); }

void loop() {
  Serial.print(dht.readTemperature()); Serial.print(" °C  ");
  Serial.print(dht.readHumidity());    Serial.println(" %");
  delay(2000);
}`,
        `#include <DHT.h>
DHT dht(2, DHT11);   // DATA on D2

void setup() { Serial.begin(9600); dht.begin(); }

void loop() {
  Serial.print(dht.readTemperature()); Serial.print(" °C  ");
  Serial.print(dht.readHumidity());    Serial.println(" %");
  delay(2000);
}`,
      ),
    },
    ideas: [t('Метеостанция', 'A weather station'), t('Автополив теплицы', 'A greenhouse controller'), t('Робот-разведчик, который пишет климат комнат', 'A scout robot logging room climate')],
    facts: [t('Влажность меряет плёнка, которая впитывает воду и меняет сопротивление.', 'Humidity is sensed by a film that soaks up water and changes its resistance.')],
    row: [t('температура, влажность', 'temperature, humidity'), '0–50 °C', '1-Wire*', '3–5 V', '±2 °C', '≈ $1'],
    model: {
      pcb: { w: 2.8, d: 1.5, color: 0x1d5fa8 },
      parts: [
        { kind: 'box', x: 0.25, z: 0, w: 1.55, d: 1.2, h: 0.55, color: 0x2f7fe0, name: t('Корпус датчика', 'Sensor body'), note: t('Сквозь решётку проходит воздух. Внутри — термистор и ёмкостная плёнка влажности.', 'Air passes through the grille. Inside are a thermistor and a humidity film.') },
        { kind: 'box', x: 0.25, z: 0, w: 1.2, d: 0.9, h: 0.04, y: 0.55, color: 0x1b4fae, name: t('Решётка', 'Grille'), note: t('Не закрывай её — датчик должен дышать.', 'Do not cover it: the sensor has to breathe.') },
        { kind: 'box', x: -1.0, z: 0.35, w: 0.3, d: 0.15, h: 0.08, color: 0x222222, name: t('Резистор 10 кОм', '10 kΩ resistor'), note: t('Подтягивает линию DATA к питанию.', 'Pulls the DATA line up to power.') },
      ],
      headers: [{ x: -1.25, z: -0.05, along: 'z', style: 'male', pins: P('VCC:power DATA GND:gnd', 'digital'), name: t('Выводы', 'Pins'), note: t('VCC, DATA, GND.', 'VCC, DATA, GND.') }],
    },
  },
  {
    id: 'pir',
    cat: 'sensors',
    brand: 'HC-SR501',
    year: 2012,
    title: 'HC-SR501 (PIR)',
    tagline: t('Чувствует тепло человека', 'Feels a person’s warmth'),
    level: 1,
    short: t('Пироэлектрический датчик движения: замечает, когда в поле зрения движется что-то тёплое — человек или кошка. Белый купол — линза Френеля, она собирает тепловое излучение со всей комнаты.', 'A pyroelectric motion sensor: it notices something warm moving in view, a person or a cat. The white dome is a Fresnel lens gathering heat radiation from the whole room.'),
    stats: [[t('Дальность', 'Range'), 'до 7 м'], [t('Угол', 'Angle'), '≈ 110°'], [t('Выход', 'Output'), '3,3 В'], [t('Питание', 'Supply'), '5–20 В'], [t('Задержка', 'Hold'), '3–300 с'], [t('Цена', 'Price'), '≈ $1']],
    specs: [[t('Выход', 'Output'), t('HIGH, пока есть движение', 'HIGH while there is motion')], [t('Настройки', 'Settings'), t('два подстроечника: чувствительность и время', 'two trimmers: sensitivity and time')], [t('Прогрев', 'Warm-up'), t('≈ 1 минута после включения', '≈ 1 minute after power-up')]],
    strengths: [t('Не нужен код сложнее digitalRead', 'Needs nothing harder than digitalRead'), t('Очень мало потребляет', 'Very low power')],
    pitfalls: [t('Не видит неподвижного человека', 'Cannot see someone standing still'), t('Сквозь стекло не работает', 'Does not work through glass'), t('Срабатывает от потоков горячего воздуха', 'Trips on gusts of warm air')],
    pinNotes: [{ title: t('VCC, OUT, GND', 'VCC, OUT, GND'), text: t('OUT даёт 3,3 В — Arduino это понимает как HIGH.', 'OUT gives 3.3 V, which an Arduino reads as HIGH.') }],
    code: {
      title: t('Сигнализация', 'An alarm'),
      ...code(
        `void setup() { pinMode(2, INPUT); pinMode(13, OUTPUT); }

void loop() {
  digitalWrite(13, digitalRead(2));   // кто-то есть — светодиод горит
}`,
        `void setup() { pinMode(2, INPUT); pinMode(13, OUTPUT); }

void loop() {
  digitalWrite(13, digitalRead(2));   // someone there: the LED is on
}`,
      ),
    },
    ideas: [t('Охранная сигнализация', 'A burglar alarm'), t('Свет в коридоре по движению', 'A motion-activated hall light'), t('Робот-сторож', 'A guard robot')],
    facts: [t('Человек излучает инфракрасный свет с длиной волны около 10 мкм — датчик настроен именно на него.', 'People glow in infrared at about 10 µm, exactly what the sensor is tuned to.')],
    row: [t('движение (тепло)', 'motion (heat)'), '≤ 7 m', 'OUT', '5–20 V', '—', '≈ $1'],
    model: {
      pcb: { w: 3.2, d: 2.4, color: 0x2a7a3a, round: 0 },
      parts: [
        { kind: 'dome', x: 0, z: 0, w: 2.3, d: 2.3, h: 1.2, name: t('Линза Френеля', 'Fresnel lens'), note: t('Пластиковый купол из множества маленьких линз: каждая «смотрит» в свою зону комнаты.', 'A plastic dome of many small lenses, each watching its own zone of the room.') },
        { kind: 'pot', x: -1.1, z: 0.9, w: 0.55, d: 0.55, h: 0.4, color: 0xf28c28, under: true, name: t('Подстроечник чувствительности', 'Sensitivity trimmer'), note: t('Снизу: дальность срабатывания 3–7 м.', 'Underneath: trigger range 3–7 m.') },
        { kind: 'pot', x: 1.1, z: 0.9, w: 0.55, d: 0.55, h: 0.4, color: 0xf28c28, under: true, name: t('Подстроечник времени', 'Time trimmer'), note: t('Сколько секунд держать выход HIGH после движения.', 'How many seconds OUT stays HIGH after motion.') },
        { kind: 'chip', x: 0, z: -0.6, w: 0.6, d: 0.4, h: 0.1, under: true, name: t('Контроллер BISS0001', 'BISS0001 controller'), note: t('Обрабатывает слабый сигнал пироэлемента.', 'Processes the pyro element’s faint signal.') },
      ],
      headers: [{ x: 0, z: 1.0, along: 'x', style: 'down', pins: P('VCC:power OUT GND:gnd', 'digital'), name: t('Выводы', 'Pins'), note: t('VCC, OUT, GND.', 'VCC, OUT, GND.') }],
    },
  },
  {
    id: 'ldr',
    cat: 'sensors',
    brand: 'GL5528',
    year: 2010,
    title: t('Фоторезистор', 'Photoresistor'),
    tagline: t('Чувствует свет', 'Senses light'),
    level: 1,
    short: t('Резистор, сопротивление которого падает на свету: в темноте ≈ 1 МОм, на солнце ≈ 1 кОм. В делителе с обычным резистором превращается в датчик освещённости для аналогового входа.', 'A resistor whose resistance drops in light: ≈ 1 MΩ in the dark, ≈ 1 kΩ in sunlight. In a divider with a fixed resistor it becomes a light sensor for an analog input.'),
    stats: [[t('Темнота', 'Dark'), '≈ 1 МОм'], [t('Свет', 'Light'), '≈ 1–10 кОм'], [t('Отклик', 'Response'), '≈ 30 мс'], [t('Вход', 'Input'), 'A0'], [t('Делитель', 'Divider'), '10 кОм'], [t('Цена', 'Price'), '≈ $0,1']],
    specs: [[t('Материал', 'Material'), t('сульфид кадмия (CdS)', 'cadmium sulphide (CdS)')], [t('Схема', 'Circuit'), t('5V — LDR — A0 — 10 кОм — GND', '5V — LDR — A0 — 10 kΩ — GND')]],
    strengths: [t('Копеечный', 'Costs pennies'), t('Без библиотек', 'No libraries')],
    pitfalls: [t('Медленный', 'Slow'), t('Каждый экземпляр немного отличается', 'Each one is slightly different'), t('Без делителя не работает', 'Useless without a divider')],
    pinNotes: [{ title: t('Две ножки', 'Two legs'), text: t('Полярности нет — можно вставлять любой стороной.', 'No polarity: either way round works.') }],
    code: {
      title: t('Ночник', 'A night light'),
      ...code(
        `void setup() { pinMode(9, OUTPUT); }

void loop() {
  int light = analogRead(A0);              // светло — больше
  int glow = map(light, 0, 1023, 255, 0);  // темнее — ярче
  analogWrite(9, glow);
}`,
        `void setup() { pinMode(9, OUTPUT); }

void loop() {
  int light = analogRead(A0);              // brighter: higher
  int glow = map(light, 0, 1023, 255, 0);  // darker: brighter LED
  analogWrite(9, glow);
}`,
      ),
    },
    ideas: [t('Робот, который едет на свет', 'A robot that drives towards light'), t('Ночник', 'A night light'), t('Солнечный трекер', 'A sun tracker')],
    facts: [t('Похожий элемент стоит в уличных фонарях, которые сами зажигаются вечером.', 'A similar part sits in street lights that switch on by themselves at dusk.')],
    row: [t('освещённость', 'light'), '1 kΩ–1 MΩ', 'A0', '—', '—', '≈ $0.1'],
    model: {
      pcb: null,
      parts: [
        { kind: 'cyl', x: 0, z: 0, w: 0.5, d: 0.5, h: 0.25, y: 1.6, color: 0xb8442a, name: t('Светочувствительная таблетка', 'Light-sensitive disc'), note: t('Змейка из сульфида кадмия: на свету в ней появляются свободные заряды, и сопротивление падает.', 'A zigzag of cadmium sulphide: light frees charges in it and its resistance falls.') },
        { kind: 'shaft', x: -0.1, z: 0, w: 0.05, d: 0.05, h: 1.6, color: 0xc9ced6, name: t('Выводы', 'Leads'), note: t('Две проволочные ножки, без полярности.', 'Two wire legs, no polarity.') },
        { kind: 'shaft', x: 0.1, z: 0, w: 0.05, d: 0.05, h: 1.6, color: 0xc9ced6 },
      ],
      headers: [],
    },
  },
  {
    id: 'pot',
    cat: 'sensors',
    brand: 'B10K',
    year: 1950,
    title: t('Потенциометр', 'Potentiometer'),
    tagline: t('Ручка, которую понимает плата', 'A knob the board understands'),
    level: 1,
    short: t('Резистор с подвижным контактом: крутишь ручку — меняется напряжение на среднем выводе от 0 до 5 В. Самый простой способ задать скорость, угол или порог «на лету».', 'A resistor with a moving contact: turn the knob and the middle pin goes from 0 to 5 V. The easiest way to set a speed, an angle or a threshold on the fly.'),
    stats: [[t('Сопротивление', 'Resistance'), '10 кОм'], [t('Угол', 'Angle'), '≈ 300°'], [t('Вход', 'Input'), 'A0'], [t('Выводы', 'Pins'), '3'], [t('Закон', 'Taper'), 'B (линейный)'], [t('Цена', 'Price'), '≈ $0,3']],
    specs: [[t('Схема', 'Circuit'), t('крайние — на 5V и GND, средний — на A0', 'outer pins to 5V and GND, the middle to A0')], [t('Внутри', 'Inside'), t('угольная дорожка и бегунок', 'a carbon track and a wiper')]],
    strengths: [t('Интуитивно понятен', 'Intuitive'), t('Не нужна библиотека', 'No library')],
    pitfalls: [t('Со временем «шуршит» — значения скачут', 'Gets scratchy with age: readings jump'), t('Перепутал крайние выводы — ручка работает наоборот', 'Swap the outer pins and the knob runs backwards')],
    pinNotes: [{ title: t('Три вывода', 'Three pins'), text: t('Крайние — питание и земля, средний — бегунок (выход).', 'The outer pins are power and ground, the middle is the wiper (output).') }],
    code: {
      title: t('Ручкой — угол сервопривода', 'A knob sets a servo angle'),
      ...code(
        `#include <Servo.h>
Servo s;

void setup() { s.attach(9); }

void loop() {
  int v = analogRead(A0);          // 0…1023
  s.write(map(v, 0, 1023, 0, 180)); // → 0…180°
  delay(15);
}`,
        `#include <Servo.h>
Servo s;

void setup() { s.attach(9); }

void loop() {
  int v = analogRead(A0);          // 0…1023
  s.write(map(v, 0, 1023, 0, 180)); // → 0…180°
  delay(15);
}`,
      ),
    },
    ideas: [t('Ручной пульт для манипулятора', 'A hand controller for an arm'), t('Настройка Kp регулятора без перепрошивки', 'Tuning Kp without re-uploading'), t('Джойстик — это два потенциометра', 'A joystick is two potentiometers')],
    facts: [t('В джойстике геймпада стоят два потенциометра — по оси X и Y.', 'A gamepad stick holds two potentiometers, one for X and one for Y.')],
    row: [t('угол поворота', 'knob angle'), '0–300°', 'A0', '5 V', '10 bit', '≈ $0.3'],
    model: {
      pcb: null,
      parts: [
        { kind: 'box', x: 0, z: 0, w: 1.7, d: 1.7, h: 0.75, color: 0x2a2c33, name: t('Корпус с дорожкой', 'Body with the track'), note: t('Внутри по кругу идёт угольная дорожка 10 кОм, по ней скользит бегунок.', 'Inside, a 10 kΩ carbon track runs in a circle with a wiper sliding on it.') },
        { kind: 'knob', x: 0, z: 0, w: 1.6, d: 1.6, h: 1.6, y: 0.75, color: 0x1e1f24, name: t('Ручка на валу', 'Knob on the shaft'), note: t('Поворот примерно на 300°.', 'Turns about 300°.') },
      ],
      headers: [{ x: 0, z: 0.95, along: 'x', style: 'wire', pins: P('GND:gnd OUT:analog 5V:power', 'analog'), name: t('Три вывода', 'Three pins'), note: t('GND, выход, 5V.', 'GND, output, 5V.') }],
    },
  },
];
