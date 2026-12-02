import React, { useState } from 'react';
import { Button } from '@heroui/react';
import { AlertTriangle, ArrowRight, BookOpen, Check } from 'lucide-react';
import { RangeSlider } from '../ui/RangeSlider';
import { progress } from '../../lib/progress';

type Lang = 'ru' | 'en';
type Go = (tab: 'lesson' | 'bench' | 'game') => void;

const fmt = (x: number, d = 1, lang: Lang = 'ru') => {
  const s = x.toFixed(d);
  return lang === 'ru' ? s.replace('.', ',') : s;
};

/* ---------- small interactive pieces ---------- */

const Slider: React.FC<{ label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; shown: string; color?: string }> = ({ label, value, min, max, step, onChange, shown, color = '#12A594' }) => (
  <label className="flex flex-col gap-1">
    <span className="flex justify-between text-xs text-ink-2">
      <span>{label}</span>
      <span className="font-mono text-ink">{shown}</span>
    </span>
    <RangeSlider value={value} onChange={onChange} min={min} max={max} step={step} color={color} />
  </label>
);

/** an LED and its resistor: Ohm's law */
const OhmLab: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [r, setR] = useState(220);
  const u = 5;
  const drop = 2;
  const i = (u - drop) / r; // A
  const ma = i * 1000;
  const state = ma > 30 ? 'burn' : ma > 20 ? 'hot' : ma < 2 ? 'dim' : 'ok';
  const glow = Math.min(1, ma / 20);
  return (
    <div className="grid md:grid-cols-[1fr_220px] gap-4 rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-col gap-3">
        <Slider label={L('Сопротивление резистора R', 'Resistor R')} value={r} min={20} max={2000} step={10} onChange={setR} shown={`${r} ${L('Ом', 'Ω')}`} />
        <div className="font-mono text-[14px] text-ink">
          I = (U − U<sub>LED</sub>) / R = ({u} − {drop}) / {r} = <b>{fmt(ma, 1, lang)} {L('мА', 'mA')}</b>
        </div>
        <p className={`text-[13.5px] leading-relaxed ${state === 'ok' ? 'text-[#30A46C]' : state === 'dim' ? 'text-ink-2' : 'text-[#E5484D]'}`}>
          {state === 'burn'
            ? L('Слишком большой ток — светодиод сгорит, а вывод платы (предел 20–40 мА) может выйти из строя!', 'Too much current: the LED burns out, and the board pin (20–40 mA limit) may die!')
            : state === 'hot'
              ? L('Ярко, но больше 20 мА — на пределе вывода платы. Возьми резистор побольше.', 'Bright, but over 20 mA: at the pin’s limit. Use a bigger resistor.')
              : state === 'dim'
                ? L('Ток маленький — светодиод еле светится.', 'Little current: the LED barely glows.')
                : L('Отлично: 5–20 мА — безопасно и ярко.', 'Great: 5–20 mA is safe and bright.')}
        </p>
      </div>
      <svg viewBox="0 0 220 140" className="w-full h-auto">
        <rect x="10" y="20" width="200" height="100" rx="10" fill="none" stroke="#5B6170" strokeWidth="3" />
        <rect x="70" y="10" width="50" height="20" rx="4" fill="#D9C49A" />
        <text x="95" y="24" textAnchor="middle" fontSize="10" fill="#333">
          {r}
        </text>
        <circle cx="160" cy="20" r={28} fill={`rgba(255,70,70,${0.45 * glow})`} />
        <circle cx="160" cy="20" r="11" fill={state === 'burn' ? '#333' : `rgb(255,${Math.round(80 + 120 * (1 - glow))},${Math.round(80 + 120 * (1 - glow))})`} stroke="#3a0c0f" />
        <rect x="0" y="55" width="22" height="30" rx="3" fill="#12A594" />
        <text x="11" y="74" textAnchor="middle" fontSize="9" fill="#fff">
          5V
        </text>
        <text x="110" y="135" textAnchor="middle" fontSize="10" fill="#8E93A0">
          GND
        </text>
      </svg>
    </div>
  );
};

