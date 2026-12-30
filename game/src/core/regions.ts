// The lands of the world: ranges, great woods, hills and moors, each with a name of its own and a tale that is told
// about it (content/lands.ts). They are worked out from the terrain and the seed, so nothing of them is saved.
// Here is also decided what is wild and what is not: strangers and beasts keep away from ploughed fields.

import { LAND_TALES, LANDS, type LandKind } from '../content/lands';
import { namedLandsAt } from './europe';
import { idx, inBounds } from './grid';
import { activeMod } from './mods';
import { tileHash } from './rng';
import type { GameState, Player, TerrainId } from './types';

export interface Region {
  /** Its place in the list: the same for as long as the world lasts. */
  id: number;
  kind: LandKind;
  name: string;
  tale: string;
  /** Tile indexes. */
  tiles: number[];
}

/** So many tiles make a land worth a name. */
const LEAST: Record<LandKind, number> = { mountains: 6, forest: 12, hills: 8, moor: 14 };
/** Woods without an end are told apart by those who live around them. */
const MOST: Record<LandKind, number> = { mountains: 70, forest: 64, hills: 50, moor: 90 };

type World = Pick<GameState, 'terrain' | 'width' | 'height' | 'settings'>;
interface Lands { mod: string; all: Region[]; at: Int16Array }
const known = new WeakMap<TerrainId[], Lands>();

const KIND: Partial<Record<TerrainId, LandKind>> = { mountains: 'mountains', hills: 'hills', forest: 'forest', tundra: 'moor' };

/** What kind of land each tile belongs to; foothills belong to their mountains. */
function kinds(s: World): (LandKind | null)[] {
  return s.terrain.map((t, i) => {
    if (t === 'hills') {
      const x = i % s.width, y = Math.floor(i / s.width);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++)
        if (inBounds(s, x + dx, y + dy) && s.terrain[idx(s, x + dx, y + dy)] === 'mountains') return 'mountains';
    }
    return KIND[t] ?? null;
  });
}

/** Tiles that hang together, found from each one not yet taken. */
function patches(s: World, kind: (LandKind | null)[]): number[][] {
  const seen = new Uint8Array(kind.length), out: number[][] = [];
  kind.forEach((k, i) => {
    if (!k || seen[i]) return;
    const patch = [i];
    seen[i] = 1;
    for (let q = 0; q < patch.length; q++) {
      const x = patch[q] % s.width, y = Math.floor(patch[q] / s.width);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        // Woods and moors meet side by side; a ridge runs on from corner to corner.
        if (k !== 'mountains' && dx && dy) continue;
        const n = inBounds(s, x + dx, y + dy) ? idx(s, x + dx, y + dy) : -1;
        if (n >= 0 && !seen[n] && kind[n] === k) { seen[n] = 1; patch.push(n); }
      }
    }
    out.push(patch);
  });
  return out;
}

/** A patch too large for one name is shared out between points far from one another. */
function divide(s: World, patch: number[], parts: number): number[][] {
  const at = (i: number) => [i % s.width, Math.floor(i / s.width)];
  const far = (a: number, b: number) => Math.hypot(at(a)[0] - at(b)[0], at(a)[1] - at(b)[1]);
  const seeds = [patch.reduce((b, i) => (i % s.width < b % s.width ? i : b))];
  while (seeds.length < parts) seeds.push(patch.reduce((b, i) => (Math.min(...seeds.map((q) => far(q, i))) > Math.min(...seeds.map((q) => far(q, b))) ? i : b)));
  const nearest = (i: number, of: [number, number][]) => of.reduce((b, c, k) => (Math.hypot(at(i)[0] - c[0], at(i)[1] - c[1]) < Math.hypot(at(i)[0] - of[b][0], at(i)[1] - of[b][1]) ? k : b), 0);
  let centres = seeds.map((q) => at(q) as [number, number]), out: number[][] = [];
  for (let round = 0; round < 6; round++) {
    out = centres.map(() => []);
    for (const i of patch) out[nearest(i, centres)].push(i);
    centres = out.map((l, k) => (l.length ? [l.reduce((n, i) => n + at(i)[0], 0) / l.length, l.reduce((n, i) => n + at(i)[1], 0) / l.length] : centres[k]));
  }
  return out.filter((l) => l.length);
}

