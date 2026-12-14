// Unexplored lands look like an old hand-drawn chart: parchment, ink stains and little
// sketches of mountains, trees, waves, ships and sea monsters. The sketches are random,
// not the real terrain underneath, so nothing is given away.

import type { Graphics } from 'pixi.js';
import { idx, inBounds } from '../core/grid';
import { tileHash } from '../core/rng';
import type { GameState } from '../core/types';
import { mix, smoothNoise, TILE } from './terrainArt';

const PARCHMENT = 0xe6d5ab;
const INK = 0x5a4630;

function ink(g: Graphics, width = 1.2, alpha = 0.55): void {
  g.stroke({ width, color: INK, alpha, cap: 'round', join: 'round' });
  g.beginPath();
}

function sketchMountains(g: Graphics, cx: number, cy: number, k: number): void {
  g.beginPath();
  g.moveTo(cx - 14, cy + 6).lineTo(cx - 6, cy - 7).lineTo(cx, cy + 1).lineTo(cx + 6, cy - 10).lineTo(cx + 15, cy + 6);
  ink(g, 1.3);
  g.moveTo(cx + 6, cy - 10).lineTo(cx + 3, cy - 2).moveTo(cx - 6, cy - 7).lineTo(cx - 8, cy - 1);
  ink(g, 0.8, 0.35 + k * 0.1);
}

function sketchTrees(g: Graphics, cx: number, cy: number): void {
  g.beginPath();
  for (const dx of [-8, 0, 8]) {
    const y = cy + (dx === 0 ? -3 : 1);
    g.moveTo(cx + dx, y - 7).lineTo(cx + dx - 4, y + 4).lineTo(cx + dx + 4, y + 4).closePath();
    g.moveTo(cx + dx, y + 4).lineTo(cx + dx, y + 7);
  }
  ink(g, 1);
}

function sketchWaves(g: Graphics, cx: number, cy: number): void {
  g.beginPath();
  for (const dy of [0, 6]) {
    g.moveTo(cx - 12, cy + dy);
    for (let k = 0; k < 3; k++) g.quadraticCurveTo(cx - 10 + k * 8, cy + dy - 4, cx - 6 + k * 8, cy + dy);
  }
  ink(g, 1, 0.45);
}

function sketchShip(g: Graphics, cx: number, cy: number): void {
  g.beginPath();
  g.moveTo(cx - 13, cy).quadraticCurveTo(cx, cy + 8, cx + 13, cy).moveTo(cx - 13, cy).lineTo(cx - 15, cy - 5)
    .moveTo(cx + 13, cy).lineTo(cx + 15, cy - 6).moveTo(cx, cy + 3).lineTo(cx, cy - 14);
  g.rect(cx - 6, cy - 13, 12, 9);
  ink(g, 1.1);
}

function sketchSerpent(g: Graphics, cx: number, cy: number): void {
  g.beginPath();
  g.moveTo(cx - 22, cy + 4);
  for (let k = 0; k < 3; k++) g.quadraticCurveTo(cx - 16 + k * 12, cy - 10, cx - 10 + k * 12, cy + 4);
  g.moveTo(cx + 26, cy + 4).quadraticCurveTo(cx + 30, cy - 12, cx + 22, cy - 14).lineTo(cx + 28, cy - 18);
  ink(g, 1.4, 0.6);
  g.circle(cx + 24, cy - 12, 1).fill({ color: INK, alpha: 0.7 });
}

function compassRose(g: Graphics, cx: number, cy: number, r: number): void {
  g.beginPath();
  g.circle(cx, cy, r);
  g.circle(cx, cy, r * 0.82);
  ink(g, 1, 0.5);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4, len = k % 2 ? r * 0.55 : r * 0.95, wid = k % 2 ? 0.1 : 0.14;
    g.poly([cx, cy, cx + Math.cos(a - wid) * r * 0.3, cy + Math.sin(a - wid) * r * 0.3, cx + Math.cos(a) * len, cy + Math.sin(a) * len,
      cx + Math.cos(a + wid) * r * 0.3, cy + Math.sin(a + wid) * r * 0.3])
      .fill({ color: k % 2 ? PARCHMENT : INK, alpha: k % 2 ? 1 : 0.55 }).stroke({ width: 0.8, color: INK, alpha: 0.6 });
  }
  // N for north.
  g.beginPath();
  g.moveTo(cx - 3, cy - r - 4).lineTo(cx - 3, cy - r - 12).lineTo(cx + 3, cy - r - 4).lineTo(cx + 3, cy - r - 12);
  ink(g, 1.2, 0.6);
}

export class FogArt {
  private key = '';

  /** Redraw only when what the viewer has explored or can see has changed. */
  draw(g: Graphics, s: GameState, viewer: number, explored: number[], vis: Uint8Array): void {
    let a = 0, b = 0;
    for (let i = 0; i < explored.length; i++) {
      if (explored[i]) a = (a * 31 + i) | 0;
      if (vis[i]) b = (b * 17 + i) | 0;
    }
    const key = `${viewer}:${a}:${b}:${s.width}x${s.height}`;
    if (key === this.key) return;
    this.key = key;

    g.clear();
    const W = s.width, H = s.height;
    const unexplored = (x: number, y: number) => inBounds(s, x, y) && !explored[idx(s, x, y)];

    // Parchment with soft stains.
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (!unexplored(x, y)) continue;
        const n = smoothNoise(x, y, 4, 211), m = smoothNoise(x, y, 11, 223);
        g.rect(x * TILE, y * TILE, TILE, TILE).fill(mix(PARCHMENT, 0xc9b07a, n * 0.55 + m * 0.25));
        if (tileHash(x, y, 230) < 0.12)
          g.ellipse(x * TILE + 20, y * TILE + 20, 10 + tileHash(x, y, 231) * 14, 7 + tileHash(x, y, 232) * 9).fill({ color: 0x8a6d3b, alpha: 0.07 });
      }

