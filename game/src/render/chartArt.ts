// Things drawn on the chart of unknown lands: beasts of the sagas, runestones, a knotwork border.
// Pen and thin colour, like the rest of the chart in fogArt.ts.

import type { Graphics } from 'pixi.js';
import { CHART, runeLines } from './chartWords';

export const PAPER = 0xead9ae;
export const INK = 0x4a3520;
export const RED = 0x9a3a2a;
export const GREEN = 0x4a6a3a;
const STONE = 0xcabfa0;

export function ink(g: Graphics, width = 1.2, alpha = 0.8, color = INK): void {
  g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
  g.beginPath();
}

const line = (g: Graphics, ...p: number[]): Graphics => {
  g.moveTo(p[0], p[1]);
  for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]);
  return g;
};

/** A name in runes about (0, 0), on a pale ground so that nothing drawn beneath spoils it. */
export function carve(g: Graphics, name: string, size: number, color: number, x = 0, y = 0): number {
  const { lines, width } = runeLines(name, size);
  for (const [w, c, a] of [[size * 0.42, PAPER, 0.7], [Math.max(1.1, size * 0.11), color, 0.9]] as const) {
    for (const [ax, ay, bx, by] of lines) g.moveTo(x + ax, y + ay).lineTo(x + bx, y + by);
    ink(g, w, a, c);
  }
  return width;
}

function ripples(g: Graphics, cx: number, cy: number, n: number): void {
  for (let k = 0; k < n; k++) {
    const x = cx + (k - n / 2) * 18;
    g.moveTo(x, cy).quadraticCurveTo(x + 5, cy - 3, x + 11, cy);
  }
  ink(g, 0.8, 0.5);
}

/** The mill at the bottom of the sea that grinds salt: a whirl with a ship going round in it. */
export function maelstrom(g: Graphics, cx: number, cy: number): void {
  g.ellipse(cx, cy, 34, 17).fill({ color: 0x6a8a80, alpha: 0.45 });
  g.beginPath();
  for (const turn of [0, 2.1, 4.2]) {
    for (let k = 0; k <= 30; k++) {
      const a = turn + k * 0.26, r = 34 * (1 - k / 32);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.5;
      if (k) g.lineTo(x, y); else g.moveTo(x, y);
    }
  }
  ink(g, 1.1, 0.7);
  g.ellipse(cx, cy, 4, 2).fill(INK);
  g.poly([cx + 14, cy - 11, cx + 25, cy - 8, cx + 22, cy - 5, cx + 16, cy - 7]).fill(0x8a5a2a).stroke({ width: 0.8, color: INK });
  line(g, cx + 20, cy - 8, cx + 23, cy - 17);
  ink(g, 1);
}

export function mermaid(g: Graphics, cx: number, cy: number, d: number): void {
  // The tail curls up out of the water behind her.
  g.moveTo(cx - d * 2, cy).quadraticCurveTo(cx - d * 14, cy + 1, cx - d * 15, cy - 11);
  g.stroke({ width: 4.5, color: 0x4a7a6a, cap: 'round' });
  g.beginPath();
  g.poly([cx - d * 15, cy - 10, cx - d * 23, cy - 17, cx - d * 15, cy - 15, cx - d * 9, cy - 18]).fill(0x4a7a6a).stroke({ width: 0.8, color: INK });
  g.poly([cx - 4, cy, cx - 3, cy - 11, cx + 3, cy - 11, cx + 4, cy]).fill(0xf0d8b8).stroke({ width: 1, color: INK });
  g.poly([cx - d * 6, cy - 3, cx - d * 5, cy - 18, cx + d * 2, cy - 20, cx + d * 1, cy - 14, cx - d * 2, cy - 4]).fill(0xb0703a).stroke({ width: 0.8, color: INK });
  g.circle(cx + d * 1, cy - 15, 3.4).fill(0xf0d8b8).stroke({ width: 0.9, color: INK });
  // A comb and a looking glass.
  line(g, cx + d * 3, cy - 9, cx + d * 9, cy - 13);
  ink(g, 1.6);
  g.circle(cx + d * 11, cy - 16, 3).fill(0xd8e4e0).stroke({ width: 0.9, color: INK });
  ripples(g, cx, cy + 3, 3);
}

