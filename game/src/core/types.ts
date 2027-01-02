// Core game state. Everything here must stay plain JSON-serialisable data:
// the whole GameState is what gets saved.

import type { EncounterKind } from './encounters';
import type { Tuning } from '../data/difficulty';

export const SAVE_VERSION = 20;

export type TerrainId = 'ocean' | 'grass' | 'tundra' | 'forest' | 'hills' | 'mountains';
export type PathId = 'aesir' | 'vanir' | 'jotnar' | 'dvergar';
export type UnitType =
  | 'hero' | 'elfLord' | 'jotun' | 'thane' | 'swordsman' | 'archer' | 'wizard'
  | 'maiden' | 'healer'
  | 'berserker' | 'elfArcher' | 'troll' | 'dwarf'
  | 'drake' | 'skeleton' | 'ogre' | 'fireGiant' | 'frostGiant' | 'valkyrie' | 'boarRider' | 'stoneGuard' | 'seaWizard' | 'windWizard' | 'fireWizard' | 'necromancer'
  | 'farmer' | 'monk' | 'slinger' | 'housecarl' | 'knight'
  | 'wolf' | 'draugr' | 'wyrm' | 'serpent' | 'spider' | 'bear' | 'giant' | 'kraken';

export type SailMode = 'coast' | 'mid' | 'open';

/** Ships of more than wood: one that rows up any stream, one that no storm can reach. (A ship that flies is `sky`.) */
export type ShipMagic = 'river' | 'storm';

export type MapSize = 'small' | 'normal' | 'large';

export interface Point { x: number; y: number }

export interface Unit {
  id: number;
  type: UnitType;
  hp: number;
  /** Movement points this warrior has left this year. Each kind has its own; the group goes at the pace
   * of its slowest. Unset in older saves (then the army's). */
  moves?: number;
  /** Hit points lost in battle and not yet healed: they heal at the start of the owner's next turn. */
  wounds?: number;
  /** Extended: a woman, where the kind of warrior does not say so itself (data/units.ts, `isLady`). */
  lady?: true;
  /** Extended, heroes only (core/heroes.ts): a name of his own if it is not the usual one, battles won, what he has learnt, and what he may learn now. */
  name?: string;
  wins?: number;
  traits?: HeroTrait[];
  grows?: HeroTrait[];
  /** Extended: the master of a den of this kind (core/dens.ts): stronger, and with a trick of its own. */
  chief?: LairKind;
}
/** What a hero may learn (content/heroes.ts). */
export type HeroTrait = 'strong' | 'tough' | 'path' | 'famed' | 'lucky';

export interface Army {
  id: number;
  owner: number;
  x: number;
  y: number;
  units: Unit[];
  ship: boolean;
  /** A ship that flies: it crosses land and sea alike, and no storm can reach it. */
  sky?: boolean;
  /** The ship is a magic one. */
  magic?: ShipMagic;
  /** Someone in the group carries a thing that makes them all march twice as far this month. */
  swift?: boolean;
  moves: number;
  /** Multi-turn move order, if any. */
  dest?: Point;
  /** On watch: passed over by "next army" until the player selects it or foes come near. */
  hold?: boolean;
  /** How boldly its ship sails: hugging the coast, within sight of land, or across the open sea, where
   * storms and sea serpents are. Unset: within sight of land. */
  sail?: SailMode;
  /** The turn it last met something in the wild: once a month is enough. */
  met?: number;
}

export interface Settlement {
  id: number;
  name: string;
  x: number;
  y: number;
  owner: number | null;
  /** Families living here. 0 = empty rune-stone site. */
  pop: number;
  /** Storehouse contents; drives tax income and raid loot. */
  treasury: number;
  militia: Unit[];
  /** Months until the place has picked itself up after it was struck. */
  sacked: number;
  /** Still in flames: set to the chieftain who struck it, and put out when that chieftain's next turn begins. */
  fire?: number;
  /** Buildings raised here by the owner. Burned settlements lose them all. */
  built: BuildingId[];
  /** Months until walls brought down by magic stand again. */
  breached?: number;
  assault?: Assault;
  /** A house of monks: rich, and better guarded the longer it has peace; it can be plundered but never ruled. */
  monastery?: boolean;
  /** The winter in which it last paid its tribute, and whether the shadow lay on it last month (core/special.ts). */
  tribute?: number;
  dark?: true;
  /** Months a monastery has been left in peace: the longer, the better it is guarded. */
  peace?: number;
}

