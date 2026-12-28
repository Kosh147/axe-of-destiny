// Barks, epitaphs and wry asides: the saga's sense of humour. All original lines, kept short so
// they fit a speech bubble. Picked at random in the UI only (never in the rules, which stay seeded).

import type { UnitType } from '../core/types';
import type { Race } from '../render/figures';
import { moddable } from '../core/mods';

export const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
/** True with chance p: for "sometimes" jokes, so they stay fresh. */
export const sometimes = (p: number) => Math.random() < p;

type Moment = 'start' | 'kill' | 'hurt' | 'miss' | 'flee' | 'sally' | 'bash' | 'win' | 'dying';

const COMMON: Record<Moment, string[]> = {
  start: ['For glory!', 'Shields up!', 'Is it too late to be a fisherman?', 'Who forgot the mead?', 'Today is a good day to die. Tomorrow is better.', 'Stand close, lads.', 'Odin is watching. Look busy.', "I had a dream about this. I was winning. It was the other side’s dream.", "Does anyone else need to go first?", "Which of them is the small one? I want the small one."],
  kill: ['Next!', 'Ha!', 'That one owed me money.', 'Down you go.', 'Tell Odin I said hello.', 'Was that the chief? No? Pity.', 'One for the saga!', "Sorry! No, wait. Not sorry.", "And that was my bad hand.", "Put that in the poem!"],
  hurt: ['Ow!', 'Just a scratch!', 'Not the face!', 'I needed that arm.', 'Is that mine?', 'That will scar nicely.', 'Mother warned me.', "That was my good shirt!", "I felt that one tomorrow."],
  miss: ['Missed!', 'Too slow!', 'Was that meant for me?', 'My grandmother aims better.', 'Wind took it.', "I moved. You are welcome.", "Were you aiming at the hill?"],
  flee: ['Strategic retreat!', 'I left the stove on!', 'Run!', 'Not today!', 'Valhalla can wait.', "I am not running. I am leading, that way.", "Legs, now is your time!"],
  sally: ['Out! Out! At them!', 'Enough of this!', 'Open up, we go hunting!', 'They want a fight? Give them one!'],
  bash: ['Knock knock!', 'Open up!', 'Put your back into it!', 'Is anyone home?'],
  win: ['Victory!', 'Loot first, songs later.', 'Who is buying the mead?', 'Easy. Mostly.', "We won? We won! Act normal.", "Did anybody bring a cart?"],
  dying: ['Tell my goat… I loved her…', 'I see… a hall… with benches…', 'Avenge me… or don\'t…', 'It was the ladder…', 'Bury me with my spoon…', 'At least it wasn\'t the plague…', "Feed my cat… not the grey one…", "I left… the soup… on…"],
};

const BY_RACE: Partial<Record<Race, Partial<Record<Moment, string[]>>>> = {
  dwarf: {
    start: ['Mind the beards!', 'Short? I\'ll show you short!', 'Gold first, questions later.', 'Taller they are, harder they fall.'],
    kill: ['Timber!', 'That\'s ankle height for you!', 'Check its pockets.'],
    hurt: ['Me beard! Not the beard!', 'Is that a dent in me helm?'],
    flee: ['Tactical tunnelling!'],
  },
  elf: {
    start: ['Try not to bleed on my cloak.', 'How rustic.', 'This will be over before my hair is mussed.'],
    kill: ['Graceless.', 'Do try harder.', 'How dreadfully easy.'],
    hurt: ['My hair!', 'This cloak was new!'],
    flee: ['I have a prior engagement.'],
  },
  giant: {
    start: ['SMASH?', 'Me hungry.', 'Which end is the pointy end?', 'Little men! Crunchy!'],
    kill: ['Squish.', 'Oops. Broke it.', 'More!'],
    hurt: ['Tickles.', 'Ow? Ow.'],
    flee: ['Mummy!'],
  },
};

