// Who comes to the chieftain's hall to serve. As in the original, few come by themselves, victories bring more, and
// heroes are fewer still: one shows up when a hero has fallen, soon enough when the chieftain has none, and now and then to join the others.

import { report } from './news';
import { HERO_OF_PATH, isHero, UNITS, nameOf } from '../data/units';
import { gloryDraw } from './glory';
import { guestComes } from './relics';
import { rand } from './rng';
import type { GameState, UnitType } from './types';

/** Families in all of a chieftain's settlements. */
export const familiesOf = (s: GameState, player: number): number =>
  s.settlements.reduce((n, t) => n + (t.owner === player ? t.pop : 0), 0);

/** How many wait in the hall at most: the more families, the more sons who would rather fight than farm. */
export const hallRoom = (s: GameState, player: number): number => 3 + Math.floor(familiesOf(s, player) / 25);

/** Heroes and wizards keep their own count. */
const common = (t: UnitType) => !isHero(t) && t !== 'wizard';
const waiting = (s: GameState, player: number) =>
  (Object.entries(s.players[player].volunteers) as [UnitType, number][]).reduce((n, [t, k]) => n + (common(t) ? k : 0), 0);
/** Everyone waiting to be hired. */
export const allWaiting = (s: GameState, player: number): number => Object.values(s.players[player].volunteers).reduce((n, k) => n + (k ?? 0), 0);

/** Volunteers to expect in a month, while there is room for them. */
export const drawOf = (s: GameState, player: number): number => {
  const p = s.players[player];
  // Where there is a yard to learn the trade, twice as many take it up.
  const drilled = s.settlements.reduce((n, t) => n + (t.owner === player && t.built?.includes('musterYard') ? t.pop : 0), 0);
  return Math.min(5, (0.35 + (familiesOf(s, player) + drilled) / 120) * gloryDraw(p));
};

function oneComes(s: GameState, player: number): UnitType {
  const p = s.players[player];
  // Elf archers are the finest bowmen there are, and there are not many of them.
  const odds: [UnitType, number][] = [['swordsman', 5], ['archer', 3], ...((s.settings.rules ?? 'extended') === 'extended' ? [['maiden', 2], ['healer', p.volunteers.healer ? 0 : 1]] as [UnitType, number][] : []), ...p.unlocked.filter((t) => common(t)).map((t): [UnitType, number] => [t, t === 'elfArcher' ? 2 : 3])];
  let roll = rand(s) * odds.reduce((n, [, w]) => n + w, 0);
  const type = (odds.find(([, w]) => (roll -= w) < 0) ?? odds[0])[0];
  p.volunteers[type] = (p.volunteers[type] ?? 0) + 1;
  return type;
}

/** A battle won against a real foe is talked of: often someone comes to serve the victor. */
export function victoryDraws(s: GameState, player: number, foes: number): void {
  if (foes < 2 || waiting(s, player) >= hallRoom(s, player) + 2 || rand(s) >= 0.5) return;
  report(s, player, `Your victory is talked of: ${nameOf(oneComes(s, player), s.players[player].path)} waits in your hall to serve you.`);
}

/** The start of a chieftain's month. */
export function gainVolunteers(s: GameState, player: number): void {
  const p = s.players[player];
  const due = drawOf(s, player);
  for (let n = Math.floor(due) + (rand(s) < due % 1 ? 1 : 0); n > 0 && waiting(s, player) < hallRoom(s, player); n--) oneComes(s, player);
  if (guestComes(s, player) && waiting(s, player) < hallRoom(s, player)) oneComes(s, player);
  // Fame and a wide realm do not make more wizards.
  if (p.unlocked.includes('wizard') && rand(s) < 0.1) p.volunteers.wizard = Math.min(2, (p.volunteers.wizard ?? 0) + 1);

  const hero = HERO_OF_PATH[p.path], alive = s.armies.filter((a) => a.owner === player).flatMap((a) => a.units.filter((u) => isHero(u.type)).map((u) => u.id));
  const fallen = (p.heroes ?? []).some((id) => !alive.includes(id)), idle = p.volunteers[hero] ?? 0;
  p.heroes = alive;
  if (idle) return;
  // Need calls them; the more a chieftain has, the longer the next one takes.
  const chance = fallen ? 1 : alive.length ? 0.2 / (1 + alive.length) : 0.35;
  if (rand(s) >= chance) return;
  p.volunteers[hero] = 1;
  report(s, player, fallen ? `Word of the fallen has spread: ${UNITS[hero].name} has come to take their place, and waits in your hall.` : `${UNITS[hero].name} has come to your hall and offers to serve you.`);
}
