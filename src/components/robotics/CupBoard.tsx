import React from 'react';
import { Trophy } from 'lucide-react';
import { fmtLap, useCup } from '../../lib/cup';

type Lang = 'ru' | 'en';

/** the weekly Line Cup table of one track */
export const CupBoard: React.FC<{ lang: Lang; track: string; compact?: boolean }> = ({ lang, track, compact }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const board = useCup(track);
  if (board === 'missing' || board === null)
    return compact ? null : (
      <p className="text-sm text-ink-3">{board === 'missing' ? L('Кубок ещё не настроен в базе (нужны миграции 0014 и 0015).', 'The cup is not set up in the database yet (migrations 0014 and 0015).') : L('Таблица появится, когда подключены аккаунты.', 'The table appears once accounts are connected.')}</p>
    );
  const rows = compact ? board.top.slice(0, 5) : board.top;
  return (
    <div className="flex flex-col gap-1.5">
      {rows.length === 0 && <p className="text-xs text-ink-3">{L('На этой неделе ещё никто не финишировал — будь первым!', 'Nobody has finished this week yet: be the first!')}</p>}
      {rows.map((r) => (
        <div key={r.place} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13.5px] ${r.me ? 'bg-[#12A594]/12 border border-[#12A594]/40' : 'border border-transparent'}`}>
          <span className={`w-6 text-center font-mono text-xs ${r.place <= 3 ? 'text-[#F5A524] font-semibold' : 'text-ink-3'}`}>{r.place <= 3 ? <Trophy className="w-3.5 h-3.5 inline" /> : r.place}</span>
          <span className="flex-1 min-w-0 truncate text-ink">{r.nick}</span>
          <span className="font-mono text-ink">
            {fmtLap(r.ms, lang)} {L('с', 's')}
          </span>
        </div>
      ))}
      {board.me && !rows.some((r) => r.me) && (
        <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13.5px] bg-[#12A594]/12 border border-[#12A594]/40">
          <span className="w-6 text-center font-mono text-xs text-ink-3">{board.me.place}</span>
          <span className="flex-1 text-ink">{L('Ты', 'You')}</span>
          <span className="font-mono text-ink">
            {fmtLap(board.me.ms, lang)} {L('с', 's')}
          </span>
        </div>
      )}
      <p className="text-[11.5px] text-ink-3">
        {L(`Участников: ${board.total}. Неделя с понедельника; результаты засчитываются, если ты вошёл в аккаунт.`, `Entrants: ${board.total}. The week starts on Monday; results count when you are logged in.`)}
      </p>
    </div>
  );
};

export default CupBoard;
