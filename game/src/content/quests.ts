// The gods' quests: pure data. Adding a quest means adding an entry here; the engine
// in core/quests.ts evaluates objectives and grants rewards.
//
// Tree rules:
//   requires: []            → available from the start (roots of the tree)
//   requires: [a, b]        → available once ANY of them is complete
//   requireAll: true        → … once ALL of them are complete
// Tier = height in the tree; also sets victory points (tier × 10, final quest 100).

import type { Blessing, Item, PathId, SpellKind, StatKey, UnitType } from '../core/types';

export type Objective =
  /** Measured from the moment the quest is accepted. */
  | { type: 'stat'; stat: StatKey; count: number }
  /** Current values, checked at the end of each of your turns. */
  | { type: 'settlements'; count: number }
  | { type: 'population'; count: number }
  | { type: 'gold'; count: number }
  | { type: 'warriors'; count: number }
  | { type: 'heroes'; count: number }
  | { type: 'artefacts'; count: number }
  | { type: 'explored'; percent: number };

export type ItemTemplate = Omit<Item, 'id' | 'holder' | 'x' | 'y'>;

export type Reward =
  | { type: 'item'; item: ItemTemplate }
  | { type: 'units'; unit: UnitType; count: number }
  | { type: 'unlock'; unit: UnitType }
  /** A flying ship for the army at the capital. */
  | { type: 'skyship' }
  | { type: 'gold'; amount: number }
  | { type: 'blessing'; blessing: Blessing }
  | { type: 'reveal'; areas: number };

export interface QuestDef {
  id: string;
  path: PathId;
  god: string;
  epithet: string;
  tier: number;
  requires: string[];
  requireAll?: boolean;
  title: string;
  text: string;
  objective: Objective;
  rewards: Reward[];
  /** Completing this wins a Saga game. */
  final?: boolean;
}

/** A battle charm with limited charges (not an artefact). */
const charm = (name: string, spell: SpellKind, charges: number): Reward => ({ type: 'item', item: { name, slot: 'charm', spell, charges } });

const art = (item: Omit<ItemTemplate, 'artefact'>): Reward => ({ type: 'item', item: { ...item, artefact: true } });

// ─── Aesir · Path of Men ───────────────────────────────────────────────────
// War-gear and berserkers. The final quest demands a hoard of artefacts.

