import type { Difficulty, GameState } from '../core/types';

export interface DifficultyDef {
  name: string;
  blurb: string;
  /** Multiplies how many militia a settlement can raise. */
  militia: number;
  /** Extra income for computer chieftains. */
  aiIncome: number;
  /** How many times stronger a computer army must be before it attacks. */
  aiCaution: number;
  /** Chance each year that an army in open sea is struck by a storm or a serpent. */
  storm: number;
}

export const DIFFICULTIES: Record<Difficulty, DifficultyDef> = {
  easy:   { name: 'Easy',   blurb: 'Calm seas, small militias, cautious rivals.', militia: 0.7, aiIncome: 0, aiCaution: 2.0, storm: 0 },
  normal: { name: 'Normal', blurb: 'Storms at sea. Rivals take their chances.', militia: 1, aiIncome: 0, aiCaution: 1.6, storm: 0.04 },
  hard:   { name: 'Hard',   blurb: 'Stronger militias, richer and bolder rivals, rough seas.', militia: 1.3, aiIncome: 0.2, aiCaution: 1.35, storm: 0.07 },
  mythic: { name: 'Mythic', blurb: 'Every hall a fortress, every rival a wolf, serpents in the deep.', militia: 1.6, aiIncome: 0.4, aiCaution: 1.2, storm: 0.1 },
};

export const difficultyOf = (s: GameState): DifficultyDef => DIFFICULTIES[s.settings.difficulty ?? 'normal'];
