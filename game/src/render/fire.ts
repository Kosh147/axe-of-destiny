// Settlements that were struck burn on the map for a few months: flames among the roofs and smoke on the wind.

import type { Graphics } from 'pixi.js';
import { tileHash } from '../core/rng';

/** A burning place: the centre in map pixels, its reach, and how hard it still burns (0–1). */
export interface Blaze { x: number; y: number; r: number; heat: number; seed: number }

/** Soot on the ground, under the houses that still stand. */
export function scorchMark(g: Graphics, cx: number, cy: number, r: number): void {
  g.circle(cx, cy, r * 1.05).fill({ color: 0x1c1410, alpha: 0.4 });
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9 + 0.4;
    g.circle(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.85, r * (0.2 + (k % 3) * 0.08)).fill({ color: 0x1c1410, alpha: 0.35 });
  }
}

/** Nothing left but charred posts. */
export function ruins(g: Graphics, cx: number, cy: number): void {
  for (const [dx, dy, h, lean] of [[-13, 7, 11, 2], [-7, 9, 6, -1], [9, 8, 12, -3], [14, 5, 7, 1], [-11, -4, 8, 2], [11, -5, 6, 0]])
    g.moveTo(cx + dx, cy + dy).lineTo(cx + dx + lean, cy + dy - h).stroke({ width: 2.6, color: 0x1e1510, cap: 'round' });
  g.moveTo(cx - 13, cy + 1).lineTo(cx - 5, cy + 8).moveTo(cx + 7, cy + 1).lineTo(cx + 15, cy + 7).stroke({ width: 2.2, color: 0x2c1e14, cap: 'round' });
}

function flame(g: Graphics, x: number, y: number, h: number, sway: number): void {
  for (const [k, color] of [[1, 0xd9421a], [0.72, 0xf58a1f], [0.42, 0xffd95a]] as const) {
    const w = h * 0.34 * k, t = h * k;
    g.moveTo(x - w, y - w * 0.6)
      .quadraticCurveTo(x - w * 0.9, y - t * 0.55, x + sway * k, y - t)
      .quadraticCurveTo(x + w * 1.1, y - t * 0.5, x + w, y - w * 0.6)
      .quadraticCurveTo(x, y + w * 0.7, x - w, y - w * 0.6)
      .fill({ color, alpha: 0.93 });
  }
}

/** One frame of every blaze. `t` is in seconds. */
export function drawBlazes(g: Graphics, all: Blaze[], t: number): void {
  for (const b of all) {
    const h = (k: number) => tileHash(b.seed, k, 1500);
    // Smoke first, behind the flames: it leans with the wind and thins as it climbs.
    const puffs = 5 + Math.round(b.heat * 3);
    for (let k = 0; k < puffs; k++) {
      const age = (t * 0.16 + k / puffs + h(k)) % 1;
      const x = b.x + (h(k + 20) - 0.5) * b.r + age * 17 + Math.sin(t * 0.7 + k) * 2, y = b.y - 5 - age * 40;
      g.circle(x, y, 2.6 + age * 7.5).fill({ color: age < 0.3 ? 0x2a2522 : 0x55504c, alpha: 0.55 * (1 - age) * Math.min(1, age * 6) });
    }
    g.circle(b.x, b.y, b.r * 1.25).fill({ color: 0xff7a1f, alpha: 0.1 + 0.05 * Math.sin(t * 7 + b.seed) });
    const flames = 3 + Math.round(b.heat * 4);
    const at = Array.from({ length: flames }, (_, k) => {
      const a = (k / flames) * Math.PI * 2 + h(k + 40), d = b.r * (0.3 + h(k + 60) * 0.5);
      return { x: b.x + Math.cos(a) * d, y: b.y + 3 + Math.sin(a) * d * 0.7, k };
    }).sort((p, q) => p.y - q.y);
    for (const { x, y, k } of at) {
      const beat = Math.sin(t * (6 + h(k) * 4) + k * 2.1);
      flame(g, x, y, (7 + h(k + 80) * 5) * (0.75 + 0.45 * b.heat) * (1 + beat * 0.16), Math.sin(t * 5 + k * 1.7) * 1.6 + 1);
    }
    for (let k = 0; k < 4; k++) {
      const age = (t * 0.5 + h(k + 90)) % 1;
      g.circle(b.x + (h(k + 95) - 0.5) * b.r * 1.4 + age * 9, b.y - age * 25, 0.9).fill({ color: 0xffc24a, alpha: 1 - age });
    }
  }
}
