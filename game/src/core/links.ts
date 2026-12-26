// Roads and rivers as ways of trade (Extended): a settlement joined to the capital by road or by river pays more tax.

import { DIRS, idx, inBounds } from './grid';
import type { GameState, Settlement } from './types';

/** A joined settlement brings this much more, and never less than LINK_LEAST. */
const LINK_SHARE = 0.25, LINK_LEAST = 2;
/** The capital, as the market of them all, gains this for every settlement joined to it, up to HUB_MOST. */
const HUB_SHARE = 0.05, HUB_MOST = 0.3;

const extended = (s: GameState) => (s.settings.rules ?? 'extended') === 'extended';

/** The settlements joined to the capital by an unbroken way of roads and rivers (not the capital itself). */
export function linkedTowns(s: GameState, player: number): Set<number> {
  const out = new Set<number>(), cap = s.settlements.find((t) => t.id === s.players[player].capitalId);
  if (!cap || !extended(s)) return out;
  const towns = new Map(s.settlements.map((t) => [idx(s, t.x, t.y), t]));
  const seen = new Set([idx(s, cap.x, cap.y)]), queue = [cap as { x: number; y: number }];
  for (let k = 0; k < queue.length; k++) for (const d of DIRS) {
    const x = queue[k].x + d.x, y = queue[k].y + d.y;
    if (!inBounds(s, x, y)) continue;
    const i = idx(s, x, y);
    if (seen.has(i)) continue;
    const t = towns.get(i);
    // Goods do not pass through the town of another chieftain.
    if (t && t.owner !== null && t.owner !== player) continue;
    if (!s.roads[i] && !s.rivers[i] && t?.owner !== player) continue;
    seen.add(i);
    queue.push({ x, y });
    if (t && t.owner === player && t.pop > 0) out.add(t.id);
  }
  return out;
}

/** What roads and rivers add to the tax of a settlement that brings `tax` without them. */
export function linkGain(s: GameState, t: Settlement, tax: number, linked: Set<number>): number {
  if (!linked.size || tax <= 0) return 0;
  if (linked.has(t.id)) return Math.max(LINK_LEAST, Math.round(tax * LINK_SHARE));
  return t.id === s.players[t.owner!].capitalId ? Math.max(1, Math.round(tax * Math.min(HUB_MOST, linked.size * HUB_SHARE))) : 0;
}
