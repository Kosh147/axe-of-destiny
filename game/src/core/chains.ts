// Tales in several parts (content/chains.ts): when one begins, where each part of it waits, and when it is forgotten.

import { CHAIN_STEPS, CHAINS } from '../content/chains';
import { landRoute } from './building';
import { disc, idx } from './grid';
import { newLair, unchart } from './lairs';
import { report } from './news';
import { rand } from './rng';
import type { GameState } from './types';
import { castleAt, lairAt, newId, settlementAt, settlementById } from './world';

/** Not before this month, not sooner after the last one, how likely in each month after that, and how long a place waits. */
const FROM = 7, REST = 9, CHANCE = 0.2, WAITS = 24;

const extended = (s: GameState) => (s.settings.rules ?? 'extended') === 'extended';

/** Put the next part of the tale somewhere the chieftain's people can walk to, and mark it on the chart. */
export function tellOn(s: GameState, player: number, step: string, from: { x: number; y: number }): boolean {
  const p = s.players[player], home = settlementById(s, p.capitalId) ?? from, [lo, hi] = CHAIN_STEPS[step].far === 'near' ? [3, 7] : [7, 13];
  if (CHAIN_STEPS[step].den) {
    // The nearest den that can be walked to, or a new one.
    const dens = () => s.lairs.filter((l) => !l.roams && l.kind !== 'wyrm' && !(p.tale?.den && l.x === p.tale.x && l.y === p.tale.y)).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y)).slice(0, 6).find((l) => landRoute(s, home, l));
    const l = dens() ?? (newLair(s) && dens());
    if (!l) return false;
    unchart(l);
    for (const t of disc(s, l.x, l.y, 1)) p.explored[idx(s, t.x, t.y)] = 1;
    p.tale = { step, x: l.x, y: l.y, den: true };
    return true;
  }
  const free = [...disc(s, from.x, from.y, hi)].filter((q) => {
    const t = s.terrain[idx(s, q.x, q.y)];
    return Math.max(Math.abs(q.x - from.x), Math.abs(q.y - from.y)) >= lo && t !== 'ocean' && !settlementAt(s, q.x, q.y) && !castleAt(s, q.x, q.y) && !lairAt(s, q.x, q.y)
      && !s.armies.some((a) => a.x === q.x && a.y === q.y) && !(s.sights ?? []).some((o) => o.x === q.x && o.y === q.y) && !(s.fireMountain?.x === q.x && s.fireMountain.y === q.y);
  });
  for (let k = 0; k < 10 && free.length; k++) {
    const at = free.splice(Math.floor(rand(s) * free.length), 1)[0];
    if (!landRoute(s, home, at)) continue;
    (s.sights ??= []).push({ id: newId(s), x: at.x, y: at.y, meeting: step, until: s.turn + WAITS, for: player });
    for (const t of disc(s, at.x, at.y, 1)) p.explored[idx(s, t.x, t.y)] = 1;
    p.tale = { step, x: at.x, y: at.y };
    return true;
  }
  return false;
}

/** The tale is over, one way or another. */
export function endTale(s: GameState, player: number): void {
  const p = s.players[player];
  delete p.tale;
  p.taleAt = s.turn;
}

/** At the start of a player's month. */
export function talesGoOn(s: GameState, player: number): void {
  const p = s.players[player];
  if (!extended(s) || p.kind !== 'human') return;
  if (p.tale) {
    const { den, x, y } = p.tale;
    if (den ? s.lairs.some((l) => !l.roams && l.x === x && l.y === y) : s.sights?.some((q) => q.for === player)) return;
    report(s, player, 'Nobody came, and the tale has gone on without you.', p.tale);
    return endTale(s, player);
  }
  const left = Object.keys(CHAINS).filter((k) => !p.tales?.includes(k)), home = settlementById(s, p.capitalId);
  if (!home || !left.length || s.turn < FROM || s.turn - (p.taleAt ?? -99) < REST || rand(s) >= CHANCE) return;
  const id = left[Math.floor(rand(s) * left.length)];
  if (!tellOn(s, player, CHAINS[id].first, home)) return;
  (p.tales ??= []).push(id);
  report(s, player, `A tale begins. ${CHAINS[id].heard}`, p.tale);
}
