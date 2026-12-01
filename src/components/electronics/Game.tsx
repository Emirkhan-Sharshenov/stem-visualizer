import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@heroui/react';
import { AlertTriangle, ArrowLeft, Check, CircleX, Lock, Minus, Package, Plus, Sparkles, Star, Trash2, Wrench } from 'lucide-react';
import { progress } from '../../lib/progress';
import { readLabIntent } from '../../lib/labTasks';
import { BuyList, rowsFromBox } from './BuyList';
import { CATS, ITEMS, tx } from './data';
import { Box, CAP_NAMES, Cap, judge, ORDERS, SPECS, stars } from './gameData';
import type { Cat } from './types';

type Lang = 'ru' | 'en';

const readStars = (): Record<string, number> => {
  try {
    return JSON.parse(localStorage.getItem('workshop-stars') || '{}');
  } catch {
    return {};
  }
};
const saveStars = (s: Record<string, number>) => {
  try {
    localStorage.setItem('workshop-stars', JSON.stringify(s));
  } catch {
    /* private mode */
  }
};
const money = (x: number) => `$${(Math.round(x * 100) / 100).toFixed(x % 1 ? 2 : 0)}`;

const Stars: React.FC<{ n: number; size?: string }> = ({ n, size = 'w-4 h-4' }) => (
  <span className="inline-flex gap-0.5">
    {[1, 2, 3].map((k) => (
      <Star key={k} className={`${size} ${k <= n ? 'text-[#F5A524] fill-[#F5A524]' : 'text-ink-3'}`} />
    ))}
  </span>
);

const Meter: React.FC<{ label: string; used: number; cap: number; unit?: string }> = ({ label, used, cap, unit = '' }) => {
  const over = cap > 0 ? used > cap : used > 0;
  const k = cap > 0 ? Math.min(1, used / cap) : used > 0 ? 1 : 0;
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <div className="flex justify-between text-[11.5px] text-ink-2">
        <span className="truncate">{label}</span>
        <span className={`font-mono ${over ? 'text-[#E5484D]' : 'text-ink'}`}>
          {used}
          {cap > 0 ? ` / ${cap}` : ''} {unit}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-line overflow-hidden">
        <div className={`h-full rounded-full ${over ? 'bg-[#E5484D]' : 'bg-[#12A594]'}`} style={{ width: `${k * 100}%` }} />
      </div>
    </div>
  );
};