function lands(s: World): Lands {
  const hit = known.get(s.terrain);
  if (hit && hit.mod === activeMod()) return hit;
  const kind = kinds(s), all: Region[] = [], seed = s.settings.seed;
  const add = (k: LandKind, name: string, tale: string, tiles: number[]) => all.push({ id: all.length, kind: k, name, tale, tiles });
  // A world out of the atlas has names already.
  if (s.settings.world === 'europe') {
    const found = new Map<string, { kind: LandKind; tiles: number[] }>();
    kind.forEach((k, i) => {
      if (!k) return;
      const land = namedLandsAt(i % s.width, Math.floor(i / s.width)).find((l) => (l.wood ? k === 'forest' : k === 'mountains' || k === 'hills'));
      if (!land) return;
      const f = found.get(land.name) ?? { kind: land.wood ? 'forest' : land.hills ? 'hills' : 'mountains', tiles: [] };
      f.tiles.push(i);
      found.set(land.name, f);
      kind[i] = null;
    });
    for (const [name, f] of found) if (f.tiles.length >= 4) add(f.kind, name, LAND_TALES[f.kind][Math.floor(tileHash(f.tiles[0], 3, seed) * LAND_TALES[f.kind].length)], f.tiles);
  }
  const rest = patches(s, kind).flatMap((p) => { const k = kind[p[0]]!; return p.length > MOST[k] * 1.4 ? divide(s, p, Math.ceil(p.length / MOST[k])) : [p]; });
  for (const k of Object.keys(LEAST) as LandKind[]) {
    // The largest are named first; when the names run out, the rest stay as they are.
    const names = LANDS[k].map((n, i) => ({ n, r: tileHash(i, k.length, seed) })).sort((a, b) => a.r - b.r).map((q) => q.n);
    rest.filter((p) => kind[p[0]] === k && p.length >= LEAST[k]).sort((a, b) => b.length - a.length || a[0] - b[0])
      .slice(0, names.length).forEach((p, i) => add(k, names[i][0], names[i][1], p));
  }
  const at = new Int16Array(s.terrain.length).fill(-1);
  for (const r of all) for (const i of r.tiles) at[i] = r.id;
  const made = { mod: activeMod(), all, at };
  known.set(s.terrain, made);
  return made;
}

export const regionsOf = (s: World): Region[] => lands(s).all;
/** The named land this tile is part of. */
export function regionAt(s: World, x: number, y: number): Region | null {
  const l = lands(s), r = inBounds(s, x, y) ? l.at[idx(s, x, y)] : -1;
  return r < 0 ? null : l.all[r];
}
/** How much of a land someone has seen, from 0 to 1. */
export const seenOf = (p: Pick<Player, 'explored'>, r: { tiles: number[] }): number => r.tiles.reduce((n, i) => n + (p.explored[i] ? 1 : 0), 0) / r.tiles.length;

/** Steps to the nearest people, less the reach of their fields and herds: above 0 it is wild. Nobody ploughs
 * mountains or old woods, so there the wild begins sooner. */
export function wildness(s: Pick<GameState, 'settlements' | 'castles' | 'terrain' | 'width'>, x: number, y: number): number {
  const away = (o: { x: number; y: number }) => Math.max(Math.abs(o.x - x), Math.abs(o.y - y));
  const t = s.terrain[y * s.width + x], tame = t === 'forest' || t === 'mountains' ? 0 : 1;
  let w = Infinity;
  for (const o of s.settlements) w = Math.min(w, away(o) - (o.pop > 0 && !o.monastery ? (o.pop >= 12 ? 2 : 1) + tame : 1));
  for (const c of s.castles) w = Math.min(w, away(c) - 1);
  return w;
}
