// Saving workbench projects in the browser and sharing them as a link: the circuit and the program are packed into
// the address itself (deflate + base64url), so a shared project needs no server.

import type { BenchBoardId, Comp, CompType, Wire } from './bench';

export interface Project {
  board: BenchBoardId;
  comps: Comp[];
  wires: Wire[];
  code: string;
  custom: boolean;
  /** a breadboard on the bench */
  bb?: boolean;
}
type Packed = { v: 1; b: BenchBoardId; c: [CompType, number, number][]; w: [string, string][]; p: string; u: 0 | 1; d?: 1 };

const pack = (pr: Project): Packed => {
  const idx = new Map(pr.comps.map((c, i) => [c.id, `c${i}`]));
  const end = (e: string) => (e.startsWith('B:') || e.startsWith('BB:') ? e : `${idx.get(e.split(':')[0])}:${e.split(':')[1]}`);
  return { v: 1, b: pr.board, c: pr.comps.map((c) => [c.type, Math.round(c.x), Math.round(c.y)]), w: pr.wires.map((w) => [end(w.a), end(w.b)]), p: pr.code, u: pr.custom ? 1 : 0, ...(pr.bb ? { d: 1 as const } : {}) };
};
const unpack = (k: Packed): Project => {
  const comps: Comp[] = k.c.map(([type, x, y], i) => ({ id: `${type}s${i}`, type, x, y }));
  const end = (e: string) => (e.startsWith('B:') || e.startsWith('BB:') ? e : `${comps[Number(e.split(':')[0].slice(1))]?.id}:${e.split(':')[1]}`);
  return { bb: !!k.d, board: k.b, comps, wires: k.w.map(([a, b]) => ({ a: end(a), b: end(b) })).filter((w) => !w.a.startsWith('undefined') && !w.b.startsWith('undefined')), code: k.p, custom: !!k.u };
};

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function squeeze(text: string, way: 'deflate' | 'inflate'): Promise<Uint8Array> {
  const data = way === 'deflate' ? new TextEncoder().encode(text) : fromB64url(text);
  const stream = new Blob([data]).stream().pipeThrough(way === 'deflate' ? new CompressionStream('deflate-raw') : new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** a link that opens this project on the workbench */
export async function shareLink(pr: Project) {
  const packed = JSON.stringify(pack(pr));
  const data = typeof CompressionStream !== 'undefined' ? `z${b64url(await squeeze(packed, 'deflate'))}` : `j${b64url(new TextEncoder().encode(packed))}`;
  return `${window.location.origin}${window.location.pathname}#/app?lab=electronics&bench=${data}`;
}

export async function readShared(data: string): Promise<Project | null> {
  try {
    const text = data[0] === 'z' ? new TextDecoder().decode(await squeeze(data.slice(1), 'inflate')) : new TextDecoder().decode(fromB64url(data.slice(1)));
    const k = JSON.parse(text) as Packed;
    return k.v === 1 ? unpack(k) : null;
  } catch {
    return null;
  }
}

/* ---------- saved in this browser ---------- */

const KEY = 'bench-projects';
export type Saved = { name: string; at: number; data: Packed };
export const listSaved = (): Saved[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
};
export const saveProject = (name: string, pr: Project) => {
  const list = listSaved().filter((s) => s.name !== name);
  list.unshift({ name, at: Date.now(), data: pack(pr) });
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30)));
  } catch {
    /* private mode */
  }
};
export const deleteSaved = (name: string) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(listSaved().filter((s) => s.name !== name)));
  } catch {
    /* private mode */
  }
};
export const loadSaved = (s: Saved) => unpack(s.data);

/** a shared project found in the address when the app opened (App stores it before tidying the address) */
export function takeSharedFromSession(): string | null {
  try {
    const v = sessionStorage.getItem('bench-share');
    if (v) sessionStorage.removeItem('bench-share');
    return v;
  } catch {
    return null;
  }
}