export type BuildingId = 'palisade' | 'stoneWalls' | 'market' | 'meadHall' | 'musterYard' | 'highWalls';

/** An attack that was beaten off. While warriors of the same chieftain stay close, nothing heals or is mended here. */
export interface Assault {
  by: number;
  gateHp?: number[];
  /** How many lines of defenders have been broken: the ramparts, the market square… */
  stage?: number;
}

/** A stone keep raised in the wild. Armies inside fight behind stone walls. */
export interface Castle {
  id: number;
  /** null: it guards an independent town (see core/castles.ts). */
  owner: number | null;
  x: number;
  y: number;
  /** 1 small (wooden walls), 2 medium, 3 large (stone walls). */
  level: 1 | 2 | 3;
  /** The castle's own warriors. They ride out against foes nearby and come back the same day. */
  garrison: Unit[];
  assault?: Assault;
  /** Turn of the last building step: one step a turn. */
  raised: number;
  /** Months until walls brought down by magic stand again. */
  breached?: number;
}

/** A ship drawn up on land by a group that walked on without it. */
export interface BeachedShip {
  id: number;
  owner: number;
  x: number;
  y: number;
  /** A flying ship rather than a longship. */
  sky: boolean;
  magic?: ShipMagic;
}

/** 'raiders' have no den: they come over the sea, always on the march (core/special.ts). */
export type LairKind = 'wolves' | 'barrow' | 'trollDen' | 'wyrm' | 'raiders';

/** A monster lair: hostile to everyone, never moves, guards a hoard. */
export interface Lair {
  id: number;
  kind: LairKind;
  /** Which of its kind's names it bears (core/lairs.ts); older saves have none. */
  name?: number;
  x: number;
  y: number;
  units: Unit[];
  gold: number;
  assault?: Assault;
  /** Artefact or charm in the hoard, dropped on the tile when the lair is cleared. */
  treasure: Omit<Item, 'id' | 'holder' | 'x' | 'y'> | null;
  /** Its beasts are abroad (core/roaming.ts): where their den was, the settlement they make for (null: they go home), and since when. */
  roams?: { home: { x: number; y: number }; goal: number | null; since: number };
  /** Extended (core/dens.ts): its chambers, once somebody has looked in; the turn of the last visit; the band inside now; its full strength is there. */
  rooms?: DenRoom[];
  seen?: number;
  visit?: DenVisit;
  manned?: true;
}

/** One chamber of a den. `gold` is part of the hoard; `purse` and `gear` belonged to those who did not come out. */
export interface DenRoom {
  k: 'guards' | 'hoard' | 'tale' | 'captive' | 'spring' | 'quest' | 'master';
  /** How deep it lies, and its place among those equally deep. */
  d: number;
  row: number;
  /** The chambers one can go on to from here, by their places in the list. */
  to: number[];
  /** Ids of those of the den's beasts that are here. */
  foes?: number[];
  gold?: number;
  /** The den's treasure is kept here. */
  prize?: true;
  /** What is met here: a key of content/dens.ts, or the part of a tale (content/chains.ts). */
  tale?: string;
  done?: true;
  purse?: number;
  gear?: number[];
}
/** What the band inside has gathered and been through so far. */
export interface DenVisit { army: number; owner: number; size: number; gold: number; slain: number; lost: number; noise: number; bless?: 'strong' | 'tough' }

/** Someone or something that waits in the wild for whoever comes by (core/encounters.ts): a beast, or a tale from content/meetings.ts. */
export interface Sight { id: number; x: number; y: number; beast?: EncounterKind; meeting?: string; until: number; /** A tale that waits for this chieftain only (core/chains.ts). */ for?: number }

