// Longships (and flying ships) left on land. A group can leave its ship on a shore or by a river and walk
// on unburdened, and any of its owner's groups can take a ship they find there again. A ship left
// unguarded is taken by any foe who comes upon it, and the ship of a fallen crew goes to the victor.

import { relation } from './diplomacy';
import { idx, neighbors } from './grid';
import { report } from './news';
import type { Army, GameState, ShipMagic } from './types';
import { armyById, newId } from './world';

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

/** A foe who walks onto an unguarded ship takes it, unless the two are at peace. */
export function seizeShipsAt(s: GameState, a: Army): void {
  const here = beachedAt(s, a.x, a.y).filter((b) => b.owner !== a.owner && relation(s, a.owner, b.owner) !== 'peace');
  if (!here.length) return;
  if (s.armies.some((o) => o.x === a.x && o.y === a.y && here.some((b) => b.owner === o.owner))) return;
  for (const b of here) {
    report(s, b.owner, `${s.players[a.owner].name} took a ship of yours left on the shore.`, a);
    b.owner = a.owner;
  }
  report(s, a.owner, `Your warriors took ${here.length === 1 ? 'a ship' : `${here.length} ships`} left on the shore.`, a);
}

/** The nearest settlement of theirs that a ship can reach. */
function harbourOf(s: GameState, owner: number, p: { x: number; y: number }) {
  const d = (t: { x: number; y: number }) => Math.max(Math.abs(t.x - p.x), Math.abs(t.y - p.y));
  return s.settlements.filter((t) => t.owner === owner && [...neighbors(s, t.x, t.y)].some((n) => s.terrain[idx(s, n.x, n.y)] === 'ocean'))
    .sort((x, y) => d(x) - d(y))[0];
}

/** A crew has fallen, and its ship is the victor's. On land it lies where it is. At sea the victors keep the better of the
 * two and send the other to their nearest harbour. `to` is null when townsfolk or monsters won: then a ship on
 * land waits for its old owner, or for whoever comes first. */
export function captureShip(s: GameState, lost: Army, to: number | null, victor?: Army): void {
  if (!lost.ship) return;
  const prize = { sky: !!lost.sky, magic: lost.magic };
  const land = s.terrain[idx(s, lost.x, lost.y)] !== 'ocean';
  lost.ship = lost.sky = false;
  const lay = (owner: number, x: number, y: number, ship: typeof prize) =>
    (s.beached ??= []).push({ id: newId(s), owner, x, y, sky: ship.sky, ...(ship.magic && { magic: ship.magic }) });
  if (to === null) { if (land) lay(lost.owner, lost.x, lost.y, prize); return; }
  report(s, lost.owner, `Your ship has fallen into the hands of ${s.players[to].name}.`, lost);
  if (land) {
    lay(to, lost.x, lost.y, prize);
    return report(s, to, 'You have captured a ship. It lies where its crew fell: a group without a ship can take it there.', lost);
  }
  if (victor?.ship && shipWorth(prize) > shipWorth(victor)) {
    const old = { sky: !!victor.sky, magic: victor.magic };
    victor.sky = prize.sky;
    if (prize.magic) victor.magic = prize.magic; else delete victor.magic;
    Object.assign(prize, { magic: undefined }, old);
  }
  const port = harbourOf(s, to, lost);
  if (!port) return report(s, to, 'You have captured a ship, but there is no harbour of yours to bring it to, and it is let go on the tide.', lost);
  lay(to, port.x, port.y, prize);
  report(s, to, `You have captured a ship. A few of your men bring it to ${port.name}.`, port);
}
