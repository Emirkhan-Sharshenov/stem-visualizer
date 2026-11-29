// The parts of a classroom robot as 3D models, built from simple shapes (no downloaded files), and the robot
// assembled from them. Units are centimetres, y points up; the robot looks along +x.

import * as THREE from 'three';
import type { PartInfo } from '../../lib/three/ThreeStage';

type T2 = { ru: string; en: string };

export type PartId = 'arduino' | 'driver' | 'motor' | 'wheel' | 'battery' | 'sonar' | 'servo' | 'line' | 'imu' | 'caster' | 'chassis';

export interface PartData {
  id: PartId;
  title: T2;
  /** what it does in the robot */
  role: T2;
  specs: T2[];
  /** where its wires go */
  pins: T2[];
}

const t = (ru: string, en: string): T2 => ({ ru, en });

export const PARTS: PartData[] = [
  {
    id: 'arduino',
    title: t('Arduino Uno — микроконтроллер', 'Arduino Uno: the microcontroller'),
    role: t('Мозг робота. Снова и снова, тысячи раз в секунду, выполняет программу по кругу (функция loop): читает датчики, решает и командует драйвером моторов.', 'The robot’s brain. It runs the program round and round thousands of times a second (the loop function): reads the sensors, decides and commands the motor driver.'),
    specs: [
      t('Микроконтроллер ATmega328P, частота 16 МГц', 'ATmega328P microcontroller at 16 MHz'),
      t('Память: 32 КБ для программы, 2 КБ оперативной', 'Memory: 32 KB for the program, 2 KB of RAM'),
      t('14 цифровых выводов, из них 6 с ШИМ: 3, 5, 6, 9, 10, 11', '14 digital pins, 6 of them with PWM: 3, 5, 6, 9, 10, 11'),
      t('6 аналоговых входов A0–A5, АЦП 10 бит: 0–1023', '6 analog inputs A0–A5, a 10-bit ADC: 0–1023'),
      t('Питание 5 В от USB или 7–12 В через разъём; вывод даёт не больше ~20 мА', 'Powered with 5 V from USB or 7–12 V through the jack; a pin gives no more than ~20 mA'),
    ],
    pins: [
      t('D5, D6 → ENA, ENB драйвера: ШИМ задаёт скорость', 'D5, D6 → the driver’s ENA, ENB: PWM sets the speed'),
      t('D7–D10 → IN1–IN4 драйвера: направление вращения', 'D7–D10 → the driver’s IN1–IN4: the direction'),
      t('D2 → Trig, D3 ← Echo дальномера', 'D2 → Trig, D3 ← Echo of the rangefinder'),
      t('A0, A1 ← датчики линии', 'A0, A1 ← the line sensors'),
      t('D11 → сигнал сервопривода', 'D11 → the servo signal'),
      t('A4, A5 ↔ SDA, SCL гироскопа (шина I²C)', 'A4, A5 ↔ SDA, SCL of the gyro (I²C bus)'),
    ],
  },
  {
    id: 'driver',
    title: t('Драйвер моторов L298N', 'L298N motor driver'),
    role: t('Вывод Arduino даёт лишь ~20 мА, а мотору нужны сотни. Драйвер — силовой «переключатель»: два H-моста пускают ток от батареи через мотор в нужную сторону.', 'An Arduino pin gives only ~20 mA, a motor needs hundreds. The driver is a power switch: two H-bridges send current from the battery through a motor the right way round.'),
    specs: [
      t('Два мотора, до 2 А на канал, питание 5–35 В', 'Two motors, up to 2 A each, a 5–35 V supply'),
      t('Теряет ≈ 2 В и греется — поэтому чёрный радиатор', 'Loses ≈ 2 V and heats up, hence the black heatsink'),
      t('ENA / ENB — скорость (ШИМ), IN1…IN4 — направление', 'ENA / ENB set the speed (PWM), IN1…IN4 the direction'),
      t('Встроенный стабилизатор даёт 5 В для Arduino', 'A built-in regulator gives 5 V for the Arduino'),
    ],
    pins: [
      t('+12V ← батарея «+», GND ← батарея «−» и GND Arduino (общая земля!)', '+12V ← battery +, GND ← battery − and the Arduino GND (a common ground!)'),
      t('OUT1, OUT2 → левый мотор; OUT3, OUT4 → правый', 'OUT1, OUT2 → the left motor; OUT3, OUT4 → the right'),
      t('ENA, ENB ← D5, D6; IN1–IN4 ← D7–D10', 'ENA, ENB ← D5, D6; IN1–IN4 ← D7–D10'),
    ],
  },
  {
    id: 'motor',
    title: t('Мотор-редуктор ТТ', 'TT gear motor'),
    role: t('Крутит колесо. Маленький быстрый мотор через редуктор 1 : 48 становится медленным и сильным: во сколько раз падают обороты, во столько растёт момент.', 'Turns a wheel. A small fast motor becomes slow and strong through a 1 : 48 gearbox: the speed drops and the torque grows by the same factor.'),
    specs: [
      t('Питание 3–6 В, ток 150–250 мА (при упоре — до 1 А)', '3–6 V, 150–250 mA (up to 1 A when stalled)'),
      t('Мотор ≈ 9600 об/мин → на валу ≈ 200 об/мин при 6 В', 'Motor ≈ 9600 rpm → ≈ 200 rpm on the shaft at 6 V'),
      t('Момент ≈ 0,8 кг·см', 'Torque ≈ 0.8 kg·cm'),
      t('Ниже ~8 % мощности не трогается: не хватает сил на трение', 'Below ~8 % power it does not move: too weak for the friction'),
    ],
    pins: [t('Два провода → OUT1 / OUT2 драйвера. Поменяй их местами — колесо закрутится в другую сторону', 'Two wires → OUT1 / OUT2 of the driver. Swap them and the wheel turns the other way')],
  },
  {
    id: 'wheel',
    title: t('Колесо 65 мм', '65 mm wheel'),
    role: t('Передаёт вращение на пол. За один оборот робот проезжает длину окружности колеса.', 'Passes the turning onto the floor. In one turn the robot rolls the wheel’s circumference.'),
    specs: [
      t('Диаметр 65 мм: путь за оборот = π · d ≈ 20,4 см', 'Diameter 65 mm: one turn = π · d ≈ 20.4 cm'),
      t('При 200 об/мин: v ≈ 20,4 см · 200 / 60 ≈ 68 см/с', 'At 200 rpm: v ≈ 20.4 cm · 200 / 60 ≈ 68 cm/s'),
      t('Резиновая шина с протектором — меньше пробуксовки', 'A rubber tyre with tread slips less'),
    ],
    pins: [t('Надевается на D-образный вал мотора', 'Slides onto the motor’s D-shaped shaft')],
  },
  {
    id: 'battery',
    title: t('Батарейный отсек 4 × AA', '4 × AA battery holder'),
    role: t('Источник энергии. Четыре батарейки соединены последовательно, напряжения складываются: 4 × 1,5 В = 6 В.', 'The energy source. Four cells in series, so the voltages add up: 4 × 1.5 V = 6 V.'),
    specs: [
      t('Свежие ≈ 6,4 В, разряженные ≈ 4,4 В — робот замедляется', 'Fresh ≈ 6.4 V, flat ≈ 4.4 V: the robot slows down'),
      t('Ёмкость ≈ 2000 мА·ч: при токе 0,5 А хватит на ≈ 4 часа', 'Capacity ≈ 2000 mAh: about 4 hours at 0.5 A'),
      t('Вариант мощнее — два аккумулятора 18650: 7,4 В', 'A stronger option: two 18650 cells, 7.4 V'),
    ],
    pins: [t('Красный «+» → +12V драйвера, чёрный «−» → GND. Перепутать полярность — сжечь плату', 'Red + → the driver’s +12V, black − → GND. Reversing them can burn the board')],
  },
  {
    id: 'sonar',
    title: t('Ультразвуковой дальномер HC-SR04', 'HC-SR04 ultrasonic rangefinder'),
    role: t('Один «динамик» щёлкает ультразвуком 40 кГц, второй слушает эхо. По времени эха: расстояние s = v · t / 2, где v ≈ 343 м/с.', 'One “speaker” clicks at 40 kHz ultrasound, the other listens for the echo. From the echo time: distance s = v · t / 2, with v ≈ 343 m/s.'),
    specs: [
      t('Дальность 2–400 см, точность ≈ 3 мм', 'Range 2–400 cm, accuracy ≈ 3 mm'),
      t('Конус обзора ≈ 15–30°: видит ближайший предмет в конусе', 'A cone of ≈ 15–30°: it sees the nearest thing inside'),
      t('Запуск — импульс 10 мкс на Trig; 1 см ≈ 58 мкс эха', 'A 10 µs pulse on Trig starts it; 1 cm ≈ 58 µs of echo'),
      t('Мягкие и наклонные поверхности отражают плохо', 'Soft and slanted surfaces reflect poorly'),
    ],
    pins: [t('VCC → 5V, GND → GND, Trig ← D2, Echo → D3', 'VCC → 5V, GND → GND, Trig ← D2, Echo → D3')],
  },
  {
    id: 'servo',
    title: t('Сервопривод SG90', 'SG90 servo'),
    role: t('Мотор, который знает свой угол: внутри мотор, редуктор и потенциометр-датчик положения. Здесь он поворачивает «голову» с дальномером.', 'A motor that knows its angle: inside are a motor, a gearbox and a position potentiometer. Here it turns the rangefinder “head”.'),
    specs: [
      t('Угол 0–180°, 0,1 с на 60°, момент 1,8 кг·см, вес 9 г', 'Angle 0–180°, 0.1 s per 60°, torque 1.8 kg·cm, weight 9 g'),
      t('Управление ШИМ 50 Гц: импульс 0,5 мс → 0°, 1,5 мс → 90°, 2,5 мс → 180°', 'PWM at 50 Hz: a 0.5 ms pulse → 0°, 1.5 ms → 90°, 2.5 ms → 180°'),
      t('Питание 4,8–6 В', 'Supply 4.8–6 V'),
    ],
    pins: [t('Коричневый — GND, красный — 5V, оранжевый — сигнал ← D11', 'Brown: GND, red: 5V, orange: signal ← D11')],
  },
  {
    id: 'line',
    title: t('ИК-датчик линии TCRT5000', 'TCRT5000 IR line sensor'),
    role: t('Смотрит в пол: инфракрасный светодиод светит, фототранзистор ловит отражение. Белое отражает много, чёрная лента — мало.', 'Looks at the floor: an infrared LED shines, a phototransistor catches the reflection. White reflects a lot, black tape little.'),
    specs: [
      t('Высота над полом 2–10 мм, лучше всего ≈ 3 мм', 'Height above the floor 2–10 mm, best ≈ 3 mm'),
      t('Аналоговый выход A0: на Arduino 0–1023', 'Analog output A0: 0–1023 on an Arduino'),
      t('Цифровой выход D0 с порогом; порог крутят синим подстроечником', 'A digital output D0 with a threshold set by the blue trimmer'),
    ],
    pins: [t('VCC → 5V, GND → GND, A0 → A0 (левый) и A1 (правый)', 'VCC → 5V, GND → GND, A0 → A0 (left) and A1 (right)')],
  },
  {
    id: 'imu',
    title: t('Гироскоп и акселерометр MPU-6050', 'MPU-6050 gyro and accelerometer'),
    role: t('Чувствует вращение и ускорение. По гироскопу робот поворачивает точно на 90°: угол = сумма ω · Δt за всё время поворота.', 'Feels rotation and acceleration. With the gyro the robot turns exactly 90°: the angle is the sum of ω · Δt over the turn.'),
    specs: [
      t('3 оси гироскопа (до ±2000 °/с) и 3 оси акселерометра (до ±16 g)', '3 gyro axes (up to ±2000 °/s) and 3 accelerometer axes (up to ±16 g)'),
      t('Шина I²C, адрес 0x68, питание 3,3–5 В', 'I²C bus, address 0x68, 3.3–5 V'),
      t('Дрейф: ошибка угла понемногу копится, её сбрасывают на старте', 'Drift: the angle error builds up slowly and is reset at the start'),
    ],
    pins: [t('VCC → 5V, GND → GND, SDA ↔ A4, SCL ↔ A5', 'VCC → 5V, GND → GND, SDA ↔ A4, SCL ↔ A5')],
  },
  {
    id: 'caster',
    title: t('Шаровая опора', 'Ball caster'),
    role: t('Третья точка опоры. Шарик катится в любую сторону и не мешает роботу поворачивать на месте.', 'The third point of support. The ball rolls any way and lets the robot turn on the spot.'),
    specs: [t('Стальной шарик ≈ 15 мм в корпусе', 'A steel ball ≈ 15 mm in a housing'), t('Три точки опоры всегда стоят на полу без качки', 'Three points of support never wobble')],
    pins: [t('Привинчивается к нижней палубе', 'Screws to the lower deck')],
  },
  {
    id: 'chassis',
    title: t('Шасси: две палубы', 'Chassis: two decks'),
    role: t('Скелет робота. Две палубы из акрила на латунных стойках: внизу моторы и питание, сверху «мозг» и датчики.', 'The robot’s skeleton. Two acrylic decks on brass standoffs: motors and power below, the brain and sensors on top.'),
    specs: [
      t('Акрил 3 мм, 21 × 10 см, стойки M3 по 45 мм', '3 mm acrylic, 21 × 10 cm, 45 mm M3 standoffs'),
      t('Тяжёлое внизу — центр масс ниже, робот устойчивее', 'Heavy things low: a lower centre of mass, a steadier robot'),
      t('Колёсная база b ≈ 12,7 см: от неё зависит поворот ω = (vL − vR) / b', 'Wheel base b ≈ 12.7 cm: the turn ω = (vL − vR) / b depends on it'),
    ],
    pins: [t('Всё крепится винтами M3', 'Everything is held with M3 screws')],
  },
];

