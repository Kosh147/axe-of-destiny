// The static world map: varied terrain, organic coastlines (marching squares over a noisy
// land field), curving rivers, decorations. Drawn once per game into one Graphics.

import type { Graphics } from 'pixi.js';
import { idx, inBounds } from '../core/grid';
import { RIVER_DIRS } from '../core/mapgen';
import { tileHash } from '../core/rng';
import type { GameState, TerrainId } from '../core/types';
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
  return c;
}

// ─── Terrain ───────────────────────────────────────────────────────────────

export function drawTerrainArt(g: Graphics, s: GameState): Float32Array {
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
  const C = TILE / 4;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const own = colors[idx(s, x, y)], sea = isSea(x, y);
      // Tiles whose neighbours are nearly the same colour need only one rectangle.
      let flat = true;
      for (let dy = -1; dy <= 1 && flat; dy++)
        for (let dx = -1; dx <= 1; dx++) if (colorDiff(colorAt(x + dx, y + dy, sea, own), own) > 6) { flat = false; break; }
      if (flat) { g.rect(x * TILE, y * TILE, TILE, TILE).fill(own); continue; }
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          // Sample point relative to tile centres.
          const fx = (i + 0.5) / 4 - 0.5, fy = (j + 0.5) / 4 - 0.5;
          const nx = x + Math.sign(fx), ny = y + Math.sign(fy);
          const ax = Math.abs(fx), ay = Math.abs(fy);
          const c00 = own, c10 = colorAt(nx, y, sea, own), c01 = colorAt(x, ny, sea, own), c11 = colorAt(nx, ny, sea, own);
          const top = mix(c00, c10, ax), bot = mix(c01, c11, ax);
          g.rect(x * TILE + i * C, y * TILE + j * C, C + 0.5, C + 0.5).fill(mix(top, bot, ay));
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
  const riverPts = drawRivers(g, s, landField(s));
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
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) decorate(g, s, s.terrain[idx(s, x, y)], x, y, depth, wet);

  // 6. A faint board grid, so the squares can still be counted.
  g.beginPath();
  for (let x = 0; x <= W; x++) g.moveTo(x * TILE, 0).lineTo(x * TILE, H * TILE);
  for (let y = 0; y <= H; y++) g.moveTo(0, y * TILE).lineTo(W * TILE, y * TILE);
  g.stroke({ width: 1, color: 0x000000, alpha: 0.05 });
  g.beginPath();
  return depth;
}

// ─── Coasts ────────────────────────────────────────────────────────────────

const SUB = 4; // samples per tile edge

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
  const seaColorNear = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++)
        if (inBounds(s, x + dx, y + dy) && !land(x + dx, y + dy)) return tileColor(s, x + dx, y + dy, depth);
    return 0x4f8fb5;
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
      const lc = landColorNear(x, y), sc = seaColorNear(x, y);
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
          const paint = tileIsLand ? sc : lc;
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

