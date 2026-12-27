// All state changes go through the functions in this file.
// They mutate the GameState passed in and return a description of what happened.

import { createBattle, type Battle, type Side } from './battle';
import { resolveBattle, type BattleResult } from './combat';
import { idx, neighbors } from './grid';
import { CASTLE_ARMS, CASTLE_BOUNTY, castleName, castleWall, repairGarrisons, seizeCastle } from './building';
import { castleSallies } from './castles';
import { captureShip, joinShips, seizeShipsAt } from './ships';
import { rollEncounter, type EncounterKind } from './encounters';
import { rollEvent } from './events';
import { linkedTowns, linkGain } from './links';
import { gainVolunteers, victoryDraws } from './volunteers';

export { gloryDraw } from './glory';
import { monstersRoam } from './roaming';
import { openSeaPeril, storm, stormproof } from './sea';
import { yearOf } from './calendar';
import { changeGlory, FAIR_FIGHT, ranAway } from './glory';
import { report } from './news';
import { onAttack, tradeIncome, tradeSources, yearlyDiplomacy } from './diplomacy';
import { lairName, wildReturns } from './lairs';
import { dropItemsOfDead, groupPower, pickUpItems, raiseFallen, realmPower } from './items';
import { difficultyOf } from '../data/difficulty';
import { checkQuest, extendedRules } from './quests';
import type { PathStep } from './path';
import { rand } from './rng';
import { economy, militiaTypeFor, SIZE_NAMES, sizeOf, wallFactor } from './settlement';
import type { Army, Castle, GameState, Lair, Player, Settlement, Unit, UnitType } from './types';
import {
  crossesSea, exhaust, healUnits, needsShip, isOpenWater, woundedBy, refreshMoves, shipToBoard, spendMoves, syncMoves, takeUnits,
  armiesAt, armyById, besieged, castleAt, hostileAt, isHostileSettlement, lairAt, makeUnit, maxMoves, newId, reveal, settlementAt, settlementById, stepCost, visibleSet,
} from './world';
import { GROWTH_POWER, INCOME_POWER } from '../data/powers';
import { ARMY_MAX, ownKind, RECRUITABLE, SHIP_COST, UNITS } from '../data/units';
import { moddable } from './mods';

export const recruitableFor = (s: GameState, player: number): UnitType[] =>
  [...RECRUITABLE.map((t) => ownKind(s.players[player].path, t)), ...s.players[player].unlocked.filter((t) => !RECRUITABLE.includes(t))];

// ─── Movement ──────────────────────────────────────────────────────────────

export type MoveResult =
  | { kind: 'moved'; steps: number; armyId: number; arrived: boolean }
  /** A sea serpent rose beside the ship in open water: it must be fought (see sea.ts). */
  | { kind: 'serpent'; steps: number; armyId: number }
  /** Something in the wild bars the way (see encounters.ts). */
  | { kind: 'encounter'; steps: number; armyId: number; foe: EncounterKind }
  | { kind: 'attack'; steps: number; armyId: number; x: number; y: number };

/** Walk along a path as far as movement points allow. Stops before a hostile tile and reports it. */
export function moveArmy(s: GameState, armyId: number, path: PathStep[]): MoveResult {
  const a = armyById(s, armyId);
  if (!a || !path.length) return { kind: 'moved', steps: 0, armyId, arrived: false };
  const goal = path[path.length - 1];
  let steps = 0;
  for (const step of path) {
    if (hostileAt(s, a.owner, step.x, step.y)) {
      if (a.moves <= 0) break;
      a.dest = { x: goal.x, y: goal.y };
      return { kind: 'attack', steps, armyId: a.id, x: step.x, y: step.y };
    }
    const cost = stepCost(s, a, step.x, step.y);
    if (!isFinite(cost) || cost > a.moves) break;

    // Merge into a friendly army at the destination if there is room.
    const isLast = step === goal;
    // Stepping aboard a ship at sea ends a march on foot.
    const boarding = needsShip(a) && s.terrain[idx(s, step.x, step.y)] === 'ocean';
    if (boarding && !isLast) break;
    const friend = boarding ? shipToBoard(s, a, step.x, step.y) : armiesAt(s, step.x, step.y).filter((o) => o.owner === a.owner)
      .sort((p, q) => Number(q.units.length + a.units.length <= ARMY_MAX) - Number(p.units.length + a.units.length <= ARMY_MAX))[0];
    // One's own town has room for any number of war bands, side by side.
    const beside = !!friend && friend.units.length + a.units.length > ARMY_MAX && settlementAt(s, step.x, step.y)?.owner === a.owner;
    if (friend && isLast && !beside) {
      if (friend.units.length + a.units.length > ARMY_MAX) break;
      spendMoves(a, cost);
      takeUnits(friend, a);
      joinShips(s, friend, a);
      s.armies = s.armies.filter((o) => o !== a);
      reveal(s, a.owner);
      pickUpItems(s, friend);
      return { kind: 'moved', steps: steps + 1, armyId: friend.id, arrived: true };
    }

    a.x = step.x;
    a.y = step.y;
    spendMoves(a, cost);
    steps++;
    reveal(s, a.owner);
    seizeCastle(s, a);
    seizeShipsAt(s, a);
    if (a.ship && isOpenWater(s, a.x, a.y)) {
      const serpent = openSeaPeril(s, a);
      if (!a.units.length) return { kind: 'moved', steps, armyId: a.id, arrived: false };
      if (serpent) { a.dest = { x: goal.x, y: goal.y }; return { kind: 'serpent', steps, armyId: a.id }; }
    }
    const foe = rollEncounter(s, a);
    if (foe) {
      pickUpItems(s, a);
      a.dest = isLast ? undefined : { x: goal.x, y: goal.y };
      return { kind: 'encounter', steps, armyId: a.id, foe };
    }
  }
  const arrived = a.x === goal.x && a.y === goal.y;
  a.dest = arrived ? undefined : { x: goal.x, y: goal.y };
  pickUpItems(s, a);
  return { kind: 'moved', steps, armyId: a.id, arrived };
}

