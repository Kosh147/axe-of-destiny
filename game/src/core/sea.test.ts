import { describe, expect, it } from 'vitest';
import { finishAttack, moveArmy, splitArmy, startTurn } from './actions';
import { canRetreat } from './battle';
import { idx, neighbors } from './grid';
import { newGame } from './newGame';
import { fightSerpent, prepareSerpentBattle, serpentsFor } from './sea';
import type { Army, GameState, UnitType } from './types';
import { distToLand, isOpenWater, makeUnit, refreshMoves, spendMoves, stepCost, unitMoves } from './world';

const game = (seed = 7, difficulty: 'normal' | 'mythic' = 'normal'): GameState =>
  newGame({ mapSize: 'normal', seed, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty, rules: 'core' });

const armyAt = (s: GameState, x: number, y: number, ship: boolean, types: UnitType[] = ['hero', 'swordsman']): Army => {
  const a: Army = { id: 9000 + s.armies.length, owner: 0, x, y, units: types.map((t) => makeUnit(s, t)), ship, moves: 0 };
  s.armies.push(a);
  s.players[0].explored.fill(1);
  refreshMoves(a);
  return a;
};

/** A sea tile `d` from land with a neighbour `d + 1` from land. */
function seaStep(s: GameState, d: number): [{ x: number; y: number }, { x: number; y: number }] {
  for (let i = 0; i < s.terrain.length; i++) if (distToLand(s, i) === d) {
    const x = i % s.width, y = Math.floor(i / s.width);
    const n = [...neighbors(s, x, y)].find((p) => distToLand(s, idx(s, p.x, p.y)) === d + 1 && !s.armies.some((a) => a.x === p.x && a.y === p.y));
    if (n && !s.armies.some((a) => a.x === x && a.y === y)) return [{ x, y }, n];
  }
  throw new Error('no such sea');
}

describe('movement, warrior by warrior', () => {
  it('each warrior keeps his own count; the group goes at the slowest pace', () => {
    const s = game();
    const land = s.settlements[0];
    const a = armyAt(s, land.x, land.y, false, ['hero', 'troll']);
    expect(a.moves).toBe(9);
    spendMoves(a, 4);
    expect(a.units.map((u) => unitMoves(u, a))).toEqual([8, 5]);
    const b = splitArmy(s, a.id, [a.units[0].id]) as number;
    expect(armyById(s, b)!.moves).toBe(8);
    expect(a.moves).toBe(5);
  });

  it('a band that sounds the retreat has no movement left', () => {
    const s = game();
    const st = s.settlements.find((t) => t.owner === null && t.militia.length)!;
    const [n] = [...neighbors(s, st.x, st.y)].filter((p) => s.terrain[idx(s, p.x, p.y)] !== 'ocean');
    const a = armyAt(s, n.x, n.y, false);
    finishAttack(s, a.id, st.x, st.y, { attackerWon: false, survivors: new Set(a.units.map((u) => u.id)), attackerLosses: {}, defenderLosses: {}, rounds: 3, retreated: [true, false] });
    expect(a.moves).toBe(0);
    expect(a.units.every((u) => u.moves === 0)).toBe(true);
  });
});

const armyById = (s: GameState, id: number) => s.armies.find((a) => a.id === id);

