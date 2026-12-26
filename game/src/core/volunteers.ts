// Who comes to the chieftain's hall to serve. As in the original, few come by themselves, victories bring more, and
// heroes are scarce: one shows up when a hero has fallen, or now and then when the chieftain has none.

import { HERO_OF_PATH, isHero, UNITS } from '../data/units';
import { rand } from './rng';
import type { GameState, UnitType } from './types';

const report = (s: GameState, p: number, msg: string) => (s.reports[p] ??= []).push(msg);

/** Families in all of a chieftain's settlements. */
export const familiesOf = (s: GameState, player: number): number =>
  s.settlements.reduce((n, t) => n + (t.owner === player ? t.pop : 0), 0);

/** How many wait in the hall at most: the more families, the more sons who would rather fight than farm. */
export const hallRoom = (s: GameState, player: number): number => 3 + Math.floor(familiesOf(s, player) / 40);

/** Heroes and wizards keep their own count. */
const common = (t: UnitType) => !isHero(t) && t !== 'wizard';
const waiting = (s: GameState, player: number) =>
  (Object.entries(s.players[player].volunteers) as [UnitType, number][]).reduce((n, [t, k]) => n + (common(t) ? k : 0), 0);
/** Everyone waiting to be hired. */
export const allWaiting = (s: GameState, player: number): number => Object.values(s.players[player].volunteers).reduce((n, k) => n + (k ?? 0), 0);

/** Glory draws warriors: half a percent more volunteers for every point, up to half as many again. */
export const gloryDraw = (p: { victoryPoints: number }) => 1 + Math.min(0.5, p.victoryPoints / 200);

/** Volunteers to expect in a month, while there is room for them. */
export const drawOf = (s: GameState, player: number): number => {
  const p = s.players[player];
  return Math.min(2.5, (0.35 + familiesOf(s, player) / 200) * (0.6 + p.honour / 125) * gloryDraw(p));
};

function oneComes(s: GameState, player: number): UnitType {
  const p = s.players[player];
  // Elf archers are the finest bowmen there are, and there are not many of them.
  const odds: [UnitType, number][] = [['swordsman', 5], ['archer', 3], ...p.unlocked.filter((t) => common(t)).map((t): [UnitType, number] => [t, t === 'elfArcher' ? 2 : 3])];
  let roll = rand(s) * odds.reduce((n, [, w]) => n + w, 0);
  const type = (odds.find(([, w]) => (roll -= w) < 0) ?? odds[0])[0];
  p.volunteers[type] = (p.volunteers[type] ?? 0) + 1;
  return type;
}

/** A battle won against a real foe is talked of: often someone comes to serve the victor. */
export function victoryDraws(s: GameState, player: number, foes: number): void {
  if (foes < 2 || waiting(s, player) >= hallRoom(s, player) + 2 || rand(s) >= 0.5) return;
  report(s, player, `Your victory is talked of: ${UNITS[oneComes(s, player)].name} waits in your hall to serve you.`);
}

/** The start of a chieftain's month. */
export function gainVolunteers(s: GameState, player: number): void {
  const p = s.players[player];
  const due = drawOf(s, player);
  for (let n = Math.floor(due) + (rand(s) < due % 1 ? 1 : 0); n > 0 && waiting(s, player) < hallRoom(s, player); n--) oneComes(s, player);
  // Fame and a wide realm do not make more wizards.
  if (p.unlocked.includes('wizard') && rand(s) < 0.1) p.volunteers.wizard = Math.min(2, (p.volunteers.wizard ?? 0) + 1);

  const hero = HERO_OF_PATH[p.path], alive = s.armies.filter((a) => a.owner === player).flatMap((a) => a.units.filter((u) => isHero(u.type)).map((u) => u.id));
  const fallen = (p.heroes ?? []).some((id) => !alive.includes(id)), idle = p.volunteers[hero] ?? 0;
  p.heroes = alive;
  if (idle) return;
  // Need calls them; those who are well served rarely see another.
  const chance = fallen ? 1 : alive.length ? 0.06 / (1 + alive.length) : 0.15;
  if (rand(s) >= chance) return;
  p.volunteers[hero] = 1;
  report(s, player, fallen ? `Word of the fallen has spread: ${UNITS[hero].name} has come to take their place, and waits in your hall.` : `${UNITS[hero].name} has come to your hall and offers to serve you.`);
}
