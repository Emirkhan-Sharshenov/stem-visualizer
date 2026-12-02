// Practical tasks a teacher can assign: workbench missions, workshop orders and robot-lab missions. An assignment
// stores them as kind 'topic' with ref_id 'lab:<key>' (no database change needed), and a task is done once the
// student's progress has recorded that lab key — the labs record it when the mission is won.

import type { VisualMode } from '../types/stem';

type T2 = { ru: string; en: string };
const t = (ru: string, en: string): T2 => ({ ru, en });

export interface LabTask {
  key: string;
  group: T2;
  title: T2;
  mode: VisualMode;
  /** where to open it: the tab of the lab and the mission inside */
  tab: string;
  item?: string;
}

const BENCH: [string, T2][] = [
  ['blink', t('Мигалка', 'Blink')],
  ['button', t('Кнопка', 'Button')],
  ['dimmer', t('Диммер', 'Dimmer')],
  ['servo', t('Сервопривод', 'Servo')],
  ['parking', t('Парктроник', 'Parking sensor')],
  ['night', t('Ночник', 'Night light')],
  ['alarm', t('Сигнализация', 'Alarm')],
  ['weather', t('Метеостанция', 'Weather station')],
  ['motor', t('Мотор', 'Motor')],
  ['garland', t('Гирлянда', 'Garland')],
  ['level', t('Электронный уровень', 'Spirit level')],
  ['remote', t('Пульт и шаговый мотор', 'Remote and stepper')],
];
const ORDERS: [string, T2][] = [
  ['nightlight', t('Ночник', 'A night light')],
  ['parking', t('Парктроник', 'A parking sensor')],
  ['weather', t('Метеостанция с Wi-Fi', 'A Wi-Fi weather station')],
  ['alarm', t('Сигнализация', 'An alarm')],
  ['linebot', t('Робот для гонок по линии', 'A line-racing robot')],
  ['phonebot', t('Машинка на пульте с телефона', 'A phone-controlled car')],
  ['arm', t('Рука-манипулятор', 'A robot arm')],
  ['smartbot', t('Робот, который видит', 'A robot that sees')],
];
const BLOCKS: [string, T2][] = [
  ['first', t('Первые шаги', 'First steps')],
  ['square', t('Квадрат', 'Square')],
  ['star', t('Звезда', 'Star')],
  ['maze', t('Коридор', 'Corridor')],
];
const PY: [string, T2][] = [
  ['square', t('Квадрат', 'Square')],
  ['star', t('Звезда', 'Star')],
  ['wall', t('Стоп у стены', 'Stop at the wall')],
  ['line', t('По линии', 'Line')],
  ['maze', t('Лабиринт', 'Maze')],
  ['colors', t('Цвета', 'Colours')],
  ['olymp', t('Олимпиада: доставка грузов', 'Olympiad: cargo delivery')],
  ['sumo', t('Робо-сумо', 'Robot sumo')],
];

export const LAB_TASKS: LabTask[] = [
  ...BENCH.map(([id, title], i) => ({ key: `bench-${id}`, group: t('Верстак: схемы на Arduino', 'Workbench: Arduino circuits'), title: t(`Верстак ${i + 1}: ${title.ru}`, `Workbench ${i + 1}: ${title.en}`), mode: 'electronics' as VisualMode, tab: 'bench', item: id })),
  ...ORDERS.map(([id, title], i) => ({ key: `workshop-${id}`, group: t('Робо-мастерская: заказы', 'Robot workshop: orders'), title: t(`Заказ ${i + 1}: ${title.ru}`, `Order ${i + 1}: ${title.en}`), mode: 'electronics' as VisualMode, tab: 'game', item: id })),
  ...BLOCKS.map(([id, title]) => ({ key: `robot-${id}`, group: t('Робот: программа из блоков', 'Robot: block programs'), title: t(`Блоки: ${title.ru}`, `Blocks: ${title.en}`), mode: 'robotics' as VisualMode, tab: 'code', item: id })),
  ...PY.map(([id, title]) => ({ key: `robot-py-${id}`, group: t('Робот: код на Python', 'Robot: Python code'), title: t(`Python: ${title.ru}`, `Python: ${title.en}`), mode: 'robotics' as VisualMode, tab: 'py', item: id })),
  { key: 'parts-assembly-uno', group: t('Детали в 3D', 'Parts in 3D'), title: t('Собрать Arduino Uno', 'Assemble an Arduino Uno'), mode: 'electronics', tab: 'lesson', item: 'uno' },
  { key: 'parts-quiz-uno', group: t('Детали в 3D', 'Parts in 3D'), title: t('Викторина «Найди деталь»: Arduino Uno', 'Find-the-part quiz: Arduino Uno'), mode: 'electronics', tab: 'lesson', item: 'uno' },
  { key: 'electronics-guide', group: t('Детали в 3D', 'Parts in 3D'), title: t('Прочитать весь гайд по электронике', 'Read the whole electronics guide'), mode: 'electronics', tab: 'guide' },
];

export const isLabRef = (ref: string) => ref.startsWith('lab:');
export const labTask = (ref: string) => LAB_TASKS.find((x) => `lab:${x.key}` === ref);

/** where a lab should open: written before switching the page, read once by the lab */
const INTENT = 'lab-intent';
export function openLabTask(task: LabTask) {
  try {
    sessionStorage.setItem(INTENT, JSON.stringify({ mode: task.mode, tab: task.tab, item: task.item }));
  } catch {
    /* private mode: the lab just opens on its first tab */
  }
  window.dispatchEvent(new CustomEvent('open-mode', { detail: task.mode }));
}
/** the pending intent for this lab, if any; `consume` clears it */
export function readLabIntent(mode: VisualMode, consume = true): { tab?: string; item?: string } | null {
  try {
    const raw = sessionStorage.getItem(INTENT);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (v.mode !== mode) return null;
    if (consume) sessionStorage.removeItem(INTENT);
    return v;
  } catch {
    return null;
  }
}
