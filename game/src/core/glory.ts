// Glory: how loudly the name of a chieftain is sung. One number for deeds and for good faith: the favour of the
// gods, kept treaties and slain monsters raise it; broken oaths, ambushes and flight lower it. It draws warriors to
// the hall, weighs in every bargain, and ranks the chieftains at the end.

import { QUEST_BY_ID, type QuestDef } from '../content/quests';
import type { GameState, Player } from './types';

/** What a chieftain begins with. */
export const GLORY_START = 50;

/** What shameful deeds cost at the least. The better the name, the more there is to lose: as many hundredths of it. */
export const SHAME = { oathbreaking: 25, treachery: 15, endPeace: 15, ambush: 10, retreat: 5, hostage: 20, kinWar: 10, lessTrade: 2 };

export const gloryFor = (q: QuestDef) => (q.final ? 100 : q.tier * 10);

/** What a shameful deed of weight `n` would cost this one now. */
export const shameOf = (p: Pick<Player, 'glory'>, n: number): number => Math.min(p.glory, Math.max(n, Math.round((p.glory * n) / 100)));

/** Gains are counted as they are; losses grow with the name (see SHAME). Returns the change. */
export function changeGlory(s: GameState, player: number, delta: number): number {
  const p = s.players[player], d = delta < 0 ? -shameOf(p, -delta) : delta;
  p.glory += d;
  return d;
}

/** To run from a field is a small shame, the same for every name. Returns what was lost. */
export function ranAway(s: GameState, player: number): number {
  const p = s.players[player], lost = Math.min(p.glory, SHAME.retreat);
  p.glory -= lost;
  return lost;
}

/** What a battle won against a chieftain's warriors as many as one's own, or more, adds to the name. */
export const FAIR_FIGHT = 2;

/** The part of the glory that the gods' quests have brought. */
export const deedsOf = (p: Player): number => p.quest.completed.reduce((n, id) => { const q = QUEST_BY_ID.get(id); return n + (q ? gloryFor(q) : 0); }, 0);

/** Is this name still being mended by the treaties kept? Up to 60 above the deeds, and 10 more for each peace. */
export const mending = (p: Player, peaces: number): boolean => peaces > 0 && p.glory < deedsOf(p) + 60 + 10 * peaces;

/** How far others trust and respect this one, -50 to 50. Good faith counts for most, great deeds for some. */
export const standingOf = (p: Player): number => {
  const deeds = deedsOf(p);
  return Math.max(-50, Math.min(50, p.glory - deeds - GLORY_START + deeds / 15));
};

/** How readily warriors come to serve such a name: 0.6 for the shamed, 1 at the start, 1.8 for the greatest. */
export const gloryDraw = (p: Pick<Player, 'glory'>): number =>
  0.6 + Math.min(GLORY_START, p.glory) / 125 + Math.min(0.8, Math.max(0, p.glory - GLORY_START) / 250);
