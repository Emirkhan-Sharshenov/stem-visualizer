import type { Item } from '../types';
import { P } from './boards';

const t = (ru: string, en: string) => ({ ru, en });
const code = (ru: string, en: string) => ({ lang: 'C++' as const, src: { ru, en } });

export const MOTION: Item[] = [
  {
    id: 'ttmotor',
    cat: 'motion',
    brand: 'Generic',
    year: 2010,
    title: t('Мотор-редуктор TT', 'TT gear motor'),
    tagline: t('Жёлтое сердце учебного робота', 'The yellow heart of a classroom robot'),
    level: 1,
    short: t('Коллекторный мотор постоянного тока с пластиковым редуктором 1 : 48. Быстрый слабый мотор превращается в медленный и сильный — как раз чтобы крутить колесо 65 мм.', 'A brushed DC motor with a 1 : 48 plastic gearbox. A fast weak motor becomes slow and strong, just right for a 65 mm wheel.'),
    stats: [[t('Напряжение', 'Voltage'), '3–6 В'], [t('Обороты', 'Speed'), '≈ 200 об/мин'], [t('Редуктор', 'Gearbox'), '1 : 48'], [t('Момент', 'Torque'), '≈ 0,8 кг·см'], [t('Ток', 'Current'), '0,15–1 А'], [t('Цена', 'Price'), '≈ $1']],
    specs: [[t('Без нагрузки', 'No load'), t('≈ 200 об/мин при 6 В', '≈ 200 rpm at 6 V')], [t('Ток при упоре', 'Stall current'), t('до ≈ 1 А', 'up to ≈ 1 A')], [t('Управление', 'Control'), t('через драйвер (H-мост), скорость — ШИМ', 'through a driver (H-bridge), speed by PWM')], [t('Вал', 'Shaft'), t('D-образный, с двух сторон', 'D-shaped, out of both sides')]],
    strengths: [t('Дешёвый и неубиваемый', 'Cheap and tough'), t('Колёса и крепления продаются везде', 'Wheels and mounts are everywhere'), t('Вал выходит с двух сторон — можно поставить энкодер', 'The shaft comes out both sides, room for an encoder')],
    pitfalls: [t('Два мотора никогда не крутятся одинаково — нужна обратная связь', 'Two motors never turn the same: you need feedback'), t('Пластиковые шестерни изнашиваются', 'Plastic gears wear out'), t('Напрямую к Arduino подключать нельзя', 'Never wire it straight to an Arduino')],
    pinNotes: [{ title: t('Два контакта', 'Two tabs'), text: t('Полярность задаёт направление. К выходам драйвера OUT1/OUT2.', 'Polarity sets the direction. To the driver’s OUT1/OUT2.') }],
    code: {
      title: t('Вперёд, стоп, назад (через драйвер)', 'Forward, stop, back (through a driver)'),
      ...code(
        `const int EN = 5, IN1 = 7, IN2 = 8;

void drive(int p) {               // −255…255
  digitalWrite(IN1, p > 0);
  digitalWrite(IN2, p < 0);
  analogWrite(EN, abs(p));
}

void setup() { pinMode(EN, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT); }

void loop() {
  drive(200);  delay(1000);
  drive(0);    delay(500);
  drive(-200); delay(1000);
}`,
        `const int EN = 5, IN1 = 7, IN2 = 8;

void drive(int p) {               // −255…255
  digitalWrite(IN1, p > 0);
  digitalWrite(IN2, p < 0);
  analogWrite(EN, abs(p));
}

void setup() { pinMode(EN, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT); }

void loop() {
  drive(200);  delay(1000);
  drive(0);    delay(500);
  drive(-200); delay(1000);
}`,
      ),
    },
    ideas: [t('Двухколёсное шасси', 'A two-wheel chassis'), t('Вентилятор', 'A fan'), t('Лебёдка', 'A winch')],
    facts: [t('Внутри коллекторного мотора щётки переключают ток в обмотках, чтобы ротор крутился всё время в одну сторону.', 'Inside a brushed motor the brushes switch the current in the coils so the rotor keeps turning one way.')],
    row: [t('мотор постоянного тока', 'DC motor'), '3–6 V', '≈ 200 rpm', '0.8 kg·cm', t('драйвер + ШИМ', 'driver + PWM'), '≈ $1'],
    model: {
      pcb: null,
      parts: [
        { kind: 'box', x: 0, z: 0, w: 4.4, d: 1.85, h: 2.2, color: 0xf2c230, name: t('Редуктор', 'Gearbox'), note: t('Пять пластиковых шестерён: уменьшают обороты в 48 раз и во столько же увеличивают силу.', 'Five plastic gears cut the speed 48 times and raise the force by as much.') },
        { kind: 'shaft', x: -1.1, z: 0, w: 0.55, d: 0.55, h: 0.9, y: 2.2, name: t('Выходной вал', 'Output shaft'), note: t('Белый вал D-формы, на него надевают колесо.', 'The white D-shaped shaft that takes the wheel.') },
        { kind: 'cyl', x: 3.3, z: 0, w: 1.9, d: 1.9, h: 2.2, color: 0xc9ced6, name: t('Электромотор', 'Electric motor'), note: t('Коллекторный мотор ≈ 9600 об/мин: внутри магниты, обмотки и щётки.', 'A brushed motor at ≈ 9600 rpm: magnets, coils and brushes inside.') },
        { kind: 'box', x: 4.5, z: 0, w: 0.15, d: 0.8, h: 0.5, y: 1.6, color: 0xd9b45c, name: t('Контакты', 'Terminals'), note: t('Сюда припаивают провода от драйвера.', 'The driver’s wires are soldered here.') },
      ],
      headers: [],
    },
  },
  {
    id: 'sg90',
    cat: 'motion',
    brand: 'TowerPro',
    year: 2008,
    title: t('Сервопривод SG90', 'SG90 servo'),
    tagline: t('Мотор, который знает свой угол', 'A motor that knows its angle'),
    level: 1,
    short: t('Мотор, редуктор, потенциометр и регулятор в одной коробочке. Говоришь «90°» — он поворачивается и держит угол. Ставят в руки роботов, рулевые механизмы и «головы» с датчиками.', 'A motor, gearbox, potentiometer and controller in one box. Say “90°” and it turns there and holds. Used in robot arms, steering and sensor heads.'),
    stats: [[t('Угол', 'Angle'), '0–180°'], [t('Момент', 'Torque'), '1,8 кг·см'], [t('Скорость', 'Speed'), '0,1 с/60°'], [t('Питание', 'Supply'), '4,8–6 В'], [t('Вес', 'Weight'), '9 г'], [t('Цена', 'Price'), '≈ $2']],
    specs: [[t('Сигнал', 'Signal'), t('ШИМ 50 Гц, импульс 0,5–2,5 мс', '50 Hz PWM, 0.5–2.5 ms pulse')], [t('Шестерни', 'Gears'), t('пластиковые', 'plastic')], [t('Ток', 'Current'), t('до ≈ 650 мА в рывке', 'up to ≈ 650 mA in a jerk')]],
    strengths: [t('Одна строка кода — servo.write(90)', 'One line of code: servo.write(90)'), t('Лёгкий и маленький', 'Small and light'), t('Сам держит угол', 'Holds its angle itself')],
    pitfalls: [t('В рывке берёт много тока — плата может перезагрузиться', 'Jerks draw a lot of current and can reset the board'), t('Пластиковые шестерни ломаются при упоре', 'Plastic gears strip when blocked'), t('Не крутится непрерывно (есть «360°» версии)', 'Does not spin all the way (there are “360°” versions)')],
    pinNotes: [{ title: t('Три провода', 'Three wires'), text: t('Коричневый — GND, красный — 5 В, оранжевый — сигнал (любой вывод).', 'Brown GND, red 5 V, orange signal (any pin).') }],
    code: {
      title: t('Покачать головой', 'Sweep the head'),
      ...code(
        `#include <Servo.h>
Servo s;

void setup() { s.attach(9); }

void loop() {
  for (int a = 0; a <= 180; a += 2) { s.write(a); delay(15); }
  for (int a = 180; a >= 0; a -= 2) { s.write(a); delay(15); }
}`,
        `#include <Servo.h>
Servo s;

void setup() { s.attach(9); }

void loop() {
  for (int a = 0; a <= 180; a += 2) { s.write(a); delay(15); }
  for (int a = 180; a >= 0; a -= 2) { s.write(a); delay(15); }
}`,
      ),
    },
    ideas: [t('Рука-манипулятор', 'A robot arm'), t('Поворотный дальномер', 'A turning rangefinder'), t('Шагающий робот', 'A walking robot')],
    facts: [t('Сервоприводы пришли из радиоуправляемых моделей самолётов — там они двигают рули.', 'Servos come from radio-controlled planes, where they move the control surfaces.')],
    row: [t('сервопривод', 'servo'), '4.8–6 V', '0.1 s/60°', '1.8 kg·cm', t('ШИМ 50 Гц', 'PWM 50 Hz'), '≈ $2'],
    model: {
      pcb: null,
      parts: [
        { kind: 'box', x: 0, z: 0, w: 2.3, d: 1.22, h: 2.25, color: 0x2d6fe0, name: t('Корпус с мотором', 'Body with the motor'), note: t('Внутри крошечный мотор, плата регулятора и потенциометр на выходном валу.', 'Inside: a tiny motor, the controller board and a potentiometer on the output shaft.') },
        { kind: 'box', x: 0, z: 0, w: 3.2, d: 1.22, h: 0.25, y: 1.55, color: 0x2d6fe0, name: t('Ушки крепления', 'Mounting ears'), note: t('Винтами к раме робота.', 'Screwed to the robot frame.') },
        { kind: 'cyl', x: 0.55, z: 0, w: 1.2, d: 1.2, h: 0.45, y: 2.25, color: 0x2d6fe0, name: t('Редуктор', 'Gearbox'), note: t('Пластиковые шестерни под крышкой.', 'Plastic gears under the cap.') },
        { kind: 'box', x: 0.55, z: 0, w: 3.0, d: 0.45, h: 0.18, y: 2.95, color: 0xf0f0ea, name: t('Качалка (рычаг)', 'Horn'), note: t('Надевается на шлицевой вал; к ней крепят то, что надо повернуть.', 'Fits the splined shaft; whatever has to turn is attached to it.') },
        { kind: 'shaft', x: 0.55, z: 0, w: 0.45, d: 0.45, h: 0.3, y: 2.7, color: 0xf0f0ea },
      ],
      headers: [{ x: -1.3, z: 0, along: 'z', style: 'wire', pins: P('GND:gnd 5V:power SIG', 'digital'), name: t('Провода', 'Wires'), note: t('Коричневый, красный, оранжевый.', 'Brown, red, orange.') }],
    },
  },
  {
    id: 'mg996r',
    cat: 'motion',
    brand: 'TowerPro',
    year: 2012,
    title: t('Сервопривод MG996R', 'MG996R servo'),
    tagline: t('Сильный брат SG90', 'The SG90’s strong brother'),
    level: 2,
    short: t('Большой сервопривод с металлическими шестернями. Держит в пять раз больше SG90 — его ставят в плечо манипулятора и в ноги шагающих роботов.', 'A big servo with metal gears. It holds five times more than an SG90 and goes in an arm’s shoulder and in walking robots’ legs.'),
    stats: [[t('Угол', 'Angle'), '0–180°'], [t('Момент', 'Torque'), '≈ 10 кг·см'], [t('Скорость', 'Speed'), '0,17 с/60°'], [t('Питание', 'Supply'), '4,8–7,2 В'], [t('Вес', 'Weight'), '55 г'], [t('Цена', 'Price'), '≈ $5']],
    specs: [[t('Шестерни', 'Gears'), t('металлические', 'metal')], [t('Ток', 'Current'), t('до 2,5 А при упоре', 'up to 2.5 A when stalled')], [t('Сигнал', 'Signal'), t('как у SG90', 'as on the SG90')]],
    strengths: [t('Сильный', 'Strong'), t('Металлические шестерни', 'Metal gears'), t('Тот же код, что для SG90', 'The same code as an SG90')],
    pitfalls: [t('Обязательно отдельное питание 5–6 В, 2–3 А', 'Needs its own 5–6 V, 2–3 A supply'), t('Тяжёлый', 'Heavy'), t('Может дрожать около цели', 'Can jitter near the target')],
    pinNotes: [{ title: t('Три провода', 'Three wires'), text: t('Как у SG90; GND источника соединить с GND платы.', 'As on the SG90; join the supply’s GND with the board’s GND.') }],
    code: { title: t('Плавное движение', 'Smooth motion'), ...code(`#include <Servo.h>\nServo shoulder;\nint pos = 90;\n\nvoid setup() { shoulder.attach(9); shoulder.write(pos); }\n\nvoid moveTo(int target) {        // плавно, по градусу\n  while (pos != target) {\n    pos += (target > pos) ? 1 : -1;\n    shoulder.write(pos);\n    delay(10);\n  }\n}\n\nvoid loop() { moveTo(40); delay(500); moveTo(140); delay(500); }`, `#include <Servo.h>\nServo shoulder;\nint pos = 90;\n\nvoid setup() { shoulder.attach(9); shoulder.write(pos); }\n\nvoid moveTo(int target) {        // smoothly, a degree at a time\n  while (pos != target) {\n    pos += (target > pos) ? 1 : -1;\n    shoulder.write(pos);\n    delay(10);\n  }\n}\n\nvoid loop() { moveTo(40); delay(500); moveTo(140); delay(500); }`) },
    ideas: [t('Плечо манипулятора', 'An arm’s shoulder'), t('Гексапод', 'A hexapod'), t('Рулевой механизм машины', 'A car’s steering')],
    facts: [t('10 кг·см значит: на рычаге 1 см он удержит 10 кг, на рычаге 10 см — 1 кг.', '10 kg·cm means it holds 10 kg on a 1 cm lever or 1 kg on a 10 cm lever.')],
    row: [t('сервопривод', 'servo'), '4.8–7.2 V', '0.17 s/60°', '≈ 10 kg·cm', t('ШИМ 50 Гц', 'PWM 50 Hz'), '≈ $5'],
    model: {
      pcb: null,
      parts: [
        { kind: 'box', x: 0, z: 0, w: 4.0, d: 2.0, h: 3.7, color: 0x141417, text: 'MG996R', name: t('Корпус', 'Body'), note: t('Мотор, регулятор и потенциометр.', 'The motor, controller and potentiometer.') },
        { kind: 'box', x: 0, z: 0, w: 5.4, d: 2.0, h: 0.3, y: 2.75, color: 0x141417, name: t('Ушки', 'Ears'), note: t('Крепление к раме.', 'Mounting to the frame.') },
        { kind: 'cyl', x: 1.0, z: 0, w: 1.6, d: 1.6, h: 0.4, y: 3.7, color: 0x23252b, name: t('Металлический редуктор', 'Metal gearbox'), note: t('Латунные и стальные шестерни выдерживают рывки.', 'Brass and steel gears survive jolts.') },
        { kind: 'cyl', x: 1.0, z: 0, w: 2.2, d: 2.2, h: 0.2, y: 4.15, color: 0xf0f0ea, name: t('Круглая качалка', 'Round horn'), note: t('Диск с отверстиями для крепления звена.', 'A disc with holes for the arm link.') },
      ],
      headers: [{ x: -2.1, z: 0, along: 'z', style: 'wire', pins: P('GND:gnd 5V:power SIG', 'digital'), name: t('Провода', 'Wires'), note: t('Коричневый, красный, оранжевый.', 'Brown, red, orange.') }],
    },
  },
  {
    id: 'stepper',
    cat: 'motion',
    brand: '28BYJ-48',
    year: 2005,
    title: t('Шаговый мотор 28BYJ-48', '28BYJ-48 stepper'),
    tagline: t('Поворачивается точно на шаг', 'Turns exactly one step at a time'),
    level: 2,
    short: t('Шаговый мотор поворачивается не плавно, а шагами: 2048 шагов на оборот. Не нужен датчик угла — плата просто считает шаги. Медленный, но точный: для поворотных столов, жалюзи и плоттеров.', 'A stepper turns in steps, not smoothly: 2048 steps a turn. No angle sensor needed: the board just counts steps. Slow but precise, for turntables, blinds and plotters.'),
    stats: [[t('Шагов на оборот', 'Steps/turn'), '2048'], [t('Шаг', 'Step'), '0,18°'], [t('Питание', 'Supply'), '5 В'], [t('Скорость', 'Speed'), '≈ 15 об/мин'], [t('Драйвер', 'Driver'), 'ULN2003'], [t('Цена', 'Price'), '≈ $2']],
    specs: [[t('Тип', 'Type'), t('униполярный, 4 фазы, 5 проводов', 'unipolar, 4 phases, 5 wires')], [t('Редуктор', 'Gearbox'), t('≈ 1 : 64', '≈ 1 : 64')], [t('Момент', 'Torque'), t('≈ 0,3 кг·см', '≈ 0.3 kg·cm')]],
    strengths: [t('Точный угол без датчика', 'An exact angle with no sensor'), t('Держит положение', 'Holds its position'), t('Дешёвый в комплекте с драйвером', 'Cheap, sold with its driver')],
    pitfalls: [t('Медленный', 'Slow'), t('Перегрузишь — пропустит шаги, и счёт собьётся', 'Overload it and it skips steps, losing count'), t('Греется даже стоя', 'Warms up even standing still')],
    pinNotes: [{ title: t('Разъём на 5 проводов', '5-wire plug'), text: t('Вставляется в драйвер ULN2003; драйвер — к выводам 8–11 Arduino.', 'Plugs into the ULN2003 driver; the driver goes to Arduino pins 8–11.') }],
    code: { title: t('Один оборот туда и обратно', 'One turn there and back'), ...code(`#include <Stepper.h>\nStepper motor(2048, 8, 10, 9, 11);   // порядок IN1, IN3, IN2, IN4\n\nvoid setup() { motor.setSpeed(12); }  // об/мин\n\nvoid loop() {\n  motor.step(2048);    // оборот вперёд\n  delay(500);\n  motor.step(-2048);   // и назад\n  delay(500);\n}`, `#include <Stepper.h>\nStepper motor(2048, 8, 10, 9, 11);   // order IN1, IN3, IN2, IN4\n\nvoid setup() { motor.setSpeed(12); }  // rpm\n\nvoid loop() {\n  motor.step(2048);    // a turn forward\n  delay(500);\n  motor.step(-2048);   // and back\n  delay(500);\n}`) },
    ideas: [t('Поворотная платформа для 3D-сканера', 'A turntable for a 3D scanner'), t('Часы со стрелкой', 'A clock with a hand'), t('Плоттер', 'A plotter')],
    facts: [t('В 3D-принтерах стоят более мощные шаговые моторы NEMA 17 — каждый шаг сдвигает сопло на сотые доли миллиметра.', '3D printers use stronger NEMA 17 steppers: each step moves the nozzle by hundredths of a millimetre.')],
    row: [t('шаговый', 'stepper'), '5 V', '≈ 15 rpm', '0.3 kg·cm', 'ULN2003', '≈ $2'],
    model: {
      pcb: null,
      parts: [
        { kind: 'cyl', x: 0, z: 0, w: 2.8, d: 2.8, h: 1.9, color: 0xc9ced6, name: t('Корпус с обмотками', 'Body with the coils'), note: t('Четыре обмотки по кругу; включая их по очереди, мотор тянет ротор шаг за шагом.', 'Four coils around the edge; switching them in turn pulls the rotor step by step.') },
        { kind: 'box', x: 0, z: 0, w: 4.2, d: 0.7, h: 0.1, y: 1.9, color: 0xb8bcc4, name: t('Крепёжная пластина', 'Mounting plate'), note: t('Два отверстия под винты.', 'Two screw holes.') },
        { kind: 'shaft', x: 0, z: -0.8, w: 0.5, d: 0.5, h: 0.9, y: 1.9, color: 0xd9b45c, name: t('Вал', 'Shaft'), note: t('Смещён от центра — выходит из редуктора.', 'Off-centre: it comes out of the gearbox.') },
        { kind: 'box', x: 0, z: 1.55, w: 1.6, d: 0.5, h: 1.2, y: 0.3, color: 0x2a5bd7, name: t('Колпак для проводов', 'Wire cover'), note: t('Синяя крышка, под ней — 5 проводов к разъёму.', 'The blue cover with the 5 wires to the plug.') },
      ],
      headers: [],
    },
  },
];
