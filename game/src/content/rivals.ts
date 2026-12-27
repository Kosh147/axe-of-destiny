// The tempers of the computer chieftains, one for each Path, and what they say when they act.
// The rules read the numbers (core/ai.ts); the words appear in the news and on the diplomacy screen.

import type { PathId } from '../core/types';
import type { VictoryChoice } from '../core/actions';
import { moddable } from '../core/mods';

export type Occasion = 'greed' | 'grudge' | 'envy' | 'gods' | 'tribute' | 'refused' | 'weary' | 'beaten';

export interface Temper {
  name: string;
  /** For the player: how to live beside them. */
  blurb: string;
  /** Appetite for war, 0–1. */
  war: number;
  /** How much stronger than a rival they want to be before a war. */
  odds: number;
  /** Months of war before they long for peace. */
  patience: number;
  /** How sorely another's glory irks them, 0–1. */
  envy: number;
  /** Whom they would rather fight. */
  prey: 'near' | 'weak' | 'rich' | 'great';
  /** What they do with a conquered place, when nothing else decides it. */
  taste: VictoryChoice;
  /** How many settlements they want before they are content to plunder. */
  land: number;
  /** The part of the warriors who should fight from afar. */
  bows: number;
  /** Castles for every settlement they own. */
  castles: number;
  /** How readily they demand tribute, 0–1. */
  tribute: number;
}

export const TEMPERS: Record<PathId, Temper> = {
  aesir: {
    name: 'Glory-seeker', blurb: 'Measures everyone against the songs. Leads the hunt against whoever stands highest with the gods, but keeps a sworn peace.',
    war: 0.6, odds: 1.05, patience: 22, envy: 1, prey: 'great', taste: 'sack', land: 18, bows: 0.4, castles: 0.2, tribute: 0.3,
  },
  vanir: {
    name: 'Patient settler', blurb: 'Takes land by the plough and guards it with castles. Slow to anger and glad to trade, but an old wrong is not forgotten.',
    war: 0.35, odds: 1.3, patience: 14, envy: 0.4, prey: 'near', taste: 'settle', land: 24, bows: 0.5, castles: 0.45, tribute: 0.1,
  },
  jotnar: {
    name: 'Burner of halls', blurb: 'Smells weakness from afar. Falls on whoever has the fewest warriors, and leaves ashes. Strong walls and a full war band earn respect.',
    war: 0.85, odds: 0.95, patience: 30, envy: 0.5, prey: 'weak', taste: 'burn', land: 16, bows: 0.3, castles: 0.1, tribute: 0.5,
  },
  dvergar: {
    name: 'Counter of silver', blurb: 'Loves a full chest, no matter whose. Demands tribute before fighting for it, and builds in stone.',
    war: 0.5, odds: 1.15, patience: 18, envy: 0.5, prey: 'rich', taste: 'sack', land: 20, bows: 0.35, castles: 0.4, tribute: 0.8,
  },
};

export const RIVAL_WORDS: Record<PathId, Record<Occasion, string>> = {
  aesir: {
    greed: 'There is no song about sharing a border.',
    grudge: 'I have counted your insults. Today I start paying them back.',
    envy: 'They sing too much of you. I mean to change the ending.',
    gods: 'The gods have asked me for a brave deed, and you were nearest.',
    tribute: 'Send silver, and my warriors will find another road.',
    refused: 'A proud answer. I shall have it carved on your stone.',
    weary: 'We have both given the skalds enough. Shall we go home?',
    beaten: 'You have won this verse. Let there be peace.',
  },
  vanir: {
    greed: 'Your fields lie well. They will lie better under my plough.',
    grudge: 'The forest forgets slowly, and I do not forget at all.',
    envy: 'The tallest tree takes the light from all the rest.',
    gods: 'I am sorry for this. The gods asked, and they do not ask twice.',
    tribute: 'A small gift keeps a hedge between neighbours green.',
    refused: 'As you wish. Bad harvests begin with bad manners.',
    weary: 'The fields are full of spears. I would rather see barley.',
    beaten: 'Enough. Let what is left of us sow in peace.',
  },
  jotnar: {
    greed: 'Your walls are low, your warriors are few, and I am cold.',
    grudge: 'You kicked the bear. Did you think it was a rug?',
    envy: 'They say you are great. Great things burn longer.',
    gods: 'Someone must burn. The gods did not say who, so I chose.',
    tribute: 'Gold or embers. I am happy with either.',
    refused: 'Good. I was hoping you would say that.',
    weary: 'Everything near is burnt already. Peace, until it grows back.',
    beaten: 'You bite hard for something so small. Peace.',
  },
  dvergar: {
    greed: 'I have weighed your treasury and your army. One is much heavier.',
    grudge: 'Every debt is written down. Yours has come due, with interest.',
    envy: 'Your glory has grown dear. I am here to bring the price down.',
    gods: 'The gods named a price. You are how I mean to pay it.',
    tribute: 'Consider it a toll. Wars cost far more; I have done the sums.',
    refused: 'Then I shall collect it myself, and charge for the walk.',
    weary: 'This war no longer pays. Let us close the account.',
    beaten: 'I know a bad bargain when I am in one. Peace.',
  },
};

// What a modification may change (see core/mods.ts).
moddable('tempers', TEMPERS);
moddable('rivalWords', RIVAL_WORDS);
