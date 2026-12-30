// Building: settlement improvements, roads between your settlements, castles in the wild.

import { report } from './news';
import { extendedRules } from './quests';
import { onAttack } from './diplomacy';
import { idx, neighbors } from './grid';
import { sizeOf } from './settlement';
import type { Army, BuildingId, Castle, GameState, Point, Settlement, Unit, UnitType } from './types';
import { difficultyOf } from '../data/difficulty';
import { besieged, armiesAt, armyById, castleAt, exhaust, lairAt, makeUnit, newId, reveal, settlementAt, settlementById } from './world';
import { moddable } from './mods';

export interface BuildingDef {
  name: string;
  cost: number;
  text: string;
  /** Another building that must already stand here. */
  needs?: BuildingId;
  /** Smallest settlement size that may raise it. */
  minSize: number;
}

export const BUILDINGS: Record<BuildingId, BuildingDef> = {
  palisade:   { name: 'Palisade',    cost: 100, minSize: 1, text: 'Wooden walls: enemy arrows hit defenders 15% less often.' },
  stoneWalls: { name: 'Stone walls', cost: 300, minSize: 1, needs: 'palisade', text: 'Stone walls: enemy arrows hit defenders 30% less often.' },
  market:     { name: 'Market',      cost: 200, minSize: 2, text: 'Traders come from far away: +30% taxes from this settlement.' },
  meadHall:   { name: 'Mead-hall',   cost: 150, minSize: 1, text: 'A hall to feast the local warriors: +3 militia.' },
  musterYard: { name: 'Muster yard', cost: 300, minSize: 3, text: 'The young learn to fight here: its families send twice as many volunteers.' },
  highWalls:  { name: 'High walls',  cost: 500, minSize: 3, needs: 'stoneWalls', text: 'Towers and stronger gates: enemy arrows hit defenders 40% less often, +3 militia.' },
};

export const BUILDING_ORDER: BuildingId[] = ['palisade', 'stoneWalls', 'market', 'meadHall', 'musterYard', 'highWalls'];

export const ROAD_COST_PER_TILE = 20;

/** Why `player` cannot raise `id` in the settlement, or null if they can. */
export function cannotBuild(s: GameState, player: number, st: Settlement, id: BuildingId): string | null {
  const def = BUILDINGS[id];
  if (!extendedRules(s)) return 'Not in the Classic rules.';
  if (st.owner !== player) return 'Not your settlement.';
  if (st.built.includes(id)) return 'Already built.';
  if (def.needs && !st.built.includes(def.needs)) return `Needs ${/walls$/.test(BUILDINGS[def.needs].name) ? '' : 'a '}${BUILDINGS[def.needs].name.toLowerCase()} first.`;
  if (sizeOf(st.pop) < def.minSize) return 'The settlement is too small.';
  if (s.players[player].gold < def.cost) return 'Not enough gold.';
  return null;
}

export function build(s: GameState, player: number, settlementId: number, id: BuildingId): string | null {
  const st = settlementById(s, settlementId);
  if (!st) return 'No such settlement.';
  const err = cannotBuild(s, player, st, id);
  if (err) return err;
  s.players[player].gold -= BUILDINGS[id].cost;
  st.built.push(id);
  return null;
}

// ─── Roads ─────────────────────────────────────────────────────────────────

/** The best land route for a road between two settlements over explored land. It makes use of roads that are there,
 * but not by a long way round: neighbours can be joined directly though both have a road to a third place. */
export function planRoad(s: GameState, player: number, fromId: number, toId: number): Point[] | null {
  const a = settlementById(s, fromId), b = settlementById(s, toId);
  if (!a || !b) return null;
  const ex = s.players[player].explored;
  const start = idx(s, a.x, a.y), goal = idx(s, b.x, b.y);
  // Dijkstra over land: tiles with a road count half, new ones 1 (mountains 3).
  const dist = new Map<number, number>([[start, 0]]);
  const prev = new Map<number, number>();
  const open: [number, number][] = [[0, start]];
  while (open.length) {
    open.sort((p, q) => p[0] - q[0]);
    const [d, cur] = open.shift()!;
    if (cur === goal) break;
    if (d > (dist.get(cur) ?? Infinity)) continue;
    const cx = cur % s.width, cy = Math.floor(cur / s.width);
    for (const n of neighbors(s, cx, cy)) {
      const ni = idx(s, n.x, n.y);
      const t = s.terrain[ni];
      if (t === 'ocean' || !ex[ni]) continue;
      if (lairAt(s, n.x, n.y)) continue;
      const step = s.roads[ni] ? 0.5 : t === 'mountains' ? 3 : 1;
      const nd = d + step;
      if (nd < (dist.get(ni) ?? Infinity)) { dist.set(ni, nd); prev.set(ni, cur); open.push([nd, ni]); }
    }
  }
  if (!prev.has(goal)) return null;
  const path: Point[] = [];
  for (let c: number | undefined = goal; c !== undefined; c = prev.get(c)) path.unshift({ x: c % s.width, y: Math.floor(c / s.width) });
  return path;
}