/** PWM: a share of time switched on looks like a dimmer level */
const PwmLab: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [v, setV] = useState(64);
  const duty = v / 255;
  const path: string[] = [];
  for (let k = 0; k < 6; k++) {
    const x0 = 10 + k * 50;
    const x1 = x0 + 50 * duty;
    path.push(`M ${x0} 70 L ${x0} 20 L ${x1} 20 L ${x1} 70 L ${x0 + 50} 70`);
  }
  return (
    <div className="grid md:grid-cols-[1fr_160px] gap-4 rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-col gap-3">
        <Slider label="analog_write(9, …)" value={v} min={0} max={255} step={1} onChange={setV} shown={`${v} → ${Math.round(duty * 100)} %`} color="#3E7BFA" />
        <svg viewBox="0 0 320 80" className="w-full h-auto">
          <line x1="10" y1="70" x2="310" y2="70" stroke="#5B6170" />
          <path d={path.join(' ')} fill="none" stroke="#3E7BFA" strokeWidth="2.5" />
          <text x="312" y="24" fontSize="9" fill="#8E93A0">
            5V
          </text>
          <text x="312" y="74" fontSize="9" fill="#8E93A0">
            0V
          </text>
        </svg>
        <p className="text-[13.5px] text-ink-2 leading-relaxed">{L('Вывод переключается ~490 раз в секунду. Глаз и мотор не успевают за щелчками и «видят» среднее: 5 В × доля включения. Это и есть ШИМ — широтно-импульсная модуляция.', 'The pin switches ~490 times a second. Eyes and motors cannot follow and see the average: 5 V × the on-share. That is PWM, pulse-width modulation.')}</p>
      </div>
      <div className="flex flex-col items-center justify-center gap-2">
        <div className="w-20 h-20 rounded-full" style={{ background: `radial-gradient(circle, rgba(255,90,90,${0.2 + duty * 0.8}) 0%, rgba(255,90,90,${duty * 0.4}) 45%, transparent 70%)` }} />
        <div className="font-mono text-sm text-ink">
          ≈ {fmt(5 * duty, 2, lang)} {L('В', 'V')}
        </div>
      </div>
    </div>
  );
};

/** the ADC: a voltage becomes a number */
const AdcLab: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [u, setU] = useState(2.5);
  const n = Math.round((u / 5) * 1023);
  return (
    <div className="rounded-xl border border-line bg-surface p-4 flex flex-col gap-3">
      <Slider label={L('Напряжение на A0', 'Voltage on A0')} value={u} min={0} max={5} step={0.05} onChange={setU} shown={`${fmt(u, 2, lang)} ${L('В', 'V')}`} color="#30A46C" />
      <div className="flex items-center gap-3">
        <div className="flex-1 h-3 rounded-full bg-line overflow-hidden">
          <div className="h-full bg-[#30A46C]" style={{ width: `${(n / 1023) * 100}%` }} />
        </div>
        <span className="font-mono text-lg text-ink w-16 text-right">{n}</span>
      </div>
      <p className="text-[13.5px] text-ink-2 leading-relaxed">
        {L('АЦП делит 5 В на 1024 ступеньки по ≈ 4,9 мВ: N = U / 5 В × 1023. В программе: value = analog_read(A0).', 'The ADC splits 5 V into 1024 steps of ≈ 4.9 mV: N = U / 5 V × 1023. In a program: value = analog_read(A0).')} <span className="font-mono">digital_read</span> {L(`увидел бы здесь ${u > 3 ? '1 (HIGH)' : u < 1.5 ? '0 (LOW)' : 'неопределённость — между 1,5 и 3 В уровень не гарантирован'}.`, `would see ${u > 3 ? '1 (HIGH)' : u < 1.5 ? '0 (LOW)' : 'an undefined level: between 1.5 and 3 V nothing is guaranteed'} here.`)}
      </p>
    </div>
  );
};

/** a voltage divider: 5 V down to 3.3 V for a 3.3 V board */
const DividerLab: React.FC<{ lang: Lang }> = ({ lang }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [r1, setR1] = useState(1000);
  const [r2, setR2] = useState(2000);
  const out = (5 * r2) / (r1 + r2);
  const ok = out <= 3.4 && out >= 2.4;
  return (
    <div className="rounded-xl border border-line bg-surface p-4 grid md:grid-cols-2 gap-4">
      <div className="flex flex-col gap-3">
        <Slider label="R1" value={r1} min={100} max={10000} step={100} onChange={setR1} shown={`${r1} ${L('Ом', 'Ω')}`} />
        <Slider label="R2" value={r2} min={100} max={10000} step={100} onChange={setR2} shown={`${r2} ${L('Ом', 'Ω')}`} />
      </div>
      <div className="flex flex-col gap-2 justify-center">
        <div className="font-mono text-[14px] text-ink">
          U<sub>out</sub> = 5 · R2 / (R1 + R2) = <b>{fmt(out, 2, lang)} {L('В', 'V')}</b>
        </div>
        <p className={`text-[13.5px] leading-relaxed ${ok ? 'text-[#30A46C]' : 'text-[#E5484D]'}`}>
          {ok ? L('Подходит для входа платы на 3,3 В (ESP32, Pico, Raspberry Pi).', 'Fits a 3.3 V board input (ESP32, Pico, Raspberry Pi).') : out > 3.4 ? L('Слишком много для 3,3 В — вывод можно сжечь.', 'Too much for 3.3 V: the pin may burn.') : L('Слишком мало — плата может не увидеть HIGH.', 'Too little: the board may not see HIGH.')}
        </p>
        <p className="text-xs text-ink-3">{L('Классика: R1 = 1 кОм, R2 = 2 кОм → 3,33 В. Так подключают Echo дальномера к ESP32.', 'The classic: R1 = 1 kΩ, R2 = 2 kΩ → 3.33 V. That is how the rangefinder’s Echo goes to an ESP32.')}</p>
      </div>
    </div>
  );
};

/* ---------- the chapters ---------- */

