// Builds a component's 3D model from its description: the printed board, the parts on it (each numbered part is
// its own group, so the camera can fly to it, a quiz can ask for it and the assembly game can move it) and the pins.
// Units are centimetres; the board top is at y = 0.

import * as THREE from 'three';
import type { PartInfo } from '../../lib/three/ThreeStage';
import type { Header, Item, Part, Pin, PinKind, T2 } from './types';

export const PIN_COLORS: Record<PinKind, number> = {
  power: 0xe5484d,
  gnd: 0x3b3f4a,
  digital: 0x3e7bfa,
  analog: 0x30a46c,
  bus: 0xa35be0,
  ctrl: 0xf5a524,
  nc: 0x8a8f98,
};
export const PIN_KIND_NAMES: Record<PinKind, T2> = {
  power: { ru: 'Питание', en: 'Power' },
  gnd: { ru: 'Земля (GND)', en: 'Ground (GND)' },
  digital: { ru: 'Цифровой', en: 'Digital' },
  analog: { ru: 'Аналоговый', en: 'Analog' },
  bus: { ru: 'Шины: UART, I²C, SPI', en: 'Buses: UART, I²C, SPI' },
  ctrl: { ru: 'Управление: RESET, EN, BOOT', en: 'Control: RESET, EN, BOOT' },
  nc: { ru: 'Не подключён / прочее', en: 'Not connected / other' },
};

const std = (color: number, roughness = 0.55, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const METAL = () => std(0xc9ced6, 0.28, 0.9);
const GOLD = () => std(0xd9b45c, 0.32, 0.85);
const BLACK = () => std(0x16171b, 0.5);

function canvasTex(w: number, d: number, base: string | null, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, res = 512) {
  const W = res;
  const H = Math.max(16, Math.round((res * d) / w));
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d')!;
  if (base) {
    c.fillStyle = base;
    c.fillRect(0, 0, W, H);
  }
  draw(c, W, H);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;
const font = (px: number, w = 600) => `${w} ${px}px Inter, Arial, sans-serif`;

/** a box whose top face carries a texture */
function texBox(w: number, h: number, d: number, side: THREE.Material, top: THREE.Texture) {
  const t = new THREE.MeshStandardMaterial({ map: top, roughness: 0.5 });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, t, side, side, side]);
}
function labelTop(w: number, d: number, color: number, text: string, ink = '#d6d9e0') {
  return canvasTex(w, d, hex(color), (c, W, H) => {
    c.fillStyle = ink;
    const s = Math.min(H * 0.42, (W * 1.5) / Math.max(4, text.length));
    c.font = font(s);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const lines = text.split('\n');
    lines.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * s * 1.15));
  });
}

/* ---------- parts ---------- */

