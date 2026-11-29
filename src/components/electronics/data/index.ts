import type { Cat, Item, T2 } from '../types';
import { BOARDS } from './boards';
import { SENSORS } from './sensors';
import { MOTION } from './motion';
import { POWER } from './power';
import { OUTPUT } from './output';

const t = (ru: string, en: string): T2 => ({ ru, en });

export const ITEMS: Item[] = [...BOARDS, ...SENSORS, ...MOTION, ...POWER, ...OUTPUT];

export const CATS: { id: Cat; name: T2; hint: T2; cols: T2[] }[] = [
  {
    id: 'boards',
    name: t('Платы', 'Boards'),
    hint: t('Мозг робота: выполняет программу и управляет всем остальным', 'The robot’s brain: it runs the program and drives everything else'),
    cols: [t('Микроконтроллер', 'MCU'), t('Частота', 'Clock'), t('Флеш', 'Flash'), t('ОЗУ', 'RAM'), t('Выводы', 'GPIO'), t('Аналог', 'Analog in'), t('Связь', 'Wireless'), t('Логика', 'Logic'), t('Цена', 'Price')],
  },
  {
    id: 'sensors',
    name: t('Датчики', 'Sensors'),
    hint: t('Органы чувств: расстояние, свет, наклон, тепло', 'The senses: distance, light, tilt, warmth'),
    cols: [t('Что измеряет', 'Measures'), t('Диапазон', 'Range'), t('Подключение', 'Interface'), t('Питание', 'Supply'), t('Точность', 'Accuracy'), t('Цена', 'Price')],
  },
  {
    id: 'motion',
    name: t('Моторы', 'Motors'),
    hint: t('Мышцы: крутят колёса и двигают суставы', 'The muscles: they turn wheels and move joints'),
    cols: [t('Тип', 'Type'), t('Напряжение', 'Voltage'), t('Скорость', 'Speed'), t('Момент', 'Torque'), t('Управление', 'Control'), t('Цена', 'Price')],
  },
  {
    id: 'power',
    name: t('Драйверы и питание', 'Drivers and power'),
    hint: t('Энергия и силовые ключи между платой и моторами', 'Energy and the power switches between the board and the motors'),
    cols: [t('Роль', 'Role'), t('Питание', 'Supply'), t('Ток', 'Current'), t('Особенность', 'Note'), t('Цена', 'Price')],
  },
  {
    id: 'output',
    name: t('Вывод и связь', 'Output and comms'),
    hint: t('Свет, звук, экраны и радио: как робот общается с людьми', 'Light, sound, screens and radio: how a robot talks to people'),
    cols: [t('Что делает', 'Does'), t('Подключение', 'Interface'), t('Питание', 'Supply'), t('Размер / дальность', 'Size / range'), t('Цена', 'Price')],
  },
];

export const LEVELS: Record<number, T2> = { 1: t('Новичок', 'Beginner'), 2: t('Средний', 'Intermediate'), 3: t('Продвинутый', 'Advanced') };

export const tx = (v: string | T2, lang: 'ru' | 'en') => (typeof v === 'string' ? v : v[lang]);

/** numbers with units are written in Russian in the data; in English the units and decimal commas change */
export function unit(s: string, lang: 'ru' | 'en') {
  if (lang === 'ru') return s.replace(/(\d)\.(\d)/g, '$1,$2');
  return s
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/ГГц/g, 'GHz')
    .replace(/МГц/g, 'MHz')
    .replace(/кГц/g, 'kHz')
    .replace(/КБ/g, 'KB')
    .replace(/МБ/g, 'MB')
    .replace(/ГБ/g, 'GB')
    .replace(/МОм/g, 'MΩ')
    .replace(/кОм/g, 'kΩ')
    .replace(/Ом/g, 'Ω')
    .replace(/мА·ч/g, 'mAh')
    .replace(/мА/g, 'mA')
    .replace(/кг·см/g, 'kg·cm')
    .replace(/об\/мин/g, 'rpm')
    .replace(/мкс/g, 'µs')
    .replace(/мм/g, 'mm')
    .replace(/см/g, 'cm')
    .replace(/дБ/g, 'dB')
    .replace(/нм/g, 'nm')
    .replace(/до /g, 'up to ')
    .replace(/(\d) м(?=$|[\s,)])/g, '$1 m')
    .replace(/с\/60°/g, 's/60°')
    .replace(/раз\/с/g, '/s')
    .replace(/(\d) с$/g, '$1 s')
    .replace(/(\d) г$/g, '$1 g')
    .replace(/(\d) ч$/g, '$1 h')
    .replace(/ В(?=$|[\s,)])/g, ' V')
    .replace(/ А(?=$|[\s,)])/g, ' A')
    .replace(/длинная/g, 'long')
    .replace(/линейный/g, 'linear');
}
