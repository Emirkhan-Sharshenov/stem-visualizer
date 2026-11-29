export type T2 = { ru: string; en: string };

export type Cat = 'boards' | 'sensors' | 'motion' | 'power' | 'output';
export type PinKind = 'power' | 'gnd' | 'digital' | 'analog' | 'bus' | 'ctrl' | 'nc';
export type Level = 1 | 2 | 3;

/** a contact: its name, kind and (optionally) what it is for */
export type Pin = [name: string, kind: PinKind, note?: string];

/** a row of pins, in cm from the board centre; `along` is the direction the row runs */
export interface Header {
  x: number;
  z: number;
  along: 'x' | 'z';
  pins: Pin[];
  /** plastic sockets (female) or bare pins sticking up (male), pins pointing down (under the board) or pads on the edge */
  style: 'female' | 'male' | 'down' | 'pads' | 'wire';
  /** two rows side by side: the second row's pins, same direction */
  row2?: Pin[];
  /** a header can be a numbered part with its own card */
  name?: T2;
  note?: T2;
}

export type PartKind =
  | 'chip'
  | 'box'
  | 'cyl'
  | 'usbb'
  | 'usbmicro'
  | 'usbc'
  | 'usba'
  | 'jack'
  | 'crystal'
  | 'cap'
  | 'led'
  | 'button'
  | 'can'
  | 'antenna'
  | 'transducer'
  | 'pot'
  | 'knob'
  | 'terminal'
  | 'heatsink'
  | 'screen'
  | 'dome'
  | 'hdmi'
  | 'eth'
  | 'cell'
  | 'shaft'
  | 'coil';

export interface Part {
  kind: PartKind;
  /** centre on the board, cm */
  x: number;
  z: number;
  /** footprint and height, cm */
  w: number;
  d: number;
  h?: number;
  /** height of the bottom above the board top (for parts standing on others) */
  y?: number;
  /** turn about the vertical axis, degrees */
  rot?: number;
  color?: number;
  /** printing on top */
  text?: string;
  /** chip legs */
  legs?: 'dip' | 'qfp' | 'soic' | 'none';
  /** number of terminals, fins, etc. */
  n?: number;
  /** under the board */
  under?: boolean;
  /** a numbered part with its card; parts without a name are decoration */
  name?: T2;
  note?: T2;
}

export interface ModelSpec {
  /** the printed board; null for parts that are not boards (a motor, a battery) */
  pcb: { w: number; d: number; color: number; th?: number; holes?: [number, number][]; silk?: { t: string; x: number; z: number; s?: number }[]; round?: number } | null;
  parts: Part[];
  headers: Header[];
}

export interface Item {
  id: string;
  cat: Cat;
  brand: string;
  year: number;
  title: string | T2;
  tagline: T2;
  level: Level;
  short: T2;
  /** six key numbers for the cards */
  stats: [T2, string][];
  specs: [T2, T2][];
  strengths: T2[];
  pitfalls: T2[];
  pinNotes: { title: T2; text: T2 }[];
  code: { title: T2; lang: 'C++' | 'MicroPython' | 'Python'; src: T2 };
  ideas: T2[];
  facts: T2[];
  /** values for the comparison table of its category */
  row: (string | T2)[];
  model: ModelSpec;
}
