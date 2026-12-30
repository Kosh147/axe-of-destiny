import { type Rng, pick } from './rng';
import type { Point, TerrainId } from './types';
import { TERRAIN } from '../data/terrain';
import { moddable } from './mods';

export interface MapGenOptions {
  width: number;
  height: number;
  /** Fraction of the map that is ocean. */
  ocean: number;
  /** Parts of the land that are forest (of what is not high or cold) and high ground. Unset: as the noise has it. */
  forest?: number;
  hills?: number;
  /** Cold pole at the top (north) of the map. */
  coldNorth: boolean;
}

export interface GeneratedMap {
  terrain: TerrainId[];
  /** 0 = no river; otherwise 1 + the index (in RIVER_DIRS) of the downstream neighbour. */
  rivers: number[];
  sites: Point[];
}

/** Smooth value noise on a lattice of `cell` tiles. */
function valueNoise(r: Rng, w: number, h: number, cell: number): (x: number, y: number) => number {
  const gw = Math.ceil(w / cell) + 2;
  const gh = Math.ceil(h / cell) + 2;
  const grid = Array.from({ length: gw * gh }, () => r());
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = x / cell, fy = y / cell;
    const x0 = Math.floor(fx), y0 = Math.floor(fy);
    const tx = smooth(fx - x0), ty = smooth(fy - y0);
    const g = (gx: number, gy: number) => grid[gy * gw + gx];
    const a = g(x0, y0) + (g(x0 + 1, y0) - g(x0, y0)) * tx;
    const b = g(x0, y0 + 1) + (g(x0 + 1, y0 + 1) - g(x0, y0 + 1)) * tx;
    return a + (b - a) * ty;
  };
}

function fbm(r: Rng, w: number, h: number, octaves: [cell: number, weight: number][]) {
  const layers = octaves.map(([cell, weight]) => [valueNoise(r, w, h, cell), weight] as const);
  return (x: number, y: number) => layers.reduce((sum, [n, wgt]) => sum + n(x, y) * wgt, 0);
}

/** Value at the given fraction of a sorted copy (e.g. 0.5 = median). */
function quantile(values: number[], q: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(q * sorted.length)))];
}

export function generateMap(r: Rng, o: MapGenOptions): GeneratedMap {
  const { width: w, height: h } = o;
  const heightN = fbm(r, w, h, [[14, 0.6], [6, 0.3], [3, 0.1]]);
  const moistN = fbm(r, w, h, [[10, 0.7], [4, 0.3]]);
  const tempN = fbm(r, w, h, [[8, 1]]);

  // Elevation with a falloff so the map edges are mostly sea.
  const elev: number[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const ex = Math.min(x, w - 1 - x) / (w * 0.12);
      const ey = Math.min(y, h - 1 - y) / (h * 0.12);
      const edge = Math.min(1, Math.min(ex, ey));
      elev.push(heightN(x, y) * (0.55 + 0.45 * edge));
    }

  const seaLevel = quantile(elev, o.ocean);
  const landElev = elev.filter((e) => e > seaLevel);
  const hillLevel = quantile(landElev, 1 - (o.hills ?? 0.22));
  const mountainLevel = quantile(landElev, o.hills === undefined ? 0.92 : 1 - o.hills * 0.36);
  const damp = o.forest === undefined ? 0.55 : quantile(elev.flatMap((e, i) => (e > seaLevel ? [moistN(i % w, Math.floor(i / w))] : [])), 1 - o.forest);

  const terrain: TerrainId[] = elev.map((e, i) => {
    if (e <= seaLevel) return 'ocean';
    const x = i % w, y = Math.floor(i / w);
    if (e >= mountainLevel) return 'mountains';
    if (e >= hillLevel) return 'hills';
    const lat = o.coldNorth ? y / h : 1 - y / h;
    const cold = lat + (tempN(x, y) - 0.5) * 0.3;
    if (cold < 0.2) return 'tundra';
    if (moistN(x, y) > damp) return 'forest';
    return 'grass';
  });

  carveFjords(r, w, h, terrain, elev, o.coldNorth);
  const rivers = carveRivers(r, w, h, terrain, elev);
  return { terrain, rivers, sites: placeSites(r, w, h, terrain, rivers) };
}

/**
 * Fjords: narrow, winding inlets of sea cut into high coasts, mostly in the cold half of the map.
 * Each is one tile wide, so it stays a fjord and does not become a bay.
 */
function carveFjords(r: Rng, w: number, h: number, terrain: TerrainId[], elev: number[], coldNorth: boolean): void {
  const at = (x: number, y: number) => terrain[y * w + x];
  const inside = (x: number, y: number) => x > 1 && y > 1 && x < w - 2 && y < h - 2;
  const starts: [number, number, number, number][] = [];
  for (let y = 2; y < h - 2; y++)
    for (let x = 2; x < w - 2; x++) {
      if (at(x, y) !== 'ocean') continue;
      const lat = coldNorth ? y / h : 1 - y / h;
      if (lat > 0.55) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const t = at(x + dx, y + dy);
        if (t === 'hills' || t === 'mountains' || t === 'forest' || t === 'tundra') starts.push([x, y, dx, dy]);
      }
    }
  const wanted = Math.max(2, Math.round((w * h) / 700));
  let made = 0;
  for (let tries = 0; tries < wanted * 20 && made < wanted && starts.length; tries++) {
    const [sx, sy, dx, dy] = starts[Math.floor(r() * starts.length)];
    const len = 3 + Math.floor(r() * 5);
    let x = sx, y = sy, ok = true;
    const cut: number[] = [];
    for (let k = 0; k < len; k++) {
      // Mostly straight inland, now and then a bend to one side.
      let nx = x + dx, ny = y + dy;
      if (k > 0 && r() < 0.35) { nx = x + (dy ? (r() < 0.5 ? 1 : -1) : 0); ny = y + (dx ? (r() < 0.5 ? 1 : -1) : 0); }
      if (!inside(nx, ny) || at(nx, ny) === 'ocean') { ok = k >= 2; break; }
      // Keep land on both sides so the inlet stays narrow.
      let landSides = 0;
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(nx + ax, ny + ay) !== 'ocean') landSides++;
      if (landSides < 2) { ok = k >= 2; break; }
      cut.push(ny * w + nx);
      x = nx; y = ny;
    }
    if (!ok || cut.length < 2) continue;
    for (const i of cut) { terrain[i] = 'ocean'; elev[i] = Math.min(elev[i], 0); }
    made++;
  }
}

