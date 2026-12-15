// Building: settlement improvements, roads between your settlements, castles in the wild.

import { extendedRules } from './quests';
import { onAttack } from './diplomacy';
import { idx, neighbors } from './grid';
import { sizeOf } from './settlement';
import type { Army, BuildingId, Castle, GameState, Point, Settlement } from './types';
import { armiesAt, armyById, castleAt, lairAt, newId, reveal, settlementAt, settlementById } from './world';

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
};

export const BUILDING_ORDER: BuildingId[] = ['palisade', 'stoneWalls', 'market', 'meadHall'];

export const ROAD_COST_PER_TILE = 6;
export const CASTLE_COST = 250;

const report = (s: GameState, player: number, msg: string) => (s.reports[player] ??= []).push(msg);

/** Why `player` cannot raise `id` in the settlement, or null if they can. */
export function cannotBuild(s: GameState, player: number, st: Settlement, id: BuildingId): string | null {
  const def = BUILDINGS[id];
  if (!extendedRules(s)) return 'Not in the Classic rules.';
  if (st.owner !== player) return 'Not your settlement.';
  if (st.built.includes(id)) return 'Already built.';
  if (def.needs && !st.built.includes(def.needs)) return `Needs a ${BUILDINGS[def.needs].name.toLowerCase()} first.`;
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

/** Cheapest land route between two settlements over explored land, avoiding existing road cost. */
export function planRoad(s: GameState, player: number, fromId: number, toId: number): Point[] | null {
  const a = settlementById(s, fromId), b = settlementById(s, toId);
  if (!a || !b || !extendedRules(s)) return null;
  const ex = s.players[player].explored;
  const start = idx(s, a.x, a.y), goal = idx(s, b.x, b.y);
  // Dijkstra over land: existing road tiles cost nothing, new ones cost 1 (mountains 3).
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
      const step = s.roads[ni] ? 0.01 : t === 'mountains' ? 3 : 1;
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

// ─── Castles ───────────────────────────────────────────────────────────────

export function cannotBuildCastle(s: GameState, a: Army): string | null {
  const t = s.terrain[idx(s, a.x, a.y)];
  if (!extendedRules(s)) return 'Not in the Classic rules.';
  if (t === 'ocean') return 'Castles are built on land.';
  if (settlementAt(s, a.x, a.y)) return 'Settlements have their own walls.';
  if (castleAt(s, a.x, a.y)) return 'A castle already stands here.';
  if (s.castles.some((c) => Math.max(Math.abs(c.x - a.x), Math.abs(c.y - a.y)) < 3)) return 'Too close to another castle.';
  if (s.players[a.owner].gold < CASTLE_COST) return `A castle costs ${CASTLE_COST} gold.`;
  return null;
}

/** The army spends the rest of its year raising a stone keep where it stands. */
export function buildCastle(s: GameState, armyId: number): string | null {
  const a = armyById(s, armyId);
  if (!a) return 'No such army.';
  const err = cannotBuildCastle(s, a);
  if (err) return err;
  s.players[a.owner].gold -= CASTLE_COST;
  s.castles.push({ id: newId(s), owner: a.owner, x: a.x, y: a.y });
  a.moves = 0;
  reveal(s, a.owner);
  return null;
}

/** Wall bonus for whoever holds the castle at (x, y), or 0. */
export function castleWall(s: GameState, x: number, y: number, defenderOwner: number | undefined): number {
  const c = castleAt(s, x, y);
  return c && defenderOwner === c.owner ? 0.3 : 0;
}

/** An army that walks into an empty enemy castle takes it. */
export function seizeCastle(s: GameState, a: Army): Castle | null {
  const c = castleAt(s, a.x, a.y);
  if (!c || c.owner === a.owner) return null;
  if (armiesAt(s, a.x, a.y).some((o) => o.owner === c.owner)) return null;
  const prev = c.owner;
  onAttack(s, a.owner, prev, 'settlement');
  c.owner = a.owner;
  report(s, prev, `${s.players[a.owner].name} has taken your castle.`);
  reveal(s, a.owner);
  return c;
}
