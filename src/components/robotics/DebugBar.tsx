import React from 'react';
import { Button } from '@heroui/react';
import { FastForward, StepForward } from 'lucide-react';

type Lang = 'ru' | 'en';

/** the step debugger's controls and the variables at the current line */
export const DebugBar: React.FC<{ lang: Lang; line: number; vars: [string, string][]; waiting: boolean; onStep: () => void; onResume: () => void }> = ({ lang, line, vars, waiting, onStep, onResume }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  return (
    <div className="rounded-xl border border-[#F5A524]/50 bg-[#F5A524]/5 p-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink">
          🐞 {L('Пошаговый режим', 'Step mode')} · {waiting ? L(`следующая строка ${line}`, `next line ${line}`) : L('выполняется…', 'running…')}
        </span>
        <span className="flex-1" />
        <Button size="sm" className="text-xs" isDisabled={!waiting} onPress={onStep}>
          <StepForward className="w-3.5 h-3.5" /> {L('Шаг', 'Step')}
        </Button>
        <Button size="sm" variant="outline" className="text-xs" onPress={onResume}>
          <FastForward className="w-3.5 h-3.5" /> {L('Продолжить', 'Continue')}
        </Button>
      </div>
      {vars.length > 0 ? (
        <div data-no-ky className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 rounded-lg bg-[#0A0C11] px-3 py-2 font-mono text-[12.5px]">
          {vars.map(([k, v]) => (
            <React.Fragment key={k}>
              <span className="text-[#9EF0E2]">{k}</span>
              <span className="text-[#E6E9F2] truncate">{v}</span>
            </React.Fragment>
          ))}
        </div>
      ) : (
        <p className="text-xs text-ink-3">{L('Переменных пока нет.', 'No variables yet.')}</p>
      )}
      <p className="text-[11.5px] text-ink-3 leading-snug">{L('Строка, которая выполнится следующей, подсвечена в редакторе. Нажимай «Шаг» и смотри, как меняются переменные и что делает схема или робот.', 'The line that runs next is highlighted in the editor. Press Step and watch how the variables change and what the circuit or robot does.')}</p>
    </div>
  );
};

export default DebugBar;
