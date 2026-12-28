import type { Difficulty, GameState } from '../core/types';
import { moddable } from '../core/mods';

export interface DifficultyDef {
  name: string;
  blurb: string;
  /** Multiplies how many militia a settlement can raise. */
  militia: number;
  /** Extra income for computer chieftains (less than nothing on Easy). */
  aiIncome: number;
  /** How many times stronger a computer army must be before it attacks. Below 1.5 they also think a doubtful
   * battle through beforehand, and several bands besiege a stronghold together. */
  aiCaution: number;
  /** The first turn on which a computer chieftain may start a war, and its appetite for war (1 = as its temper says). */
  aiWarFrom: number;
  aiBold: number;
  /** Chance each year that an army in open sea is struck by a storm or a serpent. */
  storm: number;
  /** How much of what the tales tell of the gods ask of a player. */
  quest: number;
}

export const DIFFICULTIES: Record<Difficulty, DifficultyDef> = {
  easy:   { name: 'Easy',   blurb: 'Calm seas, small militias, cautious rivals, lenient gods.', militia: 0.6, aiIncome: -0.25, aiCaution: 1.7, aiWarFrom: 30, aiBold: 0.5, storm: 0, quest: 0.5 },
  normal: { name: 'Normal', blurb: 'Storms at sea. Rivals take their chances.', militia: 0.75, aiIncome: 0.15, aiCaution: 1.15, aiWarFrom: 18, aiBold: 1, storm: 0.04, quest: 0.7 },
  hard:   { name: 'Hard',   blurb: 'Stronger militias, richer and bolder rivals, rough seas, demanding gods.', militia: 1.3, aiIncome: 0.35, aiCaution: 1.05, aiWarFrom: 12, aiBold: 1.3, storm: 0.07, quest: 1 },
  mythic: { name: 'Mythic', blurb: 'Every hall a fortress, every rival a wolf, serpents in the deep.', militia: 1.6, aiIncome: 0.55, aiCaution: 0.95, aiWarFrom: 8, aiBold: 1.7, storm: 0.1, quest: 1 },
};

export const difficultyOf = (s: GameState): DifficultyDef => DIFFICULTIES[s.settings.difficulty ?? 'normal'];

// What a modification may change (see core/mods.ts).
moddable('difficulties', DIFFICULTIES);
