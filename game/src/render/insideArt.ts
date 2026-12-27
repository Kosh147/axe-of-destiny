// The ground where the last defenders of a place stand: a market square, a pillared hall, a cloister, the
// inside of a den. Drawn instead of the open country of fieldArt.ts.

import type { Graphics } from 'pixi.js';
import { BH, BW, type Battle } from '../core/battle';
import type { Inside } from '../core/field';
import { tileHash } from '../core/rng';
import { shade } from './figures';

const INK = 0x2a2018;
const FLOOR: Record<Inside, number> = { plaza: 0x8d8474, keep: 0x7a6a58, cloister: 0xa39a86, den: 0x4b443d };

/** Is there a roof over their heads? Then no birds, clouds or snow. */
export const roofed = (b: Battle) => b.inside === 'keep' || b.inside === 'den';

export function drawInside(g: Graphics, b: Battle, c: number, colors: [number, number]): void {
  const kind = b.inside!, base = FLOOR[kind], W = BW * c, H = BH * c;
  const h = (x: number, y: number, k: number) => tileHash(x, y, 140 + k);
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
    g.rect(x * c, y * c, c, c).fill(shade(base, (h(x, y, 1) - 0.5) * 0.1));
    if (kind === 'plaza') {
      // Cobbles, a little uneven.
      for (let k = 0; k < 9; k++) {
        const px = x * c + c * (0.17 + (k % 3) * 0.33), py = y * c + c * (0.17 + Math.floor(k / 3) * 0.33);
        g.ellipse(px, py, c * (0.13 + h(x, y, k + 2) * 0.03), c * 0.12).fill(shade(base, (h(x, y, k + 12) - 0.35) * 0.28));
      }
    } else if (kind === 'keep') {
      // Boards, laid lengthwise.
      for (let k = 0; k < 3; k++) g.moveTo(x * c, y * c + (c * k) / 3).lineTo((x + 1) * c, y * c + (c * k) / 3);
      const j = x * c + c * h(x, y, 3);
      g.moveTo(j, y * c).lineTo(j, y * c + c / 3).stroke({ width: 1.2, color: shade(base, -0.35), alpha: 0.7 });
    } else if (kind === 'cloister') {
      g.rect(x * c + 2, y * c + 2, c - 4, c - 4).fill(shade(base, 0.05 + (h(x, y, 4) - 0.5) * 0.12)).stroke({ width: 1, color: shade(base, -0.25), alpha: 0.6 });
    } else for (let k = 0; k < 4; k++) g.ellipse(x * c + c * h(x, y, k + 4), y * c + c * h(x, y, k + 9), c * 0.07, c * 0.04).fill({ color: shade(base, h(x, y, k) < 0.5 ? -0.3 : 0.18), alpha: 0.8 });
  }

  if (kind === 'keep') {
    // A long carpet from the doors to the high seat.
    g.rect(c * 2, c * (BH / 2 - 0.8), W - c * 2, c * 1.6).fill({ color: 0x7c2a22, alpha: 0.7 });
    for (const e of [-0.72, 0.72]) g.moveTo(c * 2, c * (BH / 2 + e)).lineTo(W, c * (BH / 2 + e));
    g.stroke({ width: 2, color: 0xd6a84a, alpha: 0.7 });
  }
  if (kind === 'cloister') {
    // The garden in the middle.
    g.roundRect(c * 4, c * 2, c * 3, c * 4, c * 0.15).fill(0x6f8a48).stroke({ width: 3, color: shade(base, -0.35) });
    for (let k = 0; k < 60; k++) g.circle(c * (4.1 + h(k, 1, 5) * 2.8), c * (2.1 + h(k, 2, 5) * 3.8), 1.6).fill([0xf4ecd8, 0xc86a86, 0x8fae5c][k % 3]);
  }

  // Steps: the hall door, the dais.
  for (const i of b.high ?? []) {
    const x = (i % BW) * c, y = Math.floor(i / BW) * c, stone = shade(base, 0.22);
    g.rect(x, y, c, c).fill(stone);
    if (!b.high!.includes(i - 1)) for (let k = 0; k < 3; k++) g.rect(x + k * c * 0.09, y, c * 0.09, c).fill(shade(stone, -0.3 + k * 0.1));
    if (!b.high!.includes(i + BW)) g.rect(x, y + c * 0.92, c, c * 0.12).fill(shade(stone, -0.4));
  }

  // What closes the place in, along its edges.
  for (const top of [true, false]) {
    const y = top ? 0 : H, out = top ? -1 : 1;
    if (kind === 'plaza') {
      // The fronts of the houses.
      for (let x = 0; x < BW; x += 2) {
        const roof = [0x8a5a34, 0x6e6a4a, 0x7a4632][Math.floor(h(x, top ? 1 : 2, 6) * 3)];
        g.poly([x * c + 2, y, x * c + 2 * c - 2, y, x * c + c * 1.8, y + out * c * 0.32, x * c + c * 0.2, y + out * c * 0.32]).fill(roof).stroke({ width: 1.6, color: INK });
      }
    } else if (kind === 'den') {
      const pts = [0, y + out * c * 0.4];
      for (let k = 0; k <= 24; k++) pts.push((W * k) / 24, y - out * c * (0.02 + h(k, top ? 1 : 2, 7) * 0.16));
      g.poly([...pts, W, y + out * c * 0.4]).fill(0x241f1b);
    } else g.rect(0, top ? -c * 0.22 : H, W, c * 0.22).fill(shade(base, -0.38)).stroke({ width: 1.6, color: INK });
  }

  g.rect(0, 0, c * 2, H).fill({ color: colors[0], alpha: 0.1 });
  g.rect(c * 9, 0, c * 3, H).fill({ color: colors[1], alpha: 0.1 });
}

