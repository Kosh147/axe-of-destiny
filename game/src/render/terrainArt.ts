// The static world map: varied terrain, organic coastlines (marching squares over a noisy
// land field), curving rivers, decorations. Drawn once per game into one Graphics.

import { FIRE_MOUNTAIN } from '../core/fireMountain';
import type { Graphics } from 'pixi.js';
import { idx, inBounds } from '../core/grid';
import { RIVER_DIRS } from '../core/mapgen';
import { tileHash } from '../core/rng';
import { GREAT_RIVER_FLOW, riverFlow } from '../core/world';
import type { GameState, Point, TerrainId } from '../core/types';
import { TERRAIN } from '../data/terrain';

export const TILE = 40;

export function shade(color: number, amt: number): number {
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amt))));
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
}

export function mix(a: number, b: number, k: number): number {
  const ch = (c: number, s: number) => (c >> s) & 255;
  const m = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * k) << s;
  return m(16) | m(8) | m(0);
}

/** Smooth noise on a lattice of `cell` tiles (deterministic, from tileHash). */
export function smoothNoise(x: number, y: number, cell: number, salt: number): number {
  const fx = x / cell, fy = y / cell;
  const x0 = Math.floor(fx), y0 = Math.floor(fy);
  const tx = fx - x0, ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const h = (i: number, j: number) => tileHash(i, j, salt);
  const a = h(x0, y0) + (h(x0 + 1, y0) - h(x0, y0)) * sx;
  const b = h(x0, y0 + 1) + (h(x0 + 1, y0 + 1) - h(x0, y0 + 1)) * sx;
  return a + (b - a) * sy;
}

const colorDiff = (a: number, b: number) =>
  Math.abs(((a >> 16) & 255) - ((b >> 16) & 255)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs((a & 255) - (b & 255));

export function oceanDepth(s: GameState): Float32Array {
  const d = new Float32Array(s.width * s.height).fill(6);
  const q: number[] = [];
  s.terrain.forEach((t, i) => { if (t !== 'ocean') { d[i] = 0; q.push(i); } });
  for (let h = 0; h < q.length; h++) {
    const i = q[h], x = i % s.width, y = Math.floor(i / s.width);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!inBounds(s, nx, ny)) continue;
      const ni = idx(s, nx, ny);
      if (d[ni] > d[i] + 1) { d[ni] = d[i] + 1; q.push(ni); }
    }
  }
  return d;
}

/** How burnt the land is about the mountain of fire: 1 at its foot, nothing a day's ride away. */
export function scorch(s: GameState, x: number, y: number): number {
  if (!s.fireMountain) return 0;
  const reach = FIRE_MOUNTAIN.reach, d = Math.hypot(x - s.fireMountain.x, (y - s.fireMountain.y) * 1.1) + (smoothNoise(x, y, 4, 57) - 0.5) * 5;
  return Math.max(0, Math.min(1, (reach - d) / (reach * 0.55)));
}

/** Base colour of a tile, varied by large soft noise and a little per-tile jitter. */
export function tileColor(s: GameState, x: number, y: number, depth: Float32Array): number {
  const t = s.terrain[idx(s, x, y)];
  if (t === 'ocean') {
    const d = depth[idx(s, x, y)];
    const n = smoothNoise(x, y, 5, 91) - 0.5;
    return shade(mix(0x4f8fb5, 0x1f4a68, Math.min(1, (d - 1) / 4)), n * 0.12);
  }
  const n = smoothNoise(x, y, 4, 7) - 0.5;
  const m = smoothNoise(x, y, 9, 13) - 0.5;
  let c = shade(TERRAIN[t].color, n * 0.18 + (tileHash(x, y) - 0.5) * 0.03);
  // Drier, yellower grass in places; greener forests near rivers.
  if (t === 'grass') c = mix(c, 0xa7a85a, Math.max(0, m) * 0.6);
  if (t === 'forest') c = mix(c, 0x3f6b3a, Math.max(0, -m) * 0.5);
  const burnt = scorch(s, x, y);
  if (burnt) c = mix(c, shade(0x5e5049, n * 0.25), burnt * 0.86);
  return c;
}

// ─── Terrain ───────────────────────────────────────────────────────────────

/** The course of a river as it is drawn: how wide it is and how much water it carries at each point. */
export interface RiverLine { pts: [number, number][]; width: number[]; flow: number[] }

/** What the drawn land is like at any point, in map pixels: the drawn shore wanders off the tiles. */
export interface Ground {
  rivers: RiverLine[];
  /** Tiles to the nearest land. */
  depth: Float32Array;
  /** Within `r` of a river. */
  wet: (px: number, py: number, r: number) => boolean;
  /** Inside the shoreline, with a little margin. */
  dry: (px: number, py: number) => boolean;
  /** Above nought on land, below it at sea; in tiles, not pixels. */
  shore: (u: number, v: number) => number;
}

