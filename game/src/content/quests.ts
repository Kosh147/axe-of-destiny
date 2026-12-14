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
    rewards: [{ type: 'units', unit: 'hero', count: 1 }, charm('Gróa\u2019s Healing Charm', 'heal', 3)],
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
    rewards: [art({ name: 'Yew Bow of Ullr', slot: 'bow', missile: 2 }), { type: 'units', unit: 'archer', count: 2 }],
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
    id: 'aesir.jord', path: 'aesir', god: 'Jörd', epithet: 'Mother Earth', tier: 3, requires: ['aesir.forseti', 'aesir.nanna'],
    title: 'Many Mouths to Feed',
    text: 'Jörd, mother of Thor, is the land itself. Fill her with your people: rule over 80 families.',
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
    id: 'aesir.aegir', path: 'aesir', god: 'Ægir', epithet: 'the Sea-brewer', tier: 4, requires: ['aesir.jord', 'aesir.forseti'],
    title: 'A Feast for the Sea',
    text: 'Ægir brews ale for the gods in a kettle a mile deep. His feasts are for great lords: rule seven settlements.',
    objective: { type: 'settlements', count: 7 },
    rewards: [{ type: 'gold', amount: 300 }, { type: 'reveal', areas: 4 }],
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
    id: 'aesir.odin', path: 'aesir', god: 'Odin', epithet: 'the All-father', tier: 6, requires: ['aesir.tyr', 'aesir.thor', 'aesir.frigg'], requireAll: true,
    title: 'The Hammer of the Gods',
    text: 'Odin gave an eye for wisdom and hung nine nights on the windswept tree. Now he seeks one mortal to stand for the gods at the world’s end. Hold six god-given artefacts at once, and be that one.',
    objective: { type: 'artefacts', count: 6 },
    rewards: [],
    final: true,
  },
];

// ─── Vanir · Path of Elves ─────────────────────────────────────────────────
// Fertility and growth. (A first branch; the full tree arrives in milestone 0.5.)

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
    id: 'vanir.freya', path: 'vanir', god: 'Freya', epithet: 'Lady of the Vanir', tier: 2, requires: ['vanir.gersemi', 'vanir.fjolnir'],
    title: 'Fruitful Forests',
    text: 'Freya rides a boar with golden bristles through the woods. Rule 50 families and she will bless your forests.',
    objective: { type: 'population', count: 50 },
    rewards: [{ type: 'blessing', blessing: { terrain: 'forest', yield: 'food', name: 'Hunter’s Blessing' } }],
  },
  {
    id: 'vanir.freyr', path: 'vanir', god: 'Freyr', epithet: 'Lord of Harvests', tier: 3, requires: ['vanir.freya'],
    title: 'The Elf-home',
    text: 'Freyr was given Alfheim, the home of the light elves, as a tooth-gift. Rule five settlements, and the elves will march for you.',
    objective: { type: 'settlements', count: 5 },
    rewards: [{ type: 'unlock', unit: 'elfArcher' }, { type: 'units', unit: 'elfArcher', count: 2 }],
  },
];

// ─── Jotnar · Path of Trolls ───────────────────────────────────────────────
// Ruin and might. (A first branch; the full tree arrives in milestone 0.5.)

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
    id: 'jotnar.angrboda', path: 'jotnar', god: 'Angrboda', epithet: 'Mother of Wolves', tier: 2, requires: ['jotnar.suttung', 'jotnar.hodur'],
    title: 'A Brood of Monsters',
    text: 'Angrboda bore the wolf, the serpent and the queen of the dead. She asks for a horde: twelve warriors.',
    objective: { type: 'warriors', count: 12 },
    rewards: [art({ name: 'Iron-wood Club', slot: 'weapon', melee: 2 }), charm('Witch-bone of Dread', 'fear', 2)],
  },
  {
    id: 'jotnar.skrymir', path: 'jotnar', god: 'Skrýmir', epithet: 'the Vast', tier: 3, requires: ['jotnar.angrboda'],
    title: 'Troll-halls',
    text: 'Thor once slept in Skrýmir’s glove, thinking it a hall. Sack three settlements, and the trolls of the fells will call you kin.',
    objective: { type: 'stat', stat: 'sacks', count: 3 },
    rewards: [{ type: 'unlock', unit: 'troll' }, { type: 'units', unit: 'troll', count: 2 }],
  },
];

// ─── Dvergar · Path of Dwarves ─────────────────────────────────────────────
// Wealth and craft. (A first branch; the full tree arrives in milestone 0.5.)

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
    id: 'dvergar.sindri', path: 'dvergar', god: 'Sindri', epithet: 'the Spark', tier: 2, requires: ['dvergar.fjalar', 'dvergar.galar'],
    title: 'Masterwork',
    text: 'Sindri forged the hammer Mjölnir and the boar Gullinbursti. Pay him 200 gold for the bellows.',
    objective: { type: 'stat', stat: 'offerings', count: 200 },
    rewards: [art({ name: 'Sindri’s Hauberk', slot: 'armour', hp: 2 }), charm('Forge-spark', 'fireball', 3), { type: 'blessing', blessing: { terrain: 'mountains', yield: 'goods', name: 'Miner’s Blessing' } }],
  },
  {
    id: 'dvergar.dvalin', path: 'dvergar', god: 'Dvalin', epithet: 'the Sleeper', tier: 3, requires: ['dvergar.sindri'],
    title: 'Halls under the Mountain',
    text: 'Dvalin taught the dwarves to carve runes. Rule four settlements, and his people will leave their halls to serve you.',
    objective: { type: 'settlements', count: 4 },
    rewards: [{ type: 'unlock', unit: 'dwarf' }, { type: 'units', unit: 'dwarf', count: 2 }],
  },
];

export const QUESTS: QuestDef[] = [...AESIR, ...VANIR, ...JOTNAR, ...DVERGAR];
export const QUEST_BY_ID = new Map(QUESTS.map((q) => [q.id, q]));
