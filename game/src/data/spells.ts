import type { MapSpell, SpellKind } from '../core/types';
import { moddable } from '../core/mods';

export interface SpellDef {
  name: string;
  range: number;
  /** 'self': nobody to aim at. */
  target: 'enemy' | 'ally' | 'self';
  /** Cast on the map, not in battle. */
  map?: boolean;
  /** Chance the target fails to dodge. */
  chance: number;
  text: string;
}

export const SPELLS: Record<SpellKind, SpellDef> = {
  fireball: { name: 'Thunderbolt', range: 6, target: 'enemy', chance: 0.85, text: 'Hurls lightning at an enemy in sight: 2 damage.' },
  heal: { name: 'Healing', range: 4, target: 'ally', chance: 1, text: 'Closes the wounds of an ally nearby.' },
  fear: { name: 'Dread', range: 5, target: 'enemy', chance: 0.7, text: 'Fills an enemy in sight with terror: it flees the field.' },
  bind: { name: 'Binding', range: 5, target: 'enemy', chance: 0.8, text: 'Roots an enemy in sight to the spot: it can neither act nor strike back until it is hurt, for three rounds at most.' },
  summon: { name: 'Drake-call', range: 0, target: 'self', chance: 1, text: 'A young drake comes down beside the caller and fights for you until the battle is over.' },
  storm: { name: 'Storm', range: 1, target: 'enemy', chance: 0.9, map: true, text: 'Raises a storm over a foe’s ship next to you: a third of the crew is washed overboard.' },
  slay: { name: 'Unseen Blade', range: 1, target: 'enemy', chance: 0.7, map: true, text: 'The strongest warrior in a camp or garrison next to you is found dead in the morning, unless they wake in time.' },
  pilfer: { name: 'Pilfering', range: 1, target: 'enemy', chance: 0.9, map: true, text: 'Small hands empty the storehouse of a settlement next to you and bring you everything in it.' },
  wither: { name: 'Withering', range: 1, target: 'enemy', chance: 0.9, map: true, text: 'A pestilence takes half the families of a settlement next to you and spoils its storehouse.' },
  tunnel: { name: 'Undermining', range: 1, target: 'enemy', chance: 1, map: true, text: 'Things under the earth bring down the walls of a place next to you. It takes two months to raise them again.' },
};

export const isMapSpell = (k: SpellKind): k is MapSpell => !!SPELLS[k].map;

// What a modification may change (see core/mods.ts).
moddable('spells', SPELLS);