export function drawTerrainArt(g: Graphics, s: GameState): Ground {
  g.clear();
  const depth = oceanDepth(s);
  const W = s.width, H = s.height;

  // 1. Base colour, interpolated between tile centres (4×4 cells per tile) so there are no hard squares.
  //    Land and sea are interpolated separately; the coastline pass draws the boundary between them.
  const colors = new Array<number>(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) colors[idx(s, x, y)] = tileColor(s, x, y, depth);
  const isSea = (x: number, y: number) => s.terrain[idx(s, x, y)] === 'ocean';
  const colorAt = (x: number, y: number, sea: boolean, fallback: number) => {
    const cx = Math.max(0, Math.min(W - 1, x)), cy = Math.max(0, Math.min(H - 1, y));
    return isSea(cx, cy) === sea ? colors[idx(s, cx, cy)] : fallback;
  };
  // The sea's ornaments go first, so the land covers them.
  drawSeaOrnaments(g, s, depth);
  const C = TILE / 4;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const own = colors[idx(s, x, y)], sea = isSea(x, y);
      if (sea) continue; // the sea is a smooth texture beneath (seaCanvas)
      // Tiles whose neighbours are nearly the same colour need only one rectangle.
      let flat = true;
      for (let dy = -1; dy <= 1 && flat; dy++)
        for (let dx = -1; dx <= 1; dx++) if (colorDiff(colorAt(x + dx, y + dy, sea, own), own) > 6) { flat = false; break; }
      if (flat) { g.rect(x * TILE, y * TILE, TILE, TILE).fill(own); continue; }
      const dryE = x + 1 >= W || !isSea(x + 1, y), dryS = y + 1 >= H || !isSea(x, y + 1);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          // Sample point relative to tile centres.
          const fx = (i + 0.5) / 4 - 0.5, fy = (j + 0.5) / 4 - 0.5;
          const nx = x + Math.sign(fx), ny = y + Math.sign(fy);
          const ax = Math.abs(fx), ay = Math.abs(fy);
          const c00 = own, c10 = colorAt(nx, y, sea, own), c01 = colorAt(x, ny, sea, own), c11 = colorAt(nx, ny, sea, own);
          const top = mix(c00, c10, ax), bot = mix(c01, c11, ax);
          // Each a little over the next, so that no gap shows; but not over the sea.
          g.rect(x * TILE + i * C, y * TILE + j * C, C + (i === 3 && !dryE ? 0 : 0.5), C + (j === 3 && !dryS ? 0 : 0.5)).fill(mix(top, bot, ay));
        }
    }

  // 2. Patches of texture and soft blending into neighbouring terrain, so tiles are not uniform squares.
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = s.terrain[idx(s, x, y)];
      if (t === 'ocean') continue;
      const px = x * TILE, py = y * TILE;
      const base = tileColor(s, x, y, depth);
      for (let k = 0; k < 3; k++) {
        const h = (j: number) => tileHash(x, y, 40 + k * 7 + j);
        g.ellipse(px + 6 + h(0) * 28, py + 6 + h(1) * 28, 5 + h(2) * 8, 3 + h(3) * 5).fill({ color: shade(base, (h(4) - 0.5) * 0.12), alpha: 0.45 });
      }
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (!inBounds(s, nx, ny)) continue;
        const nt = s.terrain[idx(s, nx, ny)];
        if (nt === 'ocean' || nt === t) continue;
        // Lobes of this tile's colour spill over the shared edge.
        const nc = tileColor(s, x, y, depth);
        for (let k = 0; k < 3; k++) {
          const h = (j: number) => tileHash(x * 3 + dx, y * 3 + dy, 70 + k * 5 + j);
          const along = 6 + h(0) * 28;
          const ex = dx ? px + (dx > 0 ? TILE : 0) : px + along;
          const ey = dy ? py + (dy > 0 ? TILE : 0) : py + along;
          g.ellipse(ex, ey, dx ? 4 + h(1) * 5 : 6 + h(1) * 6, dy ? 4 + h(1) * 5 : 6 + h(1) * 6).fill({ color: nc, alpha: 0.85 });
        }
      }
    }

  // 3. Coastline: marching squares on a noisy land field, 4 samples per tile.
  drawCoasts(g, s, depth);

  // 4. Rivers, cut off where they meet the drawn shore.
  const lf = landField(s);
  const { clear: riverPts, rivers } = drawRivers(g, s, lf);
  // Inside the drawn coastline, with a little margin: peaks, trees and fields never hang over the sea.
  const dry = (px: number, py: number) => lf(px / TILE, py / TILE) > 0.12;
  // Points of river per tile, so trees and peaks keep out of the water.
  const near = new Map<number, [number, number][]>();
  for (const [px, py] of riverPts) {
    const k = Math.floor(py / TILE) * W + Math.floor(px / TILE);
    (near.get(k) ?? near.set(k, []).get(k)!).push([px, py]);
  }
  const wet = (px: number, py: number, r: number) => {
    const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        for (const [rx, ry] of near.get((ty + dy) * W + tx + dx) ?? [])
          if ((rx - px) ** 2 + (ry - py) ** 2 < r * r) return true;
    return false;
  };

  // 5. Decorations, on top of the rivers but never in them.
  const farmed = farmland(s);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (farmed[idx(s, x, y)]) fields(g, x, y, wet, dry);
      decorate(g, s, s.terrain[idx(s, x, y)], x, y, depth, wet, dry);
      landmark(g, s, s.terrain[idx(s, x, y)], x, y, wet, !!farmed[idx(s, x, y)], dry);
    }
  beachedBoats(g, s, lf);

  // 6. A faint board grid, so the squares can still be counted.
  g.beginPath();
  for (let x = 0; x <= W; x++) g.moveTo(x * TILE, 0).lineTo(x * TILE, H * TILE);
  for (let y = 0; y <= H; y++) g.moveTo(0, y * TILE).lineTo(W * TILE, y * TILE);
  g.stroke({ width: 1, color: 0x000000, alpha: 0.05 });
  g.beginPath();
  return { depth, wet, dry, shore: lf, rivers };
}

// ─── Coasts ────────────────────────────────────────────────────────────────

const SUB = 4; // samples per tile edge
/** The colour of the sea where it meets the land. */
const SHORE_SEA = 0x5a9cc0;

/** The noisy land field the coastline is traced on: > 0 is land. (u, v) are in tile units. */
function landField(s: GameState): (u: number, v: number) => number {
  const land = (x: number, y: number) => (inBounds(s, x, y) ? (s.terrain[idx(s, x, y)] === 'ocean' ? 0 : 1) : 0);
  return (u: number, v: number) => {
    const fx = u - 0.5, fy = v - 0.5;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = fx - x0, ty = fy - y0;
    const a = land(x0, y0) + (land(x0 + 1, y0) - land(x0, y0)) * tx;
    const b = land(x0, y0 + 1) + (land(x0 + 1, y0 + 1) - land(x0, y0 + 1)) * tx;
    const base = a + (b - a) * ty;
    const n = (smoothNoise(u, v, 0.9, 301) - 0.5) * 0.55 + (smoothNoise(u, v, 0.35, 307) - 0.5) * 0.25;
    return base + n - 0.5; // > 0 is land
  };
}

function drawCoasts(g: Graphics, s: GameState, depth: Float32Array): void {
  const W = s.width, H = s.height;
  const land = (x: number, y: number) => (inBounds(s, x, y) ? (s.terrain[idx(s, x, y)] === 'ocean' ? 0 : 1) : 0);
  const field = landField(s);
  // Nearest land tile colour for painting land that spills into ocean tiles (and vice versa).
  const landColorNear = (x: number, y: number) => {
    let best = -1, bd = 9;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!land(x + dx, y + dy)) continue;
        const d = Math.abs(dx) + Math.abs(dy);
        if (d < bd) { bd = d; best = idx(s, x + dx, y + dy); }
      }
    return best < 0 ? 0x7da55a : tileColor(s, best % W, Math.floor(best / W), depth);
  };
  // The sea that washes into a land tile takes the colour that the smooth sea beneath has just there.
  const seaPixel = (x: number, y: number) => {
    const cx = Math.max(0, Math.min(W - 1, x)), cy = Math.max(0, Math.min(H - 1, y));
    return land(cx, cy) ? SHORE_SEA : tileColor(s, cx, cy, depth);
  };
  const seaAt = (u: number, v: number) => {
    const x = Math.floor(u - 0.5), y = Math.floor(v - 0.5), fx = u - 0.5 - x, fy = v - 0.5 - y;
    return mix(mix(seaPixel(x, y), seaPixel(x + 1, y), fx), mix(seaPixel(x, y + 1), seaPixel(x + 1, y + 1), fx), fy);
  };

  const segs: number[][] = [];
  const step = 1 / SUB;
  const P = TILE / SUB;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      // Only tiles touching both land and sea need work.
      let mixed = false;
      for (let dy = -1; dy <= 1 && !mixed; dy++)
        for (let dx = -1; dx <= 1; dx++) if (land(x + dx, y + dy) !== land(x, y)) { mixed = true; break; }
      if (!mixed) continue;
      const lc = landColorNear(x, y);
      for (let j = 0; j < SUB; j++)
        for (let i = 0; i < SUB; i++) {
          const u = x + i * step, v = y + j * step;
          const c = [field(u, v), field(u + step, v), field(u + step, v + step), field(u, v + step)];
          const px = x * TILE + i * P, py = y * TILE + j * P;
          const corners: [number, number][] = [[px, py], [px + P, py], [px + P, py + P], [px, py + P]];
          // Edge crossing points by linear interpolation.
          const cross = (a: number, b: number): [number, number] => {
            const k = c[a] / (c[a] - c[b]);
            return [corners[a][0] + (corners[b][0] - corners[a][0]) * k, corners[a][1] + (corners[b][1] - corners[a][1]) * k];
          };
          // Only paint where the field disagrees with the tile underneath; the smooth base shows elsewhere.
          const tileIsLand = !!land(x, y);
          const foreign = c.map((v2) => (v2 > 0) !== tileIsLand);
          if (!foreign.some(Boolean)) continue;
          const paint = tileIsLand ? seaAt(u + step / 2, v + step / 2) : lc;
          if (foreign.every(Boolean)) { g.rect(px, py, P, P).fill(paint); continue; }
          const poly: number[] = [];
          const line: [number, number][] = [];
          for (let k = 0; k < 4; k++) {
            const n = (k + 1) % 4;
            if (foreign[k]) poly.push(...corners[k]);
            if (foreign[k] !== foreign[n]) {
              const p = cross(k, n);
              poly.push(...p);
              line.push(p);
            }
          }
          g.poly(poly).fill(paint);
          if (line.length >= 2) segs.push([...line[0], ...line[1]]);
          if (line.length === 4) segs.push([...line[2], ...line[3]]);
        }
    }
  // Shallow water glow, sand, then a fine dark edge.
  for (const [width, color, alpha] of [[12, 0x9fd4e6, 0.22], [4.5, 0xd9c78e, 0.95], [1.2, 0x5b4a2b, 0.45]] as const) {
    g.beginPath();
    for (const [ax, ay, bx, by] of segs) g.moveTo(ax, ay).lineTo(bx, by);
    g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
  }
  g.beginPath();
}

