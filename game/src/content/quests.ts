// The gods' quests: pure data. Adding a quest means adding an entry here; the engine
// in core/quests.ts evaluates objectives and grants rewards.
//
// A god speaks to a chieftain only when every god of the tiers below, on the same Path, is satisfied.
// So each tier must ask for more than the one before (core/content.test.ts checks it).
// Tier = height in the tree; also sets the glory it brings (tier × 10, final quest 100).

import type { Blessing, Item, PathId, PowerKind, ShipMagic, SpellKind, StatKey, UnitType } from '../core/types';
import { moddable, onModChange } from '../core/mods';

export type Objective =
  /** Measured from the moment the quest is accepted. */
  /** `or`: another deed that will do as well; with `families`, each different settlement counts once, and only if at least so many lived there. */
  | { type: 'stat'; stat: StatKey; count: number; or?: { stat: StatKey; count: number; families?: number } }
  /** Current values, checked at the end of each of your turns. */
  | { type: 'settlements'; count: number }
  | { type: 'population'; count: number }
  | { type: 'gold'; count: number }
  | { type: 'warriors'; count: number }
  | { type: 'heroes'; count: number }
  | { type: 'artefacts'; count: number }
  | { type: 'explored'; percent: number }
  /** Ships of any kind, afloat or on the shore; kinds of warriors in one group; families in the largest settlement; castles; rivals one is at peace with. */
  | { type: 'ships' | 'sorts' | 'city' | 'castles' | 'friends'; count: number }
  /** Different settlements sacked, burnt or settled, each with so many families or more. */
  | { type: 'conquer'; families: number; count: number }
  /** The last task: rule this share of all settlements where anyone lives, or bring down the seat of every living rival. */
  | { type: 'dominion'; share: [number, number] };

export type ItemTemplate = Omit<Item, 'id' | 'holder' | 'x' | 'y'>;

export type Reward =
  | { type: 'item'; item: ItemTemplate }
  | { type: 'units'; unit: UnitType; count: number }
  | { type: 'unlock'; unit: UnitType }
  /** A flying ship for the army at the capital. */
  | { type: 'skyship' }
  /** A magic longship. */
  | { type: 'ship'; magic: ShipMagic }
  | { type: 'gold'; amount: number }
  | { type: 'blessing'; blessing: Blessing }
  | { type: 'reveal'; areas: number };

export interface QuestDef {
  id: string;
  path: PathId;
  god: string;
  epithet: string;
  tier: number;
  title: string;
  text: string;
  objective: Objective;
  /** What computer chieftains are asked instead: they cannot plan for the odder tasks as people can. */
  plain?: Objective;
  rewards: Reward[];
  /** Completing this wins a Saga game. */
  final?: boolean;
}

/** The last quest of every Path asks the same. */
const DOMINION: Objective = { type: 'dominion', share: [2, 3] };
/** The other way to the end, and every Path has its own: so much of what its people prize, held for `HOLD` months in a
 * row. (These are the last tasks of the original game.) `count` is the least that is asked: see `wayCount` in core/quests.ts. */
export const FINAL_WAYS: Record<PathId, Objective> = moddable('finalWays', {
  aesir: { type: 'artefacts', count: 14 },
  vanir: { type: 'population', count: 400 },
  jotnar: { type: 'warriors', count: 70 },
  dvergar: { type: 'gold', count: 6000 },
});
export const HOLD = 3;
/** A rival brought low: his seat, or enough of his greater settlements. */
const BRING_LOW: Objective = { type: 'stat', stat: 'capitalsTaken', count: 1, or: { stat: 'rivalTowns', count: 4, families: 25 } };

/** A thing of lasting magic (data/powers.ts), and an artefact. */
const rune = (name: string, power: PowerKind): Reward => ({ type: 'item', item: { name, slot: 'charm', power, artefact: true } });

/** A charm with limited charges (data/spells.ts): one for each people, the lairs hide the rest. */
const charm = (name: string, spell: SpellKind, charges: number): Reward => ({ type: 'item', item: { name, slot: 'charm', spell, charges } });

const art = (item: Omit<ItemTemplate, 'artefact'>): Reward => ({ type: 'item', item: { ...item, artefact: true } });

// ─── Aesir · Path of Men ───────────────────────────────────────────────────
// War-gear and berserkers. The final quest, as on every Path, is for the mastery of the world.

