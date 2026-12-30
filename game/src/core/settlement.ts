import { difficultyOf } from '../data/difficulty';
import { area, idx } from './grid';
import { tileHash } from './rng';
import type { GameState, Settlement, UnitType } from './types';
import { RULES } from '../data/rules';
import { TERRAIN } from '../data/terrain';

export const SIZE_NAMES = ['Empty site', 'Hamlet', 'Village', 'Township', 'Town', 'City'] as const;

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
  for (const b of blessings) if (b.terrain === 'river') b.yield === 'food' ? (food += river) : (goods += river);
  // Rivers water the fields: +1 food per river tile nearby, at most +3.
  food += Math.min(3, river);
  return { food, goods };
}

/** Places this near the capital pay a little more than their due; each tile farther costs a part of it on the way, down to the least. */
export const NEAR = 5;
const NEAR_SHARE = 1.15, STEP_SHARE = 0.065, FAR_LEAST = 0.15, ROAD_NEARER = 0.7;

/** What part of its tax a settlement so many tiles from the capital sends to its lord. By road or river the way is a third shorter. */
export const sharePaid = (tiles: number, joined = false): number => !RULES.wayTax ? 1 :
  Math.max(FAR_LEAST, NEAR_SHARE - Math.max(0, tiles * (joined ? ROAD_NEARER : 1) - NEAR) * STEP_SHARE);

/** The way from a settlement to its lord's capital, in tiles. */
export function wayHome(s: GameState, st: Settlement): number {
  const cap = st.owner === null ? undefined : s.settlements.find((t) => t.id === s.players[st.owner!].capitalId);
  return cap ? Math.max(Math.abs(cap.x - st.x), Math.abs(cap.y - st.y)) : 0;
}

/** So many warriors live on their own land and booty; each one beyond them eats at the chieftain's table. */
export const FREE_WARRIORS = 20, KEEP = 2;
export const keepOf = (s: GameState, player: number): number => !RULES.keep ? 0 :
  KEEP * Math.max(0, s.armies.reduce((n, a) => n + (a.owner === player ? a.units.length : 0), 0) - FREE_WARRIORS);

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
  const storeCap = Math.max(1, production * (holy ? RULES.store * 1.5 : RULES.store));
  const fullness = Math.min(1, st.treasury / storeCap);
  return {
    size,
    food: y.food,
    goods: y.goods,
    production,
    storeCap,
    income: Math.round(production * RULES.taxShare * fullness * (st.built?.includes('market') ? 1.3 : 1)),
    // Land feeds only so many: most places become townships or towns; only rich land and trade make cities.
    popCap: holy ? 14 : Math.max(8, Math.round(y.food * 3.4)) + (st.built?.includes('market') ? 20 : 0),
    militiaCap: holy ? monasteryGuard(st.peace).length : Math.round(militiaCap(size) * difficultyOf(s).militia) + (st.built?.includes('meadHall') && size > 0 ? 3 : 0) + (st.built?.includes('highWalls') && size > 0 ? 3 : 0),
  };
}

export function militiaCap(size: number): number {
  return [0, 4, 6, 8, 11, 13][size] ?? 13;
}

/** Who joins the monks of a monastery, one for every few months that nobody comes to plunder it. */
export const PEACE_STEP = 4;
const PEACE_GUARDS: UnitType[] = ['knight', 'archer', 'monk', 'knight', 'archer', 'knight', 'wizard', 'knight'];

/** Who guards a monastery: a few monks, and after long years of peace knights and even a wizard, for whom the silver pays. */
export function monasteryGuard(peace = 0): UnitType[] {
  return ['monk', 'monk', 'monk', 'monk', 'knight', 'knight', ...PEACE_GUARDS.slice(0, Math.floor(peace / PEACE_STEP))];
}

/** Some towns are famed for their bowmen. */
export const archerTown = (st: Pick<Settlement, 'x' | 'y'>) => tileHash(st.x, st.y, 37) < 0.4;
/** Some of the great places keep a wizard. */
export const wizardTown = (st: Pick<Settlement, 'x' | 'y'>, size: number) =>
  size >= 5 || (size === 4 && tileHash(st.x, st.y, 41) < 0.3) || (size === 3 && tileHash(st.x, st.y, 41) < 0.1);

/** Who defends a settlement, by place in the muster: farmers and a slinger in hamlets; farmers, a warrior and
 * a bowman in villages; and from townships up no farmers at all, but knights, warriors and many bowmen, with a
 * wizard in some of the greatest. Towns famed for their bowmen keep still more of them. */
export function militiaTypeFor(index: number, size: number, st?: Pick<Settlement, 'x' | 'y'>): UnitType {
  const bows = !!st && archerTown(st);
  const shot: UnitType = bows ? 'archer' : 'slinger';
  if (size <= 1) return (['farmer', 'farmer', shot, 'farmer'] as UnitType[])[index % 4];
  if (size === 2) return (['swordsman', 'farmer', 'archer', 'farmer', shot, 'farmer'] as UnitType[])[index % 6];
  const wiz: UnitType = st && wizardTown(st, size) ? 'wizard' : 'swordsman';
  const guard: UnitType = bows ? 'archer' : 'housecarl';
  // A township has a third of its men on the wall with bows; only bigger places can feed several knights.
  if (size === 3) return (['swordsman', 'archer', 'swordsman', 'archer', 'knight', guard, 'archer', 'swordsman'] as UnitType[])[index % 8];
  const muster: UnitType[] = ['knight', 'archer', 'swordsman', 'archer', guard, 'archer', wiz, 'housecarl', 'archer', 'archer', 'knight', guard, 'archer', 'swordsman', 'archer'];
  // Only one wizard to a town.
  const t = muster[index % muster.length];
  return t === 'wizard' && index >= muster.length ? 'swordsman' : t;
}

export function wallFactor(st: Settlement): number {
  const size = sizeOf(st.pop);
  if (size === 0 || st.breached) return 0;
  // A wall round the orchard and a gate: enough against wolves.
  if (st.monastery) return 0.15;
  if (st.built?.includes('highWalls')) return 0.4;
  if (size >= 3 || st.built?.includes('stoneWalls')) return 0.3; // stone walls
  if (size === 2 || st.built?.includes('palisade')) return 0.15; // wooden palisade
  return 0;
}