// ─── Rivers ────────────────────────────────────────────────────────────────

function drawRivers(g: Graphics, s: GameState, field: (u: number, v: number) => number): { clear: [number, number][]; rivers: RiverLine[] } {
  const W = s.width;
  const r = s.rivers ?? [];
  const down = (i: number) => {
    const [dx, dy] = RIVER_DIRS[r[i] - 1];
    return i + dy * W + dx;
  };
  const hasUp = new Uint8Array(r.length);
  r.forEach((v, i) => { if (v) { const n = down(i); if (n >= 0 && n < r.length && r[n]) hasUp[n] = 1; } });
  const flow = new Float32Array(r.length);
  const jitter = (i: number): [number, number] => {
    const x = i % W, y = Math.floor(i / W);
    return [x * TILE + TILE / 2 + (tileHash(x, y, 501) - 0.5) * TILE * 0.5, y * TILE + TILE / 2 + (tileHash(x, y, 502) - 0.5) * TILE * 0.5];
  };
  const flowOf = riverFlow(s);
  const paths: { pts: [number, number][]; flow: number[]; w1: number; sea: boolean; shore: number }[] = [];
  r.forEach((v, i) => {
    if (!v || hasUp[i]) return;
    const pts: [number, number][] = [];
    const tiles: number[] = [];
    let cur = i, len = 0, sea = false;
    for (let guard = 0; guard < 200; guard++) {
      pts.push(jitter(cur));
      tiles.push(cur);
      len++;
      flow[cur] = Math.max(flow[cur], len);
      const n = down(cur);
      const nx = n % W, ny = Math.floor(n / W);
      if (n < 0 || n >= r.length) break;
      if (!r[n]) {
        // Into the sea: end a little past the edge of the tile.
        const [ax, ay] = jitter(cur);
        pts.push([ax + (nx - (cur % W)) * TILE * 0.7, ay + (ny - Math.floor(cur / W)) * TILE * 0.7]);
        tiles.push(cur);
        sea = true;
        break;
      }
      if (flow[n] > 0) { pts.push(jitter(n)); tiles.push(cur); break; } // joins a river already drawn
      cur = n;
    }
    // Meander: a bend between every pair of points, swinging to alternate sides.
    const bent: [number, number][] = [pts[0]];
    for (let k = 0; k < pts.length - 1; k++) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1];
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
      const side = (k % 2 ? 1 : -1) * (0.12 + tileHash(Math.round(ax), Math.round(ay), 503) * 0.18) * L;
      bent.push([(ax + bx) / 2 - (dy / L) * side, (ay + by) / 2 + (dx / L) * side], [bx, by]);
    }
    // Stop a little past the shore: the first point where the drawn coast says sea marks the shore, and
    // a few more carry the mouth out into the shallows, where its water fades into the sea's.
    const smooth = chaikin(chaikin(bent));
    const cut = smooth.findIndex(([px, py]) => field(px / TILE, py / TILE) <= 0.02);
    const atSea = sea && cut >= 0;
    const kept = cut < 0 ? smooth : smooth.slice(0, Math.max(2, Math.min(smooth.length, cut + 1 + (atSea ? MOUTH_REACH : 0))));
    // How much water each drawn point carries, from the tile it was traced through.
    const per = (smooth.length - 1) / Math.max(1, pts.length - 1);
    const fl = kept.map((_, k) => flowOf[tiles[Math.min(tiles.length - 1, Math.round(k / per))]] || 1);
    paths.push({ pts: kept, flow: fl, w1: riverWidth(fl[fl.length - 1]), sea: atSea, shore: cut < 0 ? kept.length - 1 : Math.min(cut, kept.length - 1) });
  });

  // Each point's width, colour and opacity. Towards the sea a river opens into an estuary: it widens, its
  // water takes on the colour of the shallows, and past the shore it fades into the sea.
  const look = (p: (typeof paths)[number], k: number) => {
    const great = p.flow[k] >= GREAT_RIVER_FLOW;
    let w = riverWidth(p.flow[k]);
    let color = great ? 0x3d84b4 : 0x5aa3cc;
    let alpha = 1;
    if (p.sea) {
      const span = Math.max(4, Math.round(MOUTH_SPAN * (great ? 1.6 : 1)));
      const f = Math.max(0, Math.min(1, (k - (p.shore - span)) / span));
      const sm = f * f * (3 - 2 * f);
      w *= 1 + (great ? 1.4 : 1.0) * sm;
      color = mix(color, SHALLOWS, sm * 0.7);
      if (k > p.shore) {
        const o = (k - p.shore) / MOUTH_REACH;
        w *= 1 + o * 0.6;
        color = mix(color, SHALLOWS, 0.7 + o * 0.3);
        alpha = 1 - o * 0.85;
      }
    }
    return { w, color, alpha, great };
  };
  // Draw a pass in runs of points that look alike, so a river is a few long strokes, not hundreds.
  const runs = (p: (typeof paths)[number], upto: number, key: (k: number) => string, draw: (from: number, to: number) => void) => {
    let from = 0;
    while (from < upto) {
      const kf = key(from);
      let to = from + 1;
      while (to < upto && key(to) === kf) to++;
      draw(from, to);
      from = to;
    }
  };
  const stroke = (p: (typeof paths)[number], from: number, to: number, style: Parameters<Graphics['stroke']>[0]) => {
    g.beginPath();
    g.moveTo(...p.pts[from]);
    for (let k = from + 1; k <= to; k++) g.lineTo(...p.pts[k]);
    g.stroke(style);
  };
  // Banks as the coast has them (a fine dark edge, then sand), so river and shore meet in one line.
  // Streams have narrow banks, great rivers broad ones. They stop at the shore.
  const bank = (p: (typeof paths)[number], k: number) => (look(p, k).great ? 4.5 : 2.4);
  for (const [extra, color, alpha] of [[1.4, 0x5b4a2b, 0.45], [0, 0xd9c78e, 0.95]] as const)
    for (const p of paths)
      runs(p, p.shore, (k) => `${Math.round(look(p, k).w * 2)}:${bank(p, k)}`, (from, to) =>
        stroke(p, from, to, { width: look(p, from).w + bank(p, from) + extra, color, alpha, cap: 'round', join: 'round' }));
  // Water, then a sheen down the middle of great rivers.
  for (const p of paths)
    runs(p, p.pts.length - 1, (k) => { const l = look(p, k); return `${Math.round(l.w * 2)}:${l.color}:${Math.round(l.alpha * 8)}`; }, (from, to) => {
      const l = look(p, from);
      stroke(p, from, to, { width: l.w, color: l.color, alpha: l.alpha, cap: 'round', join: 'round' });
    });
  for (const p of paths)
    runs(p, p.shore, (k) => `${look(p, k).great}:${Math.round(look(p, k).w)}`, (from, to) => {
      const l = look(p, from);
      if (l.great) stroke(p, from, to, { width: Math.max(1, l.w * 0.22), color: 0xbfe2f2, alpha: 0.32, cap: 'round', join: 'round' });
    });
  // Reeds along the lower reaches and at the mouths.
  g.beginPath();
  for (const p of paths)
    for (let k = 3; k < p.shore; k += 5) {
      if (tileHash(Math.round(p.pts[k][0]), Math.round(p.pts[k][1]), 631) > (p.sea && k > p.shore - 14 ? 0.75 : 0.18)) continue;
      const [ax, ay] = p.pts[k - 1], [bx, by] = p.pts[k + 1];
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
      const side = tileHash(k, Math.round(ax), 633) < 0.5 ? -1 : 1;
      const off = look(p, k).w / 2 + bank(p, k) / 2 + 1.5;
      const rx = p.pts[k][0] - (dy / L) * off * side, ry = p.pts[k][1] + (dx / L) * off * side;
      for (let j = -1; j <= 1; j++) g.moveTo(rx + j * 1.6, ry + 1).lineTo(rx + j * 2.2, ry - 3.5 - Math.abs(j));
    }
  g.stroke({ width: 0.9, color: 0x4a6a2a, alpha: 0.85 });
  g.beginPath();
  // Points that trees and peaks must keep clear of: the course, plus the edges where the mouth widens.
  const keepClear: [number, number][] = [];
  for (const p of paths)
    p.pts.forEach((pt, k) => {
      keepClear.push(pt);
      const l = look(p, k);
      const half = l.w / 2 + bank(p, Math.min(k, p.shore));
      if (half < 5 || k === 0 || k >= p.pts.length - 1) return;
      const [ax, ay] = p.pts[k - 1], [bx, by] = p.pts[k + 1];
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
      keepClear.push([pt[0] - (dy / L) * half, pt[1] + (dx / L) * half], [pt[0] + (dy / L) * half, pt[1] - (dx / L) * half]);
    });
  return { clear: keepClear, rivers: paths.map((p) => ({ pts: p.pts.slice(0, p.shore + 1), width: p.pts.map((_, k) => look(p, k).w + bank(p, Math.min(k, p.shore))), flow: p.flow })) };
}

