// Runs a workbench program on a real MicroPython board (Raspberry Pi Pico, ESP32) over Web Serial, from the browser.
// The board is put into the raw REPL; a prelude defines the same Arduino-style commands the workbench has
// (digital_write, analog_read, servo_write, distance, tone…) on top of `machine`, then the program is executed and
// its output streamed back. Pin numbers on a real board are its GPIO numbers.

export type RealBoard = 'pico' | 'esp32';

export const BOARD_INFO: Record<RealBoard, { name: string; led: number | string; analog: number[]; note: { ru: string; en: string } }> = {
  pico: {
    name: 'Raspberry Pi Pico',
    led: "'LED'",
    analog: [26, 27, 28, 26, 27, 28],
    note: { ru: 'Номер вывода = номер GP. A0–A2 — это GP26–GP28. LED_BUILTIN — светодиод на плате.', en: 'Pin number = GP number. A0–A2 are GP26–GP28. LED_BUILTIN is the on-board LED.' },
  },
  esp32: {
    name: 'ESP32',
    led: 2,
    analog: [36, 39, 34, 35, 32, 33],
    note: { ru: 'Номер вывода = номер GPIO. A0–A5 — это GPIO 36, 39, 34, 35, 32, 33. Логика 3,3 В!', en: 'Pin number = GPIO number. A0–A5 are GPIO 36, 39, 34, 35, 32, 33. 3.3 V logic!' },
  },
};

/** the Arduino-style commands on top of MicroPython's `machine` */
export function prelude(board: RealBoard) {
  const b = BOARD_INFO[board];
  const a = b.analog;
  return `import machine, time, math
try:
    import dht as _dht
except ImportError:
    _dht = None
HIGH = 1
LOW = 0
OUTPUT = 'OUTPUT'
INPUT = 'INPUT'
INPUT_PULLUP = 'INPUT_PULLUP'
A0, A1, A2, A3, A4, A5 = ${a.join(', ')}
LED_BUILTIN = ${b.led}
_pins = {}
_pwm = {}
_dhts = {}
_t0 = time.ticks_ms()
def _pin(n, out):
    p = _pins.get(n)
    if p is None or out is not None:
        p = machine.Pin(n, machine.Pin.OUT if out else machine.Pin.IN)
        _pins[n] = p
    return p
def _free(n):
    if n in _pwm:
        _pwm.pop(n).deinit()
def pin_mode(n, mode):
    _free(n)
    if mode == OUTPUT:
        _pins[n] = machine.Pin(n, machine.Pin.OUT)
    else:
        _pins[n] = machine.Pin(n, machine.Pin.IN, machine.Pin.PULL_UP if mode == INPUT_PULLUP else None)
def digital_write(n, v):
    _free(n)
    p = _pins.get(n) or _pin(n, True)
    p.value(1 if v else 0)
def digital_read(n):
    return (_pins.get(n) or _pin(n, False)).value()
def analog_read(n):
    return machine.ADC(machine.Pin(n)).read_u16() >> 6
def _pwm_on(n, f):
    p = _pwm.get(n)
    if p is None:
        p = machine.PWM(machine.Pin(n))
        _pwm[n] = p
    p.freq(int(f))
    return p
def analog_write(n, v):
    _pwm_on(n, 1000).duty_u16(int(max(0, min(255, v)) * 257))
def delay(ms):
    time.sleep_ms(int(ms))
def millis():
    return time.ticks_diff(time.ticks_ms(), _t0)
def servo_write(n, angle):
    us = 500 + max(0, min(180, angle)) * 2000 / 180
    _pwm_on(n, 50).duty_u16(int(us * 65535 / 20000))
def distance(trig, echo):
    t = machine.Pin(trig, machine.Pin.OUT)
    e = machine.Pin(echo, machine.Pin.IN)
    t.value(0)
    time.sleep_us(2)
    t.value(1)
    time.sleep_us(10)
    t.value(0)
    d = machine.time_pulse_us(e, 1, 30000)
    return 0 if d < 0 else round(d * 0.0343 / 2, 1)
def no_tone(n):
    if n in _pwm:
        _pwm[n].duty_u16(0)
def tone(n, freq, dur=None):
    _pwm_on(n, freq).duty_u16(32768)
    if dur:
        time.sleep_ms(int(dur))
        no_tone(n)
def _sensor(n):
    s = _dhts.get(n)
    if s is None:
        s = _dht.DHT11(machine.Pin(n))
        _dhts[n] = s
    s.measure()
    return s
def temperature(n):
    return _sensor(n).temperature()
def humidity(n):
    return _sensor(n).humidity()
def lcd_print(row, text):
    print('[LCD ' + str(row) + ']', text)
def lcd_clear():
    pass
def sin(d):
    return math.sin(math.radians(d))
def cos(d):
    return math.cos(math.radians(d))
def sqrt(x):
    return math.sqrt(x)
`;
}

