// Auto-resolved battle: the tactical engine (battle.ts) with the AI commanding both sides.

import { autoResolve, battleResult, createBattle, type BattleOptions, type BattleResult } from './battle';
import { extendedRules } from './quests';
import type { GameState, TerrainId, Unit } from './types';

export type { BattleResult } from './battle';

export function resolveBattle(
  s: GameState, attackers: Unit[], defenders: Unit[], wall = 0, terrain: TerrainId = 'grass', mobile?: number[],
  more: Pick<BattleOptions, 'river' | 'road' | 'gateHp' | 'ships' | 'inside' | 'den'> = {},
): BattleResult {
  const b = createBattle(s, attackers, defenders, { terrain, wall, humanSide: null, gates: extendedRules(s), mobile, ...more });
  autoResolve(b, s);
  return battleResult(b);
}