/** Points drawn past the shore, where the mouth fades into the sea, and points before it over which it widens. */
const MOUTH_REACH = 5;
const MOUTH_SPAN = 9;
/** The colour of coastal shallows, which river water fades into at its mouth. */
const SHALLOWS = 0x4f8fb5;

/** Drawn width of a river carrying `flow` tiles of water. */
function riverWidth(flow: number): number {
  return flow < GREAT_RIVER_FLOW ? 1.6 + Math.min(1.4, flow * 0.22) : Math.min(9, 5 + (flow - GREAT_RIVER_FLOW) * 0.12);
}


function chaikin(pts: [number, number][]): [number, number][] {
  if (pts.length < 3) return pts;
  const out: [number, number][] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
    out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// ─── Decorations ───────────────────────────────────────────────────────────

const TREE_INK = { width: 0.7, color: 0x1e2a14, alpha: 0.55 };

function pine(g: Graphics, cx: number, cy: number, size: number, color: number): void {
  g.ellipse(cx + size * 0.25, cy + size * 0.85, size * 0.6, size * 0.18).fill({ color: 0x000000, alpha: 0.16 });
  g.rect(cx - 1, cy + size * 0.45, 2, size * 0.35).fill(0x4a3520);
  g.poly([cx, cy - size * 0.55, cx - size * 0.7, cy + size * 0.55, cx + size * 0.7, cy + size * 0.55]).fill(shade(color, -0.12)).stroke(TREE_INK);
  g.poly([cx, cy - size, cx - size * 0.55, cy + size * 0.1, cx + size * 0.55, cy + size * 0.1]).fill(color).stroke(TREE_INK);
  // Light from the upper left.
  g.poly([cx, cy - size, cx - size * 0.55, cy + size * 0.1, cx - size * 0.1, cy + size * 0.1]).fill({ color: 0xffffff, alpha: 0.08 });
}

function leafy(g: Graphics, cx: number, cy: number, size: number, color: number): void {
  g.ellipse(cx + size * 0.25, cy + size * 0.82, size * 0.55, size * 0.17).fill({ color: 0x000000, alpha: 0.16 });
  g.rect(cx - 1, cy + size * 0.3, 2, size * 0.5).fill(0x4a3520);
  g.circle(cx, cy, size * 0.6).fill(color).stroke(TREE_INK);
  g.circle(cx - size * 0.3, cy + size * 0.1, size * 0.4).fill(shade(color, -0.1));
  g.circle(cx + size * 0.25, cy - size * 0.2, size * 0.3).fill(shade(color, 0.12));
}

function decorate(g: Graphics, s: GameState, t: TerrainId, x: number, y: number, depth: Float32Array,
  wet: (px: number, py: number, r: number) => boolean, dry: (px: number, py: number) => boolean = () => true): void {
  const px = x * TILE, py = y * TILE;
  const h = (k: number) => tileHash(x, y, k);
  switch (t) {
    case 'forest': {
      const n = 3 + Math.floor(h(20) * 3);
      const cold = y < s.height * 0.35;
      const pts = Array.from({ length: n }, (_, k) => [px + 7 + h(k) * 26, py + 9 + h(k + 9) * 22] as const).sort((a, b) => a[1] - b[1]);
      pts.forEach(([cx, cy], k) => {
        const size = 7 + h(k + 30) * 4;
        if (wet(cx, cy + size * 0.3, size * 0.75 + 4)) return;
        if (!dry(cx, cy + size * 0.8) || !dry(cx - size * 0.7, cy + size * 0.5) || !dry(cx + size * 0.7, cy + size * 0.5)) return;
        const color = shade(0x2d5a2b, (h(k + 3) - 0.5) * 0.35);
        if (cold || h(k + 50) < 0.6) pine(g, cx, cy, size, color); else leafy(g, cx, cy, size, shade(0x3f7a35, (h(k + 3) - 0.5) * 0.3));
      });
      break;
    }
    case 'hills':
      for (let k = 0; k < 2; k++) {
        const cx = px + 10 + k * 14 + h(k) * 6, cy = py + 20 + k * 8 + h(k + 4) * 3;
        if (wet(cx, cy - 4, 12)) continue;
        const w = 9 + h(k + 6) * 3, ht = 7 + h(k + 8) * 3;
        if (!dry(cx - w, cy) || !dry(cx + w, cy) || !dry(cx, cy - ht)) continue;
        g.moveTo(cx - w, cy).bezierCurveTo(cx - w * 0.6, cy - ht * 1.3, cx + w * 0.6, cy - ht * 1.3, cx + w, cy).closePath()
          .fill(mix(shade(0xa9a46a, 0.12), 0x6e5d52, scorch(s, x, y))).stroke({ width: 1, color: 0x5b4a2b, alpha: 0.75 });
        // Hatching on the shadowed side.
        g.beginPath();
        for (let j = 0; j < 3; j++) {
          const sx = cx + w * (0.15 + j * 0.22);
          g.moveTo(sx, cy - ht * (0.85 - j * 0.25)).lineTo(sx - 2, cy - 0.5);
        }
        g.stroke({ width: 0.9, color: 0x5b4a2b, alpha: 0.55 });
        g.beginPath();
      }
      if (h(12) < 0.4) g.ellipse(px + 8 + h(13) * 24, py + 30, 2.5, 1.8).fill(0x8f8c86);
      break;
    case 'mountains': {
      const peaks = 1 + Math.floor(h(9) * 2);
      for (let k = 0; k < peaks; k++) {
        let cx = px + 20 + (k - (peaks - 1) / 2) * 14 + (h(k + 1) - 0.5) * 6;
        let top = py + 4 + h(k + 3) * 8, base = py + 34;
        let w = 12 + h(k + 5) * 5;
        // Where the coast cuts the tile, the peak shrinks towards the tile's heart until it stands on land.
        const fits = () => dry(cx - w, base) && dry(cx + w, base) && dry(cx, base) && dry(cx, top) && dry(cx - w * 0.5, (top + base) / 2) && dry(cx + w * 0.5, (top + base) / 2);
        for (let tries = 0; tries < 4 && !fits(); tries++) {
          w *= 0.78;
          cx += (px + 20 - cx) * 0.5;
          top += (base - top) * 0.18;
          base -= 2;
        }
        if (!fits()) continue;
        if (wet(cx, base - 8, w * 0.75 + 3) || wet(cx, top + 8, 6)) continue;
        g.poly([cx - w, base, cx, top, cx + w, base]).fill(shade(0x7d7873, (h(k + 7) - 0.5) * 0.2));
        g.poly([cx, top, cx + w, base, cx + w * 0.2, base]).fill({ color: 0x000000, alpha: 0.15 });
        g.poly([cx, top, cx - w * 0.35, top + (base - top) * 0.3, cx - w * 0.05, top + (base - top) * 0.25, cx + w * 0.3, top + (base - top) * 0.32]).fill(mix(0xf2f2f2, 0x5a4c46, scorch(s, x, y)));
        g.beginPath();
        for (let j = 1; j <= 4; j++) {
          const f = j / 5;
          g.moveTo(cx + w * f * 0.9, top + (base - top) * f).lineTo(cx + w * f * 0.35, base - 1);
        }
        g.stroke({ width: 0.8, color: 0x2e2a26, alpha: 0.35 });
        g.beginPath();
        g.poly([cx - w, base, cx, top, cx + w, base], false).stroke({ width: 1.1, color: 0x2e2a26, alpha: 0.7, join: 'round' });
      }
      break;
    }
    case 'tundra':
      for (let k = 0; k < 3; k++) {
        const ex = px + 6 + h(k) * 28, ey = py + 6 + h(k + 5) * 28;
        if (dry(ex, ey)) g.ellipse(ex, ey, 2 + h(k + 7) * 3, 1.2 + h(k + 8) * 1.5).fill({ color: scorch(s, x, y) > 0.3 ? 0x8a7d74 : 0xffffff, alpha: scorch(s, x, y) > 0.3 ? 0.28 : 0.5 });
      }
      if (h(15) < 0.3) g.ellipse(px + 10 + h(16) * 20, py + 26, 2.5, 1.8).fill(0x8f8c86);
      break;
    case 'grass': {
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const cx = px + 6 + h(k) * 28, cy = py + 8 + h(k + 4) * 26;
        if (wet(cx, cy - 3, 6) || !dry(cx, cy)) continue;
        g.moveTo(cx, cy).lineTo(cx - 2, cy - 5).moveTo(cx, cy).lineTo(cx + 2, cy - 5).moveTo(cx, cy).lineTo(cx, cy - 6);
      }
      g.stroke({ width: 1, color: 0x56793a, alpha: 0.75 });
      g.beginPath();
      if (h(18) < 0.35) {
        const flower = [0xf2e46b, 0xffffff, 0xd9779b][Math.floor(h(19) * 3)];
        for (let k = 0; k < 3; k++) {
          const fx = px + 8 + h(k + 21) * 24, fy = py + 8 + h(k + 24) * 24;
          if (!wet(fx, fy, 5) && dry(fx, fy)) g.circle(fx, fy, 1.3).fill(flower);
        }
      }
      break;
    }
    case 'ocean': {
      const d = depth[idx(s, x, y)];
      if (d <= 2 && h(31) < 0.08) {
        // A skerry: a little rock with foam.
        const cx = px + 10 + h(32) * 20, cy = py + 10 + h(33) * 20;
        g.ellipse(cx, cy + 1, 6, 2.5).fill({ color: 0xffffff, alpha: 0.35 });
        g.poly([cx - 4, cy + 1, cx - 1, cy - 4, cx + 3, cy - 3, cx + 5, cy + 1]).fill(0x6f6a65);
      } else if (h(1) < 0.4) {
        const cx = px + 8 + h(2) * 20, cy = py + 10 + h(3) * 20;
        g.beginPath();
        g.moveTo(cx, cy).quadraticCurveTo(cx + 4, cy - 3, cx + 8, cy).quadraticCurveTo(cx + 12, cy + 3, cx + 16, cy);
        g.stroke({ width: 1.3, color: 0xffffff, alpha: 0.16 });
        g.beginPath();
      }
      break;
    }
  }
}

