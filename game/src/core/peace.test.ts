import { describe, expect, it } from 'vitest';
import { applyVictory, backAboard, endTurn, incomeOf, moveArmy, prepareBattle, splitArmy, VICTORY_INFO, victoryChoices, type VictoryChoice } from './actions';
import { act, aiStep, autoResolve, createBattle, fighters, legalMoves, type Battle } from './battle';
import { BH, BW } from './battleSize';
import { newGame } from './newGame';
import { findPath } from './path';
import { buildRoad } from './building';
import { monasteryGuard, PEACE_STEP, sharePaid } from './settlement';
import type { Army, GameState, UnitType } from './types';
import { isHostileSettlement, makeUnit, newId, stepCost } from './world';
import { ROAD_COST, TERRAIN } from '../data/terrain';

const game = (rules: 'core' | 'extended' = 'extended', seed = 5) => newGame({ mapSize: 'small', seed, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules });
const band = (s: GameState, owner: number, x: number, y: number, types: UnitType[], ship = false): Army => {
  const a: Army = { id: newId(s), owner, x, y, units: types.map((t) => makeUnit(s, t)), ship, moves: 10 };
  s.armies.push(a);
  return a;
};
const month = (s: GameState) => { for (let k = 0; k < s.players.length; k++) endTurn(s); };

describe('places that were struck', () => {
  it.each(['core', 'extended'] as const)('burn for a while, have a few defenders the next month and more after it (%s)', (rules) => {
    for (const choice of ['raid', 'sack'] as VictoryChoice[]) {
      const s = game(rules), st = s.settlements.find((t) => t.owner === null && !t.monastery && t.pop >= 30)!;
      s.armies = s.armies.filter((a) => a.x !== st.x || a.y !== st.y);
      const full = st.militia.length, a = band(s, 0, st.x, st.y, ['swordsman']);
      st.militia = [];
      applyVictory(s, a.id, st.id, choice);
      s.armies = s.armies.filter((o) => o !== a);
      expect(st.sacked).toBeGreaterThan(0);
      month(s);
      const first = st.militia.length;
      expect(first).toBeGreaterThanOrEqual(2);
      expect(first).toBeLessThan(full);
      month(s);
      expect(st.militia.length).toBeGreaterThan(first);
      for (let k = 0; k < 4; k++) month(s);
      expect(st.sacked).toBe(0);
    }
  });

  it('smoulder even when nobody is left, until colonists or time put the fire out', () => {
    const s = game(), st = s.settlements.find((t) => t.owner === null && !t.monastery && t.pop > 0)!;
    const a = band(s, 0, st.x, st.y, ['swordsman']);
    st.militia = [];
    applyVictory(s, a.id, st.id, 'burn');
    expect([st.pop, st.sacked > 0]).toEqual([0, true]);
    for (let k = 0; k < 5; k++) month(s);
    expect(st.sacked).toBe(0);
  });
});

describe('monasteries', () => {
  it('can only be plundered, and always begin again', () => {
    const s = game(), st = s.settlements.find((t) => t.monastery)!, a = band(s, 0, st.x, st.y, ['swordsman', 'swordsman']);
    expect(victoryChoices(st)).toEqual(['plunder']);
    expect(victoryChoices(s.settlements.find((t) => !t.monastery)!)).toEqual(['raid', 'sack', 'burn', 'settle']);
    for (const wish of [...Object.keys(VICTORY_INFO)] as VictoryChoice[]) for (let k = 0; k < 5; k++) {
      st.militia = [];
      applyVictory(s, a.id, st.id, wish);
      expect(st.monastery).toBe(true);
      expect(st.owner).toBeNull();
      expect(st.pop).toBeGreaterThan(0);
    }
    expect(a.units).toHaveLength(2);
  });

  it('are guarded by monks and two knights at first, and by twice as many and a wizard after years of peace', () => {
    expect(monasteryGuard(0)).toEqual(['monk', 'monk', 'monk', 'monk', 'knight', 'knight']);
    const s = game(), st = s.settlements.find((t) => t.monastery)!;
    const count = (t: UnitType) => st.militia.filter((u) => u.type === t).length;
    st.peace = 0;
    st.militia = [];
    for (let k = 0; k < PEACE_STEP; k++) month(s);
    expect([count('monk'), count('knight'), count('wizard')]).toEqual([4, 3, 0]);
    st.peace = PEACE_STEP * 8;
    for (let k = 0; k < 4; k++) month(s);
    expect([count('monk'), count('knight'), count('archer'), count('wizard')]).toEqual([5, 6, 2, 1]);
    // Only the wizard survived an attack: he does not send for another one.
    st.militia = st.militia.filter((u) => u.type === 'wizard');
    for (let k = 0; k < 5; k++) month(s);
    expect([st.militia.length, count('wizard')]).toEqual([14, 1]);
    // Plundered: back to a few monks.
    const a = band(s, 0, st.x, st.y, ['swordsman']);
    st.militia = [];
    applyVictory(s, a.id, st.id, 'plunder');
    s.armies = s.armies.filter((o) => o !== a);
    month(s);
    expect(st.militia.map((u) => u.type)).toEqual(['monk', 'monk']);
    month(s);
    expect(st.militia.map((u) => u.type)).toEqual(['monk', 'monk', 'monk', 'monk']);
  });
});