// ─── Forming armies ────────────────────────────────────────────────────────

/** Can this army be broken up here? Not at sea: those not on the longship would drown. */
const canRegroup = (s: GameState, a: Army) => s.terrain[idx(s, a.x, a.y)] !== 'ocean';

/** Move the chosen warriors out into a new army on the same tile; the ship stays with the others. At sea only those
 * who step ashore at once (`ashore`), or who can cross the sea by themselves. Returns its id, or an error. */
export function splitArmy(s: GameState, armyId: number, unitIds: number[], ashore = false, withShip = false): number | string {
  const a = armyById(s, armyId);
  if (!a) return 'No such army.';
  if (!ashore && !canRegroup(s, a) && !crossesSea({ units: a.units.filter((u) => unitIds.includes(u.id)) })) return 'Warriors cannot leave the ship at sea.';
  const ids = new Set(unitIds);
  const leaving = a.units.filter((u) => ids.has(u.id));
  if (!leaving.length) return 'Choose the warriors who should go.';
  if (leaving.length === a.units.length) return a.id;
  const b: Army = { id: newId(s), owner: a.owner, x: a.x, y: a.y, units: [], ship: false, moves: 0 };
  takeUnits(b, a, leaving);
  a.units = a.units.filter((u) => !ids.has(u.id));
  // On land the ship may go with those who leave.
  if (withShip && canRegroup(s, a) && (a.ship || a.sky)) {
    [b.ship, b.sky, b.sail] = [a.ship, a.sky, a.sail];
    if (a.magic) b.magic = a.magic;
    a.ship = a.sky = false;
    delete a.magic;
  }
  syncMoves(a);
  s.armies.push(b);
  return b.id;
}

/** Every warrior of the army becomes an army of one. */
export function splitAll(s: GameState, armyId: number): string | null {
  const a = armyById(s, armyId);
  if (!a) return 'No such army.';
  if (!canRegroup(s, a)) return 'Warriors cannot leave the ship at sea.';
  for (const u of a.units.slice(1)) {
    const r = splitArmy(s, a.id, [u.id]);
    if (typeof r === 'string') return r;
  }
  return null;
}

/** Warriors who meant to go ashore and did not (too tired, beaten back, called off) climb back into the ship beside them. */
export function backAboard(s: GameState, owner: number): Map<number, number> {
  const moved = new Map<number, number>();
  for (const a of s.armies.filter((o) => o.owner === owner && o.units.length && needsShip(o) && s.terrain[idx(s, o.x, o.y)] === 'ocean')) {
    const ship = shipToBoard(s, a, a.x, a.y);
    if (!ship) continue;
    takeUnits(ship, a);
    s.armies = s.armies.filter((o) => o !== a);
    moved.set(a.id, ship.id);
  }
  return moved;
}

/** Warriors of one group go over to another on the same tile: the chosen ones, or as many as there is room for. */
export function joinInto(s: GameState, fromId: number, intoId: number, unitIds?: number[]): string | null {
  const from = armyById(s, fromId), into = armyById(s, intoId);
  if (!from || !into || from === into || from.owner !== into.owner || from.x !== into.x || from.y !== into.y) return 'No such army.';
  const room = ARMY_MAX - into.units.length;
  if (room <= 0) return 'That group is full.';
  const chosen = unitIds ? from.units.filter((u) => unitIds.includes(u.id)) : from.units.slice(0, room);
  if (!chosen.length) return 'Choose the warriors who should go.';
  if (chosen.length > room) return `That group has room for ${room} more.`;
  const all = chosen.length === from.units.length;
  if (!all && !canRegroup(s, from) && needsShip({ ...into, units: [...into.units, ...chosen] })) return 'They cannot cross the sea without a ship.';
  takeUnits(into, from, chosen);
  from.units = from.units.filter((u) => !chosen.includes(u));
  if (all) {
    joinShips(s, into, from);
    s.armies = s.armies.filter((o) => o !== from);
  } else syncMoves(from);
  into.dest = undefined;
  pickUpItems(s, into);
  return null;
}

