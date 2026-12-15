import type { Army, GameState, Item, Unit } from './types';
import { settlementAt } from './world';
import { SPELLS } from '../data/spells';
import { UNITS } from '../data/units';

export interface UnitStats {
  melee: number;
  missile: number;
  hp: number;
  strikes: number;
}

/** Base stats plus anything the unit carries. */
export function unitStats(s: GameState, u: Unit): UnitStats {
  const d = UNITS[u.type];
  const st: UnitStats = { melee: d.melee, missile: d.missile, hp: d.hp, strikes: 0 };
  for (const it of s.items) {
    if (it.holder !== u.id) continue;
    st.melee += it.melee ?? 0;
    // A bow does nothing in the hands of someone who cannot shoot.
    if (d.missile > 0) st.missile += it.missile ?? 0;
    st.hp += it.hp ?? 0;
    st.strikes += it.strikes ?? 0;
  }
  return st;
}

export const itemsOf = (s: GameState, u: Unit) => s.items.filter((it) => it.holder === u.id);
export const itemsOnTile = (s: GameState, x: number, y: number) =>
  s.items.filter((it) => it.holder === null && it.x === x && it.y === y);

export function describeItem(it: Pick<Item, 'melee' | 'missile' | 'hp' | 'strikes' | 'spell' | 'charges'>): string {
  const parts: string[] = [];
  if (it.spell) parts.push(`${SPELLS[it.spell].name}, ${it.charges} charge${it.charges === 1 ? '' : 's'}`);
  if (it.melee) parts.push(`+${it.melee} melee`);
  if (it.missile) parts.push(`+${it.missile} missile`);
  if (it.hp) parts.push(`+${it.hp} hp`);
  if (it.strikes) parts.push(`+${it.strikes} strike`);
  return parts.join(', ');
}

/** Heroes in the army pick up loot on their tile, one per slot each. Treasures kept in the hall of one of the
 * army's own settlements stay there until a hero takes them on the gear screen. Returns names picked up. */
export function pickUpItems(s: GameState, a: Army): string[] {
  const heroes = a.units.filter((u) => UNITS[u.type].carriesMagic);
  const got: string[] = [];
  if (settlementAt(s, a.x, a.y)?.owner === a.owner) return got;
  for (const it of itemsOnTile(s, a.x, a.y)) {
    const taker = heroes.find((h) => !itemsOf(s, h).some((o) => o.slot === it.slot));
    if (!taker) continue;
    it.holder = taker.id;
    got.push(it.name);
  }
  return got;
}

/** Items of units that died fall to the ground where the battle was fought. */
export function dropItemsOfDead(s: GameState, deadIds: Set<number>, x: number, y: number): void {
  for (const it of s.items) {
    if (it.holder !== null && deadIds.has(it.holder)) {
      it.holder = null;
      it.x = x;
      it.y = y;
    }
  }
}

/** Artefacts the player holds: carried by their heroes or kept in their settlements. */
export function artefactCount(s: GameState, player: number): number {
  const myUnits = new Set(s.armies.filter((a) => a.owner === player).flatMap((a) => a.units.map((u) => u.id)));
  return s.items.filter((it) => {
    if (!it.artefact) return false;
    if (it.holder !== null) return myUnits.has(it.holder);
    return settlementAt(s, it.x, it.y)?.owner === player;
  }).length;
}

/** The army a unit marches in. */
export const armyOfUnit = (s: GameState, unitId: number): Army | undefined =>
  s.armies.find((a) => a.units.some((u) => u.id === unitId));

/** Where an item is: its holder's tile, or where it lies. */
export function itemPlace(s: GameState, it: Item): { x: number; y: number } | null {
  if (it.holder === null) return { x: it.x, y: it.y };
  const a = armyOfUnit(s, it.holder);
  return a ? { x: a.x, y: a.y } : null;
}

/** A hero takes up an item lying on his tile, or carried by another of his lord's heroes there.
 * Whatever he held in that slot goes where the new item came from. */
export function equipItem(s: GameState, unitId: number, itemId: number): string | null {
  const a = armyOfUnit(s, unitId);
  const it = s.items.find((o) => o.id === itemId);
  if (!a || !it) return 'Nothing to take.';
  const u = a.units.find((o) => o.id === unitId)!;
  if (!UNITS[u.type].carriesMagic) return 'Only heroes can bear treasures of the gods.';
  if (it.holder === unitId) return null;
  const at = itemPlace(s, it);
  if (!at || at.x !== a.x || at.y !== a.y) return 'The treasure is not here.';
  if (it.holder !== null && armyOfUnit(s, it.holder)?.owner !== a.owner) return 'That is not yours to take.';
  const old = s.items.find((o) => o.holder === unitId && o.slot === it.slot);
  if (old) {
    old.holder = it.holder;
    old.x = a.x;
    old.y = a.y;
  }
  it.holder = unitId;
  it.x = a.x;
  it.y = a.y;
  return null;
}

/** A hero lays an item down where he stands: in a hall of his own, it is kept there. */
export function unequipItem(s: GameState, itemId: number): string | null {
  const it = s.items.find((o) => o.id === itemId);
  if (!it || it.holder === null) return 'Nobody carries that.';
  const at = itemPlace(s, it);
  if (!at) return 'Nobody carries that.';
  it.holder = null;
  it.x = at.x;
  it.y = at.y;
  return null;
}

/** Heroes in the army take up whatever they have a free hand for from the hall they stand in (the computer's way). */
export function takeFromHall(s: GameState, a: Army): void {
  if (settlementAt(s, a.x, a.y)?.owner !== a.owner) return;
  for (const it of itemsOnTile(s, a.x, a.y)) {
    const h = a.units.find((u) => UNITS[u.type].carriesMagic && !itemsOf(s, u).some((o) => o.slot === it.slot));
    if (h) equipItem(s, h.id, it.id);
  }
}