/** Ice adrift, with a white bear on it now and then. */
export function floes(g: Graphics, cx: number, cy: number, bear: boolean): void {
  for (const [dx, dy, w] of [[-16, 3, 9], [2, 0, 14], [20, 5, 8]] as const) {
    g.poly([cx + dx - w, cy + dy, cx + dx - w * 0.5, cy + dy - 4, cx + dx + w * 0.7, cy + dy - 4, cx + dx + w, cy + dy, cx + dx + w * 0.4, cy + dy + 4, cx + dx - w * 0.6, cy + dy + 4])
      .fill(0xf2f0e2).stroke({ width: 0.9, color: INK, alpha: 0.75 });
  }
  if (bear) {
    g.ellipse(cx + 2, cy - 8, 6, 3.4).fill(0xfbf7ea).stroke({ width: 0.9, color: INK });
    g.circle(cx + 8.5, cy - 10, 2.2).fill(0xfbf7ea).stroke({ width: 0.8, color: INK });
    line(g, cx - 2, cy - 5, cx - 2, cy - 2).moveTo(cx + 5, cy - 5).lineTo(cx + 5, cy - 2);
    ink(g, 1.4);
  } else {
    g.poly([cx - 4, cy - 4, cx, cy - 15, cx + 4, cy - 9, cx + 8, cy - 4]).fill(0xe4eae4).stroke({ width: 0.9, color: INK });
  }
}

/** A giant with a club, wading through the woods. */
export function giant(g: Graphics, cx: number, cy: number, d: number): void {
  line(g, cx + d * 9, cy - 16, cx + d * 17, cy - 34);
  ink(g, 5, 0.9, 0x8a5a2a);
  g.poly([cx - 7, cy + 4, cx - 8, cy - 18, cx + 8, cy - 18, cx + 7, cy + 4, cx + 2, cy + 4, cx, cy - 5, cx - 2, cy + 4]).fill(0xb8a070).stroke({ width: 1.1, color: INK });
  line(g, cx - 7, cy - 16, cx - 13, cy - 6).moveTo(cx + d * 7, cy - 16).lineTo(cx + d * 11, cy - 18);
  ink(g, 3, 0.9, 0xb8a070);
  g.circle(cx, cy - 23, 5.5).fill(0xe0c8a0).stroke({ width: 1, color: INK });
  g.poly([cx - 5, cy - 22, cx, cy - 11, cx + 5, cy - 22, cx, cy - 19]).fill(0xe8e4d8).stroke({ width: 0.8, color: INK });
  g.circle(cx - 2, cy - 24, 0.8).circle(cx + 2, cy - 24, 0.8).fill(INK);
}

/** A dragon on its hoard. */
export function dragon(g: Graphics, cx: number, cy: number, d: number): void {
  g.ellipse(cx, cy + 3, 19, 5).fill(0xd9b44a).stroke({ width: 0.9, color: INK });
  g.poly([cx - d * 2, cy - 7, cx - d * 13, cy - 27, cx - d * 9, cy - 17, cx - d * 20, cy - 17, cx - d * 12, cy - 9]).fill(0xb8604a).stroke({ width: 1, color: INK });
  const body = () => g.moveTo(cx - d * 22, cy + 1).quadraticCurveTo(cx - d * 6, cy - 14, cx + d * 5, cy - 3).quadraticCurveTo(cx + d * 14, cy + 4, cx + d * 13, cy - 17);
  body();
  ink(g, 7, 1, INK);
  body();
  ink(g, 5, 1, RED);
  g.poly([cx + d * 9, cy - 21, cx + d * 22, cy - 19, cx + d * 11, cy - 13]).fill(RED).stroke({ width: 1, color: INK });
  g.circle(cx + d * 13, cy - 18.5, 1).fill(0xf2d14b);
  for (const y of [-5, 0, 4]) g.moveTo(cx + d * 24, cy - 18).quadraticCurveTo(cx + d * 29, cy - 20 + y, cx + d * 35, cy - 18 + y * 1.6);
  ink(g, 1.2, 0.8, 0xc87a2a);
}

/** The tree that holds up the world, with an eagle on top and three roots. */
export function worldTree(g: Graphics, cx: number, cy: number): void {
  for (const [dx, dy, r] of [[-15, -24, 10], [15, -24, 10], [-8, -36, 10], [9, -36, 10], [0, -28, 12]] as const)
    g.circle(cx + dx, cy + dy, r).fill({ color: 0x7a8f56, alpha: 0.95 }).stroke({ width: 0.9, color: INK, alpha: 0.75 });
  g.poly([cx - 3, cy - 32, cx + 3, cy - 32, cx + 5, cy - 2, cx - 5, cy - 2]).fill(0x8a6236).stroke({ width: 1, color: INK });
  for (const [ex, ey] of [[-20, 6], [0, 9], [20, 6]]) g.moveTo(cx, cy - 4).quadraticCurveTo(cx + ex * 0.4, cy - 1, cx + ex, cy + ey);
  ink(g, 2.6, 0.9, 0x6a4826);
  line(g, cx, cy - 18, cx - 13, cy - 27).moveTo(cx, cy - 21).lineTo(cx + 13, cy - 29);
  ink(g, 1.8, 0.9, 0x6a4826);
  g.moveTo(cx - 8, cy - 51).quadraticCurveTo(cx - 3, cy - 53, cx, cy - 48).quadraticCurveTo(cx + 3, cy - 53, cx + 8, cy - 51);
  ink(g, 1.8);
}

