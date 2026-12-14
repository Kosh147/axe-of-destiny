// Core game state. Everything here must stay plain JSON-serialisable data:
// the whole GameState is what gets saved.

export const SAVE_VERSION = 1;

export type TerrainId = 'ocean' | 'grass' | 'tundra' | 'forest' | 'hills' | 'mountains';
export type PathId = 'aesir' | 'vanir' | 'jotnar' | 'dvergar';
export type UnitType =
  | 'hero' | 'swordsman' | 'archer'
  | 'berserker' | 'elfArcher' | 'troll' | 'dwarf'
  | 'farmer' | 'slinger' | 'housecarl';

export type MapSize = 'small' | 'normal' | 'large';

export interface Point { x: number; y: number }

export interface Unit {
  id: number;
  type: UnitType;
  hp: number;
}

export interface Army {
  id: number;
  owner: number;
  x: number;
  y: number;
  units: Unit[];
  ship: boolean;
  moves: number;
  /** Multi-turn move order, if any. */
  dest?: Point;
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
  /** Turns until militia starts to regrow after a sack. */
  sacked: number;
}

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
  volunteers: Partial<Record<UnitType, number>>;
  /** 1 = explored, per tile index. */
  explored: number[];
}

export interface GameSettings {
  mapSize: MapSize;
  seed: number;
  humans: number;
  names: string[];
}

export interface GameState {
  saveVersion: number;
  settings: GameSettings;
  /** Seeded RNG state for game-time randomness (battles, volunteers…). */
  rng: number;
  width: number;
  height: number;
  terrain: TerrainId[];
  settlements: Settlement[];
  armies: Army[];
  players: Player[];
  current: number;
  year: number;
  turn: number;
  nextId: number;
  /** Messages waiting to be shown to each player at the start of their turn. */
  reports: Record<number, string[]>;
  winner: number | null;
  over: boolean;
}