const AESIR: QuestDef[] = [
  {
    id: 'aesir.volund', path: 'aesir', god: 'Völund', epithet: 'the Smith', tier: 1,
    title: 'A Bride for the Forge',
    text: 'Völund has hammered alone in his smoke-black forge since the swan-maiden flew from him. Send him a daughter of your house to keep his hearth, and he will send back a blade fit for a chieftain.',
    objective: { type: 'stat', stat: 'daughtersGiven', count: 1 },
    rewards: [art({ name: 'Smith-wrought Sword', slot: 'weapon', melee: 1 })],
  },
  {
    id: 'aesir.ratatosk', path: 'aesir', god: 'Ratatosk', epithet: 'the Gossip of the Tree', tier: 1,
    title: 'Tales from the Branches',
    text: 'The squirrel who runs the length of Yggdrasil carries insults between eagle and serpent. He has a really good insult for somebody a long way off and does not fancy the walk. Carry it there, and he will trade you secrets of the world.',
    objective: { type: 'stat', stat: 'errands', count: 1 },
    plain: { type: 'explored', percent: 10 },
    rewards: [{ type: 'reveal', areas: 3 }, { type: 'gold', amount: 60 }],
  },
  {
    id: 'aesir.tjalfi', path: 'aesir', god: 'Thjalfi', epithet: 'the Swift Runner', tier: 1,
    title: 'Fleet of Foot',
    text: 'Thor’s servant outran thought itself in the hall of Utgard. He respects those who strike quickly and are gone before the alarm is raised. Raid twice, and his kin will run with you.',
    objective: { type: 'stat', stat: 'raids', count: 2 },
    rewards: [{ type: 'units', unit: 'berserker', count: 2 }],
  },
  {
    id: 'aesir.sif', path: 'aesir', god: 'Sif', epithet: 'the Golden-haired', tier: 1,
    title: 'Hair Like Ripe Corn',
    text: 'Loki cut off Sif’s hair for a joke, and the dwarves had to make her new hair out of gold. It grows, and when the wind stirs it the farmers say the corn is ready. Rule 40 families to bring in the harvest, and a jarl will ride to your hall with her thanks.',
    objective: { type: 'population', count: 40 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'aesir.groa', path: 'aesir', god: 'Gróa', epithet: 'the Seeress', tier: 2,
    title: 'Silver for the Spae-wife',
    text: 'Gróa sang charms over Thor’s wounded head. Her songs are not free. Lay silver on her stone, and a champion who has heard her prophecy will seek your hall.',
    objective: { type: 'stat', stat: 'offerings', count: 200 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, { type: 'units', unit: 'berserker', count: 2 }],
  },
  {
    id: 'aesir.nanna', path: 'aesir', god: 'Nanna', epithet: 'the Faithful', tier: 2,
    title: 'Hearths to Guard',
    text: 'Nanna followed Baldr onto the pyre rather than live without him. She loves those who keep faith with their people. Rule three settlements, and she will weave you mail.',
    objective: { type: 'settlements', count: 3 },
    rewards: [art({ name: 'Nanna’s Mail', slot: 'armour', hp: 2 })],
  },
  {
    id: 'aesir.magni', path: 'aesir', god: 'Magni', epithet: 'Son of Thor', tier: 2,
    title: 'The Strength of Sons',
    text: 'At three nights old Magni lifted the giant’s leg from his father’s throat. Show him your own strength: win four battles.',
    objective: { type: 'stat', stat: 'battlesWon', count: 4 },
    rewards: [{ type: 'units', unit: 'berserker', count: 3 }],
  },
  {
    id: 'aesir.vali', path: 'aesir', god: 'Váli', epithet: 'the Avenger', tier: 2,
    title: 'Born for Vengeance',
    text: 'Váli was born to avenge Baldr and grew to manhood in a single day. The wild places hold monsters that have killed your people. Clear one lair, and a valkyrie who carried their souls will ride for you.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 1 },
    rewards: [{ type: 'units', unit: 'valkyrie', count: 1 }],
  },
  {
    id: 'aesir.vidar', path: 'aesir', god: 'Vidar', epithet: 'the Silent', tier: 2,
    title: 'The Silent Hall',
    text: 'Vidar speaks to no one until the day he avenges his father. Found two new colonies on empty land, and the bear-shirted warriors who serve him in silence will answer your call.',
    objective: { type: 'stat', stat: 'colonies', count: 2 },
    rewards: [{ type: 'unlock', unit: 'berserker' }, { type: 'units', unit: 'berserker', count: 2 }],
  },
  {
    id: 'aesir.ull', path: 'aesir', god: 'Ullr', epithet: 'the Bowman', tier: 3,
    title: 'Fire on the Snow',
    text: 'Ullr hunts on bone skis and never misses. He asks for smoke on the horizon: burn two settlements to the ground.',
    objective: { type: 'stat', stat: 'burns', count: 2 },
    rewards: [art({ name: 'Yew Bow of Ullr', slot: 'bow', missile: 2 })],
  },
  {
    id: 'aesir.heimdall', path: 'aesir', god: 'Heimdall', epithet: 'the Watchman', tier: 3,
    title: 'Eyes Like the Watchman’s',
    text: 'Heimdall hears the grass grow and sees a hundred leagues by night. Let your ships see a quarter of the world, and two valkyries will ride down the rainbow to your hall.',
    objective: { type: 'explored', percent: 25 },
    rewards: [{ type: 'units', unit: 'valkyrie', count: 2 }, { type: 'reveal', areas: 2 }],
  },
  {
    id: 'aesir.bragi', path: 'aesir', god: 'Bragi', epithet: 'the Skald', tier: 3,
    title: 'A Host Worth Singing Of',
    text: 'Bragi has runes carved on his tongue. No song is made of small bands. Sit your warriors down to a feast in your own hall, let him sing until the benches give way, and do not ask how long the song is.',
    objective: { type: 'stat', stat: 'feasts', count: 1 },
    plain: { type: 'warriors', count: 16 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, { type: 'units', unit: 'berserker', count: 2 }],
  },
  {
    id: 'aesir.forseti', path: 'aesir', god: 'Forseti', epithet: 'the Lawgiver', tier: 3,
    title: 'The Price of Peace',
    text: 'In Glitnir’s silver hall Forseti settles every quarrel. He has settled every one but yours. Make peace with a rival, and try to look as if you mean it.',
    objective: { type: 'friends', count: 1 },
    plain: { type: 'gold', count: 600 },
    rewards: [{ type: 'ship', magic: 'river' }, { type: 'blessing', blessing: { terrain: 'grass', yield: 'food', name: 'Herdsman’s Blessing' } }],
  },
  {
    id: 'aesir.freyr', path: 'aesir', god: 'Freyr', epithet: 'Lord of Harvests', tier: 3,
    title: 'The Sword He Gave Away',
    text: 'Freyr came to Asgard as a hostage after the war of the gods, and stayed as a friend. The farmers of Midgard pour him the first ale of every brewing, and he gave his own sword away for love and has never missed it. Try it yourself: attack nobody for some months, and see how well the beer comes out.',
    objective: { type: 'stat', stat: 'quietMonths', count: 6 },
    plain: { type: 'population', count: 100 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'forest', yield: 'goods', name: 'Woodcutter’s Blessing' } }],
  },
  {
    id: 'aesir.hermod', path: 'aesir', god: 'Hermod', epithet: 'the Bold', tier: 4,
    title: 'The Road to Hel',
    text: 'Hermod rode nine nights through darkness to bargain with Hel herself. The monks of the south have a hell of their own, and pay in silver to be kept out of it. Hermod would like to compare: plunder three of their monasteries.',
    objective: { type: 'stat', stat: 'monasteries', count: 3 },
    rewards: [{ type: 'units', unit: 'valkyrie', count: 2 }, { type: 'ship', magic: 'storm' }],
  },
  {
    id: 'aesir.aegir', path: 'aesir', god: 'Ægir', epithet: 'the Sea-brewer', tier: 4,
    title: 'A Feast for the Sea',
    text: 'Ægir brews ale for the gods in a kettle a mile deep. His guests come by water, and lately the harbour looks empty. Own a proper fleet, and he will lend you a ship that rides the clouds.',
    objective: { type: 'ships', count: 4 },
    plain: { type: 'settlements', count: 9 },
    rewards: [{ type: 'gold', amount: 300 }, { type: 'reveal', areas: 4 }, { type: 'skyship' }],
  },
  {
    id: 'aesir.loki', path: 'aesir', god: 'Loki', epithet: 'the Sly One', tier: 4,
    title: 'Pull Down a Rival',
    text: 'Loki loves nothing like a great one brought low. Take, sack or burn the capital of a rival chieftain, or four of the greater settlements of rivals, where 25 families live or more. Hamlets do not amuse him.',
    objective: BRING_LOW,
    rewards: [{ type: 'units', unit: 'drake', count: 2 }],
  },
  {
    id: 'aesir.baldr', path: 'aesir', god: 'Baldr', epithet: 'the Shining', tier: 4,
    title: 'Everything Swore but One',
    text: 'Everything in the world swore never to hurt Baldr, and the gods made a game of throwing things at him. Nobody had asked the mistletoe. He would like to see it done again, without the ending. Win battles in which none of yours is lost, keep an eye on the mistletoe, and you shall have the mail in which he was never scratched.',
    objective: { type: 'stat', stat: 'unscathed', count: 4 },
    plain: { type: 'heroes', count: 4 },
    rewards: [art({ name: 'Baldr’s Shining Mail', slot: 'armour', hp: 3 }), { type: 'units', unit: 'valkyrie', count: 1 }],
  },
  {
    id: 'aesir.heid', path: 'aesir', god: 'Heid', epithet: 'the Völva', tier: 4,
    title: 'She Remembers the Beginning',
    text: 'Heid remembers when there was neither sand nor sea, and she told Odin how it will all end. She was paid in rings and necklaces, and has an eye for such things. Show her four artefacts, and a lord of the elves will come, who has heard of you from her.',
    objective: { type: 'artefacts', count: 4 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, { type: 'gold', amount: 150 }],
  },
  {
    id: 'aesir.tyr', path: 'aesir', god: 'Tyr', epithet: 'the One-handed', tier: 5,
    title: 'Oath and Sacrifice',
    text: 'Tyr gave his hand to the wolf’s jaws to bind Fenrir. He knew the odds, and put it in anyway. Win battles against more warriors than you have brought. Counting them first is allowed.',
    objective: { type: 'stat', stat: 'outnumbered', count: 4 },
    plain: { type: 'stat', stat: 'battlesWon', count: 15 },
    rewards: [art({ name: 'Tyr’s Oathblade', slot: 'weapon', melee: 4 })],
  },
  {
    id: 'aesir.thor', path: 'aesir', god: 'Thor', epithet: 'the Thunderer', tier: 5,
    title: 'Thunder Over Midgard',
    text: 'Thor guards the world of men against the giants. Raise an army fit to stand beside him: thirty warriors.',
    objective: { type: 'warriors', count: 30 },
    rewards: [art({ name: 'Girdle of Might', slot: 'armour', melee: 2, hp: 2 }), { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'aesir.frigg', path: 'aesir', god: 'Frigg', epithet: 'Queen of Asgard', tier: 5,
    title: 'The Queen’s Foresight',
    text: 'Frigg knows every fate and speaks none of them. She watches over hearth and kin: rule 300 families.',
    objective: { type: 'population', count: 300 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, { type: 'units', unit: 'valkyrie', count: 2 }, charm('Falcon-feather Whistle', 'summon', 2)],
  },
  {
    id: 'aesir.skadi', path: 'aesir', god: 'Skadi', epithet: 'the Snow-shoe Huntress', tier: 3,
    title: 'Weregild for Thiazi',
    text: 'The giantess came down from the mountains in mail to avenge her father, and took a husband of the gods instead. She hunts alone, because everyone else breathes too loudly. Send one hero out with no company at all to win a fight, and two trolls of her hunt and a frost giant of her kin will march with your warriors.',
    objective: { type: 'stat', stat: 'loneHero', count: 1 },
    plain: { type: 'stat', stat: 'lairsCleared', count: 3 },
    rewards: [{ type: 'units', unit: 'berserker', count: 2 }, { type: 'units', unit: 'frostGiant', count: 1 }],
  },
  {
    id: 'aesir.freya', path: 'aesir', god: 'Freya', epithet: 'Mistress of Seidr', tier: 5,
    title: 'The Craft of Seidr',
    text: 'It was Freya of the Vanir who first taught seidr to the Aesir, and Odin himself sat at her feet to learn it. She once paid a price for a necklace that nobody mentions at table, so she knows what treasures are worth. Give her some of yours, without sighing, and she will send you a wizard who walks on the waves, and teach others of your people.',
    objective: { type: 'stat', stat: 'treasures', count: 3 },
    plain: { type: 'gold', count: 2000 },
    rewards: [{ type: 'unlock', unit: 'wizard' }, { type: 'units', unit: 'seaWizard', count: 1 }, { type: 'units', unit: 'berserker', count: 2 }],
  },
  {
    id: 'aesir.odin', path: 'aesir', god: 'Odin', epithet: 'the All-father', tier: 6,
    title: 'The Last Oath',
    text: 'Odin gave an eye for wisdom and hung nine nights on the windswept tree. Now he seeks one mortal to stand for the gods at the world’s end. Rule two thirds of all settlements where a hearth still burns, or bring down the seat of every living rival, and be that one.',
    objective: DOMINION,
    rewards: [],
    final: true,
  },
];

// ─── Vanir · Path of Elves ─────────────────────────────────────────────────
// Growth, harvest and the sea.

const VANIR: QuestDef[] = [
  {
    id: 'vanir.gersemi', path: 'vanir', god: 'Gersemi', epithet: 'the Treasure', tier: 1,
    title: 'A Gift of Silver',
    text: 'Freya’s daughter is so lovely that men name their dearest things after her. Lay 80 gold in the grove as a gift.',
    objective: { type: 'stat', stat: 'offerings', count: 80 },
    rewards: [{ type: 'units', unit: 'elfArcher', count: 2 }],
  },
  {
    id: 'vanir.fjolnir', path: 'vanir', god: 'Fjölnir', epithet: 'Son of Freyr', tier: 1,
    title: 'New Fields',
    text: 'Fjölnir was a king of good harvests. Found a colony on empty land.',
    objective: { type: 'stat', stat: 'colonies', count: 1 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, { type: 'units', unit: 'elfArcher', count: 1 }],
  },
  {
    id: 'vanir.kvasir', path: 'vanir', god: 'Kvasir', epithet: 'the Wise', tier: 1,
    title: 'Questions Without End',
    text: 'Kvasir was made from the spittle of two peoples at a peace-feast, and no question could stump him. He has been saving up a few for you. Answer his riddles, and do not mention the spittle.',
    objective: { type: 'stat', stat: 'riddles', count: 2 },
    plain: { type: 'explored', percent: 10 },
    rewards: [{ type: 'reveal', areas: 3 }, { type: 'gold', amount: 60 }],
  },
  {
    id: 'vanir.hnoss', path: 'vanir', god: 'Hnoss', epithet: 'the Precious', tier: 2,
    title: 'A Present for No Reason',
    text: 'Hnoss is so lovely that every precious thing is named after her. Her mother’s boar has golden bristles and lights her way through the woods after dark. Her name means a jewel, and she thinks that presents should be given for no reason. Send some gold to the other chieftains, watch them worry about what you want, and she will bless your forests.',
    objective: { type: 'stat', stat: 'goldGiven', count: 100 },
    plain: { type: 'population', count: 50 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'forest', yield: 'food', name: 'Hunter’s Blessing' } }],
  },
  {
    id: 'vanir.vidar', path: 'vanir', god: 'Vidar', epithet: 'the Silent', tier: 2,
    title: 'Brushwood and Tall Grass',
    text: 'Vidar’s own land is overgrown with brushwood and tall grass, and the elves who live beside it have never heard him say a word. They call him the best neighbour they ever had. Hold three settlements, and leave a little grass standing.',
    objective: { type: 'settlements', count: 3 },
    rewards: [{ type: 'units', unit: 'elfArcher', count: 1 }, { type: 'gold', amount: 80 }],
  },
  {
    id: 'vanir.skadi', path: 'vanir', god: 'Skadi', epithet: 'the Huntress', tier: 3,
    title: 'The Hunt on Skis',
    text: 'Skadi came down from the mountains to avenge her father and married the god of the sea, though she never loved the shore. Hunt down three monster lairs.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 3 },
    rewards: [art({ name: 'Skadi\u2019s Hunting Bow', slot: 'bow', missile: 2 })],
  },
  {
    id: 'vanir.skirnir', path: 'vanir', god: 'Skírnir', epithet: 'the Bright', tier: 2,
    title: 'The Wooing',
    text: 'Skírnir rode through the flickering fire to win a giant’s daughter for his lord. Send a daughter of your house to marry where it will make peace, and one of his lord’s boar-riders will see her safely there and then serve you.',
    objective: { type: 'stat', stat: 'daughtersGiven', count: 1 },
    rewards: [{ type: 'units', unit: 'boarRider', count: 1 }],
  },
  {
    id: 'vanir.nerthus', path: 'vanir', god: 'Nerthus', epithet: 'of the Veiled Wagon', tier: 2,
    title: 'Iron Under Lock',
    text: 'When Nerthus drives through the land in her veiled wagon, drawn by cows, nobody goes to war, and everything made of iron is locked away. It is over far too soon. So make it last: attack nobody while her wagon goes round. Everything made of iron is locked away, and people have to eat their soup with their fingers. Then a lord of the elves and an archer will walk behind it to your door.',
    objective: { type: 'stat', stat: 'quietMonths', count: 5 },
    plain: { type: 'stat', stat: 'offerings', count: 200 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, { type: 'units', unit: 'elfArcher', count: 1 }],
  },
  {
    id: 'vanir.freyr', path: 'vanir', god: 'Freyr', epithet: 'Lord of Harvests', tier: 3,
    title: 'The Elf-home',
    text: 'Freyr was given Alfheim, the home of the light elves, as a tooth-gift. He has never outgrown it, and wonders how large a place can get before people stop greeting each other. Let one of your settlements grow into something worth getting lost in, and the elves will march for you, and Skíðblaðnir, the ship that sails the sky, will carry your army.',
    objective: { type: 'city', count: 60 },
    plain: { type: 'settlements', count: 7 },
    rewards: [{ type: 'unlock', unit: 'elfArcher' }, { type: 'units', unit: 'elfArcher', count: 2 }, { type: 'skyship' }],
  },
  {
    id: 'vanir.sjofn', path: 'vanir', god: 'Sjöfn', epithet: 'the Kindly', tier: 3,
    title: 'A Change of Heart',
    text: 'Sjöfn turns hearts toward love and households toward plenty. Yours will not take long, she says, there is so little to turn. Make peace with a rival, and she will see your people want for nothing.',
    objective: { type: 'friends', count: 1 },
    plain: { type: 'gold', count: 800 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'tundra', yield: 'food', name: 'Sjöfn’s Plenty' } }],
  },
  {
    id: 'vanir.byggvir', path: 'vanir', god: 'Byggvir', epithet: 'of the Barley', tier: 3,
    title: 'Barley and Bread',
    text: 'Freyr’s little servant brews and bakes, and boasts of it loudly. At battles he is always found under the table, in the straw. Give a feast big enough to need more than one table, and he will come out.',
    objective: { type: 'stat', stat: 'feasts', count: 1 },
    plain: { type: 'population', count: 160 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'grass', yield: 'food', name: 'Barley Blessing' } }],
  },
  {
    id: 'vanir.idunn', path: 'vanir', god: 'Idunn', epithet: 'Keeper of Apples', tier: 4,
    title: 'Orchards Abroad',
    text: 'Without Idunn’s apples the gods grow grey and old. Plant five new colonies, and she will share her fruit with your champions.',
    objective: { type: 'stat', stat: 'colonies', count: 5 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, rune('Basket of Golden Apples', 'growth')],
  },
  {
    id: 'vanir.heid', path: 'vanir', god: 'Heid', epithet: 'the Völva', tier: 4,
    title: 'Seidr',
    text: 'The wandering seeress sings spells over the high seat. She will teach your warriors her craft if they first prove they can win: twelve battles.',
    objective: { type: 'stat', stat: 'battlesWon', count: 12 },
    rewards: [art({ name: 'Staff of the Völva', slot: 'charm', melee: 1, hp: 1 }), { type: 'units', unit: 'elfArcher', count: 2 }, { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'vanir.gullveig', path: 'vanir', god: 'Gullveig', epithet: 'Gold-thirst', tier: 4,
    title: 'Thrice Burned',
    text: 'The Aesir burned Gullveig three times and three times she was reborn. It started the first war in the world. She has heard that monks heap up gold and never spend it, and cannot sleep for thinking of it. Plunder four monasteries.',
    objective: { type: 'stat', stat: 'monasteries', count: 4 },
    rewards: [{ type: 'units', unit: 'boarRider', count: 2 }, { type: 'gold', amount: 200 }, charm('Wind-knots', 'storm', 3)],
  },
  {
    id: 'vanir.od', path: 'vanir', god: 'Ód', epithet: 'the Wayfarer', tier: 4,
    title: 'Tears of Red Gold',
    text: 'Freya’s husband went away on long roads, and she wept red gold for him and looked for him under a different name in every country. He stops only where there is good company. He has left things behind in a good many places and would like it explained to people that he is not coming back for them. Carry the word round, and he will sit down at your fire, and forget his sword there.',
    objective: { type: 'stat', stat: 'errands', count: 4 },
    plain: { type: 'heroes', count: 4 },
    rewards: [art({ name: 'Sword of the Long Road', slot: 'weapon', melee: 3 }), { type: 'units', unit: 'boarRider', count: 1 }],
  },
  {
    id: 'vanir.gerd', path: 'vanir', god: 'Gerd', epithet: 'the Radiant', tier: 5,
    title: 'The Giant’s Bride',
    text: 'When Gerd raised her arms, light shone over sea and sky, and Freyr gave away his sword to win her from the giants. She asks what the elves would give for a lasting peace: rule 400 families who sleep without fear.',
    objective: { type: 'population', count: 400 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'hills', yield: 'food', name: 'Gymir’s Upland Acres' } }, { type: 'units', unit: 'frostGiant', count: 1 }],
  },
  {
    id: 'vanir.freya', path: 'vanir', god: 'Freya', epithet: 'Lady of the Vanir', tier: 5,
    title: 'Half of the Slain',
    text: 'Half of those who fall in battle go to Odin. The other half are Freya’s, and she chooses first. Her hall has a great many seats, and she is particular about who sits in them. Gather thirty warriors worth a look, and two lords of the elves and a boar-rider will come down to you.',
    objective: { type: 'warriors', count: 30 },
    rewards: [{ type: 'units', unit: 'hero', count: 2 }, { type: 'units', unit: 'boarRider', count: 1 }],
  },
  {
    id: 'vanir.thor', path: 'vanir', god: 'Thor', epithet: 'the Thunderer', tier: 5,
    title: 'Treasures of Asgard',
    text: 'Mjölnir, Sif’s golden hair, Freyr’s folding ship: the gods keep their treasures close. He has never in his life counted the enemy before starting. Show the Thunderer that you can do the same: win when there are more of them than of you.',
    objective: { type: 'stat', stat: 'outnumbered', count: 4 },
    plain: { type: 'artefacts', count: 5 },
    rewards: [{ type: 'units', unit: 'valkyrie', count: 2 }],
  },
  {
    id: 'vanir.gymir', path: 'vanir', god: 'Gymir', epithet: 'Father of Gerd', tier: 3,
    title: 'The Bride-price',
    text: 'Freyr gave away his own sword to win Gerd, daughter of the sea-giant Gymir, and the giant has respected the Vanir ever since. He likes a house with walls so thick that the neighbours have to shout. Hold castles of your own, and one of his frost-bearded kin will walk behind your banner, with a troll to carry his axe.',
    objective: { type: 'castles', count: 2 },
    plain: { type: 'stat', stat: 'battlesWon', count: 8 },
    rewards: [{ type: 'units', unit: 'frostGiant', count: 1 }, { type: 'units', unit: 'elfArcher', count: 1 }],
  },
  {
    id: 'vanir.mimir', path: 'vanir', god: 'Mímir', epithet: 'Keeper of the Well', tier: 5,
    title: 'The Head in the Well',
    text: 'The Vanir cut off Mímir’s head when the hostage-peace soured, and Odin kept it alive with herbs and charms. From his well beneath the world-tree the head still whispers wisdom. Know more than half the world, and he will teach a wizard of your people.',
    objective: { type: 'explored', percent: 60 },
    rewards: [{ type: 'unlock', unit: 'wizard' }, { type: 'units', unit: 'windWizard', count: 1 }, { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'vanir.njord', path: 'vanir', god: 'Njörd', epithet: 'Lord of Ships', tier: 6,
    title: 'Noatun',
    text: 'In the Ship-yard, Njörd stills the sea and fills the nets. Rule two thirds of all settlements in the world, or bring down the seat of every living rival, so that every harbour is a safe one, and the Vanir will sing your saga forever.',
    objective: DOMINION,
    rewards: [],
    final: true,
  },
];

// ─── Jotnar · Path of Trolls ───────────────────────────────────────────────
// Ruin and might.

const JOTNAR: QuestDef[] = [
  {
    id: 'jotnar.suttung', path: 'jotnar', god: 'Suttung', epithet: 'Keeper of the Mead', tier: 1,
    title: 'Fire and Ash',
    text: 'The giant Suttung hid the mead of poetry inside a mountain. He hates the halls of men. Burn one to the ground.',
    objective: { type: 'stat', stat: 'burns', count: 1 },
    rewards: [{ type: 'units', unit: 'troll', count: 2 }],
  },
  {
    id: 'jotnar.hodur', path: 'jotnar', god: 'Höd', epithet: 'the Blind', tier: 1,
    title: 'Blind Strength',
    text: 'Blind Höd threw the mistletoe dart without knowing whom it would kill. Win two battles.',
    objective: { type: 'stat', stat: 'battlesWon', count: 2 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'jotnar.hrungnir', path: 'jotnar', god: 'Hrungnir', epithet: 'Stone-heart', tier: 1,
    title: 'A Heart of Stone',
    text: 'Hrungnir’s heart and head were stone, and he raced Odin across the sky for a wager. Then he drank Asgard dry and promised to carry Valhalla home under his arm. Give a feast in your hall that he would have been thrown out of.',
    objective: { type: 'stat', stat: 'feasts', count: 1 },
    plain: { type: 'warriors', count: 8 },
    rewards: [art({ name: 'Whetstone Shield', slot: 'armour', hp: 1 })],
  },
  {
    id: 'jotnar.angrboda', path: 'jotnar', god: 'Angrboda', epithet: 'Mother of Wolves', tier: 2,
    title: 'A Brood of Monsters',
    text: 'Angrboda bore the wolf, the serpent and the queen of the dead. She never could see why children should look alike. Bring together one group in which hardly any two are of the same kind.',
    objective: { type: 'sorts', count: 5 },
    plain: { type: 'warriors', count: 12 },
    rewards: [{ type: 'units', unit: 'ogre', count: 1 }, { type: 'units', unit: 'troll', count: 1 }],
  },
  {
    id: 'jotnar.thrym', path: 'jotnar', god: 'Thrym', epithet: 'Lord of Thursar', tier: 2,
    title: 'The Stolen Hammer',
    text: 'Thrym once hid Thor’s hammer eight leagues under the earth and asked for a goddess as ransom. He will not be cheated twice, and wants the ransom first. The houses of monks are full of silver: plunder two of them.',
    objective: { type: 'stat', stat: 'monasteries', count: 2 },
    rewards: [{ type: 'gold', amount: 150 }, { type: 'units', unit: 'ogre', count: 1 }],
  },
  {
    id: 'jotnar.andvari', path: 'jotnar', god: 'Andvari', epithet: 'the Careful', tier: 2,
    title: 'The Cursed Hoard',
    text: 'Loki robbed the dwarf Andvari of his gold and of the ring that curses every owner, and now beasts lie coiled on the scattered hoard. Drive them from two lairs, and Andvari will share the ring’s secret.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 2 },
    rewards: [{ type: 'units', unit: 'troll', count: 2 }],
  },
  {
    id: 'jotnar.hyrrokkin', path: 'jotnar', god: 'Hyrrokkin', epithet: 'Fire-wrinkled', tier: 2,
    title: 'Launching the Pyre',
    text: 'When the gods could not shift Baldr’s burning ship, the giantess rode in on a wolf bridled with vipers and pushed it out with one shove. The gods were so ashamed that nobody said thank you. Get yourself some ships, and call her if one of them sticks.',
    objective: { type: 'ships', count: 2 },
    plain: { type: 'stat', stat: 'raids', count: 3 },
    rewards: [{ type: 'units', unit: 'ogre', count: 1 }, { type: 'units', unit: 'troll', count: 1 }],
  },
  {
    id: 'jotnar.gunnlod', path: 'jotnar', god: 'Gunnlöd', epithet: 'Suttung’s Daughter', tier: 2,
    title: 'Three Nights, Three Draughts',
    text: 'Gunnlöd guarded the mead of poetry inside the mountain, until a guest stayed for three nights, drank all three vats and left as an eagle. Now she takes payment in advance. Offer 150 gold, and a jotun of her father’s hall will come down to you.',
    objective: { type: 'stat', stat: 'offerings', count: 150 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'jotnar.skrymir', path: 'jotnar', god: 'Skrýmir', epithet: 'the Vast', tier: 3,
    title: 'Troll-halls',
    text: 'Thor once slept in Skrýmir’s glove, thinking it a hall. Sack three settlements, and the trolls of the fells will call you kin.',
    objective: { type: 'stat', stat: 'sacks', count: 3 },
    rewards: [{ type: 'unlock', unit: 'troll' }, { type: 'units', unit: 'troll', count: 2 }, { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'jotnar.thiazi', path: 'jotnar', god: 'Thiazi', epithet: 'the Eagle', tier: 3,
    title: 'Wings of Flame',
    text: 'Thiazi stole Idunn in the shape of an eagle and died with his feathers alight. It was a good plan apart from the end. Win battles in his memory without losing a single feather of your own.',
    objective: { type: 'stat', stat: 'unscathed', count: 2 },
    plain: { type: 'stat', stat: 'burns', count: 3 },
    rewards: [{ type: 'units', unit: 'frostGiant', count: 1 }],
  },
  {
    id: 'jotnar.skadi', path: 'jotnar', god: 'Skadi', epithet: 'Thiazi’s Daughter', tier: 3,
    title: 'Nine Nights in the Hills',
    text: 'Skadi tried to live by the sea with her husband, but the gulls woke her every morning. So she went back up to the wolves and the snow, from where one can see a very long way. The neighbours up there are quiet, and mostly bears. She likes people who can manage without company: send one hero alone to win a fight, and a jotun of her house will come down and tell you of the rest.',
    objective: { type: 'stat', stat: 'loneHero', count: 1 },
    plain: { type: 'explored', percent: 30 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, { type: 'reveal', areas: 2 }],
  },
  {
    id: 'jotnar.hreidmar', path: 'jotnar', god: 'Hreidmar', epithet: 'the Grasping', tier: 3,
    title: 'The Blood-price',
    text: 'When the gods killed his son Otr, the dwarf-king Hreidmar bound them until they paid an otter-skin filled with gold. Since then he holds that everything has its price and most people are behind with it. Pay the other chieftains some gold, for whatever it was that you did.',
    objective: { type: 'stat', stat: 'goldGiven', count: 300 },
    plain: { type: 'stat', stat: 'battlesWon', count: 8 },
    rewards: [{ type: 'units', unit: 'stoneGuard', count: 1 }],
  },
  {
    id: 'jotnar.loki', path: 'jotnar', god: 'Loki', epithet: 'the Sly One', tier: 4,
    title: 'Shape-changer',
    text: 'Loki was born of giants and never forgot it. He walks every road in a hundred shapes. In every one of them he owes money. He would like to see you try it: end some months with next to nothing in your chest. How it gets spent is no concern of his, and he will give you Naglfar, the ship of the dead, which sails the wind.',
    objective: { type: 'stat', stat: 'poorMonths', count: 4 },
    plain: { type: 'explored', percent: 45 },
    rewards: [{ type: 'reveal', areas: 4 }, { type: 'skyship' }, charm('Mistletoe Dart', 'slay', 3)],
  },
  {
    id: 'jotnar.hel', path: 'jotnar', god: 'Hel', epithet: 'Half-dead', tier: 4,
    title: 'Guests for Eljudnir',
    text: 'Hel’s hall is set with Hunger for a plate and Famine for a knife. She is always ready for more guests. Burn six settlements.',
    objective: { type: 'stat', stat: 'burns', count: 6 },
    rewards: [{ type: 'units', unit: 'skeleton', count: 2 }, rune('Hel’s Cauldron', 'cauldron')],
  },
  {
    id: 'jotnar.vafthrudnir', path: 'jotnar', god: 'Vafthrúdnir', epithet: 'Mighty in Riddles', tier: 4,
    title: 'Heads on the Table',
    text: 'Vafthrúdnir wagered his head that he could answer anything, and lost it over the one question that only Odin could answer. He has gone off clever guests since then. But he cannot leave a riddle alone, and it has been a very long evening. Answer his, do not ask what Odin whispered in Baldr’s ear, and you may take his war-coat, and the young dragon from the gate.',
    objective: { type: 'stat', stat: 'riddles', count: 5 },
    plain: { type: 'heroes', count: 4 },
    rewards: [art({ name: 'Vafthrúdnir’s War-coat', slot: 'armour', hp: 3 }), { type: 'units', unit: 'drake', count: 1 }],
  },
  {
    id: 'jotnar.hermod', path: 'jotnar', god: 'Hermod', epithet: 'the Bold', tier: 4,
    title: 'The Ride to Hel',
    text: 'Hermod rode nine nights down to Hel’s gate to beg for Baldr’s life, and Hel named her price. Everyone in the world was to weep, and messengers went to every door. One old woman said no. Go round again, to a few places far apart, and be more polite this time.',
    objective: { type: 'stat', stat: 'errands', count: 4 },
    plain: { type: 'population', count: 200 },
    rewards: [{ type: 'units', unit: 'valkyrie', count: 1 }, { type: 'blessing', blessing: { terrain: 'tundra', yield: 'food', name: 'Bread of Asgard' } }],
  },
  {
    id: 'jotnar.fenrir', path: 'jotnar', god: 'Fenrir', epithet: 'the Bound Wolf', tier: 5,
    title: 'The Fetter Breaks',
    text: 'The wolf bit off Tyr’s hand when he realized the ribbon would hold. Gather thirty-five warriors, a pack worthy of him.',
    objective: { type: 'warriors', count: 35 },
    rewards: [art({ name: 'Fang of Fenrir', slot: 'weapon', melee: 2, strikes: 1 }), { type: 'units', unit: 'ogre', count: 1 }],
  },
  {
    id: 'jotnar.jormungand', path: 'jotnar', god: 'Jörmungand', epithet: 'the World Serpent', tier: 5,
    title: 'The Coils Tighten',
    text: 'The serpent rings the world and bites its own tail. Tighten the ring about your rivals: take, sack or burn the capital of one of them, or four of their greater settlements, where 25 families live or more.',
    objective: BRING_LOW,
    rewards: [{ type: 'units', unit: 'fireGiant', count: 1 }, { type: 'units', unit: 'drake', count: 1 }, { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'jotnar.dvalin', path: 'jotnar', god: 'Dvalin', epithet: 'Maker of Tyrfing', tier: 3,
    title: 'The Sword That Must Kill',
    text: 'A king caught Dvalin outside his rock and made him forge a sword. Dvalin forged it well, and cursed it: it has to kill each time it is drawn. The giants think it the best joke in the nine worlds. He would like to try it once more on somebody clever. Give him one of your treasures to work on, do not take it back whatever he says, and he will send you three axemen of his own kin, who know what not to touch.',
    objective: { type: 'stat', stat: 'treasures', count: 1 },
    plain: { type: 'stat', stat: 'burns', count: 4 },
    rewards: [{ type: 'units', unit: 'skeleton', count: 3 }],
  },
  {
    id: 'jotnar.mimir', path: 'jotnar', god: 'Mímir', epithet: 'the Whispering Head', tier: 5,
    title: 'What the Head Remembers',
    text: 'Mímir is of giant blood, and he lost his head among the Vanir. Odin keeps it in herbs and asks it for advice. It gives other advice when Odin is out. Sack seven settlements, and it will whisper one of its secrets to a wizard of your kin.',
    objective: { type: 'stat', stat: 'sacks', count: 7 },
    rewards: [{ type: 'unlock', unit: 'wizard' }, { type: 'units', unit: 'necromancer', count: 1 }, { type: 'units', unit: 'ogre', count: 2 }],
  },
  {
    id: 'jotnar.surt', path: 'jotnar', god: 'Surt', epithet: 'the Black', tier: 6,
    title: 'Ragnarök',
    text: 'At the end of days Surt will ride out of Muspelheim with a sword brighter than the sun and set the world alight. Rule two thirds of what is still standing, or bring down the seat of every living rival, and the giants will call your age the end of the gods. He does not mind how little is left standing.',
    objective: DOMINION,
    rewards: [],
    final: true,
  },
];

// ─── Dvergar · Path of Dwarves ─────────────────────────────────────────────
// Wealth and craft.

const DVERGAR: QuestDef[] = [
  {
    id: 'dvergar.fjalar', path: 'dvergar', god: 'Fjalar', epithet: 'the Deceiver', tier: 1,
    title: 'Gold for the Deep',
    text: 'The dwarf Fjalar brewed poet’s mead from a wise man’s blood. Everything he does is for gold: hold 300.',
    objective: { type: 'gold', count: 300 },
    rewards: [{ type: 'units', unit: 'dwarf', count: 2 }],
  },
  {
    id: 'dvergar.galar', path: 'dvergar', god: 'Galar', epithet: 'the Singer', tier: 1,
    title: 'Plunder for the Forge',
    text: 'Galar, brother of Fjalar, wants raw silver for his forges. Raid two settlements.',
    objective: { type: 'stat', stat: 'raids', count: 2 },
    rewards: [art({ name: 'Rune-etched Axe', slot: 'weapon', melee: 1 })],
  },
  {
    id: 'dvergar.alviss', path: 'dvergar', god: 'Alvíss', epithet: 'All-wise', tier: 1,
    title: 'Names of Things',
    text: 'Alvíss knew the name of every thing in every world, and talked until the sun rose and turned him to stone. He is a very well-informed stone. Answer his riddles, and be done before breakfast.',
    objective: { type: 'stat', stat: 'riddles', count: 2 },
    plain: { type: 'explored', percent: 10 },
    rewards: [{ type: 'reveal', areas: 3 }, { type: 'gold', amount: 60 }],
  },
  {
    id: 'dvergar.sindri', path: 'dvergar', god: 'Sindri', epithet: 'the Spark', tier: 2,
    title: 'Masterwork',
    text: 'Sindri forged the hammer Mjölnir and the boar Gullinbursti. Pay him 200 gold for the bellows.',
    objective: { type: 'stat', stat: 'offerings', count: 200 },
    rewards: [art({ name: 'Sindri’s Hauberk', slot: 'armour', hp: 2 }), { type: 'blessing', blessing: { terrain: 'mountains', yield: 'goods', name: 'Miner’s Blessing' } }],
  },
  {
    id: 'dvergar.brokkr', path: 'dvergar', god: 'Brokkr', epithet: 'the Bellows-man', tier: 2,
    title: 'The Wager',
    text: 'Brokkr bet his head against Loki’s and kept working the bellows though a fly stung his eyelid. Sack two settlements to fill his crucible.',
    objective: { type: 'stat', stat: 'sacks', count: 2 },
    rewards: [{ type: 'units', unit: 'stoneGuard', count: 1 }],
  },
  {
    id: 'dvergar.andvari', path: 'dvergar', god: 'Andvari', epithet: 'the Careful', tier: 2,
    title: 'A Pike in the Waterfall',
    text: 'Andvari lived in a waterfall in the shape of a pike, which is a good way to be left alone, until Loki came with a net. Now something with teeth has moved in behind the falls. Clear one lair, and a thane who owes him money will come and serve you instead.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 1 },
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, { type: 'gold', amount: 100 }],
  },
  {
    id: 'dvergar.skirnir', path: 'dvergar', god: 'Skírnir', epithet: 'the Bright', tier: 2,
    title: 'An Errand for a Ribbon',
    text: 'When the wolf had broken every chain, the gods sent Skírnir down to the dwarves to order a ribbon. He found the way, and did not haggle. They have liked him ever since. They owe somebody an answer, and he has only just taken his boots off. Carry it for him.',
    objective: { type: 'stat', stat: 'errands', count: 1 },
    plain: { type: 'settlements', count: 3 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'hills', yield: 'goods', name: 'Elf-smith’s Blessing' } }, { type: 'units', unit: 'dwarf', count: 1 }],
  },
  {
    id: 'dvergar.dvalin', path: 'dvergar', god: 'Dvalin', epithet: 'the Sleeper', tier: 3,
    title: 'Halls under the Mountain',
    text: 'Dvalin taught the dwarves to carve runes. There is no more room on the walls: they have written down every joke since the making of the world. Let one of your settlements grow big enough to need its own graffiti, and his people will leave their halls to serve you.',
    objective: { type: 'city', count: 45 },
    plain: { type: 'settlements', count: 5 },
    rewards: [{ type: 'unlock', unit: 'dwarf' }, { type: 'units', unit: 'dwarf', count: 2 }, { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'dvergar.eitri', path: 'dvergar', god: 'Eitri', epithet: 'the Smith', tier: 3,
    title: 'A Bow That Never Misses',
    text: 'Eitri laid the pigskin in the forge and pulled out a boar with golden bristles. A fly was biting him the whole time, and he has thought about doors and windows ever since. Hold a couple of castles, with no flies in them, and he will string you a bow.',
    objective: { type: 'castles', count: 2 },
    plain: { type: 'gold', count: 700 },
    rewards: [charm('The Auger Rati', 'tunnel', 3)],
  },
  {
    id: 'dvergar.freyr', path: 'dvergar', god: 'Freyr', epithet: 'Lord of Harvests', tier: 3,
    title: 'A Boar with Golden Bristles',
    text: 'Freyr’s golden boar and his folding ship both came out of the forges of the dwarves, and he has never stopped showing them to people. He has no sword at present, and says that one gets a surprising amount done. Attack nobody for some months, and two archers of Alfheim will come to you with his thanks.',
    objective: { type: 'stat', stat: 'quietMonths', count: 6 },
    plain: { type: 'stat', stat: 'battlesWon', count: 7 },
    rewards: [{ type: 'units', unit: 'dwarf', count: 2 }],
  },
  {
    id: 'dvergar.ivaldi', path: 'dvergar', god: 'The Sons of Ivaldi', epithet: 'Makers of Treasures', tier: 4,
    title: 'Golden Hair',
    text: 'Ivaldi’s sons made Sif’s golden hair, the ship Skidbladnir and Odin’s spear. The ship folds up and goes into a pocket, and one of them has sat on it twice. Own a fleet that does not, and a ship of their making will fly for you.',
    objective: { type: 'ships', count: 4 },
    plain: { type: 'artefacts', count: 4 },
    rewards: [{ type: 'gold', amount: 200 }, { type: 'skyship' }],
  },
  {
    id: 'dvergar.durin', path: 'dvergar', god: 'Durin', epithet: 'the Second', tier: 4,
    title: 'Shaping Men from Earth',
    text: 'Durin shaped the dwarves out of earth, as Mótsognir told him. Rule 200 families, and he will shape two guardians for you out of stone, which keeps better.',
    objective: { type: 'population', count: 200 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'forest', yield: 'goods', name: 'Charcoal Blessing' } }, { type: 'units', unit: 'stoneGuard', count: 2 }, { type: 'units', unit: 'hero', count: 1 }],
  },
  {
    id: 'dvergar.regin', path: 'dvergar', god: 'Regin', epithet: 'the Foster-father', tier: 4,
    title: 'The Dragon’s Bane',
    text: 'Regin forged the sword that slew his own brother, the dragon. Now he hears of houses where men in grey sleep beside chests of silver. Plunder four monasteries to feed his greed.',
    objective: { type: 'stat', stat: 'monasteries', count: 4 },
    rewards: [art({ name: 'Gram', slot: 'weapon', melee: 2, strikes: 1, power: 'wyrmbane' })],
  },
  {
    id: 'dvergar.fafnir', path: 'dvergar', god: 'Fáfnir', epithet: 'the Wyrm', tier: 4,
    title: 'Gold Under Scales',
    text: 'Fáfnir killed his own father for the otter-gold and became a dragon to lie on it. Clear four lairs, and learn where such hoards are hidden.',
    objective: { type: 'stat', stat: 'lairsCleared', count: 4 },
    rewards: [{ type: 'gold', amount: 300 }, { type: 'units', unit: 'drake', count: 1 }],
  },
  {
    id: 'dvergar.four', path: 'dvergar', god: 'The Four Dwarves', epithet: 'Holders of the Sky', tier: 5,
    title: 'North, South, East and West',
    text: 'Nordri, Sudri, Austri and Vestri stand at the corners of the world and hold up the sky. Not one of them can leave to see what the other three are looking at. They would like to send each other a message, and it is a long way to shout. Carry the word from place to place, do not say who is holding up the heaviest corner, and two thanes will come to you from under the edge of it.',
    objective: { type: 'stat', stat: 'errands', count: 5 },
    plain: { type: 'explored', percent: 60 },
    rewards: [{ type: 'units', unit: 'hero', count: 2 }, { type: 'reveal', areas: 4 }],
  },
  {
    id: 'dvergar.dainn', path: 'dvergar', god: 'Dáinn', epithet: 'Maker of the Battle-boar', tier: 4,
    title: 'Bristles in the Dark',
    text: 'Dáinn and his friend Nabbi made a battle-boar whose bristles shine in the dark, and they have wondered ever since who would be fit to follow it. Show them one group in which hardly any two warriors are of the same kind, so that they can compare. There is a coat of mail in it, and a guardian of stone.',
    objective: { type: 'sorts', count: 6 },
    plain: { type: 'heroes', count: 4 },
    rewards: [art({ name: 'Boar-crest Mail', slot: 'armour', hp: 3 }), { type: 'units', unit: 'stoneGuard', count: 1 }],
  },
  {
    id: 'dvergar.tyr', path: 'dvergar', god: 'Tyr', epithet: 'the One-handed', tier: 5,
    title: 'Gleipnir',
    text: 'The fetter that bound Fenrir was made by dwarves from the roots of a mountain and the breath of a fish, and Tyr paid for it with his hand. Ever since, he has had to fight everyone single-handed, and he has heard that joke before. Win battles against more warriors than you have brought.',
    objective: { type: 'stat', stat: 'outnumbered', count: 4 },
    plain: { type: 'stat', stat: 'offerings', count: 1500 },
    rewards: [art({ name: 'Tyr’s Oath-ring', slot: 'charm', hp: 1, power: 'income' }), { type: 'blessing', blessing: { terrain: 'grass', yield: 'goods', name: 'Peace of the Thing' } }],
  },
  {
    id: 'dvergar.thor', path: 'dvergar', god: 'Thor', epithet: 'the Thunderer', tier: 5,
    title: 'The Hammer’s Forging',
    text: 'Brokkr and Eitri forged Mjölnir while a fly stung them, and its handle came out short. Thor never complained. Gather thirty warriors to guard the forge.',
    objective: { type: 'warriors', count: 30 },
    rewards: [{ type: 'units', unit: 'fireGiant', count: 2 }],
  },
  {
    id: 'dvergar.bragi', path: 'dvergar', god: 'Bragi', epithet: 'the Skald', tier: 3,
    title: 'The Mead of Poetry',
    text: 'Two dwarves brewed the mead of poetry, and every verse that Bragi makes still tastes of it a little. He owes them a song, and for a song something has to happen first. As a rule it happens at a feast. Hold more than one, since at the first he only tunes the harp, and three berserkers who know all the choruses will stay to guard the forge.',
    objective: { type: 'stat', stat: 'feasts', count: 2 },
    plain: { type: 'stat', stat: 'battlesWon', count: 8 },
    rewards: [{ type: 'units', unit: 'dwarf', count: 3 }],
  },
  {
    id: 'dvergar.freya', path: 'dvergar', god: 'Freya', epithet: 'Lady of the Brisingamen', tier: 5,
    title: 'Four Nights for a Necklace',
    text: 'Four dwarf smiths forged the Brisingamen, and Freya of the Vanir paid their price to wear it. She has not forgotten the smoke of their forge. She still has the necklace, and there is room beside it. Give her some of your treasures, and do not make jokes about the price, and she will send a wizard who knows the fire-craft.',
    objective: { type: 'stat', stat: 'treasures', count: 3 },
    plain: { type: 'artefacts', count: 6 },
    rewards: [{ type: 'unlock', unit: 'wizard' }, { type: 'units', unit: 'fireWizard', count: 1 }, { type: 'units', unit: 'dwarf', count: 2 }],
  },
  {
    id: 'dvergar.motsognir', path: 'dvergar', god: 'Mótsognir', epithet: 'First of the Dwarves', tier: 6,
    title: 'The Hall Above the Hoard',
    text: 'Mótsognir was the first and mightiest of the dwarves, woken from the blood and bones of the giant. A hoard is only as safe as the land around it. Rule two thirds of all settlements in the world, or bring down the seat of every living rival, and every forge under the mountains will ring your name.',
    objective: DOMINION,
    rewards: [],
    final: true,
  },
];

export const QUESTS: QuestDef[] = [...AESIR, ...VANIR, ...JOTNAR, ...DVERGAR];
export const QUEST_BY_ID = new Map<string, QuestDef>();

// What a modification may change (see core/mods.ts).
moddable('quests', QUESTS);
onModChange(() => { QUEST_BY_ID.clear(); for (const q of QUESTS) QUEST_BY_ID.set(q.id, q); });