/** Gather all of the owner's armies on this tile into as few armies as will hold them. Returns the first. */
export function joinAll(s: GameState, owner: number, x: number, y: number): number | null {
  const here = armiesAt(s, x, y).filter((a) => a.owner === owner).sort((p, q) => q.units.length - p.units.length);
  if (!here.length) return null;
  const keep: Army[] = [];
  for (const a of here) {
    const into = keep.find((k) => k.units.length + a.units.length <= ARMY_MAX);
    if (!into) { keep.push(a); continue; }
    takeUnits(into, a);
    joinShips(s, into, a);
    if (into.dest && !a.dest) into.dest = undefined;
    s.armies = s.armies.filter((o) => o !== a);
  }
  // Fill the first army from the others where whole armies would not fit.
  for (let i = 1; i < keep.length; i++) {
    while (keep[0].units.length < ARMY_MAX && keep[i].units.length) {
      const u = keep[i].units.pop()!;
      takeUnits(keep[0], { ...keep[i], units: [u] }, [u]);
      syncMoves(keep[i]);
    }
  }
  s.armies = s.armies.filter((o) => o.units.length > 0);
  for (const a of keep) if (s.armies.includes(a)) pickUpItems(s, a);
  return keep[0].id;
}

// ─── Battles ───────────────────────────────────────────────────────────────

export interface Defenders {
  units: Unit[];
  armies: Army[];
  settlement?: Settlement;
  lair?: Lair;
  castle?: Castle;
  /** Arrow protection the defenders enjoy (0, 0.15 or 0.3). */
  wall: number;
}

export function defendersAt(s: GameState, attacker: number, x: number, y: number): Defenders {
  const armies = armiesAt(s, x, y).filter((a) => a.owner !== attacker);
  const st = settlementAt(s, x, y);
  const settlement = st && isHostileSettlement(st, attacker) ? st : undefined;
  const lair = lairAt(s, x, y);
  const c = castleAt(s, x, y);
  const castle = c && c.owner !== attacker ? c : undefined;
  const units = [...(castle?.garrison ?? []), ...armies.flatMap((a) => a.units), ...(settlement?.militia ?? []), ...(lair?.units ?? [])];
  const wall = Math.max(settlement ? wallFactor(settlement) : 0, castleWall(s, x, y, attacker));
  return { units, armies, settlement, lair, castle, wall };
}

export interface AttackOutcome {
  battle: BattleResult;
  won: boolean;
  /** Set when the attacker won at a settlement and must choose raid/sack/burn/settle. */
  settlementId?: number;
  targetName: string;
  /** The defeated defenders were the monsters of a lair. */
  lairCleared?: boolean;
  /** Gold in arms and stores carried out of a castle. */
  trophies?: number;
  /** Treasures of the fallen that nobody has taken up yet: they lie where the bearer died. */
  relics?: string[];
  /** What the attack did to the attacker's glory. */
  glory?: number;
}

export function targetNameAt(s: GameState, attacker: number, x: number, y: number): string {
  const d = defendersAt(s, attacker, x, y);
  if (d.settlement) return d.settlement.name;
  if (d.lair) return lairName(d.lair);
  if (d.castle) return castleName(s, d.castle);
  if (d.armies[0]) return `${s.players[d.armies[0].owner].name}\u2019s army`;
  return 'the enemy';
}

/** Warriors who may leave the field: the attacking army's, and those of chieftains' armies defending.
 * Townsfolk, castle garrisons and monsters stand where they are. */
const mobileIds = (a: Army, d: Defenders) => [...a.units, ...d.armies.flatMap((o) => o.units)].map((u) => u.id);

/** What the place adds to the battle: a river, a road, and gates battered before. */
const placeOf = (s: GameState, d: Defenders, x: number, y: number) => ({
  river: !!s.rivers[idx(s, x, y)],
  road: !!s.roads[idx(s, x, y)],
  gateHp: (d.castle ?? d.settlement)?.assault?.gateHp,
});

/** Fight it out without a screen, on the ground where it happens. */
export const settleBattle = (s: GameState, units: Unit[], d: Defenders, x: number, y: number, mobile: number[]): BattleResult =>
  resolveBattle(s, units, d.units, d.wall, s.terrain[idx(s, x, y)], mobile, placeOf(s, d, x, y));

/** What the arms and stores of a manned castle are worth to those who take it. */
export const castleTrophies = (c: Castle): number => CASTLE_BOUNTY * c.level + CASTLE_ARMS * c.garrison.length;

/** Set up a tactical battle for `armyId` attacking (x, y). */
export function prepareBattle(s: GameState, armyId: number, x: number, y: number, humanSide: Side | null): Battle {
  const a = armyById(s, armyId)!;
  const d = defendersAt(s, a.owner, x, y);
  return createBattle(s, a.units, d.units, {
    terrain: s.terrain[idx(s, x, y)],
    wall: d.wall,
    humanSide,
    gates: extendedRules(s),
    mobile: mobileIds(a, d),
    ...placeOf(s, d, x, y),
  });
}

/** Attack with the battle auto-resolved. */
export function attack(s: GameState, armyId: number, x: number, y: number): AttackOutcome {
  const a = armyById(s, armyId)!;
  const d = defendersAt(s, a.owner, x, y);
  const battle = settleBattle(s, a.units, d, x, y, mobileIds(a, d));
  return finishAttack(s, armyId, x, y, battle);
}

/** Apply a finished battle's outcome to the world. */
export function finishAttack(s: GameState, armyId: number, x: number, y: number, battle: BattleResult): AttackOutcome {
  const p = s.players[armyById(s, armyId)!.owner], before = p.glory;
  const out = reckonAttack(s, armyId, x, y, battle);
  out.glory = p.glory - before;
  return out;
}

