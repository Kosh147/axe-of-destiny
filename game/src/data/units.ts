import type { PathId, TerrainId, UnitType } from '../core/types';
import { moddable, moddableValue } from '../core/mods';

export interface UnitDef {
  name: string;
  plural: string;
  /** Short label for compact UI. */
  short: string;
  melee: number;
  missile: number;
  range: number;
  hp: number;
  move: number;
  cost: number;
  /** Can become a colonist (one family). */
  colonist?: boolean;
  carriesMagic?: boolean;
  /** HP regained at the end of every battle round. */
  regen?: number;
  /** Terrains this unit crosses as if they were grassland. */
  fastIn?: TerrainId[];
  /** What a tile of this land costs this warrior, if not what it costs others. */
  pace?: Partial<Record<TerrainId, number>>;
  militia?: boolean;
  /** Flies over land and sea on the map (never in battle). */
  flies?: boolean;
  /** Crosses the sea without a ship, over the waves or along the bottom, at this cost a tile. */
  seaCost?: number;
  /** What a bane-weapon knows it by (data/powers.ts). */
  kin?: 'wyrm' | 'giant';
  /** A hero: leads, carries artefacts, and is counted by quests that ask for heroes. */
  hero?: boolean;
  /** Shoots bolts of magic: not stopped by anyone in the way, and walls give no cover. */
  magic?: boolean;
  /** Extended rules: 0 to 3. Each point turns one arrow in ten, and makes blows a little less likely to hurt. No help against magic. */
  armour?: number;
  /** Extended rules: what this warrior is better or worse at than the numbers tell. */
  traits?: Trait[];
}

export type Trait = 'shield' | 'field' | 'walls' | 'bowman' | 'ward' | 'mends';
/** Extended rules: few and plain, so that they can be kept in mind. */
export const TRAITS: Record<Trait, { name: string; text: string }> = {
  shield: { name: 'Hard to shoot', text: 'Arrows hurt a quarter less often' },
  field: { name: 'Open field', text: '+1 melee where there are no walls' },
  walls: { name: 'Stormer', text: '+1 melee at walls and inside a place' },
  bowman: { name: 'Bowman', text: 'Strikes two blows hand to hand, not three' },
  ward: { name: 'Knows magic', text: 'Witch-fire and spells fail against them half the time' },
  mends: { name: 'Healer', text: 'After every round, 1 hit point back for the worst hurt comrade within two steps' },
};

