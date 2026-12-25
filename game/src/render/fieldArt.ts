// The ground of a battlefield, drawn for each kind of country: meadow, wood, ridges, cliffs, ice, streams.

import type { Graphics } from 'pixi.js';
import { BH, BW, type Battle } from '../core/battle';
import { tileHash } from '../core/rng';
import { shade } from './figures';

const INK = 0x2a2018;
const xy = (i: number, c: number) => ({ x: (i % BW) * c, y: Math.floor(i / BW) * c });

/** Everything that lies flat, under the grid: water, ridges, undergrowth. */
export function drawLie(g: Graphics, b: Battle, c: number, base: number): void {
  const has = (l: number[] | undefined, x: number, y: number) => x >= 0 && y >= 0 && x < BW && y < BH && !!l?.includes(y * BW + x);
  const cold = b.terrain === 'tundra' || b.terrain === 'mountains';
  // A darker belt of the same country along the far edges, so that the field has a frame.
  if (b.terrain === 'forest') for (let x = 0; x < BW * 2; x++) for (const y of [0, BH * c]) {
    const h = tileHash(x, y ? 1 : 0, 31);
    g.circle(x * c * 0.5 + c * 0.25, y, c * (0.14 + h * 0.12)).fill({ color: 0x24482a, alpha: 0.75 });
  }

  // Raised ground: a slope below, a lit crest above. Only the outer edges are drawn.
  for (const i of b.high ?? []) {
    const { x, y } = xy(i, c), tx = i % BW, ty = Math.floor(i / BW);
    g.rect(x, y, c, c).fill({ color: shade(base, 0.16), alpha: 0.95 });
    for (let k = 0; k < 3; k++) g.moveTo(x + c * (0.15 + k * 0.28), y + c * (0.3 + tileHash(tx, ty, k) * 0.4)).lineTo(x + c * (0.28 + k * 0.28), y + c * (0.26 + tileHash(tx, ty, k) * 0.4));
    g.stroke({ width: 1.2, color: shade(base, 0.34), alpha: 0.8 });
    if (!has(b.high, tx, ty + 1)) {
      g.poly([x, y + c * 0.86, x + c, y + c * 0.86, x + c * 1.02, y + c * 1.14, x - c * 0.02, y + c * 1.14]).fill(shade(base, -0.32));
      for (let k = 0; k < 6; k++) g.moveTo(x + c * (0.08 + k * 0.17), y + c * 0.89).lineTo(x + c * (0.05 + k * 0.17), y + c * 1.1);
      g.stroke({ width: 1.1, color: shade(base, -0.5), alpha: 0.7 });
    }
    if (!has(b.high, tx, ty - 1)) g.moveTo(x, y + 1).lineTo(x + c, y + 1).stroke({ width: 2.5, color: shade(base, 0.4), alpha: 0.9 });
    for (const d of [-1, 1]) if (!has(b.high, tx + d, ty)) {
      const ex = d < 0 ? x : x + c;
      g.poly([ex, y, ex + d * c * 0.13, y + c * 0.12, ex + d * c * 0.13, y + c * 1.02, ex, y + c * 0.9]).fill(shade(base, d < 0 ? -0.12 : -0.24));
    }
  }

  // Water, or ice in the cold: rounded banks where it meets the land.
  const water = b.water ?? [];
  if (water.length) {
    const ice = b.terrain === 'tundra', deep = ice ? 0x9cc7d8 : 0x3f7f9d, bank = ice ? 0xeaf4f6 : cold ? 0x8d877c : 0x8a7448;
    // One body of water: a broad brush drawn from square to square, the bank first.
    const wet = new Set([...water, ...(b.fords ?? [])]);
    const mid = (i: number) => { const p = xy(i, c); return [p.x + c / 2, p.y + c / 2] as const; };
    for (const [w, color] of [[1.02, bank], [0.84, deep]] as const) {
      for (const i of wet) {
        const [x, y] = mid(i), tx = i % BW, ty = Math.floor(i / BW);
        g.circle(x, y, (c * w) / 2).fill(color);
        for (const [n, ok] of [[i + 1, tx < BW - 1], [i + BW, ty < BH - 1]] as const) if (ok && wet.has(n)) g.moveTo(x, y).lineTo(...mid(n));
        // A stream runs on beyond the field; a pool does not.
        if (!ice && ty === 0 && !wet.has(i - 1)) g.moveTo(x, y).lineTo(x, 0);
        if (!ice && ty === BH - 1 && !wet.has(i + 1)) g.moveTo(x, y).lineTo(x, BH * c);
        g.stroke({ width: c * w, color });
      }
    }
    for (const i of water) {
      const { x, y } = xy(i, c), h = (k: number) => tileHash(i % BW, Math.floor(i / BW), 50 + k);
      if (ice) {
        g.moveTo(x + c * (0.2 + h(1) * 0.3), y + c * 0.25).lineTo(x + c * 0.5, y + c * (0.4 + h(2) * 0.2)).lineTo(x + c * (0.6 + h(3) * 0.25), y + c * 0.75);
        g.moveTo(x + c * 0.5, y + c * (0.4 + h(2) * 0.2)).lineTo(x + c * 0.8, y + c * 0.35).stroke({ width: 1.3, color: 0xffffff, alpha: 0.85 });
        if (h(4) < 0.5) g.ellipse(x + c * 0.5, y + c * 0.55, c * 0.17, c * 0.1).fill(0x34637a);
      } else {
        for (let k = 0; k < 3; k++) { const wx = x + c * (0.25 + h(k) * 0.35), wy = y + c * (0.2 + k * 0.28); g.moveTo(wx, wy).quadraticCurveTo(wx + c * 0.08, wy + c * 0.07, wx + c * 0.2, wy); }
        g.stroke({ width: 1.5, color: 0xd6f0f6, alpha: 0.65 });
      }
    }
    // Fords: shallows with stepping stones, or a plank bridge where a road goes over.
    if (!ice) for (let y = 0; y < BH; y++) {
      const here = (b.fords ?? []).filter((i) => Math.floor(i / BW) === y).map((i) => i % BW);
      if (!here.length) continue;
      const x0 = Math.min(...here) * c, x1 = (Math.max(...here) + 1) * c, py = y * c;
      if (b.bridge !== y) g.roundRect(x0 + c * 0.04, py + c * 0.06, x1 - x0 - c * 0.08, c * 0.88, c * 0.2).fill({ color: 0xa9c4bd, alpha: 0.8 });
      if (b.bridge === y) {
        g.rect(x0 - c * 0.12, py + c * 0.14, x1 - x0 + c * 0.24, c * 0.72).fill(0x8a6238).stroke({ width: 2, color: 0x3a2814 });
        for (let x = x0; x < x1 + c * 0.1; x += c * 0.16) g.moveTo(x, py + c * 0.16).lineTo(x, py + c * 0.84);
        g.stroke({ width: 1.2, color: 0x4d3419 });
        for (const e of [0.14, 0.86]) g.moveTo(x0 - c * 0.16, py + c * e).lineTo(x1 + c * 0.16, py + c * e).stroke({ width: 4, color: 0x5c3f20, cap: 'round' });
      } else for (let k = 0; k < 5; k++)
        g.ellipse(x0 + ((x1 - x0) * (k + 0.5)) / 5, py + c * (0.3 + tileHash(k, y, 44) * 0.4), c * 0.09, c * 0.06).fill(0xa39c8e).stroke({ width: 1, color: 0x57524a });
    }
  }

  // Undergrowth: ferns in the wood, tall grass in the meadow, drifts in the cold.
  for (const i of b.cover ?? []) {
    const { x, y } = xy(i, c), h = (k: number) => tileHash(i % BW, Math.floor(i / BW), 60 + k);
    if (b.terrain === 'tundra') {
      g.ellipse(x + c * 0.5, y + c * 0.66, c * 0.47, c * 0.24).fill({ color: 0x8fa6b0, alpha: 0.6 });
      g.ellipse(x + c * 0.48, y + c * 0.58, c * 0.45, c * 0.24).fill(0xf6fafb);
      g.moveTo(x + c * 0.16, y + c * 0.62).quadraticCurveTo(x + c * 0.5, y + c * 0.44, x + c * 0.86, y + c * 0.62).stroke({ width: 1.3, color: 0xc4d6de });
      continue;
    }
    const wood = b.terrain === 'forest', col = wood ? 0x3f6e35 : 0x9aa648;
    g.ellipse(x + c * 0.5, y + c * 0.62, c * 0.46, c * 0.28).fill({ color: shade(col, -0.35), alpha: 0.55 });
    for (let k = 0; k < (wood ? 9 : 16); k++) {
      const bx = x + c * (0.12 + ((k + h(k)) / (wood ? 10 : 17)) * 0.8), by = y + c * (0.55 + h(k + 20) * 0.32), lean = (h(k + 40) - 0.5) * c * 0.22, tall = c * (wood ? 0.24 : 0.32);
      g.moveTo(bx, by).quadraticCurveTo(bx + lean * 0.3, by - tall * 0.7, bx + lean, by - tall).stroke({ width: wood ? 3 : 1.7, color: shade(col, (h(k + 9) - 0.5) * 0.4), cap: 'round' });
      if (!wood) g.circle(bx + lean, by - tall, 1.5).fill(0xe4d48a);
    }
  }
}

