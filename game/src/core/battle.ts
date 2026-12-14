// Tactical battle engine. Pure rules, no rendering.
//
// A battle is a small grid. Attackers deploy on the left, defenders on the right.
// Every round the defenders act first, then the attackers. On its turn a unit may
// move one square (8 ways), strike an adjacent enemy, shoot an enemy in range and
// in sight, use a charm, wait, or flee (attackers only, from the left edge).
// Every action returns a list of events so the view can animate it.
// The same engine with AI on both sides is the "auto-resolve".

import { unitStats, type UnitStats } from './items';
import { rand } from './rng';
import type { GameState, SpellKind, TerrainId, Unit, UnitType } from './types';
import { SPELLS } from '../data/spells';
import { UNITS } from '../data/units';

export const BW = 12;
export const BH = 8;
const MAX_ROUNDS = 60;

export type Side = 0 | 1;

export interface BUnit {
  id: number;
  type: UnitType;
  side: Side;
  x: number;
  y: number;
  hp: number;
  st: UnitStats;
  range: number;
  state: 'ready' | 'done' | 'dead' | 'fled';
}

export interface Battle {
  terrain: TerrainId;
  /** Hit-chance reduction for shots at units at or behind the wall line. */
  wall: number;
  wallX: number | null;
  /** Rows where the wall has a gate: the only places to pass it (straight through). */
  gates: number[];
  /** Impassable squares (trees, rocks), as y * BW + x. */
  obstacles: number[];
  units: BUnit[];
  /** Units that did not fit on the field. They share their side's fate. */
  reserves: { id: number; side: Side }[];
  round: number;
  side: Side;
  activeId: number | null;
  /** Side controlled by the player; null = AI controls both (auto). */
  humanSide: Side | null;
  over: boolean;
  winner: Side | null;
}

export type BattleEvent =
  | { t: 'move'; id: number; x: number; y: number }
  | { t: 'melee'; id: number; target: number }
  | { t: 'shoot'; id: number; target: number }
  | { t: 'hit'; id: number; dmg: number }
  | { t: 'miss'; id: number }
  | { t: 'die'; id: number }
  | { t: 'flee'; id: number }
  | { t: 'spell'; id: number; spell: SpellKind; target: number }
  | { t: 'heal'; id: number }
  | { t: 'round'; round: number };

export type BattleAction =
  | { kind: 'move'; x: number; y: number }
  | { kind: 'melee'; target: number }
  | { kind: 'shoot'; target: number }
  | { kind: 'spell'; itemId: number; target: number }
  | { kind: 'wait' }
  | { kind: 'flee' };

export interface BattleResult {
  attackerWon: boolean;
  /** Ids of units still alive (including those that fled). */
  survivors: Set<number>;
  rounds: number;
  attackerLosses: Partial<Record<UnitType, number>>;
  defenderLosses: Partial<Record<UnitType, number>>;
}

// ─── Setup ─────────────────────────────────────────────────────────────────

export interface BattleOptions {
  terrain: TerrainId;
  wall: number;
  humanSide: Side | null;
}

