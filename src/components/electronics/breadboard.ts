// A breadboard on the workbench: 30 columns, each split into two strips of 5 holes (a–e and f–j) joined inside,
// and a power rail pair (+, −) along the top and the bottom. A hole is a node "BB:<strip>#<hole>"; every hole of a
// strip belongs to the same net "BB:<strip>", which is how the analysis joins wires through the board.

export const BB = { x: 420, y: 610, cols: 30, pitch: 15 };
export type Hole = { id: string; net: string; x: number; y: number; rail?: '+' | '-' };

const holes: Hole[] = [];
const { x: X0, y: Y0, cols, pitch: P } = BB;
// rails: top + and −, bottom + and −
const rail = (name: string, sign: '+' | '-', y: number) => {
  for (let c = 0; c < cols; c += 1) if (c % 6 !== 5) holes.push({ id: `BB:${name}#${c}`, net: `BB:${name}`, x: X0 + 12 + c * P, y, rail: sign });
};
rail('tp', '+', Y0 + 8);
rail('tm', '-', Y0 + 8 + P);
for (let c = 0; c < cols; c++)
  for (let r = 0; r < 10; r++) {
    const half = r < 5 ? 'a' : 'b';
    const y = Y0 + 8 + P * 2.6 + r * P + (r >= 5 ? P * 0.9 : 0);
    holes.push({ id: `BB:c${c}${half}#${r}`, net: `BB:c${c}${half}`, x: X0 + 12 + c * P, y });
  }
const yBottom = Y0 + 8 + P * 2.6 + 10 * P + P * 0.9 + P * 0.6;
rail('bp', '+', yBottom);
rail('bm', '-', yBottom + P);

export const BB_HOLES = holes;
export const BB_W = cols * P + 6;
export const BB_H = yBottom + P + 10 - Y0;
export const bbNet = (id: string) => id.split('#')[0];
export const bbHole = (id: string) => holes.find((h) => h.id === id);