// ─── The sea, as the old charts drew it ────────────────────────────────────

/** The sea's colour, one pixel per tile: scaled up with smoothing it lies beneath the map without blocks. */
export function seaCanvas(s: GameState, depth: Float32Array): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = s.width;
  c.height = s.height;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(s.width, s.height);
  for (let y = 0; y < s.height; y++)
    for (let x = 0; x < s.width; x++) {
      const i = idx(s, x, y);
      // Land takes the colour of the shallows, so the sea shades smoothly up to the shore.
      const col = s.terrain[i] === 'ocean' ? tileColor(s, x, y, depth) : SHORE_SEA;
      img.data[i * 4] = (col >> 16) & 255;
      img.data[i * 4 + 1] = (col >> 8) & 255;
      img.data[i * 4 + 2] = col & 255;
      img.data[i * 4 + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Segments of the line where f = level, traced on a grid of `sub` samples per tile, only in tiles `want` allows. */
function contour(s: GameState, f: (u: number, v: number) => number, level: number, sub: number,
  want: (x: number, y: number) => boolean): number[][] {
  const segs: number[][] = [];
  const st = 1 / sub, P = TILE / sub;
  for (let y = 0; y < s.height; y++)
    for (let x = 0; x < s.width; x++) {
      if (!want(x, y)) continue;
      for (let j = 0; j < sub; j++)
        for (let i = 0; i < sub; i++) {
          const u = x + i * st, v = y + j * st;
          const c = [f(u, v), f(u + st, v), f(u + st, v + st), f(u, v + st)].map((q) => q - level);
          const px = x * TILE + i * P, py = y * TILE + j * P;
          const k4: [number, number][] = [[px, py], [px + P, py], [px + P, py + P], [px, py + P]];
          const pts: [number, number][] = [];
          for (let k = 0; k < 4; k++) {
            const n = (k + 1) % 4;
            if ((c[k] > 0) === (c[n] > 0)) continue;
            const a = c[k] / (c[k] - c[n]);
            pts.push([k4[k][0] + (k4[n][0] - k4[k][0]) * a, k4[k][1] + (k4[n][1] - k4[k][1]) * a]);
          }
          if (pts.length >= 2) segs.push([...pts[0], ...pts[1]]);
          if (pts.length === 4) segs.push([...pts[2], ...pts[3]]);
        }
    }
  return segs;
}

/** Compass roses with their rhumb lines, lines along the coast, and inked waves. */
function drawSeaOrnaments(g: Graphics, s: GameState, depth: Float32Array): void {
  const W = s.width, H = s.height;
  const sea = (x: number, y: number) => inBounds(s, x, y) && s.terrain[idx(s, x, y)] === 'ocean';

  // Rhumb lines: the 32 winds from each rose, black for the eight winds, green for the half-winds,
  // red for the quarter-winds, as on the portolan charts.
  const roses: Point[] = [];
  const want = Math.max(1, Math.round((W * H) / 2600));
  const deep: Point[] = [];
  for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) if (depth[idx(s, x, y)] >= 5) deep.push({ x, y });
  deep.sort((a, b) => tileHash(a.x, a.y, 501) - tileHash(b.x, b.y, 501));
  for (const p of deep) {
    if (roses.length >= want) break;
    if (roses.every((r) => Math.hypot(r.x - p.x, r.y - p.y) > 24)) roses.push(p);
  }
  for (const r of roses) {
    const cx = r.x * TILE + TILE / 2, cy = r.y * TILE + TILE / 2;
    const len = 34 * TILE;
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * Math.PI * 2;
      const color = k % 4 === 0 ? 0x2a241c : k % 2 === 0 ? 0x2f7a4a : 0xa8322a;
      g.moveTo(cx, cy).lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len)
        .stroke({ width: k % 4 === 0 ? 1.1 : 0.8, color, alpha: k % 4 === 0 ? 0.16 : 0.13 });
    }
    compassRose(g, cx, cy, TILE * 1.25);
  }

  // Two lines follow each shore out to sea, traced on a softened distance from land.
  let soft = Float32Array.from(depth, (d) => Math.min(d, 4));
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(soft.length);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        let sum = 0, n = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy;
            if (!inBounds(s, xx, yy)) continue;
            const w = dx || dy ? 1 : 2;
            sum += soft[idx(s, xx, yy)] * w; n += w;
          }
        next[idx(s, x, y)] = sum / n;
      }
    soft = next;
  }
  const df = (u: number, v: number) => {
    const fx = u - 0.5, fy = v - 0.5;
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const d = (x: number, y: number) => soft[idx(s, Math.max(0, Math.min(W - 1, x)), Math.max(0, Math.min(H - 1, y)))];
    const a = d(x0, y0) + (d(x0 + 1, y0) - d(x0, y0)) * tx;
    const b = d(x0, y0 + 1) + (d(x0 + 1, y0 + 1) - d(x0, y0 + 1)) * tx;
    return a + (b - a) * ty + (smoothNoise(u, v, 1.3, 611) - 0.5) * 0.25;
  };
  const nearShore = (x: number, y: number) => sea(x, y) && depth[idx(s, x, y)] <= 3;
  for (const [level, alpha] of [[1.25, 0.32], [1.8, 0.2]] as const) {
    g.beginPath();
    for (const [ax, ay, bx, by] of contour(s, df, level, 3, nearShore)) g.moveTo(ax, ay).lineTo(bx, by);
    g.stroke({ width: 1, color: 0x1d3f5a, alpha, cap: 'round' });
  }
  g.beginPath();

  // Waves in ink on the open sea: little crests in rows.
  g.beginPath();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!sea(x, y) || depth[idx(s, x, y)] < 2 || tileHash(x, y, 521) > 0.55) continue;
      const n = 1 + Math.floor(tileHash(x, y, 523) * 2);
      for (let k = 0; k < n; k++) {
        const wx = x * TILE + 6 + tileHash(x, y, 530 + k) * 24, wy = y * TILE + 8 + tileHash(x, y, 540 + k) * 24;
        if (roses.some((r) => Math.hypot(r.x * TILE + TILE / 2 - wx, r.y * TILE + TILE / 2 - wy) < TILE * 1.6)) continue;
        const w = 4 + tileHash(x, y, 550 + k) * 3;
        g.moveTo(wx - w, wy + 1).quadraticCurveTo(wx - w / 2, wy - 2.5, wx, wy).quadraticCurveTo(wx + w / 2, wy - 2.5, wx + w, wy + 1);
      }
    }
  g.stroke({ width: 1, color: 0x14324a, alpha: 0.28, cap: 'round' });
  g.beginPath();
}

