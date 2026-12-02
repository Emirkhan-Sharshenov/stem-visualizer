import React, { useState } from 'react';
import { Button } from '@heroui/react';
import { Copy, Download, ShoppingCart } from 'lucide-react';
import { ITEMS, tx } from './data';
import { SPECS } from './gameData';
import type { CompType } from './bench';

type Lang = 'ru' | 'en';
type Row = { name: string; qty: number; price: number; note?: string };

/** parts of the bench that have no card in the handbook: their name and a typical price */
const EXTRA: Record<string, { ru: string; en: string; price: number }> = {
  button: { ru: 'Тактовая кнопка', en: 'Push button', price: 0.05 },
  joy: { ru: 'Модуль джойстика KY-023', en: 'KY-023 joystick module', price: 1 },
  rgb: { ru: 'RGB-светодиод (общий катод) + 3 резистора 220 Ом', en: 'RGB LED (common cathode) + 3 × 220 Ω resistors', price: 0.15 },
  driver9110: { ru: 'Драйвер мотора L9110S', en: 'L9110S motor driver', price: 1 },
  breadboard: { ru: 'Макетная плата на 400 точек', en: '400-point breadboard', price: 1.5 },
  jumpers: { ru: 'Провода-перемычки (40 шт.)', en: 'Jumper wires (40 pcs)', price: 1.5 },
  usb: { ru: 'USB-кабель для платы', en: 'USB cable for the board', price: 1 },
  stepper: { ru: 'Шаговый мотор 28BYJ-48 с драйвером ULN2003', en: '28BYJ-48 stepper with a ULN2003 driver', price: 2 },
  oled: { ru: 'OLED-дисплей 0,96″ 128×64 (I²C)', en: '0.96″ 128×64 OLED display (I²C)', price: 2.5 },
  neo: { ru: 'Лента WS2812 (NeoPixel), 8 светодиодов', en: 'WS2812 (NeoPixel) strip, 8 LEDs', price: 1.5 },
  ir: { ru: 'ИК-приёмник VS1838B с пультом', en: 'VS1838B IR receiver with a remote', price: 1 },
  mpu: { ru: 'Гироскоп-акселерометр MPU-6050 (GY-521)', en: 'MPU-6050 gyro and accelerometer (GY-521)', price: 1.5 },
};
/** a workbench part → the handbook item it is */
const BENCH_ITEM: Partial<Record<CompType, string>> = { led: 'led', pot: 'pot', ldr: 'ldr', pir: 'pir', dht: 'dht11', sonar: 'hcsr04', servo: 'sg90', buzzer: 'buzzer', motor: 'ttmotor', relay: 'relay', lcd: 'lcd1602' };
const BOARD_ITEM: Record<string, string> = { uno: 'uno', nano: 'nano', esp32: 'esp32' };

const itemRow = (id: string, qty: number, lang: Lang): Row => {
  const it = ITEMS.find((i) => i.id === id);
  return { name: it ? tx(it.title, lang) : id, qty, price: SPECS[id]?.price ?? 0 };
};
const extraRow = (id: string, qty: number, lang: Lang): Row => ({ name: EXTRA[id][lang], qty, price: EXTRA[id].price });

/** the shopping list for a box of parts from the workshop game */
export const rowsFromBox = (box: Record<string, number>, lang: Lang): Row[] => {
  const rows = Object.entries(box)
    .filter(([, n]) => n > 0)
    .map(([id, n]) => itemRow(id, n, lang));
  rows.push(extraRow('breadboard', 1, lang), extraRow('jumpers', 1, lang), extraRow('usb', 1, lang));
  return rows;
};

/** the shopping list for a circuit on the workbench */
export const rowsFromBench = (board: string, types: CompType[], lang: Lang): Row[] => {
  const count = new Map<string, number>();
  types.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1));
  const rows: Row[] = [itemRow(BOARD_ITEM[board] ?? 'uno', 1, lang)];
  count.forEach((n, t) => {
    const id = BENCH_ITEM[t as CompType];
    if (id) rows.push(itemRow(id, n, lang));
    else if (EXTRA[t]) rows.push(extraRow(t, n, lang));
    if (t === 'motor') rows.push(extraRow('driver9110', n, lang));
  });
  rows.push(extraRow('breadboard', 1, lang), extraRow('jumpers', 1, lang), extraRow('usb', 1, lang));
  return rows;
};

const money = (x: number) => `$${x.toFixed(2)}`;

export const BuyList: React.FC<{ lang: Lang; rows: Row[]; title?: string }> = ({ lang, rows, title }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [done, setDone] = useState('');
  const total = rows.reduce((a, r) => a + r.qty * r.price, 0);
  const text = [title ?? L('Список деталей', 'Parts list'), ...rows.map((r) => `${r.qty} × ${r.name} — ≈ ${money(r.qty * r.price)}`), `${L('Итого', 'Total')}: ≈ ${money(total)}`, 'stem-visualizer.pages.dev'].join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(L('Скопировано', 'Copied'));
      window.setTimeout(() => setDone(''), 1500);
    } catch {
      /* no clipboard */
    }
  };
  const csv = () => {
    const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const body = [[L('Деталь', 'Part'), L('Кол-во', 'Qty'), L('Цена, $', 'Price, $'), L('Сумма, $', 'Sum, $')].map(q).join(','), ...rows.map((r) => [q(r.name), r.qty, r.price.toFixed(2), (r.qty * r.price).toFixed(2)].join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob(['﻿' + body], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = L('детали-робота.csv', 'robot-parts.csv');
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };
  return (
    <div className="rounded-xl border border-line bg-surface p-3 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-sm font-medium text-ink">
        <ShoppingCart className="w-4 h-4 text-[#12A594]" /> {title ?? L('Что купить, чтобы собрать по-настоящему', 'What to buy to build it for real')}
      </div>
      <ul className="flex flex-col gap-0.5 text-[13px]">
        {rows.map((r, i) => (
          <li key={i} className="flex gap-2">
            <span className="w-7 font-mono text-ink-3">{r.qty}×</span>
            <span className="flex-1 min-w-0 text-ink">{r.name}</span>
            <span className="font-mono text-ink-2">≈ {money(r.qty * r.price)}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between border-t border-line pt-2 text-sm">
        <span className="text-ink-2">{L('Итого примерно', 'About')}</span>
        <b className="font-mono text-ink">{money(total)}</b>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" variant="outline" className="text-xs" onPress={copy}>
          <Copy className="w-3.5 h-3.5" /> {done || L('Копировать список', 'Copy the list')}
        </Button>
        <Button size="sm" variant="ghost" className="text-xs" onPress={csv}>
          <Download className="w-3.5 h-3.5" /> CSV
        </Button>
      </div>
      <p className="text-[11.5px] text-ink-3 leading-snug">{L('Цены — типичные для маркетплейсов и радиорынков; в магазинах Бишкека могут отличаться. Для учебных роботов удобно брать готовый набор «Arduino starter kit».', 'Prices are typical for marketplaces and electronics markets and may differ in local shops. A ready-made “Arduino starter kit” is handy for classroom robots.')}</p>
    </div>
  );
};

export default BuyList;
