// Castle garrisons riding out, as in the original's "attacks by mobile defenders".
//
// After a chieftain has moved, the garrisons of other chieftains' castles strike at that chieftain's
// armies within reach (2, 4 or 6 tiles for a small, medium or large castle), unless the two are at peace.
// Castles that guard independent towns do the same to anyone who comes near.
// At war they also fall on the chieftain's villages. They leave lone warriors alone (a lure, most
// likely), go only where they can march over land, and are back behind their walls the same day.

import { report } from './news';
import { CASTLE_LEVELS, castleName, garrisonOf, garrisonUnit } from './building';
import { createBattle, type Battle, type BattleResult } from './battle';
import { resolveBattle } from './combat';
import { withdraw } from './actions';
import { ranAway } from './glory';
import { changeAttitude, onAttack, relation } from './diplomacy';
import { extendedRules } from './quests';
import { idx, neighbors } from './grid';
import { dropItemsOfDead } from './items';
import { sizeOf, wallFactor } from './settlement';
import { captureShip } from './ships';
import type { Castle, GameState, Point, Unit } from './types';
import type { Rng } from './rng';
import { castleAt, newId, settlementAt, woundedBy } from './world';
import { ARMY_MAX, UNITS } from '../data/units';

const power = (units: Unit[]) => units.reduce((n, u) => n + UNITS[u.type].melee + UNITS[u.type].missile + UNITS[u.type].hp, 0);

/** No more ride out than march in a group; the rest keep the gate. */
const riders = (c: Castle) => c.garrison.slice(0, ARMY_MAX);

/** Land tiles the garrison can reach within its radius, without crossing water. */
function reach(s: GameState, c: Castle): Set<number> {
  const r = CASTLE_LEVELS[c.level].radius;
  const seen = new Set([idx(s, c.x, c.y)]);
  let front: Point[] = [{ x: c.x, y: c.y }];
  while (front.length) {
    const next: Point[] = [];
    for (const p of front)
      for (const n of neighbors(s, p.x, p.y)) {
        const i = idx(s, n.x, n.y);
        if (seen.has(i) || s.terrain[i] === 'ocean' || Math.max(Math.abs(n.x - c.x), Math.abs(n.y - c.y)) > r) continue;
        seen.add(i);
        next.push(n);
      }
    front = next;
  }
  return seen;
}

/** Tiles where a band as strong as this would be caught in the open, as far as `player` knows the castles. */
export function underCastles(s: GameState, player: number, units: Unit[]): Set<number> {
  const mine = power(units), out = new Set<number>();
  for (const c of s.castles) {
    if (c.owner === player || !s.players[player].explored[idx(s, c.x, c.y)] || power(riders(c)) < mine) continue;
    if (c.owner !== null && (!s.players[c.owner].alive || relation(s, c.owner, player) === 'peace')) continue;
    for (const i of reach(s, c)) out.add(i);
  }
  return out;
}

export interface Target { x: number; y: number; units: Unit[]; settlementId?: number }

function targetsFor(s: GameState, c: Castle, victim: number): Target[] {
  const rel = c.owner === null ? 'neutral' : relation(s, c.owner, victim);
  if (rel === 'peace') return [];
  const area = reach(s, c);
  const out: Target[] = [];
  const tiles = new Map<number, Target>();
  for (const a of s.armies) {
    if (a.owner !== victim || a.sky || !area.has(idx(s, a.x, a.y))) continue;
    // Behind their own walls they are not caught in the open.
    if (settlementAt(s, a.x, a.y) || castleAt(s, a.x, a.y)) continue;
    const i = idx(s, a.x, a.y);
    const t = tiles.get(i) ?? { x: a.x, y: a.y, units: [] };
    t.units.push(...a.units);
    tiles.set(i, t);
  }
  for (const t of tiles.values()) if (t.units.length > 1) out.push(t);
  if (rel === 'war')
    for (const st of s.settlements)
      if (st.owner === victim && st.pop > 0 && sizeOf(st.pop) <= 2 && area.has(idx(s, st.x, st.y)))
        out.push({ x: st.x, y: st.y, units: [...st.militia, ...s.armies.filter((a) => a.owner === victim && a.x === st.x && a.y === st.y).flatMap((a) => a.units)], settlementId: st.id });
  return out;
}

/** A garrison rides out (whoever watches may answer with a battle fought by hand), and what came of it. */
export type SallyBeat =
  | { t: 'ride'; castle: Castle; at: Target }
  | { t: 'fought'; castle: Castle; at: Target; battle: BattleResult; place: string | null; loot: number };

/** Every castle not belonging to `victim` may make one sally against them. */
export function castleSallies(s: GameState, victim: number): void {
  const all = sallies(s, victim);
  while (!all.next().done);
}

/** The same, one at a time. */
export function* sallies(s: GameState, victim: number): Generator<SallyBeat, void, BattleResult | undefined> {
  for (const c of s.castles) {
    if (c.owner === victim || (c.owner !== null && !s.players[c.owner]?.alive) || !c.garrison.length) continue;
    const mine = power(riders(c));
    // The garrison picks the foe it can best beat, and does not ride out to its doom.
    const t = targetsFor(s, c, victim)
      .filter((x) => mine >= power(x.units))
      .sort((p, q) => power(p.units) - power(q.units))[0];
    if (t) yield* sally(s, c, victim, t);
  }
}

const mobileOf = (s: GameState, t: Target, victim: number) =>
  s.armies.filter((a) => a.owner === victim && a.x === t.x && a.y === t.y).flatMap((a) => a.units.map((u) => u.id));

