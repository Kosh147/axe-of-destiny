// What time of the year it is, for the rules that know seasons. Kept apart from core/special.ts, because the
// measures of the road (core/world.ts) need it and everything else needs them.

import { RULES, type SpecialRule } from '../data/rules';
import { monthOf } from './calendar';
import type { GameState } from './types';

/** The rule that this game has and the others have not. Games begun before 0.46 go on without. */
export const specialOf = (s: Pick<GameState, 'settings'>): SpecialRule | '' =>
  s.settings.special && s.settings.rules !== 'core' ? RULES.special : '';

const FROST = [11, 0, 1], TRIBUTE = [10, 11, 0, 1];
/** December to February: rivers are frozen, and the roadless land lies under snow. */
export const isWinter = (s: GameState): boolean => specialOf(s) === 'winter' && FROST.includes(monthOf(s.turn));
/** November to February: the lord goes round the land, and is fed and paid wherever he comes. */
export const isRound = (s: GameState): boolean => specialOf(s) === 'tribute' && TRIBUTE.includes(monthOf(s.turn));
/** April to October: the rivers are open, and full of boats. */
export const riversOpen = (s: GameState): boolean => specialOf(s) === 'tribute' && monthOf(s.turn) >= 3 && monthOf(s.turn) <= 9;