/* ---------- materials and shapes ---------- */

const std = (color: number, roughness = 0.6, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const M = {
  pcbBlue: () => std(0x1d5fa8, 0.55),
  pcbRed: () => std(0xb3262b, 0.55),
  black: () => std(0x17181c, 0.5),
  chip: () => std(0x101114, 0.35),
  metal: () => std(0xc7ccd4, 0.3, 0.9),
  gold: () => std(0xd8b25a, 0.35, 0.85),
  yellow: () => std(0xf2c230, 0.5),
  rubber: () => std(0x1a1a1d, 0.9),
  white: () => std(0xf0f0ea, 0.5),
  blueTerm: () => std(0x2a7fd6, 0.45),
  servo: () => std(0x2d6fe0, 0.35, 0, { transparent: true, opacity: 0.88 }),
  brass: () => std(0xc9a347, 0.35, 0.8),
  acrylic: () => std(0xd8f3ef, 0.08, 0, { transparent: true, opacity: 0.38, depthWrite: false }),
  teal: () => std(0x12a594, 0.45),
};

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}
const box = (w: number, h: number, d: number, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
/** a cylinder standing along y */
const cylY = (r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 24) => mesh(new THREE.CylinderGeometry(r, r, h, seg), mat, x, y, z);
/** a cylinder lying along z */
const cylZ = (r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 24) => {
  const g = new THREE.CylinderGeometry(r, r, h, seg);
  g.rotateX(Math.PI / 2);
  return mesh(g, mat, x, y, z);
};
/** a cylinder lying along x */
const cylX = (r: number, h: number, mat: THREE.Material, x = 0, y = 0, z = 0, seg = 24) => {
  const g = new THREE.CylinderGeometry(r, r, h, seg);
  g.rotateZ(Math.PI / 2);
  return mesh(g, mat, x, y, z);
};

/** printing on a board: a canvas texture for the top face */
function printed(base: string, w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) {
  const W = 512;
  const H = Math.round((512 * h) / w);
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d')!;
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);
  draw(c, W, H);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
/** a board whose top face carries a texture */
function board(w: number, d: number, side: THREE.Material, tex: THREE.Texture, th = 0.16) {
  const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 });
  return box(w, th, d, [side, side, top, side, side, side]);
}
/** a row of header pins */
function pinRow(n: number, step: number, x0: number, y: number, z: number, along: 'x' | 'z' = 'x', h = 0.9) {
  const g = new THREE.Group();
  const gold = M.gold();
  const geo = new THREE.BoxGeometry(0.07, h, 0.07);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, gold);
    if (along === 'x') m.position.set(x0 + i * step, y, z);
    else m.position.set(x0, y, z + i * step);
    g.add(m);
  }
  return g;
}

