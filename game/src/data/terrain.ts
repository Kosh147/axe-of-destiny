import type { TerrainId } from '../core/types';

export interface TerrainDef {
  name: string;
  food: number;
  goods: number;
  /** Movement cost on the world map. */
  cost: number;
  color: number;
}

export const TERRAIN: Record<TerrainId, TerrainDef> = {
  ocean:     { name: 'Ocean',     food: 2, goods: 1, cost: 1, color: 0x2b5f80 },
  grass:     { name: 'Grassland', food: 3, goods: 1, cost: 2, color: 0x7da55a },
  tundra:    { name: 'Tundra',    food: 2, goods: 1, cost: 3, color: 0xb9c4b4 },
  forest:    { name: 'Forest',    food: 1, goods: 2, cost: 4, color: 0x507d47 },
  hills:     { name: 'Hills',     food: 1, goods: 2, cost: 4, color: 0x9d9b63 },
  mountains: { name: 'Mountains', food: 0, goods: 3, cost: 6, color: 0x8b8782 },
};

/** Assumed cost of stepping into unexplored land when planning a route. */
export const UNEXPLORED_COST = 5;
/** Extra cost per land tile when the army carries its longship overland. */
export const PORTAGE_COST = 1;
