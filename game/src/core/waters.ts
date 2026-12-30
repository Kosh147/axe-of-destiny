// Rivers, bays, straits and lakes, each with a name (content/lands.ts, or the atlas in core/europe.ts). Like the
// lands (core/regions.ts) they are worked out from the map and the seed, and nothing of them is saved.

import { WATERS, type WaterKind } from '../content/lands';
import { namedRiver, namedSeaAt } from './europe';
import { idx, inBounds } from './grid';
import { RIVER_DIRS } from './mapgen';
import { activeMod } from './mods';
import { tileHash } from './rng';
import type { GameState } from './types';

export interface Water {
  id: number;
  /** 'sea' only in the atlas. */
  kind: WaterKind | 'sea';
  name: string;
  /** Tile indexes; a river's from the source to the mouth. */
  tiles: number[];
}

type World = Pick<GameState, 'terrain' | 'rivers' | 'width' | 'height' | 'settings'>;
interface Waters { mod: string; all: Water[]; at: Int16Array }
const known = new WeakMap<GameState['terrain'], Waters>();

/** A stream shorter than this has no name. */
const LEAST_RIVER = 6;
const LEAST = { bay: 7, strait: 3, lake: 3 };
/** How many of a kind for every thousand tiles: a map is not a book of names. */
const MOST = { river: 2, bay: 1.6, strait: 1, lake: 1 };

/** Every river from its farthest source to where it ends; a side stream is a river of its own. */
function courses(s: World): number[][] {
  const down = (i: number): number => {
    const [dx, dy] = RIVER_DIRS[s.rivers[i] - 1], x = (i % s.width) + dx, y = Math.floor(i / s.width) + dy;
    return inBounds(s, x, y) && s.rivers[idx(s, x, y)] ? idx(s, x, y) : -1;
  };
  const beds = s.rivers.flatMap((v, i) => (v && s.terrain[i] !== 'ocean' ? [i] : [])), fed = new Set(beds.map(down));
  const ways = beds.filter((i) => !fed.has(i)).map((i) => {
    const way: number[] = [], seen = new Set<number>();
    for (let q = i; q >= 0 && !seen.has(q) && s.terrain[q] !== 'ocean'; q = down(q)) { way.push(q); seen.add(q); }
    return way;
  }).sort((a, b) => b.length - a.length || a[0] - b[0]);
  const taken = new Set<number>();
  return ways.map((w) => { const own = w.filter((i) => !taken.has(i)); own.forEach((i) => taken.add(i)); return own; }).filter((w) => w.length >= LEAST_RIVER);
}

/** Tiles that hang together, side by side or corner to corner, among those that pass. */
function patches(s: World, of: (i: number) => boolean): number[][] {
  const seen = new Uint8Array(s.terrain.length), out: number[][] = [];
  s.terrain.forEach((_, i) => {
    if (seen[i] || !of(i)) return;
    const p = [i];
    seen[i] = 1;
    for (let q = 0; q < p.length; q++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = (p[q] % s.width) + dx, y = Math.floor(p[q] / s.width) + dy, n = inBounds(s, x, y) ? idx(s, x, y) : -1;
      if (n >= 0 && !seen[n] && of(n)) { seen[n] = 1; p.push(n); }
    }
    out.push(p);
  });
  return out;
}

const AROUND = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