/** Something that has happened and waits for a decision (core/events.ts). */
export interface PendingEvent { id: string; place: number; rival: number }

export type ItemSlot = 'weapon' | 'bow' | 'armour' | 'charm';
/** Battle spells, and those cast on the map at a place next to the caster (core/magic.ts). */
export type SpellKind = 'fireball' | 'heal' | 'fear' | 'bind' | 'summon' | MapSpell;
export type MapSpell = 'storm' | 'slay' | 'pilfer' | 'wither' | 'tunnel';
/** What a thing of lasting magic does, for as long as it is held (data/powers.ts). */
export type PowerKind = 'income' | 'trade' | 'growth' | 'swift' | 'mend' | 'cauldron' | 'calm' | 'wyrmbane' | 'giantbane';

/** A magic item. Carried by a hero (holder) or lying on a tile (x, y). */
export interface Item {
  id: number;
  name: string;
  slot: ItemSlot;
  melee?: number;
  missile?: number;
  hp?: number;
  /** Extra strikes in a melee exchange. */
  strikes?: number;
  /** Counts toward artefact quests (e.g. Odin's). */
  artefact?: boolean;
  power?: PowerKind;
  /** Charms hold a spell with limited charges; the charm crumbles when they run out. */
  spell?: SpellKind;
  charges?: number;
  holder: number | null;
  x: number;
  y: number;
}

export interface Blessing {
  terrain: TerrainId | 'river';
  yield: 'food' | 'goods';
  name: string;
}

/** Cumulative counters that quests measure progress against. */
export type StatKey =
  | 'raids' | 'burns' | 'sacks' | 'battlesWon' | 'colonies' | 'capitalsTaken'
  /** Settlements of other chieftains taken, sacked or burned. */
  | 'rivalTowns'
  /** Houses of monks plundered: each counts once for a quest. */
  | 'monasteries'
  | 'daughtersGiven' | 'offerings' | 'lairsCleared'
  /** Since 0.39 (core/tasks.ts); older saves have none of them. */
  | 'errands' | 'feasts' | 'treasures' | 'goldGiven' | 'outnumbered' | 'unscathed' | 'loneHero' | 'quietMonths' | 'poorMonths' | 'riddles';

export interface QuestState {
  active: string | null;
  /** Stat values when the active quest was accepted. */
  baseline: Partial<Record<StatKey, number>>;
  /** How much is asked of what one can have before (settlements, gold, warriors…): settled when the quest is taken. */
  goal?: number;
  completed: string[];
  /** Places struck since the active quest was accepted: rivals' settlements with the families that lived there, and monasteries. */
  struck?: { id: number; pop: number; holy?: boolean }[];
  /** Settlements sacked, burnt or settled since then, whoever ruled them, with the families that lived there. */
  conquered?: { id: number; pop: number }[];
  /** Rivals whose seat has fallen to this one since then. */
  seats?: number[];
  /** The turn on which the active quest was accepted. */
  since?: number;
  /** The quest in hand was taken before 0.39 changed its task, and keeps the old one. */
  plain?: boolean;
  /** The other way to do the last task of all: how much of it, and for how many months it has been held (core/quests.ts). */
  way?: number;
  held?: number;
  /** Where the god sends you next. */
  mark?: { x: number; y: number; name: string };
  /** An attack was made this month. */
  fought?: boolean;
  /** The turn of the last feast. */
  feastAt?: number;
  /** The riddle that waits for an answer, the turn of the last answer, and those already asked. */
  riddle?: number;
  riddleAt?: number;
  riddled?: number[];
  /** Quests completed this turn, announced at the start of the next. */
  justCompleted: string[];
}

export type Relation = 'war' | 'neutral' | 'peace';