/** "Robot workshop": take a customer's order, fill a box with parts within budget, and test the device */
export const Game: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [scores, setScores] = useState(readStars);
  const [oid, setOid] = useState<string | null>(null);
  const [box, setBox] = useState<Box>({});
  const [shelf, setShelf] = useState<Cat>('boards');
  const [test, setTest] = useState<{ step: number; lines: { ok: boolean; text: string }[]; stars: number } | null>(null);
  const order = ORDERS.find((o) => o.id === oid);
  const free = oid === 'free';
  const v = useMemo(() => judge(box), [box]);
  const sc = order ? stars(order, v) : null;
  const name = (id: string) => tx(ITEMS.find((i) => i.id === id)!.title, lang);

  useEffect(() => {
    progress.recordLab('workshop');
    const it = readLabIntent('electronics');
    if (it?.tab === 'game' && it.item && ORDERS.some((o) => o.id === it.item)) setOid(it.item);
  }, []);
  // the test plays out line by line
  useEffect(() => {
    if (!test || test.step >= test.lines.length) return;
    const h = window.setTimeout(() => setTest((x) => (x ? { ...x, step: x.step + 1 } : x)), 550);
    return () => window.clearTimeout(h);
  }, [test]);

  const open = (id: string) => {
    setOid(id);
    setBox({});
    setTest(null);
    setShelf('boards');
  };
  const add = (id: string, d: number) => {
    setTest(null);
    setBox((b) => {
      const n = Math.max(0, Math.min(8, (b[id] ?? 0) + d));
      const next = { ...b, [id]: n };
      if (!n) delete next[id];
      return next;
    });
  };

  const runTest = () => {
    const lines: { ok: boolean; text: string }[] = [];
    if (order) {
      (Object.entries(order.needs) as [Cap, number][]).forEach(([c, n]) => {
        const have = v.caps.get(c) ?? 0;
        lines.push({ ok: have >= n, text: `${CAP_NAMES[c][lang]}${n > 1 ? ` × ${n}` : ''}${have >= n ? '' : L(` — не хватает (${have} из ${n})`, ` — missing (${have} of ${n})`)}` });
      });
    } else {
      [...v.caps.entries()].forEach(([c, n]) => lines.push({ ok: true, text: `${CAP_NAMES[c][lang]}${n > 1 ? ` × ${n}` : ''}` }));
    }
    v.errors.forEach((e) => lines.push({ ok: false, text: e[lang] }));
    const s = order ? stars(order, v).stars : v.errors.length ? 0 : 3;
    if (order && s > (scores[order.id] ?? 0)) {
      const next = { ...scores, [order.id]: s };
      setScores(next);
      saveStars(next);
      progress.recordLab(`workshop-${order.id}`);
      if (s === 3) progress.recordLab(`workshop3-${order.id}`);
    }
    setTest({ step: 0, lines, stars: s });
  };

  const total = Object.values(scores).reduce((a, b) => a + b, 0);

  /* ---------- the list of orders ---------- */
  if (!oid)
    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-line bg-surface p-4 flex flex-wrap items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#12A594]/15 flex items-center justify-center">
            <Wrench className="w-6 h-6 text-[#12A594]" />
          </div>
          <div className="flex-1 min-w-[220px]">
            <h3 className="font-serif text-xl text-ink">{L('Робо-мастерская', 'Robot workshop')}</h3>
            <p className="text-[13.5px] text-ink-2 leading-relaxed">
              {L('Ты — инженер. К тебе приходят заказчики. Подбери детали в коробку так, чтобы устройство работало и уложилось в бюджет: плате должно хватить выводов, моторам — драйвера и питания, а модулям — правильного напряжения.', 'You are the engineer. Customers come with orders. Pick parts for the box so the device works and fits the budget: the board needs enough pins, the motors a driver and power, the modules the right voltage.')}
            </p>
          </div>
          <div className="text-right">
            <div className="text-xs text-ink-3">{L('Звёзд', 'Stars')}</div>
            <div className="font-mono text-2xl text-ink">
              {total} / {ORDERS.length * 3}
            </div>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {ORDERS.map((o, i) => {
            const locked = i > 0 && !(scores[ORDERS[i - 1].id] > 0);
            return (
              <button
                key={o.id}
                type="button"
                disabled={locked}
                onClick={() => open(o.id)}
                className={`text-left rounded-xl border p-4 transition-colors ${locked ? 'border-line bg-muted opacity-60 cursor-not-allowed' : 'border-line bg-surface hover:border-[#12A594]'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-ink-3">{L('Заказ', 'Order')} {i + 1}</span>
                  {locked ? <Lock className="w-4 h-4 text-ink-3" /> : <Stars n={scores[o.id] ?? 0} />}
                </div>
                <div className="mt-1 font-serif text-lg text-ink leading-snug">{o.title[lang]}</div>
                <div className="text-xs text-ink-3">{o.client[lang]}</div>
                <p className="mt-2 text-[13px] text-ink-2 leading-relaxed">{o.story[lang]}</p>
                <div className="mt-2 text-xs text-ink-2">
                  {L('Бюджет', 'Budget')}: <b className="font-mono text-ink">{money(o.budget)}</b>
                </div>
              </button>
            );
          })}
          <button type="button" onClick={() => open('free')} className="text-left rounded-xl border border-dashed border-[#12A594] bg-[#12A594]/5 p-4 hover:bg-[#12A594]/10">
            <div className="flex items-center gap-2 text-[#12A594]">
              <Sparkles className="w-4 h-4" /> <span className="text-xs font-medium">{L('Без ограничений', 'No limits')}</span>
            </div>
            <div className="mt-1 font-serif text-lg text-ink">{L('Свой проект', 'Your own project')}</div>
            <p className="mt-2 text-[13px] text-ink-2 leading-relaxed">{L('Собери любое устройство из всех деталей — мастерская проверит, будет ли оно работать, и составит его паспорт.', 'Build any device from all the parts: the workshop checks whether it would work and writes its passport.')}</p>
          </button>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs font-medium text-accent">{L('Как играть', 'How to play')}</div>
          <ol className="mt-2 grid md:grid-cols-4 gap-3 text-[13px] text-ink-2 leading-relaxed">
            <li>
              <b className="text-ink">1.</b> {L('Прочитай заказ: что устройство должно уметь.', 'Read the order: what the device must do.')}
            </li>
            <li>
              <b className="text-ink">2.</b> {L('Бери детали с полки «+». Шкалы покажут выводы, ток и деньги.', 'Take parts off the shelf with “+”. The meters show pins, current and money.')}
            </li>
            <li>
              <b className="text-ink">3.</b> {L('Красные сообщения — устройство не заработает. Жёлтые — заработает, но с изъяном.', 'Red messages: the device will not work. Yellow: it works with a flaw.')}
            </li>
            <li>
              <b className="text-ink">4.</b> {L('«Испытать»: ★ — работает, ★★ — в бюджете, ★★★ — самое выгодное решение без изъянов.', '“Test”: ★ it works, ★★ within budget, ★★★ the cheapest flawless solution.')}
            </li>
          </ol>
          <p className="mt-3 border-t border-line pt-3 text-[13px] text-ink-2 leading-relaxed">
            🎓 {L('Выполни все 8 заказов и 9 миссий верстака — и в разделе «Прогресс» откроется именной сертификат «Основы робототехники».', 'Fill all 8 orders and the 9 workbench missions to unlock a named “Robotics basics” certificate in Progress.')}
          </p>
        </div>
      </div>
    );

  /* ---------- an order ---------- */
  const inBox = Object.keys(box);
  const catItems = ITEMS.filter((i) => i.cat === shelf && SPECS[i.id]);
  const B = v.board ? SPECS[v.board].board! : undefined;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="ghost" className="text-sm" onPress={() => setOid(null)}>
          <ArrowLeft className="w-4 h-4" /> {L('Все заказы', 'All orders')}
        </Button>
        {order && <Stars n={scores[order.id] ?? 0} />}
      </div>
      <div className="grid xl:grid-cols-[1fr_380px] gap-4 items-start">
        <div className="flex flex-col gap-4 min-w-0">
          {/* the order */}
          <div className="rounded-xl border border-line bg-surface p-4">
            {order ? (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-xl text-ink">{order.title[lang]}</h3>
                  <span className="text-xs text-ink-3">{order.client[lang]}</span>
                </div>
                <p className="mt-1 text-[14.5px] text-ink leading-relaxed">{order.story[lang]}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(Object.entries(order.needs) as [Cap, number][]).map(([c, n]) => {
                    const ok = (v.caps.get(c) ?? 0) >= n;
                    return (
                      <span key={c} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs ${ok ? 'border-[#12A594] bg-[#12A594]/10 text-ink' : 'border-line text-ink-2'}`}>
                        {ok ? <Check className="w-3 h-3 text-[#12A594]" /> : <span className="w-3 h-3 rounded-full border border-current" />}
                        {CAP_NAMES[c][lang]}
                        {n > 1 ? ` × ${n}` : ''}
                      </span>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-ink-3 leading-relaxed">
                  💡 {order.hint[lang]} {L(`Три звезды — решение за ${money(order.par)} без изъянов.`, `Three stars: a flawless solution for ${money(order.par)}.`)}
                </p>
              </>
            ) : (
              <>
                <h3 className="font-serif text-xl text-ink">{L('Свой проект', 'Your own project')}</h3>
                <p className="mt-1 text-[14px] text-ink-2 leading-relaxed">{L('Добавляй любые детали. Мастерская сразу говорит, чего не хватает, чтобы устройство заработало, а кнопка «Испытать» составит его паспорт.', 'Add any parts. The workshop tells you at once what is missing for the device to work, and “Test” writes its passport.')}</p>
              </>
            )}
          </div>

          {/* the shelf */}
          <div className="rounded-xl border border-line bg-surface p-3 flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              {CATS.map((c) => (
                <Button key={c.id} size="sm" variant={shelf === c.id ? 'primary' : 'outline'} className="text-xs" onPress={() => setShelf(c.id)}>
                  {c.name[lang]}
                </Button>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {catItems.map((it) => {
                const sp = SPECS[it.id];
                const n = box[it.id] ?? 0;
                return (
                  <div key={it.id} className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${n ? 'border-[#12A594] bg-[#12A594]/5' : 'border-line'}`}>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-medium text-ink truncate">{tx(it.title, lang)}</div>
                      <div className="text-[11.5px] text-ink-3 truncate">
                        {sp.board ? `${sp.board.dig} ${L('цифр.', 'dig.')} · ${sp.board.pwm} ${L('ШИМ', 'PWM')} · ${sp.board.ana} ${L('аналог.', 'analog')} · ${String(sp.board.logic).replace('.', lang === 'ru' ? ',' : '.')} ${L('В', 'V')}${sp.board.wifi ? ' · Wi-Fi' : ''}` : sp.caps.length ? sp.caps.map((c) => CAP_NAMES[c][lang]).join(', ') : sp.motor ? L('мотор, нужен драйвер', 'a motor, needs a driver') : sp.channels ? L(`драйвер на ${sp.channels} мотора`, `a driver for ${sp.channels} motors`) : ''}
                      </div>
                    </div>
                    <span className="font-mono text-[13px] text-ink shrink-0">{money(sp.price)}</span>
                    <div className="flex items-center shrink-0">
                      {n > 0 && (
                        <>
                          <Button size="sm" variant="ghost" isIconOnly className="w-7 min-w-7 h-7" aria-label={L('Убрать', 'Remove')} onPress={() => add(it.id, -1)}>
                            <Minus className="w-3.5 h-3.5" />
                          </Button>
                          <span className="font-mono text-sm w-4 text-center text-ink">{n}</span>
                        </>
                      )}
                      <Button size="sm" variant={n ? 'ghost' : 'outline'} isIconOnly className="w-7 min-w-7 h-7" aria-label={L('Добавить', 'Add')} onPress={() => add(it.id, 1)}>
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* the box */}
        <aside className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 xl:sticky xl:top-20">
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <Package className="w-4 h-4 text-[#12A594]" /> {L('Коробка', 'The box')}
            <span className="ml-auto font-mono">
              {money(v.cost)}
              {order ? <span className="text-ink-3"> / {money(order.budget)}</span> : null}
            </span>
          </div>
          {order && (
            <div className="h-2 rounded-full bg-line overflow-hidden">
              <div className={`h-full ${v.cost > order.budget ? 'bg-[#E5484D]' : 'bg-[#12A594]'}`} style={{ width: `${Math.min(100, (v.cost / order.budget) * 100)}%` }} />
            </div>
          )}
          {inBox.length === 0 ? (
            <p className="text-xs text-ink-3">{L('Пусто. Начни с платы — это мозг устройства.', 'Empty. Start with a board: it is the device’s brain.')}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {inBox.map((id) => (
                <li key={id} className="flex items-center gap-2 text-[13px] text-ink">
                  <span className="font-mono text-ink-3 w-6">{box[id]}×</span>
                  <span className="flex-1 min-w-0 truncate">{name(id)}</span>
                  <span className="font-mono text-ink-2">{money(SPECS[id].price * box[id])}</span>
                  <button type="button" aria-label={L('Убрать', 'Remove')} className="text-ink-3 hover:text-ink" onClick={() => add(id, -box[id])}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-line pt-3 grid grid-cols-2 gap-x-3 gap-y-2">
            <Meter label={L('Цифровые выводы', 'Digital pins')} used={v.pins.dig + v.pins.pwm} cap={v.pins.capDig} />
            <Meter label={L('ШИМ', 'PWM')} used={v.pins.pwm} cap={v.pins.capPwm} />
            <Meter label={L('Аналоговые', 'Analog')} used={v.pins.ana} cap={v.pins.capAna} />
            <Meter label={L('Ток от 5V', '5V current')} used={v.ma} cap={B ? B.ma5v : 0} unit={L('мА', 'mA')} />
          </div>
          {B && (
            <div className="text-xs text-ink-2">
              {L('Логика платы', 'Board logic')}: <b className="text-ink">{String(B.logic).replace('.', lang === 'ru' ? ',' : '.')} {L('В', 'V')}</b>
            </div>
          )}
          {(v.errors.length > 0 || v.warnings.length > 0) && (
            <div className="border-t border-line pt-3 flex flex-col gap-1.5">
              {v.errors.map((e, i) => (
                <div key={`e${i}`} className="flex gap-2 text-[12.5px] leading-snug text-ink">
                  <CircleX className="w-4 h-4 text-[#E5484D] shrink-0" />
                  {e[lang]}
                </div>
              ))}
              {v.warnings.map((e, i) => (
                <div key={`w${i}`} className="flex gap-2 text-[12.5px] leading-snug text-ink">
                  <AlertTriangle className="w-4 h-4 text-[#F5A524] shrink-0" />
                  {e[lang]}
                </div>
              ))}
            </div>
          )}
          <Button className="text-sm font-medium" isDisabled={!inBox.length} onPress={runTest}>
            <Wrench className="w-4 h-4" /> {free ? L('Испытать и составить паспорт', 'Test and write the passport') : L('Собрать и испытать', 'Build and test')}
          </Button>
          {test && test.step >= test.lines.length && test.stars > 0 && <BuyList lang={lang} rows={rowsFromBox(box, lang)} />}
          {test && (
            <div className="rounded-xl border border-line bg-muted p-3 flex flex-col gap-1.5">
              <div className="text-xs font-medium text-ink-2">{free ? L('Паспорт устройства', 'Device passport') : L('Испытание', 'Test run')}</div>
              {test.lines.slice(0, test.step).map((l, i) => (
                <div key={i} className="flex gap-2 text-[13px] leading-snug text-ink">
                  {l.ok ? <Check className="w-4 h-4 text-[#12A594] shrink-0" /> : <CircleX className="w-4 h-4 text-[#E5484D] shrink-0" />}
                  {l.text}
                </div>
              ))}
              {test.step >= test.lines.length && (
                <div className="mt-1 border-t border-line pt-2 flex flex-col items-center gap-1 text-center">
                  {!free && <Stars n={test.stars} size="w-6 h-6" />}
                  <div className="text-[14px] font-medium text-ink">
                    {test.stars === 0
                      ? L('Устройство не заработало. Исправь красные пункты.', 'The device did not work. Fix the red items.')
                      : free
                        ? L(`Работает! Стоимость ${money(v.cost)}.`, `It works! Cost ${money(v.cost)}.`)
                        : test.stars === 3
                          ? L('Идеально: работает, дёшево и без изъянов!', 'Perfect: it works, it is cheap and flawless!')
                          : test.stars === 2
                            ? L(`Работает и в бюджете. Можно дешевле или без изъянов — до ${money(order!.par)}.`, `Works and fits the budget. It can be cheaper or flawless, down to ${money(order!.par)}.`)
                            : L('Работает, но дороже бюджета. Поищи детали подешевле.', 'It works but costs more than the budget. Look for cheaper parts.')}
                  </div>
                  {sc && test.stars > 0 && ORDERS.findIndex((o) => o.id === oid) < ORDERS.length - 1 && (
                    <Button size="sm" className="mt-1" onPress={() => open(ORDERS[ORDERS.findIndex((o) => o.id === oid) + 1].id)}>
                      {L('Следующий заказ →', 'Next order →')}
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default Game;