export function wolf(g: Graphics, cx: number, cy: number, d: number): void {
  g.poly([cx - d * 13, cy - 8, cx - d * 6, cy - 11, cx + d * 5, cy - 11, cx + d * 8, cy - 17, cx + d * 10, cy - 14, cx + d * 18, cy - 11, cx + d * 11, cy - 7, cx + d * 7, cy - 3,
    cx + d * 7, cy + 4, cx + d * 4, cy + 4, cx + d * 3, cy - 3, cx - d * 6, cy - 3, cx - d * 8, cy + 4, cx - d * 11, cy + 4, cx - d * 11, cy - 4, cx - d * 20, cy + 1]).fill(0x8a8478).stroke({ width: 1.1, color: INK });
  g.circle(cx + d * 11, cy - 12, 0.9).fill(RED);
  // The fetter that will not hold.
  g.circle(cx + d * 6, cy + 4, 2.4).stroke({ width: 1, color: INK });
  for (let k = 0; k < 3; k++) g.ellipse(cx + d * (10 + k * 4), cy + 6, 2.2, 1.3).stroke({ width: 0.9, color: INK });
}

/** Trolls about a fire. */
export function trolls(g: Graphics, cx: number, cy: number): void {
  for (const d of [-1, 1]) {
    const x = cx + d * 12;
    g.moveTo(x - 6, cy + 4).quadraticCurveTo(x - 8, cy - 10, x, cy - 12).quadraticCurveTo(x + 8, cy - 10, x + 6, cy + 4).closePath().fill(0x7a8a5a).stroke({ width: 1, color: INK });
    g.circle(x - d * 3, cy - 8, 0.9).fill(INK);
    line(g, x - d * 5, cy - 7, x - d * 9, cy - 5).lineTo(x - d * 5, cy - 4);
    ink(g, 1.4);
    line(g, x - 2, cy - 12, x - 4, cy - 16).moveTo(x + 1, cy - 12).lineTo(x + 1, cy - 17);
    ink(g, 0.9);
  }
  g.poly([cx - 4, cy + 4, cx - 2, cy - 3, cx, cy, cx + 2, cy - 6, cx + 4, cy + 4]).fill(0xc86a2a).stroke({ width: 0.8, color: INK });
}

/** A runestone with a snake about its edge. */
export function runestone(g: Graphics, cx: number, cy: number): void {
  g.moveTo(cx - 8, cy + 5).lineTo(cx - 9, cy - 9).quadraticCurveTo(cx - 5, cy - 19, cx + 2, cy - 18).quadraticCurveTo(cx + 9, cy - 14, cx + 8, cy + 5).closePath().fill(STONE).stroke({ width: 1.1, color: INK });
  g.moveTo(cx - 5, cy + 2).lineTo(cx - 6, cy - 8).quadraticCurveTo(cx - 2, cy - 15, cx + 2, cy - 14).quadraticCurveTo(cx + 6, cy - 10, cx + 5, cy + 2);
  ink(g, 1.4, 0.9, RED);
  line(g, cx - 2, cy - 9, cx - 2, cy - 2).moveTo(cx + 2, cy - 9).lineTo(cx + 2, cy - 2).moveTo(cx - 2, cy - 6).lineTo(cx, cy - 8).moveTo(cx + 2, cy - 5).lineTo(cx + 4, cy - 3);
  ink(g, 0.8);
}

/** Stones set in the shape of a ship, over somebody's grave. */
export function stoneShip(g: Graphics, cx: number, cy: number): void {
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2, tall = k % 6 === 0 ? 8 : 4;
    const x = cx + Math.cos(a) * 17, y = cy + Math.sin(a) * 6;
    g.poly([x - 1.8, y, x - 1.2, y - tall, x + 1, y - tall, x + 1.8, y]).fill(STONE).stroke({ width: 0.8, color: INK });
  }
}