export const UNITS: Record<UnitType, UnitDef> = {
  // Each people has its own hero.
  hero:      { name: 'Jarl', plural: 'Jarls',          short: 'Jarl', melee: 6, missile: 0, range: 0, hp: 6, move: 12, cost: 150, carriesMagic: true, hero: true, armour: 2 },
  elfLord:   { name: 'Elf-lord', plural: 'Elf-lords',  short: 'Lord', melee: 5, missile: 4, range: 5, hp: 5, move: 13, cost: 160, carriesMagic: true, hero: true, fastIn: ['forest'], armour: 1 },
  jotun:     { name: 'Jotun', plural: 'Jotnar',        short: 'Jtn',  melee: 8, missile: 0, range: 0, hp: 8, move: 10, cost: 170, carriesMagic: true, hero: true, kin: 'giant', armour: 1, traits: ['field'] },
  thane:     { name: 'Dwarf Thane', plural: 'Dwarf Thanes', short: 'Thn', melee: 7, missile: 0, range: 0, hp: 7, move: 11, cost: 155, carriesMagic: true, hero: true, fastIn: ['hills', 'mountains'], armour: 2, traits: ['walls'] },
  swordsman: { name: 'Swordsman', plural: 'Swordsmen',    short: 'Swd',  melee: 4, missile: 0, range: 0, hp: 3, move: 10, cost: 60, colonist: true, armour: 1, traits: ['shield'] },
  archer:    { name: 'Archer', plural: 'Archers',       short: 'Arc',  melee: 2, missile: 4, range: 4, hp: 2, move: 10, cost: 80, colonist: true, traits: ['bowman'] },
  // Extended only: women who come to the hall of their own will.
  maiden:    { name: 'Shieldmaiden', plural: 'Shieldmaidens', short: 'Shm', melee: 4, missile: 0, range: 0, hp: 3, move: 12, cost: 75, colonist: true, armour: 1, traits: ['shield', 'field'] },
  healer:    { name: 'Wise Woman', plural: 'Wise Women', short: 'Wis', melee: 1, missile: 2, range: 4, hp: 3, move: 11, cost: 110, magic: true, traits: ['mends', 'ward'] },
  wizard:    { name: 'Wizard', plural: 'Wizards',       short: 'Wiz',  melee: 1, missile: 5, range: 5, hp: 3, move: 10, cost: 140, magic: true, carriesMagic: true, traits: ['ward'] },
  berserker: { name: 'Berserker', plural: 'Berserkers',    short: 'Ber',  melee: 7, missile: 0, range: 0, hp: 4, move: 10, cost: 95, traits: ['field'] },
  elfArcher: { name: 'Elf Archer', plural: 'Elf Archers',   short: 'Elf',  melee: 2, missile: 5, range: 4, hp: 2, move: 12, cost: 130, fastIn: ['forest'], traits: ['bowman'] },
  troll:     { name: 'Troll', plural: 'Trolls',        short: 'Trl',  melee: 6, missile: 0, range: 0, hp: 5, move: 9,  cost: 100, regen: 1, kin: 'giant', armour: 1 },
  dwarf:     { name: 'Dwarf Axeman', plural: 'Dwarf Axemen', short: 'Dwf',  melee: 5, missile: 0, range: 0, hp: 4, move: 10, cost: 95, fastIn: ['hills', 'mountains'], armour: 2, traits: ['walls'] },
  // Gifts of the gods: they come with quests and cannot be hired.
  drake:     { name: 'Drake', plural: 'Drakes',        short: 'Drk',  melee: 7, missile: 0, range: 0, hp: 6, move: 16, cost: 0, flies: true, kin: 'wyrm', armour: 1, traits: ['field'] },
  skeleton:  { name: 'Bone Warrior', plural: 'Bone Warriors', short: 'Bon', melee: 4, missile: 0, range: 0, hp: 3, move: 10, cost: 0, seaCost: 3, traits: ['shield'] },
  ogre:      { name: 'Ogre', plural: 'Ogres',          short: 'Ogr',  melee: 7, missile: 0, range: 0, hp: 6, move: 11, cost: 0, kin: 'giant', traits: ['field'] },
  fireGiant: { name: 'Fire Giant', plural: 'Fire Giants', short: 'Fgt', melee: 8, missile: 0, range: 0, hp: 8, move: 11, cost: 0, fastIn: ['hills', 'mountains'], kin: 'giant', traits: ['ward'] },
  frostGiant: { name: 'Frost Giant', plural: 'Frost Giants', short: 'Ice', melee: 8, missile: 0, range: 0, hp: 8, move: 11, cost: 0, fastIn: ['tundra', 'mountains'], kin: 'giant', armour: 1 },
  valkyrie:  { name: 'Valkyrie', plural: 'Valkyries',  short: 'Val', melee: 6, missile: 0, range: 0, hp: 5, move: 16, cost: 0, flies: true, armour: 1, traits: ['field'] },
  boarRider: { name: 'Boar-rider', plural: 'Boar-riders', short: 'Boa', melee: 6, missile: 0, range: 0, hp: 6, move: 14, cost: 0, fastIn: ['forest'], traits: ['field'] },
  stoneGuard: { name: 'Stone Guardian', plural: 'Stone Guardians', short: 'Stn', melee: 7, missile: 0, range: 0, hp: 9, move: 9, cost: 0, fastIn: ['hills', 'mountains'], armour: 3 },
  // Wizards of the elements: one of each Path's gods sends them.
  seaWizard: { name: 'Sea Wizard', plural: 'Sea Wizards', short: 'Sea', melee: 2, missile: 6, range: 5, hp: 4, move: 11, cost: 0, magic: true, carriesMagic: true, seaCost: 1, traits: ['ward'] },
  windWizard: { name: 'Wind Wizard', plural: 'Wind Wizards', short: 'Wnd', melee: 2, missile: 6, range: 5, hp: 4, move: 15, cost: 0, magic: true, carriesMagic: true, traits: ['ward'] },
  fireWizard: { name: 'Fire Wizard', plural: 'Fire Wizards', short: 'Fir', melee: 2, missile: 7, range: 5, hp: 4, move: 11, cost: 0, magic: true, carriesMagic: true, fastIn: ['hills', 'mountains'], traits: ['ward'] },
  necromancer: { name: 'Necromancer', plural: 'Necromancers', short: 'Nec', melee: 2, missile: 6, range: 5, hp: 4, move: 12, cost: 0, magic: true, carriesMagic: true, seaCost: 3, traits: ['ward'] },
  farmer:    { name: 'Farmer', plural: 'Farmers',       short: 'Frm',  melee: 2, missile: 0, range: 0, hp: 2, move: 0,  cost: 0, militia: true },
  monk:      { name: 'Monk', plural: 'Monks',           short: 'Mnk',  melee: 2, missile: 0, range: 0, hp: 2, move: 0,  cost: 0, militia: true },
  slinger:   { name: 'Slinger', plural: 'Slingers',      short: 'Sln',  melee: 1, missile: 3, range: 3, hp: 2, move: 0,  cost: 0, militia: true, traits: ['bowman'] },
  housecarl: { name: 'Housecarl', plural: 'Housecarls',    short: 'Hsc',  melee: 5, missile: 0, range: 0, hp: 4, move: 0,  cost: 0, militia: true, armour: 1, traits: ['shield', 'walls'] },
  knight:    { name: 'Knight', plural: 'Knights',       short: 'Kn',   melee: 5, missile: 0, range: 0, hp: 5, move: 0,  cost: 0, militia: true, armour: 2, traits: ['field'] },
  // Monsters of the wild. They never leave their lairs.
  wolf:      { name: 'Wolf', plural: 'Wolves',          short: 'Wlf',  melee: 3, missile: 0, range: 0, hp: 3, move: 0,  cost: 0, militia: true, traits: ['field'] },
  draugr:    { name: 'Draugr', plural: 'Draugar',       short: 'Drg',  melee: 5, missile: 0, range: 0, hp: 4, move: 0,  cost: 0, militia: true, armour: 1, traits: ['shield'] },
  wyrm:      { name: 'Wyrm', plural: 'Wyrms',           short: 'Wyr',  melee: 9, missile: 5, range: 3, hp: 14, move: 0,  cost: 0, militia: true, kin: 'wyrm', armour: 2, traits: ['ward'] },
  serpent:   { name: 'Sea serpent', plural: 'Sea serpents', short: 'Srp', melee: 5, missile: 0, range: 0, hp: 8, move: 0,  cost: 0, militia: true, kin: 'wyrm', armour: 1 },
  // Met by chance in the wild (core/encounters.ts).
  spider:    { name: 'Giant spider', plural: 'Giant spiders', short: 'Spd', melee: 4, missile: 0, range: 0, hp: 3, move: 0, cost: 0, militia: true },
  bear:      { name: 'Cave bear', plural: 'Cave bears',  short: 'Ber',  melee: 6, missile: 0, range: 0, hp: 7, move: 0,  cost: 0, militia: true },
  giant:     { name: 'Mountain giant', plural: 'Mountain giants', short: 'Gnt', melee: 8, missile: 0, range: 0, hp: 9, move: 0, cost: 0, militia: true, kin: 'giant', armour: 1 },
  kraken:    { name: 'Kraken', plural: 'Krakens',       short: 'Krk',  melee: 6, missile: 0, range: 0, hp: 11, move: 0, cost: 0, militia: true, armour: 1 },
};

