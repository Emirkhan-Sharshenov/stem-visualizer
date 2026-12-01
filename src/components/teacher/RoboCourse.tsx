import React, { useState } from 'react';
import { Button, Input } from '@heroui/react';
import { Check, ChevronDown, Loader2, Printer } from 'lucide-react';
import { COURSE, COURSE_TASKS, Lesson, lessonRefs } from '../../lib/roboCourse';
import { labTask } from '../../lib/labTasks';
import { topicById } from '../../data/curriculum';
import { addAssignment, classErrorText } from '../../lib/classes';

type Lang = 'ru' | 'en';

const refTitle = (ref: string, lang: Lang) => labTask(ref)?.title[lang] ?? topicById(ref)?.title[lang] ?? ref;

/** one lesson: the plan, the practice, the marks and the homework */
export const LessonCard: React.FC<{ lang: Lang; l: Lesson; open: boolean; onToggle: () => void }> = ({ lang, l, open, onToggle }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  return (
    <div className="rounded-xl border border-line bg-surface break-inside-avoid">
      <button type="button" onClick={onToggle} className="w-full flex items-center gap-3 px-4 py-3 text-left cursor-pointer">
        <span className="w-8 h-8 shrink-0 rounded-full bg-[#12A594]/12 text-[#0B7A6C] text-sm font-semibold grid place-items-center">{l.n}</span>
        <span className="flex-1 min-w-0">
          <span className="block text-[15px] font-medium text-ink">{l.title[lang]}</span>
          <span className="block text-xs text-ink-3 truncate">{l.goal[lang]}</span>
        </span>
        <ChevronDown className={`w-4 h-4 text-ink-3 transition-transform print:hidden ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 grid gap-3 text-[13.5px] leading-relaxed text-ink-2">
          <p>
            <b className="text-ink">{L('Цель', 'Goal')}:</b> {l.goal[lang]}
          </p>
          <div>
            <b className="text-ink">{L('Ход урока (45 мин)', 'The lesson (45 min)')}</b>
            <ol className="mt-1 grid gap-1">
              {l.plan.map(([m, s], i) => (
                <li key={i} className="flex gap-2">
                  <span className="shrink-0 w-14 font-mono text-xs text-[#0B7A6C] pt-0.5">{m} {L('мин', 'min')}</span>
                  <span>{s[lang]}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <b className="text-ink">{L('Задания ученику (засчитываются сами)', 'Student tasks (count by themselves)')}</b>
            <ul className="mt-1 grid gap-0.5">
              {lessonRefs(l).map((r) => (
                <li key={r}>
                  • {labTask(r) ? '' : `${L('Тема и тест', 'Topic and quiz')}: `}
                  {refTitle(r, lang)}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <b className="text-ink">{L('Критерии оценки', 'Assessment')}</b>
            <ul className="mt-1 grid gap-0.5">
              {l.marks.map((m, i) => (
                <li key={i}>
                  <span className="font-semibold text-ink">«{5 - i}»</span> — {m[lang]}
                </li>
              ))}
            </ul>
          </div>
          <p>
            <b className="text-ink">{L('Домашнее задание', 'Homework')}:</b> {l.homework[lang]}
          </p>
          <p className="text-xs text-ink-3">
            {L('Термины', 'Terms')}: {l.terms[lang]}
          </p>
        </div>
      )}
    </div>
  );
};

/** the whole course; with a class it can be assigned in one go, a lesson a week */
export const RoboCourse: React.FC<{ lang: Lang; classId?: string; onDone?: () => void }> = ({ lang, classId, onDone }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [open, setOpen] = useState<Set<number>>(() => new Set([1]));
  const [start, setStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [every, setEvery] = useState(7);
  const [busy, setBusy] = useState(0);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  const toggle = (n: number) =>
    setOpen((s) => {
      const x = new Set(s);
      if (x.has(n)) x.delete(n);
      else x.add(n);
      return x;
    });
  const print = () => {
    setOpen(new Set(COURSE.map((l) => l.n)));
    setTimeout(() => window.print(), 150);
  };

  const assignAll = async () => {
    if (!classId) return;
    setErr('');
    setDone(false);
    let k = 0;
    try {
      for (const l of COURSE) {
        // a lesson's tasks are due on the day of the next lesson
        const d = new Date(start);
        d.setDate(d.getDate() + (l.n - 1) * every + every);
        const due = d.toISOString().slice(0, 10);
        for (const ref of lessonRefs(l)) {
          setBusy(++k);
          const lab = labTask(ref);
          await addAssignment({ class_id: classId, kind: 'topic', ref_id: ref, title: `${L('Урок', 'Lesson')} ${l.n} · ${refTitle(ref, lang)}${lab ? '' : ` (${L('тест', 'quiz')})`}`, due });
        }
      }
      setDone(true);
      onDone?.();
    } catch (e) {
      setErr(classErrorText(e, lang));
    } finally {
      setBusy(0);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-ink-2 mr-auto max-w-2xl">
          {L(
            `Готовый курс «Основы робототехники»: 8 уроков по 45 минут для 5–9 классов. В каждом — план урока, тема учебника с тестом, практика в лабораториях, критерии оценки и домашнее задание. Всего ${COURSE_TASKS} заданий, и все засчитываются сами.`,
            `A ready “Robotics basics” course: eight 45-minute lessons for grades 5–9. Each has a lesson plan, a textbook topic with a quiz, lab practice, assessment criteria and homework. ${COURSE_TASKS} tasks in all, and every one counts by itself.`,
          )}
        </p>
        <Button size="sm" variant="outline" className="text-xs print:hidden" onPress={print}>
          <Printer className="w-3.5 h-3.5" /> {L('Распечатать планы', 'Print the plans')}
        </Button>
      </div>
      {classId && (
        <div className="flex flex-wrap items-end gap-2 rounded-xl border border-[#12A594]/40 bg-[#12A594]/6 p-3 print:hidden">
          <label className="flex flex-col gap-1 text-xs text-ink-2">
            {L('Первый урок', 'First lesson')}
            <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-xs text-ink-2">
            {L('Уроки каждые', 'A lesson every')}
            <select className="h-10 px-3 rounded-lg bg-surface border border-line text-sm text-ink" value={every} onChange={(e) => setEvery(Number(e.target.value))}>
              {[3, 7, 14].map((d) => (
                <option key={d} value={d}>
                  {d} {L('дн.', 'days')}
                </option>
              ))}
            </select>
          </label>
          <Button className="text-sm" isDisabled={busy > 0} onPress={assignAll}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : done ? <Check className="w-4 h-4" /> : null}
            {busy ? L(`Задаю… ${busy} из ${COURSE_TASKS}`, `Assigning… ${busy} of ${COURSE_TASKS}`) : L('Назначить весь курс', 'Assign the whole course')}
          </Button>
          {done && <span className="text-sm text-[#0B7A6C]">{L('Готово: курс в заданиях класса', 'Done: the course is in the class assignments')}</span>}
          {err && <span className="text-sm text-[#CC2F35]">{err}</span>}
        </div>
      )}
      <div className="grid gap-2">
        {COURSE.map((l) => (
          <LessonCard key={l.n} lang={lang} l={l} open={open.has(l.n)} onToggle={() => toggle(l.n)} />
        ))}
      </div>
    </div>
  );
};

export default RoboCourse;
