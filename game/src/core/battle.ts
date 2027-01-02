// Tactical battle engine. Pure rules, no rendering.
//
// A battle is a small grid. Attackers deploy on the left, defenders on the right.
// Every round the defenders act first, then the attackers. On its turn a unit may
// move one square (8 ways), strike an adjacent enemy, shoot an enemy in range and
// in sight, use a charm, wait, or flee from its own edge of the field. A side whose warriors come from
// a chieftain's army may sound the retreat: they all make for their edge and leave the field alive.
// Townsfolk, castle garrisons and monsters have nowhere to go and fight to the end.
// A walled place fills one column of the field with its wall. Arrows fly over it.
// Feet pass only through the gateways. Classic rules: a gateway is an open gap in the wall, held by
// the defenders' warriors; nothing needs battering. Extended rules: the gateways have gates, shut to
// the attackers until battered down: there is no other way in. Either way the defenders do not wait to be shot like ducks: when the enemy pelts them from a safe distance
// they leave the walls and close to melee.
// Every action returns a list of events so the view can animate it.
// The same engine with AI on both sides is the "auto-resolve".

import { BH, BW } from './battleSize';
import { layField, layShips, RAIL, type Field, type Inside } from './field';
import { unitStats, type UnitStats } from './items';
import { rand } from './rng';
import type { GameState, LairKind, SpellKind, TerrainId, Unit, UnitType } from './types';
import { newId } from './world';
import { isMapSpell, SPELLS } from '../data/spells';
import { RULES } from '../data/rules';
import { UNITS, type Trait } from '../data/units';

export { BH, BW };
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
  lady?: true;
  /** Rooted to the spot by magic up to and including this round, or until it is hurt. */
  bound?: number;
  /** Called up for this battle only. */
  summoned?: boolean;
  /** The master of a den, and whether its trick has been played out. */
  chief?: LairKind;
  calls?: number;
}