/** A sixteen-pointed rose in ink, gold and red, with a spearhead for north. */
function compassRose(g: Graphics, cx: number, cy: number, r: number): void {
  g.circle(cx, cy, r * 1.08).fill({ color: 0xf2e6c4, alpha: 0.55 }).stroke({ width: 1.2, color: 0x2a241c, alpha: 0.7 });
  g.circle(cx, cy, r * 0.98).stroke({ width: 0.8, color: 0x2a241c, alpha: 0.5 });
  const pt = (a: number, d: number) => [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
  for (const [n, len, wid, light, dark] of [[16, 0.62, 0.07, 0xc9a24a, 0x8a6a22], [8, 0.82, 0.11, 0x2f7a4a, 0x1d5032], [4, 1.0, 0.15, 0xf6efe0, 0x2a241c]] as const) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 - Math.PI / 2 + (n === 16 ? Math.PI / 16 : n === 8 ? Math.PI / 8 : 0);
      const tip = pt(a, r * len), l = pt(a - Math.PI / 2, r * wid * 2), rr = pt(a + Math.PI / 2, r * wid * 2);
      g.poly([cx, cy, ...tip, ...l]).fill(light).stroke({ width: 0.6, color: 0x2a241c, alpha: 0.8 });
      g.poly([cx, cy, ...tip, ...rr]).fill(dark).stroke({ width: 0.6, color: 0x2a241c, alpha: 0.8 });
    }
  }
  g.circle(cx, cy, r * 0.12).fill(0xa8322a).stroke({ width: 0.8, color: 0x2a241c });
  // North: a spearhead above the rose.
  g.poly([cx, cy - r * 1.42, cx - r * 0.13, cy - r * 1.08, cx + r * 0.13, cy - r * 1.08]).fill(0xa8322a).stroke({ width: 0.8, color: 0x2a241c });
}

// ─── Life on the land ──────────────────────────────────────────────────────

/** Tiles worked by a settlement's farmers: dry, open land within two steps of a settlement with people. */
export function farmland(s: GameState): Uint8Array {
  const f = new Uint8Array(s.width * s.height);
  for (const st of s.settlements) {
    if (st.pop < 3 || st.monastery) continue;
    const reach = st.pop >= 12 ? 2 : 1;
    for (let dy = -reach; dy <= reach; dy++)
      for (let dx = -reach; dx <= reach; dx++) {
        const x = st.x + dx, y = st.y + dy;
        if ((!dx && !dy) || !inBounds(s, x, y) || scorch(s, x, y) > 0.4) continue;
        const t = s.terrain[idx(s, x, y)];
        if ((t === 'grass' || t === 'hills') && tileHash(x, y, 701) < (Math.max(Math.abs(dx), Math.abs(dy)) === 1 ? 0.8 : 0.4)) f[idx(s, x, y)] = 1;
      }
  }
  return f;
}