/** One thing given in a deal. */
export type Term =
  | { t: 'gold'; n: number }
  | { t: 'item'; id: number }
  /** A treasure of the giver's choosing. */
  | { t: 'anyItem' }
  /** A relic, by its key (core/relics.ts). */
  | { t: 'relic'; id: string }
  /** What the giver has seen: everything, or one quarter of the world (north-west, north-east, south-west, south-east). */
  | { t: 'map'; part?: number }
  | { t: 'daughter' }
  /** The giver declares war on this player. */
  | { t: 'war'; on: number };
/** What follows if an ultimatum is refused: trade a step lower, war, or the hostage's death. */
export type Threat = 'trade' | 'war' | 'hostage';
export interface Deal { give: Term[]; want: Term[]; both: ('peace' | 'trade')[]; threat?: Threat }

/** An offer waiting for a human player's answer. */
export interface Proposal {
  id: number;
  from: number;
  to: number;
  /** 'tribute': the sender wants gold, or there may be war. */
  kind: 'peace' | 'trade' | 'tribute' | 'deal';
  deal?: Deal;
  /** The gold demanded as tribute. */
  amount?: number;
  /** The sender offers one of their sons as a hostage. */
  hostage: boolean;
}

export interface Diplomacy {
  /** Symmetric matrices indexed by player id. */
  relations: Relation[][];
  /** 0 none, 1 limited, 2 partial, 3 full. */
  trade: number[][];
  /** declaredWar[a][b] = turn when a declared war on b, or -1. */
  declaredWar: number[][];
  /** attitude[a][b] = how much computer player a likes b (−100…100). */
  attitude: number[][];
  hostages: { holder: number; of: number }[];
  proposals: Proposal[];
  /** The turn of the last ultimatum, by 'from:to'. */
  ultimatums?: Record<string, number>;
}

/** What a computer chieftain remembers from month to month. Records are by the other player's id. */
export interface Mind {
  /** The turn its last war ended (or the game began). */
  restedSince: number;
  /** When it last demanded tribute of each rival, and when that was refused. */
  asked: Record<number, number>;
  refused: Record<number, number>;
  /** No war before this turn: tribute was paid, or a war has just ended. */
  truce: Record<number, number>;
  /** War bands that found nothing to do last month. */
  idle: number;
  /** The stronghold its bands are gathering against, and the turn they give up. */
  siege?: { x: number; y: number; until: number };
  /** Nothing more can be reached on foot. */
  wantShip?: boolean;
}

/** A page of the player's book. Only what is needed to tell it again: the words stand in the content files. */
export type Page = { turn: number } & (
  | { k: 'land'; id: number }
  | { k: 'meeting'; id: string; option: number; outcome: number; land?: number }
  | { k: 'beast'; id: string; won: boolean; land?: number }
  | { k: 'quest'; id: string }
);

export interface Player {
  id: number;
  name: string;
  path: PathId;
  color: number;
  kind: 'human' | 'ai';
  alive: boolean;
  gold: number;
  capitalId: number | null;
  /** Volunteers waiting in the capital, by unit type. */
  /** Swords hired this month (core/actions.ts). */
  hired?: { turn: number; n: number };
  volunteers: Partial<Record<UnitType, number>>;
  /** Classic: steps of trade this one has cut down since last month (core/diplomacy.ts). */
  tradeCut?: number;
  /** The heroes who served at the start of this month: whoever is missing at the next has fallen. */
  heroes?: number[];
  /** 1 = explored, per tile index. */
  explored: number[];
  sons: number;
  daughters: number;
  /** Special unit types unlocked for recruiting. */
  unlocked: UnitType[];
  blessings: Blessing[];
  stats: Record<StatKey, number>;
  quest: QuestState;
  /** From 0: deeds for the gods and kept faith raise it, shameful deeds lower it (core/glory.ts). */
  glory: number;
  /** The news of the last months, newest first, to be read again. Kept for people only. */
  news?: { turn: number; lines: string[] }[];
  /** Extended, for people only: the named lands their bands have set foot in (core/regions.ts). */
  lands?: number[];
  /** Extended, for people only: the pages of their book, oldest first. */
  book?: Page[];
  /** Extended: the event that waits for an answer, when the last one came, and the last few, so that none returns too soon. */
  event?: PendingEvent;
  eventAt?: number;
  eventsSeen?: string[];
  /** Silver lent to a merchant: when he is due, and with how much (0: never). */
  venture?: { turn: number; gold: number; place: string };
  /** Extended (core/heroes.ts): the turn on which a common warrior last rose to lead; and the rival's hero who was left for
   * dead, returns in the month `back` as `unit`, and will not forget it. An owner of −1: that feud is over. */
  roseAt?: number;
  sworn?: { name: string; owner: number; back: number; unit?: number; lady?: true };
  /** Extended, for people only: the tale in hand and where it goes on, those already told, and when the last one ended (core/chains.ts). */
  tale?: { step: string; x: number; y: number; den?: true };
  tales?: string[];
  taleAt?: number;
  /** Extended (core/relics.ts): the relics kept, and those that wait for a decision, by their keys in content/relics.ts. */
  relics?: string[];
  finds?: string[];
  /** The guided start: the step in hand, and what was counted when it began (core/guide.ts). */
  guide?: { step: number; from: number };
  /** Computer chieftains only. */
  mind?: Mind;
}