const font = '600 {s}px Inter, Arial, sans-serif';
const fnt = (s: number) => font.replace('{s}', String(s));

/* ---------- parts ---------- */

function arduino() {
  const g = new THREE.Group();
  const W = 6.86;
  const D = 5.34;
  const tex = printed('#1d5fa8', W, D, (c, w, h) => {
    c.strokeStyle = 'rgba(255,255,255,0.25)';
    c.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      c.beginPath();
      c.moveTo(w * 0.35 + i * 18, h * 0.2);
      c.bezierCurveTo(w * 0.4 + i * 14, h * 0.45, w * 0.5, h * 0.55, w * 0.6 + i * 6, h * 0.62);
      c.stroke();
    }
    c.fillStyle = '#fff';
    c.font = fnt(46);
    c.fillText('UNO', w * 0.62, h * 0.52);
    c.font = fnt(20);
    c.fillText('DIGITAL (PWM~)', w * 0.48, h * 0.16);
    c.fillText('POWER', w * 0.32, h * 0.88);
    c.fillText('ANALOG IN', w * 0.62, h * 0.88);
    c.font = fnt(14);
    ['13', '12', '~11', '~10', '~9', '8', '7', '~6', '~5', '4', '~3', '2', '1', '0'].forEach((n, i) => c.fillText(n, w * 0.27 + i * 25, h * 0.1));
    ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'].forEach((n, i) => c.fillText(n, w * 0.66 + i * 25, h * 0.95));
  });
  g.add(board(W, D, M.pcbBlue(), tex));
  // USB-B and the power jack on the back edge
  g.add(box(1.6, 1.1, 1.2, M.metal(), -W / 2 + 0.45, 0.63, -D / 2 + 1.6));
  g.add(box(1.45, 1.1, 0.9, M.black(), -W / 2 + 0.55, 0.63, D / 2 - 0.9));
  // the ATmega328 in its socket, with its legs
  g.add(box(3.6, 0.32, 0.8, M.chip(), 1.0, 0.24, 0.9));
  const legs = new THREE.BoxGeometry(0.06, 0.2, 0.12);
  const gold = M.metal();
  for (let i = 0; i < 14; i++)
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(legs, gold);
      m.position.set(1.0 - 1.65 + i * 0.254, 0.18, 0.9 + s * 0.45);
      g.add(m);
    }
  // headers: digital along one edge, power and analog along the other
  g.add(box(4.2, 0.85, 0.26, M.black(), 0.95, 0.5, -D / 2 + 0.25));
  g.add(box(2.1, 0.85, 0.26, M.black(), -0.65, 0.5, D / 2 - 0.25));
  g.add(box(1.6, 0.85, 0.26, M.black(), 2.15, 0.5, D / 2 - 0.25));
  // crystal, reset button, LEDs, the voltage regulator
  g.add(box(0.5, 0.35, 0.22, M.metal(), -0.5, 0.26, 0.25));
  g.add(box(0.5, 0.3, 0.5, M.metal(), -2.4, 0.24, -1.6));
  g.add(cylY(0.13, 0.18, M.black(), -2.4, 0.46, -1.6, 12));
  g.add(box(0.2, 0.1, 0.12, std(0xff9e2c, 0.3, 0, { emissive: 0xff7a00, emissiveIntensity: 0.6 }), -0.3, 0.2, -1.6));
  g.add(box(0.2, 0.1, 0.12, std(0x46ff7a, 0.3, 0, { emissive: 0x2bff6a, emissiveIntensity: 0.8 }), 2.6, 0.2, 0.2));
  g.add(box(0.8, 0.5, 0.6, M.black(), -1.9, 0.33, 1.4));
  g.add(cylY(0.32, 0.9, std(0x2a2b30, 0.4), -1.0, 0.53, 1.9));
  return g;
}

