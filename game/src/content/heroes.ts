// Heroes who grow (Extended): the names they go by, and what they learn on the way. Plain data; core/heroes.ts reads it.

import { moddable } from '../core/mods';
import { heroNamesOf, heroWomenOf } from '../mods/heroNames';
import type { HeroTrait, PathId } from '../core/types';

export interface TraitDef {
  /** What is added to the hero's name: "Ulf Hard-hand". */
  by: string;
  name: string;
  text: string;
}
export const HERO_TRAITS: Record<HeroTrait, TraitDef> = {
  strong: { by: 'Hard-hand', name: 'A hard hand', text: '+1 melee' },
  tough: { by: 'Thick-skin', name: 'A thick skin', text: '+2 hit points' },
  path: { by: 'Far-walker', name: 'A light foot', text: 'The whole group marches 1 farther each month' },
  famed: { by: 'Loud-name', name: 'A loud name', text: '+1 glory for every battle won' },
  lucky: { by: 'Full-purse', name: 'A deep purse', text: '+25 gold for every battle won' },
};

/** Victories after which a hero has learnt something. */
export const GROWS_AT = [3, 8];

/** What the heroes of each people are called. */
export const HERO_NAMES: Record<PathId, string[]> = moddable('heroNames', heroNamesOf('norse'));
export const HERO_WOMEN: Record<PathId, string[]> = moddable('heroWomen', heroWomenOf('norse'));
moddable('heroTraits', HERO_TRAITS);

export const heroTexts = (): string[] => [...Object.values(HERO_TRAITS).flatMap((t) => [t.by, t.name, t.text]), ...Object.values(HERO_NAMES).flat(), ...Object.values(HERO_WOMEN).flat()];
