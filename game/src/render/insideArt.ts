// The ground where the last defenders of a place stand: a market square, a pillared hall, a cloister, the
// inside of a den. Drawn instead of the open country of fieldArt.ts.

import type { Graphics } from 'pixi.js';
import { BH, BW, type Battle } from '../core/battle';
import type { Inside } from '../core/field';
import { tileHash } from '../core/rng';
import type { LairKind } from '../core/types';
import { shade } from './figures';

const INK = 0x2a2018;
const FLOOR: Record<Inside, number> = { plaza: 0x8d8474, keep: 0x7a6a58, cloister: 0xa39a86, den: 0x4b443d };

/** Is there a roof over their heads? Then no birds, clouds or snow. */
export const roofed = (b: Battle) => b.inside === 'keep' || b.inside === 'den';

export function drawInside(g: Graphics, b: Battle, c: number, colors: [number, number]): void {
  if (b.inside === 'den') return drawDen(g, b, c, colors);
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
    } else {
      g.rect(x * c + 2, y * c + 2, c - 4, c - 4).fill(shade(base, 0.05 + (h(x, y, 4) - 0.5) * 0.12)).stroke({ width: 1, color: shade(base, -0.25), alpha: 0.6 });
    }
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
    } else g.rect(0, top ? -c * 0.22 : H, W, c * 0.22).fill(shade(base, -0.38)).stroke({ width: 1.6, color: INK });
  }

  g.rect(0, 0, c * 2, H).fill({ color: colors[0], alpha: 0.1 });
  g.rect(c * 9, 0, c * 3, H).fill({ color: colors[1], alpha: 0.1 });
}

/** The rock (or the earth) that each kind of den is dug into. */
const ROCK: Record<LairKind, number> = { wolves: 0x57483a, barrow: 0x4d5254, trollDen: 0x4b4640, wyrm: 0x553c32, raiders: 0x4b4640 };