function reckonAttack(s: GameState, armyId: number, x: number, y: number, battle: BattleResult): AttackOutcome {
  const a = armyById(s, armyId)!;
  const d = defendersAt(s, a.owner, x, y);
  const targetName = targetNameAt(s, a.owner, x, y);
  // Diplomatic consequences: attacking a settlement is war; attacking armies is less grave.
  if (d.settlement?.owner != null) onAttack(s, a.owner, d.settlement.owner, 'settlement');
  if (d.castle?.owner != null) onAttack(s, a.owner, d.castle.owner, 'settlement');
  for (const o of new Set(d.armies.map((x) => x.owner))) if (o !== d.settlement?.owner && o !== d.castle?.owner) onAttack(s, a.owner, o, 'army');
  const keep = (units: Unit[]) => units.filter((u) => battle.survivors.has(u.id)).map((u) => woundedBy(u, battle));
  const dead = new Set([...a.units, ...d.units].map((u) => u.id).filter((id) => !battle.survivors.has(id)));
  // What the fallen carried lies where they fell. Attackers who are beaten off never got further than their own tile.
  const relics = s.items.filter((it) => it.holder !== null && dead.has(it.holder)), at = battle.attackerWon ? { x, y } : { x: a.x, y: a.y };
  dropItemsOfDead(s, new Set(a.units.map((u) => u.id).filter((id) => dead.has(id))), at.x, at.y);
  dropItemsOfDead(s, dead, x, y);
  // A fair fight, or a braver one, is sung of.
  const lord = d.armies[0]?.owner ?? d.settlement?.owner ?? d.castle?.owner ?? null, ours = a.units.length, theirs = d.units.length;
  if (lord !== null && Math.min(ours, theirs) >= 3) {
    if (battle.attackerWon && theirs >= ours) changeGlory(s, a.owner, FAIR_FIGHT);
    else if (!battle.attackerWon && ours >= theirs) changeGlory(s, lord, FAIR_FIGHT);
  }
  const left = () => {
    const names = relics.filter((it) => it.holder === null).map((it) => it.name);
    for (const n of names) report(s, a.owner, `${n}: left on the field where the bearer fell, for the next hero to take up.`, at);
    return names;
  };

  const fallen = a.units.filter((u) => dead.has(u.id));
  a.units = keep(a.units);
  if (battle.attackerWon && a.units.length) raiseFallen(s, a, fallen);
  for (const da of d.armies) {
    const lost = da.units.filter((u) => dead.has(u.id));
    da.units = keep(da.units);
    if (!battle.attackerWon) raiseFallen(s, da, lost);
  }
  if (d.settlement) d.settlement.militia = keep(d.settlement.militia);
  const trophies = d.castle ? castleTrophies(d.castle) : 0;
  const manned = !!d.castle && (d.castle.garrison.length > 0 || d.armies.some((o) => o.owner === d.castle!.owner));
  if (d.castle) d.castle.garrison = keep(d.castle.garrison);
  // Monsters do not heal between fights.
  if (d.lair) d.lair.units = d.lair.units.filter((u) => battle.survivors.has(u.id));

  // What was won in one assault is not lost before the next: see `besieged`.
  for (const p of [d.settlement, d.castle]) if (p) {
    if (battle.attackerWon) delete p.assault;
    else p.assault = { by: a.owner, gateHp: battle.gateHp };
  }

  // Tell the defenders' owners.
  const owners = new Set([...d.armies.map((o) => o.owner), d.settlement?.owner, d.castle?.owner].filter((o): o is number => o != null));
  for (const o of owners)
    report(s, o, `${s.players[a.owner].name} attacked ${targetName}: ${battle.attackerWon ? 'we were defeated' : 'we held'}.`, { x, y });

  s.armies = s.armies.filter((o) => o.units.length > 0);
  // A band that sounded the retreat spends the rest of its year getting away.
  if (battle.retreated?.[0] && !battle.attackerWon) { exhaust(a); ranAway(s, a.owner); }
  else spendMoves(a, Math.ceil(maxMoves(a) * 0.25));
  a.dest = undefined;
  if (battle.retreated?.[1] && battle.attackerWon) for (const o of new Set(d.armies.map((da) => da.owner))) flight(s, o, { x, y });

  if (!battle.attackerWon || !a.units.length) {
    // A ship whose whole crew has fallen goes to whoever beat them.
    if (!a.units.length) captureShip(s, a, d.armies[0]?.owner ?? d.settlement?.owner ?? d.castle?.owner ?? null, d.armies.find((o) => o.units.length));
    for (const da of armiesAt(s, x, y)) pickUpItems(s, da);
    return { battle, won: false, targetName, relics: left() };
  }

  // Defenders who got away from the field fall back to a tile nearby; with nowhere to go, they are taken.
  for (const da of armiesAt(s, x, y).filter((o) => o.owner !== a.owner)) withdraw(s, da);
  for (const da of d.armies) if (!da.units.length) captureShip(s, da, a.owner, a);
  s.armies = s.armies.filter((o) => o.units.length > 0);

  // Advance into the tile.
  s.players[a.owner].stats.battlesWon++;
  victoryDraws(s, a.owner, d.units.length);
  a.x = x;
  a.y = y;
  const castle = d.castle && castleName(s, d.castle);
  if (d.lair) clearLair(s, a, d.lair);
  // As in the original, beating a castle's defenders pays.
  if (d.castle && manned) {
    s.players[a.owner].gold += trophies;
    report(s, a.owner, `Your warriors took ${castle}: +${trophies} gold.`, a);
  }
  seizeCastle(s, a);
  seizeShipsAt(s, a);
  reveal(s, a.owner);
  pickUpItems(s, a);
  return { battle, won: true, targetName, settlementId: d.settlement?.id, lairCleared: !!d.lair, trophies: manned ? trophies : undefined, relics: left() };
}