function driver() {
  const g = new THREE.Group();
  const S = 4.3;
  const tex = printed('#b3262b', S, S, (c, w, h) => {
    c.fillStyle = '#fff';
    c.font = fnt(34);
    c.fillText('L298N', w * 0.36, h * 0.62);
    c.font = fnt(22);
    c.fillText('OUT1 OUT2', w * 0.05, h * 0.08);
    c.fillText('OUT3 OUT4', w * 0.6, h * 0.08);
    c.fillText('12V GND 5V', w * 0.05, h * 0.97);
    c.fillText('ENA IN1 IN2 IN3 IN4 ENB', w * 0.38, h * 0.88);
  });
  g.add(board(S, S, M.pcbRed(), tex));
  // the heatsink with fins
  const hs = new THREE.Group();
  hs.add(box(2.3, 0.35, 1.7, M.black(), 0, 0.3, 0));
  for (let i = 0; i < 7; i++) hs.add(box(0.14, 2.2, 1.7, M.black(), -1.05 + i * 0.35, 1.5, 0));
  hs.position.set(0, 0, -0.5);
  g.add(hs);
  // blue screw terminals
  const term = (x: number, z: number, n: number, along: 'x' | 'z') => {
    const t2 = box(along === 'x' ? 0.5 * n : 0.75, 0.9, along === 'x' ? 0.75 : 0.5 * n, M.blueTerm(), x, 0.53, z);
    g.add(t2);
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 0.5;
      g.add(cylY(0.15, 0.06, M.metal(), along === 'x' ? x + o : x, 1.0, along === 'x' ? z : z + o, 10));
    }
  };
  term(-S / 2 + 0.4, -0.6, 2, 'z');
  term(S / 2 - 0.4, -0.6, 2, 'z');
  term(-1.2, S / 2 - 0.45, 3, 'x');
  g.add(pinRow(6, 0.254, 0.5, 0.55, S / 2 - 0.35));
  g.add(cylY(0.4, 1.1, std(0x1e2a6a, 0.35), 1.3, 0.63, 0.9));
  g.add(cylY(0.4, 1.1, std(0x1e2a6a, 0.35), -1.3, 0.63, 0.9));
  return g;
}