/** Gold needed to finish a planned road (only tiles without a road yet are paid for). */
export const roadCost = (s: GameState, path: Point[]) =>
  path.filter((p) => !s.roads[idx(s, p.x, p.y)]).length * ROAD_COST_PER_TILE;

export function buildRoad(s: GameState, player: number, fromId: number, toId: number): string | null {
  const a = settlementById(s, fromId), b = settlementById(s, toId);
  if (!a || !b || a.owner !== player || b.owner !== player) return 'Roads join two of your own settlements.';
  const path = planRoad(s, player, fromId, toId);
  if (!path) return 'There is no way over land between them.';
  const cost = roadCost(s, path);
  if (!cost) return 'A road already joins them.';
  if (s.players[player].gold < cost) return `The road needs ${cost} gold.`;
  s.players[player].gold -= cost;
  for (const p of path) s.roads[idx(s, p.x, p.y)] = 1;
  return null;
}

/** Cheapest way over land between two places (mountains are hard going), or null. */
export function landRoute(s: GameState, a: Point, b: Point): Point[] | null {
  const start = idx(s, a.x, a.y), goal = idx(s, b.x, b.y);
  const dist = new Map<number, number>([[start, 0]]);
  const prev = new Map<number, number>();
  const open: [number, number][] = [[0, start]];
  while (open.length) {
    open.sort((p, q) => p[0] - q[0]);
    const [d, cur] = open.shift()!;
    if (cur === goal) break;
    if (d > (dist.get(cur) ?? Infinity) || d > 30) continue;
    const cx = cur % s.width, cy = Math.floor(cur / s.width);
    for (const n of neighbors(s, cx, cy)) {
      const ni = idx(s, n.x, n.y);
      const t = s.terrain[ni];
      if (t === 'ocean') continue;
      const nd = d + (s.roads[ni] ? 0.2 : t === 'mountains' ? 3 : t === 'forest' || t === 'hills' ? 1.5 : 1);
      if (nd < (dist.get(ni) ?? Infinity)) { dist.set(ni, nd); prev.set(ni, cur); open.push([nd, ni]); }
    }
  }
  if (!prev.has(goal)) return null;
  const out: Point[] = [];
  for (let c = prev.get(goal)!; c !== start; c = prev.get(c)!) out.push({ x: c % s.width, y: Math.floor(c / s.width) });
  return out;
}

// ─── Castles ───────────────────────────────────────────────────────────────
// As in the original: a road first, then a small castle, then a medium, then a large one, one step a turn.
// The bigger the castle, the bigger its garrison and the farther it rides out.

export interface CastleLevel { name: string; cost: number; garrison: number; radius: number; wall: number }
export const CASTLE_LEVELS: Record<1 | 2 | 3, CastleLevel> = {
  1: { name: 'Small castle', cost: 200, garrison: 5, radius: 2, wall: 0.2 },
  2: { name: 'Medium castle', cost: 300, garrison: 8, radius: 4, wall: 0.3 },
  3: { name: 'Large castle', cost: 500, garrison: 12, radius: 6, wall: 0.4 },
};
/** Cost of the first step (road and small castle). */
export const CASTLE_COST = CASTLE_LEVELS[1].cost;

/** What the army would build here next: a new small castle, a bigger castle, or nothing. */
export function nextCastleStep(s: GameState, a: Army): { level: 1 | 2 | 3; cost: number; upgrade: boolean } | null {
  const c = castleAt(s, a.x, a.y);
  if (!c) return { level: 1, cost: CASTLE_LEVELS[1].cost + (s.roads[idx(s, a.x, a.y)] ? 0 : ROAD_COST_PER_TILE), upgrade: false };
  if (c.owner !== a.owner || c.level >= 3) return null;
  const level = (c.level + 1) as 2 | 3;
  return { level, cost: CASTLE_LEVELS[level].cost, upgrade: true };
}

export function cannotBuildCastle(s: GameState, a: Army): string | null {
  const t = s.terrain[idx(s, a.x, a.y)];
  if (t === 'ocean') return 'Castles are built on land.';
  if (settlementAt(s, a.x, a.y)) return 'Settlements have their own walls.';
  const c = castleAt(s, a.x, a.y);
  if (c && c.owner !== a.owner) return 'The castle is not yours.';
  if (c && c.level >= 3) return 'A large castle already stands here.';
  if (c && c.raised === s.turn) return 'One building step a turn: come back next month.';
  if (!c && s.castles.some((o) => Math.max(Math.abs(o.x - a.x), Math.abs(o.y - a.y)) < 3)) return 'Too close to another castle.';
  const step = nextCastleStep(s, a)!;
  if (s.players[a.owner].gold < step.cost) return `It costs ${step.cost} gold.`;
  return null;
}