const AESIR: QuestDef[] = [
  {
    id: 'aesir.volund', path: 'aesir', god: 'Völund', epithet: 'the Smith', tier: 1, requires: [],
    title: 'A Bride for the Forge',
    text: 'Völund has hammered alone in his smoke-black forge since the swan-maiden flew from him. Send him a daughter of your house to keep his hearth, and he will send back a blade fit for a chieftain.',
    objective: { type: 'stat', stat: 'daughtersGiven', count: 1 },
    rewards: [art({ name: 'Smith-wrought Sword', slot: 'weapon', melee: 1 })],
  },
  {
    id: 'aesir.ratatosk', path: 'aesir', god: 'Ratatosk', epithet: 'the Gossip of the Tree', tier: 1, requires: [],
    title: 'Tales from the Branches',
    text: 'The squirrel who runs the length of Yggdrasil carries insults between eagle and serpent. He will trade you secrets of the world, if first you show him you know something of it yourself.',
    objective: { type: 'explored', percent: 10 },
    rewards: [{ type: 'reveal', areas: 3 }, { type: 'gold', amount: 60 }],
  },
  {
    id: 'aesir.tjalfi', path: 'aesir', god: 'Thjalfi', epithet: 'the Swift Runner', tier: 1, requires: [],
    title: 'Fleet of Foot',
    text: 'Thor’s servant outran thought itself in the hall of Utgard. He respects those who strike quickly and are gone before the alarm is raised. Raid twice, and his kin will run with you.',
    objective: { type: 'stat', stat: 'raids', count: 2 },
    rewards: [{ type: 'units', unit: 'berserker', count: 2 }],
  },
  {
    id: 'aesir.groa', path: 'aesir', god: 'Gróa', epithet: 'the Seeress', tier: 2, requires: ['aesir.volund', 'aesir.ratatosk'],
    title: 'Silver for the Spae-wife',
    text: 'Gróa sang charms over Thor’s wounded head. Her songs are not free. Lay silver on her stone, and a champion who has heard her prophecy will seek your hall.',
    objective: { type: 'stat', stat: 'offerings', count: 120 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, charm('Gróa\u2019s Healing Charm', 'heal', 3), { type: 'units', unit: 'berserker', count: 1 }],
  },
  {
    id: 'aesir.nanna', path: 'aesir', god: 'Nanna', epithet: 'the Faithful', tier: 2, requires: ['aesir.volund', 'aesir.tjalfi'],
    title: 'Hearths to Guard',
    text: 'Nanna followed Baldr onto the pyre rather than live without him. She loves those who keep faith with their people. Rule three settlements, and she will weave you mail.',
    objective: { type: 'settlements', count: 3 },
    rewards: [art({ name: 'Nanna’s Mail', slot: 'armour', hp: 2 })],
  },
  {
    id: 'aesir.magni', path: 'aesir', god: 'Magni', epithet: 'Son of Thor', tier: 2, requires: ['aesir.tjalfi'],
    title: 'The Strength of Sons',
    text: 'At three nights old Magni lifted the giant’s leg from his father’s throat. Show him your own strength: win four battles.',
    objective: { type: 'stat', stat: 'battlesWon', count: 4 },
    rewards: [{ type: 'units', unit: 'berserker', count: 3 }],
  },
  {
    id: 'aesir.vali', path: 'aesir', god: 'Váli', epithet: 'the Avenger', tier: 2, requires: ['aesir.tjalfi', 'aesir.ratatosk'],
    title: 'Born for Vengeance',
    text: 'Váli was born to avenge Baldr and grew to manhood in a single day. The wild places hold monsters that have killed your people. Clear two lairs.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 2 },
    rewards: [art({ name: 'Avenger\u2019s Spear', slot: 'weapon', melee: 1, strikes: 1 })],
  },
  {
    id: 'aesir.vidar', path: 'aesir', god: 'Vidar', epithet: 'the Silent', tier: 2, requires: ['aesir.groa', 'aesir.nanna'],
    title: 'The Silent Hall',
    text: 'Vidar speaks to no one until the day he avenges his father. Found two new colonies on empty land, and the bear-shirted warriors who serve him in silence will answer your call.',
    objective: { type: 'stat', stat: 'colonies', count: 2 },
    rewards: [{ type: 'unlock', unit: 'berserker' }, { type: 'units', unit: 'berserker', count: 2 }],
  },
  {
    id: 'aesir.ull', path: 'aesir', god: 'Ullr', epithet: 'the Bowman', tier: 3, requires: ['aesir.nanna', 'aesir.magni'],
    title: 'Fire on the Snow',
    text: 'Ullr hunts on bone skis and never misses. He asks for smoke on the horizon: burn two settlements to the ground.',
    objective: { type: 'stat', stat: 'burns', count: 2 },
    rewards: [art({ name: 'Yew Bow of Ullr', slot: 'bow', missile: 2 }), { type: 'units', unit: 'berserker', count: 2 }],
  },
  {
    id: 'aesir.heimdall', path: 'aesir', god: 'Heimdall', epithet: 'the Watchman', tier: 3, requires: ['aesir.groa', 'aesir.vidar'],
    title: 'Eyes Like the Watchman’s',
    text: 'Heimdall hears the grass grow and sees a hundred leagues by night. Let your ships see a quarter of the world, and he will gift you a blade from Bifröst’s gate.',
    objective: { type: 'explored', percent: 25 },
    rewards: [art({ name: 'Rainbow-gate Sword', slot: 'weapon', melee: 2 }), { type: 'reveal', areas: 2 }],
  },
  {
    id: 'aesir.bragi', path: 'aesir', god: 'Bragi', epithet: 'the Skald', tier: 3, requires: ['aesir.magni', 'aesir.ull'],
    title: 'A Host Worth Singing Of',
    text: 'Bragi has runes carved on his tongue. No song is made of small bands. Gather sixteen warriors under your banner.',
    objective: { type: 'warriors', count: 16 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, charm('Horn of Dread', 'fear', 3)],
  },
  {
    id: 'aesir.forseti', path: 'aesir', god: 'Forseti', epithet: 'the Lawgiver', tier: 3, requires: ['aesir.vidar', 'aesir.heimdall'],
    title: 'The Price of Peace',
    text: 'In Glitnir’s silver hall Forseti settles every quarrel. Peace needs a full treasury: hold 600 gold at once.',
    objective: { type: 'gold', count: 600 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'grass', yield: 'food', name: 'Herdsman’s Blessing' } }],
  },
  {
    id: 'aesir.idunn', path: 'aesir', god: 'Idunn', epithet: 'Keeper of Apples', tier: 3, requires: ['aesir.forseti', 'aesir.nanna'],
    title: 'Many Mouths to Feed',
    text: 'Idunn came to Asgard from the elves, and her apples keep the gods from growing old. She wants to see the young flourish in Midgard too: rule over 80 families.',
    objective: { type: 'population', count: 80 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'forest', yield: 'goods', name: 'Woodcutter’s Blessing' } }],
  },
  {
    id: 'aesir.hermod', path: 'aesir', god: 'Hermod', epithet: 'the Bold', tier: 4, requires: ['aesir.bragi', 'aesir.heimdall'],
    title: 'The Road to Hel',
    text: 'Hermod rode nine nights through darkness to bargain with Hel herself. He favours the bold who take what they want: sack three settlements.',
    objective: { type: 'stat', stat: 'sacks', count: 3 },
    rewards: [art({ name: 'Spear of the Hel-ride', slot: 'weapon', melee: 1, strikes: 1 }), { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'aesir.aegir', path: 'aesir', god: 'Ægir', epithet: 'the Sea-brewer', tier: 4, requires: ['aesir.idunn', 'aesir.forseti'],
    title: 'A Feast for the Sea',
    text: 'Ægir brews ale for the gods in a kettle a mile deep. His feasts are for great lords: rule seven settlements, and he will lend you a ship that rides the clouds.',
    objective: { type: 'settlements', count: 7 },
    rewards: [{ type: 'gold', amount: 300 }, { type: 'reveal', areas: 4 }, { type: 'skyship' }],
  },
  {
    id: 'aesir.loki', path: 'aesir', god: 'Loki', epithet: 'the Sly One', tier: 4, requires: ['aesir.hermod', 'aesir.bragi'],
    title: 'Pull Down a Rival',
    text: 'Loki loves nothing like a great one brought low. Take, sack or burn the capital of a rival chieftain.',
    objective: { type: 'stat', stat: 'capitalsTaken', count: 1 },
    rewards: [art({ name: 'Trickster’s Knife', slot: 'weapon', melee: 3 })],
  },
  {
    id: 'aesir.tyr', path: 'aesir', god: 'Tyr', epithet: 'the One-handed', tier: 5, requires: ['aesir.loki', 'aesir.hermod'],
    title: 'Oath and Sacrifice',
    text: 'Tyr gave his hand to the wolf’s jaws to bind Fenrir. War is his worship: win twelve battles in his name.',
    objective: { type: 'stat', stat: 'battlesWon', count: 12 },
    rewards: [art({ name: 'Tyr’s Oathblade', slot: 'weapon', melee: 4 })],
  },
  {
    id: 'aesir.thor', path: 'aesir', god: 'Thor', epithet: 'the Thunderer', tier: 5, requires: ['aesir.aegir', 'aesir.hermod'],
    title: 'Thunder Over Midgard',
    text: 'Thor guards the world of men against the giants. Raise an army fit to stand beside him: thirty warriors.',
    objective: { type: 'warriors', count: 30 },
    rewards: [art({ name: 'Girdle of Might', slot: 'armour', melee: 2, hp: 2 }), charm('Thunder-stone', 'fireball', 4)],
  },
  {
    id: 'aesir.frigg', path: 'aesir', god: 'Frigg', epithet: 'Queen of Asgard', tier: 5, requires: ['aesir.aegir', 'aesir.loki'],
    title: 'The Queen’s Foresight',
    text: 'Frigg knows every fate and speaks none of them. She watches over hearth and kin: rule 200 families.',
    objective: { type: 'population', count: 200 },
    rewards: [{ type: 'units', unit: 'hero', count: 2 }, { type: 'blessing', blessing: { terrain: 'hills', yield: 'food', name: 'Shepherd’s Blessing' } }],
  },
  {
    id: 'aesir.skadi', path: 'aesir', god: 'Skadi', epithet: 'the Snow-shoe Huntress', tier: 3, requires: ['aesir.magni', 'aesir.vali'],
    title: 'Weregild for Thiazi',
    text: 'The giantess came down from the mountains in mail to avenge her father, and took a husband of the gods instead. She still loves the hunt more than the hall: clear two monster lairs, and her wild hunters will run with your berserkers.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 2 },
    rewards: [{ type: 'units', unit: 'berserker', count: 2 }, { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'aesir.freya', path: 'aesir', god: 'Freya', epithet: 'Mistress of Seidr', tier: 5, requires: ['aesir.hermod', 'aesir.aegir'],
    title: 'The Craft of Seidr',
    text: 'It was Freya of the Vanir who first taught seidr to the Aesir, and Odin himself sat at her feet to learn it. She teaches only those whose halls are rich: hold 600 gold, and a wizard of your people will learn the wind-craft.',
    objective: { type: 'gold', count: 600 },
    rewards: [{ type: 'unlock', unit: 'wizard' }, { type: 'units', unit: 'wizard', count: 1 }, { type: 'units', unit: 'berserker', count: 2 }],
  },
  {
    id: 'aesir.odin', path: 'aesir', god: 'Odin', epithet: 'the All-father', tier: 6, requires: ['aesir.tyr', 'aesir.thor', 'aesir.frigg'], requireAll: true,
    title: 'The Last Oath',
    text: 'Odin gave an eye for wisdom and hung nine nights on the windswept tree. Now he seeks one mortal to stand for the gods at the world’s end. Hold six god-given artefacts at once, and be that one.',
    objective: { type: 'artefacts', count: 6 },
    rewards: [],
    final: true,
  },
];

// ─── Vanir · Path of Elves ─────────────────────────────────────────────────
// Growth, harvest and the sea. The final quest asks for a realm of many halls.

const VANIR: QuestDef[] = [
  {
    id: 'vanir.gersemi', path: 'vanir', god: 'Gersemi', epithet: 'the Treasure', tier: 1, requires: [],
    title: 'A Gift of Silver',
    text: 'Freya’s daughter is so lovely that men name their dearest things after her. Lay 80 gold in the grove as a gift.',
    objective: { type: 'stat', stat: 'offerings', count: 80 },
    rewards: [{ type: 'units', unit: 'elfArcher', count: 2 }],
  },
  {
    id: 'vanir.fjolnir', path: 'vanir', god: 'Fjölnir', epithet: 'Son of Freyr', tier: 1, requires: [],
    title: 'New Fields',
    text: 'Fjölnir was a king of good harvests. Found a colony on empty land.',
    objective: { type: 'stat', stat: 'colonies', count: 1 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, charm('Apple of Idunn', 'heal', 3)],
  },
  {
    id: 'vanir.kvasir', path: 'vanir', god: 'Kvasir', epithet: 'the Wise', tier: 1, requires: [],
    title: 'Questions Without End',
    text: 'Kvasir was made from the spittle of two peoples at a peace-feast, and no question could stump him. Learn the shape of the world around you.',
    objective: { type: 'explored', percent: 10 },
    rewards: [{ type: 'reveal', areas: 3 }, { type: 'gold', amount: 60 }],
  },
  {
    id: 'vanir.freya', path: 'vanir', god: 'Freya', epithet: 'Lady of the Vanir', tier: 2, requires: ['vanir.gersemi', 'vanir.fjolnir'],
    title: 'Fruitful Forests',
    text: 'Freya rides a boar with golden bristles through the woods. Rule 50 families and she will bless your forests.',
    objective: { type: 'population', count: 50 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'forest', yield: 'food', name: 'Hunter’s Blessing' } }],
  },
  {
    id: 'vanir.ullr', path: 'vanir', god: 'Ullr', epithet: 'the Bowman', tier: 2, requires: ['vanir.fjolnir', 'vanir.kvasir'],
    title: 'Tracks in the Snow',
    text: 'Ullr hunts on skis and shoots further than any god, and the Vanir pray to him before a long winter. Hold three settlements to shelter his hunters.',
    objective: { type: 'settlements', count: 3 },
    rewards: [{ type: 'units', unit: 'elfArcher', count: 1 }, { type: 'gold', amount: 80 }],
  },
  {
    id: 'vanir.skadi', path: 'vanir', god: 'Skadi', epithet: 'the Huntress', tier: 2, requires: ['vanir.kvasir', 'vanir.fjolnir'],
    title: 'The Hunt on Skis',
    text: 'Skadi came down from the mountains to avenge her father and married the god of the sea, though she never loved the shore. Hunt down two monster lairs.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 2 },
    rewards: [art({ name: 'Skadi\u2019s Hunting Bow', slot: 'bow', missile: 2 })],
  },
  {
    id: 'vanir.skirnir', path: 'vanir', god: 'Skírnir', epithet: 'the Bright', tier: 2, requires: ['vanir.kvasir'],
    title: 'The Wooing',
    text: 'Skírnir rode through the flickering fire to win a giant’s daughter for his lord. Send a daughter of your house to marry where it will make peace.',
    objective: { type: 'stat', stat: 'daughtersGiven', count: 1 },
    rewards: [art({ name: 'Skírnir’s Sword', slot: 'weapon', melee: 1, strikes: 1 })],
  },
  {
    id: 'vanir.freyr', path: 'vanir', god: 'Freyr', epithet: 'Lord of Harvests', tier: 3, requires: ['vanir.freya'],
    title: 'The Elf-home',
    text: 'Freyr was given Alfheim, the home of the light elves, as a tooth-gift. Rule five settlements, and the elves will march for you, and Skíðblaðnir, the ship that sails the sky, will carry your army.',
    objective: { type: 'settlements', count: 5 },
    rewards: [{ type: 'unlock', unit: 'elfArcher' }, { type: 'units', unit: 'elfArcher', count: 2 }, { type: 'skyship' }],
  },
  {
    id: 'vanir.sjofn', path: 'vanir', god: 'Sjöfn', epithet: 'the Kindly', tier: 3, requires: ['vanir.ullr', 'vanir.freya'],
    title: 'A Full Storehouse',
    text: 'Sjöfn turns hearts toward love and households toward plenty. Gather 500 gold, and she will see your people want for nothing.',
    objective: { type: 'gold', count: 500 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'tundra', yield: 'food', name: 'Sjöfn’s Plenty' } }],
  },
  {
    id: 'vanir.byggvir', path: 'vanir', god: 'Byggvir', epithet: 'of the Barley', tier: 3, requires: ['vanir.skirnir', 'vanir.ullr'],
    title: 'Barley and Bread',
    text: 'Freyr’s little servant brews and bakes, and boasts of it loudly. Rule 90 families to eat his bread.',
    objective: { type: 'population', count: 90 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'grass', yield: 'food', name: 'Barley Blessing' } }],
  },
  {
    id: 'vanir.idunn', path: 'vanir', god: 'Idunn', epithet: 'Keeper of Apples', tier: 4, requires: ['vanir.freyr', 'vanir.byggvir'],
    title: 'Orchards Abroad',
    text: 'Without Idunn’s apples the gods grow grey and old. Plant four new colonies, and she will share her fruit with your champions.',
    objective: { type: 'stat', stat: 'colonies', count: 4 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, charm('Basket of Golden Apples', 'heal', 5)],
  },
  {
    id: 'vanir.heid', path: 'vanir', god: 'Heid', epithet: 'the Völva', tier: 4, requires: ['vanir.freyr', 'vanir.sjofn'],
    title: 'Seidr',
    text: 'The wandering seeress sings spells over the high seat. She will teach your warriors her craft if they first prove they can win: six battles.',
    objective: { type: 'stat', stat: 'battlesWon', count: 6 },
    rewards: [art({ name: 'Staff of the Völva', slot: 'charm', melee: 1, hp: 1 }), charm('Seidr-song of Dread', 'fear', 3), { type: 'units', unit: 'elfArcher', count: 2 }],
  },
  {
    id: 'vanir.gullveig', path: 'vanir', god: 'Gullveig', epithet: 'Gold-thirst', tier: 4, requires: ['vanir.sjofn'],
    title: 'Thrice Burned',
    text: 'The Aesir burned Gullveig three times and three times she was reborn. It started the first war in the world. Offer her 300 gold.',
    objective: { type: 'stat', stat: 'offerings', count: 300 },
    rewards: [art({ name: 'Gullveig’s Spear', slot: 'weapon', melee: 2 })],
  },
  {
    id: 'vanir.gerd', path: 'vanir', god: 'Gerd', epithet: 'the Radiant', tier: 5, requires: ['vanir.idunn', 'vanir.gullveig'],
    title: 'The Giant’s Bride',
    text: 'When Gerd raised her arms, light shone over sea and sky, and Freyr gave away his sword to win her from the giants. She asks what the elves would give for a lasting peace: rule 200 families who sleep without fear.',
    objective: { type: 'population', count: 200 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'hills', yield: 'food', name: 'Gefjon’s Furrow' } }, { type: 'units', unit: 'elfArcher', count: 3 }],
  },
  {
    id: 'vanir.thor', path: 'vanir', god: 'Thor', epithet: 'the Thunderer', tier: 5, requires: ['vanir.heid', 'vanir.gullveig'],
    title: 'Treasures of Asgard',
    text: 'Mjölnir, Sif’s golden hair, Freyr’s folding ship: the gods keep their treasures close. Show the Thunderer you can do the same. Keep three artefacts.',
    objective: { type: 'artefacts', count: 3 },
    rewards: [art({ name: 'Brisingamen', slot: 'charm', hp: 2 })],
  },
  {
    id: 'vanir.gymir', path: 'vanir', god: 'Gymir', epithet: 'Father of Gerd', tier: 3, requires: ['vanir.skadi', 'vanir.skirnir'],
    title: 'The Bride-price',
    text: 'Freyr gave away his own sword to win Gerd, daughter of the sea-giant Gymir, and the giant has respected the Vanir ever since. He respects strength above all: win four battles, and the archers of the woods will follow your banner.',
    objective: { type: 'stat', stat: 'battlesWon', count: 4 },
    rewards: [{ type: 'units', unit: 'elfArcher', count: 3 }],
  },
  {
    id: 'vanir.mimir', path: 'vanir', god: 'Mímir', epithet: 'Keeper of the Well', tier: 5, requires: ['vanir.idunn', 'vanir.heid'],
    title: 'The Head in the Well',
    text: 'The Vanir cut off Mímir’s head when the hostage-peace soured, and Odin kept it alive with herbs and charms. From his well beneath the world-tree the head still whispers wisdom. Know half the world, and he will teach a wizard of your people.',
    objective: { type: 'explored', percent: 50 },
    rewards: [{ type: 'unlock', unit: 'wizard' }, { type: 'units', unit: 'wizard', count: 1 }, { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'vanir.njord', path: 'vanir', god: 'Njörd', epithet: 'Lord of Ships', tier: 6, requires: ['vanir.gerd', 'vanir.thor'], requireAll: true,
    title: 'Noatun',
    text: 'In the Ship-yard, Njörd stills the sea and fills the nets. Rule ten settlements along the shores of the world, and the Vanir will sing your saga forever.',
    objective: { type: 'settlements', count: 10 },
    rewards: [],
    final: true,
  },
];

// ─── Jotnar · Path of Trolls ───────────────────────────────────────────────
// Ruin and might. The final quest is the fire at the end of the world.

const JOTNAR: QuestDef[] = [
  {
    id: 'jotnar.suttung', path: 'jotnar', god: 'Suttung', epithet: 'Keeper of the Mead', tier: 1, requires: [],
    title: 'Fire and Ash',
    text: 'The giant Suttung hid the mead of poetry inside a mountain. He hates the halls of men. Burn one to the ground.',
    objective: { type: 'stat', stat: 'burns', count: 1 },
    rewards: [{ type: 'units', unit: 'troll', count: 2 }],
  },
  {
    id: 'jotnar.hodur', path: 'jotnar', god: 'Höd', epithet: 'the Blind', tier: 1, requires: [],
    title: 'Blind Strength',
    text: 'Blind Höd threw the mistletoe dart without knowing whom it would kill. Win two battles.',
    objective: { type: 'stat', stat: 'battlesWon', count: 2 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'jotnar.hrungnir', path: 'jotnar', god: 'Hrungnir', epithet: 'Stone-heart', tier: 1, requires: [],
    title: 'A Heart of Stone',
    text: 'Hrungnir’s heart and head were stone, and he raced Odin across the sky for a wager. Gather eight warriors under your banner.',
    objective: { type: 'warriors', count: 8 },
    rewards: [art({ name: 'Whetstone Shield', slot: 'armour', hp: 1 })],
  },
  {
    id: 'jotnar.angrboda', path: 'jotnar', god: 'Angrboda', epithet: 'Mother of Wolves', tier: 2, requires: ['jotnar.suttung', 'jotnar.hodur'],
    title: 'A Brood of Monsters',
    text: 'Angrboda bore the wolf, the serpent and the queen of the dead. She asks for a horde: twelve warriors.',
    objective: { type: 'warriors', count: 12 },
    rewards: [art({ name: 'Iron-wood Club', slot: 'weapon', melee: 2 }), charm('Witch-bone of Dread', 'fear', 2), { type: 'units', unit: 'troll', count: 1 }],
  },
  {
    id: 'jotnar.thrym', path: 'jotnar', god: 'Thrym', epithet: 'Lord of Thursar', tier: 2, requires: ['jotnar.hodur', 'jotnar.hrungnir'],
    title: 'The Stolen Hammer',
    text: 'Thrym once hid Thor’s hammer eight leagues under the earth and asked for a goddess as ransom. Sack two settlements and bring him their silver.',
    objective: { type: 'stat', stat: 'sacks', count: 2 },
    rewards: [{ type: 'gold', amount: 150 }, { type: 'units', unit: 'troll', count: 1 }],
  },
  {
    id: 'jotnar.andvari', path: 'jotnar', god: 'Andvari', epithet: 'the Careful', tier: 2, requires: ['jotnar.hrungnir', 'jotnar.suttung'],
    title: 'The Cursed Hoard',
    text: 'Loki robbed the dwarf Andvari of his gold and of the ring that curses every owner, and now beasts lie coiled on the scattered hoard. Drive them from two lairs, and Andvari will share the ring’s secret.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 2 },
    rewards: [{ type: 'units', unit: 'troll', count: 2 }],
  },
  {
    id: 'jotnar.hyrrokkin', path: 'jotnar', god: 'Hyrrokkin', epithet: 'Fire-wrinkled', tier: 2, requires: ['jotnar.suttung'],
    title: 'Launching the Pyre',
    text: 'When the gods could not shift Baldr’s burning ship, the giantess rode in on a wolf bridled with vipers and pushed it out with one shove. Raid four settlements.',
    objective: { type: 'stat', stat: 'raids', count: 4 },
    rewards: [{ type: 'units', unit: 'troll', count: 2 }],
  },
  {
    id: 'jotnar.skrymir', path: 'jotnar', god: 'Skrýmir', epithet: 'the Vast', tier: 3, requires: ['jotnar.angrboda'],
    title: 'Troll-halls',
    text: 'Thor once slept in Skrýmir’s glove, thinking it a hall. Sack three settlements, and the trolls of the fells will call you kin.',
    objective: { type: 'stat', stat: 'sacks', count: 3 },
    rewards: [{ type: 'unlock', unit: 'troll' }, { type: 'units', unit: 'troll', count: 2 }],
  },
  {
    id: 'jotnar.thiazi', path: 'jotnar', god: 'Thiazi', epithet: 'the Eagle', tier: 3, requires: ['jotnar.hyrrokkin', 'jotnar.angrboda'],
    title: 'Wings of Flame',
    text: 'Thiazi stole Idunn in the shape of an eagle and died with his feathers alight. Burn three settlements in his memory.',
    objective: { type: 'stat', stat: 'burns', count: 3 },
    rewards: [charm('Eagle-feather Torch', 'fireball', 3)],
  },
  {
    id: 'jotnar.hreidmar', path: 'jotnar', god: 'Hreidmar', epithet: 'the Grasping', tier: 3, requires: ['jotnar.thrym'],
    title: 'The Blood-price',
    text: 'When the gods killed his son Otr, the dwarf-king Hreidmar bound them until they paid an otter-skin filled with gold. He respects only those who take what they are owed: win six battles.',
    objective: { type: 'stat', stat: 'battlesWon', count: 6 },
    rewards: [art({ name: 'Iron Gauntlet', slot: 'armour', melee: 1, hp: 1 })],
  },
  {
    id: 'jotnar.loki', path: 'jotnar', god: 'Loki', epithet: 'the Sly One', tier: 4, requires: ['jotnar.skrymir', 'jotnar.hreidmar'],
    title: 'Shape-changer',
    text: 'Loki was born of giants and never forgot it. He walks every road in a hundred shapes. Follow him: explore a third of the world, and he will give you Naglfar, the ship of the dead, which sails the wind.',
    objective: { type: 'explored', percent: 30 },
    rewards: [{ type: 'reveal', areas: 4 }, { type: 'units', unit: 'hero', count: 1 }, { type: 'skyship' }],
  },
  {
    id: 'jotnar.hel', path: 'jotnar', god: 'Hel', epithet: 'Half-dead', tier: 4, requires: ['jotnar.thiazi'],
    title: 'Guests for Eljudnir',
    text: 'Hel’s hall is set with Hunger for a plate and Famine for a knife. She is always ready for more guests. Burn five settlements.',
    objective: { type: 'stat', stat: 'burns', count: 5 },
    rewards: [art({ name: 'Hel’s Shroud', slot: 'armour', hp: 2 }), charm('Corpse-gate', 'fear', 3)],
  },
  {
    id: 'jotnar.hermod', path: 'jotnar', god: 'Hermod', epithet: 'the Bold', tier: 4, requires: ['jotnar.hreidmar', 'jotnar.thiazi'],
    title: 'The Ride to Hel',
    text: 'Hermod rode nine nights down to Hel’s gate to beg for Baldr’s life, and Hel named her price. The Jotnar respect a hard bargain: rule 60 families.',
    objective: { type: 'population', count: 60 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'tundra', yield: 'food', name: 'Frost-giant’s Bounty' } }],
  },
  {
    id: 'jotnar.fenrir', path: 'jotnar', god: 'Fenrir', epithet: 'the Bound Wolf', tier: 5, requires: ['jotnar.loki', 'jotnar.hel'],
    title: 'The Fetter Breaks',
    text: 'The wolf bit off Tyr’s hand when he realized the ribbon would hold. Gather twenty warriors, a pack worthy of him.',
    objective: { type: 'warriors', count: 20 },
    rewards: [art({ name: 'Fang of Fenrir', slot: 'weapon', melee: 2, strikes: 1 })],
  },
  {
    id: 'jotnar.jormungand', path: 'jotnar', god: 'Jörmungand', epithet: 'the World Serpent', tier: 5, requires: ['jotnar.hel', 'jotnar.hermod'],
    title: 'The Coils Tighten',
    text: 'The serpent rings the world and bites its own tail. Seize the hall of a rival chieftain.',
    objective: { type: 'stat', stat: 'capitalsTaken', count: 1 },
    rewards: [art({ name: 'Serpent-scale Mail', slot: 'armour', hp: 2 }), { type: 'units', unit: 'troll', count: 2 }],
  },
  {
    id: 'jotnar.fjalar', path: 'jotnar', god: 'Fjalar', epithet: 'the Mead-thief', tier: 3, requires: ['jotnar.thrym', 'jotnar.andvari'],
    title: 'Weregild of Mead',
    text: 'The dwarves Fjalar and Galar drowned the giant Gilling and paid for it with the Mead of Poetry, which Suttung hid in his mountain. Fjalar has never forgiven the giants that bargain. Burn three settlements for him, and he will send trolls who owe him a debt.',
    objective: { type: 'stat', stat: 'burns', count: 3 },
    rewards: [{ type: 'units', unit: 'troll', count: 3 }],
  },
  {
    id: 'jotnar.odin', path: 'jotnar', god: 'Odin', epithet: 'the Wanderer', tier: 5, requires: ['jotnar.hel', 'jotnar.hermod'],
    title: 'The Wager of Wisdom',
    text: 'The All-father of the Aesir comes among giants in a wide hat, calling himself Gagnrad, and stakes his head on riddles. Beat his riddles with deeds: sack three settlements, and he will leave one of his secrets behind with a wizard of your kin.',
    objective: { type: 'stat', stat: 'sacks', count: 3 },
    rewards: [{ type: 'unlock', unit: 'wizard' }, { type: 'units', unit: 'wizard', count: 1 }, { type: 'units', unit: 'troll', count: 2 }],
  },
  {
    id: 'jotnar.surt', path: 'jotnar', god: 'Surt', epithet: 'the Black', tier: 6, requires: ['jotnar.fenrir', 'jotnar.jormungand'], requireAll: true,
    title: 'Ragnarök',
    text: 'At the end of days Surt will ride out of Muspelheim with a sword brighter than the sun and set the world alight. Burn ten settlements, and the giants will call your age the end of the gods.',
    objective: { type: 'stat', stat: 'burns', count: 10 },
    rewards: [],
    final: true,
  },
];