function motor() {
  const g = new THREE.Group();
  // the yellow gearbox, the shaft through it, the can motor behind it
  g.add(box(4.4, 1.6, 1.85, M.yellow(), 0, 0, 0));
  g.add(box(0.8, 0.4, 1.85, M.yellow(), -2.5, -0.55, 0));
  g.add(cylZ(0.27, 3.6, M.white(), -1.1, 0, 0, 16));
  g.add(cylX(0.95, 2.3, M.metal(), 3.35, 0, 0));
  g.add(cylX(0.5, 0.3, M.metal(), 4.6, 0, 0));
  g.add(box(0.12, 0.5, 0.1, M.gold(), 4.55, 0.55, 0.3));
  g.add(box(0.12, 0.5, 0.1, M.gold(), 4.55, 0.55, -0.3));
  // a little encoder disc on the shaft end
  g.add(cylZ(0.9, 0.08, std(0x222222, 0.6), -1.1, 0, -1.2, 20));
  return g;
}

function wheel() {
  const g = new THREE.Group();
  g.add(cylZ(3.25, 2.6, M.rubber(), 0, 0, 0, 40));
  g.add(cylZ(2.45, 2.72, M.yellow(), 0, 0, 0, 32));
  g.add(cylZ(0.7, 2.9, M.yellow(), 0, 0, 0, 16));
  // spokes and tread
  for (let i = 0; i < 6; i++) {
    const s = box(4.4, 0.35, 0.3, std(0xd9a91f, 0.5), 0, 0, 1.38);
    s.rotation.z = (i * Math.PI) / 6;
    g.add(s);
  }
  const tread = new THREE.BoxGeometry(0.3, 0.18, 2.6);
  const rub = M.rubber();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const m = new THREE.Mesh(tread, rub);
    m.position.set(Math.cos(a) * 3.3, Math.sin(a) * 3.3, 0);
    m.rotation.z = a;
    g.add(m);
  }
  return g;
}