/** A beaten army that got away moves to a free neighbouring tile it could walk or sail to. */
function withdraw(s: GameState, da: Army): void {
  const spots = [...neighbors(s, da.x, da.y)].filter((n) =>
    isFinite(stepCost(s, { ...da, moves: 99 }, n.x, n.y)) && !hostileAt(s, da.owner, n.x, n.y)
    && !armiesAt(s, n.x, n.y).some((o) => o.owner === da.owner && o.units.length + da.units.length > ARMY_MAX));
  const to = spots.sort((p, q) => Number(!!settlementAt(s, q.x, q.y)) - Number(!!settlementAt(s, p.x, p.y)))[0];
  if (!to) {
    report(s, da.owner, `Your warriors who fled the field had nowhere to go and were cut down.`, da);
    da.units = [];
    return;
  }
  da.x = to.x;
  da.y = to.y;
  exhaust(da);
  da.dest = undefined;
  report(s, da.owner, `Your warriors got away from the field and fell back.`, da);
  // Fall in with friends already there.
  const friend = armiesAt(s, to.x, to.y).find((o) => o.owner === da.owner && o !== da);
  if (friend) { friend.units.push(...da.units); joinShips(s, friend, da); da.units = []; da.ship = da.sky = false; }
}

/** The lair is emptied: its gold goes to the victor and its treasure lies on the ground. */
function clearLair(s: GameState, a: Army, lair: Lair): void {
  const p = s.players[a.owner];
  s.lairs = s.lairs.filter((l) => l !== lair);
  p.gold += lair.gold;
  p.stats.lairsCleared++;
  // Those who stop a band on the march are thanked for it.
  if (lair.roams) changeGlory(s, a.owner, 2);
  if (lair.treasure) s.items.push({ ...lair.treasure, id: newId(s), holder: null, x: lair.x, y: lair.y });
  report(s, a.owner, `Your warriors cleared ${lairName(lair)} and carried off ${lair.gold} gold${lair.treasure ? `, and found ${lair.treasure.name}` : ''}.`, lair);
}

// ─── Victory at a settlement ───────────────────────────────────────────────

/** Remember a place struck for the quest in hand: once each, as large as it ever was. */
function strike(p: Player, k: { id: number; pop: number; holy?: boolean }): void {
  const list = (p.quest.struck ??= []), old = list.find((o) => o.id === k.id && !!o.holy === !!k.holy);
  if (old) old.pop = Math.max(old.pop, k.pop);
  else list.push(k);
}

/** To run from a field is no way to be remembered. */
function flight(s: GameState, player: number, at: { x: number; y: number }): void {
  const lost = ranAway(s, player);
  if (lost) report(s, player, `Your warriors ran from the field, and it is talked of: glory −${lost}.`, at);
}

/** What a chieftain does to a settlement is seen by those whose people are near. The fall of a capital is heard of everywhere. */
function witness(s: GameState, by: number, st: Settlement, from: number | null, choice: VictoryChoice, capital: boolean): void {
  const did = { raid: 'raided', sack: 'sacked', burn: 'burned', settle: 'seized' }[choice], who = s.players[by].name;
  for (const o of s.players) {
    if (!o.alive || o.kind !== 'human' || o.id === by || o.id === from) continue;
    if (capital && choice !== 'raid') report(s, o.id, `${who} ${did} ${st.name}, the seat of ${s.players[from!].name}.`, o.explored[idx(s, st.x, st.y)] ? st : null);
    else if (visibleSet(s, o.id)[idx(s, st.x, st.y)]) report(s, o.id, from === null ? `${who} ${did} ${st.name}.` : `${who} ${did} ${st.name}, which belonged to ${s.players[from].name}.`, st);
  }
}

export type VictoryChoice = 'raid' | 'sack' | 'burn' | 'settle';

export const VICTORY_INFO: Record<VictoryChoice, { label: string; loot: number; kill: number; text: string }> = {
  raid:   { label: 'Raid',   loot: 0.35, kill: 0.1, text: 'Grab what you can and go. Light damage, costs only 10% of your movement.' },
  sack:   { label: 'Sack',   loot: 0.75, kill: 0.3, text: 'Plunder the place. The militia is scattered for a while. Costs half your remaining movement.' },
  burn:   { label: 'Burn',   loot: 1,    kill: 1,   text: 'Take everything and put it to the torch. The settlement is left empty. Ends this army’s turn.' },
  settle: { label: 'Settle', loot: 1,    kill: 1,   text: 'Drive out the people and plant one of your warriors as a colonist. Ends this army’s turn.' },
};

export const canColonize = (a: Army) => a.units.some((u) => UNITS[u.type].colonist);