export type Difficulty = 'easy' | 'normal' | 'hard' | 'mythic';

export interface GameSettings {
  mapSize: MapSize;
  seed: number;
  humans: number;
  /** Who leads each Path, in PATHS order. When absent, the first `humans` Paths are human. */
  kinds?: ('human' | 'ai')[];
  names: string[];
  /** 'saga': complete your Path's final quest. 'short': complete `shortGoal` quests. */
  goal: 'saga' | 'short';
  shortGoal: number;
  difficulty: Difficulty;
  /** Changes to the difficulty made by the player. */
  tuning?: Tuning;
  /** A world drawn to order: how much of it is sea, woods and high land, as parts of one. */
  land?: { ocean?: number; forest?: number; hills?: number };
  /** The game has the rule that is its own, winter or what it may be (core/special.ts). Absent in games begun before 0.46. */
  special?: true;
  /** 'core' (Classic): close to the original game. 'extended': Classic plus settlement buildings, gates and ladders. */
  rules: Rules;
  /** 'random': a new world from the seed. 'europe': the Viking-age map of Europe (fixed). */
  world?: World;
  /** Extended only: the modification played by (src/mods). Absent: the Northern saga. */
  mod?: string;
}

export type World = 'random' | 'europe';

export type Rules = 'core' | 'extended';

export interface GameState {
  saveVersion: number;
  /** Tells this game from every other, across devices. Given when it is first played (older saves have none). */
  gameId?: string;
  settings: GameSettings;
  /** Seeded RNG state for game-time randomness (battles, volunteers…). */
  rng: number;
  width: number;
  height: number;
  terrain: TerrainId[];
  /** 1 where a river runs through the tile. */
  rivers: number[];
  /** 1 where a road has been built. */
  roads: number[];
  settlements: Settlement[];
  castles: Castle[];
  /** Ships left on land, waiting for their owners' groups. */
  beached: BeachedShip[];
  /** Relics offered or sold, which will not be found again. */
  relicsGone?: string[];
  /** Those who wait on the way (Extended). */
  sights?: Sight[];
  lairs: Lair[];
  /** Where the mountain of fire stands, in a world that has one (core/fireMountain.ts). */
  fireMountain?: { x: number; y: number };
  /** How far the shadow reaches from it, in tiles; and the old forts not yet restored (core/special.ts). */
  shadow?: number;
  ruins?: { x: number; y: number }[];
  armies: Army[];
  players: Player[];
  current: number;
  year: number;
  turn: number;
  nextId: number;
  /** Messages waiting to be shown to each player at the start of their turn. */
  /** Seconds this saga has been played, for the hall of fame. */
  played?: number;
  reports: Record<number, string[]>;
  items: Item[];
  diplomacy: Diplomacy;
  winner: number | null;
  winReason: string | null;
  over: boolean;
}