function buildPart(p: Part): THREE.Group {
  const g = new THREE.Group();
  const h = p.h ?? 0.2;
  const add = (m: THREE.Object3D, y = 0) => {
    m.position.y += y;
    g.add(m);
    return m;
  };
  const box = (w: number, hh: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  const cyl = (r: number, hh: number, m: THREE.Material, x = 0, y = 0, z = 0, seg = 24) => {
    const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, hh, seg), m);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  switch (p.kind) {
    case 'chip': {
      const col = p.color ?? 0x141518;
      const body = p.text ? texBox(p.w, h, p.d, std(col, 0.4), labelTop(p.w, p.d, col, p.text, '#b9bcc4')) : new THREE.Mesh(new THREE.BoxGeometry(p.w, h, p.d), std(col, 0.4));
      add(body, h / 2 + (p.legs === 'dip' ? 0.08 : 0.02));
      const legs = p.legs ?? 'soic';
      const lm = METAL();
      if (legs === 'dip' || legs === 'soic') {
        const n = Math.max(2, Math.round(p.w / (legs === 'dip' ? 0.254 : 0.127)) - 1);
        const step = p.w / (n + 1);
        const geo = new THREE.BoxGeometry(legs === 'dip' ? 0.05 : 0.035, legs === 'dip' ? 0.22 : 0.05, legs === 'dip' ? 0.1 : 0.12);
        for (let i = 0; i < n; i++)
          for (const s of [-1, 1]) {
            const m = new THREE.Mesh(geo, lm);
            m.position.set(-p.w / 2 + step * (i + 1), legs === 'dip' ? 0.11 : 0.03, s * (p.d / 2 + (legs === 'dip' ? 0.03 : 0.05)));
            g.add(m);
          }
      } else if (legs === 'qfp') {
        const n = Math.max(3, Math.round(p.w / 0.06));
        const step = p.w / (n + 1);
        const geo = new THREE.BoxGeometry(0.025, 0.03, 0.09);
        for (let side = 0; side < 4; side++)
          for (let i = 0; i < n; i++) {
            const m = new THREE.Mesh(geo, lm);
            const a = -p.w / 2 + step * (i + 1);
            const e = p.w / 2 + 0.04;
            if (side < 2) m.position.set(a, 0.02, side ? e : -e);
            else {
              m.rotation.y = Math.PI / 2;
              m.position.set(side === 2 ? e : -e, 0.02, a);
            }
            g.add(m);
          }
      }
      break;
    }
    case 'box': {
      const col = p.color ?? 0x2a2c33;
      add(p.text ? texBox(p.w, h, p.d, std(col, 0.5), labelTop(p.w, p.d, col, p.text, col > 0x999999 ? '#222' : '#e6e8ee')) : new THREE.Mesh(new THREE.BoxGeometry(p.w, h, p.d), std(col, 0.5)), h / 2);
      break;
    }
    case 'cyl':
      cyl(p.w / 2, h, std(p.color ?? 0x2a2c33, 0.45, 0.1), 0, h / 2, 0, 32);
      break;
    case 'usbb':
      box(p.w, h, p.d, METAL(), 0, h / 2);
      box(0.05, h * 0.55, p.d * 0.62, BLACK(), -p.w / 2 - 0.001, h / 2);
      break;
    case 'usbmicro':
    case 'usbc':
    case 'usba': {
      const m = new THREE.Mesh(new THREE.BoxGeometry(p.w, h, p.d), METAL());
      add(m, h / 2);
      box(p.w * 0.6, h * 0.35, 0.02, BLACK(), 0, h / 2, -p.d / 2 - 0.001);
      if (p.kind === 'usba') box(p.w * 0.8, h * 0.15, 0.03, std(p.color ?? 0x2b5cd6, 0.5), 0, h * 0.62, -p.d / 2 - 0.002);
      break;
    }
    case 'jack':
      box(p.w, h, p.d, BLACK(), 0, h / 2);
      cyl(h * 0.28, 0.05, std(0x050505, 0.9), -p.w / 2 - 0.02, h / 2, 0).rotation.z = Math.PI / 2;
      break;
    case 'crystal': {
      // a metal can with rounded ends, lying along x and squashed to its height
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(p.d / 2, Math.max(0.01, p.w - p.d), 6, 16), METAL());
      m.rotation.z = Math.PI / 2;
      const wrap = new THREE.Group();
      wrap.add(m);
      wrap.scale.y = Math.min(1, h / p.d);
      add(wrap, Math.min(p.d, h) / 2);
      break;
    }
    case 'cap':
      cyl(p.w / 2, h, std(p.color ?? 0x1d2a66, 0.35), 0, h / 2, 0, 24);
      cyl(p.w / 2 - 0.02, 0.02, METAL(), 0, h + 0.005, 0, 24);
      break;
    case 'led': {
      const col = p.color ?? 0x46ff7a;
      if (h > 0.3) {
        // a through-hole LED: a dome on a cylinder with two legs
        cyl(p.w / 2, h - p.w / 2, std(col, 0.15, 0, { transparent: true, opacity: 0.85, emissive: col, emissiveIntensity: 0.35 }), 0, (h - p.w / 2) / 2, 0);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(p.w / 2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), std(col, 0.15, 0, { transparent: true, opacity: 0.85, emissive: col, emissiveIntensity: 0.35 }));
        add(dome, h - p.w / 2);
        cyl(p.w / 2 + 0.03, 0.08, std(col, 0.2, 0, { transparent: true, opacity: 0.9 }), 0, 0.04, 0);
      } else box(p.w, h, p.d, std(col, 0.3, 0, { emissive: col, emissiveIntensity: 0.9 }), 0, h / 2);
      break;
    }
    case 'button':
      box(p.w, h * 0.6, p.d, std(p.color ?? 0xb8bcc4, 0.35, 0.6), 0, h * 0.3);
      cyl(Math.min(p.w, p.d) * 0.3, h * 0.5, std(0x1b1b1f, 0.6), 0, h * 0.6 + h * 0.2, 0);
      break;
    case 'can': {
      const col = p.color ?? 0xc0c5cd;
      add(p.text ? texBox(p.w, h, p.d, std(col, 0.3, 0.85), labelTop(p.w, p.d, col, p.text, '#3a3d44')) : new THREE.Mesh(new THREE.BoxGeometry(p.w, h, p.d), std(col, 0.3, 0.85)), h / 2);
      break;
    }
    case 'antenna': {
      // a meandering copper trace
      const m = GOLD();
      const n = p.n ?? 5;
      const step = p.w / n;
      for (let i = 0; i < n; i++) {
        box(0.04, 0.012, p.d, m, -p.w / 2 + step * (i + 0.5), 0.006, 0);
        if (i < n - 1) box(step, 0.012, 0.04, m, -p.w / 2 + step * (i + 1), 0.006, i % 2 ? -p.d / 2 : p.d / 2);
      }
      break;
    }
    case 'transducer':
      cyl(p.w / 2, h, METAL(), 0, h / 2, 0, 32);
      cyl(p.w / 2 - 0.08, 0.03, std(0x2a2c31, 0.9), 0, h, 0, 32);
      {
        const mesh = new THREE.Mesh(new THREE.CircleGeometry(p.w / 2 - 0.1, 24), new THREE.MeshStandardMaterial({ color: 0x8f959e, roughness: 0.8, metalness: 0.5, wireframe: true }));
        mesh.rotation.x = -Math.PI / 2;
        add(mesh, h + 0.02);
      }
      break;
    case 'pot':
      box(p.w, h, p.d, std(p.color ?? 0x2a7fd6, 0.45), 0, h / 2);
      cyl(Math.min(p.w, p.d) * 0.3, 0.06, std(0xe8e8e2, 0.5), 0, h + 0.03, 0, 20);
      box(Math.min(p.w, p.d) * 0.4, 0.07, 0.04, std(0x777777, 0.5), 0, h + 0.05, 0);
      break;
    case 'knob':
      cyl(p.w / 2, h * 0.35, METAL(), 0, h * 0.175, 0, 24);
      cyl(p.w * 0.18, h * 0.65, METAL(), 0, h * 0.35 + h * 0.325, 0, 20);
      if (p.color) cyl(p.w * 0.45, h * 0.4, std(p.color, 0.5), 0, h * 0.8, 0, 24);
      break;
    case 'terminal': {
      const n = p.n ?? 2;
      box(p.w, h, p.d, std(p.color ?? 0x2a7fd6, 0.45), 0, h / 2);
      const along = p.w >= p.d;
      for (let i = 0; i < n; i++) {
        const o = ((i - (n - 1) / 2) * (along ? p.w : p.d)) / n;
        cyl(0.13, 0.04, METAL(), along ? o : 0, h + 0.02, along ? 0 : o, 12);
      }
      break;
    }
    case 'heatsink': {
      const n = p.n ?? 7;
      box(p.w, 0.25, p.d, BLACK(), 0, 0.125);
      for (let i = 0; i < n; i++) box(0.1, h, p.d, BLACK(), -p.w / 2 + 0.05 + (i * (p.w - 0.1)) / (n - 1), h / 2);
      break;
    }
    case 'screen': {
      box(p.w, h, p.d, std(0x1a1b1f, 0.4), 0, h / 2);
      const col = p.color ?? 0x2f6fde;
      const t = canvasTex(p.w * 0.9, p.d * 0.8, hex(col), (c, W, H) => {
        c.fillStyle = col === 0x050608 ? '#9ee7ff' : '#e9f2ff';
        const lines = (p.text ?? '').split('\n');
        const s = Math.min(H / (lines.length + 0.8), (W * 1.7) / Math.max(8, ...lines.map((l) => l.length)));
        c.font = `${s}px "JetBrains Mono", monospace`;
        lines.forEach((l, i) => c.fillText(l, W * 0.05, s * (i + 1.05)));
      });
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(p.w * 0.9, p.d * 0.8), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.2 }));
      glass.rotation.x = -Math.PI / 2;
      add(glass, h + 0.003);
      break;
    }
    case 'dome': {
      const d = new THREE.Mesh(new THREE.SphereGeometry(p.w / 2, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), std(0xf2f2ee, 0.75, 0, { transparent: true, opacity: 0.93 }));
      d.scale.y = (h / p.w) * 2;
      add(d);
      for (let i = 1; i < 4; i++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry((p.w / 2) * Math.sin((i * Math.PI) / 8), 0.015, 6, 40), std(0xdcdcd6, 0.8));
        r.rotation.x = Math.PI / 2;
        r.position.y = h * Math.cos((i * Math.PI) / 8);
        g.add(r);
      }
      break;
    }
    case 'hdmi':
      box(p.w, h, p.d, METAL(), 0, h / 2);
      box(p.w * 0.75, h * 0.45, 0.02, BLACK(), 0, h / 2, -p.d / 2 - 0.001);
      break;
    case 'eth':
      box(p.w, h, p.d, METAL(), 0, h / 2);
      box(p.w * 0.6, h * 0.55, 0.02, BLACK(), 0, h * 0.45, -p.d / 2 - 0.001);
      box(0.15, 0.1, 0.02, std(0x46ff7a, 0.3, 0, { emissive: 0x2bff6a, emissiveIntensity: 0.7 }), -p.w * 0.35, h * 0.85, -p.d / 2 - 0.002);
      box(0.15, 0.1, 0.02, std(0xffb020, 0.3, 0, { emissive: 0xff9000, emissiveIntensity: 0.7 }), p.w * 0.35, h * 0.85, -p.d / 2 - 0.002);
      break;
    case 'cell': {
      // a battery cell lying along x
      const o = new THREE.Mesh(new THREE.CylinderGeometry(p.d / 2, p.d / 2, p.w * 0.94, 28), std(p.color ?? 0x2f9e44, 0.35, 0.25));
      o.rotation.z = Math.PI / 2;
      add(o, p.d / 2);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(p.d * 0.16, p.d * 0.16, p.w * 0.06, 16), METAL());
      t.rotation.z = Math.PI / 2;
      t.position.set(p.w * 0.5, p.d / 2, 0);
      g.add(t);
      if (p.text) {
        const lab = new THREE.Mesh(new THREE.PlaneGeometry(p.w * 0.5, p.d * 0.45), new THREE.MeshStandardMaterial({ map: labelTop(p.w * 0.5, p.d * 0.45, p.color ?? 0x2f9e44, p.text, '#ffffff'), roughness: 0.5 }));
        lab.rotation.x = -Math.PI / 2;
        add(lab, p.d + 0.003);
      }
      break;
    }
    case 'shaft':
      cyl(p.w / 2, h, std(p.color ?? 0xf0f0ea, 0.45, p.color ? 0.6 : 0), 0, h / 2, 0, 20);
      break;
    case 'coil':
      box(p.w, h, p.d, std(p.color ?? 0x2b2c30, 0.6), 0, h / 2);
      cyl(Math.min(p.w, p.d) * 0.35, 0.02, std(0xb87333, 0.4, 0.7), 0, h + 0.01, 0, 20);
      break;
  }
  return g;
}

