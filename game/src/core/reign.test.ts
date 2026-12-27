// 0.33: one glory, news with places, ships as prizes, the last quest, monasteries, and rivals watched at work.

import { describe, expect, it } from 'vitest';
import { QUESTS } from '../content/quests';
import { isRanged, seniorOf } from '../data/units';
import { newsHtml } from '../ui/newsView';
import { applyVictory, attack, finishAttack, prepareBattle } from './actions';
import { aiTurn, playAiTurn } from './ai';
import { autoResolve, battleResult } from './battle';
import { onAttack } from './diplomacy';
import { changeGlory, gloryDraw, ranAway, SHAME, shameOf, standingOf } from './glory';
import { newGame } from './newGame';
import { readReport, report } from './news';
import { progress } from './quests';
import type { GameState, UnitType } from './types';
import { makeUnit, settlementAt } from './world';
import { endTurn } from './actions';

const game = (humans = 1, seed = 4): GameState => newGame({ mapSize: 'small', humans, seed, names: ['A', 'Bjorn', 'Cnut', 'Dag'], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' });
const band = (s: GameState, id: number, owner: number, x: number, y: number, types: UnitType[], ship = false) => {
  const a = { id, owner, x, y, units: types.map((t) => makeUnit(s, t)), ship, moves: 12 };
  s.armies.push(a);
  return a;
};
const setRelation = (s: GameState, a: number, b: number, r: 'war' | 'peace') => { s.diplomacy.relations[a][b] = s.diplomacy.relations[b][a] = r; };
/** Two free tiles of grass side by side. */
const field = (s: GameState) => {
  for (let i = 0; i < s.terrain.length - 1; i++) {
    const x = i % s.width, y = Math.floor(i / s.width);
    if (x + 1 < s.width && [i, i + 1].every((k) => s.terrain[k] === 'grass') && !settlementAt(s, x, y) && !settlementAt(s, x + 1, y)
      && !s.lairs.some((l) => l.y === y && Math.abs(l.x - x) < 2) && !s.castles.some((l) => l.y === y && Math.abs(l.x - x) < 2)) return { x, y };
  }
  throw new Error('no field');
};

describe('glory', () => {
  it('is lost by flight, by ambush, and most of all by a broken oath', () => {
    const s = game(), p = s.players[0];
    expect(p.glory).toBe(50);
    expect(ranAway(s, 0)).toBe(SHAME.retreat);
    p.glory = 50;
    onAttack(s, 0, 1, 'army');
    expect(p.glory).toBe(50 - SHAME.ambush);
    p.glory = 50;
    setRelation(s, 0, 2, 'peace');
    onAttack(s, 0, 2, 'settlement');
    expect(p.glory).toBe(50 - SHAME.oathbreaking);
    p.glory = 50;
    setRelation(s, 0, 3, 'war');
    onAttack(s, 0, 3, 'settlement');
    expect(p.glory).toBe(50);
  });
  it('has more to lose the greater it is, draws warriors and earns trust', () => {
    const s = game(), p = s.players[0];
    p.glory = 400;
    expect(shameOf(p, 25)).toBe(100);
    changeGlory(s, 0, -25);
    expect(p.glory).toBe(300);
    p.glory = 5;
    const low = [gloryDraw(p), standingOf(p)];
    p.glory = 90;
    expect(gloryDraw(p)).toBeGreaterThan(low[0]);
    expect(standingOf(p)).toBeGreaterThan(low[1]);
  });
});

describe('news', () => {
  it('carry their place and read the same without it', () => {
    const s = game();
    report(s, 0, 'Something happened.', { x: 3, y: 4 });
    report(s, 0, 'Something else.');
    expect(s.reports[0].slice(-2).map(readReport)).toEqual([{ text: 'Something happened.', at: { x: 3, y: 4 } }, { text: 'Something else.' }]);
  });
  it('name the people of others and lead to known places only', () => {
    const s = game(), st = s.settlements.find((t) => t.owner === 1)!, i = st.y * s.width + st.x;
    s.players[0].explored[i] = 1;
    const line = [`Bjorn raided ${st.name}!\t@${st.x},${st.y}`];
    const html = newsHtml(s, 0, line);
    expect(html).toContain('(Vanir)');
    expect(html).toContain(`data-at="${st.x}:${st.y}"`);
    s.players[0].explored[i] = 0;
    expect(newsHtml(s, 0, line)).not.toContain('data-at');
    expect(newsHtml(s, 0, ['<b>x</b>'])).toContain('&lt;b&gt;');
  });
});

describe('ships', () => {
  it('go to whoever wins the battle', () => {
    const s = game(), f = field(s);
    s.armies = [];
    setRelation(s, 0, 1, 'war');
    const a = band(s, 901, 0, f.x, f.y, Array(8).fill('fireGiant'));
    band(s, 902, 1, f.x + 1, f.y, ['farmer'], true);
    const out = attack(s, a.id, f.x + 1, f.y);
    expect(out.won).toBe(true);
    const mine = s.armies.some((o) => o.owner === 0 && o.ship) || s.beached!.some((b) => b.owner === 0);
    expect(mine).toBe(true);
    expect(s.beached!.some((b) => b.owner === 1)).toBe(false);
  });
});

describe('quests', () => {
  it('end with the mastery of the world for every people', () => {
    const last = QUESTS.filter((q) => q.final);
    expect(last).toHaveLength(4);
    for (const q of last) expect(q.objective.type).toBe('dominion');
    const s = game(), o = last[0].objective, me = s.players.findIndex((p) => p.path === 'aesir');
    const half = progress(s, me, o);
    expect(half.value).toBeLessThan(half.target);
    const all = s.settlements.filter((t) => t.pop > 0 && !t.monastery);
    all.slice(0, Math.ceil(all.length * 0.67)).forEach((t) => { t.owner = me; });
    const done = progress(s, me, o);
    expect(done.value).toBeGreaterThanOrEqual(done.target);
  });
  it('ask for different monasteries, not the same one twice', () => {
    const q = QUESTS.find((x) => x.objective.type === 'stat' && x.objective.stat === 'monasteries')!;
    const s = game(), me = s.players.findIndex((p) => p.path === q.path), houses = s.settlements.filter((t) => t.monastery);
    s.players[me].quest.active = q.id;
    s.players[me].quest.baseline = { ...s.players[me].stats };
    s.players[me].quest.struck = [];
    const a = band(s, 903, me, houses[0].x, houses[0].y, ['swordsman', 'swordsman']);
    applyVictory(s, a.id, houses[0].id, 'raid');
    expect(progress(s, me, q.objective).value).toBe(1);
    applyVictory(s, a.id, houses[0].id, 'raid');
    expect(progress(s, me, q.objective).value).toBe(1);
    applyVictory(s, a.id, houses[1].id, 'raid');
    expect(progress(s, me, q.objective).value).toBe(2);
  });
});

describe('the turns of rivals', () => {
  it('are the same watched or not', () => {
    const a = game(0, 9), b = game(0, 9);
    for (let i = 0; i < 8; i++) {
      playAiTurn(a); endTurn(a);
      const turn = aiTurn(b);
      while (!turn.next().done);
      endTurn(b);
    }
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
  });
  it('let a player fight as the defender', () => {
    const s = game(), f = field(s);
    s.armies = [];
    setRelation(s, 0, 1, 'war');
    band(s, 904, 1, f.x, f.y, ['swordsman', 'swordsman']);
    band(s, 905, 0, f.x + 1, f.y, Array(6).fill('fireGiant'));
    const b = prepareBattle(s, 904, f.x + 1, f.y, 1);
    expect(b.humanSide).toBe(1);
    autoResolve(b, s);
    const out = finishAttack(s, 904, f.x + 1, f.y, battleResult(b));
    expect(out.won).toBe(false);
    expect(s.armies.some((o) => o.id === 905)).toBe(true);
  });
  it('bring bows as well as blades', () => {
    const s = game(0, 12);
    while (s.turn < 25) { playAiTurn(s); endTurn(s); }
    const all = s.armies.flatMap((a) => a.units), share = all.filter((u) => isRanged(u.type)).length / all.length;
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.65);
  }, 20000);
});

it('a hero leads the band before a common warrior', () => {
  const s = game();
  expect(seniorOf([makeUnit(s, 'swordsman'), makeUnit(s, 'hero'), makeUnit(s, 'archer')])!.type).toBe('hero');
});
