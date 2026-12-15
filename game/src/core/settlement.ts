import { difficultyOf } from '../data/difficulty';
import { area, idx } from './grid';
import type { GameState, Settlement, UnitType } from './types';
import { TERRAIN } from '../data/terrain';

export const SIZE_NAMES = ['Empty site', 'Hamlet', 'Village', 'Fort', 'Stronghold', 'Town'] as const;

export function sizeOf(pop: number): number {
  if (pop <= 0) return 0;
  if (pop < 10) return 1;
  if (pop < 25) return 2;
  if (pop < 50) return 3;
  if (pop < 100) return 4;
  return 5;
}

/** Raw food/goods from the 3×3 area around the settlement (before size). */
export function yields(s: GameState, st: Settlement) {
  let food = 0, goods = 0, river = 0;
  const blessings = st.owner != null ? s.players[st.owner].blessings : [];
  for (const p of area(s, st.x, st.y, 1)) {
    const id = s.terrain[idx(s, p.x, p.y)];
    const t = TERRAIN[id];
    food += t.food;
    if (s.rivers?.[idx(s, p.x, p.y)]) river++;
    goods += t.goods;
    for (const b of blessings) if (b.terrain === id) b.yield === 'food' ? food++ : goods++;
  }
  // Rivers water the fields: +1 food per river tile nearby, at most +3.
  food += Math.min(3, river);
  return { food, goods };
}

export interface Economy {
  size: number;
  food: number;
  goods: number;
  /** Goods added to the storehouse each turn. */
  production: number;
  storeCap: number;
  /** Tax the owner collects this turn. */
  income: number;
  popCap: number;
  militiaCap: number;
}

export function economy(s: GameState, st: Settlement): Economy {
  const size = sizeOf(st.pop);
  const y = yields(s, st);
  // Monasteries gather tithes and gifts far beyond what their few monks produce.
  const holy = !!st.monastery;
  const production = y.goods * size * (holy ? 2 : 1);
  const storeCap = Math.max(1, production * (holy ? 9 : 6));
  const fullness = Math.min(1, st.treasury / storeCap);
  return {
    size,
    food: y.food,
    goods: y.goods,
    production,
    storeCap,
    income: Math.round((production / 2) * fullness * (st.built?.includes('market') ? 1.3 : 1)),
    // Land feeds only so many: most places become forts or strongholds; only rich land and trade make towns.
    popCap: holy ? 14 : Math.max(8, Math.round(y.food * 3.4)) + (st.built?.includes('market') ? 20 : 0),
    militiaCap: holy ? 2 : Math.round(militiaCap(size) * difficultyOf(s).militia) + (st.built?.includes('meadHall') && size > 0 ? 3 : 0),
  };
}

export function militiaCap(size: number): number {
  return [0, 4, 6, 9, 12, 15][size] ?? 15;
}

/** Composition of the militia: mostly farmers, some slingers, housecarls in bigger places. */
export function militiaTypeFor(index: number, size: number): UnitType {
  if (size >= 2 && index % 4 === 3) return 'housecarl';
  if (index % 3 === 2) return 'slinger';
  return 'farmer';
}

export function wallFactor(st: Settlement): number {
  const size = sizeOf(st.pop);
  if (size === 0 || st.monastery) return 0;
  if (size >= 3 || st.built?.includes('stoneWalls')) return 0.3; // stone walls
  if (size === 2 || st.built?.includes('palisade')) return 0.15; // wooden palisade
  return 0;
}
