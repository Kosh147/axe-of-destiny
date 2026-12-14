import { describe, expect, it } from 'vitest';
import { attack, endTurn } from './actions';
import { playAiTurn } from './ai';
import {
  answerProposal, declareWar, executeHostage, giftDaughter, propose, relation, returnHostage, tradeIncome,
} from './diplomacy';
import { newGame } from './newGame';
import type { GameState } from './types';
import { makeUnit } from './world';

const game = (humans: number, seed = 11): GameState =>
  newGame({ mapSize: 'small', seed, humans, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' });

function simulate(s: GameState, years: number) {
  for (let i = 0; i < years * 4 && !s.over; i++) {
    playAiTurn(s);
    endTurn(s);
  }
}

describe('computer chieftains', () => {
  it.each([11, 23, 37])('play 60 years without errors and actually do things (seed %i)', (seed) => {
    const s = game(0, seed);
    const start = Date.now();
    simulate(s, 60);
    expect(Date.now() - start).toBeLessThan(15000);
    const battles = s.players.reduce((n, p) => n + p.stats.battlesWon, 0);
    const raids = s.players.reduce((n, p) => n + p.stats.raids, 0);
    const quests = s.players.reduce((n, p) => n + p.quest.completed.length, 0);
    expect(battles).toBeGreaterThan(5);
    expect(raids).toBeGreaterThan(3);
    expect(quests).toBeGreaterThan(2);
  }, 30000);
});

describe('diplomacy', () => {
  it('attacking a neutral chieftain’s settlement means war and costs honour', () => {
    const s = game(4);
    const a = s.armies.find((o) => o.owner === 0)!;
    const target = s.settlements.find((t) => t.id === s.players[1].capitalId)!;
    a.units.push(makeUnit(s, 'hero'), makeUnit(s, 'hero'), makeUnit(s, 'hero'));
    a.x = target.x - 1 >= 0 ? target.x - 1 : target.x + 1;
    a.y = target.y;
    a.moves = 10;
    attack(s, a.id, target.x, target.y);
    expect(relation(s, 0, 1)).toBe('war');
    expect(s.players[0].honour).toBe(35);
  });

  it('declared war first: no treachery penalty', () => {
    const s = game(4);
    declareWar(s, 0, 2);
    expect(s.players[0].honour).toBe(50);
    expect(relation(s, 2, 0)).toBe('war');
  });

  it('peace with a hostage between humans, then trade income', () => {
    const s = game(4);
    expect(propose(s, 0, 1, 'peace', true)).toMatch(/messenger/);
    const p = s.diplomacy.proposals[0];
    answerProposal(s, p.id, true);
    expect(relation(s, 0, 1)).toBe('peace');
    expect(s.players[0].sons).toBe(0);
    expect(s.diplomacy.hostages).toEqual([{ holder: 1, of: 0 }]);
    for (let i = 0; i < 3; i++) answerProposal(s, (propose(s, 0, 1, 'trade'), s.diplomacy.proposals[0].id), true);
    expect(s.diplomacy.trade[0][1]).toBe(3);
    expect(tradeIncome(s, 0)).toBeGreaterThan(0);
    // Breaking the peace by declaring war costs honour.
    declareWar(s, 0, 1);
    expect(s.players[0].honour).toBeLessThan(50);
    expect(s.diplomacy.trade[0][1]).toBe(0);
    // They may execute the son without shame, because 0 started the war.
    const honour1 = s.players[1].honour;
    executeHostage(s, 1, 0);
    expect(s.players[1].honour).toBe(honour1);
  });

  it('returning a hostage and giving a daughter please a computer chieftain', () => {
    const s = game(1);
    s.diplomacy.hostages.push({ holder: 0, of: 2 });
    returnHostage(s, 0, 2);
    expect(s.diplomacy.attitude[2][0]).toBe(20);
    const gold = s.players[2].gold;
    giftDaughter(s, 0, 2);
    expect(s.players[2].gold).toBe(gold + Math.floor(s.players[0].gold * 0.1));
    expect(s.diplomacy.attitude[2][0]).toBe(40);
    // Well-liked now: peace is accepted at once.
    expect(propose(s, 0, 2, 'peace')).toMatch(/accepts/);
  });
});