/** Strip fields, ploughed and green, in a patch with a hedge. */
function fields(g: Graphics, x: number, y: number, wet: (px: number, py: number, r: number) => boolean,
  dry: (px: number, py: number) => boolean = () => true): void {
  const h = (k: number) => tileHash(x, y, 710 + k);
  const cx = x * TILE + 8 + h(0) * 24, cy = y * TILE + 8 + h(1) * 24;
  if (wet(cx, cy, 13)) return;
  const ang = (h(2) - 0.5) * 1.2, w = 9 + h(3) * 4, d = 7 + h(4) * 3;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const P = (u: number, v: number) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
  if (![[-w, -d], [w, -d], [w, d], [-w, d]].every(([u, v]) => { const [qx, qy] = P(u, v); return dry(qx, qy); })) return;
  const strips = 4;
  for (let k = 0; k < strips; k++) {
    const v0 = -d + (2 * d * k) / strips, v1 = -d + (2 * d * (k + 1)) / strips;
    const col = [0xb89b5a, 0x8fa055, 0xc8b06a, 0x7d9a4c][(k + Math.floor(h(5) * 4)) % 4];
    g.poly([...P(-w, v0), ...P(w, v0), ...P(w, v1), ...P(-w, v1)]).fill({ color: col, alpha: 0.75 });
  }
  g.poly([...P(-w, -d), ...P(w, -d), ...P(w, d), ...P(-w, d)]).stroke({ width: 1, color: 0x4f5a2a, alpha: 0.55 });
}

/** Whether beasts are put out to graze on this tile. */
export function pasture(x: number, y: number, farmed: boolean): boolean {
  const roll = tileHash(x, y, 800);
  return farmed ? roll >= 0.35 && roll < 0.6 : roll >= 0.09 && roll < 0.16;
}

/** What is left in the Shadow's land: dead trees, bones, smoking cracks, stakes with a rag on them. */
function ashes(g: Graphics, roll: number, cx: number, cy: number, h: (k: number) => number): void {
  if (roll < 0.09) {
    // A dead tree.
    g.moveTo(cx, cy + 5).lineTo(cx + 0.5, cy - 4).lineTo(cx - 3, cy - 9).moveTo(cx + 0.5, cy - 3).lineTo(cx + 4, cy - 8).moveTo(cx, cy).lineTo(cx - 4, cy - 4).stroke({ width: 1.5, color: 0x1e1714, cap: 'round' });
  } else if (roll < 0.17) {
    // A crack with fire in it.
    const p = (k: number): [number, number] => [cx - 9 + k * 6, cy + (h(40 + k) - 0.5) * 7];
    g.moveTo(...p(0)).lineTo(...p(1)).lineTo(...p(2)).lineTo(...p(3)).stroke({ width: 3.2, color: 0x1a100c, cap: 'round', join: 'round' });
    g.moveTo(...p(0)).lineTo(...p(1)).lineTo(...p(2)).lineTo(...p(3)).stroke({ width: 1.3, color: 0xff7a2a, cap: 'round', join: 'round' });
  } else if (roll < 0.21) {
    // The ribs of something large.
    for (let k = 0; k < 4; k++) g.moveTo(cx - 6 + k * 4, cy + 3).quadraticCurveTo(cx - 8 + k * 4, cy - 3 - (k % 3), cx - 3 + k * 4, cy - 5).stroke({ width: 1.2, color: 0xd8d0bc, cap: 'round' });
    g.moveTo(cx - 8, cy + 3).lineTo(cx + 8, cy + 3).stroke({ width: 1.4, color: 0xd8d0bc, cap: 'round' });
  } else if (roll < 0.25) {
    // A stake with a red rag.
    g.moveTo(cx, cy + 5).lineTo(cx + 1, cy - 8).stroke({ width: 1.3, color: 0x1e1714 });
    g.poly([cx + 1, cy - 8, cx + 8, cy - 6, cx + 5, cy - 4, cx + 7, cy - 1.5, cx + 0.6, cy - 3]).fill(0x9c2a1f).stroke({ width: 0.6, color: 0x1e1714 });
  } else if (roll < 0.36) for (let k = 0; k < 3; k++) g.ellipse(cx - 7 + k * 7, cy + (h(44 + k) - 0.5) * 8, 2.4, 1.6).fill(0x2f2825).stroke({ width: 0.5, color: 0x171210 });
  g.beginPath();
}