export function createBattle(s: GameState, attackers: Unit[], defenders: Unit[], o: BattleOptions): Battle {
  const mk = (u: Unit, side: Side, x: number, y: number): BUnit => {
    const st = unitStats(s, u);
    return { id: u.id, type: u.type, side, x, y, hp: st.hp, st, range: UNITS[u.type].range, state: 'ready' };
  };
  const ranged = (u: Unit) => UNITS[u.type].missile > 0;
  // Melee in the front line, shooters behind it; full columns spill backwards. Centred vertically.
  const deploy = (units: Unit[], side: Side, cols: number[]) => {
    const columns: Unit[][] = cols.map(() => []);
    const place = (u: Unit, from: number) => {
      for (let c = from; c < cols.length; c++) if (columns[c].length < BH) { columns[c].push(u); return; }
      for (let c = from - 1; c >= 0; c--) if (columns[c].length < BH) { columns[c].push(u); return; }
    };
    for (const u of units.filter((x) => !ranged(x))) place(u, 0);
    for (const u of units.filter(ranged)) place(u, 1);
    return columns.flatMap((col, c) => {
      const top = Math.floor((BH - col.length) / 2);
      return col.map((u, k) => mk(u, side, cols[c], top + k));
    });
  };
  const units = [...deploy(attackers.slice(0, BH * 2), 0, [1, 0]), ...deploy(defenders.slice(0, BH * 3), 1, [9, 10, 11])];
  const reserves = [
    ...attackers.slice(BH * 2).map((u) => ({ id: u.id, side: 0 as Side })),
    ...defenders.slice(BH * 3).map((u) => ({ id: u.id, side: 1 as Side })),
  ];

  const obstacles: number[] = [];
  const count = { forest: 7, hills: 4, mountains: 6, tundra: 3, grass: 2, ocean: 0 }[o.terrain];
  for (let k = 0; k < count * 3 && obstacles.length < count; k++) {
    const x = 3 + Math.floor(rand(s) * 5), y = Math.floor(rand(s) * BH);
    const i = y * BW + x;
    if (!obstacles.includes(i)) obstacles.push(i);
  }

  const b: Battle = {
    terrain: o.terrain, wall: o.wall, wallX: o.wall > 0 ? 8 : null,
    // A palisade has one gate, stone walls two.
    gates: o.wall >= 0.3 ? [2, BH - 3] : o.wall > 0 ? [Math.floor(BH / 2)] : [],
    obstacles, units, reserves,
    round: 1, side: 1, activeId: null, humanSide: o.humanSide, over: false, winner: null,
  };
  checkEnd(b);
  if (!b.over) advance(b);
  return b;
}

// ─── Queries ───────────────────────────────────────────────────────────────

export const unitById = (b: Battle, id: number | null) => b.units.find((u) => u.id === id);
const onField = (u: BUnit) => u.state === 'ready' || u.state === 'done';
export const fighters = (b: Battle, side?: Side) => b.units.filter((u) => onField(u) && (side === undefined || u.side === side));
export const dist = (a: { x: number; y: number }, c: { x: number; y: number }) => Math.max(Math.abs(a.x - c.x), Math.abs(a.y - c.y));
export const unitAt = (b: Battle, x: number, y: number) => b.units.find((u) => onField(u) && u.x === x && u.y === y);
const inField = (x: number, y: number) => x >= 0 && y >= 0 && x < BW && y < BH;

export function isFree(b: Battle, x: number, y: number): boolean {
  return inField(x, y) && !b.obstacles.includes(y * BW + x) && !unitAt(b, x, y);
}

/** The wall stands between columns wallX and wallX + 1; it can only be passed straight through a gate. */
export function wallBlocks(b: Battle, x: number, y: number, nx: number, ny: number): boolean {
  if (b.wallX === null) return false;
  const crosses = (x <= b.wallX) !== (nx <= b.wallX);
  return crosses && !(ny === y && b.gates.includes(y));
}

export function legalMoves(b: Battle, u: BUnit): { x: number; y: number }[] {
  const out = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++)
      if ((dx || dy) && isFree(b, u.x + dx, u.y + dy) && !wallBlocks(b, u.x, u.y, u.x + dx, u.y + dy))
        out.push({ x: u.x + dx, y: u.y + dy });
  return out;
}