export function applyVictory(s: GameState, armyId: number, settlementId: number, choice: VictoryChoice, colonistId?: number): string {
  const a = armyById(s, armyId)!;
  const st = settlementById(s, settlementId)!;
  // Monks own no land worth ruling: a monastery can be plundered or burned, never settled.
  if (st.monastery && choice === 'settle') choice = 'sack';
  const p = s.players[a.owner];
  const info = VICTORY_INFO[choice];
  const prevOwner = st.owner;
  const wasCapital = prevOwner != null && prevOwner !== a.owner && s.players[prevOwner].capitalId === st.id;
  const holy = !!st.monastery, pop0 = st.pop;
  const loot = Math.floor(st.treasury * info.loot);
  const killed = Math.min(st.pop, Math.ceil(st.pop * info.kill));
  st.treasury -= loot;
  st.pop -= killed;
  p.gold += loot;

  let recruits = 0;
  switch (choice) {
    case 'raid':
      spendMoves(a, Math.ceil(maxMoves(a) * 0.1));
      break;
    case 'sack':
      st.militia = [];
      // Extended: the town is left defenceless for a while. Classic: as in the original, it is never empty.
      st.sacked = extendedRules(s) ? 2 : 0;
      spendMoves(a, a.moves - Math.floor(a.moves / 2));
      if (rand(s) < 0.4) recruits = 1;
      break;
    case 'burn':
      st.militia = [];
      st.built = [];
      st.pop = 0;
      st.owner = null;
      st.monastery = false;
      exhaust(a);
      recruits = rand(s) < 0.7 ? 1 + (rand(s) < 0.3 ? 1 : 0) : 0;
      break;
    case 'settle': {
      st.militia = [];
      st.pop = 0;
      st.owner = null;
      takeColonist(s, a, st, colonistId);
      exhaust(a);
      break;
    }
  }
  if (st.pop <= 0 && st.owner !== a.owner) st.owner = null;
  // Classic: the townsfolk who hid from the fight take up arms again at once, so a second attack meets some of them.
  if (!extendedRules(s) && st.pop > 0 && (choice === 'raid' || choice === 'sack'))
    musterMilitia(s, st, Math.ceil(economy(s, st).militiaCap / (choice === 'raid' ? 3 : 4)));
  p.stats.raids++;
  if (choice === 'burn') p.stats.burns++;
  if (choice === 'sack') p.stats.sacks++;
  if (choice === 'settle' && st.owner === a.owner) p.stats.colonies++;
  if (wasCapital && choice !== 'raid') { p.stats.capitalsTaken++; (p.quest.seats ??= []).push(prevOwner!); }
  if (prevOwner != null && prevOwner !== a.owner && choice !== 'raid') {
    p.stats.rivalTowns = (p.stats.rivalTowns ?? 0) + 1;
    strike(p, { id: st.id, pop: pop0 });
  }
  if (holy) {
    // The same house plundered again earns no new song, unless it is the last one left.
    const again = p.quest.struck?.some((k) => k.holy && k.id === st.id) && s.settlements.some((t) => t.monastery && !p.quest.struck!.some((k) => k.holy && k.id === t.id));
    if (!again) p.stats.monasteries = (p.stats.monasteries ?? 0) + 1;
    strike(p, { id: st.id, pop: pop0, holy: true });
  }
  if (recruits) p.volunteers.swordsman = (p.volunteers.swordsman ?? 0) + recruits;

  if (prevOwner != null && prevOwner !== a.owner)
    report(s, prevOwner, `${p.name} ${choice === 'settle' ? 'seized' : choice === 'burn' ? 'burned' : choice === 'sack' ? 'sacked' : 'raided'} ${st.name}!`, st);
  witness(s, a.owner, st, prevOwner, choice, wasCapital);
  fixCapitals(s);

  const parts = [`${info.label}: ${loot} gold taken`];
  if (killed) parts.push(`${killed} families killed`);
  if (recruits) parts.push(`${recruits} local warrior${recruits > 1 ? 's' : ''}, impressed by your deeds, head to your capital to join you`);
  if (choice === 'settle') parts.push(`${st.name} is now yours`);
  return parts.join('. ') + '.';
}

/** Turn one warrior who can farm (the chosen one, or a swordsman by default) into 3 families. */
function takeColonist(s: GameState, a: Army, st: Settlement, unitId?: number): boolean {
  const pickType = (t: UnitType) => a.units.findIndex((u) => u.type === t);
  let i = unitId != null ? a.units.findIndex((u) => u.id === unitId && UNITS[u.type].colonist) : -1;
  if (i < 0) i = pickType('swordsman');
  if (i < 0) i = a.units.findIndex((u) => UNITS[u.type].colonist);
  if (i < 0) return false;
  a.units.splice(i, 1);
  st.pop += 3;
  st.owner = a.owner;
  if (!a.units.length) s.armies = s.armies.filter((o) => o !== a);
  return true;
}

/** Colonise the empty site, or add families to your own settlement, that the army stands on. */
export function colonize(s: GameState, armyId: number, unitId?: number): string | null {
  const a = armyById(s, armyId);
  if (!a) return null;
  const st = settlementAt(s, a.x, a.y);
  if (!st || !(st.owner === a.owner || (st.owner === null && st.pop === 0 && st.militia.length === 0))) return null;
  const isNew = st.owner === null;
  if (!takeColonist(s, a, st, unitId)) return null;
  if (isNew) { s.players[a.owner].stats.colonies++; witness(s, a.owner, st, null, 'settle', false); }
  fixCapitals(s);
  return `A warrior beats his sword into a ploughshare: ${st.name} grows to ${st.pop} families.`;
}

export function canColonizeHere(s: GameState, a: Army): boolean {
  const st = settlementAt(s, a.x, a.y);
  return !!st && canColonize(a) && (st.owner === a.owner || (st.owner === null && st.pop === 0 && st.militia.length === 0));
}