type Ser = {
  open: (o: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  readable: ReadableStream<Uint8Array>;
  writable: WritableStream<Uint8Array>;
};

export const serialSupported = () => typeof navigator !== 'undefined' && 'serial' in navigator;

/** a connection to a MicroPython board in the raw REPL */
export class MicroBoard {
  private port: Ser | null = null;
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null;
  private buf = '';
  private okBuf = '';
  /** text from the program; `err` marks a traceback */
  onOutput: (text: string, err: boolean) => void = () => undefined;
  onClose: () => void = () => undefined;
  private phase: 'idle' | 'ok' | 'out' | 'err' = 'idle';
  private waiters: { test: (s: string) => boolean; done: () => void }[] = [];

  async connect() {
    const serial = (navigator as unknown as { serial: { requestPort: () => Promise<Ser> } }).serial;
    this.port = await serial.requestPort();
    await this.port.open({ baudRate: 115200 });
    this.writer = this.port.writable.getWriter();
    this.reader = this.port.readable.getReader();
    void this.pump();
  }

  private async pump() {
    const dec = new TextDecoder();
    try {
      for (;;) {
        const { value, done } = await this.reader!.read();
        if (done) break;
        this.feed(dec.decode(value, { stream: true }));
      }
    } catch {
      /* the cable was pulled or the port closed */
    }
    this.onClose();
  }

  /** splits the raw REPL stream: "OK", the output, \x04, the error, \x04, ">" */
  private feed(chunk: string) {
    this.buf += chunk;
    this.waiters = this.waiters.filter((w) => {
      if (w.test(this.buf)) {
        w.done();
        return false;
      }
      return true;
    });
    if (this.phase === 'idle') return;
    let s = chunk;
    while (s.length) {
      if (this.phase === 'ok') {
        // "OK" may arrive split over two reads
        this.okBuf += s;
        const i = this.okBuf.indexOf('OK');
        if (i < 0) return;
        s = this.okBuf.slice(i + 2);
        this.okBuf = '';
        this.phase = 'out';
        continue;
      }
      const end = s.indexOf('\x04');
      const part = end < 0 ? s : s.slice(0, end);
      if (part) this.onOutput(part.replace(/\r/g, ''), this.phase === 'err');
      if (end < 0) return;
      s = s.slice(end + 1);
      if (this.phase === 'out') this.phase = 'err';
      else {
        this.phase = 'idle';
        return;
      }
    }
  }

  private wait(test: (s: string) => boolean, ms = 3000) {
    return new Promise<void>((resolve, reject) => {
      if (test(this.buf)) return resolve();
      const h = window.setTimeout(() => reject(new Error('timeout')), ms);
      this.waiters.push({ test, done: () => (window.clearTimeout(h), resolve()) });
    });
  }

  private async write(text: string) {
    const bytes = new TextEncoder().encode(text);
    // small pieces, so the board's input buffer keeps up
    for (let i = 0; i < bytes.length; i += 128) {
      await this.writer!.write(bytes.slice(i, i + 128));
      await new Promise((r) => setTimeout(r, 8));
    }
  }

  /** stop whatever runs and enter the raw REPL */
  async enterRaw() {
    this.phase = 'idle';
    this.buf = '';
    await this.write('\r\x03\x03');
    await new Promise((r) => setTimeout(r, 150));
    this.buf = '';
    await this.write('\x01');
    await this.wait((s) => s.includes('raw REPL'), 3000);
    await this.wait((s) => s.trimEnd().endsWith('>'), 1500).catch(() => undefined);
  }

  /** executes code in the raw REPL; resolves when the board has accepted it */
  async exec(code: string, show = true) {
    this.buf = '';
    this.okBuf = '';
    this.phase = show ? 'ok' : 'idle';
    await this.write(code.replace(/\r\n/g, '\n'));
    await this.write('\x04');
    if (!show) await this.wait((s) => /OK[\s\S]*\x04[\s\S]*\x04/.test(s), 6000);
  }

  /** runs a program: the prelude first (silently), then the program with its output */
  async run(board: RealBoard, program: string) {
    await this.enterRaw();
    await this.exec(prelude(board), false);
    await new Promise((r) => setTimeout(r, 50));
    await this.wait((s) => s.trimEnd().endsWith('>'), 1500).catch(() => undefined);
    await this.exec(program, true);
  }

  /** stops the running program (Ctrl-C) */
  async stop() {
    await this.write('\x03');
  }

  /** saves prelude + program as main.py, so the board runs it on its own at power-up */
  async save(board: RealBoard, program: string) {
    await this.enterRaw();
    const text = `${prelude(board)}\n${program}\n`;
    const parts: string[] = [];
    for (let i = 0; i < text.length; i += 200) parts.push(text.slice(i, i + 200));
    const code = `f = open('main.py', 'w')\n${parts.map((p) => `f.write(${JSON.stringify(p)})`).join('\n')}\nf.close()\nprint('saved')`;
    await this.exec(code, true);
  }

  async disconnect() {
    try {
      await this.write('\x02'); // back to the normal REPL
      this.reader?.cancel();
      this.reader?.releaseLock();
      this.writer?.releaseLock();
      await this.port?.close();
    } catch {
      /* already gone */
    }
    this.port = null;
  }
}