describe('stepping into a settlement', () => {
  it('costs what a road costs, whatever the land and whoever rules it; an empty site is open country', () => {
    for (const rules of ['core', 'extended'] as const) {
      const s = game(rules), a = s.armies.find((o) => o.owner === 0)!;
      a.ship = false;
      s.roads.fill(0);
      s.rivers.fill(0);
      s.players[0].explored.fill(1);
      for (const st of s.settlements) {
        s.terrain[st.y * s.width + st.x] = 'hills';
        expect(stepCost(s, a, st.x, st.y), st.name).toBe(st.pop > 0 ? ROAD_COST : TERRAIN.hills.cost);
      }
      const empty = s.settlements.find((t) => !isHostileSettlement(t, 0))!;
      empty.pop = 0;
      expect(stepCost(s, a, empty.x, empty.y)).toBe(TERRAIN.hills.cost);
    }
  });
});

const CREW: UnitType[] = ['hero', 'swordsman', 'swordsman', 'swordsman', 'archer', 'archer'];
const boarding = (s: GameState, att: UnitType[], def: UnitType[], gates = true, humanSide: 0 | null = null) =>
  createBattle(s, att.map((t) => makeUnit(s, t)), def.map((t) => makeUnit(s, t)), { terrain: 'ocean', wall: 0, humanSide, gates, ships: true });

describe('ships side by side', () => {
  it('two or three planks are the only way across', () => {
    const s = game(), seen = new Set<number>();
    for (let k = 0; k < 14; k++) {
      const b = boarding(s, CREW, CREW, k % 2 === 0);
      seen.add(b.planks!.length);
      // Everyone stands on a deck of their own.
      for (const u of b.units) {
        expect(b.water).not.toContain(u.y * BW + u.x);
        expect(u.side === 0 ? u.x <= 4 : u.x >= 7).toBe(true);
      }
      // Fought out by the computer, nobody ever stands in the sea or slips from a plank sideways.
      for (let guard = 0; guard < 5000 && !b.over; guard++) {
        const was = new Map(b.units.map((u) => [u.id, u.x * 100 + u.y]));
        for (const e of aiStep(b, s)) if (e.t === 'move') {
          const old = was.get(e.id)!, x = Math.floor(old / 100), y = old % 100;
          if (b.water!.includes(e.y * BW + e.x)) throw new Error('in the sea');
          if ([5, 6].includes(x) || [5, 6].includes(e.x)) expect([b.planks!.includes(e.y), e.y === y]).toEqual([true, true]);
        }
      }
      expect(b.over).toBe(true);
    }
    expect([...seen].sort()).toEqual([2, 3]);
  });

  it('a whole fleet finds room or waits below, and all share the end', () => {
    const s = game(), b = boarding(s, Array(16).fill('swordsman'), Array(26).fill('swordsman'));
    const at = b.units.map((u) => u.y * BW + u.x);
    expect(new Set(at).size).toBe(at.length);
    expect(b.units.length + b.reserves.length).toBe(42);
    expect(b.units.every((u) => u.y >= 0 && u.y < BH)).toBe(true);
    autoResolve(b, s);
    expect(b.over).toBe(true);
  });

  it('is a fair fight between equal crews, and the stronger crew wins it', () => {
    const s = game(), wins = (att: UnitType[], def: UnitType[], n: number) => {
      let w = 0;
      for (let k = 0; k < n; k++) { const b = boarding(s, att, def, k % 2 === 0); autoResolve(b, s); w += Number(b.winner === 0); }
      return w / n;
    };
    const even = wins(CREW, CREW, 60);
    expect(even).toBeGreaterThan(0.2);
    expect(even).toBeLessThan(0.75);
    expect(wins([...CREW, 'berserker', 'swordsman', 'swordsman'], CREW, 20)).toBeGreaterThan(0.65);
  });

  it('is how armies meet at sea, but a beast still comes to one ship alone', () => {
    const s = game(), i = s.terrain.findIndex((t, k) => t === 'ocean' && s.terrain[k + 1] === 'ocean' && k % s.width < s.width - 1);
    const x = i % s.width, y = Math.floor(i / s.width);
    s.armies = [];
    const a = band(s, 0, x, y, ['swordsman'], true);
    band(s, 1, x + 1, y, ['swordsman'], true);
    const b: Battle = prepareBattle(s, a.id, x + 1, y, 0);
    expect(b.planks).toBeTruthy();
    const beast = createBattle(s, a.units, [makeUnit(s, 'serpent')], { terrain: 'ocean', wall: 0, humanSide: 0 });
    expect(beast.planks).toBeUndefined();
    expect(beast.water).toEqual([]);
    // A warrior at the plank's end may step onto it, and only straight.
    const u = fighters(b, 0)[0], row = b.planks![0];
    b.side = 0; b.activeId = u.id; u.state = 'ready'; u.x = 4; u.y = row;
    expect(legalMoves(b, u).filter((m) => m.x === 5)).toEqual([{ x: 5, y: row }]);
    expect(act(b, s, { kind: 'move', x: 5, y: row })).toBeTruthy();
  });
});