function battery() {
  const g = new THREE.Group();
  g.add(box(6.2, 0.4, 5.8, M.black(), 0, 0.2, 0));
  g.add(box(6.2, 1.0, 0.15, M.black(), 0, 0.7, 2.83));
  g.add(box(6.2, 1.0, 0.15, M.black(), 0, 0.7, -2.83));
  g.add(box(0.15, 1.2, 5.8, M.black(), 3.03, 0.8, 0));
  g.add(box(0.15, 1.2, 5.8, M.black(), -3.03, 0.8, 0));
  for (let i = 0; i < 4; i++) {
    const z = -2.1 + i * 1.4;
    const flip = i % 2 ? 1 : -1;
    g.add(cylX(0.7, 4.4, std(i % 2 ? 0x2f9e44 : 0x1f6feb, 0.4, 0.2), 0, 1.1, z));
    g.add(cylX(0.71, 0.9, M.metal(), flip * 1.85, 1.1, z));
    g.add(cylX(0.2, 0.2, M.metal(), flip * 2.4, 1.1, z, 12));
  }
  return g;
}

function sonar() {
  // flat on its back: the transducers look along +y
  const g = new THREE.Group();
  const W = 4.5;
  const D = 2.0;
  const tex = printed('#1d5fa8', W, D, (c, w, h) => {
    c.fillStyle = '#fff';
    c.font = fnt(36);
    c.fillText('HC-SR04', w * 0.34, h * 0.56);
    c.font = fnt(24);
    c.fillText('T', w * 0.08, h * 0.95);
    c.fillText('R', w * 0.88, h * 0.95);
  });
  g.add(board(W, D, M.pcbBlue(), tex));
  for (const x of [-1.3, 1.3]) {
    g.add(cylY(0.8, 1.2, M.metal(), x, 0.68, 0, 32));
    g.add(cylY(0.7, 0.04, std(0x2a2c31, 0.9), x, 1.29, 0, 32));
    // the mesh
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.66, 24), new THREE.MeshStandardMaterial({ color: 0x8a9099, roughness: 0.8, metalness: 0.5, wireframe: true }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 1.32, 0);
    g.add(m);
  }
  g.add(box(0.7, 0.3, 0.35, M.metal(), 0, 0.23, 0.55));
  g.add(pinRow(4, 0.254, -0.38, 0.1, -D / 2 - 0.25, 'x', 0.07));
  g.children[g.children.length - 1].children.forEach((p) => {
    p.scale.set(1, 1, 7);
  });
  return g;
}

function servo() {
  const g = new THREE.Group();
  const body = M.servo();
  g.add(box(2.3, 2.25, 1.22, body, 0, 1.125, 0));
  g.add(box(3.2, 0.25, 1.22, body, 0, 1.6, 0));
  g.add(cylY(0.6, 0.45, body, 0.55, 2.47, 0));
  g.add(cylY(0.25, 0.4, M.white(), 0.55, 2.85, 0, 16));
  // wires: brown, red, orange
  [0x6b3f1d, 0xd2272b, 0xf28c28].forEach((c, i) => g.add(box(0.8, 0.12, 0.12, std(c, 0.6), -1.55, 0.35, -0.15 + i * 0.15)));
  return g;
}
/** the white horn on the servo shaft, separate so it can turn */
function servoHorn() {
  const g = new THREE.Group();
  g.add(cylY(0.38, 0.2, M.white(), 0, 0, 0, 16));
  g.add(box(3.0, 0.16, 0.45, M.white(), 0, 0, 0));
  return g;
}

function lineSensor() {
  // flat, sensor pointing up (+y); in the robot it is turned to face the floor
  const g = new THREE.Group();
  const W = 3.2;
  const D = 1.4;
  const tex = printed('#1b1d24', W, D, (c, w, h) => {
    c.fillStyle = '#d9dce4';
    c.font = fnt(30);
    c.fillText('TCRT5000', w * 0.05, h * 0.62);
  });
  g.add(board(W, D, std(0x1b1d24, 0.55), tex));
  g.add(box(1.0, 0.6, 0.62, M.black(), W / 2 - 0.55, 0.38, 0));
  g.add(cylY(0.22, 0.25, std(0x3c7cff, 0.25, 0, { transparent: true, opacity: 0.9 }), W / 2 - 0.55, 0.8, 0.15, 16));
  g.add(cylY(0.22, 0.25, std(0x111111, 0.25), W / 2 - 0.55, 0.8, -0.15, 16));
  g.add(box(0.6, 0.45, 0.6, M.blueTerm(), -0.4, 0.3, 0));
  g.add(box(0.36, 0.06, 0.06, M.white(), -0.4, 0.55, 0));
  g.add(box(0.06, 0.06, 0.36, M.white(), -0.4, 0.55, 0));
  g.add(pinRow(3, 0.254, -W / 2 + 0.25, 0.1, -0.25, 'z', 0.07));
  g.children[g.children.length - 1].children.forEach((p) => {
    p.scale.set(7, 1, 1);
    p.position.x -= 0.25;
  });
  return g;
}

function imu() {
  const g = new THREE.Group();
  const tex = printed('#2c49b8', 2.1, 1.6, (c, w, h) => {
    c.fillStyle = '#fff';
    c.font = fnt(46);
    c.fillText('GY-521', w * 0.2, h * 0.86);
    c.strokeStyle = '#fff';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(w * 0.75, h * 0.6);
    c.lineTo(w * 0.75, h * 0.25);
    c.moveTo(w * 0.75, h * 0.6);
    c.lineTo(w * 0.95, h * 0.6);
    c.stroke();
  });
  g.add(board(2.1, 1.6, std(0x2c49b8, 0.55), tex));
  g.add(box(0.42, 0.1, 0.42, M.chip(), 0, 0.13, 0));
  g.add(pinRow(8, 0.254, -0.89, 0.45, -0.65));
  return g;
}

