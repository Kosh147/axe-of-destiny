// Where a chieftain stands in the guided start (content/guide.ts).

import { GUIDE, type GuideStep } from '../content/guide';
import type { GameState } from './types';

export function beginGuide(s: GameState, player: number): void {
  const p = s.players[player];
  p.guide = { step: 0, from: GUIDE[0].count(s, p) };
}

/** The step to show now; goes past all that are done. Undefined when there is nothing left to show. */
export function guideNow(s: GameState, player: number): { step: GuideStep; at: number; of: number } | undefined {
  const p = s.players[player], g = p.guide;
  while (g) {
    const d = GUIDE[g.step];
    if (!d) { delete p.guide; return undefined; }
    const now = d.count(s, p);
    // What has shrunk since then, such as an army after a battle, is counted from there.
    if (d.more) g.from = Math.min(g.from, now);
    if (now < (d.more ? g.from + d.more : 1)) return { step: d, at: g.step + 1, of: GUIDE.length };
    g.step++;
    g.from = GUIDE[g.step]?.count(s, p) ?? 0;
  }
  return undefined;
}