/** A people's own word for a common warrior: the dwarves carry axes, whatever the others call it. */
export const KIN_NAMES: Partial<Record<PathId, Partial<Record<UnitType, { name: string; plural: string }>>>> = {
  dvergar: { swordsman: { name: 'Axeman', plural: 'Axemen' } },
};
/** What this warrior is called among this people. */
export const nameOf = (t: UnitType, path?: PathId | null, n = 1): string => {
  const d = (path && KIN_NAMES[path]?.[t]) || UNITS[t];
  return n === 1 ? d.name : d.plural;
};

/** Unit types any chieftain can hire. Path specials are unlocked by quests (milestone 0.2). */
export const RECRUITABLE: UnitType[] = ['swordsman', 'archer', 'hero'];

/** The hero of each Path's people. */
export const HERO_OF_PATH: Record<PathId, UnitType> = { aesir: 'hero', vanir: 'elfLord', jotnar: 'jotun', dvergar: 'thane' };
/** Extended: women who may be hired beside the others. */
export const LADIES: UnitType[] = ['maiden', 'healer'];
const ALWAYS = new Set<UnitType>([...LADIES, 'valkyrie']), SOMETIMES = new Set<UnitType>([...Object.values(HERO_OF_PATH), 'archer', 'elfArcher', 'wizard']);
/** Two in five of the heroes, bowmen and wizards of Extended are women; it goes by their number, so that no die is rolled. */
export const bornLady = (t: UnitType, id: number): boolean => SOMETIMES.has(t) && (Math.imul(id, 2654435761) >>> 0) % 5 < 2;
export const isLady = (u: { type: UnitType; lady?: true }): boolean => !!u.lady || ALWAYS.has(u.type);
export const isHero = (t: UnitType) => !!UNITS[t].hero;
/** Who leads a band: heroes first, then those who carry magic, then the mightiest. */
export const rankOf = (t: UnitType): number => { const u = UNITS[t]; return (u.hero ? 100 : u.carriesMagic ? 50 : 0) + Math.max(u.melee, u.missile) + u.hp; };
/** The most senior of these warriors. */
export const seniorOf = <U extends { type: UnitType }>(units: U[]): U | undefined => units.reduce<U | undefined>((a, u) => (!a || rankOf(u.type) > rankOf(a.type) ? u : a), undefined);
/** One who does his killing from afar. */
export const isRanged = (t: UnitType) => UNITS[t].missile > UNITS[t].melee;
/** A Path's own version of a unit: 'hero' means its people's hero. */
export const ownKind = (path: PathId, t: UnitType): UnitType => (t === 'hero' ? HERO_OF_PATH[path] : t);