/** The battle with a garrison that has ridden out, for the player it fell upon to command. */
export function prepareSally(s: GameState, c: Castle, t: Target, victim: number): Battle {
  const st = t.settlementId != null ? s.settlements.find((x) => x.id === t.settlementId) : undefined, i = idx(s, t.x, t.y);
  return createBattle(s, riders(c), t.units, {
    terrain: s.terrain[i], wall: st ? wallFactor(st) : 0, humanSide: 1, gates: extendedRules(s),
    mobile: mobileOf(s, t, victim), river: !!s.rivers[i], road: !!s.roads[i],
  });
}

function* sally(s: GameState, c: Castle, victim: number, t: Target): Generator<SallyBeat, void, BattleResult | undefined> {
  const st = t.settlementId != null ? s.settlements.find((x) => x.id === t.settlementId) : undefined;
  const lord = c.owner, castle = castleName(s, c);
  // Whoever is struck learns where the blow came from.
  s.players[victim].explored[idx(s, c.x, c.y)] = 1;
  const tell = (msg: string) => { if (lord !== null) report(s, lord, msg); };
  // A garrison guards the land it stands in: striking a stranger's band is resented, but it is no ambush.
  if (lord !== null) { if (st || relation(s, lord, victim) === 'war') onAttack(s, lord, victim, st ? 'settlement' : 'army'); else changeAttitude(s, victim, lord, -15); }
  const out = riders(c), home = c.garrison.slice(out.length);
  const by = yield { t: 'ride', castle: c, at: t };
  const battle = by ?? resolveBattle(s, out, t.units, st ? wallFactor(st) : 0, s.terrain[idx(s, t.x, t.y)]);
  const keep = (units: Unit[]) => units.filter((u) => battle.survivors.has(u.id)).map((u) => woundedBy(u, battle));
  const dead = new Set([...out, ...t.units].map((u) => u.id).filter((id) => !battle.survivors.has(id)));
  dropItemsOfDead(s, dead, t.x, t.y);
  c.garrison = [...keep(out), ...home];
  for (const a of s.armies) if (a.owner === victim && a.x === t.x && a.y === t.y) a.units = keep(a.units);
  for (const a of s.armies) if (a.owner === victim && a.x === t.x && a.y === t.y && !a.units.length) captureShip(s, a, lord);
  s.armies = s.armies.filter((a) => a.units.length > 0);
  // Warriors who sounded the retreat fall back; townsfolk have nowhere to run.
  if (battle.attackerWon && battle.retreated?.[1]) {
    for (const a of s.armies.filter((o) => o.owner === victim && o.x === t.x && o.y === t.y)) withdraw(s, a);
    const lost = ranAway(s, victim);
    if (lost) report(s, victim, `Your warriors ran from the field, and it is talked of: glory −${lost}.`, t);
    s.armies = s.armies.filter((a) => a.units.length > 0);
  }
  const place = st ? st.name : 'your army';
  const loot = battle.attackerWon && st ? Math.floor(st.treasury * 0.25) : 0;
  if (!battle.attackerWon) {
    report(s, victim, `The garrison of ${castle} rode out against ${place} and was beaten back.`, t);
    tell(`Your castle’s garrison rode out and was beaten back.`);
    yield { t: 'fought', castle: c, at: t, battle, place: st?.name ?? null, loot };
    return;
  }
  if (st) {
    st.militia = keep(st.militia);
    st.treasury -= loot;
    st.pop = Math.max(1, st.pop - Math.ceil(st.pop * 0.1));
    if (lord !== null) s.players[lord].gold += loot;
    report(s, victim, `The garrison of ${castle} raided ${st.name} and carried off ${loot} gold.`, t);
    tell(`Your castle’s garrison raided ${st.name}: +${loot} gold.`);
  } else {
    report(s, victim, battle.retreated?.[1] ? `The garrison of ${castle} fell upon your army and drove it from the field.` : `The garrison of ${castle} fell upon your army and destroyed it.`, t);
    tell(`Your castle’s garrison rode out and destroyed an army of ${s.players[victim].name}.`);
  }
  yield { t: 'fought', castle: c, at: t, battle, place: st?.name ?? null, loot };
}

/** Independent townships and greater places keep a castle close by: the greater the place, the likelier and the bigger. */
export function guardTowns(s: GameState, r: Rng, capitals: Point[]): void {
  for (const st of s.settlements) {
    const size = sizeOf(st.pop);
    if (st.owner !== null || st.monastery || size < 3) continue;
    if (r() > [0, 0, 0, 0.4, 0.7, 1][size]) continue;
    const level = (size === 3 ? 1 : size === 4 ? 2 : 3) as Castle['level'];
    const far = (p: Point, q: Point) => Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y));
    // The chieftains' own halls lie well out of their reach.
    if (capitals.some((c) => far(c, st) <= CASTLE_LEVELS[level].radius + 2)) continue;
    const spots = [...neighbors(s, st.x, st.y)].filter((n) => {
      const t = s.terrain[idx(s, n.x, n.y)];
      return t !== 'ocean' && t !== 'mountains' && !settlementAt(s, n.x, n.y) && !s.castles.some((c) => far(c, n) < 3);
    });
    if (!spots.length) continue;
    const at = spots[Math.floor(r() * spots.length)];
    const c: Castle = { id: newId(s), owner: null, x: at.x, y: at.y, level, garrison: [], raised: 0 };
    while (c.garrison.length < garrisonOf(s, c)) c.garrison.push(garrisonUnit(s, c));
    s.castles.push(c);
    s.roads[idx(s, at.x, at.y)] = 1;
  }
}
