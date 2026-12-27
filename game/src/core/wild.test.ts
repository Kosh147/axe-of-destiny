import { describe, expect, it } from 'vitest';
import { castleSallies, underCastles } from './castles';
import { idx, neighbors } from './grid';
import { lairsWanted, newLair, wildReturns } from './lairs';
import { newGame } from './newGame';
import { checkQuest, chooseQuest, softened } from './quests';
import { QUESTS } from '../content/quests';
import { makeUnit, settlementAt } from './world';

const game = (seed = 5) => newGame({ mapSize: 'normal', seed, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });

describe('the wild', () => {
  it('fills again when most dens stand empty, away from settlements, and tells the neighbours', () => {
    const s = game();
    s.lairs = [];
    for (let k = 0; k < 400; k++) wildReturns(s);
    expect(s.lairs.length).toBeGreaterThanOrEqual(Math.floor(lairsWanted(s) * 0.4));
    expect(s.lairs.length).toBeLessThanOrEqual(Math.ceil(lairsWanted(s) * 0.4));
    for (const l of s.lairs) {
      expect(s.terrain[idx(s, l.x, l.y)]).not.toBe('ocean');
      expect(l.units.length).toBeGreaterThan(0);
      expect(s.settlements.some((t) => t.x === l.x && t.y === l.y)).toBe(false);
    }
    const near = s.lairs.some((l) => s.settlements.some((t) => t.owner === 0 && Math.max(Math.abs(t.x - l.x), Math.abs(t.y - l.y)) <= 9));
    expect((s.reports[0] ?? []).some((m) => m.startsWith('The wild stirs'))).toBe(near);
  });

  it('is left alone while there are lairs enough', () => {
    const s = game(), n = s.lairs.length;
    for (let k = 0; k < 50; k++) wildReturns(s);
    expect(s.lairs.length).toBe(n);
  });

  it('never leaves a hunting quest without prey', () => {
    for (const q of QUESTS.filter((o) => o.objective.type === 'stat' && o.objective.stat === 'lairsCleared')) {
      const s = game();
      const p = s.players.find((o) => o.path === q.path)!;
      s.lairs = [];
      p.quest.completed = QUESTS.filter((o) => o.path === q.path && o.tier < q.tier).map((o) => o.id);
      expect(chooseQuest(s, p.id, q.id)).toBeNull();
      expect(s.lairs.filter((l) => l.kind !== 'wyrm').length).toBeGreaterThan((softened(s, p.id, q.objective) as { count: number }).count);
    }
    expect(newLair(game())).not.toBeNull();
  });
});

describe('a god who asks for a rival’s capital', () => {
  it('shows where the nearest one stands', () => {
    for (const q of QUESTS.filter((o) => o.objective.type === 'stat' && o.objective.stat === 'capitalsTaken')) {
      const s = game();
      const p = s.players.find((o) => o.path === q.path)!;
      p.explored.fill(0);
      p.quest.completed = QUESTS.filter((o) => o.path === q.path && o.tier < q.tier).map((o) => o.id);
      expect(chooseQuest(s, p.id, q.id)).toBeNull();
      expect(s.players.filter((o) => { const t = s.settlements.find((x) => x.id === o.capitalId)!; return o !== p && p.explored[idx(s, t.x, t.y)]; })).toHaveLength(1);
    }
  });
});

it('every quest for a rival’s capital may be fulfilled with four greater settlements, whatever the people', () => {
  const seats = QUESTS.filter((o) => o.objective.type === 'stat' && o.objective.stat === 'capitalsTaken');
  expect(seats.map((q) => q.path).sort()).toEqual(['aesir', 'jotnar']);
  for (const q of seats) expect(q.objective, q.id).toMatchObject({ count: 1, or: { stat: 'rivalTowns', count: 4, families: 25 } });
});

describe('land under a castle', () => {
  it('becomes known to whoever is struck from it', () => {
    const s = game();
    const c = s.castles.find((k) => k.owner === null)!;
    const spot = [...neighbors(s, c.x, c.y)].find((n) => s.terrain[idx(s, n.x, n.y)] !== 'ocean' && !settlementAt(s, n.x, n.y))!;
    s.players[0].explored.fill(0);
    s.armies = [{ id: 991, owner: 0, x: spot.x, y: spot.y, units: [makeUnit(s, 'swordsman'), makeUnit(s, 'swordsman')], ship: false, moves: 0 }];
    castleSallies(s, 0);
    expect(s.players[0].explored[idx(s, c.x, c.y)]).toBe(1);
  });

  it('is shunned by the weak and not by the strong, and only if the castle is known', () => {
    const s = game();
    const c = s.castles.find((k) => k.owner === null)!;
    const weak = [makeUnit(s, 'swordsman'), makeUnit(s, 'swordsman')];
    s.players[0].explored.fill(0);
    expect(underCastles(s, 0, weak).size).toBe(0);
    s.players[0].explored[idx(s, c.x, c.y)] = 1;
    expect(underCastles(s, 0, weak).has(idx(s, c.x, c.y))).toBe(true);
    c.garrison = c.garrison.slice(0, 1);
    expect(underCastles(s, 0, Array.from({ length: 8 }, () => makeUnit(s, 'hero'))).size).toBe(0);
  });
});

describe('the god who asks for a rival’s seat', () => {
  it('shows another when no known place is a capital any more, and says it once', () => {
    const s = game(), q = QUESTS.find((o) => o.objective.type === 'stat' && o.objective.stat === 'capitalsTaken')!;
    const p = s.players[s.players.findIndex((o) => o.path === q.path)];
    p.quest.active = q.id;
    p.quest.baseline = { ...p.stats };
    p.explored.fill(0);
    const told = () => (s.reports[p.id] ?? []).filter((m) => m.includes('shows you the nearest')).length;
    const before = told();
    checkQuest(s, p.id);
    checkQuest(s, p.id);
    expect(told()).toBe(before + 1);
    expect(s.players.some((o) => { const c = s.settlements.find((x) => x.id === o.capitalId); return o.id !== p.id && !!c && !!p.explored[idx(s, c.x, c.y)]; })).toBe(true);
  });
});
