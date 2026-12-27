import { describe, expect, it } from 'vitest';
import { endingTurn, endTurn } from './actions';
import { prepareSally } from './castles';
import { autoResolve, battleResult } from './battle';
import { idx, neighbors } from './grid';
import { newGame } from './newGame';
import { goalOf, progress, softened } from './quests';
import { QUESTS } from '../content/quests';
import type { Army, Difficulty, GameState, UnitType } from './types';
import { awaitsOrders, canStillMove, makeUnit, newId, refreshMoves, settlementAt, stepCost } from './world';

const game = (difficulty: Difficulty = 'normal', rules: 'core' | 'extended' = 'extended') =>
  newGame({ mapSize: 'small', seed: 5, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty, rules });

/** Nothing but grass, and one group in the middle of it. */
function plain(types: UnitType[] = ['swordsman', 'swordsman', 'swordsman']): { s: GameState; a: Army } {
  const s = game();
  s.terrain = s.terrain.map(() => 'grass' as const);
  s.rivers.fill(0); s.roads.fill(0);
  s.settlements = []; s.lairs = []; s.castles = []; s.sights = [];
  s.players[0].explored.fill(1);
  const a: Army = { id: newId(s), owner: 0, x: 10, y: 10, units: types.map((t) => makeUnit(s, t)), ship: false, moves: 0 };
  refreshMoves(a);
  s.armies = [a];
  return { s, a };
}

describe('a ship on the shoulders', () => {
  it('slows a group on every kind of land, roads and unknown country too', () => {
    const { s, a } = plain(), laden = { ...a, ship: true };
    expect(stepCost(s, laden, 11, 10)).toBe(stepCost(s, a, 11, 10) * 2);
    s.roads[idx(s, 11, 10)] = 1;
    expect(stepCost(s, laden, 11, 10)).toBeGreaterThan(stepCost(s, a, 11, 10));
    s.players[0].explored[idx(s, 12, 10)] = 0;
    expect(stepCost(s, laden, 12, 10)).toBeGreaterThan(stepCost(s, a, 12, 10));
  });
});

describe('groups that wait for orders', () => {
  it('are those that can still take a step', () => {
    const { s, a } = plain();
    expect(awaitsOrders(s, a)).toBe(true);
    a.moves = 1;
    expect(awaitsOrders(s, a)).toBe(false);
  });
  it('with their last strength only against an enemy at war', () => {
    const { s, a } = plain();
    a.moves = 1;
    s.armies.push({ id: newId(s), owner: 1, x: 11, y: 10, units: [makeUnit(s, 'archer')], ship: false, moves: 0 });
    expect([canStillMove(s, a), awaitsOrders(s, a)]).toEqual([true, false]);
    s.diplomacy.relations[0][1] = s.diplomacy.relations[1][0] = 'war';
    expect(awaitsOrders(s, a)).toBe(true);
    // Not if water lies between them.
    s.terrain = s.terrain.map((_, i) => (i === idx(s, 11, 10) ? 'ocean' : 'grass'));
    expect(awaitsOrders(s, a)).toBe(false);
  });
});

describe('independent places', () => {
  it('grow slowly while nobody rules them', () => {
    const grown = (owner: number | null) => {
      const s = game(), towns = s.settlements.filter((t) => t.owner === null && !t.monastery && t.pop > 2 && t.pop < 12).slice(0, 8);
      const before = towns.reduce((n, t) => n + t.pop, 0);
      for (const t of towns) t.owner = owner;
      s.castles = []; s.lairs = [];
      for (let m = 0; m < 24; m++) for (let k = 0; k < s.players.length; k++) endTurn(s);
      return towns.reduce((n, t) => n + t.pop, 0) - before;
    };
    const wild = grown(null), ruled = grown(0);
    expect(wild).toBeGreaterThan(0);
    expect(wild).toBeLessThan(ruled * 0.45);
  });
});

describe('what the gods ask', () => {
  it('is less on Normal than on Hard, where it is as the tales tell', () => {
    const normal = game('normal'), hard = game('hard');
    for (const q of QUESTS) {
      const me = normal.players.findIndex((p) => p.path === q.path);
      for (const s of [normal, hard]) s.players[me].kind = 'human';
      expect(softened(hard, me, q.objective)).toBe(q.objective);
      expect(goalOf(normal, me, q), q.id).toBeLessThanOrEqual(goalOf(hard, me, q));
      expect(progress(normal, me, q.objective).target, q.id).toBeGreaterThan(0);
      if (q.objective.type === 'dominion') expect(softened(normal, me, q.objective)).toBe(q.objective);
      if (q.objective.type === 'gold' || q.objective.type === 'warriors') expect(goalOf(normal, me, q), q.id).toBeLessThan(goalOf(hard, me, q));
    }
  });
  it('is the whole tale for the computer chieftains', () => {
    const s = game('normal'), ai = s.players.findIndex((p) => p.kind === 'ai');
    for (const q of QUESTS) expect(softened(s, ai, q.objective)).toBe(q.objective);
  });
});

describe('a garrison that rides out', () => {
  const beset = () => {
    const s = game(), c = s.castles.find((k) => k.owner === null && k.garrison.length)!;
    const at = [...neighbors(s, c.x, c.y)].find((n) => s.terrain[idx(s, n.x, n.y)] !== 'ocean' && !settlementAt(s, n.x, n.y))!;
    s.castles = [c];
    s.armies = s.armies.filter((a) => a.owner !== 0);
    s.armies.push({ id: 991, owner: 0, x: at.x, y: at.y, units: [makeUnit(s, 'swordsman'), makeUnit(s, 'swordsman')], ship: false, moves: 0 });
    return { s, c };
  };
  it('lets the player it falls upon fight the battle, and tells them of it', () => {
    const { s, c } = beset(), steps = endingTurn(s);
    const ride = steps.next().value!;
    if (ride.t !== 'ride') throw new Error('no sally');
    expect(ride.castle).toBe(c);
    const b = prepareSally(s, c, ride.at, 0);
    expect(b.humanSide).toBe(1);
    b.humanSide = null;
    autoResolve(b, s);
    const result = battleResult(b), told = steps.next(result).value!;
    if (told.t !== 'fought') throw new Error('nothing told');
    expect(told.battle).toBe(result);
    expect(steps.next().done).toBe(true);
    expect(s.current).not.toBe(0);
    expect(s.reports[0].join(' ')).toMatch(/garrison/);
  });
  it('is settled at once when nobody watches', () => {
    const { s } = beset();
    endTurn(s);
    expect(s.current).not.toBe(0);
    expect(s.reports[0].join(' ')).toMatch(/garrison/);
  });
});
