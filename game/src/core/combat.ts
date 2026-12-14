import { rand } from './rng';
import { unitStats, type UnitStats } from './items';
import type { GameState, Unit, UnitType } from './types';
import { UNITS } from '../data/units';

// v0.1 auto-resolved battle. The tactical battle screen (milestone 0.3) will replace
// this, but keep the same inputs and outputs.

export interface BattleResult {
  attackerWon: boolean;
  /** Ids of units still alive. */
  survivors: Set<number>;
  rounds: number;
  attackerLosses: Partial<Record<UnitType, number>>;
  defenderLosses: Partial<Record<UnitType, number>>;
}

interface Fighter { unit: Unit; hp: number; side: 0 | 1; st: UnitStats }

/** Number of opening rounds in which ranged units shoot before the lines close. */
const VOLLEY_ROUNDS = 2;

export function resolveBattle(s: GameState, attackers: Unit[], defenders: Unit[], wall = 0): BattleResult {
  const mk = (u: Unit, side: 0 | 1): Fighter => {
    const st = unitStats(s, u);
    return { unit: u, hp: st.hp, side, st };
  };
  const sides: Fighter[][] = [attackers.map((u) => mk(u, 0)), defenders.map((u) => mk(u, 1))];
  const alive = (side: number) => sides[side].filter((f) => f.hp > 0);
  const randomFoe = (side: number) => {
    const foes = alive(1 - side);
    return foes[Math.floor(rand(s) * foes.length)];
  };
  const hitChance = (atk: number, def: number) => atk / (atk + Math.max(1, def));

  let round = 0;
  while (alive(0).length && alive(1).length && round < 40) {
    round++;
    // Defenders act first.
    for (const side of [1, 0]) {
      for (const f of alive(side)) {
        if (f.hp <= 0) continue;
        const target = randomFoe(side);
        if (!target) break;
        if (f.st.missile > 0 && round <= VOLLEY_ROUNDS) {
          // Volley: walls protect defenders.
          let p = 0.3 + f.st.missile * 0.08;
          if (target.side === 1) p *= 1 - wall;
          if (rand(s) < p) target.hp--;
          continue;
        }
        // Melee exchange: the attacker strikes 3 times, the target 2, alternating, until one falls.
        const a = f.st.melee, d = target.st.melee;
        let aStrikes = 3 + f.st.strikes, dStrikes = 2 + target.st.strikes;
        while ((aStrikes > 0 || dStrikes > 0) && f.hp > 0 && target.hp > 0) {
          if (aStrikes-- > 0 && rand(s) < hitChance(a, d)) target.hp--;
          if (target.hp > 0 && dStrikes-- > 0 && rand(s) < hitChance(d, a)) f.hp--;
        }
      }
    }
    // Regeneration (trolls).
    for (const f of [...sides[0], ...sides[1]]) {
      const regen = UNITS[f.unit.type].regen ?? 0;
      if (f.hp > 0 && regen) f.hp = Math.min(f.st.hp, f.hp + regen);
    }
  }

  const losses = (side: number) => {
    const out: Partial<Record<UnitType, number>> = {};
    for (const f of sides[side]) if (f.hp <= 0) out[f.unit.type] = (out[f.unit.type] ?? 0) + 1;
    return out;
  };
  const survivors = new Set([...alive(0), ...alive(1)].map((f) => f.unit.id));
  return {
    // A stalemate after 40 rounds counts as a failed attack.
    attackerWon: alive(0).length > 0 && alive(1).length === 0,
    survivors,
    rounds: round,
    attackerLosses: losses(0),
    defenderLosses: losses(1),
  };
}
