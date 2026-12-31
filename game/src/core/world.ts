import { disc, idx, neighbors } from './grid';
import { RIVER_DIRS } from './mapgen';
import type { Assault, Army, GameState, SailMode, Settlement, Unit, UnitType } from './types';
import { PORTAGE_COST, RIVER_FORD_COST, ROAD_COST, TERRAIN, UNEXPLORED_COST } from '../data/terrain';
import { RULES } from '../data/rules';
import { ARMY_MAX, UNITS, bornLady } from '../data/units';
import { isWinter } from './season';

export const newId = (s: GameState) => s.nextId++;

export function makeUnit(s: GameState, type: UnitType): Unit {
  const id = newId(s);
  return { id, type, hp: UNITS[type].hp, ...((s.settings.rules ?? 'extended') === 'extended' && bornLady(type, id) && { lady: true as const }) };
}

export const settlementAt = (s: GameState, x: number, y: number) =>
  s.settlements.find((t) => t.x === x && t.y === y);

const siteMaps = new WeakMap<object, { n: number; at: Map<number, Settlement> }>();
/** The settlement on tile `i`, if people live there. The path finders ask this for every tile. */
function livedIn(s: GameState, i: number): boolean {
  let m = siteMaps.get(s.settlements);
  if (!m || m.n !== s.settlements.length) {
    m = { n: s.settlements.length, at: new Map(s.settlements.map((t) => [idx(s, t.x, t.y), t])) };
    siteMaps.set(s.settlements, m);
  }
  return (m.at.get(i)?.pop ?? 0) > 0;
}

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
  return a.units.length ? Math.min(...a.units.map((u) => UNITS[u.type].move)) * (a.swift ? 2 : 1) : 0;
}

// ─── Movement points, warrior by warrior ───────────────────────────────────

/** What a warrior has left this year. */
export const unitMoves = (u: Unit, a: Army) => u.moves ?? a.moves;
/** Give every warrior its own count (older saves kept only the army's). */
function own(a: Army): void { for (const u of a.units) u.moves = unitMoves(u, a); }
/** The group moves as far as its slowest warrior can. */
export function syncMoves(a: Army): void {
  own(a);
  a.moves = a.units.length ? Math.min(...a.units.map((u) => u.moves!)) : 0;
}
/** Every warrior in the group spends the same. */
export function spendMoves(a: Army, n: number): void {
  own(a);
  for (const u of a.units) u.moves = Math.max(0, u.moves! - n);
  syncMoves(a);
}
/** Nobody in the group moves again this year. */
export function exhaust(a: Army): void {
  for (const u of a.units) u.moves = 0;
  a.moves = 0;
}
/** A new year: every warrior's full movement. */
export function refreshMoves(a: Army, swift = false, more = 0): void {
  if (swift) a.swift = true; else delete a.swift;
  for (const u of a.units) u.moves = UNITS[u.type].move * (swift ? 2 : 1) + more;
  syncMoves(a);
}
// ─── Wounds ────────────────────────────────────────────────────────────────

/** A survivor of a battle, carrying the wounds it took there. */
export function woundedBy(u: Unit, r: { wounds?: Map<number, number> }): Unit {
  const w = r.wounds?.get(u.id);
  return w === undefined ? u : { ...u, wounds: w > 0 ? w : undefined };
}
/** Wounds close: every warrior here is whole again. */
export function healUnits(units: Unit[]): void {
  for (const u of units) delete u.wounds;
}