// ─── Dvergar · Path of Dwarves ─────────────────────────────────────────────
// Wealth and craft. The final quest asks for a hoard to shame the dragon.

const DVERGAR: QuestDef[] = [
  {
    id: 'dvergar.fjalar', path: 'dvergar', god: 'Fjalar', epithet: 'the Deceiver', tier: 1, requires: [],
    title: 'Gold for the Deep',
    text: 'The dwarf Fjalar brewed poet’s mead from a wise man’s blood. Everything he does is for gold: hold 400.',
    objective: { type: 'gold', count: 400 },
    rewards: [{ type: 'units', unit: 'dwarf', count: 2 }],
  },
  {
    id: 'dvergar.galar', path: 'dvergar', god: 'Galar', epithet: 'the Singer', tier: 1, requires: [],
    title: 'Plunder for the Forge',
    text: 'Galar, brother of Fjalar, wants raw silver for his forges. Raid two settlements.',
    objective: { type: 'stat', stat: 'raids', count: 2 },
    rewards: [art({ name: 'Rune-etched Axe', slot: 'weapon', melee: 1 })],
  },
  {
    id: 'dvergar.alviss', path: 'dvergar', god: 'Alvíss', epithet: 'All-wise', tier: 1, requires: [],
    title: 'Names of Things',
    text: 'Alvíss knew the name of every thing in every world, and talked until the sun rose and turned him to stone. Learn the lie of the land.',
    objective: { type: 'explored', percent: 10 },
    rewards: [{ type: 'reveal', areas: 3 }, { type: 'gold', amount: 60 }],
  },
  {
    id: 'dvergar.sindri', path: 'dvergar', god: 'Sindri', epithet: 'the Spark', tier: 2, requires: ['dvergar.fjalar', 'dvergar.galar'],
    title: 'Masterwork',
    text: 'Sindri forged the hammer Mjölnir and the boar Gullinbursti. Pay him 200 gold for the bellows.',
    objective: { type: 'stat', stat: 'offerings', count: 200 },
    rewards: [art({ name: 'Sindri’s Hauberk', slot: 'armour', hp: 2 }), charm('Forge-spark', 'fireball', 3), { type: 'blessing', blessing: { terrain: 'mountains', yield: 'goods', name: 'Miner’s Blessing' } }],
  },
  {
    id: 'dvergar.brokkr', path: 'dvergar', god: 'Brokkr', epithet: 'the Bellows-man', tier: 2, requires: ['dvergar.galar'],
    title: 'The Wager',
    text: 'Brokkr bet his head against Loki’s and kept working the bellows though a fly stung his eyelid. Sack two settlements to fill his crucible.',
    objective: { type: 'stat', stat: 'sacks', count: 2 },
    rewards: [art({ name: 'Bellows-iron Helm', slot: 'armour', hp: 1 })],
  },
  {
    id: 'dvergar.volund', path: 'dvergar', god: 'Völund', epithet: 'Lord of Elves', tier: 2, requires: ['dvergar.alviss', 'dvergar.fjalar'],
    title: 'Deep Roots',
    text: 'Völund, lord of the elves, was the only smith whose work the dwarves ever envied. He forged in exile, far from home. Before he shares his secrets he wants to see you rooted in the land: hold three settlements.',
    objective: { type: 'settlements', count: 3 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'hills', yield: 'goods', name: 'Moon-miner’s Blessing' } }, { type: 'units', unit: 'dwarf', count: 1 }],
  },
  {
    id: 'dvergar.dvalin', path: 'dvergar', god: 'Dvalin', epithet: 'the Sleeper', tier: 3, requires: ['dvergar.sindri'],
    title: 'Halls under the Mountain',
    text: 'Dvalin taught the dwarves to carve runes. Rule four settlements, and his people will leave their halls to serve you.',
    objective: { type: 'settlements', count: 4 },
    rewards: [{ type: 'unlock', unit: 'dwarf' }, { type: 'units', unit: 'dwarf', count: 2 }],
  },
  {
    id: 'dvergar.eitri', path: 'dvergar', god: 'Eitri', epithet: 'the Smith', tier: 3, requires: ['dvergar.sindri', 'dvergar.brokkr'],
    title: 'A Bow That Never Misses',
    text: 'Eitri laid the pigskin in the forge and pulled out a boar with golden bristles. Hold 800 gold and he will string you a bow.',
    objective: { type: 'gold', count: 800 },
    rewards: [art({ name: 'Eitri’s Bow', slot: 'bow', missile: 2 })],
  },
  {
    id: 'dvergar.idunn', path: 'dvergar', god: 'Idunn', epithet: 'Keeper of Apples', tier: 3, requires: ['dvergar.brokkr', 'dvergar.volund'],
    title: 'Apples of Youth',
    text: 'When the giant Thiazi stole Idunn and her apples, the gods grew grey and old until she was won back. Win five battles, and the dwarves who carved her casket will call her safe.',
    objective: { type: 'stat', stat: 'battlesWon', count: 5 },
    rewards: [{ type: 'units', unit: 'dwarf', count: 2 }],
  },
  {
    id: 'dvergar.ivaldi', path: 'dvergar', god: 'The Sons of Ivaldi', epithet: 'Makers of Treasures', tier: 4, requires: ['dvergar.eitri'],
    title: 'Golden Hair',
    text: 'Ivaldi’s sons made Sif’s golden hair, the ship Skidbladnir and Odin’s spear. Keep three artefacts to show them you value fine work, and a ship of their making will fly for you.',
    objective: { type: 'artefacts', count: 3 },
    rewards: [charm('Skidbladnir’s Lantern', 'fireball', 4), { type: 'gold', amount: 200 }, { type: 'skyship' }],
  },
  {
    id: 'dvergar.durin', path: 'dvergar', god: 'Durin', epithet: 'the Second', tier: 4, requires: ['dvergar.dvalin', 'dvergar.volund'],
    title: 'Shaping Men from Earth',
    text: 'Durin shaped the dwarves out of earth, as Mótsognir told him. Rule 100 families.',
    objective: { type: 'population', count: 100 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'forest', yield: 'goods', name: 'Charcoal Blessing' } }, { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'dvergar.regin', path: 'dvergar', god: 'Regin', epithet: 'the Foster-father', tier: 4, requires: ['dvergar.idunn', 'dvergar.eitri'],
    title: 'The Dragon’s Bane',
    text: 'Regin forged the sword that slew his own brother, the dragon. Sack five settlements to feed his greed.',
    objective: { type: 'stat', stat: 'sacks', count: 5 },
    rewards: [art({ name: 'Gram', slot: 'weapon', melee: 2, strikes: 1 })],
  },
  {
    id: 'dvergar.fafnir', path: 'dvergar', god: 'Fáfnir', epithet: 'the Wyrm', tier: 4, requires: ['dvergar.idunn', 'dvergar.eitri'],
    title: 'Gold Under Scales',
    text: 'Fáfnir killed his own father for the otter-gold and became a dragon to lie on it. Clear four lairs, and learn where such hoards are hidden.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 4 },
    rewards: [{ type: 'gold', amount: 300 }, art({ name: 'Helm of Terror', slot: 'armour', hp: 1, melee: 1 })],
  },
  {
    id: 'dvergar.tyr', path: 'dvergar', god: 'Tyr', epithet: 'the One-handed', tier: 5, requires: ['dvergar.ivaldi'],
    title: 'Gleipnir',
    text: 'The fetter that bound Fenrir was made by dwarves from the roots of a mountain and the breath of a fish, and Tyr paid for it with his hand. Offer 500 gold to the forge that made it.',
    objective: { type: 'stat', stat: 'offerings', count: 500 },
    rewards: [art({ name: 'Andvaranaut', slot: 'charm', hp: 1 }), { type: 'blessing', blessing: { terrain: 'grass', yield: 'goods', name: 'Ring-gold' } }],
  },
  {
    id: 'dvergar.thor', path: 'dvergar', god: 'Thor', epithet: 'the Thunderer', tier: 5, requires: ['dvergar.durin', 'dvergar.regin'],
    title: 'The Hammer’s Forging',
    text: 'Brokkr and Eitri forged Mjölnir while a fly stung them, and its handle came out short. Thor never complained. Gather twenty-four warriors to guard the forge.',
    objective: { type: 'warriors', count: 24 },
    rewards: [{ type: 'units', unit: 'dwarf', count: 3 }],
  },
  {
    id: 'dvergar.odin', path: 'dvergar', god: 'Odin', epithet: 'the Spear-bearer', tier: 3, requires: ['dvergar.brokkr', 'dvergar.volund'],
    title: 'The Price of Gungnir',
    text: 'Odin’s spear Gungnir came from the forge of the sons of Ivaldi, and his ring Draupnir from Brokkr’s. The All-father pays for craft with glory: win four battles under his eye, and he will send dwarves who long to be sung of.',
    objective: { type: 'stat', stat: 'battlesWon', count: 4 },
    rewards: [{ type: 'units', unit: 'dwarf', count: 3 }],
  },
  {
    id: 'dvergar.freya', path: 'dvergar', god: 'Freya', epithet: 'Lady of the Brisingamen', tier: 5, requires: ['dvergar.durin', 'dvergar.regin'],
    title: 'Four Nights for a Necklace',
    text: 'Four dwarf smiths forged the Brisingamen, and Freya of the Vanir paid their price to wear it. She has not forgotten the smoke of their forge. Hold four artefacts of dwarf-craft, and she will send a wizard who knows the fire-craft.',
    objective: { type: 'artefacts', count: 4 },
    rewards: [{ type: 'unlock', unit: 'wizard' }, { type: 'units', unit: 'wizard', count: 1 }, { type: 'units', unit: 'dwarf', count: 2 }],
  },
  {
    id: 'dvergar.motsognir', path: 'dvergar', god: 'Mótsognir', epithet: 'First of the Dwarves', tier: 6, requires: ['dvergar.tyr', 'dvergar.thor'], requireAll: true,
    title: 'The Hoard Beneath the World',
    text: 'Mótsognir was the first and mightiest of the dwarves, woken from the blood and bones of the giant. Gather a hoard of 3,000 gold, and every forge under the mountains will ring your name.',
    objective: { type: 'gold', count: 3000 },
    rewards: [],
    final: true,
  },
];

export const QUESTS: QuestDef[] = [...AESIR, ...VANIR, ...JOTNAR, ...DVERGAR];
export const QUEST_BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
