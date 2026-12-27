// A mountain of fire: a landmark for worlds that have one (table 'fireMountain' of a modification).
// It bars no road and gives nothing; the land about it is burnt, and its smoke is seen from everywhere.

import { idx } from './grid';
import { moddable } from './mods';
import type { GameState } from './types';
import { armiesAt, castleAt, lairAt, settlementAt, settlementById } from './world';

export const FIRE_MOUNTAIN = moddable('fireMountain', {
  on: false,
  name: 'Fire Mountain',
  text: '',
  /** On the world that is the same in every game, where it stands. */
  at: { x: -1, y: -1 },
  /** Elsewhere it rises near the seat of this Path. */
  near: 'jotnar',
  /** How many tiles away the land is still burnt. */
  reach: 11,
});

const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

/** Raise the mountain, once everything else is in its place. */
export function raiseMountain(s: GameState): void {
  if (!FIRE_MOUNTAIN.on) return;
  const seat = settlementById(s, s.players.find((p) => p.path === FIRE_MOUNTAIN.near)!.capitalId)!;
  const fixed = s.settings.world === 'europe' && FIRE_MOUNTAIN.at.x >= 0;
  let best = { x: -1, y: -1, score: -Infinity };
  for (let y = 1; y < s.height - 1; y++) for (let x = 1; x < s.width - 1; x++) {
    const t = s.terrain[idx(s, x, y)];
    if (t === 'ocean' || settlementAt(s, x, y) || castleAt(s, x, y) || lairAt(s, x, y) || armiesAt(s, x, y).length) continue;
    const d = far({ x, y }, seat);
    const score = fixed ? -far({ x, y }, FIRE_MOUNTAIN.at)
      : -Math.abs(d - 6) * 3 - s.settlements.filter((o) => far(o, { x, y }) < 3).length * 4 + (t === 'mountains' ? 5 : t === 'hills' ? 3 : 0);
    if (score > best.score) best = { x, y, score };
  }
  if (best.x < 0) return;
  s.fireMountain = { x: best.x, y: best.y };
  for (const p of s.players) p.explored[idx(s, best.x, best.y)] = 1;
}
