// Classic: the rules and numbers of the 1994 original, as the tables of its manual give them. It is a modification like the
// others, only it is never offered as a game of its own: every new Classic game is played by it (core/mods.ts, `modOf`).
// Classic games begun before 0.45 go on by the numbers they were begun with.

import type { Mod } from '../../core/mods';
import type { UnitDef } from '../../data/units';
import type { QuestDef, Reward } from '../../content/quests';
import type { Blessing } from '../../core/types';

type Change = Partial<UnitDef>;
const wizard = (move: number, more: Change = {}): Change => ({ melee: 2, missile: 8, range: 8, hp: 4, move, ...more });

/** Melee, missile, defence, movement and price, as in Appendix D. A bow carries as far as its rating. */
const UNITS: Record<string, Change> = {
  hero: { melee: 6, hp: 5, move: 16, cost: 100 },
  elfLord: { melee: 3, missile: 6, range: 6, hp: 6, move: 18, cost: 100, pace: { forest: 3 } },
  jotun: { melee: 6, hp: 6, move: 16, cost: 100, regen: 1 },
  thane: { melee: 6, hp: 6, move: 12, cost: 100, pace: { hills: 2, mountains: 3 } },
  swordsman: { melee: 4, hp: 3, move: 12, cost: 40 },
  archer: { melee: 2, missile: 4, range: 4, hp: 2, move: 12, cost: 50 },
  wizard: wizard(12),
  berserker: { melee: 5, hp: 4, move: 12, cost: 60 },
  elfArcher: { melee: 2, missile: 5, range: 5, hp: 3, move: 14, cost: 60, pace: { forest: 3 } },
  troll: { melee: 5, hp: 4, move: 14, cost: 60 },
  dwarf: { melee: 5, hp: 4, move: 10, cost: 60, pace: { hills: 2, mountains: 3 } },
  drake: { melee: 7, hp: 7, move: 18 },
  skeleton: { melee: 5, hp: 3, move: 12, seaCost: 4 },
  ogre: { melee: 6, hp: 5, move: 14 },
  fireGiant: { melee: 7, hp: 7, move: 14, pace: { hills: 2, mountains: 3 } },
  frostGiant: { melee: 7, hp: 7, move: 14, pace: { mountains: 4 } },
  valkyrie: { move: 18 },
  seaWizard: wizard(12),
  windWizard: wizard(18),
  fireWizard: wizard(12, { pace: { hills: 2, mountains: 2 } }),
  necromancer: wizard(15, { seaCost: 4 }),
  farmer: { melee: 2, hp: 1 },
  slinger: { melee: 1, missile: 2, range: 2, hp: 1 },
  monk: { melee: 3, hp: 2 },
  // The original's knights, and its lords, who are the better swordsmen.
  knight: { melee: 4, hp: 3 },
  housecarl: { melee: 5, hp: 4 },
  wyrm: { melee: 8, missile: 9, range: 9, hp: 9 },
  serpent: { melee: 8, missile: 9, range: 9, hp: 9 },
};

const blessing = (terrain: Blessing['terrain'], y: Blessing['yield'], name: string): Reward => ({ type: 'blessing', blessing: { terrain, yield: y, name } });
/** The original's gods could bless every kind of land and its rivers too. These come on top of what the god gives already. */
const BLESSINGS: Record<string, Reward> = {
  'vanir.nerthus': blessing('river', 'food', 'Water Meadows'),
  'dvergar.andvari': blessing('river', 'goods', 'Gold from the Waterfall'),
  'jotnar.thrym': blessing('mountains', 'food', 'Mountain Pastures'),
  'jotnar.skadi': blessing('tundra', 'goods', 'Furs of the North'),
};

export const CLASSIC: Mod = {
  id: 'classic',
  name: 'Classic',
  blurb: '',
  hidden: true,
  tables: {
    units: UNITS,
    terrain: { tundra: { cost: 2 }, hills: { cost: 3 } },
    quests: (base: QuestDef[]) => base.map((q) => (BLESSINGS[q.id] ? { ...q, rewards: [...q.rewards, BLESSINGS[q.id]] } : q)),
    rules: {
      wayTax: false, keep: false, hire: false, ambushShame: false, tradeFine: true, tradeShare: [0, 0.05, 0.1, 0.25],
      zones: true, defendersRun: false, store: 5,
      // The manual gives no measure for these two. With no keep to pay and bows that carry this far, they must be lower than elsewhere.
      taxShare: 0.42, aim: [0.2, 0.06], flyCost: 1, streets: 2, ford: 4, streamOars: 2, special: '',
    },
  },
};