const Box: React.FC<{ tone?: 'tip' | 'warn'; children: React.ReactNode }> = ({ tone = 'tip', children }) => (
  <div className={`flex gap-2.5 rounded-xl border px-4 py-3 text-[14px] leading-relaxed ${tone === 'warn' ? 'border-[#E5484D]/40 bg-[#E5484D]/5' : 'border-[#12A594]/40 bg-[#12A594]/5'} text-ink`}>
    {tone === 'warn' ? <AlertTriangle className="w-4 h-4 mt-1 text-[#E5484D] shrink-0" /> : <Check className="w-4 h-4 mt-1 text-[#12A594] shrink-0" />}
    <div>{children}</div>
  </div>
);
const P: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-[15px] leading-[1.7] text-ink">{children}</p>;
const Code: React.FC<{ children: string }> = ({ children }) => (
  <pre translate="no" data-no-ky className="rounded-xl border border-line bg-[#0E1016] p-4 overflow-x-auto font-mono text-[12.5px] leading-[19px] text-[#E6E9F2] whitespace-pre">
    {children}
  </pre>
);
const Table: React.FC<{ head: string[]; rows: string[][] }> = ({ head, rows }) => (
  <div className="overflow-x-auto rounded-xl border border-line">
    <table className="w-full text-[13.5px] border-collapse">
      <thead>
        <tr className="bg-muted text-left">
          {head.map((h, i) => (
            <th key={i} className="px-3 py-2 font-medium text-ink-2 whitespace-nowrap">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className="border-t border-line">
            {r.map((c, k) => (
              <td key={k} className={`px-3 py-2 text-ink ${k === 0 ? 'font-medium whitespace-nowrap' : ''}`}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Guide: React.FC<{ lang: Lang; go: Go }> = ({ lang, go }) => {
  const L = (ru: string, en: string) => (lang === 'ru' ? ru : en);
  const [ch, setCh] = useState(0);
  const [read, setRead] = useState<Set<number>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('guide-read') || '[]'));
    } catch {
      return new Set();
    }
  });
  const mark = (i: number) => {
    const n = new Set(read).add(i);
    setRead(n);
    try {
      localStorage.setItem('guide-read', JSON.stringify([...n]));
    } catch {
      /* private mode */
    }
    if (n.size >= CHAPTERS.length) progress.recordLab('electronics-guide');
  };

  const CHAPTERS: { title: string; body: React.ReactNode }[] = [
    {
      title: L('Как пользоваться разделом', 'How to use this section'),
      body: (
        <>
          <P>{L('Раздел устроен как мастерская: сначала знакомишься с деталями, потом собираешь из них схемы, потом — целые устройства. Двигайся по шагам — каждый следующий опирается на предыдущий.', 'This section works like a workshop: first you meet the parts, then wire them into circuits, then build whole devices. Go step by step: each one builds on the last.')}</P>
          <ol className="flex flex-col gap-3">
            {[
              [L('Детали в 3D (вкладка «Урок»)', 'Parts in 3D (the Lesson tab)'), L('Выбери категорию сверху (платы, датчики, моторы…) и деталь в ленте. Модель можно крутить мышью, приближать колесом, смотреть сверху, снизу и спереди. Номера на модели совпадают со списком «Из чего состоит» — нажми строку, и камера подлетит к этой части. Кнопка «Выводы» раскрасит контакты, а наведение на контакт покажет его имя.', 'Pick a category at the top (boards, sensors, motors…) and a part in the strip. Turn the model with the mouse, zoom with the wheel, look from above, below and the front. The numbers match the “What is on it” list: tap a line and the camera flies there. The Pins button colours the contacts, and hovering one shows its name.')],
              [L('«Найди деталь»', '“Find the part”'), L('Викторина на 6 вопросов: тебе называют часть — ты находишь её на модели. Очки только за ответ с первой попытки без подсказки.', 'A 6-question quiz: a part is named and you find it on the model. Points only for first-try answers without a hint.')],
              [L('«Собери»', '“Assemble”'), L('Плата разбирается на поднос. Нажми деталь на подносе, потом её место на плате (жёлтые площадки). Так запоминается, где что стоит.', 'The board comes apart onto a tray. Tap a part on the tray, then its place on the board (the yellow pads). That is how you remember what goes where.')],
              [L('Верстак', 'The workbench'), L('Настоящие схемы на Arduino Uno: 12 миссий от мигалки до шагового мотора с пультом и свободная сборка. Программа пишется сама по твоей схеме — а дальше ты меняешь её на Python. Подробнее — в главе 7.', 'Real circuits on an Arduino Uno: 12 missions from a blinker to a remote-controlled stepper, and free build. The program writes itself from your circuit, and then you change it in Python. More in chapter 7.')],
              [L('Игра «Робо-мастерская»', 'The “Robot workshop” game'), L('Заказчики просят устройства. Подбери детали в бюджет так, чтобы хватило выводов, тока и драйверов. Хорошая проверка, что ты понял главы 2–6.', 'Customers order devices. Pick parts within budget so there are enough pins, current and drivers. A good test of chapters 2–6.')],
              [L('Сравнение', 'Compare'), L('Таблица всех деталей категории по главным числам — так выбирают детали для настоящего проекта.', 'A table of a category’s parts by their key numbers: that is how parts are chosen for a real project.')],
            ].map(([h, tx], i) => (
              <li key={i} className="flex gap-3">
                <span className="shrink-0 w-7 h-7 rounded-full bg-[#12A594] text-white text-sm font-semibold flex items-center justify-center">{i + 1}</span>
                <div>
                  <div className="text-[15px] font-medium text-ink">{h}</div>
                  <p className="text-[14px] leading-relaxed text-ink-2">{tx}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onPress={() => go('bench')}>
              {L('Открыть верстак', 'Open the workbench')} <ArrowRight className="w-3.5 h-3.5" />
            </Button>
            <Button size="sm" variant="outline" onPress={() => go('game')}>
              {L('Открыть игру', 'Open the game')} <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </>
      ),
    },
    {
      title: L('Из чего состоит робот', 'What a robot is made of'),
      body: (
        <>
          <P>{L('Любой робот — это цепочка: датчики узнают, что происходит вокруг, плата решает, что делать, драйвер даёт силу моторам, моторы двигают колёса и суставы. Всё это питается от батареи.', 'Every robot is a chain: sensors find out what is going on, the board decides what to do, the driver gives the motors strength, and the motors move wheels and joints. A battery powers it all.')}</P>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {[L('Датчики', 'Sensors'), L('Плата', 'Board'), L('Драйвер', 'Driver'), L('Моторы', 'Motors'), L('Колёса', 'Wheels')].map((s, i, a) => (
              <React.Fragment key={s}>
                <span className="rounded-lg border border-[#12A594] bg-[#12A594]/10 px-3 py-1.5 text-ink">{s}</span>
                {i < a.length - 1 && <ArrowRight className="w-4 h-4 text-ink-3" />}
              </React.Fragment>
            ))}
          </div>
          <Table
            head={[L('Часть', 'Part'), L('Как у человека', 'Like in a person'), L('Примеры', 'Examples')]}
            rows={[
              [L('Плата', 'Board'), L('мозг', 'the brain'), 'Arduino Uno, ESP32, Raspberry Pi Pico'],
              [L('Датчики', 'Sensors'), L('органы чувств', 'the senses'), 'HC-SR04, TCRT5000, MPU-6050'],
              [L('Драйвер', 'Driver'), L('нервы к мышцам', 'nerves to muscles'), 'L298N, TB6612'],
              [L('Моторы', 'Motors'), L('мышцы', 'muscles'), L('мотор-редуктор TT, сервоприводы', 'TT gear motor, servos')],
              [L('Питание', 'Power'), L('еда', 'food'), L('батарейки, аккумуляторы, LM2596', 'batteries, cells, LM2596')],
              [L('Экран, пищалка', 'Screen, buzzer'), L('голос и лицо', 'voice and face'), 'LCD 1602, OLED'],
            ]}
          />
          <Box>{L('Цикл любого робота — «почувствовал → решил → сделал», и так тысячи раз в секунду. В программе это вечный цикл: loop() в Arduino или while True: в Python.', 'Every robot’s cycle is “sense → think → act”, thousands of times a second. In a program it is the endless loop: loop() in Arduino or while True: in Python.')}</Box>
        </>
      ),
    },
    {
      title: L('Электричество простыми словами', 'Electricity in plain words'),
      body: (
        <>
          <P>{L('Представь воду в трубах. Напряжение U (вольты, В) — это давление: насколько сильно «толкают» заряды. Ток I (амперы, А; миллиамперы, мА) — сколько зарядов протекает за секунду. Сопротивление R (омы, Ом) — насколько узкая труба. Их связывает закон Ома: I = U / R.', 'Think of water in pipes. Voltage U (volts, V) is the pressure: how hard the charges are pushed. Current I (amps, A; milliamps, mA) is how much charge flows each second. Resistance R (ohms, Ω) is how narrow the pipe is. Ohm’s law ties them: I = U / R.')}</P>
          <P>{L('Чтобы ток пошёл, цепь должна быть замкнута: от плюса через деталь обратно к минусу (GND). Разрыв в одном месте — и ничего не работает.', 'For current to flow the circuit must be closed: from plus through the part back to minus (GND). One break anywhere and nothing works.')}</P>
          <div className="text-sm font-medium text-ink">{L('Попробуй: подбери резистор для светодиода', 'Try it: pick a resistor for an LED')}</div>
          <OhmLab lang={lang} />
          <Box tone="warn">{L('Короткое замыкание — это провод от 5V прямо к GND, без детали между ними. Сопротивление почти ноль, ток огромный — греется и горит. Верстак ловит такие ошибки и не запускает схему.', 'A short circuit is a wire from 5V straight to GND with no part between. Resistance is almost zero, the current is huge: things heat up and burn. The workbench catches this and will not run the circuit.')}</Box>
          <Table
            head={[L('Величина', 'Quantity'), L('Обозначение', 'Symbol'), L('Единица', 'Unit'), L('Типичное в роботе', 'Typical in a robot')]}
            rows={[
              [L('Напряжение', 'Voltage'), 'U', L('вольт, В', 'volt, V'), L('5 В логика, 6–12 В моторы', '5 V logic, 6–12 V motors')],
              [L('Ток', 'Current'), 'I', L('ампер, А', 'amp, A'), L('20 мА светодиод, 0,2–1 А мотор', '20 mA an LED, 0.2–1 A a motor')],
              [L('Сопротивление', 'Resistance'), 'R', L('ом, Ом', 'ohm, Ω'), L('220 Ом – 10 кОм', '220 Ω – 10 kΩ')],
              [L('Мощность', 'Power'), 'P = U·I', L('ватт, Вт', 'watt, W'), L('0,1 Вт светодиод, 3 Вт мотор', '0.1 W an LED, 3 W a motor')],
            ]}
          />
        </>
      ),
    },
    {
      title: L('Цифровое, аналоговое и ШИМ', 'Digital, analog and PWM'),
      body: (
        <>
          <P>{L('Плата понимает напряжение двумя способами. Цифровой вывод знает только два состояния: HIGH (≈ 5 В, единица) и LOW (0 В, ноль). Так включают светодиод и читают кнопку.', 'A board understands voltage in two ways. A digital pin knows only two states: HIGH (≈ 5 V, a one) and LOW (0 V, a zero). That is how an LED is switched and a button read.')}</P>
          <P>{L('Аналоговый вход измеряет напряжение точно — превращает 0–5 В в число 0–1023. Так читают потенциометр, датчик света, датчик линии.', 'An analog input measures the voltage precisely, turning 0–5 V into a number 0–1023. That is how a potentiometer, a light sensor and a line sensor are read.')}</P>
          <AdcLab lang={lang} />
          <P>{L('А вот настоящего «аналогового выхода» у Uno нет. Вместо него — ШИМ: вывод очень быстро включается и выключается, и важна доля времени во включённом состоянии.', 'But the Uno has no true analog output. Instead there is PWM: the pin switches on and off very fast, and what matters is the share of time it is on.')}</P>
          <PwmLab lang={lang} />
          <Table
            head={[L('Что нужно', 'You need'), L('Команда', 'Command'), L('Выводы Uno', 'Uno pins')]}
            rows={[
              [L('Включить / выключить', 'Switch on / off'), 'digital_write(pin, HIGH)', 'D0–D13, A0–A5'],
              [L('Узнать, нажата ли кнопка', 'Is a button pressed'), 'digital_read(pin)', 'D0–D13, A0–A5'],
              [L('Измерить напряжение', 'Measure a voltage'), 'analog_read(A0)', 'A0–A5'],
              [L('Яркость / скорость', 'Brightness / speed'), 'analog_write(pin, 0…255)', '~3, ~5, ~6, ~9, ~10, ~11'],
            ]}
          />
          <Box>{L('Значок «~» рядом с номером вывода на плате означает ШИМ. Наведи на гнездо на верстаке — подсказка скажет то же самое.', 'A “~” next to a pin number on the board means PWM. Hover a socket on the workbench and the tip says the same.')}</Box>
        </>
      ),
    },
    {
      title: L('Питание и «земля»', 'Power and ground'),
      body: (
        <>
          <P>{L('GND — «земля», общий минус. Все детали схемы должны иметь общий GND, иначе сигнал плате не с чем сравнить. Это самая частая причина «ничего не работает».', 'GND is the ground, the common minus. Every part of a circuit must share one GND, or the board has nothing to compare a signal with. It is the commonest cause of “nothing works”.')}</P>
          <Table
            head={[L('Вывод', 'Pin'), L('Что это', 'What it is'), L('Сколько даёт', 'How much')]}
            rows={[
              ['5V', L('выход стабилизатора платы', 'the board regulator’s output'), L('≈ 400–500 мА на всё', '≈ 400–500 mA for everything')],
              ['3.3V', L('выход для модулей на 3,3 В', 'an output for 3.3 V modules'), L('до 50 мА (Uno)', 'up to 50 mA (Uno)')],
              ['Vin', L('вход 7–12 В от батареи', 'a 7–12 V input from a battery'), '—'],
              [L('Цифровой вывод', 'A digital pin'), L('сигнал, не питание!', 'a signal, not power!'), L('20 мА (предел 40)', '20 mA (40 max)')],
            ]}
          />
          <Box tone="warn">{L('Моторы и сервоприводы нельзя питать от выводов платы. В рывке мотор берёт до ампера — напряжение проседает, и плата перезагружается. Моторам — свой источник (батареи через драйвер), сервоприводам — отдельные 5–6 В (например, через LM2596). GND всех источников соединяют вместе.', 'Motors and servos must not be powered from the board’s pins. A motor jerk draws up to an amp: the voltage sags and the board resets. Motors get their own supply (batteries through a driver), servos a separate 5–6 V (say through an LM2596). The GNDs of all supplies are joined together.')}</Box>
          <P>{L('Платы бывают с логикой 5 В (Arduino Uno, Nano, Mega) и 3,3 В (ESP32, Pico, STM32, Raspberry Pi). Подать 5 В на вход платы 3,3 В — значит, возможно, сжечь вывод. Выручает делитель напряжения из двух резисторов:', 'Boards come with 5 V logic (Arduino Uno, Nano, Mega) and 3.3 V logic (ESP32, Pico, STM32, Raspberry Pi). Putting 5 V into a 3.3 V board’s input may burn the pin. A divider of two resistors saves the day:')}</P>
          <DividerLab lang={lang} />
        </>
      ),
    },
    {
      title: L('Как читать характеристики детали', 'How to read a part’s specs'),
      body: (
        <>
          <P>{L('Перед покупкой и подключением любой детали смотри на четыре вещи. Они есть в карточке каждой детали во вкладке «Урок».', 'Before buying and wiring any part look at four things. They are on every part’s card in the Lesson tab.')}</P>
          <ol className="flex flex-col gap-2 text-[14.5px] leading-relaxed text-ink list-decimal pl-5">
            <li>{L('Питание: на сколько вольт рассчитана деталь (3,3 В? 5 В? 6–12 В?).', 'Supply: what voltage the part is for (3.3 V? 5 V? 6–12 V?).')}</li>
            <li>{L('Ток: сколько она берёт. Сложи токи всех деталей — хватит ли источника?', 'Current: how much it draws. Add up all the parts: is the supply enough?')}</li>
            <li>{L('Подключение: цифровой вывод, аналоговый, ШИМ или шина (I²C, UART, SPI). Хватит ли таких выводов у платы?', 'Connection: a digital pin, analog, PWM or a bus (I²C, UART, SPI). Does the board have enough of those?')}</li>
            <li>{L('Логика: какой уровень сигнала она выдаёт и ждёт — совпадает ли с платой?', 'Logic: what signal level it gives and expects: does it match the board?')}</li>
          </ol>
          <P>{L('Пример. Дальномер HC-SR04: питание 5 В, ток 15 мА, два цифровых вывода (Trig, Echo), логика 5 В. С Uno — подключаем напрямую. С ESP32 — Echo через делитель 1 кОм / 2 кОм.', 'Example. The HC-SR04 rangefinder: 5 V supply, 15 mA, two digital pins (Trig, Echo), 5 V logic. With an Uno it wires straight in. With an ESP32, Echo goes through a 1 kΩ / 2 kΩ divider.')}</P>
          <Box>{L('Именно эти проверки делает игра «Робо-мастерская»: шкалы выводов и тока, логика платы и предупреждения.', 'These are exactly the checks the Robot workshop game makes: the pin and current meters, the board logic and the warnings.')}</Box>
        </>
      ),
    },
    {
      title: L('Верстак: собрать и запрограммировать', 'The workbench: wire and program'),
      body: (
        <>
          <P>{L('На верстаке — плата Arduino Uno и детали. Соединение делается в два нажатия: золотой кружок вывода детали → гнездо на краю платы. Провод окрашивается по типу вывода. Нажатие на провод удаляет его.', 'The workbench holds an Arduino Uno and parts. A wire takes two taps: a part’s gold pin dot → a socket on the board’s edge. The wire takes the colour of the pin type. Tapping a wire deletes it.')}</P>
          <ol className="flex flex-col gap-2 text-[14.5px] leading-relaxed text-ink list-decimal pl-5">
            <li>{L('Выбери миссию — справа появятся цель, объяснение и шаги.', 'Pick a mission: the goal, the explanation and the steps appear on the right.')}</li>
            <li>{L('Соединяй провода. Панель «Проверка соединений» сразу зеленеет у верно подключённых деталей и подсказывает остальное.', 'Lay the wires. The Connection check panel turns green for correctly wired parts and hints at the rest.')}</li>
            <li>{L('Застрял — «Подключить за меня» покажет образец.', 'Stuck? “Wire it for me” shows the sample.')}</li>
            <li>{L('Под верстаком — программа. Она пишется сама по твоей схеме. Меняй её: числа, условия, добавляй команды. После твоей правки она больше не переписывается сама («Авто по схеме» вернёт её).', 'Under the bench is the program. It writes itself from your circuit. Change it: numbers, conditions, new commands. Once you edit it, it stops rewriting itself (“Auto from circuit” brings it back).')}</li>
            <li>{L('«Запустить» — схема оживает. Кнопку можно нажимать прямо на верстаке, а ручку, свет, расстояние и температуру — менять ползунками. Монитор порта показывает print() и предупреждения.', '“Run” brings the circuit to life. Press the button right on the bench and set the knob, light, distance and temperature with the sliders. The serial monitor shows print() and warnings.')}</li>
          </ol>
          <P>{L('Программа пишется на Python, но команды названы как в Arduino. Вкладка «Arduino C++» показывает тот же скетч для настоящей платы. Сравни:', 'The program is in Python, but the commands are named as in Arduino. The Arduino C++ tab shows the same sketch for a real board. Compare:')}</P>
          <div className="grid md:grid-cols-2 gap-3">
            <Code>{`# Python на верстаке
LED = 13
pin_mode(LED, OUTPUT)

while True:
    digital_write(LED, HIGH)
    delay(500)
    digital_write(LED, LOW)
    delay(500)`}</Code>
            <Code>{`// Arduino C++
const int LED = 13;
void setup() {
  pinMode(LED, OUTPUT);
}
void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}`}</Code>
          </div>
          <Table
            head={['Python', 'Arduino C++', L('Смысл', 'Meaning')]}
            rows={[
              ['while True:', 'void loop() { … }', L('повторять вечно', 'repeat forever')],
              ['x = 5', 'int x = 5;', L('переменная', 'a variable')],
              ['if a > 3:', 'if (a > 3) { … }', L('условие', 'a condition')],
              ['for i in range(10):', 'for (int i = 0; i < 10; i++)', L('повторить 10 раз', 'repeat 10 times')],
              ['def blink(n):', 'void blink(int n) { … }', L('своя функция', 'your own function')],
              ['print(x)', 'Serial.println(x);', L('в монитор порта', 'to the serial monitor')],
            ]}
          />
          <Box>{L('Свободная сборка: добавь любые детали из 12 — от кнопки до экрана и мотора — и собери что хочешь. Пример идеи: дальномер + сервопривод + экран = «радар», который показывает расстояние и поворачивает стрелку.', 'Free build: add any of the 12 parts, from a button to a screen and a motor, and build anything. An idea: a rangefinder + a servo + a screen = a “radar” that shows the distance and turns a pointer.')}</Box>
          <Button size="sm" className="self-start" onPress={() => go('bench')}>
            {L('На верстак', 'To the workbench')} <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </>
      ),
    },
    {
      title: L('Шины: I²C, UART, SPI', 'Buses: I²C, UART, SPI'),
      body: (
        <>
          <P>{L('Сложные модули (экраны, гироскопы, Bluetooth) передают не одно число, а много данных. Для этого есть шины — договорённости, как передавать байты по нескольким проводам.', 'Complex modules (screens, gyros, Bluetooth) send not one number but lots of data. For that there are buses: agreements on how to send bytes over a few wires.')}</P>
          <Table
            head={[L('Шина', 'Bus'), L('Провода', 'Wires'), L('Особенность', 'Feature'), L('Пример', 'Example')]}
            rows={[
              ['I²C', 'SDA, SCL', L('до 100+ устройств на двух проводах, у каждого свой адрес', 'up to 100+ devices on two wires, each with an address'), 'LCD 1602 (0x27), MPU-6050 (0x68), OLED (0x3C)'],
              ['UART', 'TX, RX', L('один к одному, провода крест-накрест: TX → RX', 'one to one, crossed wires: TX → RX'), L('Bluetooth HC-05, GPS, связь с компьютером', 'HC-05 Bluetooth, GPS, the computer link')],
              ['SPI', 'MOSI, MISO, SCK, CS', L('самая быстрая, у каждого устройства свой провод CS', 'the fastest, each device has its own CS wire'), L('SD-карта, цветные дисплеи', 'SD cards, colour displays')],
            ]}
          />
          <Box>{L('На Uno шина I²C выведена дважды: гнёзда SDA/SCL у USB и выводы A4/A5 — это одни и те же провода. Верстак засчитает любой вариант.', 'On the Uno the I²C bus appears twice: the SDA/SCL sockets by the USB and pins A4/A5 are the same wires. The workbench accepts either.')}</Box>
        </>
      ),
    },
    {
      title: L('Частые ошибки и как их найти', 'Common mistakes and how to find them'),
      body: (
        <>
          <Table
            head={[L('Симптом', 'Symptom'), L('Вероятная причина', 'Likely cause'), L('Что делать', 'What to do')]}
            rows={[
              [L('Ничего не работает', 'Nothing works'), L('нет общего GND', 'no shared GND'), L('соедини GND всех источников и модулей', 'join the GND of all supplies and modules')],
              [L('Светодиод не горит', 'The LED is dark'), L('перевёрнут или нет резистора/GND', 'reversed, or no resistor/GND'), L('длинная ножка — к выводу', 'the long leg goes to the pin')],
              [L('Кнопка «нажимается сама»', 'The button “presses itself”'), L('вход висит в воздухе', 'the input is floating'), 'pin_mode(pin, INPUT_PULLUP)'],
              [L('Яркость не меняется', 'Brightness will not change'), L('вывод без ШИМ', 'a pin without PWM'), L('перенеси на ~3, 5, 6, 9, 10, 11', 'move it to ~3, 5, 6, 9, 10, 11')],
              [L('Плата перезагружается', 'The board keeps resetting'), L('моторы/серво от 5V платы', 'motors/servos on the board’s 5V'), L('отдельное питание + общий GND', 'a separate supply + a shared GND')],
              [L('Дальномер даёт 0', 'The rangefinder reads 0'), L('Trig и Echo перепутаны', 'Trig and Echo swapped'), L('сверь выводы в distance(TRIG, ECHO)', 'check the pins in distance(TRIG, ECHO)')],
              [L('Экран пустой', 'The screen is blank'), L('SDA/SCL перепутаны или контраст', 'SDA/SCL swapped, or contrast'), L('SDA → A4, SCL → A5; подкрути контраст', 'SDA → A4, SCL → A5; turn the contrast')],
              [L('Ошибка в программе', 'An error in the program'), L('опечатка, отступ, нет «:»', 'a typo, an indent, a missing “:”'), L('смотри номер строки в мониторе порта', 'see the line number in the serial monitor')],
            ]}
          />
          <Box>{L('Метод отладки: проверяй по одной детали. Убери всё лишнее, добейся, чтобы заработала одна часть, и добавляй следующую. print() в нужных местах покажет, что «думает» программа.', 'The debugging method: check one part at a time. Remove everything else, get one piece working, then add the next. print() in the right places shows what the program “thinks”.')}</Box>
        </>
      ),
    },
    {
      title: L('Дорожная карта: от мигалки к роботу', 'A road map: from a blinker to a robot'),
      body: (
        <>
          <ol className="flex flex-col gap-3">
            {[
              [L('Неделя 1', 'Week 1'), L('Мигалка, кнопка, диммер (миссии 1–3). Цифровое, аналоговое, ШИМ.', 'Blink, button, dimmer (missions 1–3). Digital, analog, PWM.')],
              [L('Неделя 2', 'Week 2'), L('Сервопривод, парктроник, ночник (миссии 4–6). Датчики и решения «если».', 'Servo, parking sensor, night light (missions 4–6). Sensors and “if” decisions.')],
              [L('Неделя 3', 'Week 3'), L('Сигнализация, метеостанция, мотор (миссии 7–9). Шина I²C и драйвер.', 'Alarm, weather station, motor (missions 7–9). The I²C bus and a driver.')],
              [L('Неделя 4', 'Week 4'), L('«Робо-мастерская»: заказы 1–5. Учимся выбирать детали под задачу.', 'Robot workshop: orders 1–5. Learning to choose parts for a job.')],
              [L('Неделя 5', 'Week 5'), L('Робот-конструктор: езда по линии и дальномер с регуляторами (лаборатория «Робот-конструктор»).', 'The robot lab: line following and the rangefinder with controllers.')],
              [L('Неделя 6', 'Week 6'), L('Свободная сборка и заказы 6–8: свой проект от идеи до схемы и программы.', 'Free build and orders 6–8: your own project from idea to circuit and program.')],
            ].map(([w, tx], i) => (
              <li key={i} className="flex gap-3 rounded-xl border border-line bg-surface p-3">
                <span className="shrink-0 font-mono text-xs text-[#12A594] w-16 pt-0.5">{w}</span>
                <span className="text-[14.5px] leading-relaxed text-ink">{tx}</span>
              </li>
            ))}
          </ol>
          <Box>{L('Настоящую плату Arduino Uno или клон Nano можно купить за несколько долларов: скетч из вкладки «Arduino C++» заработает на ней так же, как на верстаке.', 'A real Arduino Uno or a Nano clone costs a few dollars: the sketch from the Arduino C++ tab runs on it just as on the workbench.')}</Box>
        </>
      ),
    },
  ];

  const c = CHAPTERS[ch];
  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-6 items-start">
      <nav className="flex flex-col gap-1 rounded-xl border border-line bg-surface p-2 lg:sticky lg:top-20">
        <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-medium text-ink-2">
          <BookOpen className="w-3.5 h-3.5" /> {L('Гайд', 'Guide')} · {read.size}/{CHAPTERS.length}
        </div>
        {CHAPTERS.map((x, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setCh(i);
              mark(i);
            }}
            className={`text-left flex gap-2 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors ${i === ch ? 'bg-[#12A594]/12 text-ink font-medium' : 'text-ink-2 hover:bg-muted'}`}
          >
            <span className="font-mono text-xs w-5 pt-0.5 text-ink-3">{String(i + 1).padStart(2, '0')}</span>
            <span className="flex-1">{x.title}</span>
            {read.has(i) && <Check className="w-3.5 h-3.5 mt-0.5 text-[#12A594] shrink-0" />}
          </button>
        ))}
      </nav>
      <article className="flex flex-col gap-4 min-w-0">
        <div>
          <span className="font-mono text-xs text-[#12A594]">
            {L('Глава', 'Chapter')} {ch + 1} / {CHAPTERS.length}
          </span>
          <h2 className="font-serif text-[28px] leading-tight text-ink">{c.title}</h2>
        </div>
        {c.body}
        <div className="flex justify-between border-t border-line pt-4">
          <Button variant="ghost" className="text-sm" isDisabled={ch === 0} onPress={() => (setCh(ch - 1), mark(ch - 1))}>
            ← {L('Назад', 'Back')}
          </Button>
          <Button className="text-sm" isDisabled={ch === CHAPTERS.length - 1} onPress={() => (setCh(ch + 1), mark(ch + 1), window.scrollTo({ top: 0, behavior: 'smooth' }))}>
            {L('Дальше', 'Next')} →
          </Button>
        </div>
      </article>
    </div>
  );
};

export default Guide;
