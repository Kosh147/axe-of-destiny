// Lasting magic: what a thing does for as long as somebody holds it.

import type { PowerKind } from '../core/types';
import { moddable } from '../core/mods';

export interface PowerDef {
  /** 'realm': works from any hall or hero of the owner. 'group': for everyone marching with its bearer. 'self': for the bearer. */
  scope: 'realm' | 'group' | 'self';
  /** The few words shown beside the item. */
  brief: string;
  text: string;
}

export const POWERS: Record<PowerKind, PowerDef> = {
  income: { scope: 'realm', brief: '+20% taxes', text: 'Taxes from all your settlements are a fifth higher while you hold it' },
  trade: { scope: 'realm', brief: '+50% trade', text: 'Trade with other chieftains brings half as much again while you hold it' },
  growth: { scope: 'realm', brief: 'faster growth', text: 'Your settlements grow half as fast again while you hold it' },
  swift: { scope: 'group', brief: 'double march', text: 'Its bearer’s whole group marches twice as far each month' },
  mend: { scope: 'group', brief: 'mends wounds', text: 'In battle, everyone on its bearer’s side is healed a little every other round' },
  cauldron: { scope: 'group', brief: 'raises the fallen', text: 'After a battle won, some of the fallen of its bearer’s group rise again as living bones' },
  calm: { scope: 'group', brief: 'calms the sea', text: 'No storm touches the ship its bearer sails in' },
  wyrmbane: { scope: 'self', brief: '+5 melee against dragon-kind', text: 'Made for dragons, great and small, and for the serpents of the sea' },
  giantbane: { scope: 'self', brief: '+4 melee against giant-kind', text: 'Made for giants and all their kin' },
};

/** How much a bane adds to melee against its own kind of foe. */
export const BANE = { wyrm: 5, giant: 4 } as const;

export const INCOME_POWER = 1.2;
export const TRADE_POWER = 1.5;
export const GROWTH_POWER = 1.5;
/** Chance that one of the fallen climbs out of the cauldron. */
export const CAULDRON_CHANCE = 0.4;

// What a modification may change (see core/mods.ts).
moddable('powers', POWERS);
