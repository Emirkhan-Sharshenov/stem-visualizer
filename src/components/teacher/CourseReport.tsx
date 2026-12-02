import React from 'react';
import { Button } from '@heroui/react';
import { Download } from 'lucide-react';
import { COURSE, Lesson, lessonRefs } from '../../lib/roboCourse';
import type { Student } from '../../lib/classes';
import type { Progress } from '../../lib/progress';

type Lang = 'ru' | 'en';

/** how much of a lesson a student has done: the textbook topic (its quiz) and every lab task */
function lessonDone(p: Progress | null | undefined, l: Lesson) {
  const refs = lessonRefs(l);
  if (!p) return { done: 0, total: refs.length };
  const done = refs.filter((r) => (r.startsWith('lab:') ? (p.labs?.[r.slice(4)] ?? 0) > 0 : !!p.completed?.[r])).length;
  return { done, total: refs.length };
}
/** the mark by the course criteria: everything → 5, two thirds → 4, a third → 3 */
const mark = (done: number, total: number): number | null => (done === 0 ? null : done >= total ? 5 : done / total >= 2 / 3 ? 4 : done / total >= 1 / 3 ? 3 : 2);
const TONE: Record<number, string> = { 5: '#12A594', 4: '#3E63DD', 3: '#F5A524', 2: '#E5484D' };

export const CourseReport: React.FC<{ lang: Lang; className: string; students: Student[] }> = ({ lang, className, students }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const rows = students.map((s) => {
    const cells = COURSE.map((l) => lessonDone(s.progress, l));
    const marks = cells.map((c) => mark(c.done, c.total));
    const got = marks.filter((m): m is number => m !== null);
    return { s, cells, marks, avg: got.length ? got.reduce((a, b) => a + b, 0) / got.length : null, lessons: cells.filter((c) => c.done === c.total).length };
  });

  const exportCsv = () => {
    // Excel in Russian opens ';' tables with a BOM as UTF-8 columns
    const q = (x: string) => `"${x.replace(/"/g, '""')}"`;
    const head = [L('Ученик', 'Student'), ...COURSE.map((l) => `${L('Урок', 'Lesson')} ${l.n}. ${l.title[lang]}`), L('Уроков пройдено', 'Lessons done'), L('Средний балл', 'Average mark')];
    const lines = [head.map(q).join(';')];
    rows.forEach((r) =>
      lines.push([q(r.s.name || '—'), ...r.marks.map((m, i) => (m ? `${m} (${r.cells[i].done}/${r.cells[i].total})` : '')), String(r.lessons), r.avg ? r.avg.toFixed(1).replace('.', lang === 'ru' ? ',' : '.') : ''].join(';')),
    );
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${className} — ${L('робототехника', 'robotics')}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-ink-2 mr-auto max-w-2xl">
          {L('Оценки по критериям курса «Основы робототехники»: всё задания урока — «5», две трети — «4», треть — «3». В скобках — сколько заданий урока сделано. Тема считается, когда ученик сдал её тест.', 'Marks by the “Robotics basics” course criteria: all of a lesson’s tasks give 5, two thirds 4, a third 3. In brackets: how many of the lesson’s tasks are done. A topic counts once its quiz is passed.')}
        </p>
        <Button size="sm" variant="outline" className="text-xs" isDisabled={!rows.length} onPress={exportCsv}>
          <Download className="w-3.5 h-3.5" /> {L('Скачать для Excel', 'Download for Excel')}
        </Button>
      </div>
      {rows.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface p-6 text-sm text-ink-2">{L('В классе пока нет учеников.', 'No students in the class yet.')}</div>
      ) : (
        <div className="rounded-xl border border-line bg-surface overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-ink-3 border-b border-line">
                <th className="text-left font-medium px-3 py-2 sticky left-0 bg-surface">{L('Ученик', 'Student')}</th>
                {COURSE.map((l) => (
                  <th key={l.n} className="font-medium px-2 py-2 text-center" title={l.title[lang]}>
                    {l.n}
                  </th>
                ))}
                <th className="font-medium px-3 py-2 text-center">{L('Уроки', 'Lessons')}</th>
                <th className="font-medium px-3 py-2 text-center">{L('Средний', 'Average')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.s.id} className="border-b border-line last:border-0">
                  <td className="px-3 py-2 text-ink whitespace-nowrap sticky left-0 bg-surface">{r.s.name || '—'}</td>
                  {r.marks.map((m, i) => (
                    <td key={i} className="px-2 py-2 text-center" title={`${COURSE[i].title[lang]}: ${r.cells[i].done}/${r.cells[i].total}`}>
                      {m ? (
                        <span className="inline-grid place-items-center w-8 h-8 rounded-lg font-semibold text-white" style={{ background: TONE[m] }}>
                          {m}
                        </span>
                      ) : (
                        <span className="text-ink-3">·</span>
                      )}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-center font-mono text-ink">
                    {r.lessons}/{COURSE.length}
                  </td>
                  <td className="px-3 py-2 text-center font-mono text-ink">{r.avg ? r.avg.toFixed(1).replace('.', lang === 'ru' ? ',' : '.') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-3">
        {COURSE.map((l) => (
          <span key={l.n}>
            {l.n} — {l.title[lang]}
          </span>
        ))}
      </div>
    </div>
  );
};

export default CourseReport;
