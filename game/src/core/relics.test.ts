import { describe, expect, it } from 'vitest';
import { RELICS } from '../content/relics';
import { incomeOf, priceOf } from './actions';
import { dealIdea, dealProblem, dealScore, sendDeal } from './deals';
import { newGame } from './newGame';
import { answerRelic, hasSet, OFFERED, relicMonth, relicsTaken, seekRelic, SOLD } from './relics';
import type { Deal, GameState, Rules } from './types';

const game = (rules: Rules = 'extended'): GameState => newGame({ mapSize: 'small', seed: 7, humans: 1, names: [], goal: 'saga', shortGoal: 3, difficulty: 'normal', rules } as never);
const setOf = (set: string) => Object.keys(RELICS).filter((id) => RELICS[id].set === set);

describe('relics', () => {
  it('come four to a set', () => { for (const set of ['arms', 'gold', 'holy', 'feast', 'beasts', 'road']) expect(setOf(set)).toHaveLength(4); });

  it('are each found once, and never in Classic', () => {
    const s = game(), at = { x: 1, y: 1 };
    for (let n = 0; n < 40; n++) seekRelic(s, n % 2, 1, at);
    const all = s.players.flatMap((p) => [...(p.relics ?? []), ...(p.finds ?? [])]).concat(s.relicsGone ?? []);
    expect(new Set(all).size).toBe(24);
    expect(all).toHaveLength(24);
    const c = game('core');
    seekRelic(c, 0, 1, at);
    expect(c.players[0].finds).toBeUndefined();
  });

  it('are kept, offered or sold', () => {
    const s = game(), p = s.players[0], { glory, gold } = p;
    p.finds = ['axe', 'seax', 'helm'];
    expect(answerRelic(s, 0, 'keep')).toBeNull();
    answerRelic(s, 0, 'offer');
    answerRelic(s, 0, 'sell');
    expect(p.relics).toEqual(['axe']);
    expect([p.glory, p.gold]).toEqual([glory + OFFERED, gold + SOLD]);
    expect(p.finds).toBeUndefined();
  });

  it('give something when a set is whole, until the capital falls', () => {
    const s = game(), p = s.players[0], price = priceOf(s, 0, 'swordsman').cost, tax = incomeOf(s, 0).taxes[0].full;
    p.relics = [...setOf('arms'), ...setOf('gold'), ...setOf('holy')].slice(0, -1);
    p.finds = [setOf('holy')[3]];
    expect(answerRelic(s, 0, 'keep')).toBe('holy');
    expect(priceOf(s, 0, 'swordsman').cost).toBe(Math.round(price * 0.9));
    expect(incomeOf(s, 0).taxes[0].full).toBeGreaterThan(tax);
    const glory = p.glory;
    s.turn = 3;
    relicMonth(s, 0);
    expect(p.glory).toBe(glory + 2);
    relicsTaken(s, 1, 0, { x: 0, y: 0 });
    expect(p.relics).toBeUndefined();
    expect(hasSet(s, 1, 'arms')).toBe(true);
    expect(priceOf(s, 0, 'swordsman').cost).toBe(price);
  });

  it('are bargained for, and dearer the more there are of a kind', () => {
    const s = game(), ai = s.players.find((p) => p.kind === 'ai')!.id, want = (id: string, n: number): Deal => ({ give: [{ t: 'gold', n }], want: [{ t: 'relic', id }], both: [] });
    s.players[0].gold = 1000;
    s.players[0].relics = ['cup', 'hand', 'purse'];
    s.players[ai].relics = ['book', 'axe', 'seax', 'helm'];
    expect(dealScore(s, ai, 0, want('book', 60))).toBeLessThan(0);
    expect(dealScore(s, ai, 0, want('axe', 200))).toBeLessThan(dealScore(s, ai, 0, want('book', 200)));
    expect(dealIdea(s, ai, 0)?.give).toEqual([{ t: 'relic', id: 'book' }]);
    expect(sendDeal(s, 0, ai, want('book', 400)).ok).toBe(true);
    expect(hasSet(s, 0, 'holy')).toBe(true);
    expect(s.players[ai].relics).not.toContain('book');
    expect(dealProblem(s, 0, ai, want('book', 10))).toContain('no longer has');
  });
});