export interface Battle {
  terrain: TerrainId;
  /** Hit-chance reduction for shots at units at or behind the wall line. */
  wall: number;
  wallX: number | null;
  /** Rows where the wall (the whole column wallX) has a gate: the only places to pass it. */
  gates: number[];
  /** Strength left in each gate; 0 = broken open. */
  gateHp: number[];
  gateMax: number;
  /** The defenders have opened their gates and marched out. */
  sally: boolean;
  /** Extended rules: the gateways have gates that must be battered.
   * Classic: the gateways are open gaps and the wall cannot be climbed. */
  gated: boolean;
  /** Classic rules: in melee the attacker swings first and the defender hits back once, as in the original. */
  classic?: boolean;
  /** Classic: a warrior beside a foe may not step up to another one. */
  zones?: boolean;
  /** Shots the attackers have loosed at defenders on or behind the wall. */
  pelted: number;
  /** Classic: rows where defenders who marched out climbed over their own wall. The ladder stays, and from
   * then on either side may cross the wall there. */
  ladders?: number[];
  /** Impassable squares (trees, rocks), as y * BW + x. */
  obstacles: number[];
  /** Streams and thin ice: impassable too. See core/field.ts for these. */
  water?: number[];
  fords?: number[];
  high?: number[];
  cover?: number[];
  cliffs?: number[];
  bridge?: number;
  /** Two ships lying side by side: the rows where a boarding plank joins them. */
  planks?: number[];
  units: BUnit[];
  /** Units that may leave the field (they belong to a chieftain's army). Unset: all the attackers. */
  mobile?: number[];
  /** A side has sounded the retreat: its mobile warriors make for their edge. */
  retreat?: [boolean, boolean];
  /** Fought in the market square, a hall, a cloister or a den. */
  inside?: Inside;
  den?: LairKind;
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
  | { t: 'melee'; id: number; target: number; back?: boolean }
  | { t: 'shoot'; id: number; target: number }
  | { t: 'hit'; id: number; dmg: number }
  | { t: 'miss'; id: number }
  | { t: 'die'; id: number }
  | { t: 'flee'; id: number }
  | { t: 'spell'; id: number; spell: SpellKind; target: number }
  | { t: 'heal'; id: number }
  | { t: 'bound'; id: number }
  /** A creature called up for this battle has come down onto the field. */
  | { t: 'arrive'; id: number; /** Out of the dark of a den, and not out of the sky. */ dark?: true }
  | { t: 'bash'; id: number; y: number }
  | { t: 'gate'; y: number; hp: number }
  | { t: 'breach'; y: number }
  | { t: 'sally' }
  | { t: 'retreat'; side: Side }
  /** A defender climbs over his own wall and leaves a ladder standing there. */
  | { t: 'ladder'; y: number }
  | { t: 'round'; round: number };

export type BattleAction =
  | { kind: 'move'; x: number; y: number }
  | { kind: 'melee'; target: number }
  | { kind: 'shoot'; target: number }
  | { kind: 'spell'; itemId: number; target: number }
  | { kind: 'bash'; y: number }
  | { kind: 'wait' }
  | { kind: 'flee' }
  | { kind: 'retreat' };

export interface BattleResult {
  attackerWon: boolean;
  /** Ids of units still alive (including those that fled). */
  survivors: Set<number>;
  /** Hit points each surviving warrior on the field has lost (reserves fought nobody). */
  wounds?: Map<number, number>;
  rounds: number;
  attackerLosses: Partial<Record<UnitType, number>>;
  defenderLosses: Partial<Record<UnitType, number>>;
  /** Which sides sounded the retreat. */
  retreated?: [boolean, boolean];
  /** What is left of the gates. */
  gateHp?: number[];
}

// ─── Setup ─────────────────────────────────────────────────────────────────

export interface BattleOptions {
  terrain: TerrainId;
  wall: number;
  humanSide: Side | null;
  /** Gates that shut, and ladders (Extended rules); without them the gateways are open gaps. */
  gates?: boolean;
  /** Ids of the units that may leave the field. Default: all the attackers. */
  mobile?: number[];
  /** A river runs here, or a road. */
  river?: boolean;
  road?: boolean;
  /** Crew against crew at sea, each on the deck of its own ship. */
  ships?: boolean;
  /** Fought inside a place whose walls are already lost. */
  inside?: Inside;
  /** Whose den it is, for the look of it. */
  den?: LairKind;
  /** Gates battered in an earlier assault. */
  gateHp?: number[];
  /** What a shrine in the den gave the attackers (core/dens.ts), and whether its master still sleeps. */
  bless?: 'strong' | 'tough';
  asleep?: boolean;
}

/** So many rounds a sleeping master does not stir, unless it is hurt. */
const SLEEP = 2;

export function createBattle(s: GameState, attackers: Unit[], defenders: Unit[], o: BattleOptions): Battle {
  const mk = (u: Unit, side: Side, x: number, y: number): BUnit => {
    const st = unitStats(s, u);
    if (side === 0 && o.bless === 'strong') st.melee++;
    if (side === 0 && o.bless === 'tough') st.hp++;
    const asleep = o.asleep && u.chief && side === 1;
    // Wounds from an earlier battle this turn have not healed yet.
    return { id: u.id, type: u.type, side, x, y, hp: Math.max(1, st.hp - (u.wounds ?? 0)), st, range: UNITS[u.type].range, state: asleep ? 'done' : 'ready', ...(asleep && { bound: SLEEP }), ...(u.lady && { lady: u.lady }), ...(u.chief && { chief: u.chief }) };
  };
  const ranged = (u: Unit) => UNITS[u.type].missile > 0;
  const field: Field = o.ships
    ? layShips(() => rand(s))
    : layField(() => rand(s), { terrain: o.terrain, walled: o.wall > 0, river: o.river, road: o.road, inside: o.inside, footing: o.gates !== false });
  // Where the lines draw up. On a ship there are three ranks, and no standing beyond the narrow prow and stern.
  const lines = [o.ships ? [2, 1, 0] : [1, 0], [9, 10, 11]];
  const rows = (x: number) => Array.from({ length: BH }, (_, y) => y).filter((y) => !o.ships || !field.water.includes(y * BW + x));
  const [roomA, roomD] = lines.map((cols) => cols.reduce((n, x) => n + rows(x).length, 0));
  // Melee in the front line, shooters behind it; full columns spill backwards. Centred vertically.
  const deploy = (units: Unit[], side: Side, cols: number[]) => {
    const columns: Unit[][] = cols.map(() => []);
    const place = (u: Unit, from: number) => {
      for (let c = from; c < cols.length; c++) if (columns[c].length < rows(cols[c]).length) { columns[c].push(u); return; }
      for (let c = from - 1; c >= 0; c--) if (columns[c].length < rows(cols[c]).length) { columns[c].push(u); return; }
    };
    for (const u of units.filter((x) => !ranged(x))) place(u, 0);
    for (const u of units.filter(ranged)) place(u, 1);
    return columns.flatMap((col, c) => {
      const open = rows(cols[c]), top = Math.floor((open.length - col.length) / 2);
      return col.map((u, k) => mk(u, side, cols[c], open[top + k]));
    });
  };
  const units = [...deploy(attackers.slice(0, roomA), 0, lines[0]), ...deploy(defenders.slice(0, roomD), 1, lines[1])];
  const reserves = [
    ...attackers.slice(roomA).map((u) => ({ id: u.id, side: 0 as Side })),
    ...defenders.slice(roomD).map((u) => ({ id: u.id, side: 1 as Side })),
  ];

  // A palisade has one gateway, stone walls two. Only in Extended do they have gates that shut.
  const gated = o.gates !== false && o.wall > 0;
  const gates = o.wall <= 0 ? [] : o.wall >= 0.3 ? [2, BH - 3] : [Math.floor(BH / 2)];
  const gateMax = o.wall >= 0.4 ? 12 : o.wall >= 0.3 ? 9 : 5;
  const b: Battle = {
    terrain: o.terrain, wall: o.wall, wallX: o.wall > 0 ? 8 : null,
    gates, gateHp: gates.map((_, i) => Math.min(gateMax, o.gateHp?.[i] ?? gateMax)), gateMax, sally: false, gated, classic: o.gates === false, ...(RULES.zones && { zones: true }), pelted: 0,
    ...field, ...(o.inside && { inside: o.inside }), ...(o.inside === 'den' && o.den && { den: o.den }), units, reserves,
    round: 1, side: 1, activeId: null, humanSide: o.humanSide, over: false, winner: null,
    mobile: (o.mobile ?? attackers.map((u) => u.id)).filter((id) => RULES.defendersRun || attackers.some((u) => u.id === id)), retreat: [false, false],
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
/** Trees, rocks, water: nobody stands here. */
export const barredSquare = (b: Battle, x: number, y: number) => b.obstacles.includes(y * BW + x) || !!b.water?.includes(y * BW + x);
export const onHigh = (b: Battle, u: { x: number; y: number }) => !!b.high?.includes(u.y * BW + u.x);
export const inCover = (b: Battle, u: { x: number; y: number }) => !!b.cover?.includes(u.y * BW + u.x);
/** Standing above the other: worth a point in blows and shots. */
const above = (b: Battle, u: BUnit, foe: BUnit) => (onHigh(b, u) && !onHigh(b, foe) ? 1 : 0);
const has = (b: Battle, u: BUnit, t: Trait) => !b.classic && !!UNITS[u.type].traits?.includes(t);
const armourOf = (b: Battle, u: BUnit) => (b.classic ? 0 : UNITS[u.type].armour ?? 0);
/** Extended: some fight better in the open, others at walls and in narrow places. */
export const ground = (b: Battle, u: BUnit): number => (has(b, u, b.wallX !== null || b.inside ? 'walls' : 'field') ? 1 : 0);
/** How much less often arrows find those in the undergrowth. */
export const COVER = 0.25;

export function isFree(b: Battle, x: number, y: number): boolean {
  return inField(x, y) && !barredSquare(b, x, y) && !unitAt(b, x, y);
}

/** A square of wall, not a gateway. */
export const isWallSquare = (b: Battle, x: number, y: number) => b.wallX === x && !b.gates.includes(y);
/** A gate still standing (shut to the attackers). Classic gateways are open gaps and never shut. */
export const gateShut = (b: Battle, y: number) => { const i = b.gates.indexOf(y); return b.gated && i >= 0 && b.gateHp[i] > 0; };
/** Classic: once the defenders march out, a warrior of theirs may climb over the wall from inside. */
export const canClimbOut = (b: Battle, u: BUnit, x: number, y: number) =>
  !!b.classic && b.sally && u.side === 1 && u.x > (b.wallX ?? BW) && isWallSquare(b, x, y);
/** A ladder left standing against the wall: open to both sides. */
const laddered = (b: Battle, y: number) => !!b.ladders?.includes(y);

/** The wall fills column wallX; a side may step onto it only at a gateway that is open to it, or by ladder. */
export function wallBlocks(b: Battle, side: Side, nx: number, ny: number, u?: BUnit): boolean {
  if (b.wallX === null || nx !== b.wallX) return false;
  if (!b.gates.includes(ny)) return !(laddered(b, ny) || (u && canClimbOut(b, u, nx, ny)));
  return side === 0 && gateShut(b, ny);
}

const overSea = (b: Battle, x: number) => !!b.planks && x > RAIL && x < BW - 1 - RAIL;
/** A wall is crossed straight, through its gateway or up a ladder: nobody cuts across its corners.
 * The same goes for a plank between two ships. */
const cutsWall = (b: Battle, x: number, y: number, nx: number, ny: number) =>
  y !== ny && ((b.wallX !== null && (x === b.wallX || nx === b.wallX)) || overSea(b, x) || overSea(b, nx));

/** Would this step take a warrior who has a foe beside him up to another one? */
function pinned(b: Battle, u: BUnit, x: number, y: number): boolean {
  if (!b.zones) return false;
  const foes = fighters(b, u.side === 0 ? 1 : 0);
  return foes.some((f) => dist(f, u) === 1) && foes.some((f) => dist(f, u) > 1 && dist(f, { x, y }) === 1);
}

export function legalMoves(b: Battle, u: BUnit): { x: number; y: number }[] {
  const out = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++)
      if ((dx || dy) && isFree(b, u.x + dx, u.y + dy) && !wallBlocks(b, u.side, u.x + dx, u.y + dy, u) && !cutsWall(b, u.x, u.y, u.x + dx, u.y + dy) && !pinned(b, u, u.x + dx, u.y + dy))
        out.push({ x: u.x + dx, y: u.y + dy });
  return out;
}

/** An attacker next to a shut gate may batter it. */
export const canBash = (b: Battle, u: BUnit, y: number) =>
  u.side === 0 && b.wallX !== null && gateShut(b, y) && u.st.melee > 0 && dist(u, { x: b.wallX, y }) === 1;

/** Steps from every square to the nearest square next to a foe, around obstacles and walls. */
function distanceField(b: Battle, u: BUnit, foes: BUnit[]): number[] {
  const d = new Array(BW * BH).fill(Infinity);
  const queue: number[] = [];
  // Classic defenders who have marched out may go over their own wall, but prefer the gateways and the
  // ladders already standing: every new ladder is a way in for the foe.
  const over = !!b.classic && b.sally && u.side === 1;
  const barred = (x: number, y: number) => isWallSquare(b, x, y) && !over && !laddered(b, y);
  const climbCost = (x: number, y: number) => (over && isWallSquare(b, x, y) && !laddered(b, y) ? 1 : 0);
  for (const f of foes)
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const x = f.x + dx, y = f.y + dy;
        if (!inField(x, y) || barredSquare(b, x, y) || barred(x, y)) continue;
        const start = wallBlocks(b, u.side, x, y) ? 4 : 0;
        if (d[y * BW + x] > start) { d[y * BW + x] = start; queue.push(y * BW + x); }
      }
  while (queue.length) {
    const i = queue.shift()!;
    const x = i % BW, y = Math.floor(i / BW);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, ni = ny * BW + nx;
        if (!inField(nx, ny) || barredSquare(b, nx, ny) || d[ni] <= d[i] + 1 || barred(nx, ny) || cutsWall(b, x, y, nx, ny)) continue;
        // Squares held by other units cost extra (they may move), so paths flow around them.
        // A shut gate can be battered down, which takes a while.
        const occupied = unitAt(b, nx, ny);
        const cost = (occupied && occupied !== u && !foes.includes(occupied) ? 3 : 1) + (wallBlocks(b, u.side, nx, ny) ? 4 : 0) + climbCost(nx, ny);
        if (d[i] + cost < d[ni]) { d[ni] = d[i] + cost; queue.push(ni); }
      }
  }
  return d;
}

