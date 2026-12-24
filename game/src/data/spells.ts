import type { SpellKind } from '../core/types';
import { moddable } from '../core/mods';

export interface SpellDef {
  name: string;
  range: number;
  target: 'enemy' | 'ally';
  /** Chance the target fails to dodge. */
  chance: number;
  text: string;
}

export const SPELLS: Record<SpellKind, SpellDef> = {
  fireball: { name: 'Thunderbolt', range: 6, target: 'enemy', chance: 0.85, text: 'Hurls lightning at an enemy in sight: 2 damage.' },
  heal: { name: 'Healing', range: 4, target: 'ally', chance: 1, text: 'Closes the wounds of an ally nearby.' },
  fear: { name: 'Dread', range: 5, target: 'enemy', chance: 0.7, text: 'Fills an enemy in sight with terror: it flees the field.' },
};

// What a modification may change (see core/mods.ts).
moddable('spells', SPELLS);