/** Steps from every square to the nearest square next to a foe, around obstacles and walls. */
function distanceField(b: Battle, u: BUnit, foes: BUnit[]): number[] {
  const d = new Array(BW * BH).fill(Infinity);
  const queue: number[] = [];
  for (const f of foes)
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const x = f.x + dx, y = f.y + dy;
        if (!inField(x, y) || b.obstacles.includes(y * BW + x)) continue;
        if (d[y * BW + x] !== 0) { d[y * BW + x] = 0; queue.push(y * BW + x); }
      }
  while (queue.length) {
    const i = queue.shift()!;
    const x = i % BW, y = Math.floor(i / BW);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, ni = ny * BW + nx;
        if (!inField(nx, ny) || b.obstacles.includes(ni) || d[ni] <= d[i] + 1 || wallBlocks(b, x, y, nx, ny)) continue;
        // Squares held by other units cost extra (they may move), so paths flow around them.
        const occupied = unitAt(b, nx, ny);
        const cost = occupied && occupied !== u && !foes.includes(occupied) ? 3 : 1;
        if (d[i] + cost < d[ni]) { d[ni] = d[i] + cost; queue.push(ni); }
      }
  }
  return d;
}

/** Another unit standing on the line between the two blocks the shot. */
export function lineOfSight(b: Battle, a: BUnit, t: BUnit): boolean {
  const n = dist(a, t);
  for (let k = 1; k < n; k++) {
    const x = Math.round(a.x + ((t.x - a.x) * k) / n);
    const y = Math.round(a.y + ((t.y - a.y) * k) / n);
    if (unitAt(b, x, y)) return false;
  }
  return true;
}

export const canMelee = (u: BUnit, t: BUnit) => t.side !== u.side && dist(u, t) === 1 && u.st.melee > 0;
export const canShoot = (b: Battle, u: BUnit, t: BUnit) =>
  t.side !== u.side && u.st.missile > 0 && dist(u, t) > 1 && dist(u, t) <= u.range && lineOfSight(b, u, t);
export const canFlee = (u: BUnit) => u.side === 0 && u.x === 0;

export function charmsOf(s: GameState, u: BUnit) {
  return s.items.filter((it) => it.holder === u.id && it.spell && (it.charges ?? 0) > 0);
}

export function canCast(b: Battle, s: GameState, u: BUnit, itemId: number, t: BUnit): boolean {
  const it = charmsOf(s, u).find((i) => i.id === itemId);
  if (!it?.spell) return false;
  const sp = SPELLS[it.spell];
  if (sp.target === 'ally') return t.side === u.side && t.hp < t.st.hp && dist(u, t) <= sp.range;
  return t.side !== u.side && dist(u, t) <= sp.range && (dist(u, t) === 1 || lineOfSight(b, u, t));
}

// ─── Turn order ────────────────────────────────────────────────────────────

/** Move on to the next unit that still has to act (switching sides and rounds as needed). */
function advance(b: Battle, events: BattleEvent[] = []): void {
  for (let guard = 0; guard < 4 && !b.over; guard++) {
    const next = fighters(b, b.side).find((u) => u.state === 'ready');
    if (next) { b.activeId = next.id; return; }
    if (b.side === 1) { b.side = 0; continue; }
    // End of round.
    for (const u of fighters(b)) {
      const regen = UNITS[u.type].regen ?? 0;
      if (regen && u.hp < u.st.hp) { u.hp = Math.min(u.st.hp, u.hp + regen); events.push({ t: 'heal', id: u.id }); }
      u.state = 'ready';
    }
    b.round++;
    if (b.round > MAX_ROUNDS) {
      // The attackers could not finish it: they withdraw.
      b.over = true;
      b.winner = 1;
      b.activeId = null;
      return;
    }
    events.push({ t: 'round', round: b.round });
    b.side = 1;
  }
}

function checkEnd(b: Battle): void {
  const att = fighters(b, 0).length, def = fighters(b, 1).length;
  if (att && def) return;
  b.over = true;
  b.activeId = null;
  b.winner = def === 0 && att > 0 ? 0 : 1;
}

/** The active unit may be swapped for any other unit of the same side that has not acted yet. */
export function setActive(b: Battle, id: number): boolean {
  const u = unitById(b, id);
  if (!u || u.side !== b.side || u.state !== 'ready') return false;
  b.activeId = id;
  return true;
}

// ─── Actions ───────────────────────────────────────────────────────────────

