import { describe, expect, it } from 'vitest';
import { attack, defendersAt, finishAttack, prepareBattle, WAVE } from './actions';
import { crossable, layField } from './field';
import { QUESTS } from '../content/quests';
import { newGame } from './newGame';
import { chooseQuest, goalOf, progress } from './quests';
import { makeRng } from './rng';
import type { Army, GameState, PathId, UnitType } from './types';
import { makeUnit, newId } from './world';

const game = (seed = 5): GameState => newGame({ mapSize: 'small', seed, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' });
const band = (s: GameState, owner: number, x: number, y: number, types: UnitType[]): Army => {
  const a: Army = { id: newId(s), owner, x, y, units: types.map((t) => makeUnit(s, t)), ship: false, moves: 10 };
  s.armies.push(a);
  return a;
};
const many = (t: UnitType, n: number): UnitType[] => Array(n).fill(t);
/** A walled independent town with so many archers, and nobody else near. */
const town = (n: number) => {
  const s = game();
  s.armies = []; s.castles = []; s.lairs = [];
  const st = s.settlements.find((t) => t.owner === null && !t.monastery && t.pop > 0)!;
  st.pop = 60;
  st.militia = many('farmer', n).map((t) => makeUnit(s, t));
  return { s, st };
};

describe('defenders line behind line', () => {
  it('fight eight at a time: the ramparts, the market square, the great hall', () => {
    const { s, st } = town(20), a = band(s, 0, st.x - 1, st.y, many('fireGiant', 8));
    let d = defendersAt(s, 0, st.x, st.y);
    expect([d.units.length, d.waiting.length, d.stand, d.wall > 0]).toEqual([WAVE, 12, 'ramparts', true]);
    let out = attack(s, a.id, st.x, st.y);
    expect([out.won, out.broken]).toEqual([false, { stand: 'ramparts', next: 'plaza', left: 12 }]);
    // They hold the ramparts, but do not stand in the town.
    expect([a.x, a.y]).toEqual([st.x - 1, st.y]);
    d = defendersAt(s, 0, st.x, st.y);
    expect([d.stand, d.wall]).toEqual(['plaza', 0]);
    const b = prepareBattle(s, a.id, st.x, st.y, 0);
    expect([b.inside, b.wallX]).toEqual(['plaza', null]);
    out = attack(s, a.id, st.x, st.y);
    expect(out.broken).toEqual({ stand: 'plaza', next: 'hall', left: 4 });
    out = attack(s, a.id, st.x, st.y);
    expect([out.won, out.broken, a.x, a.y]).toEqual([true, undefined, st.x, st.y]);
    expect(s.players[0].stats.battlesWon).toBe(1);
  });

  it('another chieftain finds the walls manned; and those who leave lose what they took', () => {
    const { s, st } = town(12), a = band(s, 0, st.x - 1, st.y, many('fireGiant', 8));
    attack(s, a.id, st.x, st.y);
    expect(defendersAt(s, 1, st.x, st.y).stand).toBe('ramparts');
    // The next group of the same chieftain goes on where the first has stopped.
    expect(defendersAt(s, 0, st.x, st.y).stand).toBe('plaza');
  });

  it('those who wait are neither hurt nor lost, and an army that runs is out of it', () => {
    const { s, st } = town(8);
    st.owner = 1;
    const host = band(s, 1, st.x, st.y, many('swordsman', 8)), a = band(s, 0, st.x - 1, st.y, many('fireGiant', 8));
    const out = attack(s, a.id, st.x, st.y);
    expect(out.broken?.left).toBe(8);
    expect(host.units.map((u) => u.wounds ?? 0)).toEqual(many('farmer', 8).map(() => 0));
    // The host in the market square sounds the retreat.
    const b = prepareBattle(s, a.id, st.x, st.y, null), fled = new Set([...a.units, ...host.units].map((u) => u.id));
    finishAttack(s, a.id, st.x, st.y, { attackerWon: true, survivors: fled, rounds: 3, attackerLosses: {}, defenderLosses: {}, retreated: [false, true] });
    expect(b.inside).toBe('plaza');
    expect(host.x === st.x && host.y === st.y).toBe(false);
  });

  it('every place behind the walls can be crossed', () => {
    for (const inside of ['plaza', 'keep', 'cloister', 'den'] as const) for (let k = 0; k < 60; k++) {
      const f = layField(makeRng(k), { terrain: 'grass', walled: false, footing: k % 2 === 0, inside });
      expect(crossable(f), `${inside} ${k}`).toBe(true);
      expect(f.obstacles.every((i) => i % 12 > 1 && i % 12 < 9)).toBe(true);
    }
  });
});

describe('what the gods ask', () => {
  it('is never there already, and what is agreed does not change', () => {
    for (const path of ['aesir', 'vanir', 'jotnar', 'dvergar'] as PathId[]) for (const q of QUESTS.filter((o) => o.path === path && !o.final)) {
      const s = game(), p = s.players.find((o) => o.path === path)!, i = p.id;
      // A mighty chieftain who has everything.
      p.gold = 5000;
      p.explored = p.explored.map((_, k) => (k % 10 < 7 ? 1 : 0));
      const cap = s.settlements.find((t) => t.owner === i)!;
      for (let k = 0; k < 5; k++) band(s, i, cap.x, cap.y, ['hero', ...many('swordsman', 7)]);
      for (const t of s.settlements.filter((o) => !o.monastery && o.owner === null).slice(0, 9)) t.owner = i;
      for (let k = 0; k < 6; k++) s.items.push({ id: newId(s), name: `Thing ${k}`, slot: 'charm', artefact: true, holder: null, x: cap.x, y: cap.y });
      p.quest.completed = QUESTS.filter((o) => o.path === path && o.tier < q.tier).map((o) => o.id);
      expect(chooseQuest(s, i, q.id), q.id).toBeNull();
      const { value, target } = progress(s, i, q.objective);
      expect(value, q.id).toBeLessThan(target);
      p.gold += 100;
      expect(progress(s, i, q.objective).target).toBe(target);
      if ('percent' in q.objective) expect(target).toBeLessThanOrEqual(100);
      expect(goalOf(s, i, q)).toBeGreaterThan(0);
    }
  });
});
