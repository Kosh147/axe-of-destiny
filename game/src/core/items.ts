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

/** Heroes in the army pick up items on their tile, one per slot each. Returns names picked up. */
export function pickUpItems(s: GameState, a: Army): string[] {
  const heroes = a.units.filter((u) => UNITS[u.type].carriesMagic);
  const got: string[] = [];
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