/**
 * Shooters loose over the heads of their own side, but the target's comrades standing on the
 * line between cover it: a front rank shields the second line behind it.
 */
export function lineOfSight(b: Battle, a: BUnit, t: BUnit): boolean {
  // A wizard's bolt bends around anyone in the way.
  if (UNITS[a.type].magic) return true;
  const n = dist(a, t);
  for (let k = 1; k < n; k++) {
    const x = Math.round(a.x + ((t.x - a.x) * k) / n);
    const y = Math.round(a.y + ((t.y - a.y) * k) / n);
    const o = unitAt(b, x, y);
    if (o && o.side !== a.side) return false;
  }
  return true;
}

export const canMelee = (u: BUnit, t: BUnit) => t.side !== u.side && dist(u, t) === 1 && u.st.melee > 0;
export const canShoot = (b: Battle, u: BUnit, t: BUnit) =>
  t.side !== u.side && u.st.missile > 0 && dist(u, t) > 1 && dist(u, t) <= u.range && lineOfSight(b, u, t);
/** May this unit leave the field at all? */
export const isMobile = (b: Battle, u: BUnit) => (b.mobile ? b.mobile.includes(u.id) : u.side === 0);
/** Its own edge: the left for attackers, the right for defenders. */
const edgeX = (side: Side) => (side === 0 ? 0 : BW - 1);
export const canFlee = (b: Battle, u: BUnit) => isMobile(b, u) && u.x === edgeX(u.side);
/** Can this side still sound the retreat? */
export const canRetreat = (b: Battle, side: Side) => !b.retreat?.[side] && fighters(b, side).some((u) => isMobile(b, u));
export const retreating = (b: Battle, side: Side) => !!b.retreat?.[side];