function caster() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(0.85, 24, 16), std(0xdfe3ea, 0.15, 1), 0, 0.85, 0));
  g.add(cylY(0.8, 0.9, std(0x2a2b30, 0.5), 0, 1.75, 0));
  g.add(cylY(0.35, 1.8, M.brass(), 0, 3.1, 0, 12));
  g.add(box(2.2, 0.15, 1.2, std(0x2a2b30, 0.5), 0, 4.0, 0));
  return g;
}

function plate(len: number, wid: number) {
  const s = new THREE.Shape();
  const r = 1.6;
  const x0 = -len / 2;
  const z0 = -wid / 2;
  s.moveTo(x0 + r, z0);
  s.lineTo(x0 + len - r, z0);
  s.quadraticCurveTo(x0 + len, z0, x0 + len, z0 + r);
  s.lineTo(x0 + len, z0 + wid - r);
  s.quadraticCurveTo(x0 + len, z0 + wid, x0 + len - r, z0 + wid);
  s.lineTo(x0 + r, z0 + wid);
  s.quadraticCurveTo(x0, z0 + wid, x0, z0 + wid - r);
  s.lineTo(x0, z0 + r);
  s.quadraticCurveTo(x0, z0, x0 + r, z0);
  // holes for wires
  for (const [hx, hz] of [[0, 0], [-6, 0], [6, 0]]) {
    const h = new THREE.Path();
    h.absellipse(hx, hz, 0.9, 0.6, 0, Math.PI * 2, false, 0);
    s.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0.15, 0);
  const m = new THREE.Mesh(geo, M.acrylic());
  m.renderOrder = 2;
  return m;
}

function chassis() {
  const g = new THREE.Group();
  const lower = plate(21, 9.8);
  lower.position.set(0.3, 4.2, 0);
  const upper = plate(21, 9.8);
  upper.position.set(0.3, 9.0, 0);
  g.add(lower, upper);
  for (const [x, z] of [[-8.6, -3.9], [-8.6, 3.9], [9.2, -3.9], [9.2, 3.9]]) g.add(cylY(0.28, 4.5, M.brass(), x, 6.6, z, 6));
  return g;
}

const BUILD: Record<PartId, () => THREE.Group> = { arduino, driver, motor, wheel, battery, sonar, servo, line: lineSensor, imu, caster, chassis };

const info = (p: PartData): PartInfo => ({ title: p.title, text: p.role });

/** one part on its own, centred, for the catalogue */
export function buildPart(id: PartId) {
  const p = PARTS.find((x) => x.id === id)!;
  const g = BUILD[id]();
  if (id === 'servo') {
    const h = servoHorn();
    h.position.set(0.55, 3.08, 0);
    g.add(h);
  }
  const b = new THREE.Box3().setFromObject(g);
  const c = b.getCenter(new THREE.Vector3());
  g.position.sub(c);
  const wrap = new THREE.Group();
  wrap.add(g);
  wrap.userData.info = info(p);
  const size = b.getSize(new THREE.Vector3()).length();
  return { group: wrap, size };
}

/* ---------- the assembled robot ---------- */

export interface Assembly {
  group: THREE.Group;
  pickables: THREE.Object3D[];
  /** 0 = assembled, 1 = taken apart */
  explode: (k: number) => void;
  /** wheels and the scanning head move while the motors run */
  animate: (dt: number, running: boolean) => void;
  infoOf: (o: PartInfo) => PartId | null;
}

const basis = (x: [number, number, number], y: [number, number, number], z: [number, number, number]) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)));

function wire(points: [number, number, number][], color: number) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.09, 6, false), std(color, 0.5));
}

