// Roads as carts and feet make them: no two miles alike, bending round whatever was there first. Where one
// crosses a river there is a bridge: planks over a stream, stone arches over a great river.

import type { Graphics } from 'pixi.js';
import { idx, inBounds } from '../core/grid';
import { tileHash } from '../core/rng';
import type { GameState } from '../core/types';
import { GREAT_RIVER_FLOW, settlementAt } from '../core/world';
import type { Ground, RiverLine } from './terrainArt';

type Spot = [number, number];
export interface Bridge { x: number; y: number; /** The way the road goes over it. */ dx: number; dy: number; long: number; stone: boolean }

export interface RoadNet {
  /** Where the road passes through a tile. */
  at: (i: number) => Spot;
  /** The bends between two neighbouring tiles, both ends included; null if no road joins them. */
  way: (from: number, to: number) => Spot[] | null;
  /** The tiles joined to this one. */
  next: (i: number) => number[];
  bridges: Bridge[];
  edges: { a: number; b: number; pts: Spot[] }[];
}

const STEPS = 8;

/** Which tiles are joined: every road tile to the road tiles and settlements beside it. */
export function roadEdges(s: GameState): [number, number][] {
  const node = (x: number, y: number) => inBounds(s, x, y) && (!!s.roads[idx(s, x, y)] || !!settlementAt(s, x, y));
  const out: [number, number][] = [];
  s.roads.forEach((r, i) => {
    if (!r) return;
    const x = i % s.width, y = Math.floor(i / s.width);
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [0, -1], [-1, -1], [1, -1]]) {
      if (!node(x + dx, y + dy)) continue;
      const n = idx(s, x + dx, y + dy);
      // Each once; and no cutting a corner that the road goes round.
      if (s.roads[n] && (dy < 0 || (dy === 0 && dx < 0))) continue;
      if (dx && dy && (node(x + dx, y) || node(x, y + dy))) continue;
      out.push([i, n]);
    }
  });
  return out;
}

export function layRoads(s: GameState, land: Pick<Ground, 'dry' | 'rivers'>, tile: number): RoadNet {
  const W = s.width, edges = roadEdges(s), joined = new Map<number, number[]>();
  for (const [a, b] of edges) for (const [p, q] of [[a, b], [b, a]]) (joined.get(p) ?? joined.set(p, []).get(p)!).push(q);
  const fixed = new Set([...s.settlements, ...s.castles].map((t) => idx(s, t.x, t.y)));
  const spots = new Map<number, Spot>();
  const at = (i: number): Spot => {
    let p = spots.get(i);
    if (p) return p;
    const x = i % W, y = Math.floor(i / W), cx = (x + 0.5) * tile, cy = (y + 0.5) * tile;
    p = [cx, cy];
    if (!fixed.has(i)) for (const k of [0.62, 0.3]) {
      const q: Spot = [cx + (tileHash(x, y, 1501) - 0.5) * tile * k, cy + (tileHash(x, y, 1502) - 0.5) * tile * k];
      if (land.dry(...q)) { p = q; break; }
    }
    spots.set(i, p);
    return p;
  };
  /** The heading of the road where it passes through `a` on its way to `b`: straight on if it only passes. */
  const heading = (a: number, b: number): Spot => {
    const all = joined.get(a) ?? [], [bx, by] = at(b), [ax, ay] = at(a);
    if (all.length !== 2 || fixed.has(a)) return [bx - ax, by - ay];
    const [cx, cy] = at(all[0] === b ? all[1] : all[0]);
    return [(bx - cx) * 0.6, (by - cy) * 0.6];
  };
  const lines = edges.map(([a, b]) => {
    const [ax, ay] = at(a), [bx, by] = at(b), [ux, uy] = heading(a, b), back = heading(b, a), [vx, vy] = [-back[0], -back[1]];
    const L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L;
    const h = (k: number) => tileHash(a % W + b, Math.floor(a / W), k) - 0.5, bow = h(1503) * 0.3 * L, snake = h(1504) * 0.26 * L;
    const pts: Spot[] = [];
    for (let k = 0; k <= STEPS; k++) {
      const t = k / STEPS, t2 = t * t, t3 = t2 * t;
      const h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = -2 * t3 + 3 * t2, h4 = t3 - t2;
      const calm = Math.sin(Math.PI * t) ** 2, off = calm * (bow + snake * Math.sin(2 * Math.PI * t));
      const p: Spot = [h1 * ax + h2 * ux + h3 * bx + h4 * vx + nx * off, h1 * ay + h2 * uy + h3 * by + h4 * vy + ny * off];
      // On a narrow shore the bends give way to the water.
      pts.push(land.dry(...p) ? p : [ax + (bx - ax) * t, ay + (by - ay) * t]);
    }
    return { a, b, pts };
  });
  const byEnds = new Map(lines.flatMap((e) => [[`${e.a}:${e.b}`, e.pts], [`${e.b}:${e.a}`, [...e.pts].reverse()]] as [string, Spot[]][]));
  return { at, edges: lines, next: (i) => joined.get(i) ?? [], way: (p, q) => byEnds.get(`${p}:${q}`) ?? null, bridges: bridgesOf(lines, land.rivers, tile) };
}