/** Rooted to the spot by magic. */
export const isBound = (b: Battle, u: BUnit): boolean => u.bound !== undefined && u.bound >= b.round;

/** Where something called up by `u` would come down: the free square nearest the foe, on a field with room for it. */
function landing(b: Battle, u: BUnit): { x: number; y: number } | null {
  if (fighters(b, u.side).length >= BH * 2) return null;
  const spots = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = u.x + dx, y = u.y + dy;
    // Not onto the wall, nor over it: it lands on the caller's side.
    if ((dx || dy) && isFree(b, x, y) && (b.wallX === null || (x !== b.wallX && (x < b.wallX) === (u.x < b.wallX)))) spots.push({ x, y });
  }
  return spots.sort((p, q) => ahead(u.side, q.x) - ahead(u.side, p.x))[0] ?? null;
}

export function charmsOf(s: GameState, u: BUnit) {
  return s.items.filter((it) => it.holder === u.id && it.spell && !isMapSpell(it.spell) && (it.charges ?? 0) > 0);
}

export function canCast(b: Battle, s: GameState, u: BUnit, itemId: number, t: BUnit): boolean {
  const it = charmsOf(s, u).find((i) => i.id === itemId);
  if (!it?.spell) return false;
  const sp = SPELLS[it.spell];
  if (sp.target === 'self') return t === u && landing(b, u) !== null;
  if (it.spell === 'bind' && isBound(b, t)) return false;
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
    // Those who know healing see to the worst wound near them.
    for (const h of fighters(b)) if (has(b, h, 'mends')) {
      const t = fighters(b, h.side).filter((u) => u.hp < u.st.hp && dist(h, u) <= 2).sort((p, q) => (q.st.hp - q.hp) - (p.st.hp - p.hp))[0];
      if (t) { t.hp++; events.push({ t: 'heal', id: t.id }); }
    }
    // A mending rune heals everyone on its side a little, every other round.
    if (b.round % 2 === 0) for (const side of [0, 1] as Side[]) {
      const us = fighters(b, side);
      if (us.some((u) => u.st.mend)) for (const u of us) if (u.hp < u.st.hp) { u.hp++; events.push({ t: 'heal', id: u.id }); }
    }
    b.round++;
    for (const u of fighters(b)) if (isBound(b, u)) u.state = 'done';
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
  delete t.bound;
  ev.push({ t: 'hit', id: t.id, dmg });
  if (t.hp <= 0) {
    t.state = 'dead';
    ev.push({ t: 'die', id: t.id });
  }
}

function melee(b: Battle, s: GameState, a: BUnit, t: BUnit, ev: BattleEvent[]): void {
  ev.push({ t: 'melee', id: a.id, target: t.id });
  const chance = (atk: number, def: number, of: BUnit) => atk / (atk + Math.max(1, def) + armourOf(b, of) * 0.5);
  // Who shoots for a living is no great hand with a knife.
  const blows = (u: BUnit) => (has(b, u, 'bowman') ? 2 : 3) + u.st.strikes;
  // Defenders fighting from the gate or behind the wall have the better footing.
  const footing = (u: BUnit) => (b.wallX !== null && u.side === 1 && u.x >= b.wallX && !b.sally ? 1 : 0);
  // A weapon made for one kind of foe bites deeper into it.
  const bane = (u: BUnit, foe: BUnit) => { const k = UNITS[foe.type].kin; return (k && u.st.bane?.[k]) || 0; };
  const am = a.st.melee + footing(a) + bane(a, t) + above(b, a, t) + ground(b, a), tm = t.st.melee + footing(t) + bane(t, a) + above(b, t, a) + ground(b, t);
  // One who is rooted to the spot does not strike back.
  const helpless = isBound(b, t);
  // Both get 3 blows (plus magic); the one who attacks strikes first, until one falls.
  if (b.classic) {
    // The original: the attacker makes its three swings, then a survivor hits back once, with two.
    for (let k = 3 + a.st.strikes; k > 0 && onField(t); k--) {
      if (rand(s) < chance(am, tm, t)) damage(b, t, 1, ev);
      else ev.push({ t: 'miss', id: t.id });
    }
    if (!onField(t) || !onField(a) || t.st.melee <= 0 || helpless) return;
    ev.push({ t: 'melee', id: t.id, target: a.id, back: true });
    for (let k = 2 + t.st.strikes; k > 0 && onField(a); k--) {
      if (rand(s) < chance(tm, am, a)) damage(b, a, 1, ev);
      else ev.push({ t: 'miss', id: a.id });
    }
    return;
  }
  let aStrikes = blows(a), tStrikes = helpless ? 0 : blows(t);
  while ((aStrikes > 0 || tStrikes > 0) && onField(a) && onField(t)) {
    if (aStrikes-- > 0) {
      if (rand(s) < chance(am, tm, t)) damage(b, t, 1, ev);
      else ev.push({ t: 'miss', id: t.id });
    }
    if (onField(t) && tStrikes-- > 0 && t.st.melee > 0) {
      if (rand(s) < chance(tm, am, a)) damage(b, a, 1, ev);
      else ev.push({ t: 'miss', id: a.id });
    }
  }
}