export function buildRobot(): Assembly {
  const root = new THREE.Group();
  const pickables: THREE.Object3D[] = [];
  const slots: { obj: THREE.Object3D; home: THREE.Vector3; off: THREE.Vector3 }[] = [];
  const byInfo = new Map<PartInfo, PartId>();
  const place = (id: PartId, obj: THREE.Object3D, pos: [number, number, number], off: [number, number, number], q?: THREE.Quaternion) => {
    const p = PARTS.find((x) => x.id === id)!;
    const holder = new THREE.Group();
    holder.add(obj);
    holder.position.set(...pos);
    if (q) holder.quaternion.copy(q);
    const inf = info(p);
    holder.userData.info = inf;
    byInfo.set(inf, id);
    root.add(holder);
    pickables.push(holder);
    slots.push({ obj: holder, home: holder.position.clone(), off: new THREE.Vector3(...off) });
    return holder;
  };

  place('chassis', chassis(), [0, 0, 0], [0, 0, 0]);
  const wheels: THREE.Object3D[] = [];
  for (const s of [-1, 1]) {
    const m = motor();
    if (s > 0) m.scale.z = -1;
    place('motor', m, [-2.9, 3.25, s * 3.9], [0, -3, s * 5]);
    const w = wheel();
    wheels.push(w);
    place('wheel', w, [-4, 3.25, s * 6.4], [0, -1, s * 12]);
  }
  place('caster', caster(), [6.2, 0, 0], [0, -7, 0]);
  for (const s of [-1, 1]) place('line', lineSensor(), [8.8, 3.75, s * 1.0], [5, -6, s * 2], basis([1, 0, 0], [0, -1, 0], [0, 0, -1]));
  place('battery', battery(), [-5.2, 4.35, 0], [-4, 3, 0]);
  place('driver', driver(), [4.3, 4.35, 0], [4, 3, 0]);
  place('arduino', arduino(), [-1.8, 9.65, 0], [0, 9, 0]);
  for (const [x, z] of [[-4.5, -2], [-4.5, 2], [1.5, -2], [1.5, 2]]) root.children[0].add(cylY(0.2, 0.5, M.brass(), x, 9.4, z, 6));
  place('imu', imu(), [-8.0, 9.25, 0], [-4, 8, 0]);
  // the servo carries the head: its horn and the rangefinder on a bracket
  const sv = servo();
  const head = new THREE.Group();
  head.position.set(0.55, 3.08, 0);
  head.add(servoHorn());
  const bracket = box(0.25, 2.2, 3.2, M.teal(), 0.6, 1.1, 0);
  head.add(bracket);
  const sn = sonar();
  sn.quaternion.copy(basis([0, 0, 1], [1, 0, 0], [0, 1, 0]));
  sn.position.set(0.82, 1.35, 0);
  head.add(sn);
  sv.add(head);
  place('servo', sv, [6.6, 9.15, 0], [6, 10, 0]);
  // so a click on the rangefinder opens its own card
  const snInfo = info(PARTS.find((x) => x.id === 'sonar')!);
  sn.userData.info = snInfo;
  byInfo.set(snInfo, 'sonar');

  // wires, only while assembled
  const wires = new THREE.Group();
  wires.add(wire([[-5.2, 5.6, 2.6], [-2, 6.2, 3.2], [2.4, 5.6, 1.6], [2.3, 5.4, 1.0]], 0xd2272b));
  wires.add(wire([[-5.2, 5.6, -2.6], [-2, 6.2, -3.4], [2.4, 5.6, -1.6], [2.3, 5.4, -1.0]], 0x222222));
  wires.add(wire([[2.5, 5.2, -1.2], [1.4, 4.8, -2.4], [0.6, 3.7, -3.2]], 0xd2272b));
  wires.add(wire([[6.1, 5.2, -1.2], [6.2, 4.8, -2.6], [1.4, 3.7, -3.4]], 0x222222));
  wires.add(wire([[2.5, 5.2, 1.2], [1.4, 4.8, 2.4], [0.6, 3.7, 3.2]], 0xd2272b));
  wires.add(wire([[6.1, 5.2, 1.2], [6.2, 4.8, 2.6], [1.4, 3.7, 3.4]], 0x222222));
  wires.add(wire([[5.0, 5.5, 2.0], [3.5, 7.5, 2.2], [1.6, 9.0, 1.4], [0.6, 10.3, 2.4]], 0xf28c28));
  wires.add(wire([[5.4, 5.5, 2.0], [4.0, 7.6, 2.4], [2.0, 9.0, 1.8], [0.9, 10.3, 2.4]], 0x3c7cff));
  wires.add(wire([[1.2, 10.3, -2.4], [4.0, 11.2, -2.0], [6.4, 11.4, -0.4]], 0x9b59ff));
  wires.add(wire([[1.5, 10.3, -2.4], [4.2, 10.8, -1.6], [7.2, 10.0, -0.6]], 0xf2c230));
  root.add(wires);

  // a soft floor shadow
  const sh = new THREE.Mesh(new THREE.CircleGeometry(13, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.01;
  sh.scale.set(1.1, 0.7, 1);
  root.add(sh);

  let spin = 0;
  let sweep = 0;
  return {
    group: root,
    pickables,
    infoOf: (o) => byInfo.get(o) ?? null,
    explode: (k) => {
      const e = k * k * (3 - 2 * k);
      slots.forEach((s) => s.obj.position.copy(s.home).addScaledVector(s.off, e));
      wires.visible = k < 0.02;
      sh.visible = k < 0.5;
    },
    animate: (dt, running) => {
      if (!running) return;
      spin += dt * 5;
      sweep += dt;
      wheels.forEach((w) => (w.rotation.z = -spin));
      head.rotation.y = Math.sin(sweep * 1.6) * 0.7;
    },
  };
}

export function disposeObject(o: THREE.Object3D) {
  o.traverse((x) => {
    const m = x as THREE.Mesh;
    m.geometry?.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((mm) => {
      (mm as THREE.MeshStandardMaterial).map?.dispose();
      mm.dispose();
    });
  });
}