    // Sketches on a sparse lattice, so they do not crowd.
    for (let y = 1; y < H - 1; y += 3)
      for (let x = 1; x < W - 1; x += 3) {
        const jx = x + Math.floor(tileHash(x, y, 240) * 2), jy = y + Math.floor(tileHash(x, y, 241) * 2);
        if (!unexplored(jx, jy) || !unexplored(jx + 1, jy) || !unexplored(jx, jy + 1)) continue;
        const roll = tileHash(jx, jy, 242);
        const cx = jx * TILE + 20 + tileHash(jx, jy, 243) * 20, cy = jy * TILE + 20 + tileHash(jx, jy, 244) * 20;
        if (roll < 0.22) sketchMountains(g, cx, cy, tileHash(jx, jy, 245));
        else if (roll < 0.42) sketchTrees(g, cx, cy);
        else if (roll < 0.62) sketchWaves(g, cx, cy);
        else if (roll < 0.68) sketchShip(g, cx, cy);
        else if (roll < 0.71) sketchSerpent(g, cx, cy);
      }

    // A compass rose in the largest unexplored corner of the chart.
    const corners: [number, number][] = [[3, 3], [W - 4, 3], [3, H - 4], [W - 4, H - 4]];
    const free = corners.filter(([x, y]) => {
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!unexplored(x + dx, y + dy)) return false;
      return true;
    });
    if (free.length) {
      const [x, y] = free[0];
      compassRose(g, x * TILE + 20, y * TILE + 20, 44);
    }

    // The edge of the known world: a darkened, inked border.
    g.beginPath();
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (!unexplored(x, y)) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (!inBounds(s, x + dx, y + dy) || unexplored(x + dx, y + dy)) continue;
          const px = x * TILE, py = y * TILE;
          // Burnt-edge gradient on the parchment side.
          const ex = dx > 0 ? px + TILE - 8 : px, ey = dy > 0 ? py + TILE - 8 : py;
          g.rect(dx ? ex : px, dy ? ey : py, dx ? 8 : TILE, dy ? 8 : TILE).fill({ color: 0x6b4a22, alpha: 0.18 });
        }
      }
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (!unexplored(x, y)) continue;
        const px = x * TILE, py = y * TILE;
        const wob = (k: number) => (tileHash(x, y, 260 + k) - 0.5) * 4;
        if (inBounds(s, x + 1, y) && !unexplored(x + 1, y)) g.moveTo(px + TILE + wob(0), py).lineTo(px + TILE + wob(1), py + TILE / 2).lineTo(px + TILE + wob(2), py + TILE);
        if (inBounds(s, x - 1, y) && !unexplored(x - 1, y)) g.moveTo(px + wob(3), py).lineTo(px + wob(4), py + TILE / 2).lineTo(px + wob(5), py + TILE);
        if (inBounds(s, x, y + 1) && !unexplored(x, y + 1)) g.moveTo(px, py + TILE + wob(6)).lineTo(px + TILE / 2, py + TILE + wob(7)).lineTo(px + TILE, py + TILE + wob(8));
        if (inBounds(s, x, y - 1) && !unexplored(x, y - 1)) g.moveTo(px, py + wob(9)).lineTo(px + TILE / 2, py + wob(10)).lineTo(px + TILE, py + wob(11));
      }
    g.stroke({ width: 1.6, color: 0x3d2c18, alpha: 0.7, cap: 'round', join: 'round' });
    g.beginPath();

    // Explored but out of sight: a dusky veil that fades in softly at the edge of sight.
    const veil = (x: number, y: number) => {
      const cx = Math.max(0, Math.min(W - 1, x)), cy = Math.max(0, Math.min(H - 1, y));
      const i = idx(s, cx, cy);
      return vis[i] || !explored[i] ? 0 : 1;
    };
    const C = TILE / 4;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = idx(s, x, y);
        if (!explored[i]) continue;
        const own = veil(x, y);
        let same = true;
        for (let dy = -1; dy <= 1 && same; dy++) for (let dx = -1; dx <= 1; dx++) if (veil(x + dx, y + dy) !== own) { same = false; break; }
        if (same) { if (own) g.rect(x * TILE, y * TILE, TILE, TILE).fill({ color: 0x1b1a22, alpha: 0.33 }); continue; }
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 4; k++) {
            const fx = (k + 0.5) / 4 - 0.5, fy = (j + 0.5) / 4 - 0.5;
            const nx = x + Math.sign(fx), ny = y + Math.sign(fy), ax = Math.abs(fx), ay = Math.abs(fy);
            const v = (own * (1 - ax) + veil(nx, y) * ax) * (1 - ay) + (veil(x, ny) * (1 - ax) + veil(nx, ny) * ax) * ay;
            if (v > 0.02) g.rect(x * TILE + k * C, y * TILE + j * C, C, C).fill({ color: 0x1b1a22, alpha: 0.33 * v });
          }
      }
  }

  reset(): void { this.key = ''; }
}