/** A longhouse with dragon heads on its gables and smoke at the ridge. */
export function hall(g: Graphics, cx: number, cy: number): void {
  g.rect(cx - 13, cy - 3, 26, 8).fill(0xd8b67a).stroke({ width: 1, color: INK });
  g.poly([cx - 16, cy - 3, cx - 11, cy - 13, cx + 11, cy - 13, cx + 16, cy - 3]).fill(0x8a6a3a).stroke({ width: 1, color: INK });
  g.rect(cx - 2, cy - 1, 4, 6).fill(INK);
  for (const d of [-1, 1]) g.moveTo(cx + d * 11, cy - 13).quadraticCurveTo(cx + d * 14, cy - 19, cx + d * 18, cy - 17);
  for (let k = -9; k < 11; k += 4) g.moveTo(cx + k, cy - 12).lineTo(cx + k * 1.2, cy - 4);
  g.moveTo(cx, cy - 14).quadraticCurveTo(cx + 5, cy - 19, cx, cy - 23).quadraticCurveTo(cx - 4, cy - 27, cx + 2, cy - 31);
  ink(g, 0.9, 0.7);
}

/** A chieftain's hall behind a ring of stakes, a pennon over the gate. */
export function stronghold(g: Graphics, cx: number, cy: number): void {
  hall(g, cx, cy - 3);
  for (let k = -5; k <= 5; k++) {
    const x = cx + k * 4, y = cy + 7 - Math.abs(k) * 0.6;
    g.poly([x - 1.7, y, x - 1.7, y - 6, x, y - 8.5, x + 1.7, y - 6, x + 1.7, y]).fill(0xe6d2a0).stroke({ width: 0.8, color: INK });
  }
  line(g, cx - 20, cy, cx - 20, cy - 22);
  ink(g, 1.1);
  g.poly([cx - 20, cy - 22, cx - 9, cy - 19, cx - 20, cy - 15]).fill(RED).stroke({ width: 0.7, color: INK });
}

/** Two snakes plaited along all four edges of the world. */
export function knotBorder(g: Graphics, w: number, h: number): void {
  const B = 9, STEP = 26;
  g.rect(0, 0, w, h).stroke({ width: 2, color: INK, alpha: 0.9 });
  g.rect(B, B, w - 2 * B, h - 2 * B).stroke({ width: 2 * B, color: PAPER, alpha: 0.95 });
  g.rect(2 * B, 2 * B, w - 4 * B, h - 4 * B).stroke({ width: 1.3, color: INK, alpha: 0.85 });
  g.beginPath();
  const side = (len: number, at: (d: number, off: number) => [number, number]) => {
    const n = Math.max(2, Math.round((len - 4 * B) / STEP)), s = (len - 4 * B) / n;
    const band = (sign: number) => {
      g.moveTo(...at(2 * B, sign * 5));
      for (let k = 0; k < n; k++) {
        const a = at(2 * B + s * (k + 0.5), k % 2 ? sign * 5 : -sign * 5), b = at(2 * B + s * (k + 1), k % 2 ? sign * 5 : -sign * 5);
        const c = at(2 * B + s * (k + 0.25), k % 2 ? -sign * 5 : sign * 5);
        g.bezierCurveTo(...c, ...at(2 * B + s * (k + 0.25), k % 2 ? sign * 5 : -sign * 5), ...a).lineTo(...b);
      }
    };
    for (const [sign, color] of [[1, RED], [-1, GREEN]] as const) {
      band(sign);
      ink(g, 4.4, 0.9, INK);
      band(sign);
      ink(g, 2.6, 1, color);
    }
  };
  side(w, (d, off) => [d, B + off]);
  side(w, (d, off) => [d, h - B + off]);
  side(h, (d, off) => [B + off, d]);
  side(h, (d, off) => [w - B + off, d]);
  // Snake heads at the corners.
  for (const [x, y] of [[B, B], [w - B, B], [B, h - B], [w - B, h - B]]) {
    g.circle(x, y, 8).fill(0xd9b44a).stroke({ width: 1.3, color: INK });
    line(g, x - 5, y, x + 5, y).moveTo(x, y - 5).lineTo(x, y + 5);
    ink(g, 1.3, 0.9, RED);
  }
}

/** The letters of the four quarters on a wind rose. */
export function quarterRune(g: Graphics, k: number, x: number, y: number): boolean {
  if (!CHART.runes) return false;
  g.circle(x, y, 9).fill({ color: PAPER, alpha: 0.9 }).stroke({ width: 0.9, color: INK });
  carve(g, CHART.quarters[k], 10, k ? INK : RED, x, y);
  return true;
}
