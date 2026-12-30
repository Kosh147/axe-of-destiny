import { describe, expect, it } from 'vitest';
import { attack, endTurn } from './actions';
import { playAiTurn } from './ai';
import {
  answerProposal, declareWar, executeHostage, giftDaughter, propose, relation, returnHostage, tradeIncome,
} from './diplomacy';
import { newGame } from './newGame';
import type { GameState } from './types';
import { makeUnit } from './world';
import { demandTribute, strength } from './diplomacy';
import { idx } from './grid';
import { chooseQuest, questsForPath } from './quests';
import { warDesire, warMood } from './ai';

const game = (humans: number, seed = 11): GameState =>
  newGame({ mapSize: 'small', seed, humans, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' });

/** Milliseconds of processor time: unlike the clock, it does not count what other programs take. */
const cpu = (): number => (globalThis as unknown as { process: { cpuUsage(): { user: number } } }).process.cpuUsage().user / 1000;

function simulate(s: GameState, years: number) {
  for (let i = 0; i < years * 4 && !s.over; i++) {
    playAiTurn(s);
    endTurn(s);
  }
}

describe('computer chieftains', () => {
  it.each([11, 23, 37])('play 60 years without errors and actually do things (seed %i)', (seed) => {
    const s = game(0, seed);
    const start = cpu();
    simulate(s, 60);
    expect(cpu() - start).toBeLessThan(15000);
    const battles = s.players.reduce((n, p) => n + p.stats.battlesWon, 0);
    const raids = s.players.reduce((n, p) => n + p.stats.raids, 0);
    const quests = s.players.reduce((n, p) => n + p.quest.completed.length, 0);
    expect(battles).toBeGreaterThan(5);
    expect(raids).toBeGreaterThan(3);
    expect(quests).toBeGreaterThan(2);
  }, 120000);
});

describe('rivals worth the name', () => {
  /** Two chieftains who know each other's lands. */
  const met = () => {
    const s = game(1);
    for (const p of s.players) p.explored.fill(1);
    s.turn = 40;
    return s;
  };

  it('grow, make war and please the gods within sixty months', () => {
    const totals = { quests: 0, wars: 0, towns: 0 };
    for (const seed of [3, 8]) {
      const s = game(0, seed);
      for (let i = 0; i < 240 && !s.over; i++) {
        const before = s.players.map((_, a) => s.players.map((_, b) => relation(s, a, b)));
        playAiTurn(s);
        for (let b = 0; b < 4; b++) if (before[s.current][b] !== 'war' && relation(s, s.current, b) === 'war') totals.wars++;
        endTurn(s);
      }
      totals.quests += Math.max(...s.players.map((p) => p.quest.completed.length));
      totals.towns += s.settlements.filter((t) => t.owner !== null).length;
    }
    expect(totals.quests).toBeGreaterThanOrEqual(12);
    expect(totals.wars).toBeGreaterThan(0);
    expect(totals.towns).toBeGreaterThan(16);
  }, 60000);

  it('want war more with a slighted neighbour than with a friend', () => {
    const s = met();
    s.diplomacy.attitude[2][0] = 60;
    const calm = warDesire(s, 2, 0).want;
    s.diplomacy.attitude[2][0] = -60;
    expect(warDesire(s, 2, 0).want).toBeGreaterThan(calm + 40);
    expect(warDesire(s, 2, 0).why).toBe('grudge');
    // A chieftain whose lands nobody has seen is left alone.
    s.players[2].explored = s.players[2].explored.map((_, i) => (s.settlements.some((t) => t.owner === 0 && idx(s, t.x, t.y) === i) ? 0 : 1));
    expect(warDesire(s, 2, 0).want).toBe(0);
  });

  it('turn against the one whom the gods have set the last task', () => {
    const s = met();
    const before = warDesire(s, 1, 0).want;
    const last = questsForPath(s.players[0]).find((q) => q.final)!;
    s.players[0].quest.completed = questsForPath(s.players[0]).filter((q) => !q.final).map((q) => q.id);
    expect(chooseQuest(s, 0, last.id)).toBeNull();
    expect(warDesire(s, 1, 0).want).toBeGreaterThan(before + 30);
    expect(s.reports[1].some((m) => /the last task of all/.test(m))).toBe(true);
  });

  it('keep the peace for a year when tribute is paid, and remember a refusal', () => {
    const s = met();
    s.players[3].mind = { restedSince: 0, asked: {}, refused: {}, truce: {}, idle: 0 };
    s.players[0].gold = 500;
    demandTribute(s, 3, 0);
    const p = s.diplomacy.proposals[0];
    expect(p.amount).toBe(100);
    answerProposal(s, p.id, true);
    expect(s.players[0].gold).toBe(400);
    expect(warMood(s, 3, 0)).toBe('truce');
    const want = warDesire(s, 3, 0).want;
    demandTribute(s, 3, 0);
    answerProposal(s, s.diplomacy.proposals[0].id, false);
    expect(s.players[0].gold).toBe(400);
    expect(warDesire(s, 3, 0).want).toBeGreaterThan(want);
    expect(strength(s, 3)).toBeGreaterThan(0);
  });
});

describe('treasures on the ground', () => {
  it('are fetched by a band with someone who can bear them', () => {
    let took = 0;
    for (const seed of [11, 12, 13, 14]) {
      const s = game(0, seed), hall = s.settlements.find((t) => t.id === s.players[0].capitalId)!;
      const free = (x: number, y: number) => ['grass', 'hills', 'forest'].includes(s.terrain[idx(s, x, y)]) && !s.lairs.some((l) => l.x === x && l.y === y) && !s.settlements.some((t) => Math.max(Math.abs(t.x - x), Math.abs(t.y - y)) < 2);
      const spots = [...Array(s.terrain.length).keys()].map((i) => ({ x: i % s.width, y: Math.floor(i / s.width) })).filter((q) => free(q.x, q.y));
      const near = spots.map((q) => ({ ...q, d: Math.max(Math.abs(q.x - hall.x), Math.abs(q.y - hall.y)) })).filter((q) => q.d >= 3).sort((a, b) => a.d - b.d)[0];
      const hero = makeUnit(s, 'hero');
      s.armies = [{ id: 9001, owner: 0, x: hall.x, y: hall.y, units: [hero, ...Array.from({ length: 6 }, () => makeUnit(s, 'swordsman'))], ship: false, moves: 6 }];
      s.players[0].explored.fill(1);
      s.items = [{ id: 9002, name: 'Lost sword', slot: 'weapon', melee: 2, artefact: true, holder: null, x: near.x, y: near.y }];
      for (let k = 0; k < 6 && s.items[0].holder === null; k++) { playAiTurn(s); do endTurn(s); while (s.current !== 0 && !s.over); }
      if (s.items[0].holder !== null) took++;
    }
    expect(took).toBeGreaterThanOrEqual(3);
  }, 60000);
});

describe('diplomacy', () => {
  it('attacking a neutral chieftain’s settlement means war and costs glory', () => {
    const s = game(4);
    const a = s.armies.find((o) => o.owner === 0)!;
    const target = s.settlements.find((t) => t.id === s.players[1].capitalId)!;
    a.units.push(makeUnit(s, 'hero'), makeUnit(s, 'hero'), makeUnit(s, 'hero'));
    a.x = target.x - 1 >= 0 ? target.x - 1 : target.x + 1;
    a.y = target.y;
    a.moves = 10;
    attack(s, a.id, target.x, target.y);
    expect(relation(s, 0, 1)).toBe('war');
    expect(s.players[0].glory).toBeLessThanOrEqual(35);
  });

  it('declared war first: no treachery penalty', () => {
    const s = game(4);
    declareWar(s, 0, 2);
    expect(s.players[0].glory).toBe(50);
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
    expect(s.players[0].glory).toBeLessThan(50);
    expect(s.diplomacy.trade[0][1]).toBe(0);
    // They may execute the son without shame, because 0 started the war.
    const honour1 = s.players[1].glory;
    executeHostage(s, 1, 0);
    expect(s.players[1].glory).toBe(honour1);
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