describe('sailing', () => {
  it('the way of sailing bounds how far from land a ship goes', () => {
    const s = game();
    const [from1, to2] = seaStep(s, 1);
    const a = armyAt(s, from1.x, from1.y, true);
    a.sail = 'coast';
    expect(stepCost(s, a, to2.x, to2.y)).toBe(Infinity);
    a.sail = 'mid';
    expect(stepCost(s, a, to2.x, to2.y)).toBeLessThan(Infinity);
    const [from2, to3] = seaStep(s, 2);
    a.x = from2.x; a.y = from2.y;
    expect(stepCost(s, a, to3.x, to3.y)).toBe(Infinity);
    a.sail = 'open';
    expect(stepCost(s, a, to3.x, to3.y)).toBeLessThan(Infinity);
    expect(isOpenWater(s, to3.x, to3.y)).toBe(true);
    // Already out at sea, a cautious ship may always come nearer the shore.
    a.sail = 'coast';
    expect(stepCost(s, a, from1.x, from1.y)).toBeLessThan(Infinity);
  });

  it('warriors on the shore step aboard their own ship waiting off the coast', () => {
    const s = game();
    const [sea] = seaStep(s, 1);
    const shore = [...neighbors(s, sea.x, sea.y)].find((p) => s.terrain[idx(s, p.x, p.y)] !== 'ocean' && !s.armies.some((a) => a.x === p.x && a.y === p.y))!;
    const ship = armyAt(s, sea.x, sea.y, true, ['swordsman']);
    const walkers = armyAt(s, shore.x, shore.y, false, ['hero', 'archer']);
    expect(stepCost(s, walkers, sea.x, sea.y)).toBeLessThan(Infinity);
    const r = moveArmy(s, walkers.id, [{ ...sea, cost: 2 }]);
    expect(r.armyId).toBe(ship.id);
    expect(ship.units.length).toBe(3);
    expect(s.armies.includes(walkers)).toBe(false);
    // With no ship there, the sea stays closed to them.
    const other = armyAt(s, shore.x, shore.y, false, ['hero']);
    const [far] = seaStep(s, 2);
    expect(stepCost(s, other, far.x, far.y)).toBe(Infinity);
  });

  it('open water brings storms and serpents (never on easy); a serpent is fought with no retreat', () => {
    const s = game(3, 'mythic');
    const [, open] = seaStep(s, 2);
    let serpents = 0, sunk = 0;
    for (let k = 0; k < 240; k++) {
      const a = armyAt(s, open.x, open.y, true, ['hero', 'swordsman', 'berserker', 'archer']);
      a.sail = 'open';
      const [n] = [...neighbors(s, a.x, a.y)].filter((p) => s.terrain[idx(s, p.x, p.y)] === 'ocean' && distToLand(s, idx(s, p.x, p.y)) >= 3);
      if (!n) break;
      const r = moveArmy(s, a.id, [{ ...n, cost: 2 }]);
      if (r.kind === 'serpent') {
        serpents++;
        const b = prepareSerpentBattle(s, a.id, serpentsFor(s), 0);
        expect(canRetreat(b, 0)).toBe(false);
        expect(b.terrain).toBe('ocean');
        if (!fightSerpent(s, a.id)) sunk++;
      }
      s.armies = s.armies.filter((o) => o !== a);
    }
    expect(serpents).toBeGreaterThan(0);
    expect(sunk).toBeLessThanOrEqual(serpents);
    const calm = game(3);
    calm.settings.difficulty = 'easy';
    const a = armyAt(calm, open.x, open.y, true);
    startTurn(calm, 0);
    expect(a.units.length).toBe(2);
  });
});

describe('wounds', () => {
  it('last through the turn, carry into the next battle, and heal at the start of the owner’s turn', async () => {
    const { createBattle } = await import('./battle');
    const s = game();
    const land = s.settlements[0];
    const a = armyAt(s, land.x, land.y, false, ['hero', 'swordsman']);
    const [hero] = a.units;
    const r = { attackerWon: true, survivors: new Set(a.units.map((u) => u.id)), wounds: new Map([[hero.id, 4]]), attackerLosses: {}, defenderLosses: {}, rounds: 3 };
    const st = s.settlements.find((t) => t.owner === null && t.militia.length)!;
    const [n] = [...neighbors(s, st.x, st.y)].filter((p) => s.terrain[idx(s, p.x, p.y)] !== 'ocean');
    a.x = n.x; a.y = n.y;
    finishAttack(s, a.id, st.x, st.y, r);
    const after = s.armies.find((o) => o.units.some((u) => u.id === hero.id))!;
    const wounded = after.units.find((u) => u.id === hero.id)!;
    expect(wounded.wounds).toBe(4);
    const b = createBattle(s, after.units, [makeUnit(s, 'farmer')], { terrain: 'grass', wall: 0, humanSide: null });
    expect(b.units.find((u) => u.id === hero.id)!.hp).toBe(2);
    startTurn(s, 0);
    expect(after.units.find((u) => u.id === hero.id)!.wounds).toBeUndefined();
  });
});