// ─── Recruiting ────────────────────────────────────────────────────────────

/** The tax a settlement brings its owner, with what magic adds. */
export function taxOf(s: GameState, t: Settlement, linked?: Set<number>): number {
  const own = economy(s, t).income;
  if (t.owner === null) return own;
  return Math.round((own + linkGain(s, t, own, linked ?? linkedTowns(s, t.owner))) * (realmPower(s, t.owner, 'income') ? INCOME_POWER : 1));
}

/** What `player` may expect at the start of next month: taxes place by place, the richest first, and trade. */
export function incomeOf(s: GameState, player: number) {
  const linked = linkedTowns(s, player), none = new Set<number>();
  const mine = s.settlements.filter((t) => t.owner === player && t.pop > 0);
  const taxes = mine.map((t) => ({ name: t.name, amount: taxOf(s, t, linked) })).sort((a, b) => b.amount - a.amount);
  const trade = tradeSources(s, player);
  const total = [...taxes, ...trade].reduce((n, x) => n + x.amount, 0);
  /** What roads and rivers add; it is part of the taxes above. */
  const roads = mine.reduce((n, t) => n + taxOf(s, t, linked) - taxOf(s, t, none), 0);
  return { taxes, trade, total, roads, joined: linked.size };
}

export function recruit(s: GameState, player: number, type: UnitType): string | null {
  const p = s.players[player];
  const cap = settlementById(s, p.capitalId);
  const def = UNITS[type];
  if (!cap) return 'You have no capital to recruit in.';
  if (!recruitableFor(s, player).includes(type)) return `${def.plural} will not serve you yet.`;
  if ((p.volunteers[type] ?? 0) <= 0) return `No ${def.name.toLowerCase()} volunteers are waiting.`;
  if (p.gold < def.cost) return 'Not enough gold.';
  // New warriors cannot march until next month. They gather in a group of their own, so that those who
  // stand ready in the capital are not held back by them.
  let army = armiesAt(s, cap.x, cap.y).find((o) => o.owner === player && o.moves <= 0 && o.units.length < ARMY_MAX);
  if (!army && armiesAt(s, cap.x, cap.y).some((o) => o.owner !== player)) return 'Your capital is occupied.';
  p.gold -= def.cost;
  p.volunteers[type] = (p.volunteers[type] ?? 0) - 1;
  if (!army) {
    army = { id: newId(s), owner: player, x: cap.x, y: cap.y, units: [], ship: false, moves: 0 };
    s.armies.push(army);
  }
  army.units.push(makeUnit(s, type));
  exhaust(army);
  return null;
}

export function buyShip(s: GameState, player: number): string | null {
  const p = s.players[player];
  const cap = settlementById(s, p.capitalId);
  if (!cap) return 'You have no capital.';
  if (p.gold < SHIP_COST) return 'Not enough gold.';
  // Rested warriors sail first, and the larger band before the smaller.
  const army = armiesAt(s, cap.x, cap.y).filter((o) => o.owner === player && !o.ship)
    .sort((a, b) => Number(b.moves > 0) - Number(a.moves > 0) || b.units.length - a.units.length)[0];
  if (!army) return 'A longship needs a crew without a ship waiting in the capital.';
  p.gold -= SHIP_COST;
  army.ship = true;
  return null;
}

// ─── Turns ─────────────────────────────────────────────────────────────────

/** Capital moves to the largest owned settlement if lost. */
export function fixCapitals(s: GameState): void {
  for (const p of s.players) {
    const cap = settlementById(s, p.capitalId);
    if (cap && cap.owner === p.id) continue;
    const owned = s.settlements.filter((t) => t.owner === p.id).sort((a, b) => b.pop - a.pop);
    const newCap = owned[0];
    if (p.capitalId != null && newCap) report(s, p.id, `Our capital has fallen. ${newCap.name} is our new seat.`, newCap);
    p.capitalId = newCap?.id ?? null;
  }
}

/** Up to `n` more townsfolk take up arms, to the settlement's limit. */
function musterMilitia(s: GameState, st: Settlement, n: number): void {
  const e = economy(s, st);
  for (let k = 0; k < n && st.militia.length < e.militiaCap; k++)
    st.militia.push(makeUnit(s, st.monastery ? 'farmer' : militiaTypeFor(st.militia.length, e.size, st)));
}

function growSettlement(s: GameState, st: Settlement): number {
  if (st.pop <= 0) return 0;
  const e = economy(s, st);
  const before = sizeOf(st.pop);
  if (st.pop < e.popCap) {
    // Families have children and newcomers settle: faster while there is room, slower near the limit.
    const room = 1 - st.pop / e.popCap;
    const grow = Math.round((st.pop * 0.045 * room + rand(s) * 0.9) * (st.owner !== null && realmPower(s, st.owner, 'growth') ? GROWTH_POWER : 1));
    st.pop = Math.min(e.popCap, st.pop + grow);
  }
  if (st.owner != null && sizeOf(st.pop) > before)
    report(s, st.owner, `${st.name} has grown into a ${SIZE_NAMES[sizeOf(st.pop)].toLowerCase()}.`, st);
  const e2 = economy(s, st);
  st.treasury = Math.min(e2.storeCap, st.treasury + e2.production);
  if (st.breached && --st.breached <= 0) delete st.breached;
  // Nobody comes to help, and no gate is mended, while the besiegers camp outside.
  if (besieged(s, st)) return taxOf(s, st);
  delete st.assault;
  if (st.sacked > 0) st.sacked--;
  else musterMilitia(s, st, Math.max(1, Math.ceil(e2.militiaCap / 4)));
  return taxOf(s, st);
}

