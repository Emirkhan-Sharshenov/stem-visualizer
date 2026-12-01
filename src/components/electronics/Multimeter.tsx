import React, { useEffect, useRef } from 'react';
import { BENCH, BoardSim, Analysis, Inputs, pinName, pinNum } from './bench';

type Lang = 'ru' | 'en';

/** what the probe shows on a board pin: volts, and for PWM the duty */
export function measure(pinId: string, sim: BoardSim | null, an: Analysis, inputs: Inputs): { v: number; pwm: number | null; note: { ru: string; en: string } | null } {
  const n = pinName(pinId);
  const logic = BENCH.id === 'esp32' ? 3.3 : 5;
  if (n === 'GND') return { v: 0, pwm: null, note: { ru: 'земля — отсюда отсчитывают все напряжения', en: 'ground: every voltage is measured from here' } };
  if (n === '5V' || n === 'Vin') return { v: 5, pwm: null, note: { ru: 'питание от USB', en: 'power from USB' } };
  if (n === '3V3') return { v: 3.3, pwm: null, note: null };
  if (!/^[DA]\d+$/.test(n)) return { v: 0, pwm: null, note: { ru: 'служебный вывод', en: 'a service pin' } };
  const live = sim && sim.st.status === 'run';
  const k = pinNum(n);
  const on = an.signal[n];
  // inputs driven by parts
  if (on) {
    const t = on.comp.type;
    if (t === 'pot') return { v: (inputs.knob / 1023) * logic, pwm: null, note: { ru: 'делитель напряжения: ручка двигает бегунок', en: 'a voltage divider: the knob moves the wiper' } };
    if (t === 'ldr') return { v: (inputs.light / 1023) * logic, pwm: null, note: { ru: 'светлее — больше вольт', en: 'brighter means more volts' } };
    if (t === 'joy' && on.pin !== 's') return { v: ((on.pin === 'x' ? inputs.joyX : inputs.joyY) / 1023) * logic, pwm: null, note: null };
    if (t === 'button' || (t === 'joy' && on.pin === 's')) {
      const down = t === 'button' ? inputs.pressed[on.comp.id] : inputs.joyPressed;
      const pull = sim?.st.modes.get(k) === 'INPUT_PULLUP';
      return down ? { v: 0, pwm: null, note: { ru: 'кнопка нажата: вывод замкнут на GND', en: 'pressed: the pin is shorted to GND' } } : pull ? { v: logic, pwm: null, note: { ru: 'отпущена: подтягивающий резистор держит HIGH', en: 'released: the pull-up holds it HIGH' } } : { v: 1.6, pwm: null, note: { ru: 'отпущена без INPUT_PULLUP: вывод висит, напряжение случайное', en: 'released without INPUT_PULLUP: the pin floats, the voltage is random' } };
    }
    if (t === 'pir') return { v: inputs.motion ? 3.3 : 0, pwm: null, note: { ru: 'датчик сам выдаёт 3,3 В при движении', en: 'the sensor gives 3.3 V on motion' } };
  }
  if (!live) return { v: 0, pwm: null, note: { ru: 'программа не запущена', en: 'the program is not running' } };
  const pwm = sim!.st.pwm.get(k);
  if (pwm !== undefined && pwm > 0 && pwm < 255) return { v: (pwm / 255) * logic, pwm: pwm / 255, note: { ru: 'ШИМ: мультиметр показывает среднее', en: 'PWM: the meter shows the average' } };
  if (sim!.st.tones.has(k)) return { v: logic / 2, pwm: 0.5, note: { ru: 'звук: меандр с заданной частотой', en: 'sound: a square wave at the set frequency' } };
  const d = sim!.st.digital.get(k);
  if (d !== undefined) return { v: d ? logic : 0, pwm: null, note: { ru: d ? 'HIGH' : 'LOW', en: d ? 'HIGH' : 'LOW' } };
  return { v: 0, pwm: null, note: { ru: 'к выводу ничего не подключено и программа его не трогает', en: 'nothing is wired here and the program leaves it alone' } };
}

/** a handheld multimeter with a little scope trace */
export const Multimeter: React.FC<{ lang: Lang; pin: string | null; reading: ReturnType<typeof measure> | null; t: number }> = ({ lang, pin, reading, t }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const trace = useRef<number[]>([]);
  useEffect(() => {
    if (!reading) return;
    trace.current.push(reading.v);
    if (trace.current.length > 120) trace.current.shift();
  });
  const logic = BENCH.id === 'esp32' ? 3.3 : 5;
  // the scope: PWM is drawn as its real square wave, anything else as the reading over time
  const pts: string[] = [];
  if (reading?.pwm != null) {
    const period = 24;
    for (let x = 0; x <= 240; x += 1) {
      const ph = ((x + t * 60) % period) / period;
      const y = ph < reading.pwm ? logic : 0;
      pts.push(`${x},${54 - (y / logic) * 46}`);
    }
  } else trace.current.forEach((v, i) => pts.push(`${(i / 119) * 240},${54 - (v / logic) * 46}`));
  return (
    <div className="rounded-xl border border-line bg-[#1C1E22] p-3 flex flex-col gap-2 text-[#E6E9F2]">
      <div className="flex items-center gap-2 text-xs text-[#A9AEBB]">
        <span className="w-3 h-3 rounded-full bg-[#E5484D]" /> {L('Мультиметр', 'Multimeter')}
        <span className="ml-auto">{pin ? `${L('щуп на', 'probe on')} ${pinName(pin)}` : L('нажми на гнездо платы', 'tap a board socket')}</span>
      </div>
      <div className="rounded-lg bg-[#B7C9A8] px-3 py-2 font-mono text-[34px] leading-none text-[#1D2A1A] text-right">
        {reading ? reading.v.toFixed(2).replace('.', lang === 'ru' ? ',' : '.') : '-.--'} <span className="text-lg">V</span>
      </div>
      <svg viewBox="0 0 240 60" className="w-full h-14 rounded bg-[#0A0C11]">
        <line x1="0" y1="54" x2="240" y2="54" stroke="#2B2F38" />
        <line x1="0" y1="8" x2="240" y2="8" stroke="#2B2F38" strokeDasharray="3 3" />
        {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke="#3DD68C" strokeWidth="1.6" />}
      </svg>
      {reading?.pwm != null && <div className="text-xs text-[#9EF0E2]">{L(`скважность ${Math.round(reading.pwm * 100)} % · среднее ${(reading.pwm * logic).toFixed(2)} В`, `duty ${Math.round(reading.pwm * 100)} % · average ${(reading.pwm * logic).toFixed(2)} V`)}</div>}
      {reading?.note && <div className="text-xs text-[#C9CED6]">{reading.note[lang]}</div>}
    </div>
  );
};

export default Multimeter;