/* ---------- pins ---------- */

const PITCH = 0.254;

function buildHeader(hd: Header, pinInfo: (p: Pin) => PartInfo, pins: THREE.Mesh[]) {
  const g = new THREE.Group();
  const rows = hd.row2 ? [hd.pins, hd.row2] : [hd.pins];
  const n = hd.pins.length;
  const len = n * PITCH;
  const wide = rows.length * PITCH;
  const plastic = std(0x141417, 0.55);
  if (hd.style === 'female') {
    const b = new THREE.Mesh(new THREE.BoxGeometry(hd.along === 'x' ? len : wide, 0.85, hd.along === 'x' ? wide : len), plastic);
    b.position.y = 0.425;
    g.add(b);
  } else if (hd.style === 'male' || hd.style === 'down') {
    const b = new THREE.Mesh(new THREE.BoxGeometry(hd.along === 'x' ? len : wide, 0.25, hd.along === 'x' ? wide : len), plastic);
    b.position.y = hd.style === 'down' ? -0.16 - 0.125 : 0.125;
    g.add(b);
  }
  const geoUp = new THREE.BoxGeometry(0.064, 0.6, 0.064);
  const geoDown = new THREE.BoxGeometry(0.064, 0.85, 0.064);
  const geoHole = new THREE.BoxGeometry(0.11, 0.04, 0.11);
  const geoPad = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 12);
  rows.forEach((row, ri) => {
    row.forEach((p, i) => {
      const a = -len / 2 + PITCH * (i + 0.5);
      const b = -wide / 2 + PITCH * (ri + 0.5);
      const x = hd.along === 'x' ? a : b;
      const z = hd.along === 'x' ? b : a;
      let m: THREE.Mesh;
      if (hd.style === 'female') {
        m = new THREE.Mesh(geoHole, std(0x050506, 0.9));
        m.position.set(x, 0.86, z);
      } else if (hd.style === 'male') {
        m = new THREE.Mesh(geoUp, GOLD());
        m.position.set(x, 0.42, z);
      } else if (hd.style === 'down') {
        m = new THREE.Mesh(geoDown, GOLD());
        m.position.set(x, -0.16 - 0.4, z);
      } else if (hd.style === 'wire') {
        m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), std(p[1] === 'power' ? 0xd2272b : p[1] === 'gnd' ? 0x6b3f1d : 0xf28c28, 0.6));
        m.rotation.z = Math.PI / 2;
        m.position.set(x - 0.6, 0.15, z);
      } else {
        m = new THREE.Mesh(geoPad, GOLD());
        m.position.set(x, 0.015, z);
      }
      m.userData.info = pinInfo(p);
      m.userData.kind = p[1];
      m.userData.baseMat = m.material;
      pins.push(m);
      g.add(m);
    });
  });
  g.position.set(hd.x, 0, hd.z);
  return g;
}

