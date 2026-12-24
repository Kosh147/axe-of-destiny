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
  militia?: boolean;
  /** A hero: leads, carries artefacts, and is counted by quests that ask for heroes. */
  hero?: boolean;
  /** Shoots bolts of magic: not stopped by anyone in the way, and walls give no cover. */
  magic?: boolean;
}

export const UNITS: Record<UnitType, UnitDef> = {
  // Each people has its own hero.
  hero:      { name: 'Jarl', plural: 'Jarls',          short: 'Jarl', melee: 6, missile: 0, range: 0, hp: 6, move: 12, cost: 150, carriesMagic: true, hero: true },
  elfLord:   { name: 'Elf-lord', plural: 'Elf-lords',  short: 'Lord', melee: 5, missile: 4, range: 5, hp: 5, move: 13, cost: 160, carriesMagic: true, hero: true, fastIn: ['forest'] },
  jotun:     { name: 'Jotun', plural: 'Jotnar',        short: 'Jtn',  melee: 8, missile: 0, range: 0, hp: 8, move: 10, cost: 170, carriesMagic: true, hero: true },
  thane:     { name: 'Dwarf Thane', plural: 'Dwarf Thanes', short: 'Thn', melee: 7, missile: 0, range: 0, hp: 7, move: 11, cost: 155, carriesMagic: true, hero: true, fastIn: ['hills', 'mountains'] },
  swordsman: { name: 'Swordsman', plural: 'Swordsmen',    short: 'Swd',  melee: 4, missile: 0, range: 0, hp: 3, move: 10, cost: 60, colonist: true },
  archer:    { name: 'Archer', plural: 'Archers',       short: 'Arc',  melee: 2, missile: 4, range: 4, hp: 2, move: 10, cost: 80, colonist: true },
  wizard:    { name: 'Wizard', plural: 'Wizards',       short: 'Wiz',  melee: 1, missile: 5, range: 5, hp: 3, move: 10, cost: 140, magic: true },
  berserker: { name: 'Berserker', plural: 'Berserkers',    short: 'Ber',  melee: 7, missile: 0, range: 0, hp: 4, move: 10, cost: 95 },
  elfArcher: { name: 'Elf Archer', plural: 'Elf Archers',   short: 'Elf',  melee: 2, missile: 5, range: 4, hp: 2, move: 12, cost: 130, fastIn: ['forest'] },
  troll:     { name: 'Troll', plural: 'Trolls',        short: 'Trl',  melee: 6, missile: 0, range: 0, hp: 5, move: 9,  cost: 100, regen: 1 },
  dwarf:     { name: 'Dwarf Axeman', plural: 'Dwarf Axemen', short: 'Dwf',  melee: 5, missile: 0, range: 0, hp: 4, move: 10, cost: 95, fastIn: ['hills', 'mountains'] },
  farmer:    { name: 'Farmer', plural: 'Farmers',       short: 'Frm',  melee: 2, missile: 0, range: 0, hp: 2, move: 0,  cost: 0, militia: true },
  slinger:   { name: 'Slinger', plural: 'Slingers',      short: 'Sln',  melee: 1, missile: 3, range: 3, hp: 2, move: 0,  cost: 0, militia: true },
  housecarl: { name: 'Housecarl', plural: 'Housecarls',    short: 'Hsc',  melee: 5, missile: 0, range: 0, hp: 4, move: 0,  cost: 0, militia: true },
  knight:    { name: 'Knight', plural: 'Knights',       short: 'Kn',   melee: 5, missile: 0, range: 0, hp: 5, move: 0,  cost: 0, militia: true },
  // Monsters of the wild. They never leave their lairs.
  wolf:      { name: 'Wolf', plural: 'Wolves',          short: 'Wlf',  melee: 3, missile: 0, range: 0, hp: 2, move: 0,  cost: 0, militia: true },
  draugr:    { name: 'Draugr', plural: 'Draugar',       short: 'Drg',  melee: 5, missile: 0, range: 0, hp: 4, move: 0,  cost: 0, militia: true },
  wyrm:      { name: 'Wyrm', plural: 'Wyrms',           short: 'Wyr',  melee: 9, missile: 5, range: 3, hp: 14, move: 0,  cost: 0, militia: true },
  serpent:   { name: 'Sea serpent', plural: 'Sea serpents', short: 'Srp', melee: 5, missile: 0, range: 0, hp: 8, move: 0,  cost: 0, militia: true },
  // Met by chance in the wild (core/encounters.ts).
  spider:    { name: 'Giant spider', plural: 'Giant spiders', short: 'Spd', melee: 4, missile: 0, range: 0, hp: 3, move: 0, cost: 0, militia: true },
  bear:      { name: 'Cave bear', plural: 'Cave bears',  short: 'Ber',  melee: 6, missile: 0, range: 0, hp: 7, move: 0,  cost: 0, militia: true },
  giant:     { name: 'Mountain giant', plural: 'Mountain giants', short: 'Gnt', melee: 8, missile: 0, range: 0, hp: 9, move: 0, cost: 0, militia: true },
  kraken:    { name: 'Kraken', plural: 'Krakens',       short: 'Krk',  melee: 6, missile: 0, range: 0, hp: 11, move: 0, cost: 0, militia: true },
};

/** Unit types any chieftain can hire. Path specials are unlocked by quests (milestone 0.2). */
export const RECRUITABLE: UnitType[] = ['swordsman', 'archer', 'hero'];

/** The hero of each Path's people. */
export const HERO_OF_PATH: Record<PathId, UnitType> = { aesir: 'hero', vanir: 'elfLord', jotnar: 'jotun', dvergar: 'thane' };
export const isHero = (t: UnitType) => !!UNITS[t].hero;
/** A Path's own version of a unit: 'hero' means its people's hero. */
export const ownKind = (path: PathId, t: UnitType): UnitType => (t === 'hero' ? HERO_OF_PATH[path] : t);

export let SHIP_COST = 300;
export let ARMY_MAX = 8;

// What a modification may change (see core/mods.ts).
moddable('units', UNITS);
moddable('recruitable', RECRUITABLE);
moddable('heroOfPath', HERO_OF_PATH);
moddableValue('shipCost', SHIP_COST, (v) => { SHIP_COST = v; });
moddableValue('armyMax', ARMY_MAX, (v) => { ARMY_MAX = v; });