/** What stands up: trees of three kinds, boulders, cliffs, shrubs. */
export function drawObstacles(g: Graphics, b: Battle, c: number): void {
  const cold = b.terrain === 'tundra' || b.terrain === 'mountains';
  for (const i of b.obstacles) {
    const p = xy(i, c), x = p.x + c / 2, y = p.y + c / 2, tx = i % BW, ty = Math.floor(i / BW), h = (k: number) => tileHash(tx, ty, 70 + k);
    if (b.cliffs?.includes(i)) {
      const up = ty < BH / 2 ? 1 : -1;
      g.poly([p.x - 1, p.y, p.x + c + 1, p.y, p.x + c + 1, p.y + c, p.x - 1, p.y + c]).fill(0x6f6a65);
      g.poly([p.x, p.y + c * (0.35 + h(1) * 0.2), p.x + c * 0.35, p.y + c * 0.1, p.x + c * 0.6, p.y + c * (0.3 + h(2) * 0.2), p.x + c, p.y + c * 0.15, p.x + c, p.y, p.x, p.y]).fill(0xeef2f4);
      g.poly([p.x + c * 0.35, p.y + c * 0.1, p.x + c * 0.6, p.y + c * (0.3 + h(2) * 0.2), p.x + c * 0.5, p.y + c, p.x + c * 0.1, p.y + c]).fill({ color: 0x8d8781, alpha: 0.9 });
      for (let k = 0; k < 4; k++) g.moveTo(p.x + c * (0.12 + k * 0.24), p.y + c * (0.4 + h(k) * 0.15)).lineTo(p.x + c * (0.08 + k * 0.26), p.y + c * 0.94);
      g.stroke({ width: 1.4, color: 0x45413d, alpha: 0.8 });
      const edge = up > 0 ? p.y + c : p.y;
      g.moveTo(p.x, edge).lineTo(p.x + c, edge).stroke({ width: 3, color: 0x38342f, alpha: 0.75 });
      continue;
    }
    g.ellipse(x + c * 0.05, y + c * 0.32, c * 0.3, c * 0.1).fill({ color: 0x000000, alpha: 0.25 });
    if (b.terrain === 'forest') {
      const line = { width: 1.4, color: INK, alpha: 0.75 };
      if (h(1) < 0.55) {
        // A spruce in three skirts.
        g.rect(x - c * 0.04, y + c * 0.14, c * 0.08, c * 0.2).fill(0x4a3520).stroke(line);
        for (const [top, w, t] of [[-0.1, 0.34, -0.12], [-0.3, 0.26, 0], [-0.48, 0.18, 0.14]] as const)
          g.poly([x, y + c * (top - 0.08), x - c * w, y + c * (top + 0.32), x + c * w, y + c * (top + 0.32)]).fill(shade(0x2f6230, t)).stroke(line);
      } else if (h(1) < 0.8) {
        // A birch.
        g.rect(x - c * 0.035, y - c * 0.1, c * 0.07, c * 0.44).fill(0xece6d8).stroke(line);
        for (const k of [0, 0.12, 0.24]) g.moveTo(x - c * 0.03, y + c * k).lineTo(x + c * 0.015, y + c * k).stroke({ width: 1.6, color: 0x2e2a26 });
        for (const [dx, dy, r] of [[-0.14, -0.14, 0.17], [0.14, -0.16, 0.17], [0, -0.3, 0.2]]) g.circle(x + c * dx, y + c * dy, c * r).fill(0x7fa04a).stroke(line);
        g.circle(x - c * 0.05, y - c * 0.34, c * 0.08).fill({ color: 0xb4c96f, alpha: 0.8 });
      } else {
        // An old oak.
        g.poly([x - c * 0.08, y + c * 0.34, x - c * 0.05, y - c * 0.05, x + c * 0.06, y - c * 0.05, x + c * 0.1, y + c * 0.34]).fill(0x5a4026).stroke(line);
        for (const [dx, dy, r] of [[-0.2, -0.08, 0.18], [0.2, -0.1, 0.18], [0, -0.24, 0.24]]) g.circle(x + c * dx, y + c * dy, c * r).fill(0x44702f).stroke(line);
        g.circle(x - c * 0.07, y - c * 0.32, c * 0.09).fill({ color: 0x7ea04e, alpha: 0.7 });
      }
      continue;
    }
    if (b.terrain === 'grass' && h(2) < 0.5) {
      // A hawthorn in flower.
      for (const [dx, dy, r] of [[-0.18, 0.12, 0.17], [0.18, 0.12, 0.17], [0, 0, 0.22]]) g.circle(x + c * dx, y + c * dy, c * r).fill(0x5d8a3c).stroke({ width: 1.4, color: INK, alpha: 0.7 });
      for (let k = 0; k < 9; k++) g.circle(x + c * (h(k + 3) - 0.5) * 0.55, y + c * (h(k + 13) * 0.36 - 0.12), 2).fill(0xf6eef0);
      continue;
    }
    const rock = b.terrain === 'hills' ? 0x8c8068 : 0x7d7973;
    g.poly([x - c * 0.32, y + c * 0.28, x - c * 0.26, y - c * 0.06, x - c * 0.06, y - c * 0.28, x + c * 0.17, y - c * 0.2, x + c * 0.31, y + c * 0.06, x + c * 0.3, y + c * 0.29]).fill(rock).stroke({ width: 1.8, color: INK, alpha: 0.8, join: 'round' });
    g.poly([x - c * 0.06, y - c * 0.28, x + c * 0.17, y - c * 0.2, x + c * 0.03, y + c * 0.04, x - c * 0.16, y]).fill(shade(rock, 0.22));
    g.moveTo(x + c * 0.03, y + c * 0.04).lineTo(x + c * 0.1, y + c * 0.27).stroke({ width: 1.2, color: INK, alpha: 0.5 });
    if (cold) g.poly([x - c * 0.22, y - c * 0.08, x - c * 0.06, y - c * 0.29, x + c * 0.18, y - c * 0.21, x + c * 0.09, y - c * 0.09, x - c * 0.03, y - c * 0.14]).fill(0xf6fafb);
  }
}
