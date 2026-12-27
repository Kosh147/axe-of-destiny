// Two longships lying side by side for a boarding: the sea, the decks, and the planks between them.

import type { Graphics } from 'pixi.js';
import { BH, BW, type Battle } from '../core/battle';
import { RAIL } from '../core/field';
import { tileHash } from '../core/rng';
import { shade } from './figures';

const INK = 0x2b1a0c;

/** `colors` are the attackers' and the defenders'. */
export function drawBoarding(g: Graphics, b: Battle, c: number, colors: [number, number]): void {
  const H = BH * c;
  // The strip of sea between the hulls lies in their shadow.
  g.rect((RAIL + 1) * c, 0, (BW - 2 - RAIL * 2) * c, H).fill({ color: 0x0c2a3c, alpha: 0.3 });
  hull(g, c, 0, colors[0], -1);
  hull(g, c, (BW - 1 - RAIL) * c, colors[1], 1);
  for (const y of b.planks ?? []) plank(g, c, y);
}

/** A longship seen from above, prow up: five squares broad, the whole field long. `out` is the side away from the other ship. */
function hull(g: Graphics, c: number, x0: number, color: number, out: number): void {
  const W = (RAIL + 1) * c, H = BH * c, mid = x0 + W / 2;
  const outline = (d: number): void => {
    // Straight amidships, drawn in to a point at prow and stern.
    const l = x0 + d, r = x0 + W - d, t = -c * 0.32 + d * 1.5, s = H + c * 0.32 - d * 1.5;
    g.moveTo(l, c * 1.02)
      .bezierCurveTo(l, c * 0.3, l + c * 0.55, d - c * 0.06, mid, t)
      .bezierCurveTo(r - c * 0.55, d - c * 0.06, r, c * 0.3, r, c * 1.02)
      .lineTo(r, H - c * 1.02)
      .bezierCurveTo(r, H - c * 0.3, r - c * 0.55, H + c * 0.06 - d, mid, s)
      .bezierCurveTo(l + c * 0.55, H + c * 0.06 - d, l, H - c * 0.3, l, H - c * 1.02)
      .closePath();
  };
  // Foam along the waterline, then strakes, rail and deck.
  outline(-c * 0.1);
  g.stroke({ width: c * 0.09, color: 0xffffff, alpha: 0.35 });
  outline(0);
  g.fill(0x5b3c20).stroke({ width: 3, color: INK });
  outline(c * 0.09);
  g.fill(0x8d6a42).stroke({ width: 1.5, color: INK });
  // Deck boards run from prow to stern.
  for (let k = 1; k < 12; k++) {
    const x = x0 + (W * k) / 12, inset = c * (0.16 + Math.abs(k - 6) * 0.13);
    g.moveTo(x, inset).lineTo(x, H - inset);
  }
  g.stroke({ width: 1, color: 0x4d3419, alpha: 0.55 });
  for (let k = 0; k < 26; k++) {
    const x = x0 + (W * (1 + Math.floor(tileHash(k, x0, 21) * 11))) / 12, y = c * 1.1 + tileHash(k, x0, 22) * (H - c * 2.2);
    g.moveTo(x, y).lineTo(x + W / 12, y);
  }
  g.stroke({ width: 1, color: 0x4d3419, alpha: 0.4 });
  // Rowing benches at the outer side, and the oars drawn in.
  for (let y = 1; y < BH - 1; y++) {
    const ox = out < 0 ? x0 : x0 + W;
    g.rect(out < 0 ? ox + c * 0.14 : ox - c * 0.62, (y + 0.42) * c, c * 0.48, c * 0.13).fill(0x6b4a2b).stroke({ width: 1, color: INK, alpha: 0.7 });
  }
  // The mast, its yard lowered along the deck with the sail furled round it.
  const stripe = shade(color, 0.15);
  g.roundRect(mid - c * 0.13, c * 1.5, c * 0.26, H - c * 3, c * 0.13).fill({ color: 0xe9dfc6, alpha: 0.75 }).stroke({ width: 1.2, color: INK, alpha: 0.6 });
  for (let k = 0; k < 9; k++) g.rect(mid - c * 0.12, c * (1.72 + k * 0.52), c * 0.24, c * 0.2).fill({ color: stripe, alpha: 0.8 });
  g.circle(mid, H / 2, c * 0.2).fill(0x6b4a2b).stroke({ width: 2, color: INK });
  g.circle(mid, H / 2, c * 0.09).fill(0xb08a58);
  // Shields along the outer rail.
  const sx = out < 0 ? x0 : x0 + W;
  for (let k = 0; k < 9; k++) {
    const y = c * (1.25 + (k * (BH - 2.5)) / 8);
    g.circle(sx, y, c * 0.2).fill(k % 2 ? color : 0xe9dfc6).stroke({ width: 1.8, color: INK });
    g.circle(sx, y, c * 0.07).fill(0xc3c8cf).stroke({ width: 1, color: INK });
  }
  // The dragon's neck at the prow, a steering oar at the stern.
  g.circle(mid, c * 0.02, c * 0.13).fill(0xd9b04a).stroke({ width: 1.6, color: INK });
  g.moveTo(sx + out * c * 0.02, H - c * 1.1).lineTo(sx + out * c * 0.16, H - c * 0.35).stroke({ width: c * 0.1, color: 0x5b3c20, cap: 'round' });
}

/** A boarding ladder laid from rail to rail with boards along it, hooked fast at both ends. */
function plank(g: Graphics, c: number, y: number): void {
  const x0 = (RAIL + 1) * c - c * 0.22, x1 = (BW - 1 - RAIL) * c + c * 0.22, y0 = y * c + c * 0.17, y1 = y * c + c * 0.83;
  g.rect(x0 + c * 0.05, y0 + c * 0.09, x1 - x0, y1 - y0).fill({ color: 0x000000, alpha: 0.3 });
  g.rect(x0, y0, x1 - x0, y1 - y0).fill(0xa97f4e).stroke({ width: 2, color: INK });
  for (let x = x0 + c * 0.2; x < x1 - 2; x += c * 0.2) g.moveTo(x, y0 + c * 0.03).lineTo(x, y1 - c * 0.03);
  g.stroke({ width: 1.3, color: 0x5a3d20 });
  for (const e of [y0, y1]) g.moveTo(x0 - c * 0.06, e).lineTo(x1 + c * 0.06, e).stroke({ width: c * 0.09, color: 0x6b4a2b, cap: 'round' });
  for (const x of [x0, x1]) for (const e of [y0, y1]) g.circle(x, e, c * 0.055).fill(0x3a3a40);
}