describe('groups on one tile', () => {
  const sea = () => {
    const s = game(), i = s.terrain.findIndex((t, k) => t === 'ocean' && s.terrain[k + 1] === 'ocean' && k % s.width < s.width - 1);
    s.armies = [];
    s.players[0].explored.fill(1);
    return { s, x: i % s.width, y: Math.floor(i / s.width) };
  };
  const go = (s: GameState, a: Army, x: number, y: number) => moveArmy(s, a.id, findPath(s, a, x, y)!);

  it('one warrior crosses from a boat to the boat beside it, unless that one is full', () => {
    const { s, x, y } = sea();
    const from = band(s, 0, x, y, ['hero', 'swordsman', 'archer'], true), to = band(s, 0, x + 1, y, ['swordsman'], true);
    const id = splitArmy(s, from.id, [from.units[1].id], true) as number, one = s.armies.find((a) => a.id === id)!;
    expect(go(s, one, x + 1, y).armyId).toBe(to.id);
    expect([from.units.length, to.units.length, from.ship, to.ship, s.armies.length]).toEqual([2, 2, true, true, 2]);
    while (to.units.length < 8) to.units.push(makeUnit(s, 'swordsman'));
    const other = splitArmy(s, from.id, [from.units[1].id], true), next = s.armies.find((a) => a.id === other)!;
    expect(findPath(s, next, x + 1, y)).toBeNull();
    // Too late or no room: back to the ship it came from.
    expect(backAboard(s, 0).get(next.id)).toBe(from.id);
    expect(from.units).toHaveLength(2);
  });

  it('groups too large to be one stand side by side on any tile, and small ones join', () => {
    const { s, x, y } = sea();
    for (const [terrain, ship] of [['ocean', true], ['grass', false], ['forest', false]] as const) {
      s.terrain[y * s.width + x] = s.terrain[y * s.width + x + 1] = terrain;
      s.armies = [];
      const a = band(s, 0, x, y, Array(5).fill('swordsman'), ship), b = band(s, 0, x + 1, y, Array(5).fill('swordsman'), ship), c = band(s, 0, x, y, ['archer'], ship);
      for (const g of [a, b, c]) for (const u of g.units) u.moves = 10;
      expect(go(s, a, x + 1, y), terrain).toMatchObject({ arrived: true, armyId: a.id });
      expect([a.x, b.x]).toEqual([x + 1, x + 1]);
      expect(go(s, c, x + 1, y).armyId, terrain).not.toBe(c.id);
      expect(s.armies.map((g) => g.units.length).sort()).toEqual([5, 6]);
    }
  });
});