function shoot(b: Battle, s: GameState, a: BUnit, t: BUnit, ev: BattleEvent[]): void {
  ev.push({ t: 'shoot', id: a.id, target: t.id });
  let p = RULES.aim[0] + (a.st.missile + above(b, a, t)) * RULES.aim[1];
  if (inCover(b, t) && dist(a, t) > 1 && !UNITS[a.type].magic) p *= 1 - COVER;
  // Walls turn arrows, not sorcery.
  if (b.wallX !== null && a.x < b.wallX && t.x >= b.wallX && !UNITS[a.type].magic) p *= 1 - b.wall;
  if (UNITS[a.type].magic) { if (has(b, t, 'ward')) p *= 0.5; }
  else p *= (1 - 0.1 * armourOf(b, t)) * (has(b, t, 'shield') ? 0.75 : 1);
  if (a.side === 0 && b.wallX !== null && t.x >= b.wallX && !b.sally) b.pelted++;
  if (rand(s) < p) damage(b, t, 1, ev);
  else ev.push({ t: 'miss', id: t.id });
}

function bash(b: Battle, s: GameState, a: BUnit, y: number, ev: BattleEvent[]): void {
  const i = b.gates.indexOf(y);
  ev.push({ t: 'bash', id: a.id, y });
  let blows = 2 + a.st.strikes;
  while (blows-- > 0 && b.gateHp[i] > 0) if (rand(s) < a.st.melee / (a.st.melee + 3)) b.gateHp[i]--;
  ev.push({ t: 'gate', y, hp: b.gateHp[i] });
  if (b.gateHp[i] <= 0) ev.push({ t: 'breach', y });
}

function cast(b: Battle, s: GameState, a: BUnit, itemId: number, t: BUnit, ev: BattleEvent[]): void {
  const it = s.items.find((i) => i.id === itemId)!;
  const spell = it.spell!;
  it.charges = (it.charges ?? 1) - 1;
  if (it.charges <= 0) s.items = s.items.filter((i) => i !== it);
  ev.push({ t: 'spell', id: a.id, spell, target: t.id });
  if (rand(s) >= SPELLS[spell].chance * (t.side !== a.side && has(b, t, 'ward') ? 0.5 : 1)) { ev.push({ t: 'miss', id: t.id }); return; }
  if (spell === 'fireball') damage(b, t, 2, ev);
  else if (spell === 'heal') { t.hp = t.st.hp; ev.push({ t: 'heal', id: t.id }); }
  else if (spell === 'fear') { t.state = 'fled'; ev.push({ t: 'flee', id: t.id }); }
  else if (spell === 'bind') { t.bound = b.round + 2; t.state = 'done'; ev.push({ t: 'bound', id: t.id }); }
  else if (spell === 'summon') {
    const at = landing(b, a)!, d: Unit = { id: newId(s), type: 'drake', hp: UNITS.drake.hp };
    b.units.push({ id: d.id, type: d.type, side: a.side, ...at, hp: d.hp, st: unitStats(s, d), range: 0, state: 'done', summoned: true });
    (b.mobile ??= b.units.filter((u) => u.side === 0).map((u) => u.id)).push(d.id);
    ev.push({ t: 'arrive', id: d.id });
  }
}

/** What the masters of dens do at the end of a round: one calls its pack, one raises the dead, one closes wounds. (The fourth only breathes fire.) */
function masters(b: Battle, s: GameState, ev: BattleEvent[]): void {
  for (const u of fighters(b)) {
    if (!u.chief || isBound(b, u)) continue;
    const comes = (type: UnitType, at: { x: number; y: number } | null) => {
      if (!at) return;
      const d: Unit = { id: newId(s), type, hp: UNITS[type].hp };
      b.units.push({ id: d.id, type, side: u.side, x: at.x, y: at.y, hp: d.hp, st: unitStats(s, d), range: UNITS[type].range, state: 'ready', summoned: true });
      u.calls = (u.calls ?? 0) + 1;
      ev.push({ t: 'arrive', id: d.id, dark: true });
    };
    if (u.chief === 'wolves' && (u.calls ?? 0) < 2 && b.round % 2 === 1) comes('wolf', landing(b, u));
    if (u.chief === 'barrow' && !u.calls) {
      const grave = b.units.find((o) => o.side === u.side && o.state === 'dead' && !o.summoned && isFree(b, o.x, o.y));
      if (grave) comes(grave.type, grave);
    }
    if (u.chief === 'trollDen') for (const o of fighters(b, u.side)) if (o.hp < o.st.hp && dist(o, u) <= 2) { o.hp++; ev.push({ t: 'heal', id: o.id }); }
  }
}