/** Warriors moving from one group into another bring their own counts. */
export function takeUnits(into: Army, from: Army, units: Unit[] = from.units): void {
  for (const u of units) u.moves = unitMoves(u, from);
  own(into);
  into.units.push(...units);
  syncMoves(into);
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

/** Every tile that is `hostileAt` for this owner, for looking up many at once. */
export function hostileMask(s: GameState, owner: number): Uint8Array {
  const m = new Uint8Array(s.width * s.height);
  for (const a of s.armies) if (a.owner !== owner) m[idx(s, a.x, a.y)] = 1;
  for (const l of s.lairs) m[idx(s, l.x, l.y)] = 1;
  for (const c of s.castles) if (c.owner !== owner && c.garrison.length) m[idx(s, c.x, c.y)] = 1;
  for (const st of s.settlements) if (isHostileSettlement(st, owner)) m[idx(s, st.x, st.y)] = 1;
  return m;
}

// ─── The sea ────────────────────────────────────────────────────────────────

const landDist = new WeakMap<object, Uint8Array>();
/** Tiles from the nearest land (0 on land), up to 9. Open sea is 3 or more: no land within two tiles. */
export function distToLand(s: GameState, i: number): number {
  let d = landDist.get(s.terrain);
  if (!d) {
    d = new Uint8Array(s.width * s.height).fill(9);
    let front: number[] = [];
    s.terrain.forEach((t, k) => { if (t !== 'ocean') { d![k] = 0; front.push(k); } });
    for (let step = 1; step < 9 && front.length; step++) {
      const next: number[] = [];
      for (const k of front) for (const n of neighbors(s, k % s.width, Math.floor(k / s.width))) {
        const j = idx(s, n.x, n.y);
        if (d[j] > step) { d[j] = step; next.push(j); }
      }
      front = next;
    }
    landDist.set(s.terrain, d);
  }
  return d[i];
}
export const OPEN_SEA = 3;
/** How far from land each way of sailing will go. */
export const SAIL_REACH: Record<SailMode, number> = { coast: 1, mid: OPEN_SEA - 1, open: 99 };
export const isOpenWater = (s: GameState, x: number, y: number) => distToLand(s, idx(s, x, y)) >= OPEN_SEA;

/** Is there a ship of the owner's at (x, y) at sea with room for these warriors to step aboard? */
export function shipToBoard(s: GameState, a: Army, x: number, y: number): Army | undefined {
  return s.armies.find((o) => o !== a && o.owner === a.owner && o.x === x && o.y === y && (o.ship || o.sky) && o.units.length + a.units.length <= ARMY_MAX);
}

/** Can every warrior here cross the sea without a ship, on the wing, over the waves or along the bottom? */
export const crossesSea = (a: Pick<Army, 'units'>): boolean =>
  a.units.length > 0 && a.units.every((u) => UNITS[u.type].flies || UNITS[u.type].seaCost);
/** On the way over water a group with no ship of any kind stops where it steps aboard one. */
export const needsShip = (a: Army): boolean => !a.ship && !a.sky && !crossesSea(a);

/** Movement cost for `a` to step onto (x,y); Infinity if impassable. */
export function stepCost(s: GameState, a: Army, x: number, y: number): number {
  const i = idx(s, x, y);
  const t = s.terrain[i];
  // A flying ship passes over everything, sea or mountain, at the speed of a ship at sea.
  if (a.sky) return TERRAIN.ocean.cost;
  if (!s.players[a.owner].explored[i]) return t === 'ocean' ? (needsShip(a) ? Infinity : UNEXPLORED_COST) : UNEXPLORED_COST + (a.ship ? PORTAGE_COST : 0);
  if (t === 'ocean') {
    // Without a ship, only to step aboard one of your own: from the shore, or over the rail from the boat beside it.
    if (!a.ship && crossesSea(a)) return Math.max(...a.units.map((u) => (UNITS[u.type].flies ? RULES.flyCost : UNITS[u.type].seaCost!)));
    if (!a.ship) return shipToBoard(s, a, x, y) ? TERRAIN.ocean.cost : Infinity;
    // The way of sailing bounds how far from land the ship goes (it may always come nearer).
    const d = distToLand(s, i);
    if (d > SAIL_REACH[a.sail ?? 'mid'] && d >= distToLand(s, idx(s, a.x, a.y))) return Infinity;
    return TERRAIN.ocean.cost;
  }
  // The streets of a settlement are as good as a road.
  const river = !!s.rivers[i], road = !!s.roads[i], street = !road && livedIn(s, i);
  // A longship rows up a great river as easily as it sails the sea; a stream must be portaged.
  const frost = isWinter(s);
  if (a.ship && river && !frost && (a.magic === 'river' || isGreatRiver(s, i))) return TERRAIN.ocean.cost;
  if (a.ship && river && RULES.streamOars) return RULES.streamOars;
  // Roads cross any land quickly, and bridge rivers. In Extended the bank of a stream is as good as a road.
  if (street) return RULES.streets + (a.ship ? PORTAGE_COST : 0);
  if (road || (river && (s.settings.rules ?? 'extended') === 'extended' && !isGreatRiver(s, i))) return ROAD_COST + (a.ship ? PORTAGE_COST : 0);
  // Those who fly pass over everything alike, rivers too.
  let cost: number = TERRAIN.grass.cost;
  if (!a.ship && a.units.length && a.units.every((u) => UNITS[u.type].flies)) return RULES.flyCost;
  for (const u of a.units) {
    if (UNITS[u.type].flies) continue;
    const d = UNITS[u.type], c = d.pace?.[t] ?? (d.fastIn?.includes(t) && !d.pace ? TERRAIN.grass.cost : TERRAIN[t].cost);
    cost = Math.max(cost, c);
  }
  // Snow, for all who have not been born in it.
  if (frost && a.units.some((u) => !UNITS[u.type].flies && !UNITS[u.type].fastIn?.includes('tundra'))) cost++;
  // Fording a river on foot is slow, unless it is frozen.
  if (river && !frost) cost = RULES.ford ? Math.max(cost, RULES.ford) : cost + RIVER_FORD_COST;
  return cost + (a.ship ? PORTAGE_COST : 0);
}

/** True if the army still has enough movement for at least one step (or a fight) this turn. */
export function canStillMove(s: GameState, a: Army): boolean {
  if (a.moves <= 0) return false;
  for (const n of neighbors(s, a.x, a.y)) {
    if (hostileAt(s, a.owner, n.x, n.y) || stepCost(s, a, n.x, n.y) <= a.moves) return true;
  }
  return false;
}

/** Does the army still wait for orders? It must be able to take a step with what movement it has left. The last of
 * its strength is enough only to fall upon an enemy at war who stands beside it. */
export function awaitsOrders(s: GameState, a: Army): boolean {
  if (a.moves <= 0) return false;
  const seen = s.players[a.owner].explored, at = (o: number) => s.diplomacy.relations[a.owner]?.[o];
  for (const n of neighbors(s, a.x, a.y)) {
    const cost = stepCost(s, a, n.x, n.y);
    if (!isFinite(cost)) continue;
    if (!seen[idx(s, n.x, n.y)] || !hostileAt(s, a.owner, n.x, n.y)) { if (cost <= a.moves) return true; continue; }
    const st = settlementAt(s, n.x, n.y), c = castleAt(s, n.x, n.y);
    const lords = [...armiesAt(s, n.x, n.y).map((o) => o.owner), st?.owner, c?.owner].filter((o): o is number => o != null && o !== a.owner);
    if (lords.some((o) => at(o) === 'war') || (cost <= a.moves && !lords.some((o) => at(o) === 'peace'))) return true;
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

/** Is the assault on this place still pressed? Someone of the attackers' camps beside it. */
export const besieged = (s: GameState, p: { x: number; y: number; assault?: Assault }): boolean =>
  !!p.assault && s.armies.some((a) => a.owner === p.assault!.by && Math.max(Math.abs(a.x - p.x), Math.abs(a.y - p.y)) <= 1);