const BY_TYPE: Partial<Record<UnitType, Partial<Record<Moment, string[]>>>> = {
  farmer: {
    start: ['I just came to sell turnips!', 'Pitchforks at the ready!', 'Who\'s minding the pigs?', 'Is this about the fence?'],
    kill: ['Like threshing, really.', 'That\'s for the harvest!'],
    flee: ['The cows need milking!'],
  },
  monk: {
    start: ['We were promised eternal peace!', 'The silver is not even ours!', 'Deliver us from the Northmen!', 'Brother, hide the good candlesticks!'],
    kill: ['I shall do penance for that.', 'Forgive me. And you. Mostly you.'],
    hurt: ['I only came to copy books!'],
    flee: ['The bell! I must ring the bell!'],
  },
  wizard: {
    start: ['Stand back. Further.', 'I only know one spell. It is enough.'],
    kill: ['Science!', 'Magic, darling.'],
    hurt: ['My beard is on fire!'],
  },
  berserker: {
    start: ['RAAAAGH!', 'Who wants a hug?', 'I ate the mushrooms!'],
    kill: ['MORE!', 'AGAIN!'],
    hurt: ['HA! TICKLES!'],
  },
  knight: {
    start: ['For honour! And the horse.', 'Lances high!'],
    hurt: ['Not the horse!'],
  },
  troll: { start: ['Hrrrm.', 'Tasty men.'], kill: ['Crunch.'], hurt: ['Grrr.'] },
  drake: { start: ['*sneezes a spark*'], kill: ['*tiny burp*'], hurt: ['*offended squawk*'] },
  skeleton: { start: ['*rattle*', 'Who has my other foot?'], kill: ['Welcome.'], hurt: ['*clack*'] },
  ogre: { start: ['Is it lunch?', 'Me carry the big one.'], kill: ['Thump.'], hurt: ['Hey!'] },
  fireGiant: { start: ['Warm work.', 'Mind the beard. It is lit.'], kill: ['Well done.'], hurt: ['Pssst!'] },
  frostGiant: { start: ['Shut the door.', 'Bit mild for me.'], kill: ['Frozen stiff.'], hurt: ['A crack!'] },
  valkyrie: { start: ['I have a list. Are you on it?', 'Try to die facing forward.'], kill: ['Chosen.', 'Window seat, or by the fire?'], hurt: ['The feathers!'] },
  boarRider: { start: ['He has not had breakfast.', 'Hold on. That was for me.'], kill: ['Snuffled out.', 'Good boar!'], hurt: ['Now he is angry.'] },
  stoneGuard: { start: ['*dust falls*', '*grinding*'], kill: ['*thud*'], hurt: ['*chip*'] },
  seaWizard: { start: ['The tide is with us.'], kill: ['Washed away.'], hurt: ['I am quite wet enough!'] },
  windWizard: { start: ['Hold on to your hats.'], kill: ['Gone with the wind.'], hurt: ['That took my breath away.'] },
  fireWizard: { start: ['Has anyone got a light? I have.'], kill: ['Toast.'], hurt: ['My other beard!'] },
  necromancer: { start: ['Up you get, friends.'], kill: ['You start on Monday.'], hurt: ['I have died of worse.'] },
  wolf: { start: ['Awoo!'], kill: ['*happy growl*'], hurt: ['*yelp*'] },
  draugr: { start: ['Join… us…', 'Ssso cold…'], kill: ['One more for the barrow…'] },
  wyrm: { start: ['*smoke curls*', 'Mine. All mine.'], kill: ['*burp*'] },
  serpent: { start: ['*hisss*', '*the sea boils*'], kill: ['*gulp*'] },
  spider: { start: ['*click click*'], kill: ['*wraps it up for later*'], hurt: ['*skreee*'] },
  bear: { start: ['ROAARRR!'], kill: ['*sniffs, unimpressed*'], hurt: ['GRRRAAH!'] },
  giant: { start: ['Fee, fi, fo… Norsemen.', 'Who stepped on my hill?'], kill: ['Hm. Crunchy.'], hurt: ['Was that a bee?'] },
  kraken: { start: ['*the arms come up*'], kill: ['*drags him under*'], hurt: ['*black ink spreads*'] },
};

/** Every bark there is, for checking translations. */
export const allBarks = (): string[] => [
  ...Object.values(COMMON).flat(),
  ...Object.values(BY_RACE).flatMap((m) => Object.values(m ?? {}).flat()),
  ...Object.values(BY_TYPE).flatMap((m) => Object.values(m ?? {}).flat()),
] as string[];

/** A line for a unit at a moment, from its type first, then its people, then anyone's. */
export function bark(type: UnitType, race: Race, m: Moment): string {
  const pool = [...(BY_TYPE[type]?.[m] ?? []), ...(BY_TYPE[type]?.[m] ?? []), ...(BY_RACE[race]?.[m] ?? []), ...COMMON[m]];
  return pick(pool);
}

/** Battle-log lines for a death, with `{who}` for the fallen. */
export const EPITAPHS = [
  '{who} falls.',
  '{who} falls.',
  '{who} falls. The Valkyries take notes.',
  '{who} has gone to meet Odin. Odin seems unimpressed.',
  '{who} goes to Valhalla. Seating is limited.',
  '{who} will not be needing that shield any more.',
  '{who} collapses with a look of mild surprise.',
  '{who} is now a cautionary tale.',
  '{who} dies as they lived: briefly.',
  '{who} lies down for a long rest.',
  '{who} has made a skald very happy.',
  "{who} has stopped complaining about the food.",
  "{who} is excused from tomorrow’s march.",
  "{who} leaves behind a shield, a debt and half a sausage.",
];

