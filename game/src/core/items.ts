import type { Army, GameState, Item, LairKind, PowerKind, Unit } from './types';
import { rand } from './rng';
import { makeUnit, settlementAt } from './world';
import { SPELLS } from '../data/spells';
import { BANE, CAULDRON_CHANCE, POWERS } from '../data/powers';
import { ARMY_MAX, UNITS } from '../data/units';

export interface UnitStats {
  melee: number;
  missile: number;
  hp: number;
  strikes: number;
  /** Extra melee against foes of this kin. */
  bane?: { wyrm?: number; giant?: number };
  /** The bearer mends everyone on his side in battle. */
  mend?: boolean;
}

/** How much harder to kill the master of a den is than others of its kind. */
const CHIEF_HP: Record<LairKind, number> = { wolves: 4, barrow: 4, trollDen: 4, wyrm: 3, raiders: 0 };

/** Base stats plus anything the unit carries. */
export function unitStats(s: GameState, u: Unit): UnitStats {
  const d = UNITS[u.type];
  const st: UnitStats = { melee: d.melee, missile: d.missile, hp: d.hp, strikes: 0 };
  if (u.traits?.includes('strong')) st.melee++;
  if (u.traits?.includes('tough')) st.hp += 2;
  if (u.chief) { st.melee++; st.hp += CHIEF_HP[u.chief]; }
  for (const it of s.items) {
    if (it.holder !== u.id) continue;
    st.melee += it.melee ?? 0;
    // A bow does nothing in the hands of someone who cannot shoot.
    if (d.missile > 0) st.missile += it.missile ?? 0;
    st.hp += it.hp ?? 0;
    st.strikes += it.strikes ?? 0;
    if (it.power === 'wyrmbane') st.bane = { ...st.bane, wyrm: BANE.wyrm };
    if (it.power === 'giantbane') st.bane = { ...st.bane, giant: BANE.giant };
    if (it.power === 'mend') st.mend = true;
  }
  return st;
}

/** Does `player` hold a thing with this power, borne by one of theirs or kept in a hall of theirs? */
export function realmPower(s: GameState, player: number, power: PowerKind): boolean {
  return s.items.some((it) => it.power === power && (it.holder !== null
    ? armyOfUnit(s, it.holder)?.owner === player : settlementAt(s, it.x, it.y)?.owner === player));
}
/** Does anyone in this group bear a thing with this power? */
export const groupPower = (s: GameState, units: Unit[], power: PowerKind): boolean =>
  s.items.some((it) => it.power === power && it.holder !== null && units.some((u) => u.id === it.holder));

export const itemsOf = (s: GameState, u: Unit) => s.items.filter((it) => it.holder === u.id);
export const itemsOnTile = (s: GameState, x: number, y: number) =>
  s.items.filter((it) => it.holder === null && it.x === x && it.y === y);

export function describeItem(it: Pick<Item, 'melee' | 'missile' | 'hp' | 'strikes' | 'spell' | 'charges' | 'power'>): string {
  const parts: string[] = [];
  if (it.spell) parts.push(`${SPELLS[it.spell].name}, ${it.charges} charge${it.charges === 1 ? '' : 's'}`);
  if (it.melee) parts.push(`+${it.melee} melee`);
  if (it.missile) parts.push(`+${it.missile} missile`);
  if (it.hp) parts.push(`+${it.hp} hp`);
  if (it.strikes) parts.push(`+${it.strikes} strike`);
  if (it.power) parts.push(POWERS[it.power].brief);
  return parts.join(', ');
}

/** Who can bear treasures: heroes first, then wizards. */
export const bearers = (a: Pick<Army, 'units'>): Unit[] =>
  a.units.filter((u) => UNITS[u.type].carriesMagic).sort((p, q) => Number(!!UNITS[q.type].hero) - Number(!!UNITS[p.type].hero));

/** Heroes in the army pick up loot on their tile, one per slot each. Treasures kept in the hall of one of the
 * army's own settlements stay there until a hero takes them on the gear screen. Returns names picked up. */
export function pickUpItems(s: GameState, a: Army): string[] {
  const heroes = bearers(a);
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

/** After a battle won, the cauldron gives back some of the fallen, such as they are. The dead do not die twice. */
export function raiseFallen(s: GameState, a: Army, fallen: Unit[]): void {
  if (!fallen.length || !groupPower(s, a.units, 'cauldron')) return;
  let n = 0;
  for (const u of fallen) {
    if (u.type === 'skeleton' || a.units.length >= ARMY_MAX || rand(s) >= CAULDRON_CHANCE) continue;
    a.units.push({ ...makeUnit(s, 'skeleton'), moves: a.moves });
    n++;
  }
  if (n) (s.reports[a.owner] ??= []).push(n === 1 ? 'One of the fallen climbs out of the cauldron, all bones, and takes his place in the ranks.' : `${n} of the fallen climb out of the cauldron, all bones, and take their places in the ranks.`);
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
  if (!UNITS[u.type].carriesMagic) return 'Only heroes and wizards can bear treasures of the gods.';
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
    // What serves the whole realm serves it best where no foe can take it.
    if (it.power && POWERS[it.power].scope === 'realm') continue;
    const h = bearers(a).find((u) => !itemsOf(s, u).some((o) => o.slot === it.slot));
    if (h) equipItem(s, h.id, it.id);
  }
}