/** Whose warriors these are. Those not named here serve anyone. */
export const UNIT_HOME: Partial<Record<UnitType, PathId>> = {
  hero: 'aesir', berserker: 'aesir', elfLord: 'vanir', elfArcher: 'vanir', dwarf: 'dvergar', thane: 'dvergar',
  jotun: 'jotnar', troll: 'jotnar', ogre: 'jotnar', skeleton: 'jotnar', fireGiant: 'jotnar', frostGiant: 'jotnar',
  valkyrie: 'aesir', boarRider: 'vanir', stoneGuard: 'dvergar',
};
const FIGHTER_OF_PATH: Record<PathId, UnitType> = { aesir: 'berserker', vanir: 'elfArcher', jotnar: 'troll', dvergar: 'dwarf' };
/** What a god gives: warriors of the god's own people, whoever receives them. For the strongest of another
 * people a hero comes instead, for the others the best fighters of the god's people. */
export function giftKind(giver: PathId, t: UnitType): UnitType {
  const kind = ownKind(giver, t), home = UNIT_HOME[kind];
  if (!home || home === giver) return kind;
  return UNITS[kind].hero || kind === 'fireGiant' || kind === 'frostGiant' ? HERO_OF_PATH[giver] : FIGHTER_OF_PATH[giver];
}

export let SHIP_COST = 300;
export let ARMY_MAX = 8;

// What a modification may change (see core/mods.ts).
moddable('units', UNITS);
moddable('unitHome', UNIT_HOME);
moddable('kinNames', KIN_NAMES);
moddable('recruitable', RECRUITABLE);
moddable('heroOfPath', HERO_OF_PATH);
moddableValue('shipCost', SHIP_COST, (v) => { SHIP_COST = v; });
moddableValue('armyMax', ARMY_MAX, (v) => { ARMY_MAX = v; });