/** Where a fallen hero goes: shown in the log as their gods come for them. */
export const HERO_FATES: Partial<Record<UnitType, string>> = {
  hero: 'A Valkyrie comes for {who}. There is a seat kept in Valhalla.',
  elfLord: 'Freyja herself comes for {who}, and the cats are in a hurry.',
  jotun: 'The hand of Hel closes on {who}. She was not going to wait.',
  thane: 'The gate of the ancestors opens for {who}. Mind the step.',
};

export const BEHEADED = [
  '{who} loses their head over it.',
  '{who} is a head shorter now.',
  '{who}\'s helm flies off. The head inside it goes too.',
];

export const VICTORY_QUIPS = [
  'The skalds are already arguing about the number of the slain.',
  'Your warriors count the loot twice, to be sure.',
  'A raven lands on the field and looks pleased.',
  'Somebody is already composing a very long poem about this.',
  'The survivors swear it was all part of the plan.',
];
export const DEFEAT_QUIPS = [
  'The skalds will call it a "strategic withdrawal".',
  'The ravens, at least, had a good day.',
  'Your warriors agree never to speak of this.',
  'The enemy will be insufferable about this for years.',
];
export const RAID_QUIPS = [
  'The villagers hid their best goat. You found it anyway.',
  'Someone took the church bell. Nobody admits to it.',
  'Your warriors leave a thank-you rune on the door.',
  'One of your men comes back wearing three hats.',
];
export const SACK_QUIPS = [
  'Even the door hinges came with you.',
  'The storehouse echoes now.',
  'A single chicken escaped. It will be remembered in song.',
];
export const BURN_QUIPS = [
  'The smoke can be seen from Asgard. Thor approves.',
  'Nothing left but ash and a very confused cat.',
  'Your warriors toast bread on the embers.',
];
export const SETTLE_QUIPS = [
  'Your people move in and immediately complain about the neighbours.',
  'The first new law: no more burning of this place.',
];

/** Skald's sayings for the start of a year: homespun advice, mostly useful. */
export const SAYINGS = [
  'A skald says: "Never fight a dwarf at knee height."',
  'A skald says: "The longship that stays in harbour never sinks. It also never gets rich."',
  'A skald says: "Count your warriors before the battle. It saves time after."',
  'A skald says: "Gold weighs nothing to a happy jarl."',
  'A skald says: "Feed your warriors first. Then the gods. Then yourself, if there is any left."',
  'A skald says: "A wall is only as strong as the man who forgot to shut the gate."',
  'A skald says: "Fear the farmer with nothing left to lose. And a pitchfork."',
  'A skald says: "The gods help those who bring offerings. Big ones."',
  'A skald says: "An archer behind a wall is a coward. An archer in front of one is a corpse."',
  'A skald says: "Winter is long. Grudges are longer."',
  'A skald says: "Never ask a giant what\'s for dinner."',
  'A skald says: "Elves age slowly. Their jokes age worse."',
  "A skald says: \"Always carry a spare shoe. Nobody has ever sung of a man with one.\"",
  "A skald says: \"The enemy of my enemy still owes me a cow.\"",
  "A skald says: \"If the plan has more than three parts, the third is running.\"",
  "A skald says: \"Never trust a quiet goat.\"",
];

/** Wry variants of the plain refusals. */
export const NO_ROUTE = ['Your army cannot get there.', 'Your army looks at the map, then at you.', 'Not even a goat could find a way there.'];
export const NO_MOVES = ['This army has no movement left.', 'Your warriors are resting their feet. Loudly.', 'They have marched enough for one month.'];

// What a modification may change (see core/mods.ts).
moddable('barks', COMMON);
moddable('barksByRace', BY_RACE);
moddable('barksByType', BY_TYPE);
moddable('epitaphs', EPITAPHS);
moddable('heroFates', HERO_FATES);
moddable('beheaded', BEHEADED);
moddable('victoryQuips', VICTORY_QUIPS);
moddable('defeatQuips', DEFEAT_QUIPS);
moddable('raidQuips', RAID_QUIPS);
moddable('sackQuips', SACK_QUIPS);
moddable('burnQuips', BURN_QUIPS);
moddable('settleQuips', SETTLE_QUIPS);
moddable('advice', SAYINGS);
moddable('noRoute', NO_ROUTE);
moddable('noMoves', NO_MOVES);
