import { describe, expect, it } from 'vitest';
import { answerDeal, dealIdea, dealProblem, dealScore, itemsOwned, newLand, sendDeal } from './deals';
import { attitude, changeAttitude, declareWar, lowerTrade, relation, strength, tradeLevel } from './diplomacy';
import { endTurn } from './actions';
import { playAiTurn } from './ai';
import { newGame } from './newGame';
import type { Deal, GameState } from './types';
import { makeUnit, newId } from './world';

const game = (humans = 1): GameState => newGame({ mapSize: 'small', seed: 5, humans, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });
const deal = (d: Partial<Deal>): Deal => ({ give: [], want: [], both: [], ...d });
const host = (s: GameState, p: number, n: number) => {
  const a = s.armies.find((x) => x.owner === p)!;
  s.armies.push({ ...a, id: newId(s), units: Array.from({ length: n }, () => makeUnit(s, 'swordsman')) });
};
const treasure = (s: GameState, p: number) => {
  const h = s.settlements.find((t) => t.id === s.players[p].capitalId)!, id = newId(s);
  s.items.push({ id, name: 'Ring', slot: 'weapon', melee: 2, artefact: true, holder: null, x: h.x, y: h.y });
  return id;
};

describe('deals', () => {
  it('gifts of maps and magic arrive, and are liked', () => {
    const s = game(), id = treasure(s, 0), before = attitude(s, 1, 0);
    expect(newLand(s, 0, 1)).toBeGreaterThan(0);
    expect(sendDeal(s, 0, 1, deal({ give: [{ t: 'map' }, { t: 'item', id }] })).ok).toBe(true);
    expect(newLand(s, 0, 1)).toBe(0);
    expect(itemsOwned(s, 1).map((i) => i.id)).toContain(id);
    expect(itemsOwned(s, 0).map((i) => i.id)).not.toContain(id);
    expect(attitude(s, 1, 0)).toBeGreaterThan(before);
  });

  it('a barter is accepted when it is worth it, and nothing changes hands otherwise', () => {
    const s = game();
    s.players[0].gold = 1000; s.players[1].gold = 1000;
    const mean = deal({ give: [{ t: 'gold', n: 10 }], want: [{ t: 'gold', n: 500 }] });
    expect(dealScore(s, 1, 0, mean)).toBeLessThan(0);
    sendDeal(s, 0, 1, mean);
    expect([s.players[0].gold, s.players[1].gold]).toEqual([1000, 1000]);
    const fair = deal({ give: [{ t: 'gold', n: 200 }], want: [{ t: 'map' }] });
    expect(sendDeal(s, 0, 1, fair).msg).toMatch(/agrees/);
    expect([s.players[0].gold, s.players[1].gold]).toEqual([800, 1200]);
    // Gold for more gold is never to be had, however good the friendship.
    changeAttitude(s, 1, 0, 100); s.players[0].honour = 100;
    expect(dealScore(s, 1, 0, deal({ give: [{ t: 'gold', n: 100 }], want: [{ t: 'gold', n: 101 }] }))).toBeLessThan(0);
  });

  it('a rival can be paid to go to war, but not against one far too strong', () => {
    const s = game();
    s.players[0].gold = 5000;
    host(s, 1, 6); host(s, 2, 2);
    const d = deal({ give: [{ t: 'gold', n: 600 }], want: [{ t: 'war', on: 2 }] });
    for (let k = 0; k < 6; k++) host(s, 2, 8);
    expect(dealScore(s, 1, 0, d)).toBe(-Infinity);
    for (let k = 0; k < 6; k++) host(s, 1, 8);
    expect(sendDeal(s, 0, 1, d).msg).toMatch(/agrees/);
    expect(relation(s, 1, 2)).toBe('war');
    expect(dealProblem(s, 0, 1, d)).toMatch(/already/);
  });

  it('an ultimatum works on the weak, is carried out on the proud, and not twice a year', () => {
    const d = deal({ want: [{ t: 'gold', n: 100 }], threat: 'war' });
    const weak = game();
    weak.players[1].gold = 300;
    for (let k = 0; k < 5; k++) host(weak, 0, 8);
    expect(strength(weak, 0)).toBeGreaterThan(2 * strength(weak, 1));
    const had = weak.players[0].gold;
    expect(sendDeal(weak, 0, 1, d).msg).toMatch(/yields/);
    expect(weak.players[0].gold).toBe(had + 100);
    expect(relation(weak, 0, 1)).toBe('neutral');
    expect(sendDeal(weak, 0, 1, d).ok).toBe(false);
    const proud = game();
    proud.players[1].gold = 300;
    for (let k = 0; k < 5; k++) host(proud, 1, 8);
    expect(sendDeal(proud, 0, 1, d).msg).toMatch(/refuses/);
    expect(relation(proud, 0, 1)).toBe('war');
  });

  it('a human answers later, and a deal that can no longer be kept falls through', () => {
    const s = game(2);
    s.players[0].gold = 100;
    sendDeal(s, 0, 1, deal({ give: [{ t: 'gold', n: 100 }], both: ['peace'] }));
    const p = s.diplomacy.proposals.find((x) => x.kind === 'deal')!;
    s.players[0].gold = 50;
    expect(answerDeal(s, p.id, true)).toMatch(/gold/);
    expect(relation(s, 0, 1)).toBe('neutral');
    expect(s.diplomacy.proposals).toEqual([]);
    s.players[0].gold = 100;
    sendDeal(s, 0, 1, deal({ give: [{ t: 'gold', n: 100 }], both: ['peace', 'trade'] }));
    expect(answerDeal(s, s.diplomacy.proposals[0].id, true)).toBeNull();
    expect([relation(s, 0, 1), tradeLevel(s, 0, 1), s.players[0].gold]).toEqual(['peace', 1, 0]);
    lowerTrade(s, 0, 1);
    expect(tradeLevel(s, 1, 0)).toBe(0);
  });

  it('the computer brings bargains of its own that can be made', () => {
    const s = game();
    s.players[1].gold = 500;
    declareWar(s, 1, 2);
    changeAttitude(s, 1, 0, 30);
    const d = dealIdea(s, 1, 0)!;
    expect(d.want).toEqual([{ t: 'war', on: 2 }]);
    expect(dealProblem(s, 1, 0, d)).toBeNull();
    // Months go by, every offer is taken, and nobody pays with gold he does not have.
    for (let k = 0; k < 60 && !s.over; k++) {
      for (const p of s.diplomacy.proposals.filter((x) => x.to === 0 && x.kind === 'deal')) answerDeal(s, p.id, true);
      if (s.players[s.current].kind === 'ai') playAiTurn(s);
      endTurn(s);
      for (const o of s.players) expect(o.gold).toBeGreaterThanOrEqual(0);
    }
  });
});
