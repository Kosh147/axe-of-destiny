import { disc, idx, neighbors } from './grid';
import { RIVER_DIRS } from './mapgen';
import type { Army, GameState, Settlement, Unit, UnitType } from './types';
import { PORTAGE_COST, RIVER_FORD_COST, ROAD_COST, TERRAIN, UNEXPLORED_COST } from '../data/terrain';
import { UNITS } from '../data/units';

export const newId = (s: GameState) => s.nextId++;

export function makeUnit(s: GameState, type: UnitType): Unit {
  return { id: newId(s), type, hp: UNITS[type].hp };
}

export const settlementAt = (s: GameState, x: number, y: number) =>
  s.settlements.find((t) => t.x === x && t.y === y);

export const castleAt = (s: GameState, x: number, y: number) =>
  s.castles.find((c) => c.x === x && c.y === y);

export const lairAt = (s: GameState, x: number, y: number) =>
  s.lairs.find((l) => l.x === x && l.y === y);

export const armiesAt = (s: GameState, x: number, y: number) =>
  s.armies.filter((a) => a.x === x && a.y === y);

export const armyById = (s: GameState, id: number | null | undefined) =>
  id == null ? undefined : s.armies.find((a) => a.id === id);

export const settlementById = (s: GameState, id: number | null | undefined) =>
  id == null ? undefined : s.settlements.find((t) => t.id === id);

export function maxMoves(a: Army): number {
  return a.units.length ? Math.min(...a.units.map((u) => UNITS[u.type].move)) : 0;
}

/** A settlement you must fight for (anything not yours that has people, militia or an owner). */
export function isHostileSettlement(st: Settlement, owner: number): boolean {
  return st.owner !== owner && (st.owner !== null || st.pop > 0 || st.militia.length > 0);
}

export function hostileAt(s: GameState, owner: number, x: number, y: number): boolean {
  if (armiesAt(s, x, y).some((a) => a.owner !== owner)) return true;
  if (lairAt(s, x, y)) return true;
  const c = castleAt(s, x, y);
  if (c && c.owner !== owner && c.garrison.length) return true;
  const st = settlementAt(s, x, y);
  return !!st && isHostileSettlement(st, owner);
}

/** Movement cost for `a` to step onto (x,y); Infinity if impassable. */
export function stepCost(s: GameState, a: Army, x: number, y: number): number {
  const i = idx(s, x, y);
  const t = s.terrain[i];
  // A flying ship passes over everything, sea or mountain, at the speed of a ship at sea.
  if (a.sky) return TERRAIN.ocean.cost;
  if (!s.players[a.owner].explored[i]) return t === 'ocean' && !a.ship ? Infinity : UNEXPLORED_COST;
  if (t === 'ocean') return a.ship ? TERRAIN.ocean.cost : Infinity;
  const river = !!s.rivers[i], road = !!s.roads[i];
  // A longship rows up a great river as easily as it sails the sea; a stream must be portaged.
  if (a.ship && river && isGreatRiver(s, i)) return TERRAIN.ocean.cost;
  // Roads cross any land quickly, and bridge rivers.
  if (road) return ROAD_COST + (a.ship ? PORTAGE_COST : 0);
  let cost = 0;
  for (const u of a.units) {
    const c = UNITS[u.type].fastIn?.includes(t) ? TERRAIN.grass.cost : TERRAIN[t].cost;
    cost = Math.max(cost, c);
  }
  // Fording a river on foot is slow.
  return cost + (river ? RIVER_FORD_COST : 0) + (a.ship ? PORTAGE_COST : 0);
}

/** True if the army still has enough movement for at least one step (or a fight) this turn. */
export function canStillMove(s: GameState, a: Army): boolean {
  if (a.moves <= 0) return false;
  for (const n of neighbors(s, a.x, a.y)) {
    if (hostileAt(s, a.owner, n.x, n.y) || stepCost(s, a, n.x, n.y) <= a.moves) return true;
  }
  return false;
}

const SIGHT = 3;

/** Tiles each player can currently see. */
export function visibleSet(s: GameState, player: number): Uint8Array {
  const vis = new Uint8Array(s.width * s.height);
  const mark = (x: number, y: number) => {
    for (const p of disc(s, x, y, SIGHT)) vis[idx(s, p.x, p.y)] = 1;
  };
  for (const a of s.armies) if (a.owner === player) mark(a.x, a.y);
  for (const st of s.settlements) if (st.owner === player) mark(st.x, st.y);
  // A castle tower sees far.
  for (const c of s.castles) if (c.owner === player)
    for (const p of disc(s, c.x, c.y, SIGHT + 2)) vis[idx(s, p.x, p.y)] = 1;
  return vis;
}

/** Add currently visible tiles to the player's explored map. */
export function reveal(s: GameState, player: number): void {
  const vis = visibleSet(s, player);
  const ex = s.players[player].explored;
  for (let i = 0; i < vis.length; i++) if (vis[i]) ex[i] = 1;
}

// ─── Rivers ─────────────────────────────────────────────────────────────────

/** A river is great (wide, navigable by longships) once this many river tiles feed it, itself included. */
export const GREAT_RIVER_FLOW = 7;

const flowCache = new WeakMap<number[], Uint16Array>();

/** For each river tile, how many river tiles drain through it (itself included); 0 off the rivers. */
export function riverFlow(s: Pick<GameState, 'rivers' | 'width'>): Uint16Array {
  const r = s.rivers;
  const hit = flowCache.get(r);
  if (hit) return hit;
  const W = s.width;
  const down = (i: number) => {
    const [dx, dy] = RIVER_DIRS[r[i] - 1];
    const x = (i % W) + dx;
    if (x < 0 || x >= W) return -1;
    const n = i + dy * W + dx;
    return n >= 0 && n < r.length && r[n] ? n : -1;
  };
  const ins = new Uint16Array(r.length);
  r.forEach((v, i) => { if (v) { const n = down(i); if (n >= 0) ins[n]++; } });
  const flow = new Uint16Array(r.length);
  const queue: number[] = [];
  r.forEach((v, i) => { if (v) { flow[i] = 1; if (!ins[i]) queue.push(i); } });
  for (let h = 0; h < queue.length; h++) {
    const i = queue[h], n = down(i);
    if (n < 0) continue;
    flow[n] = Math.min(65535, flow[n] + flow[i]);
    if (--ins[n] === 0) queue.push(n);
  }
  flowCache.set(r, flow);
  return flow;
}

/** True where a great river runs: wide enough for a longship. */
export const isGreatRiver = (s: Pick<GameState, 'rivers' | 'width'>, i: number) => riverFlow(s)[i] >= GREAT_RIVER_FLOW;
