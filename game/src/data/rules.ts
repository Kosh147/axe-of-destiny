// Switches and measures of the rules themselves, so that Classic can keep to the original's (src/mods/classic) and each
// Extended game can have a rule of its own. What stands here is Extended as the Northern saga plays it.

import { moddable } from '../core/mods';

/** What one game has and no other: see core/special.ts. */
export type SpecialRule = 'winter' | 'tribute' | 'shadow' | 'rome';

export const RULES = moddable('rules', {
  /** Far settlements send home a smaller part of their tax. */
  wayTax: true,
  /** Warriors beyond the first twenty eat at the chieftain's table. */
  keep: true,
  /** Swords for hire when nobody waits in the hall. */
  hire: true,
  /** To fall upon a neutral chieftain's warriors is shameful. */
  ambushShame: true,
  /** Whoever cuts down trade earns less for a month: a tenth, half or all of the taxes for one, two or three steps. */
  tradeFine: false,
  /** Of the partners' joint taxes, by the level of trade. */
  tradeShare: [0, 0.05, 0.1, 0.2],
  /** A warrior beside a foe may not step up to another one. */
  zones: false,
  /** Those who are attacked may leave the field too. */
  defendersRun: true,
  /** The part of a settlement's production that its owner takes each month, when the storehouse is full. */
  taxShare: 0.625,
  /** How surely a shot finds its mark: at the least, and for each point of the bow. */
  aim: [0.3, 0.08],
  /** How many months of goods a storehouse holds. */
  store: 6,
  /** Steps of those who fly; through the streets of a town; over a stream on foot (0: a little more than the land beside it). */
  flyCost: 2,
  streets: 1,
  ford: 0,
  /** Longships row up streams too, at this cost (0: only up great rivers). */
  streamOars: 0,
  special: 'winter' as SpecialRule | '',
});

/** What the rule of a game is called, and what it means for whoever plays it. */
export const SPECIAL_ABOUT: Record<SpecialRule, { name: string; text: string }> = {
  winter: { name: 'Long winters', text: 'From December to February rivers freeze: anyone can walk across, and ships lie fast in them. Off the roads the snow makes every step slower, and no settlement grows' },
  tribute: { name: 'The winter round', text: 'From November to February a band that comes to one of your settlements collects its tribute, half as much again if a hero leads it. From April to October places beside a river pay a quarter more' },
  shadow: { name: 'The creeping shadow', text: 'A shadow spreads from the mountain of fire. Under it free settlements pay a quarter less and do not grow, and the servants of the mountain march faster. Clear dens and take settlements from its servants to drive it back' },
  rome: { name: 'What the legions left', text: 'Old forts stand in the land: a group can restore one for less than a new castle costs, and its road with it. And now and then raiders land on the shore' },
};
export const SPECIAL_NEWS = {
  frost: 'The rivers have frozen. Ships lie fast in them, and off the roads the snow is deep.',
  thaw: 'The ice has gone out of the rivers with a noise like a battle. The roads are mud, but they are roads.',
  round: 'The time of the winter round has come. Lead your warriors from settlement to settlement, and each will pay its tribute.',
  boats: 'The rivers are open, and the first boats have been seen on them.',
};
