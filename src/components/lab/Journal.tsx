import { Button } from '@heroui/react';
import React, { useState } from 'react';
import { Download, Plus, Trash2, X } from 'lucide-react';
import { Choice } from '../ui/Choice';
import { MiniPlot } from './MiniPlot';

/** one quantity on the lab's display right now */
export interface Quantity {
  label: string;
  value: string;
}

/** the number in a reading such as «−13,2 °C», «10^-3.0», «35 ± 2,5 мл»; NaN if there is none */
export function readNumber(value: string): number {
  const s = value.replace(/−/g, '-').replace(/(\d)[\s\u00a0\u202f](?=\d{3}(\D|$))/g, '$1').replace(/(\d),(\d)/g, '$1.$2');
  const pow = s.match(/^10\^\(?(-?[\d.]+)/);
  if (pow) return 10 ** Number(pow[1]);
  const x = s.match(/-?\d+(\.\d+)?(e[+-]?\d+)?/i);
  return x ? Number(x[0]) : NaN;
}

const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;

/**
 * A lab journal: each press of the button writes down every reading, the rows make a graph of any quantity
 * against any other, and the table can be saved for a spreadsheet.
 */
export const Journal: React.FC<{ lang: 'ru' | 'en'; name: string; read: () => Quantity[] }> = ({ lang, name, read }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [rows, setRows] = useState<{ id: number; q: Quantity[] }[]>([]);
  const [axes, setAxes] = useState<{ x: string; y: string }>({ x: '', y: '' });
  const cols = [...new Set(rows.flatMap((r) => r.q.map((x) => x.label)))];
  const get = (r: { q: Quantity[] }, label: string) => r.q.find((x) => x.label === label)?.value ?? '';
  const numeric = cols.filter((c) => rows.some((r) => Number.isFinite(readNumber(get(r, c)))));
  // by default: the first thing that changes against the last thing that changes
  const varied = numeric.filter((c) => new Set(rows.map((r) => get(r, c))).size > 1);
  const x = numeric.includes(axes.x) ? axes.x : (varied[0] ?? numeric[0]);
  const y = numeric.includes(axes.y) ? axes.y : (varied[varied.length - 1] ?? numeric[numeric.length - 1]);
  const points = rows.map((r) => [readNumber(get(r, x ?? '')), readNumber(get(r, y ?? ''))] as [number, number]);

  const save = () => {
    const csv = '\ufeff' + [cols, ...rows.map((r) => cols.map((c) => get(r, c)))].map((r) => r.map(cell).join(';')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `${name}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 flex flex-col gap-3" aria-label={L('Журнал измерений', 'Measurement journal')}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold text-ink mr-auto">{L('Журнал измерений', 'Measurement journal')}</h3>
        <Button size="sm" onPress={() => setRows((r) => [...r, { id: (r[r.length - 1]?.id ?? 0) + 1, q: read() }].slice(-40))}>
          <Plus className="w-4 h-4" strokeWidth={2} />
          {L('Записать показания', 'Write down readings')}
        </Button>
        {rows.length > 0 && (
          <>
            <Button size="sm" variant="outline" onPress={save}>
              <Download className="w-4 h-4" strokeWidth={1.75} />
              {L('Скачать таблицу', 'Save table')}
            </Button>
            <Button size="sm" variant="ghost" isIconOnly aria-label={L('Очистить журнал', 'Clear the journal')} onPress={() => setRows([])}>
              <Trash2 className="w-4 h-4" strokeWidth={1.75} />
            </Button>
          </>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="text-sm leading-relaxed text-ink-2">{L('Меняй одну величину за раз и после каждого изменения записывай показания. Из трёх и более строк получится график.', 'Change one quantity at a time and write down the readings after each change. Three or more rows make a graph.')}</p>
      ) : (
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-left text-xs text-ink-2">
                <th className="py-1.5 pr-3 font-medium">№</th>
                {cols.map((c) => (
                  <th key={c} className="py-1.5 pr-4 font-medium whitespace-nowrap">
                    {c}
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="py-1.5 pr-3 text-ink-3 font-mono">{i + 1}</td>
                  {cols.map((c) => (
                    <td key={c} className="py-1.5 pr-4 font-mono text-ink whitespace-nowrap">
                      {get(r, c) || '—'}
                    </td>
                  ))}
                  <td className="py-0.5 text-right">
                    <Button size="sm" variant="ghost" isIconOnly aria-label={L('Удалить строку', 'Delete row')} onPress={() => setRows((s) => s.filter((q) => q.id !== r.id))}>
                      <X className="w-3.5 h-3.5" strokeWidth={2} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length >= 3 && numeric.length >= 2 && x && y && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Choice label={L('По горизонтали', 'Horizontal')} className="min-w-44" value={x} onChange={(v) => setAxes((s) => ({ ...s, x: v }))} options={numeric.map((c) => ({ value: c, label: c }))} />
            <Choice label={L('По вертикали', 'Vertical')} className="min-w-44" value={y} onChange={(v) => setAxes((s) => ({ ...s, y: v }))} options={numeric.map((c) => ({ value: c, label: c }))} />
          </div>
          <MiniPlot lang={lang} points={points} line={false} xLabel={x} yLabel={y} />
        </div>
      )}
    </section>
  );
};
