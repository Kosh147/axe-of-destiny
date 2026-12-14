import type { TerrainId, UnitType } from '../core/types';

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
}

export const UNITS: Record<UnitType, UnitDef> = {
  hero:      { name: 'Hero', plural: 'Heroes',         short: 'Hero', melee: 6, missile: 0, range: 0, hp: 6, move: 12, cost: 100, carriesMagic: true },
  swordsman: { name: 'Swordsman', plural: 'Swordsmen',    short: 'Swd',  melee: 4, missile: 0, range: 0, hp: 3, move: 10, cost: 40, colonist: true },
  archer:    { name: 'Archer', plural: 'Archers',       short: 'Arc',  melee: 2, missile: 4, range: 4, hp: 2, move: 10, cost: 50, colonist: true },
  berserker: { name: 'Berserker', plural: 'Berserkers',    short: 'Ber',  melee: 7, missile: 0, range: 0, hp: 4, move: 10, cost: 60 },
  elfArcher: { name: 'Elf Archer', plural: 'Elf Archers',   short: 'Elf',  melee: 2, missile: 5, range: 5, hp: 2, move: 12, cost: 60, fastIn: ['forest'] },
  troll:     { name: 'Troll', plural: 'Trolls',        short: 'Trl',  melee: 6, missile: 0, range: 0, hp: 5, move: 9,  cost: 60, regen: 1 },
  dwarf:     { name: 'Dwarf Axeman', plural: 'Dwarf Axemen', short: 'Dwf',  melee: 5, missile: 0, range: 0, hp: 4, move: 10, cost: 60, fastIn: ['hills', 'mountains'] },
  farmer:    { name: 'Farmer', plural: 'Farmers',       short: 'Frm',  melee: 2, missile: 0, range: 0, hp: 1, move: 0,  cost: 0, militia: true },
  slinger:   { name: 'Slinger', plural: 'Slingers',      short: 'Sln',  melee: 1, missile: 2, range: 2, hp: 1, move: 0,  cost: 0, militia: true },
  housecarl: { name: 'Housecarl', plural: 'Housecarls',    short: 'Hsc',  melee: 4, missile: 0, range: 0, hp: 3, move: 0,  cost: 0, militia: true },
  // Monsters of the wild. They never leave their lairs.
  wolf:      { name: 'Wolf', plural: 'Wolves',          short: 'Wlf',  melee: 3, missile: 0, range: 0, hp: 2, move: 0,  cost: 0, militia: true },
  draugr:    { name: 'Draugr', plural: 'Draugar',       short: 'Drg',  melee: 5, missile: 0, range: 0, hp: 4, move: 0,  cost: 0, militia: true, regen: 1 },
  wyrm:      { name: 'Wyrm', plural: 'Wyrms',           short: 'Wyr',  melee: 9, missile: 5, range: 3, hp: 14, move: 0,  cost: 0, militia: true },
};

/** Unit types any chieftain can hire. Path specials are unlocked by quests (milestone 0.2). */
export const RECRUITABLE: UnitType[] = ['swordsman', 'archer', 'hero'];

export const SHIP_COST = 300;
export const ARMY_MAX = 8;