/** Perform an action for the active unit. Returns the events, or null if it is not allowed. */
export function act(b: Battle, s: GameState, action: BattleAction): BattleEvent[] | null {
  const u = unitById(b, b.activeId);
  if (!u || b.over) return null;
  const ev: BattleEvent[] = [], round = b.round;
  const target = 'target' in action ? unitById(b, action.target) : undefined;
  switch (action.kind) {
    case 'move':
      if (!legalMoves(b, u).some((m) => m.x === action.x && m.y === action.y)) return null;
      if (canClimbOut(b, u, action.x, action.y) && !laddered(b, action.y)) {
        (b.ladders ??= []).push(action.y);
        ev.push({ t: 'ladder', y: action.y });
      }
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
    case 'bash':
      if (!canBash(b, u, action.y)) return null;
      bash(b, s, u, action.y, ev);
      break;
    case 'flee':
      if (!canFlee(b, u)) return null;
      u.state = 'fled';
      ev.push({ t: 'flee', id: u.id });
      break;
    case 'retreat': {
      if (!canRetreat(b, u.side)) return null;
      (b.retreat ??= [false, false])[u.side] = true;
      ev.push({ t: 'retreat', side: u.side });
      // The one who gave the order is the first to go, if it can.
      if (!isMobile(b, u)) return [...ev, ...(act(b, s, chooseAction(b, s, u)) ?? act(b, s, { kind: 'wait' }) ?? [])];
      return [...ev, ...(act(b, s, retreatAction(b, u)) ?? act(b, s, { kind: 'wait' }) ?? [])];
    }
    case 'wait':
      break;
  }
  if (u.state === 'ready') u.state = 'done';
  checkEnd(b);
  if (!b.over) advance(b, ev);
  if (!b.over && b.round > round) masters(b, s, ev);
  return ev;
}

// ─── AI ────────────────────────────────────────────────────────────────────

const might = (us: BUnit[]) => us.reduce((n, u) => n + (u.st.melee + u.st.missile) * u.hp, 0);
const threat = (u: BUnit) => u.st.melee + u.st.missile + u.hp;

/** Steps from every square to a side's own edge, round obstacles and through the gateways open to it. */
function wayOut(b: Battle, side: Side): number[] {
  const d = new Array(BW * BH).fill(Infinity);
  const queue: number[] = [];
  for (let y = 0; y < BH; y++) if (!barredSquare(b, edgeX(side), y)) { d[y * BW + edgeX(side)] = 0; queue.push(y * BW + edgeX(side)); }
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q], x = i % BW, y = Math.floor(i / BW);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, ni = ny * BW + nx;
        if (!inField(nx, ny) || d[ni] < Infinity || barredSquare(b, nx, ny) || wallBlocks(b, side, nx, ny) || cutsWall(b, x, y, nx, ny)) continue;
        d[ni] = d[i] + 1;
        queue.push(ni);
      }
  }
  return d;
}

/** A retreating warrior: off the field if at its edge, else a step towards it; cornered, it fights. */
function retreatAction(b: Battle, u: BUnit): BattleAction {
  if (canFlee(b, u)) return { kind: 'flee' };
  const out = wayOut(b, u.side), far = (p: { x: number; y: number }) => out[p.y * BW + p.x];
  const moves = legalMoves(b, u).sort((p, q) => (far(p) < far(q) ? -1 : far(p) > far(q) ? 1 : 0));
  if (moves.length && far(moves[0]) < far(u)) return { kind: 'move', x: moves[0].x, y: moves[0].y };
  const foe = fighters(b, u.side === 0 ? 1 : 0).filter((f) => canMelee(u, f)).sort((p, q) => p.hp - q.hp)[0];
  if (foe) return { kind: 'melee', target: foe.id };
  // Sideways, if the way straight back is blocked.
  if (moves.length && far(u) < Infinity && far(moves[0]) === far(u)) return { kind: 'move', x: moves[0].x, y: moves[0].y };
  return { kind: 'wait' };
}

const bowmen = (us: BUnit[]) => us.filter((u) => u.st.missile > 0).length;

/** With more bowmen than the foe, the warriors need not rush in: they screen the bowmen (see screen) and let
 * the arrows do the work, closing only with those who come to them. Never with equal bows (both would stand and stare), and
 * not for ever: from round 10 they go in regardless. Behind walls the defenders have their own rules. */
function holdBack(b: Battle, u: BUnit): boolean {
  if (u.st.missile > 0 || b.round >= 10) return false;
  if (u.side === 1 && b.wallX !== null) return false;
  const mine = fighters(b, u.side), theirs = fighters(b, u.side === 0 ? 1 : 0);
  if (bowmen(mine) <= bowmen(theirs)) return false;
  // Arrows must actually be flying: some bowman of ours has a mark, or is still walking into range.
  return mine.some((m) => m.st.missile > 0);
}

/** How far a square lies towards the foe. */
const ahead = (side: Side, x: number) => (side === 0 ? x : BW - 1 - x);
/** Before a wall held against them, the attackers' front rank stops two squares short; on a ship it stops at the rail. */
const lineLimit = (b: Battle, side: Side) => (b.planks ? RAIL : side === 0 && b.wallX !== null && !b.sally ? b.wallX - 2 : BW - 1);

/** Would this step take a bowman level with, or past, the foremost of his own warriors? He waits for them. */
function outrunsScreen(b: Battle, u: BUnit, x: number): boolean {
  if (b.round >= 10) return false;
  const warriors = fighters(b, u.side).filter((f) => f.st.missile === 0);
  if (!warriors.length) return false;
  const front = Math.max(...warriors.map((f) => ahead(u.side, f.x)));
  // The warriors have gone as far as they will: bowmen still out of range must find their own way.
  if (front >= lineLimit(b, u.side)) return false;
  return ahead(u.side, x) >= front && ahead(u.side, x) > ahead(u.side, u.x);
}