function damage(b: Battle, t: BUnit, dmg: number, ev: BattleEvent[]): void {
  t.hp -= dmg;
  ev.push({ t: 'hit', id: t.id, dmg });
  if (t.hp <= 0) {
    t.state = 'dead';
    ev.push({ t: 'die', id: t.id });
  }
}

function melee(b: Battle, s: GameState, a: BUnit, t: BUnit, ev: BattleEvent[]): void {
  ev.push({ t: 'melee', id: a.id, target: t.id });
  const chance = (atk: number, def: number) => atk / (atk + Math.max(1, def));
  // The one who strikes first gets 3 blows, the other 2 (plus magic), until one falls.
  let aStrikes = 3 + a.st.strikes, tStrikes = 2 + t.st.strikes;
  while ((aStrikes > 0 || tStrikes > 0) && onField(a) && onField(t)) {
    if (aStrikes-- > 0) {
      if (rand(s) < chance(a.st.melee, t.st.melee)) damage(b, t, 1, ev);
      else ev.push({ t: 'miss', id: t.id });
    }
    if (onField(t) && tStrikes-- > 0 && t.st.melee > 0) {
      if (rand(s) < chance(t.st.melee, a.st.melee)) damage(b, a, 1, ev);
      else ev.push({ t: 'miss', id: a.id });
    }
  }
}

function shoot(b: Battle, s: GameState, a: BUnit, t: BUnit, ev: BattleEvent[]): void {
  ev.push({ t: 'shoot', id: a.id, target: t.id });
  let p = 0.3 + a.st.missile * 0.08;
  if (b.wallX !== null && a.x < b.wallX && t.x >= b.wallX) p *= 1 - b.wall;
  if (rand(s) < p) damage(b, t, 1, ev);
  else ev.push({ t: 'miss', id: t.id });
}

function cast(b: Battle, s: GameState, a: BUnit, itemId: number, t: BUnit, ev: BattleEvent[]): void {
  const it = s.items.find((i) => i.id === itemId)!;
  const spell = it.spell!;
  it.charges = (it.charges ?? 1) - 1;
  if (it.charges <= 0) s.items = s.items.filter((i) => i !== it);
  ev.push({ t: 'spell', id: a.id, spell, target: t.id });
  if (rand(s) >= SPELLS[spell].chance) { ev.push({ t: 'miss', id: t.id }); return; }
  if (spell === 'fireball') damage(b, t, 2, ev);
  else if (spell === 'heal') { t.hp = t.st.hp; ev.push({ t: 'heal', id: t.id }); }
  else if (spell === 'fear') { t.state = 'fled'; ev.push({ t: 'flee', id: t.id }); }
}

/** Perform an action for the active unit. Returns the events, or null if it is not allowed. */
export function act(b: Battle, s: GameState, action: BattleAction): BattleEvent[] | null {
  const u = unitById(b, b.activeId);
  if (!u || b.over) return null;
  const ev: BattleEvent[] = [];
  const target = 'target' in action ? unitById(b, action.target) : undefined;
  switch (action.kind) {
    case 'move':
      if (!legalMoves(b, u).some((m) => m.x === action.x && m.y === action.y)) return null;
      u.x = action.x;
      u.y = action.y;
      ev.push({ t: 'move', id: u.id, x: u.x, y: u.y });
      break;
    case 'melee':
      if (!target || !onField(target) || !canMelee(u, target)) return null;
      melee(b, s, u, target, ev);
      break;
    case 'shoot':
      if (!target || !onField(target) || !canShoot(b, u, target)) return null;
      shoot(b, s, u, target, ev);
      break;
    case 'spell':
      if (!target || !onField(target) || !canCast(b, s, u, action.itemId, target)) return null;
      cast(b, s, u, action.itemId, target, ev);
      break;
    case 'flee':
      if (!canFlee(u)) return null;
      u.state = 'fled';
      ev.push({ t: 'flee', id: u.id });
      break;
    case 'wait':
      break;
  }
  if (u.state === 'ready') u.state = 'done';
  checkEnd(b);
  if (!b.over) advance(b, ev);
  return ev;
}