/** The army spends the rest of its year on the next step: road and small castle, or a bigger castle. */
export function buildCastle(s: GameState, armyId: number): string | null {
  const a = armyById(s, armyId);
  if (!a) return 'No such army.';
  const err = cannotBuildCastle(s, a);
  if (err) return err;
  const step = nextCastleStep(s, a)!;
  s.players[a.owner].gold -= step.cost;
  s.roads[idx(s, a.x, a.y)] = 1;
  const c = castleAt(s, a.x, a.y);
  if (c) {
    c.level = step.level;
    c.raised = s.turn;
  } else {
    s.castles.push({ id: newId(s), owner: a.owner, x: a.x, y: a.y, level: 1, garrison: [], raised: s.turn });
  }
  // The new walls are manned at once.
  const castle = castleAt(s, a.x, a.y)!;
  while (castle.garrison.length < garrisonOf(s, castle)) castle.garrison.push(garrisonUnit(s, castle));
  exhaust(a);
  reveal(s, a.owner);
  return null;
}

/** Who mans a castle, in the order in which they come: every other one a bowman, and in the greater castles picked men and knights. */
const GARRISON: Record<1 | 2 | 3, UnitType[]> = {
  1: ['swordsman', 'archer', 'housecarl', 'archer', 'swordsman'],
  2: ['housecarl', 'archer', 'knight', 'archer', 'swordsman', 'archer', 'housecarl', 'swordsman'],
  3: ['knight', 'archer', 'housecarl', 'archer', 'housecarl', 'archer', 'knight', 'archer', 'housecarl', 'archer', 'knight', 'swordsman'],
};
export const garrisonUnit = (s: GameState, c: Castle): Unit => makeUnit(s, GARRISON[c.level][c.garrison.length % GARRISON[c.level].length]);

/** How many hold a castle at full strength. Those that guard independent towns have fewer or more, as the level of difficulty has it. */
export const garrisonOf = (s: GameState, c: Pick<Castle, 'level' | 'owner'>): number =>
  Math.round(CASTLE_LEVELS[c.level].garrison * (c.owner === null ? Math.min(1.25, difficultyOf(s).militia) : 1));

/** A castle's garrison mends: one more warrior each of its owner's turns. */
export function repairGarrisons(s: GameState, owner: number | null): void {
  for (const c of s.castles) if (c.owner === owner && c.breached && --c.breached <= 0) delete c.breached;
  for (const c of s.castles)
    if (c.owner === owner && !besieged(s, c) && c.garrison.length < garrisonOf(s, c)) c.garrison.push(garrisonUnit(s, c));
}

/** Wall bonus for the defenders of a castle at (x, y) against `attacker`, or 0. */
export function castleWall(s: GameState, x: number, y: number, attacker: number): number {
  const c = castleAt(s, x, y);
  if (!c || c.owner === attacker) return 0;
  const manned = c.garrison.length > 0 || armiesAt(s, x, y).some((o) => o.owner === c.owner);
  return manned && !c.breached ? CASTLE_LEVELS[c.level].wall : 0;
}

/** An army that walks into an empty enemy castle takes it. */
/** "Björn's castle", or for one that guards an independent town, "the castle of Paris". */
export function castleName(s: GameState, c: Castle): string {
  if (c.owner !== null) return `${s.players[c.owner].name}\u2019s castle`;
  const near = [...s.settlements].sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y))[0];
  return `the castle of ${near?.name ?? '…'}`;
}

export function seizeCastle(s: GameState, a: Army): Castle | null {
  const c = castleAt(s, a.x, a.y);
  if (!c || c.owner === a.owner) return null;
  if (c.garrison.length || armiesAt(s, a.x, a.y).some((o) => o.owner === c.owner)) return null;
  const prev = c.owner;
  if (prev !== null) onAttack(s, a.owner, prev, 'settlement');
  c.owner = a.owner;
  if (prev !== null) report(s, prev, `${s.players[a.owner].name} has taken your castle.`);
  reveal(s, a.owner);
  return c;
}

/** Gold for each level of a manned castle whose defenders are beaten. */
export const CASTLE_BOUNTY = 75;
/** Gold for the arms of each man of its garrison. */
export const CASTLE_ARMS = 12;

// What a modification may change (see core/mods.ts).
moddable('buildings', BUILDINGS);
