import React, { useState } from 'react';
import { Button } from '@heroui/react';
import { AlertTriangle, Check, Copy, Lightbulb, Sparkles, ThumbsUp } from 'lucide-react';
import { PIN_COLORS, PIN_KIND_NAMES } from './build';
import { tx, unit } from './data';
import type { Item, PinKind } from './types';

type Lang = 'ru' | 'en';

const H: React.FC<{ n: string; title: string; sub?: string }> = ({ n, title, sub }) => (
  <div className="flex items-baseline gap-3">
    <span className="font-mono text-xs text-[#12A594]">{n}</span>
    <div>
      <h3 className="font-serif text-xl text-ink leading-tight">{title}</h3>
      {sub && <p className="text-[13px] text-ink-2 mt-0.5">{sub}</p>}
    </div>
  </div>
);

/** Everything to know about one component, under its 3D model */
export const Lesson: React.FC<{ item: Item; lang: Lang; parts: { n: number; name: string; note: string }[]; part: number | null; setPart: (n: number) => void }> = ({ item, lang, parts, part, setPart }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [copied, setCopied] = useState(false);
  const kinds = Array.from(new Set(item.model.headers.flatMap((h) => [...h.pins, ...(h.row2 ?? [])].map((p) => p[1])))) as PinKind[];
  const copy = () => {
    navigator.clipboard?.writeText(item.code.src[lang]).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <div className="flex flex-col gap-8">
      {/* in short */}
      <section className="grid lg:grid-cols-[1fr_1fr] gap-5">
        <div className="flex flex-col gap-3">
          <H n="01" title={L('Коротко', 'In short')} sub={`${item.brand} · ${item.year}`} />
          <p className="text-[15px] leading-relaxed text-ink">{item.short[lang]}</p>
        </div>
        <div className="grid grid-cols-3 gap-2 self-start">
          {item.stats.map(([k, v], i) => (
            <div key={i} className="rounded-xl border border-line bg-surface px-3 py-2.5 min-w-0">
              <div className="text-[11px] uppercase tracking-wide text-ink-3 truncate">{k[lang]}</div>
              <div className="font-mono text-[15px] text-ink truncate">{unit(v, lang)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* specs + parts */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="flex flex-col gap-3">
          <H n="02" title={L('Характеристики', 'Specs')} sub={L('Паспорт детали простыми словами', 'The data sheet in plain words')} />
          <dl className="rounded-xl border border-line bg-surface divide-y divide-line">
            {item.specs.map(([k, v], i) => (
              <div key={i} className="grid grid-cols-[42%_1fr] gap-3 px-3.5 py-2 text-[13.5px]">
                <dt className="text-ink-2">{k[lang]}</dt>
                <dd className="text-ink">{v[lang]}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col gap-3">
          <H n="03" title={L('Из чего состоит', 'What is on it')} sub={L(`${parts.length} частей с номерами, как на модели. Нажми — камера подлетит.`, `${parts.length} numbered parts, as on the model. Tap one and the camera flies there.`)} />
          <ol className="flex flex-col gap-1.5">
            {parts.map((p) => (
              <li key={p.n}>
                <button
                  type="button"
                  onClick={() => setPart(p.n)}
                  className={`w-full text-left flex gap-3 rounded-xl border px-3 py-2 transition-colors ${part === p.n ? 'border-[#12A594] bg-[#12A594]/10' : 'border-line bg-surface hover:bg-muted'}`}
                >
                  <span className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-[#12A594] text-white text-xs font-semibold flex items-center justify-center">{p.n}</span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-medium text-ink">{p.name}</span>
                    {part === p.n && <span className="block mt-0.5 text-[13px] leading-relaxed text-ink-2">{p.note}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* strengths and pitfalls */}
      <section className="flex flex-col gap-3">
        <H n="04" title={L('Сильные стороны и подводные камни', 'Strengths and pitfalls')} />
        <div className="grid md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#30A46C]">
              <ThumbsUp className="w-3.5 h-3.5" /> {L('Сильные стороны', 'Strengths')}
            </div>
            <ul className="mt-2 flex flex-col gap-1.5 text-[14px] text-ink">
              {item.strengths.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <Check className="w-4 h-4 mt-0.5 text-[#30A46C] shrink-0" />
                  {s[lang]}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#E5484D]">
              <AlertTriangle className="w-3.5 h-3.5" /> {L('Осторожно', 'Watch out')}
            </div>
            <ul className="mt-2 flex flex-col gap-1.5 text-[14px] text-ink">
              {item.pitfalls.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#E5484D] shrink-0" />
                  {s[lang]}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* pins */}
      <section className="flex flex-col gap-3">
        <H n="05" title={L('Выводы', 'Pins')} sub={L('Наведи на любой вывод 3D-модели — увидишь имя и назначение. Кнопка «Выводы» раскрасит их по типам.', 'Hover any pin on the 3D model to see its name and job. The “Pins” button colours them by kind.')} />
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {item.pinNotes.map((p, i) => (
            <div key={i} className="rounded-xl border border-line bg-surface p-4">
              <div className="text-[14px] font-medium text-ink">{p.title[lang]}</div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{p.text[lang]}</p>
            </div>
          ))}
        </div>
        {kinds.length > 0 && (
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {kinds.map((k) => (
              <span key={k} className="flex items-center gap-1.5 text-xs text-ink-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: `#${PIN_COLORS[k].toString(16).padStart(6, '0')}` }} />
                {PIN_KIND_NAMES[k][lang]}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* code */}
      <section className="flex flex-col gap-3">
        <H n="06" title={L('Первый код', 'First code')} sub={L('Скопируй, загрузи и проверь, что всё работает.', 'Copy it, upload it and check that it works.')} />
        <div className="rounded-xl border border-line overflow-hidden">
          <div className="flex items-center justify-between gap-3 bg-[#14161C] px-3.5 py-2">
            <span className="text-[13px] text-[#D5D7DD] truncate">{item.code.title[lang]}</span>
            <span className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-[11px] text-[#5EEAD4]">{item.code.lang}</span>
              <Button size="sm" variant="ghost" className="text-xs text-[#D5D7DD]" onPress={copy}>
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copied ? L('Скопировано', 'Copied') : L('Копировать', 'Copy')}
              </Button>
            </span>
          </div>
          <pre translate="no" data-no-ky className="bg-[#0E1016] p-4 overflow-x-auto font-mono text-[12.5px] leading-[19px] text-[#E6E9F2] whitespace-pre">
            {item.code.src[lang]}
          </pre>
        </div>
      </section>

      {/* ideas and facts */}
      <section className="grid md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-3">
          <H n="07" title={L('Для каких проектов', 'Project ideas')} />
          <ul className="flex flex-col gap-1.5">
            {item.ideas.map((s, i) => (
              <li key={i} className="flex gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14px] text-ink">
                <Lightbulb className="w-4 h-4 mt-0.5 text-[#F5A524] shrink-0" />
                {s[lang]}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3">
          <H n="08" title={L('Интересно', 'Did you know')} />
          <ul className="flex flex-col gap-1.5">
            {item.facts.map((s, i) => (
              <li key={i} className="flex gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14px] leading-relaxed text-ink">
                <Sparkles className="w-4 h-4 mt-0.5 text-[#A35BE0] shrink-0" />
                {s[lang]}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <span className="sr-only">{tx(item.title, lang)}</span>
    </div>
  );
};