// ─── AI ────────────────────────────────────────────────────────────────────

const threat = (u: BUnit) => u.st.melee + u.st.missile + u.hp;

export function chooseAction(b: Battle, s: GameState, u: BUnit): BattleAction {
  const foes = fighters(b, u.side === 0 ? 1 : 0);
  const friends = fighters(b, u.side);
  if (!foes.length) return { kind: 'wait' };

  // Charms first: heal a badly hurt friend, otherwise blast or frighten the most dangerous foe.
  for (const it of charmsOf(s, u)) {
    const sp = SPELLS[it.spell!];
    if (sp.target === 'ally') {
      const hurt = friends.find((f) => f.hp <= f.st.hp / 2 && canCast(b, s, u, it.id, f));
      if (hurt) return { kind: 'spell', itemId: it.id, target: hurt.id };
    } else {
      const best = foes.filter((f) => canCast(b, s, u, it.id, f)).sort((p, q) => threat(q) - threat(p))[0];
      if (best && threat(best) >= 8) return { kind: 'spell', itemId: it.id, target: best.id };
    }
  }

  const adjacent = foes.filter((f) => canMelee(u, f)).sort((p, q) => p.hp - q.hp);
  // Shooters prefer to shoot; pinned shooters fight back.
  if (u.st.missile > 0) {
    const targets = foes.filter((f) => canShoot(b, u, f)).sort((p, q) => p.hp - q.hp || threat(q) - threat(p));
    if (targets.length && !adjacent.length) return { kind: 'shoot', target: targets[0].id };
  }
  if (adjacent.length) return { kind: 'melee', target: adjacent[0].id };

  const nearest = foes.reduce((best, f) => (dist(u, f) < dist(u, best) ? f : best));
  // Defenders behind walls hold their ground until the enemy comes close.
  if (u.side === 1 && b.wallX !== null && dist(u, nearest) > 2) return { kind: 'wait' };
  // Shooters advance only until something is in range.
  if (u.st.missile > 0 && dist(u, nearest) <= u.range) return { kind: 'wait' };

  // March along the shortest way round rocks, trees and walls (through the gates).
  const field = distanceField(b, u, foes);
  const here = field[u.y * BW + u.x];
  const moves = legalMoves(b, u).sort((p, q) =>
    field[p.y * BW + p.x] - field[q.y * BW + q.x] || dist(p, nearest) - dist(q, nearest));
  if (moves.length && field[moves[0].y * BW + moves[0].x] < here) return { kind: 'move', x: moves[0].x, y: moves[0].y };
  return { kind: 'wait' };
}

export const isAiTurn = (b: Battle) => !b.over && (b.humanSide === null || b.side !== b.humanSide);

/** Let the AI act once for the active unit. */
export function aiStep(b: Battle, s: GameState): BattleEvent[] {
  const u = unitById(b, b.activeId);
  if (!u) return [];
  return act(b, s, chooseAction(b, s, u)) ?? act(b, s, { kind: 'wait' }) ?? [];
}

/** Hand the battle to the AI and fight it out to the end. */
export function autoResolve(b: Battle, s: GameState): void {
  b.humanSide = null;
  for (let guard = 0; guard < 20000 && !b.over; guard++) aiStep(b, s);
}

export function battleResult(b: Battle): BattleResult {
  const losses = (side: Side) => {
    const out: Partial<Record<UnitType, number>> = {};
    for (const u of b.units) if (u.side === side && u.state === 'dead') out[u.type] = (out[u.type] ?? 0) + 1;
    return out;
  };
  return {
    attackerWon: b.winner === 0,
    survivors: new Set([
      ...b.units.filter((u) => u.state !== 'dead').map((u) => u.id),
      ...b.reserves.filter((r) => r.side === b.winner).map((r) => r.id),
    ]),
    rounds: b.round,
    attackerLosses: losses(0),
    defenderLosses: losses(1),
  };
}
