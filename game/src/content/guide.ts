// The first months, step by step: a small card that says what to do next, for those who play for the first time.
// Each step looks at the state of the game to see whether it is done. Plain data; the texts name nobody's gods.

import { moddable } from '../core/mods';
import type { GameState, Player } from '../core/types';

export interface GuideStep {
  title: string;
  text: string;
  /** What is counted, and by how much it must have grown since the step was shown. Without `more`: it must be there. */
  count: (s: GameState, p: Player) => number;
  more?: number;
}
const bands = (s: GameState, p: Player) => s.armies.filter((a) => a.owner === p.id);
const home = (s: GameState, p: Player) => s.settlements.find((t) => t.id === p.capitalId);

export const GUIDE: GuideStep[] = [
  { title: 'Choose a quest', text: 'The gods ask for deeds and pay for them with gifts. Open the gods (G) and swear yourself to one of them.',
    count: (_s, p) => (p.quest.active || p.quest.completed.length ? 1 : 0) },
  { title: 'Lead your warriors out', text: 'Click a group on the map, then a place to go to. Click that place again, or press Go (O).',
    count: (s, p) => (bands(s, p).some((a) => { const h = home(s, p); return !h || a.x !== h.x || a.y !== h.y; }) ? 1 : 0) },
  { title: 'End the month', text: 'When nobody can move any more, press End turn (Enter). The others take their turns, and a new month begins.',
    count: (s) => s.turn, more: 1 },
  { title: 'Find your neighbours', text: 'Walk through the dark parts of the map. Hills and mountains cost more steps, roads and rivers help.',
    count: (_s, p) => p.explored.reduce((n, v) => n + v, 0), more: 45 },
  { title: 'Strike a small settlement', text: 'Click a settlement that belongs to nobody to see how many defend it. Then march into it with more warriors than that. Raid it, or settle it with your own people.',
    count: (_s, p) => p.stats.raids + p.stats.colonies, more: 1 },
  { title: 'Call up new warriors', text: 'Volunteers gather in your capital, more of them after a victory. Press R there to hire them.',
    count: (s, p) => bands(s, p).reduce((n, a) => n + a.units.length, 0), more: 1 },
  { title: 'Take land', text: 'Every settlement of your own pays taxes. Settle one that you have conquered, or lead a swordsman to an empty site and colonise it.',
    count: (s, p) => s.settlements.filter((t) => t.owner === p.id).length, more: 1 },
  { title: 'Finish your quest', text: 'The task is shown on the right when nothing is selected. Once it is done, the gods above speak to you as well, and the last of them has the last task of all.',
    count: (_s, p) => (p.quest.completed.length ? 1 : 0) },
];

export const guideTexts = (): string[] => GUIDE.flatMap((g) => [g.title, g.text]);
moddable('guide', GUIDE);
