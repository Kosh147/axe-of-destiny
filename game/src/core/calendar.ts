// The calendar: each turn is a month. The saga begins in March, when the ice breaks and the longships
// put to sea; the year turns over in January.

import type { GameState } from './types';

export const START_YEAR = 793;
/** The month the first turn falls in (0 = January). */
const FIRST_MONTH = 2;

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Month (0 = January) of a turn. */
export const monthOf = (turn: number) => (turn - 1 + FIRST_MONTH) % 12;
/** Year of a turn. */
export const yearOf = (turn: number) => START_YEAR + Math.floor((turn - 1 + FIRST_MONTH) / 12);
/** The date of the current turn, in English (translate the month for display). */
export const dateOf = (s: GameState) => ({ month: MONTHS[monthOf(s.turn)], year: yearOf(s.turn) });