describe('fire and the chieftain’s purse (0.36)', () => {
  it('a struck place burns until the turn of whoever struck it comes round again', () => {
    for (const choice of ['raid', 'sack', 'burn'] as VictoryChoice[]) {
      const s = game(), me = s.current, st = s.settlements.find((t) => t.owner === null && !t.monastery && t.pop > 0)!;
      const a = band(s, me, st.x, st.y, ['swordsman']);
      st.militia = [];
      applyVictory(s, a.id, st.id, choice);
      expect(st.fire).toBe(me);
      endTurn(s);
      if (s.current !== me) expect(st.fire).toBe(me);
      while (s.current !== me) endTurn(s);
      expect(st.fire).toBeUndefined();
    }
  });

  it('a place near the capital pays a little more than its due, a far one much less, and a road brings it nearer', () => {
    expect(sharePaid(0)).toBeGreaterThan(1);
    for (let d = 1; d < 40; d++) {
      expect(sharePaid(d)).toBeLessThanOrEqual(sharePaid(d - 1));
      expect(sharePaid(d, true)).toBeGreaterThanOrEqual(sharePaid(d));
      expect(sharePaid(d)).toBeGreaterThan(0);
    }
    expect(sharePaid(18)).toBeLessThan(0.4);
    const s = game(), me = s.current, cap = s.settlements.find((t) => t.id === s.players[me].capitalId)!;
    const near = (t: { x: number; y: number }) => Math.max(Math.abs(t.x - cap.x), Math.abs(t.y - cap.y));
    const others = s.settlements.filter((t) => t.owner === null && !t.monastery).sort((a, b) => near(a) - near(b)), a = others[0], b = others[others.length - 1];
    for (const t of [a, b]) { t.owner = me; t.pop = 30; }
    const { taxes } = incomeOf(s, me), part = (id: number) => { const t = taxes.find((x) => x.id === id)!; return t.amount / t.full; };
    expect(part(a.id)).toBeGreaterThan(part(b.id));
  });

  it('the forecast for the month is what comes in', () => {
    const s = game(), me = s.current, i = incomeOf(s, me);
    expect(i.total).toBe([...i.taxes, ...i.trade].reduce((n, x) => n + x.amount, 0) - i.keep);
    const cap = s.settlements.find((t) => t.owner === me)!;
    band(s, me, cap.x, cap.y, Array(8).fill('swordsman'));
    band(s, me, cap.x, cap.y, Array(8).fill('swordsman'));
    band(s, me, cap.x, cap.y, Array(8).fill('swordsman'));
    expect(incomeOf(s, me).keep).toBeGreaterThan(0);
  });

  it('neighbours can be joined by a road of their own though a longer way exists', () => {
    const s = game(), [a, b] = s.settlements.filter((t) => t.pop > 0), me = s.current;
    // A meadow with two places three squares apart, and an old road that goes far round.
    const x0 = 6, y0 = 6, W = s.width;
    for (let y = y0 - 1; y < y0 + 7; y++) for (let x = x0 - 1; x < x0 + 6; x++) { const i = y * W + x; s.terrain[i] = 'grass'; s.roads[i] = 0; s.rivers[i] = 0; s.players[me].explored[i] = 1; }
    s.lairs = [];
    Object.assign(a, { x: x0, y: y0, owner: me }); Object.assign(b, { x: x0 + 3, y: y0, owner: me });
    for (let k = 0; k <= 5; k++) { s.roads[(y0 + k) * W + x0] = 1; s.roads[(y0 + k) * W + x0 + 3] = 1; }
    for (let k = 0; k <= 3; k++) s.roads[(y0 + 5) * W + x0 + k] = 1;
    s.players[me].gold = 500;
    expect(buildRoad(s, me, a.id, b.id)).toBeNull();
    expect(s.roads[y0 * W + x0 + 1] + s.roads[(y0 + 1) * W + x0 + 1]).toBeGreaterThan(0);
    expect(buildRoad(s, me, a.id, b.id)).toBe('A road already joins them.');
  });

  it('a den is fought in the den, and a band on the march in the open', () => {
    const s = game(), l = s.lairs[0], a = band(s, s.current, l.x, l.y, ['hero']);
    expect(prepareBattle(s, a.id, l.x, l.y, null)).toMatchObject({ inside: 'den', den: l.kind });
    l.roams = { home: { x: l.x, y: l.y }, goal: null, since: s.turn };
    expect(prepareBattle(s, a.id, l.x, l.y, null).inside).toBeUndefined();
  });
});