/** The shield line: warriors keep a step ahead of their bowmen, each before one of them, and lead the way
 * until the foe is in range. Then they stand, and let the foe come to them and take the first blow. */
function screen(b: Battle, u: BUnit, foes: BUnit[]): BattleAction {
  const mine = fighters(b, u.side);
  const bows = mine.filter((f) => f.st.missile > 0);
  // Someone has got through to the bowmen: at him.
  const through = foes.filter((f) => bows.some((a) => dist(a, f) === 1));
  if (through.length) {
    const field = distanceField(b, u, through);
    const step = legalMoves(b, u).sort((p, q) => field[p.y * BW + p.x] - field[q.y * BW + q.x])[0];
    if (step && field[step.y * BW + step.x] < field[u.y * BW + u.x]) return { kind: 'move', x: step.x, y: step.y };
  }
  const lead = Math.max(...bows.map((a) => ahead(u.side, a.x)));
  const inRange = bows.some((a) => foes.some((f) => dist(a, f) <= a.range));
  const front = Math.min(lead + (inRange ? 1 : 2), lineLimit(b, u.side));
  const x = u.side === 0 ? front : BW - 1 - front;
  // Places in the line: before each bowman first, the foremost bowmen before the others, then beside them.
  const rows = [...bows].sort((p, q) => ahead(u.side, q.x) - ahead(u.side, p.x)).map((a) => a.y);
  const places = [...new Set([...rows, ...rows.flatMap((y) => [y - 1, y + 1]), ...Array.from({ length: BH }, (_, y) => y)])]
    .filter((y) => inField(x, y) && !barredSquare(b, x, y));
  const warriors = mine.filter((f) => f.st.missile === 0);
  const taken = places.slice(0, warriors.length);
  let post: number | undefined;
  for (const w of warriors) {
    const y = taken.reduce<number | undefined>((best, p) => (best === undefined || Math.abs(p - w.y) < Math.abs(best - w.y) ? p : best), undefined);
    if (w === u) { post = y; break; }
    if (y !== undefined) taken.splice(taken.indexOf(y), 1);
  }
  if (post === undefined) return { kind: 'wait' };
  const far = (p: { x: number; y: number }) => Math.max(0, front - ahead(u.side, p.x)) * 2 + Math.abs(p.y - post);
  // Not into the arms of a foe who can strike: whoever steps up gives the other the first blow.
  const step = legalMoves(b, u)
    .filter((m) => ahead(u.side, m.x) <= Math.max(front, ahead(u.side, u.x)) && !foes.some((f) => f.st.missile === 0 && dist(m, f) === 1))
    .sort((p, q) => far(p) - far(q))[0];
  return step && far(step) < far(u) ? { kind: 'move', x: step.x, y: step.y } : { kind: 'wait' };
}

/** An AI side sounds the retreat when the day is plainly lost and its warriors can still get away. */
function shouldRetreat(b: Battle, side: Side): boolean {
  if (!canRetreat(b, side) || b.round < 2) return false;
  const mine = fighters(b, side), theirs = fighters(b, side === 0 ? 1 : 0);
  if (!theirs.length) return false;
  const started = b.units.filter((u) => u.side === side).length;
  const lost = b.units.filter((u) => u.side === side && u.state === 'dead').length;
  return lost * 2 >= started && might(mine) < might(theirs) * 0.35;
}