/** Now and then something to look at: a farmstead, sheep, a burial mound, standing stones, a cairn, reindeer. */
function landmark(g: Graphics, s: GameState, t: TerrainId, x: number, y: number,
  wet: (px: number, py: number, r: number) => boolean, farmed: boolean, dry: (px: number, py: number) => boolean = () => true): void {
  if (s.settlements.some((st) => st.x === x && st.y === y)) return;
  const h = (k: number) => tileHash(x, y, 800 + k);
  const roll = h(0);
  const cx = x * TILE + 10 + h(1) * 20, cy = y * TILE + 12 + h(2) * 18;
  if (wet(cx, cy, 9) || !dry(cx - 9, cy + 3) || !dry(cx + 9, cy + 3) || !dry(cx, cy - 7)) return;
  const ink = 0x2e2a26;
  if (scorch(s, x, y) > 0.4) { if (t !== 'mountains') ashes(g, roll, cx, cy, h); return; }
  if (t === 'grass' || t === 'hills') {
    if (farmed && roll < 0.35) {
      // A farmstead: a longhouse with a turf roof and a byre.
      g.rect(cx - 7, cy - 2, 11, 5).fill(0x9a7448).stroke({ width: 0.8, color: ink });
      g.poly([cx - 8, cy - 2, cx - 1.5, cy - 7, cx + 5, cy - 2]).fill(0x6f7a3a).stroke({ width: 0.8, color: ink });
      g.rect(cx + 6, cy, 5, 3).fill(0x8a6a40).stroke({ width: 0.7, color: ink });
    } else if (roll < 0.06) {
      // A burial mound with a stone on top.
      g.moveTo(cx - 8, cy + 2).bezierCurveTo(cx - 5, cy - 6, cx + 5, cy - 6, cx + 8, cy + 2).closePath()
        .fill(shade(0x7d9a4c, -0.08)).stroke({ width: 0.9, color: ink, alpha: 0.7 });
      g.rect(cx - 1, cy - 7, 2, 3).fill(0x8f8c86);
    } else if (roll < 0.09) {
      // Standing stones in a ring, or set like a ship.
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const sx = cx + Math.cos(a) * 7, sy = cy + Math.sin(a) * 3.5;
        g.rect(sx - 1.2, sy - 4, 2.4, 4.5).fill(0x9a968e).stroke({ width: 0.6, color: ink });
      }
    } else if (pasture(x, y, farmed)) {
      // Sheep and cattle graze here: see mapLife.ts.
    } else if (farmed && roll < 0.78) {
      // Haystacks round their poles.
      for (const [dx, dy] of [[-4, 0], [3, 2]] as const) {
        g.moveTo(cx + dx - 3, cy + dy + 2).quadraticCurveTo(cx + dx - 2.5, cy + dy - 4, cx + dx, cy + dy - 5).quadraticCurveTo(cx + dx + 2.5, cy + dy - 4, cx + dx + 3, cy + dy + 2).closePath()
          .fill(0xd8bc68).stroke({ width: 0.7, color: ink, alpha: 0.8 });
        g.moveTo(cx + dx, cy + dy - 5).lineTo(cx + dx, cy + dy - 7).stroke({ width: 0.7, color: ink });
        g.beginPath();
      }
    } else if (farmed && roll < 0.9) {
      // A well with its sweep, and a bit of fence.
      g.circle(cx - 2, cy + 1, 2.2).fill(0x9a968e).stroke({ width: 0.7, color: ink });
      g.moveTo(cx + 3, cy + 2).lineTo(cx + 3, cy - 5).moveTo(cx - 3, cy - 7).lineTo(cx + 6, cy - 3.5).moveTo(cx - 2.4, cy - 6.6).lineTo(cx - 2.2, cy - 1).stroke({ width: 0.8, color: 0x5a3e24 });
      g.beginPath();
    } else if (!farmed && roll >= 0.3 && roll < 0.33) {
      // A pool with reeds.
      g.ellipse(cx, cy, 8, 3.8).fill(0x5f9bbb).stroke({ width: 0.9, color: 0x4a5a34, alpha: 0.8 });
      for (const dx of [-7, -5, 6]) g.moveTo(cx + dx, cy + 2).lineTo(cx + dx + 0.6, cy - 5);
      g.stroke({ width: 0.9, color: 0x5a7a34 });
      g.beginPath();
    } else if (!farmed && roll >= 0.33 && roll < 0.355) {
      // A runestone by the way.
      g.moveTo(cx - 3, cy + 3).lineTo(cx - 3, cy - 3).quadraticCurveTo(cx, cy - 8, cx + 3, cy - 3).lineTo(cx + 3, cy + 3).closePath().fill(0xa8a498).stroke({ width: 0.8, color: ink });
      g.moveTo(cx - 1, cy + 1).lineTo(cx - 1, cy - 3).lineTo(cx + 1, cy - 2).moveTo(cx + 1, cy + 1).lineTo(cx + 1, cy - 2).stroke({ width: 0.7, color: 0x9a3a2a });
      g.beginPath();
    } else if (t === 'hills' && roll < 0.22) {
      // A cairn.
      g.poly([cx - 4, cy + 2, cx, cy - 6, cx + 4, cy + 2]).fill(0x9a968e).stroke({ width: 0.8, color: ink });
    } else if (t === 'grass' && !farmed && roll < 0.3) {
    // A bush or a boulder.
    if (h(20) < 0.6) {
      for (let k = 0; k < 3; k++) g.circle(cx + (k - 1) * 2.6, cy - (k === 1 ? 1.5 : 0), 2.6).fill(shade(0x4f7a35, (h(21 + k) - 0.5) * 0.3)).stroke({ width: 0.6, color: 0x1e2a14, alpha: 0.5 });
    } else {
      g.poly([cx - 4, cy + 2, cx - 3, cy - 2, cx + 1, cy - 3.5, cx + 4, cy - 1, cx + 4, cy + 2]).fill(0x9a968e).stroke({ width: 0.7, color: ink, alpha: 0.8 });
      g.poly([cx + 1, cy - 3.5, cx + 4, cy - 1, cx + 4, cy + 2, cx + 1, cy + 2]).fill({ color: 0x000000, alpha: 0.15 });
    }
    }
  } else if (t === 'tundra') {
    if (roll < 0.05) {
      // Tents of the reindeer people.
      for (const [dx, k] of [[-4, 1], [5, 0.8]] as const) {
        const bx = cx + dx, by = cy + 3;
        g.poly([bx - 5 * k, by, bx, by - 9 * k, bx + 5 * k, by]).fill(0xb89a70).stroke({ width: 0.8, color: ink });
        g.poly([bx - 1.4 * k, by, bx, by - 5 * k, bx + 1.4 * k, by]).fill(0x3a2a1a);
        g.moveTo(bx, by - 9 * k).lineTo(bx - 1.5, by - 11.5 * k).moveTo(bx, by - 9 * k).lineTo(bx + 1.5, by - 11.5 * k).stroke({ width: 0.7, color: ink });
        g.beginPath();
      }
    } else if (roll < 0.24) {
      // Dwarf birches.
      for (let k = 0; k < 3; k++) {
        const bx = cx + (k - 1) * 6 + h(30 + k) * 3, by = cy + h(33 + k) * 5;
        g.moveTo(bx, by + 3).lineTo(bx, by - 2).stroke({ width: 0.9, color: 0xe8e4d8 });
        g.beginPath();
        g.ellipse(bx, by - 3.5, 2.2, 2.8).fill(0x8a9a4a).stroke({ width: 0.5, color: ink, alpha: 0.5 });
      }
    } else if (roll < 0.33) {
      // A frozen pool.
      g.ellipse(cx, cy, 8, 3.6).fill(0xc8dde4).stroke({ width: 0.8, color: 0x7a98a4 });
      g.moveTo(cx - 4, cy - 0.5).lineTo(cx, cy + 1).lineTo(cx + 4, cy - 1).stroke({ width: 0.6, color: 0xffffff });
      g.beginPath();
    }
  } else if (t === 'forest' && roll < 0.05) {
    // A woodcutter's clearing.
    g.ellipse(cx, cy, 6, 3).fill({ color: 0x8a7a4a, alpha: 0.8 });
    g.rect(cx - 3, cy - 1, 6, 1.6).fill(0x6a4a2a);
  } else if (t === 'forest' && roll < 0.08) {
    // A charcoal burner's mound, smouldering.
    g.moveTo(cx - 6, cy + 3).quadraticCurveTo(cx, cy - 8, cx + 6, cy + 3).closePath().fill(0x4a3e30).stroke({ width: 0.8, color: ink });
    g.circle(cx, cy - 1, 1).fill(0xd8702a);
  } else if (t === 'forest' && roll < 0.11) {
    // A carved post that somebody still leaves milk for.
    g.ellipse(cx, cy + 4, 6, 2.4).fill({ color: 0x8a7a4a, alpha: 0.8 });
    g.rect(cx - 1.4, cy - 7, 2.8, 11).fill(0x8a6236).stroke({ width: 0.7, color: ink });
    g.circle(cx - 0.6, cy - 4.6, 0.4).circle(cx + 0.6, cy - 4.6, 0.4).fill(ink);
  }
}

/** Boats drawn up on the shore beside coastal settlements: a short search outwards for the waterline. */
function beachedBoats(g: Graphics, s: GameState, lf: (u: number, v: number) => number): void {
  for (const st of s.settlements) {
    if (st.pop < 3) continue;
    const cx = st.x * TILE + TILE / 2, cy = st.y * TILE + TILE / 2;
    let best: [number, number, number] | null = null;
    for (let k = 0; k < 16 && !best; k++) {
      const a = (k / 16) * Math.PI * 2 + tileHash(st.x, st.y, 901);
      for (let d = 14; d <= 46; d += 3) {
        const px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d;
        if (lf(px / TILE, py / TILE) <= 0.02) { best = [cx + Math.cos(a) * (d - 7), cy + Math.sin(a) * (d - 7), a]; break; }
      }
    }
    if (!best) continue;
    const [bx, by, a] = best;
    // Hull along the shore, prow towards the sea.
    const ca = Math.cos(a + Math.PI / 2), sa = Math.sin(a + Math.PI / 2);
    const P = (u: number, v: number) => [bx + u * ca - v * sa, by + u * sa + v * ca];
    g.poly([...P(-7, 0), ...P(-5, 2.4), ...P(5, 2.4), ...P(7, 0), ...P(8, -2), ...P(5, -0.5), ...P(-5, -0.5), ...P(-8, -2)])
      .fill(0x6b4a2b).stroke({ width: 0.8, color: 0x2a1a0c });
    g.moveTo(...(P(-5, 0.9) as [number, number])).lineTo(...(P(5, 0.9) as [number, number])).stroke({ width: 0.6, color: 0x3a2616 });
  }
}