function drawRivers(g: Graphics, s: GameState, field: (u: number, v: number) => number): [number, number][] {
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
  const paths: { pts: [number, number][]; w0: number; w1: number; sea: boolean }[] = [];
  r.forEach((v, i) => {
    if (!v || hasUp[i]) return;
    const pts: [number, number][] = [];
    let cur = i, len = 0, sea = false;
    for (let guard = 0; guard < 200; guard++) {
      pts.push(jitter(cur));
      len++;
      flow[cur] = Math.max(flow[cur], len);
      const n = down(cur);
      const nx = n % W, ny = Math.floor(n / W);
      if (n < 0 || n >= r.length) break;
      if (!r[n]) {
        // Into the sea: end a little past the edge of the tile.
        const [ax, ay] = jitter(cur);
        pts.push([ax + (nx - (cur % W)) * TILE * 0.7, ay + (ny - Math.floor(cur / W)) * TILE * 0.7]);
        sea = true;
        break;
      }
      if (flow[n] > 0) { pts.push(jitter(n)); break; } // joins a river already drawn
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
    // Stop at the shore: the first point where the drawn coast says sea.
    const smooth = chaikin(chaikin(bent));
    const cut = smooth.findIndex(([px, py]) => field(px / TILE, py / TILE) <= 0.02);
    const kept = cut < 0 ? smooth : smooth.slice(0, Math.max(2, cut + 1));
    paths.push({ pts: kept, w0: 2, w1: Math.min(7, 3 + len * 0.25), sea: sea && cut >= 0 });
  });
  // Banks then water, widening downstream (drawn in a few width bands).
  for (const [extra, color] of [[3, 0x2b5878], [0, 0x5aa3cc]] as const)
    for (const p of paths) {
      const n = p.pts.length;
      const bands = 4;
      for (let b = 0; b < bands; b++) {
        const from = Math.floor((b * (n - 1)) / bands), to = Math.floor(((b + 1) * (n - 1)) / bands);
        if (to <= from) continue;
        g.beginPath();
        g.moveTo(...p.pts[from]);
        for (let k = from + 1; k <= to; k++) g.lineTo(...p.pts[k]);
        g.stroke({ width: p.w0 + ((p.w1 - p.w0) * (b + 0.5)) / bands + extra, color, cap: 'round', join: 'round' });
      }
    }
  // Where a river meets the sea it spreads into a delta: silt banks, reedy islets and several mouths.
  for (const p of paths) if (p.sea && p.pts.length >= 6) drawDelta(g, p.pts, p.w1, field);
  g.beginPath();
  return paths.flatMap((p) => p.pts);
}

function drawDelta(g: Graphics, pts: [number, number][], width: number, field: (u: number, v: number) => number): void {
  const n = pts.length;
  const [mx, my] = pts[n - 1];
  // Seaward is down the slope of the land field, which is truer than the river's last wiggle.
  const e = 0.25;
  const fu = (u: number, v: number) => field(u / TILE, v / TILE);
  let dx = -(fu(mx + e * TILE, my) - fu(mx - e * TILE, my)), dy = -(fu(mx, my + e * TILE) - fu(mx, my - e * TILE));
  const [bx, by] = pts[Math.max(0, n - 6)];
  if (Math.hypot(dx, dy) < 1e-4) { dx = mx - bx; dy = my - by; }
  const L0 = Math.hypot(dx, dy) || 1;
  dx /= L0; dy /= L0;
  const px = -dy, py = dx;
  const reach = TILE * (0.5 + Math.min(0.35, width * 0.05));
  const spread = TILE * (0.28 + Math.min(0.22, width * 0.03));
  const at = (a: number, b: number): [number, number] => [mx + dx * a + px * b, my + dy * a + py * b];
  const lobe = (a0: number, ra: number, rb: number): number[] => {
    const out: number[] = [];
    for (let k = 0; k < 28; k++) {
      const th = (k / 28) * Math.PI * 2;
      out.push(...at(a0 + Math.cos(th) * ra, Math.sin(th) * rb));
    }
    return out;
  };
  // Shallows, then a rounded lobe of silt pushed out into the sea.
  g.poly(lobe(reach * 0.55, reach * 1.05, spread * 2.1)).fill({ color: 0x8fd0d0, alpha: 0.14 });
  g.poly(lobe(reach * 0.5, reach * 0.8, spread * 1.6)).fill({ color: 0x9fd8d0, alpha: 0.12 });
  g.poly(lobe(reach * 0.35, reach * 0.55, spread * 1.15)).fill({ color: 0xcdbf8c, alpha: 0.75 });
  g.poly(lobe(reach * 0.3, reach * 0.42, spread * 0.95)).fill({ color: 0x9aa868, alpha: 0.55 });
  // The river splits into arms that bow outwards, then run to the sea.
  const arms = width >= 4.5 ? [-1, 0, 1] : [-1, 1];
  const fork = at(-reach * 0.15, 0);
  for (const [extra, color] of [[2.4, 0x2b5878], [0, 0x5aa3cc]] as const) {
    for (const j of arms) {
      const c1 = at(reach * 0.15, spread * j * 0.9);
      const c2 = at(reach * 0.55, spread * j * 1.25);
      const end = at(reach * (j ? 0.95 : 1.1), spread * j * 1.15);
      g.moveTo(...fork).bezierCurveTo(...c1, ...c2, ...end)
        .stroke({ width: Math.max(1.4, width * (j ? 0.5 : 0.65)) + extra, color, cap: 'round' });
    }
  }
  // Reeds on the islets between the arms.
  for (let i = 0; i < arms.length - 1; i++) {
    const [ix, iy] = at(reach * 0.45, spread * (arms[i] + arms[i + 1]) * 0.5 * 1.1);
    for (let k = 0; k < 5; k++) {
      const rx = ix + (tileHash(Math.round(ix), k, 611) - 0.5) * spread * 0.6, ry = iy + (tileHash(Math.round(iy), k, 612) - 0.5) * spread * 0.4;
      g.moveTo(rx, ry).lineTo(rx - 1, ry - 4).moveTo(rx, ry).lineTo(rx + 1.2, ry - 3.6);
    }
    g.stroke({ width: 0.9, color: 0x3e5a2a, alpha: 0.9 });
  }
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

function pine(g: Graphics, cx: number, cy: number, size: number, color: number): void {
  g.rect(cx - 1, cy + size * 0.45, 2, size * 0.35).fill(0x4a3520);
  g.poly([cx, cy - size, cx - size * 0.55, cy + size * 0.1, cx + size * 0.55, cy + size * 0.1]).fill(color);
  g.poly([cx, cy - size * 0.55, cx - size * 0.7, cy + size * 0.55, cx + size * 0.7, cy + size * 0.55]).fill(shade(color, -0.12));
}

function leafy(g: Graphics, cx: number, cy: number, size: number, color: number): void {
  g.rect(cx - 1, cy + size * 0.3, 2, size * 0.5).fill(0x4a3520);
  g.circle(cx, cy, size * 0.6).fill(color);
  g.circle(cx - size * 0.3, cy + size * 0.1, size * 0.4).fill(shade(color, -0.1));
  g.circle(cx + size * 0.25, cy - size * 0.2, size * 0.3).fill(shade(color, 0.12));
}

function decorate(g: Graphics, s: GameState, t: TerrainId, x: number, y: number, depth: Float32Array,
  wet: (px: number, py: number, r: number) => boolean): void {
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
        const color = shade(0x2d5a2b, (h(k + 3) - 0.5) * 0.35);
        if (cold || h(k + 50) < 0.6) pine(g, cx, cy, size, color); else leafy(g, cx, cy, size, shade(0x3f7a35, (h(k + 3) - 0.5) * 0.3));
      });
      break;
    }
    case 'hills':
      for (let k = 0; k < 2; k++) {
        const cx = px + 10 + k * 14 + h(k) * 6, cy = py + 16 + k * 9 + h(k + 4) * 4;
        if (wet(cx, cy, 12)) continue;
        g.ellipse(cx, cy, 10 + h(k + 6) * 3, 6).fill(shade(0x9d9b63, 0.18));
        g.ellipse(cx + 2, cy + 2.5, 8, 3).fill(shade(0x9d9b63, -0.18));
      }
      if (h(12) < 0.4) g.ellipse(px + 8 + h(13) * 24, py + 30, 2.5, 1.8).fill(0x8f8c86);
      break;
    case 'mountains': {
      const peaks = 1 + Math.floor(h(9) * 2);
      for (let k = 0; k < peaks; k++) {
        const cx = px + 20 + (k - (peaks - 1) / 2) * 14 + (h(k + 1) - 0.5) * 6;
        const top = py + 4 + h(k + 3) * 8, base = py + 34;
        const w = 12 + h(k + 5) * 5;
        if (wet(cx, base - 8, w * 0.75 + 3) || wet(cx, top + 8, 6)) continue;
        g.poly([cx - w, base, cx, top, cx + w, base]).fill(shade(0x7d7873, (h(k + 7) - 0.5) * 0.2));
        g.poly([cx, top, cx + w, base, cx + w * 0.2, base]).fill({ color: 0x000000, alpha: 0.15 });
        g.poly([cx, top, cx - w * 0.35, top + (base - top) * 0.3, cx - w * 0.05, top + (base - top) * 0.25, cx + w * 0.3, top + (base - top) * 0.32]).fill(0xf2f2f2);
      }
      break;
    }
    case 'tundra':
      for (let k = 0; k < 3; k++) g.ellipse(px + 6 + h(k) * 28, py + 6 + h(k + 5) * 28, 2 + h(k + 7) * 3, 1.2 + h(k + 8) * 1.5).fill({ color: 0xffffff, alpha: 0.5 });
      if (h(15) < 0.3) g.ellipse(px + 10 + h(16) * 20, py + 26, 2.5, 1.8).fill(0x8f8c86);
      break;
    case 'grass': {
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const cx = px + 6 + h(k) * 28, cy = py + 8 + h(k + 4) * 26;
        if (wet(cx, cy - 3, 6)) continue;
        g.moveTo(cx, cy).lineTo(cx - 2, cy - 5).moveTo(cx, cy).lineTo(cx + 2, cy - 5).moveTo(cx, cy).lineTo(cx, cy - 6);
      }
      g.stroke({ width: 1, color: 0x56793a, alpha: 0.75 });
      g.beginPath();
      if (h(18) < 0.35) {
        const flower = [0xf2e46b, 0xffffff, 0xd9779b][Math.floor(h(19) * 3)];
        for (let k = 0; k < 3; k++) {
          const fx = px + 8 + h(k + 21) * 24, fy = py + 8 + h(k + 24) * 24;
          if (!wet(fx, fy, 5)) g.circle(fx, fy, 1.3).fill(flower);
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
