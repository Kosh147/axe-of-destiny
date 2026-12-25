// The calendar: each turn is a month. The saga begins in March, when the ice breaks and the longships
// put to sea; the year turns over in January.

import type { GameState } from './types';
import { moddable, moddableValue } from './mods';

export let START_YEAR = 793;
/** The month the first turn falls in (0 = January). */
const FIRST_MONTH = 2;

/** The Norse months, as Snorri lists them in the Language of Poetry (Skáldskaparmál, about 1220), the oldest
 * full list there is. Each began in the middle of one of ours; here it stands for the one it began in. */
export const MONTHS = ['Þorri', 'Gói', 'Einmánuðr', 'Gaukmánuðr', 'Eggtíð', 'Sólmánuðr', 'Heyannir', 'Kornskurðarmánuðr', 'Haustmánuðr', 'Gormánuðr', 'Frermánuðr', 'Hrútmánuðr'];
/** What each name means, and when it falls. */
export const MONTH_NOTES = [
  'Thorri, the frost spirit: mid-January to mid-February', 'Gói, daughter of Thorri: mid-February to mid-March',
  'The lone month, last of winter: mid-March to mid-April', 'The cuckoo month, first of summer: mid-April to mid-May',
  'The egg time, when nests are gathered: mid-May to mid-June', 'The sun month: mid-June to mid-July',
  'The haymaking: mid-July to mid-August', 'The corn-cutting month: mid-August to mid-September',
  'The autumn month: mid-September to mid-October', 'The slaughter month, first of winter: mid-October to mid-November',
  'The frost month: mid-November to mid-December', 'The ram month, with Yule in it: mid-December to mid-January',
];

/** Month (0 = January) of a turn. */
export const monthOf = (turn: number) => (turn - 1 + FIRST_MONTH) % 12;
/** Year of a turn. */
export const yearOf = (turn: number) => START_YEAR + Math.floor((turn - 1 + FIRST_MONTH) / 12);
/** The date of the current turn (translate the month and its note for display). */
export const dateOf = (s: Pick<GameState, 'turn'>) => ({ month: MONTHS[monthOf(s.turn)], note: MONTH_NOTES[monthOf(s.turn)], year: yearOf(s.turn) });

// What a modification may change (see core/mods.ts).
moddable('months', MONTHS);
moddable('monthNotes', MONTH_NOTES);
moddableValue('startYear', START_YEAR, (v) => { START_YEAR = v; });