/** Wherever a road and a river cross. */
function bridgesOf(lines: RoadNet['edges'], rivers: RiverLine[], tile: number): Bridge[] {
  const cell = (x: number, y: number) => `${Math.floor(x / tile)}:${Math.floor(y / tile)}`;
  const near = new Map<string, [RiverLine, number][]>();
  for (const r of rivers) for (let k = 0; k < r.pts.length - 1; k++)
    for (const c of new Set([cell(...r.pts[k]), cell(...r.pts[k + 1])])) (near.get(c) ?? near.set(c, []).get(c)!).push([r, k]);
  const out: Bridge[] = [];
  for (const { pts } of lines) for (let j = 0; j < pts.length - 1; j++) {
    const [ax, ay] = pts[j], [bx, by] = pts[j + 1], rx = bx - ax, ry = by - ay;
    const around = new Set([...(near.get(cell(ax, ay)) ?? []), ...(near.get(cell(bx, by)) ?? [])]);
    for (const [r, k] of around) {
      const [cx, cy] = r.pts[k], [dx, dy] = r.pts[k + 1], sx = dx - cx, sy = dy - cy, den = rx * sy - ry * sx;
      if (!den) continue;
      const t = ((cx - ax) * sy - (cy - ay) * sx) / den, u = ((cx - ax) * ry - (cy - ay) * rx) / den;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const x = ax + rx * t, y = ay + ry * t, l = Math.hypot(rx, ry) || 1, slant = Math.abs(den) / (l * (Math.hypot(sx, sy) || 1));
      // One bridge is enough where road and stream wind about each other.
      if (out.some((b) => Math.hypot(b.x - x, b.y - y) < tile * 0.6)) continue;
      const w = r.width[k];
      out.push({ x, y, dx: rx / l, dy: ry / l, long: Math.min(w / Math.max(0.45, slant) + 7, w + 16), stone: r.flow[k] >= GREAT_RIVER_FLOW });
    }
  }
  return out;
}

export function drawRoads(g: Graphics, net: RoadNet, seen: (i: number) => boolean, tile: number, width: number): void {
  g.clear();
  const shown = net.edges.filter((e) => seen(e.a) || seen(e.b));
  if (!shown.length) return;
  for (const [w, color, alpha] of [[6.6, 0x4a3620, 0.42], [4.4, 0x7a5c36, 0.75], [3, 0xc09a62, 0.95]] as const) {
    g.beginPath();
    for (const { pts } of shown) { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); }
    g.stroke({ width: w, color, alpha, cap: 'round', join: 'round' });
  }
  // Grass between the ruts, here and there, and stones thrown up at the edge.
  g.beginPath();
  for (const { a, b, pts } of shown) for (let k = 1; k < pts.length - 1; k++) if (tileHash(a, b + k, 1510) < 0.62) g.moveTo(...pts[k]).lineTo((pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2);
  g.stroke({ width: 0.8, color: 0x6f7a3c, alpha: 0.75, cap: 'round' });
  for (const { a, b, pts } of shown) for (let k = 1; k < pts.length - 1; k += 2) {
    const h = tileHash(a, b + k, 1511);
    if (h > 0.4) continue;
    const [px, py] = pts[k], [qx, qy] = pts[k + 1], l = Math.hypot(qx - px, qy - py) || 1, side = h < 0.2 ? 3.4 : -3.4;
    g.ellipse(px - ((qy - py) / l) * side, py + ((qx - px) / l) * side, 1.1, 0.8).fill({ color: 0x8f8a7c, alpha: 0.9 });
  }
  for (const b of net.bridges) if (seen(Math.floor(b.y / tile) * width + Math.floor(b.x / tile))) bridge(g, b);
}

function bridge(g: Graphics, b: Bridge): void {
  const wide = b.stone ? 4.4 : 3.2, half = b.long / 2, ink = 0x241a10;
  // Along the road, and across it.
  const P = (u: number, v: number): Spot => [b.x + b.dx * u - b.dy * v, b.y + b.dy * u + b.dx * v];
  const quad = (u0: number, u1: number, v0: number, v1: number) => [...P(u0, v0), ...P(u1, v0), ...P(u1, v1), ...P(u0, v1)];
  g.poly(quad(-half, half, -wide, wide).map((n, k) => n + (k % 2 ? 2.2 : 0.8))).fill({ color: 0x0c1a24, alpha: 0.35 }); // its shadow on the water
  if (b.stone) {
    // Piers against the stream, then the deck between two parapets.
    for (const u of [-half * 0.36, half * 0.36]) g.poly([...P(u - 1.8, -wide - 2.2), ...P(u + 1.8, -wide - 2.2), ...P(u + 1.8, wide + 2.2), ...P(u - 1.8, wide + 2.2)]).fill(0x857f74).stroke({ width: 0.7, color: ink });
    g.poly(quad(-half, half, -wide, wide)).fill(0xa8a294).stroke({ width: 1, color: ink });
    g.poly(quad(-half, half, -wide + 1.6, wide - 1.6)).fill(0xc2ae86);
    g.beginPath();
    for (let u = -half + 2; u < half; u += 3) for (const v of [-wide, wide - 1.5]) g.moveTo(...P(u, v)).lineTo(...P(u, v + 1.5));
    g.stroke({ width: 0.5, color: ink, alpha: 0.6 });
    return;
  }
  g.poly(quad(-half, half, -wide, wide)).fill(0x9a7448).stroke({ width: 0.8, color: ink });
  g.beginPath();
  for (let u = -half + 1.7; u < half; u += 1.9) g.moveTo(...P(u, -wide)).lineTo(...P(u, wide));
  g.stroke({ width: 0.5, color: ink, alpha: 0.65 });
  // Rails, with a post at each end.
  for (const v of [-wide, wide]) {
    g.moveTo(...P(-half, v)).lineTo(...P(half, v)).stroke({ width: 1.3, color: 0x5b3f22 });
    for (const u of [-half, half]) g.circle(...P(u, v), 1.1).fill(0x4a3018);
  }
}