/** Under the ground: a hollow in the rock with daylight at the mouth, darkness at the far end and dripstone overhead. */
function drawDen(g: Graphics, b: Battle, c: number, colors: [number, number]): void {
  const kind = b.den ?? 'trollDen', base = ROCK[kind], W = BW * c, H = BH * c;
  const h = (x: number, y: number, k: number) => tileHash(x, y, 240 + k);
  /** A ragged ring round the field, `d` squares outside it. */
  const ring = (d: number, rough: number, k: number): number[] => {
    const pts: number[] = [], n = 16, at = (i: number, side: number) => d * c + (h(i, side, k) - 0.5) * rough * c;
    for (let i = 0; i <= n; i++) pts.push((W * i) / n, -at(i, 1));
    for (let i = 0; i <= n; i++) pts.push(W + at(i, 2), (H * i) / n);
    for (let i = n; i >= 0; i--) pts.push((W * i) / n, H + at(i, 3));
    for (let i = n; i >= 0; i--) pts.push(-at(i, 4), (H * i) / n);
    return pts;
  };
  // The rock grows darker the farther in it goes.
  g.poly(ring(2.6, 0.9, 1)).fill(shade(base, -0.8));
  g.poly(ring(1.6, 0.8, 2)).fill(shade(base, -0.68));
  g.poly(ring(0.85, 0.55, 3)).fill(shade(base, -0.52)).stroke({ width: 2, color: 0x0c0a08 });
  // Cracks and ledges in the walls.
  for (let k = 0; k < 40; k++) {
    const top = k % 2 === 0, x = W * h(k, 1, 4), y = top ? -c * (0.25 + h(k, 2, 4) * 0.9) : H + c * (0.25 + h(k, 2, 4) * 0.9);
    g.moveTo(x, y).lineTo(x + c * (0.15 + h(k, 3, 4) * 0.3), y + c * (h(k, 4, 4) - 0.5) * 0.3);
  }
  g.stroke({ width: 2, color: shade(base, -0.3), alpha: 0.6, cap: 'round' });

  // Trodden ground, uneven and stony.
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) g.rect(x * c, y * c, c, c).fill(shade(base, (h(x, y, 5) - 0.5) * 0.1));
  for (let k = 0; k < 26; k++) g.ellipse(W * h(k, 1, 6), H * h(k, 2, 6), c * (0.5 + h(k, 3, 6)), c * (0.25 + h(k, 4, 6) * 0.4)).fill({ color: shade(base, h(k, 5, 6) < 0.5 ? -0.22 : 0.14), alpha: 0.3 });
  if (kind === 'barrow') {
    // A burial chamber: the floor is laid with slabs.
    for (let y = 0; y < BH; y++) for (let x = (y % 2) - 1; x < BW; x += 2) {
      const l = Math.max(0, x * c), r = Math.min(W, (x + 2) * c);
      g.roundRect(l + 2, y * c + 2, r - l - 4, c - 4, 4).fill({ color: shade(base, 0.04 + h(x + 2, y, 7) * 0.14), alpha: 0.8 }).stroke({ width: 1.6, color: shade(base, -0.5), alpha: 0.7 });
    }
  }
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) for (let k = 0; k < 4; k++) {
    const px = x * c + c * h(x, y, k + 8), py = y * c + c * h(x, y, k + 13), r = c * (0.03 + h(x, y, k + 18) * 0.05);
    g.ellipse(px, py + r * 0.5, r * 1.1, r * 0.6).fill({ color: 0x000000, alpha: 0.3 });
    g.ellipse(px, py, r, r * 0.7).fill(shade(base, 0.12 + h(x, y, k + 23) * 0.2));
  }
  // Still water under the drips.
  for (let k = 0; k < (kind === 'barrow' || kind === 'wyrm' ? 1 : 3); k++) {
    const x = c * (2.6 + h(k, 1, 9) * 5.6), y = c * (1 + h(k, 2, 9) * (BH - 2)), r = c * (0.4 + h(k, 3, 9) * 0.35);
    g.ellipse(x, y, r, r * 0.5).fill(0x1d2f38).stroke({ width: 2, color: shade(base, -0.4) });
    g.ellipse(x - r * 0.2, y - r * 0.12, r * 0.45, r * 0.12).fill({ color: 0x9cc4d0, alpha: 0.35 });
  }

  // Rough footing: ledges of rock.
  for (const i of b.high ?? []) {
    const x = (i % BW) * c, y = Math.floor(i / BW) * c, stone = shade(base, 0.2);
    g.roundRect(x + 1, y + c * 0.1, c - 2, c * 0.96, c * 0.16).fill(shade(stone, -0.5));
    g.roundRect(x + 1, y + 1, c - 2, c * 0.88, c * 0.16).fill(stone);
    g.moveTo(x + c * 0.2, y + c * (0.3 + h(i, 1, 10) * 0.3)).lineTo(x + c * 0.5, y + c * 0.45).lineTo(x + c * 0.75, y + c * (0.3 + h(i, 2, 10) * 0.35)).stroke({ width: 1.6, color: shade(stone, -0.3) });
  }

  // At the far end, what they who live here have gathered.
  for (let k = 0; k < (kind === 'wyrm' ? 0 : 9); k++) {
    // Gnawed bones.
    const x = c * (8.2 + h(k, 1, 11) * 3.6), y = H * h(k, 2, 11), a = h(k, 3, 11) * 3, dx = Math.cos(a) * c * 0.14, dy = Math.sin(a) * c * 0.08;
    g.moveTo(x - dx, y - dy).lineTo(x + dx, y + dy).stroke({ width: 3, color: 0xcfc4a8, cap: 'round' });
    g.circle(x - dx, y - dy, 2.4).circle(x + dx, y + dy, 2.4).fill(0xcfc4a8);
  }
  if (kind === 'wyrm') for (let k = 0; k < 9; k++) {
    // The hoard.
    const x = c * (8.6 + h(k, 1, 12) * 3), y = c * 0.3 + (H - c * 0.6) * (k / 8), r = c * (0.35 + h(k, 2, 12) * 0.35);
    g.ellipse(x, y, r, r * 0.45).fill(0x8f6416).ellipse(x, y - r * 0.1, r * 0.9, r * 0.36).fill(0xd9a930);
    for (let n = 0; n < 12; n++) g.ellipse(x + (h(k, n, 13) - 0.5) * r * 1.9, y + (h(k, n, 14) - 0.5) * r * 0.8, c * 0.05, c * 0.035).fill(n % 3 ? 0xf2cf5a : 0xfff0a8).stroke({ width: 0.8, color: 0x7a5410 });
  }
  if (kind === 'wolves') for (let k = 0; k < 3; k++) {
    // Beds of dry grass.
    const x = c * 10.6, y = H * (0.2 + k * 0.3);
    g.ellipse(x, y, c * 0.75, c * 0.42).fill({ color: 0x8a7440, alpha: 0.75 });
    for (let n = 0; n < 16; n++) { const a = n * 0.4; g.moveTo(x + Math.cos(a) * c * 0.4, y + Math.sin(a) * c * 0.2).lineTo(x + Math.cos(a + 0.5) * c * 0.82, y + Math.sin(a + 0.5) * c * 0.46); }
    g.stroke({ width: 1.6, color: 0xb59c5a, alpha: 0.8 });
  }
  if (kind === 'barrow') for (const y of [0.55, BH - 0.55]) {
    // The dead lay on these, once.
    g.roundRect(c * 9.4, y * c - c * 0.3, c * 1.8, c * 0.66, 4).fill(shade(base, -0.45));
    g.roundRect(c * 9.4, y * c - c * 0.36, c * 1.8, c * 0.56, 4).fill(shade(base, 0.32)).stroke({ width: 1.6, color: INK });
  }

  // Boulders along the edge of the hollow, and dripstone hanging from the roof. The mouth on the left stays open.
  const boulder = (x: number, y: number, r: number, k: number) => {
    const pts: number[] = [];
    for (let n = 0; n < 8; n++) { const a = (n / 8) * Math.PI * 2, q = r * (0.8 + h(k, n, 15) * 0.35); pts.push(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8); }
    g.poly(pts).fill(shade(base, -0.32 + h(k, 9, 15) * 0.14)).stroke({ width: 1.6, color: 0x14100d });
    g.poly([x - r * 0.5, y - r * 0.1, x - r * 0.1, y - r * 0.55, x + r * 0.4, y - r * 0.35, x, y - r * 0.05]).fill({ color: shade(base, 0.08), alpha: 0.7 });
  };
  for (let k = 0; k < 26; k++) {
    boulder((W * k) / 25, H + c * (0.32 + h(k, 1, 16) * 0.12), c * (0.3 + h(k, 2, 16) * 0.14), k);
    boulder((W * k) / 25, -c * (0.34 + h(k, 3, 16) * 0.12), c * (0.3 + h(k, 4, 16) * 0.14), k + 30);
  }
  for (let k = 0; k < 14; k++) {
    boulder(W + c * (0.34 + h(k, 5, 16) * 0.1), (H * k) / 13, c * (0.3 + h(k, 6, 16) * 0.16), k + 60);
    if (k < 4 || k > 9) boulder(-c * (0.34 + h(k, 7, 16) * 0.1), (H * k) / 13, c * (0.3 + h(k, 8, 16) * 0.16), k + 80);
  }
  for (let k = 0; k < 17; k++) {
    const x = (W * (k + 0.3 + h(k, 1, 17) * 0.4)) / 17, w = c * (0.09 + h(k, 2, 17) * 0.09), l = c * (0.35 + h(k, 3, 17) * 0.55), y = -c * 0.62;
    g.poly([x - w, y, x + w, y, x + w * 0.25, y + l * 0.65, x, y + l, x - w * 0.3, y + l * 0.6]).fill(shade(base, 0.1 - h(k, 4, 17) * 0.2)).stroke({ width: 1.4, color: 0x14100d });
    g.moveTo(x - w * 0.3, y + 2).lineTo(x - w * 0.05, y + l * 0.75).stroke({ width: 1.4, color: shade(base, 0.35), alpha: 0.6 });
  }

  // Daylight falls in at the mouth; the far end lies in the dark.
  g.ellipse(-c * 0.42, H / 2, c * 0.5, c * 1.4).fill(0x14100d);
  for (let k = 0; k < 6; k++) g.ellipse(-c * (0.44 - k * 0.012), H / 2, c * (0.44 - k * 0.055), c * (1.3 - k * 0.14)).fill({ color: [0x4a5648, 0x6d7a66, 0x93a086, 0xb6c0a4, 0xd2d9bd, 0xe9ecd2][k], alpha: 0.9 });
  for (let k = 0; k < 7; k++) { const a = Math.PI * (0.62 + k * 0.127); boulder(-c * 0.42 + Math.cos(a) * c * 0.55, H / 2 + Math.sin(a) * c * 1.45, c * 0.2, k + 100); }
  for (const d of [-1, 1]) boulder(-c * 0.3, H / 2 + d * c * 1.5, c * 0.26, 110 + d);
  for (let k = 0; k < 4; k++) g.poly([-c * 0.2, H / 2 - c * 1.2, c * (1.6 + k), c * (1.6 - k * 0.35), c * (1.6 + k), H - c * (1.6 - k * 0.35), -c * 0.2, H / 2 + c * 1.2]).fill({ color: 0xf6efd0, alpha: 0.06 });
  for (let x = 6; x < BW; x++) g.rect(x * c, 0, c, H).fill({ color: 0x000000, alpha: (x - 5) * 0.035 });
  for (const [y, d] of [[0, 1], [H, -1]]) for (let k = 0; k < 3; k++) g.rect(0, d > 0 ? y : y - c * (0.7 - k * 0.2), W, c * (0.7 - k * 0.2)).fill({ color: 0x000000, alpha: 0.09 });
  // Eyes in the last dark hole.
  g.ellipse(W + c * 0.45, H / 2, c * 0.42, c * 0.95).fill(0x050403);
  for (const y of [-0.45, 0.1]) for (const x of [0.32, 0.5]) g.circle(W + c * x, H / 2 + c * y, c * 0.045).fill(kind === 'barrow' ? 0x8fe3d0 : 0xffb03a);

  g.rect(0, 0, c * 2, H).fill({ color: colors[0], alpha: 0.08 });
  g.rect(c * 9, 0, c * 3, H).fill({ color: colors[1], alpha: 0.06 });
}