/** The wounds of those who hold settlements and castles close, except where they are under siege. */
function mendPlaces(s: GameState, owner: number | null): void {
  for (const st of s.settlements) if (st.owner === owner) {
    if (!besieged(s, st)) healUnits(st.militia);
    else if (owner !== null) report(s, owner, `${st.name} is under siege: its defenders are cut off and cannot rest.`, st);
  }
  for (const c of s.castles) if (c.owner === owner && !besieged(s, c)) { healUnits(c.garrison); delete c.assault; }
}

/** Begin `player`'s turn: economy, volunteers, refreshed movement. */
export function startTurn(s: GameState, player: number): void {
  const p = s.players[player];
  let income = 0;
  for (const st of s.settlements) if (st.owner === player) income += growSettlement(s, st);
  repairGarrisons(s, player);
  // The wounds of last turn's battles have closed.
  for (const a of s.armies) if (a.owner === player) healUnits(a.units);
  mendPlaces(s, player);
  if (p.kind === 'ai') income = Math.round(income * (1 + difficultyOf(s).aiIncome));
  p.gold += income;
  if (income) report(s, player, `Taxes from your settlements: +${income} gold.`);
  const trade = tradeIncome(s, player);
  if (trade) {
    p.gold += trade;
    report(s, player, `Trade with other chieftains: +${trade} gold.`);
  }
  yearlyDiplomacy(s, player);
  gainVolunteers(s, player);
  if (rand(s) < 0.15) {
    const son = rand(s) < 0.5;
    if (son) p.sons++; else p.daughters++;
    report(s, player, `A ${son ? 'son' : 'daughter'} is born to your house.`);
  }
  for (const a of s.armies) if (a.owner === player) {
    refreshMoves(a, groupPower(s, a.units, 'swift'));
    pickUpItems(s, a);
  }
  seaHazards(s, player);
  rollEvent(s, player);
  reveal(s, player);
}

/** True if no land lies within two tiles: open sea, where storms and serpents roam. */
export const isOpenSea = (s: GameState, x: number, y: number) => isOpenWater(s, x, y);

/** A ship that waits out the winter on the open sea may be caught by a storm (serpents rise only as it sails). */
function seaHazards(s: GameState, player: number): void {
  const chance = difficultyOf(s).storm;
  if (!chance) return;
  for (const a of s.armies.filter((x) => x.owner === player))
    if (a.ship && isOpenWater(s, a.x, a.y) && !stormproof(s, a) && rand(s) < chance) storm(s, a);
}

function checkEliminations(s: GameState): void {
  for (const p of s.players) {
    if (!p.alive) continue;
    if (s.settlements.some((t) => t.owner === p.id)) continue;
    p.alive = false;
    s.armies = s.armies.filter((a) => a.owner !== p.id);
    s.diplomacy.hostages = s.diplomacy.hostages.filter((h) => h.holder !== p.id && h.of !== p.id);
    s.diplomacy.proposals = s.diplomacy.proposals.filter((x) => x.from !== p.id && x.to !== p.id);
    s.castles = s.castles.filter((c) => c.owner !== p.id);
    s.beached = s.beached.filter((b) => b.owner !== p.id);
    for (const o of s.players) if (o.alive) report(s, o.id, `${p.name} has lost every settlement and is gone from the saga.`);
  }
  const alive = s.players.filter((p) => p.alive);
  if (alive.length <= 1) {
    s.over = true;
    s.winner = alive[0]?.id ?? null;
    s.winReason = alive[0] ? `In the year ${s.year}, every rival has fallen. The skalds will sing of ${alive[0].name}.` : 'No chieftain remains.';
  }
}

/** End the current player's turn and start the next living player's turn. */
export function endTurn(s: GameState): void {
  if (s.over) return;
  backAboard(s, s.current);
  // Quests are judged at the end of the turn in which they are fulfilled.
  if (s.players[s.current].alive) checkQuest(s, s.current);
  if (s.over) return;
  // Garrisons of nearby castles ride out against the armies and villages of whoever has just moved.
  castleSallies(s, s.current);
  checkEliminations(s);
  if (s.over) return;
  let next = s.current;
  do {
    next = (next + 1) % s.players.length;
    if (next === 0) {
      s.turn++;
      s.year = yearOf(s.turn);
      // Independent towns and the beasts in their lairs lick their wounds once a month.
      for (const l of s.lairs) healUnits(l.units);
      wildReturns(s);
      monstersRoam(s);
      repairGarrisons(s, null);
      mendPlaces(s, null);
      // Neutral settlements grow every month.
      for (const st of s.settlements) if (st.owner === null) growSettlement(s, st);
    }
  } while (!s.players[next].alive);
  s.current = next;
  startTurn(s, next);
}

export function settlementLabel(st: Settlement): string {
  return `${st.name} (${SIZE_NAMES[sizeOf(st.pop)]})`;
}

// What a modification may change (see core/mods.ts).
moddable('victoryChoices', VICTORY_INFO);