/** What stands in the way there. Returns where fires burn. */
export function furnish(g: Graphics, b: Battle, c: number): { x: number; y: number }[] {
  const lights: { x: number; y: number }[] = [], line = { width: 1.6, color: INK, alpha: 0.85 };
  for (const i of b.obstacles) {
    const tx = i % BW, ty = Math.floor(i / BW), x = tx * c + c / 2, y = ty * c + c / 2, h = (k: number) => tileHash(tx, ty, 160 + k);
    g.ellipse(x + c * 0.04, y + c * 0.32, c * 0.36, c * 0.11).fill({ color: 0x000000, alpha: 0.3 });
    if (b.inside === 'den') {
      if (h(1) < 0.35) {
        // A heap of bones.
        for (let k = 0; k < 7; k++) { const a = h(k + 2) * 3.1, px = x + (h(k + 9) - 0.5) * c * 0.5, py = y + c * (0.1 + h(k + 16) * 0.2); g.moveTo(px, py).lineTo(px + Math.cos(a) * c * 0.22, py - Math.sin(a) * c * 0.12); }
        g.stroke({ width: 3, color: 0xddd3bb, cap: 'round' });
        g.circle(x, y + c * 0.06, c * 0.12).fill(0xe8dfc8).stroke(line).circle(x - c * 0.04, y + c * 0.06, c * 0.026).fill(INK).circle(x + c * 0.045, y + c * 0.06, c * 0.026).fill(INK);
        continue;
      }
      // A pillar of dripstone.
      g.poly([x - c * 0.3, y + c * 0.33, x - c * 0.12, y - c * 0.1, x - c * 0.05, y - c * 0.45, x + c * 0.08, y - c * 0.44, x + c * 0.14, y - c * 0.05, x + c * 0.31, y + c * 0.33]).fill(0x766c60).stroke(line);
      g.moveTo(x, y - c * 0.38).lineTo(x - c * 0.06, y + c * 0.24).stroke({ width: 2.4, color: 0x9a8f80, alpha: 0.8 });
      continue;
    }
    const well = tx === 5 && ty === BH / 2 - 1;
    if (b.inside !== 'keep' && well) {
      g.ellipse(x, y + c * 0.16, c * 0.36, c * 0.22).fill(0x8b857b).stroke(line);
      g.ellipse(x, y + c * 0.08, c * 0.27, c * 0.14).fill(0x1e3340).stroke(line);
      for (const d of [-1, 1]) g.rect(x + d * c * 0.3 - c * 0.03, y - c * 0.36, c * 0.06, c * 0.46).fill(0x5c3f20);
      g.poly([x - c * 0.42, y - c * 0.28, x, y - c * 0.52, x + c * 0.42, y - c * 0.28]).fill(0x7a4a2a).stroke(line);
      continue;
    }
    if (b.inside === 'plaza') {
      // A stall: a table under a striped awning.
      const cloth = [0x9c3a2c, 0x35607c, 0x5d7a35][Math.floor(h(2) * 3)];
      g.rect(x - c * 0.34, y + c * 0.04, c * 0.68, c * 0.26).fill(0x7a5634).stroke(line);
      for (let k = 0; k < 4; k++) g.circle(x - c * 0.22 + k * c * 0.15, y + c * 0.05, c * 0.06).fill([0xc8822a, 0xb3402a, 0x9aa648][k % 3]).stroke({ width: 1, color: INK });
      for (let k = 0; k < 5; k++) g.poly([x - c * 0.4 + k * c * 0.16, y - c * 0.12, x - c * 0.4 + (k + 1) * c * 0.16, y - c * 0.12, x - c * 0.3 + (k + 1) * c * 0.12, y - c * 0.4, x - c * 0.3 + k * c * 0.12, y - c * 0.4]).fill(k % 2 ? 0xe8dcc0 : cloth);
      g.poly([x - c * 0.4, y - c * 0.12, x + c * 0.4, y - c * 0.12, x + c * 0.3, y - c * 0.4, x - c * 0.3, y - c * 0.4]).stroke(line);
      continue;
    }
    // A pillar: carved wood in a hall, with a torch on it; stone in a cloister.
    const col = b.inside === 'keep' ? 0x6b4526 : 0xb8ae98;
    g.rect(x - c * 0.22, y + c * 0.2, c * 0.44, c * 0.14).fill(shade(col, -0.2)).stroke(line);
    g.rect(x - c * 0.15, y - c * 0.4, c * 0.3, c * 0.62).fill(col).stroke(line);
    g.rect(x - c * 0.22, y - c * 0.5, c * 0.44, c * 0.12).fill(shade(col, 0.12)).stroke(line);
    for (const d of [-0.05, 0.05]) g.moveTo(x + c * d, y - c * 0.36).lineTo(x + c * d, y + c * 0.18);
    g.stroke({ width: 1.2, color: shade(col, -0.35), alpha: 0.8 });
    if (b.inside === 'keep') lights.push({ x: x + c * 0.02, y: y - c * 0.18 });
  }
  return lights;
}