/** Torches in the walls of a den, and the drips from its roof (squares across, squares down). */
const DEN_LIGHTS = [[2.5, 0], [6.5, 0], [9.5, 0], [4.5, BH - 0.02], [8.5, BH - 0.02]] as const;
export function drips(g: Graphics, c: number, now: number): void {
  for (let k = 0; k < 6; k++) {
    const t = (now / 1700 + k * 0.37) % 1, x = c * (2.5 + tileHash(k, 1, 300) * 7), y = c * (0.6 + tileHash(k, 2, 300) * (BH - 1.4));
    if (t < 0.35) g.ellipse(x, y - c * 1.6 * (1 - (t / 0.35) ** 2), 1.3, 3.2).fill({ color: 0xbfe0ea, alpha: 0.7 });
    else if (t < 0.7) g.ellipse(x, y, c * 0.3 * ((t - 0.35) / 0.35), c * 0.13 * ((t - 0.35) / 0.35)).stroke({ width: 1.2, color: 0xbfe0ea, alpha: 0.6 * (1 - (t - 0.35) / 0.35) });
  }
}

/** What stands in the way there. Returns where fires burn. */
export function furnish(g: Graphics, b: Battle, c: number): { x: number; y: number }[] {
  const lights: { x: number; y: number }[] = b.inside === 'den' ? DEN_LIGHTS.map(([x, y]) => ({ x: x * c, y: y * c })) : [], line = { width: 1.6, color: INK, alpha: 0.85 };
  for (const i of b.obstacles) {
    const tx = i % BW, ty = Math.floor(i / BW), x = tx * c + c / 2, y = ty * c + c / 2, h = (k: number) => tileHash(tx, ty, 160 + k);
    g.ellipse(x + c * 0.04, y + c * 0.32, c * 0.36, c * 0.11).fill({ color: 0x000000, alpha: 0.3 });
    if (b.inside === 'den') {
      const rock = ROCK[b.den ?? 'trollDen'];
      if (h(1) < 0.35) {
        // A heap of bones.
        for (let k = 0; k < 7; k++) { const a = h(k + 2) * 3.1, px = x + (h(k + 9) - 0.5) * c * 0.5, py = y + c * (0.1 + h(k + 16) * 0.2); g.moveTo(px, py).lineTo(px + Math.cos(a) * c * 0.22, py - Math.sin(a) * c * 0.12); }
        g.stroke({ width: 3, color: 0xddd3bb, cap: 'round' });
        g.circle(x, y + c * 0.06, c * 0.12).fill(0xe8dfc8).stroke(line).circle(x - c * 0.04, y + c * 0.06, c * 0.026).fill(INK).circle(x + c * 0.045, y + c * 0.06, c * 0.026).fill(INK);
        continue;
      }
      // A pillar of dripstone.
      g.poly([x - c * 0.3, y + c * 0.33, x - c * 0.12, y - c * 0.1, x - c * 0.05, y - c * 0.45, x + c * 0.08, y - c * 0.44, x + c * 0.14, y - c * 0.05, x + c * 0.31, y + c * 0.33]).fill(shade(rock, 0.3)).stroke(line);
      g.moveTo(x, y - c * 0.38).lineTo(x - c * 0.06, y + c * 0.24).stroke({ width: 2.4, color: shade(rock, 0.55), alpha: 0.8 });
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
