import { describe, expect, it } from 'vitest';
import { QUESTS } from '../content/quests';
import { endTurn, isOpenSea } from './actions';
import { newGame } from './newGame';
import { economy } from './settlement';
import type { Difficulty, PathId } from './types';

describe('quest trees', () => {
  it.each(['aesir', 'vanir', 'jotnar', 'dvergar'] as PathId[])('%s: well-formed, with one final quest at the crown', (path) => {
    const qs = QUESTS.filter((q) => q.path === path);
    expect(qs.length).toBeGreaterThanOrEqual(15);
    expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    expect(qs.filter((q) => q.final)).toHaveLength(1);
    expect(qs.find((q) => q.final)!.tier).toBe(6);
    for (const q of qs) {
      expect(q.id.startsWith(`${path}.`)).toBe(true);
    }
    // Every tier has its gods, and the same kind of task asks for more the higher it stands.
    for (let t = 1; t <= 6; t++) expect(qs.some((q) => q.tier === t), `tier ${t}`).toBe(true);
    const asks = new Map<string, { tier: number; n: number; id: string }[]>();
    for (const q of qs) {
      const o = q.objective, kind = o.type === 'stat' ? o.stat : o.type;
      asks.set(kind, [...(asks.get(kind) ?? []), { tier: q.tier, n: 'percent' in o ? o.percent : (o as { count: number }).count, id: q.id }]);
    }
    for (const list of asks.values()) for (const a of list) for (const b of list)
      if (a.tier < b.tier) expect(b.n, `${b.id} after ${a.id}`).toBeGreaterThan(a.n);
  });
});

describe('difficulty and hazards', () => {
  const game = (difficulty: Difficulty) =>
    newGame({ mapSize: 'small', seed: 5, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty, rules: 'extended' });

  it('scales militia with difficulty', () => {
    const militia = (d: Difficulty) => game(d).settlements.reduce((n, t) => n + t.militia.length, 0);
    expect(militia('easy')).toBeLessThan(militia('normal'));
    expect(militia('normal')).toBeLessThan(militia('mythic'));
    const s = game('hard');
    const big = s.settlements.find((t) => t.pop > 20)!;
    expect(economy(s, big).militiaCap).toBeGreaterThan(economy(game('normal'), big).militiaCap);
  });

  it('storms strike armies in open sea, never on easy', () => {
    const run = (d: Difficulty) => {
      const s = game(d);
      let spot: [number, number] | null = null;
      for (let y = 0; y < s.height && !spot; y++) for (let x = 0; x < s.width && !spot; x++) if (isOpenSea(s, x, y)) spot = [x, y];
      expect(spot).not.toBeNull();
      const a = s.armies.find((o) => o.owner === 0)!;
      [a.x, a.y] = spot!;
      a.ship = true;
      const before = a.units.length;
      for (let i = 0; i < 4 * 60; i++) endTurn(s);
      return before - (s.armies.find((o) => o.id === a.id)?.units.length ?? 0);
    };
    expect(run('easy')).toBe(0);
    expect(run('mythic')).toBeGreaterThan(0);
  });
});