/* ---------- the whole model ---------- */

export interface Built {
  root: THREE.Group;
  /** numbered parts: their group, the place on the board and the card */
  parts: { n: number; obj: THREE.Group; home: THREE.Vector3; size: THREE.Vector3; info: PartInfo }[];
  pins: THREE.Mesh[];
  labels: THREE.Sprite[];
  board: THREE.Object3D | null;
  size: number;
  /** half sizes of the whole model */
  box: THREE.Box3;
  setPinColors: (on: boolean) => void;
}

export function labelSprite(n: number) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#12A594';
  c.beginPath();
  c.arc(32, 32, 28, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#ffffff';
  c.lineWidth = 4;
  c.stroke();
  c.fillStyle = '#ffffff';
  c.font = font(n > 9 ? 28 : 32, 700);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(String(n), 32, 34);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.renderOrder = 10;
  return s;
}

export function buildModel(item: Item, lang: 'ru' | 'en'): Built {
  const root = new THREE.Group();
  const spec = item.model;
  let board: THREE.Object3D | null = null;
  const th = spec.pcb?.th ?? 0.16;
  if (spec.pcb) {
    const pcb = spec.pcb;
    const top = canvasTex(pcb.w, pcb.d, hex(pcb.color), (c, W, H) => {
      const k = W / pcb.w;
      // faint traces
      c.strokeStyle = 'rgba(255,255,255,0.10)';
      c.lineWidth = 2;
      for (let i = 0; i < 18; i++) {
        const y = (H * (i + 1)) / 19;
        c.beginPath();
        c.moveTo(W * 0.15, y);
        c.lineTo(W * (0.3 + ((i * 37) % 40) / 100), y);
        c.lineTo(W * (0.42 + ((i * 53) % 30) / 100), y + H * 0.05);
        c.stroke();
      }
      // mounting holes
      for (const [x, z] of pcb.holes ?? []) {
        c.fillStyle = '#d9b45c';
        c.beginPath();
        c.arc((x + pcb.w / 2) * k, (z + pcb.d / 2) * k, 0.22 * k, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#0b0c0f';
        c.beginPath();
        c.arc((x + pcb.w / 2) * k, (z + pcb.d / 2) * k, 0.14 * k, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = 'rgba(255,255,255,0.92)';
      c.textBaseline = 'middle';
      for (const s of pcb.silk ?? []) {
        c.font = font((s.s ?? 0.3) * k);
        c.fillText(s.t, (s.x + pcb.w / 2) * k, (s.z + pcb.d / 2) * k);
      }
    });
    const bottom = canvasTex(pcb.w, pcb.d, hex(pcb.color), (c, W, H) => {
      c.fillStyle = 'rgba(217,180,92,0.55)';
      for (let i = 0; i < 160; i++) {
        c.beginPath();
        c.arc(((i * 97) % 100) / 100 * W, ((i * 61) % 100) / 100 * H, 3, 0, Math.PI * 2);
        c.fill();
      }
    });
    const side = std(pcb.color, 0.6);
    const mats = [side, side, new THREE.MeshStandardMaterial({ map: top, roughness: 0.55 }), new THREE.MeshStandardMaterial({ map: bottom, roughness: 0.6 }), side, side];
    let geo: THREE.BufferGeometry = new THREE.BoxGeometry(pcb.w, th, pcb.d);
    if (pcb.round) {
      // a round board (a module like a sensor disc): extrude a circle
      geo = new THREE.CylinderGeometry(pcb.w / 2, pcb.w / 2, th, 48);
    }
    const b = new THREE.Mesh(geo, pcb.round ? [side, new THREE.MeshStandardMaterial({ map: top, roughness: 0.55 }), new THREE.MeshStandardMaterial({ map: bottom })] : mats);
    b.position.y = -th / 2;
    root.add(b);
    board = b;
  }
  const parts: Built['parts'] = [];
  let num = 0;
  for (const p of spec.parts) {
    const g = buildPart(p);
    g.position.set(p.x, (p.under ? -th : 0) + (p.y ?? 0), p.z);
    if (p.under) g.rotation.x = Math.PI;
    if (p.rot) g.rotation.y = (p.rot * Math.PI) / 180;
    root.add(g);
    if (p.name) {
      num++;
      const info: PartInfo = { title: { ru: `${num}. ${p.name.ru}`, en: `${num}. ${p.name.en}` }, text: p.note ?? p.name };
      g.userData.info = info;
      g.userData.n = num;
      const bb = new THREE.Box3().setFromObject(g);
      parts.push({ n: num, obj: g, home: g.position.clone(), size: bb.getSize(new THREE.Vector3()), info });
    }
  }
  const pins: THREE.Mesh[] = [];
  const kindName = (k: PinKind) => PIN_KIND_NAMES[k][lang];
  for (const hd of spec.headers) {
    const g = buildHeader(hd, (p) => ({ title: { ru: `${p[0]} · ${PIN_KIND_NAMES[p[1]].ru}${p[2] ? ` · ${p[2]}` : ''}`, en: `${p[0]} · ${PIN_KIND_NAMES[p[1]].en}${p[2] ? ` · ${p[2]}` : ''}` }, text: { ru: kindName(p[1]), en: kindName(p[1]) } }), pins);
    root.add(g);
    if (hd.name) {
      num++;
      const info: PartInfo = { title: { ru: `${num}. ${hd.name.ru}`, en: `${num}. ${hd.name.en}` }, text: hd.note ?? hd.name };
      g.userData.n = num;
      // the plastic body carries the card; each pin keeps its own name
      g.children.forEach((c) => {
        if (!c.userData.info) c.userData.info = info;
      });
      const bb = new THREE.Box3().setFromObject(g);
      parts.push({ n: num, obj: g, home: g.position.clone(), size: bb.getSize(new THREE.Vector3()), info });
    }
  }
  // number badges above the numbered parts
  const box = new THREE.Box3().setFromObject(root);
  const labels: THREE.Sprite[] = parts.map((p) => {
    const s = labelSprite(p.n);
    const bb = new THREE.Box3().setFromObject(p.obj);
    const sz = Math.max(0.5, Math.min(1.1, box.getSize(new THREE.Vector3()).length() * 0.045));
    s.scale.set(sz, sz, 1);
    s.position.set((bb.min.x + bb.max.x) / 2, bb.max.y + sz * 0.8, (bb.min.z + bb.max.z) / 2);
    s.userData.part = p.n;
    root.add(s);
    return s;
  });
  const size = box.getSize(new THREE.Vector3()).length();
  const pinMats = new Map<PinKind, THREE.Material>();
  const setPinColors = (on: boolean) =>
    pins.forEach((m) => {
      const k = m.userData.kind as PinKind;
      if (!on) m.material = m.userData.baseMat;
      else {
        if (!pinMats.has(k)) pinMats.set(k, std(PIN_COLORS[k], 0.4, 0.2, { emissive: PIN_COLORS[k], emissiveIntensity: 0.35 }));
        m.material = pinMats.get(k)!;
      }
    });
  return { root, parts, pins, labels, board, size, box, setPinColors };
}

export function disposeTree(o: THREE.Object3D) {
  o.traverse((x) => {
    const m = x as THREE.Mesh;
    m.geometry?.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((mm) => {
      (mm as THREE.MeshStandardMaterial).map?.dispose();
      mm.dispose();
    });
  });
}