/** Orthogonal steps a river may take; `rivers[i] - 1` indexes this list. */
export const RIVER_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/**
 * Rivers spring in the hills and run downhill (orthogonally, so they read as lines)
 * until they reach the sea or join another river. Rivers that get stuck are discarded.
 */
function carveRivers(r: Rng, w: number, h: number, terrain: TerrainId[], elev: number[]): number[] {
  const rivers = new Array(w * h).fill(0);
  const sources: number[] = [];
  terrain.forEach((t, i) => { if (t === 'hills' || t === 'mountains') sources.push(i); });
  const land = terrain.filter((t) => t !== 'ocean').length;
  const wanted = Math.max(3, Math.round(land / 140));
  const DIRS4 = RIVER_DIRS;
  let made = 0;
  for (let tries = 0; tries < wanted * 12 && made < wanted && sources.length; tries++) {
    const start = sources[Math.floor(r() * sources.length)];
    if (rivers[start]) continue;
    const path: number[] = [start];
    const seen = new Set(path);
    let ok = false;
    for (let step = 0; step < 80; step++) {
      const cur = path[path.length - 1];
      const cx = cur % w, cy = Math.floor(cur / w);
      let best = -1, bestE = Infinity;
      for (const [dx, dy] of DIRS4) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const n = ny * w + nx;
        if (seen.has(n)) continue;
        // Prefer reaching the sea or another river, then the lowest ground (with a little wander).
        const e = terrain[n] === 'ocean' || rivers[n] ? -1 : elev[n] + r() * 0.01;
        if (e < bestE) { bestE = e; best = n; }
      }
      if (best < 0) break;
      path.push(best);
      if (terrain[best] === 'ocean' || rivers[best]) { ok = true; break; }
      seen.add(best);
    }
    // The last entry is the sea or river the new river flows into.
    if (!ok || path.length < 5) continue;
    for (let k = 0; k < path.length - 1; k++) {
      const i = path[k], n = path[k + 1];
      // Rivers do not run through the mountain peaks themselves.
      if (terrain[i] === 'mountains') continue;
      const dx = (n % w) - (i % w), dy = Math.floor(n / w) - Math.floor(i / w);
      rivers[i] = 1 + DIRS4.findIndex(([ax, ay]) => ax === dx && ay === dy);
    }
    made++;
  }
  return rivers;
}

/** Pick settlement sites: favour coasts and good farmland, keep them spread out. */
function placeSites(r: Rng, w: number, h: number, terrain: TerrainId[], rivers: number[]): Point[] {
  const at = (x: number, y: number) => terrain[y * w + x];
  const candidates: { p: Point; score: number }[] = [];
  let land = 0;
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const t = at(x, y);
      if (t === 'ocean') continue;
      land++;
      if (t === 'mountains') continue;
      let food = 0, coast = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const n = at(x + dx, y + dy);
          food += TERRAIN[n].food;
          if (n === 'ocean' && Math.abs(dx) + Math.abs(dy) === 1) coast = 1;
        }
      const river = rivers[y * w + x] ? 0.4 : 0;
      candidates.push({ p: { x, y }, score: food / 27 + coast * 0.6 + river + r() * 0.5 });
    }

  candidates.sort((a, b) => b.score - a.score);
  const target = Math.max(12, Math.round(land / 38));
  const sites: Point[] = [];
  const minDist = 3.6;
  for (const c of candidates) {
    if (sites.length >= target) break;
    if (sites.every((s) => Math.hypot(s.x - c.p.x, s.y - c.p.y) >= minDist)) sites.push(c.p);
  }
  return sites;
}

const PREFIX = ['Ha', 'Sko', 'Ul', 'Thor', 'Bjor', 'Kal', 'Vin', 'Hro', 'Ey', 'Grim', 'Sig', 'Ask', 'Frey', 'Dag', 'Ragn', 'Ost', 'Nor', 'Hel', 'Ar', 'Tun', 'Ves', 'Ro', 'Lei', 'Mjo', 'Svar', 'Hvit', 'Jar', 'Kví', 'Brei', 'Sol'];
const SUFFIX = ['by', 'vik', 'heim', 'stad', 'fjord', 'holm', 'nes', 'dal', 'borg', 'sund', 'lund', 'ey', 'gard', 'havn', 'vin'];

export function makeNames(r: Rng, count: number): string[] {
  const names = new Set<string>();
  let guard = 0;
  while (names.size < count && guard++ < count * 50) names.add(pick(r, PREFIX) + pick(r, SUFFIX));
  let n = 2;
  while (names.size < count) names.add(`New ${pick(r, PREFIX)}${pick(r, SUFFIX)} ${n++}`);
  return [...names];
}

// What a modification may change (see core/mods.ts).
moddable('placeBeginnings', PREFIX);
moddable('placeEndings', SUFFIX);