/** Lakes, then straits, then bays: each takes what the ones before have left. */
function shores(s: World): { kind: 'lake' | 'strait' | 'bay'; tiles: number[] }[] {
  const sea = (i: number) => s.terrain[i] === 'ocean', out: { kind: 'lake' | 'strait' | 'bay'; tiles: number[] }[] = [], gone = new Uint8Array(s.terrain.length);
  const take = (kind: 'lake' | 'strait' | 'bay', tiles: number[]) => { if (tiles.length >= LEAST[kind]) { out.push({ kind, tiles }); for (const i of tiles) gone[i] = 1; } };
  for (const p of patches(s, sea)) if (p.length <= 40 && !p.some((i) => i % s.width === 0 || i % s.width === s.width - 1 || i < s.width || i >= s.width * (s.height - 1))) {
    for (const i of p) gone[i] = 1;
    take('lake', p);
  }
  /** Steps to land in each of eight directions; beyond `far`, none. */
  const rays = s.terrain.map((_, i) => (!sea(i) || gone[i] ? null : AROUND.map(([dx, dy]) => {
    for (let k = 1; k <= 7; k++) {
      const x = (i % s.width) + dx * k, y = Math.floor(i / s.width) + dy * k;
      if (!inBounds(s, x, y)) return 99;
      if (!sea(idx(s, x, y))) return k;
    }
    return 99;
  })));
  // Land close by on two opposite sides, and open water at both ends that is not joined near by.
  const tight = patches(s, (i) => !!rays[i] && [0, 1, 2, 3].some((k) => rays[i]![k] + rays[i]![k + 4] <= 5 && rays[i]![(k + 2) % 8] > 2 && rays[i]![(k + 6) % 8] > 2));
  for (const p of tight) if (p.length <= 26) {
    const own = new Set(p), xs = p.map((i) => i % s.width), ys = p.map((i) => Math.floor(i / s.width));
    const near = (i: number) => { const x = i % s.width, y = Math.floor(i / s.width); return x >= Math.min(...xs) - 5 && x <= Math.max(...xs) + 5 && y >= Math.min(...ys) - 5 && y <= Math.max(...ys) + 5; };
    if (patches(s, (i) => sea(i) && !own.has(i) && near(i)).filter((q) => q.length >= 10).length >= 2) take('strait', p);
  }
  // Land on most sides, but not farther off than one can see.
  for (const p of patches(s, (i) => !!rays[i] && !gone[i] && rays[i]!.filter((d) => d < 99).length >= 6)) if (p.length <= 90) take('bay', p);
  return out;
}

function waters(s: World): Waters {
  const hit = known.get(s.terrain);
  if (hit && hit.mod === activeMod()) return hit;
  const all: Water[] = [], seed = s.settings.seed, atlas = s.settings.world === 'europe', rivers = courses(s);
  const add = (kind: Water['kind'], name: string, tiles: number[]) => all.push({ id: all.length, kind, name, tiles });
  if (atlas) {
    const seas = new Map<string, number[]>();
    s.terrain.forEach((t, i) => {
      const name = t === 'ocean' ? namedSeaAt(i % s.width, Math.floor(i / s.width)) : null;
      if (name) seas.set(name, [...(seas.get(name) ?? []), i]);
    });
    for (const [name, tiles] of seas) if (tiles.length >= 2) add('sea', name, tiles);
    const taken = new Set<number>();
    for (const r of rivers) { const name = namedRiver(r.map((i) => ({ x: i % s.width, y: Math.floor(i / s.width) })), taken); if (name) add('river', name, r); }
  } else {
    const found = [...shores(s), ...rivers.map((tiles) => ({ kind: 'river' as const, tiles }))];
    for (const k of Object.keys(WATERS) as WaterKind[]) {
      const names = WATERS[k].map((n, i) => ({ n, r: tileHash(i, k.length + 40, seed) })).sort((a, b) => a.r - b.r).map((q) => q.n);
      const most = Math.min(names.length, Math.max(3, Math.round((MOST[k] * s.terrain.length) / 1000)));
      found.filter((f) => f.kind === k).sort((a, b) => b.tiles.length - a.tiles.length || a.tiles[0] - b.tiles[0]).slice(0, most).forEach((f, i) => add(k, names[i], f.tiles));
    }
  }
  const at = new Int16Array(s.terrain.length).fill(-1);
  for (const w of all) for (const i of w.tiles) at[i] = w.id;
  const made = { mod: activeMod(), all, at };
  known.set(s.terrain, made);
  return made;
}

export const watersOf = (s: World): Water[] => waters(s).all;
/** The named river, bay or strait this tile is part of. */
export function waterAt(s: World, x: number, y: number): Water | null {
  const l = waters(s), w = inBounds(s, x, y) ? l.at[idx(s, x, y)] : -1;
  return w < 0 ? null : l.all[w];
}
