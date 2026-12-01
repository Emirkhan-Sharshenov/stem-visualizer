import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import { Cpu, Play, Plug, Save, Square, Unplug } from 'lucide-react';
import { BOARD_INFO, MicroBoard, RealBoard, serialSupported } from '../../lib/microSerial';
import { progress } from '../../lib/progress';

type Lang = 'ru' | 'en';

/** sends the workbench program to a real MicroPython board over USB */
export const RealBoardPanel: React.FC<{ lang: Lang; code: string }> = ({ lang, code }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [board, setBoard] = useState<RealBoard>('pico');
  const [state, setState] = useState<'off' | 'busy' | 'ready' | 'running'>('off');
  const [log, setLog] = useState<{ t: string; err: boolean }[]>([]);
  const dev = useRef<MicroBoard | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // the board's output arrives in pieces and is shown as it comes; our own notes get a line each
  const raw = (t: string, err = false) => setLog((l) => [...l, { t, err }].slice(-400));
  const add = (t: string, err = false) => raw(`${t}\n`, err);

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [log]);
  useEffect(() => () => void dev.current?.disconnect(), []);

  if (!serialSupported())
    return (
      <div className="rounded-xl border border-line bg-surface p-4 text-[13.5px] leading-relaxed text-ink-2">
        {L('Связь с платой по USB работает в Chrome и Edge на компьютере (Web Serial). Открой сайт там — и программа с верстака запустится на настоящем Raspberry Pi Pico или ESP32.', 'Talking to a board over USB works in Chrome and Edge on a computer (Web Serial). Open the site there and the workbench program will run on a real Raspberry Pi Pico or ESP32.')}
      </div>
    );

  const connect = async () => {
    setState('busy');
    try {
      const d = new MicroBoard();
      d.onOutput = (t, err) => raw(t, err);
      d.onClose = () => {
        setState('off');
        add(L('— плата отключена —', '— board disconnected —'));
      };
      await d.connect();
      dev.current = d;
      await d.enterRaw();
      setState('ready');
      add(L(`Подключено. ${BOARD_INFO[board].name} готова.`, `Connected. ${BOARD_INFO[board].name} is ready.`));
    } catch (e) {
      setState('off');
      const msg = String((e as Error)?.message ?? e);
      add(/timeout/.test(msg) ? L('Плата не ответила. На ней прошит MicroPython? Закрой Thonny и другие программы, которые держат порт.', 'The board did not answer. Does it run MicroPython? Close Thonny and anything else holding the port.') : /No port selected|NotFound/.test(msg) ? L('Порт не выбран.', 'No port was chosen.') : msg, true);
    }
  };
  const run = async () => {
    if (!dev.current) return;
    setLog([]);
    setState('running');
    try {
      await dev.current.run(board, code);
      progress.recordLab('real-board');
    } catch (e) {
      add(String((e as Error)?.message ?? e), true);
      setState('ready');
    }
  };
  const stop = async () => {
    await dev.current?.stop();
    setState('ready');
  };
  const save = async () => {
    if (!dev.current) return;
    setState('busy');
    try {
      await dev.current.save(board, code);
      add(L('Сохранено как main.py — теперь плата запускает программу сама при включении, даже без компьютера.', 'Saved as main.py: the board now runs the program by itself at power-up, even without a computer.'));
    } catch (e) {
      add(String((e as Error)?.message ?? e), true);
    }
    setState('ready');
  };
  const disconnect = async () => {
    await dev.current?.disconnect();
    dev.current = null;
    setState('off');
  };

  return (
    <div className="rounded-xl border border-line bg-surface p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm font-medium text-ink">
        <Cpu className="w-4 h-4 text-[#12A594]" /> {L('Запустить на настоящей плате', 'Run on a real board')}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(BOARD_INFO) as RealBoard[]).map((b) => (
          <Button key={b} size="sm" variant={board === b ? 'primary' : 'outline'} className="text-xs" isDisabled={state === 'running'} onPress={() => setBoard(b)}>
            {BOARD_INFO[b].name}
          </Button>
        ))}
      </div>
      <ol className="flex flex-col gap-1 text-[12.5px] leading-relaxed text-ink-2 list-decimal pl-5">
        <li>{L('Один раз прошей на плату MicroPython (micropython.org → Download → твоя плата; у Pico — зажать BOOTSEL и скопировать файл .uf2).', 'Flash MicroPython once (micropython.org → Download → your board; on a Pico hold BOOTSEL and copy the .uf2 file).')}</li>
        <li>{L('Собери ту же схему на макетке. ', 'Build the same circuit on a breadboard. ')}{BOARD_INFO[board].note[lang]}</li>
        <li>{L('В программе поставь номера выводов своей платы, подключи USB и нажми «Подключить».', 'Put your board’s pin numbers in the program, plug in USB and press Connect.')}</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        {state === 'off' || state === 'busy' ? (
          <Button size="sm" className="text-xs" isDisabled={state === 'busy'} onPress={connect}>
            <Plug className="w-3.5 h-3.5" /> {L('Подключить плату', 'Connect a board')}
          </Button>
        ) : (
          <>
            {state === 'running' ? (
              <Button size="sm" className="text-xs" onPress={stop}>
                <Square className="w-3.5 h-3.5" /> {L('Стоп', 'Stop')}
              </Button>
            ) : (
              <Button size="sm" className="text-xs" onPress={run}>
                <Play className="w-3.5 h-3.5" /> {L('Запустить на плате', 'Run on the board')}
              </Button>
            )}
            <Button size="sm" variant="outline" className="text-xs" isDisabled={state === 'running'} onPress={save}>
              <Save className="w-3.5 h-3.5" /> {L('Сохранить в плату (main.py)', 'Save to the board (main.py)')}
            </Button>
            <Button size="sm" variant="ghost" className="text-xs" onPress={disconnect}>
              <Unplug className="w-3.5 h-3.5" /> {L('Отключить', 'Disconnect')}
            </Button>
          </>
        )}
      </div>
      <div ref={box} data-no-ky className="h-[140px] overflow-y-auto rounded-lg bg-[#0A0C11] p-3 font-mono text-[12px] leading-[18px] text-[#9EF0E2] whitespace-pre-wrap break-words">
        {log.length === 0 ? <span className="text-[#4A5060]">{L('Вывод платы появится здесь', 'The board’s output appears here')}</span> : log.map((l, i) => <span key={i} className={l.err ? 'text-[#FF8F93]' : ''}>{l.t}</span>)}
      </div>
    </div>
  );
};

export default RealBoardPanel;