export function chooseAction(b: Battle, s: GameState, u: BUnit): BattleAction {
  const foes = fighters(b, u.side === 0 ? 1 : 0);
  const friends = fighters(b, u.side);
  if (!foes.length) return { kind: 'wait' };
  if (b.retreat?.[u.side] && isMobile(b, u)) return retreatAction(b, u);

  // Charms first: heal a badly hurt friend, otherwise blast or frighten the most dangerous foe.
  for (const it of charmsOf(s, u)) {
    const sp = SPELLS[it.spell!];
    if (sp.target === 'self') {
      // When the fight is worth it.
      if (might(foes) > might(friends) * 0.5 && canCast(b, s, u, it.id, u)) return { kind: 'spell', itemId: it.id, target: u.id };
    } else if (sp.target === 'ally') {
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
  if (holdBack(b, u)) return screen(b, u, foes);
  // Defenders behind walls man them, unless they have decided to march out.
  if (u.side === 1 && b.wallX !== null && !b.sally) return holdTheWall(b, u);
  // Shooters advance only until something is in range.
  if (u.st.missile > 0 && dist(u, nearest) <= u.range) return { kind: 'wait' };

  // March along the shortest way round rocks, trees and walls (through the gates).
  const field = distanceField(b, u, foes);
  const here = field[u.y * BW + u.x];
  // A shut gate on the way: batter it down.
  for (const y of b.gates) if (canBash(b, u, y) && field[y * BW + b.wallX!] < here) return { kind: 'bash', y };
  const moves = legalMoves(b, u).filter((m) => u.st.missile === 0 || !outrunsScreen(b, u, m.x)).sort((p, q) =>
    field[p.y * BW + p.x] - field[q.y * BW + q.x] || Number(onHigh(b, q)) - Number(onHigh(b, p)) || Number(inCover(b, q)) - Number(inCover(b, p)) || dist(p, nearest) - dist(q, nearest));
  if (moves.length && field[moves[0].y * BW + moves[0].x] < here) return { kind: 'move', x: moves[0].x, y: moves[0].y };
  return { kind: 'wait' };
}

/** Archers line the wall; warriors guard the gates from inside, the boldest in the gateway itself.
 */
function holdTheWall(b: Battle, u: BUnit): BattleAction {
  const wx = b.wallX!;
  const want: { x: number; y: number }[] = u.st.missile > 0
    ? Array.from({ length: BH }, (_, y) => ({ x: wx + 1, y })).filter((p) => !b.gates.includes(p.y))
    : b.gates.flatMap((g) => [{ x: wx, y: g }, { x: wx + 1, y: g }, { x: wx + 1, y: g - 1 }, { x: wx + 1, y: g + 1 }]);
  const spots = want.filter((p) => inField(p.x, p.y) && (isFree(b, p.x, p.y) || (p.x === u.x && p.y === u.y)));
  if (!spots.length || spots.some((p) => p.x === u.x && p.y === u.y)) return { kind: 'wait' };
  const goal = spots.reduce((best, p) => (dist(u, p) < dist(u, best) ? p : best));
  const moves = legalMoves(b, u).filter((m) => m.x > wx || (m.x === wx && b.gates.includes(m.y) && u.st.missile === 0));
  const step = moves.sort((p, q) => dist(p, goal) - dist(q, goal))[0];
  return step && dist(step, goal) < dist(u, goal) ? { kind: 'move', x: step.x, y: step.y } : { kind: 'wait' };
}

/** Defenders leave the walls and march out: when the enemy has more bowmen from the start and they can hope
 * to win hand to hand; when they have no bowmen left to answer arrows; when the enemy outshoots them from a
 * safe distance; or when a gate is broken. */
function shouldSally(b: Battle): boolean {
  if (b.wallX === null || b.sally) return false;
  if (b.gated && b.gateHp.some((h) => h <= 0)) return true;
  const att = fighters(b, 0), def = fighters(b, 1);
  const shots = (us: BUnit[]) => us.reduce((n, u) => n + u.st.missile, 0);
  const might = (us: BUnit[]) => us.reduce((n, u) => n + u.st.melee * u.hp, 0);
  const bowmen = (us: BUnit[]) => us.filter((u) => u.st.missile > 0).length;
  // Out-bowed from the start: if they can hope to win hand to hand, they march out and fight before
  // the walls rather than wait to be shot down on them.
  if (b.round === 1 && bowmen(att) > bowmen(def) && might(def) >= might(att) * 0.5) return true;
  // Outranged: the foe's bows reach farther than ours, so they can shoot us down from where we cannot
  // answer. Waiting only gets us killed: out we go while we still can.
  const reach = (us: BUnit[]) => Math.max(0, ...us.filter((u) => u.st.missile > 0).map((u) => u.range));
  if (reach(att) > reach(def) && b.pelted >= 2 && might(def) >= might(att) * 0.35) return true;
  // Nobody left to shoot back (or nobody ever was), and the foe's arrows are falling: out they go.
  if (bowmen(def) === 0 && bowmen(att) > 0 && b.pelted >= 1) return true;
  // Being shot while the foe keeps out of reach: after a few volleys, go out and fight.
  const outshot = shots(att) > shots(def) * 1.1 + 1;
  if (outshot && b.pelted >= 4 && might(def) >= might(att) * 0.4) return true;
  // However the bows compare, nobody stands on a wall to be shot for long by a foe who will not come.
  if (b.pelted >= 8 && might(def) >= might(att) * 0.5) return true;
  return shots(att) > shots(def) * 1.3 + 3 && might(def) >= might(att) * 0.6;
}

/** The AI moves the active unit: the enemy's, every unit in auto, and a player's warriors in retreat. */
export const isAiTurn = (b: Battle) => {
  if (b.over) return false;
  if (b.humanSide === null || b.side !== b.humanSide) return true;
  const u = unitById(b, b.activeId);
  return !!u && !!b.retreat?.[u.side] && isMobile(b, u);
};

/** Let the AI act once for the active unit. */
export function aiStep(b: Battle, s: GameState): BattleEvent[] {
  const u = unitById(b, b.activeId);
  if (!u) return [];
  const pre: BattleEvent[] = [];
  if (u.side === 1 && shouldSally(b)) { b.sally = true; pre.push({ t: 'sally' }); }
  if (shouldRetreat(b, u.side) && (b.humanSide === null || u.side !== b.humanSide)) {
    (b.retreat ??= [false, false])[u.side] = true;
    pre.push({ t: 'retreat', side: u.side });
  }
  return [...pre, ...(act(b, s, chooseAction(b, s, u)) ?? act(b, s, { kind: 'wait' }) ?? [])];
}

/** Hand the battle to the AI and fight it out to the end. */
export function autoResolve(b: Battle, s: GameState): void {
  b.humanSide = null;
  for (let guard = 0; guard < 20000 && !b.over; guard++) aiStep(b, s);
}

export function battleResult(b: Battle): BattleResult {
  const losses = (side: Side) => {
    const out: Partial<Record<UnitType, number>> = {};
    for (const u of b.units) if (u.side === side && u.state === 'dead' && !u.summoned) out[u.type] = (out[u.type] ?? 0) + 1;
    return out;
  };
  return {
    attackerWon: b.winner === 0,
    survivors: new Set([
      ...b.units.filter((u) => u.state !== 'dead').map((u) => u.id),
      ...b.reserves.filter((r) => r.side === b.winner || (b.retreat?.[r.side] && (b.mobile ? b.mobile.includes(r.id) : r.side === 0))).map((r) => r.id),
    ]),
    rounds: b.round,
    wounds: new Map(b.units.filter((u) => u.state !== 'dead').map((u) => [u.id, u.st.hp - u.hp])),
    attackerLosses: losses(0),
    defenderLosses: losses(1),
    retreated: [!!b.retreat?.[0], !!b.retreat?.[1]],
    gateHp: b.gated ? [...b.gateHp] : undefined,
  };
}
