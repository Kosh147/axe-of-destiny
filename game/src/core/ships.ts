// Longships (and flying ships) left on land. A group can leave its ship on a shore or by a river and walk
// on unburdened, and any of its owner's groups can take a ship they find there again. A ship left
// unguarded is burned by any foe who comes upon it.

import { relation } from './diplomacy';
import { idx } from './grid';
import type { Army, GameState, ShipMagic } from './types';
import { armyById, newId } from './world';

const report = (s: GameState, player: number, msg: string) => (s.reports[player] ??= []).push(msg);

/** Which of two ships anyone would rather have: one that flies, then one no storm can reach, then one for the rivers. */
export const shipWorth = (x: { sky?: boolean; magic?: ShipMagic }): number => (x.sky ? 3 : x.magic === 'storm' ? 2 : x.magic === 'river' ? 1 : 0);

export const beachedAt = (s: GameState, x: number, y: number, owner?: number) =>
  (s.beached ?? []).filter((b) => b.x === x && b.y === y && (owner === undefined || b.owner === owner));

export function cannotLeaveShip(s: GameState, a: Army): string | null {
  if (!a.ship && !a.sky) return 'This group has no ship.';
  if (s.terrain[idx(s, a.x, a.y)] === 'ocean') return 'Not at sea.';
  return null;
}

/** The group draws its ship up on the land here and goes on without it. */
export function leaveShip(s: GameState, armyId: number): string | null {
  const a = armyById(s, armyId);
  if (!a) return 'No such army.';
  const err = cannotLeaveShip(s, a);
  if (err) return err;
  (s.beached ??= []).push({ id: newId(s), owner: a.owner, x: a.x, y: a.y, sky: !!a.sky, ...(a.magic && { magic: a.magic }) });
  a.ship = false;
  a.sky = false;
  delete a.magic;
  return null;
}

export function cannotTakeShip(s: GameState, a: Army): string | null {
  if (a.ship || a.sky) return 'This group already has a ship.';
  if (!beachedAt(s, a.x, a.y, a.owner).length) return 'No ship of yours lies here.';
  return null;
}

/** The group launches a ship of theirs that lies here (the best first). */
export function takeShip(s: GameState, armyId: number): string | null {
  const a = armyById(s, armyId);
  if (!a) return 'No such army.';
  const err = cannotTakeShip(s, a);
  if (err) return err;
  const here = beachedAt(s, a.x, a.y, a.owner).sort((p, q) => shipWorth(q) - shipWorth(p));
  const ship = here[0];
  s.beached = s.beached.filter((b) => b !== ship);
  a.ship = true;
  a.sky = ship.sky;
  if (ship.magic) a.magic = ship.magic; else delete a.magic;
  return null;
}

/** When two groups join, a second ship is left on the shore rather than lost (at sea it goes down with the crew's
 * goodwill: one ship carries them all). */
export function joinShips(s: GameState, into: Army, from: Army): void {
  const land = s.terrain[idx(s, into.x, into.y)] !== 'ocean';
  if (from.ship && into.ship && land) {
    // Keep the better ship and draw the other up here.
    const [keep, spare] = shipWorth(from) > shipWorth(into) ? [from, into] : [into, from];
    const { sky, magic } = keep;
    (s.beached ??= []).push({ id: newId(s), owner: into.owner, x: into.x, y: into.y, sky: !!spare.sky, ...(spare.magic && { magic: spare.magic }) });
    into.sky = sky;
    if (magic) into.magic = magic; else delete into.magic;
    return;
  }
  if (shipWorth(from) > shipWorth(into)) { into.sky = from.sky; if (from.magic) into.magic = from.magic; else delete into.magic; }
  into.ship ||= from.ship;
}

/** A foe who walks onto an unguarded ship burns it, unless the two are at peace. */
export function burnShipsAt(s: GameState, a: Army): void {
  const here = beachedAt(s, a.x, a.y).filter((b) => b.owner !== a.owner && relation(s, a.owner, b.owner) !== 'peace');
  if (!here.length) return;
  if (s.armies.some((o) => o.x === a.x && o.y === a.y && here.some((b) => b.owner === o.owner))) return;
  s.beached = s.beached.filter((b) => !here.includes(b));
  for (const b of here) report(s, b.owner, `${s.players[a.owner].name} burned a ship of yours left on the shore.`);
  report(s, a.owner, `Your warriors burned ${here.length === 1 ? 'a ship' : `${here.length} ships`} left on the shore.`);
}
