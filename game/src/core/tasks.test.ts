import { describe, expect, it } from 'vitest';
import '../mods';
import { QUESTS, type Objective } from '../content/quests';
import { CLASSIC_TALES, CLASSIC_TASKS } from '../content/classicQuests';
import { RIDDLES } from '../content/tasks';
import { finishAttack } from './actions';
import { giftGold } from './diplomacy';
import { idx } from './grid';
import { BASE, useMod } from './mods';
import { newGame } from './newGame';
import { activeTask, checkQuest, chooseQuest, describeObjective, goalOf, objectiveOf, progress, taleOf, taskOf } from './quests';
import { answerRiddle, braveDeeds, giveTreasure, riddleNow, throwFeast, treasuresOf } from './tasks';
import type { GameState, PathId, UnitType } from './types';
import { makeUnit, newId, settlementById } from './world';

function game(path: PathId, seed = 5): { s: GameState; me: number } {
  const s = newGame({ mapSize: 'small', seed, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty: 'hard', rules: 'extended' });
  return { s, me: s.players.findIndex((p) => p.path === path) };
}
/** Take a quest as if all before it were done. */
function take(id: string, seed = 5) {
  const q = QUESTS.find((o) => o.id === id)!, { s, me } = game(q.path, seed), p = s.players[me];
  p.quest.completed = QUESTS.filter((o) => o.path === q.path && o.tier < q.tier).map((o) => o.id);
  expect(chooseQuest(s, me, id)).toBeNull();
  const month = () => { s.turn++; return checkQuest(s, me)?.id; };
  return { s, me, p, q, month, done: () => progress(s, me, activeTask(s, p)!).value };
}
const band = (s: GameState, owner: number, x: number, y: number, types: UnitType[]) => {
  const a = { id: newId(s), owner, x, y, units: types.map((t) => makeUnit(s, t)), ship: false, moves: 9 };
  s.armies.push(a);
  return a;
};
const kindOf = (o: Objective) => (o.type === 'stat' ? o.stat : o.type);

describe('the tasks of the gods', () => {
  it('are of many kinds: no people is asked for the same thing more than twice', () => {
    for (const path of ['aesir', 'vanir', 'jotnar', 'dvergar']) {
      const kinds = QUESTS.filter((q) => q.path === path).map((q) => kindOf(q.objective));
      const most = Math.max(...kinds.map((k) => kinds.filter((o) => o === k).length));
      expect(most, path).toBeLessThanOrEqual(2);
      expect(new Set(kinds).size, path).toBeGreaterThanOrEqual(16);
    }
  });
  it('are plainer for computer chieftains, and for quests taken before', () => {
    const { s, p, q } = take('jotnar.loki');
    expect(kindOf(activeTask(s, p)!)).toBe('poorMonths');
    p.quest.plain = true;
    expect(kindOf(activeTask(s, p)!)).toBe('explored');
    const ai = { ...s.players[0], kind: 'ai' as const };
    expect(objectiveOf(s, ai, q).type).toBe('explored');
    for (const o of QUESTS) if (o.plain) expect(kindOf(o.plain)).not.toBe(kindOf(o.objective));
  });
  it('are the old ones in Classic, with their old tales', () => {
    const s = newGame({ mapSize: 'small', seed: 5, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty: 'hard', rules: 'core' });
    expect(Object.keys(CLASSIC_TALES).sort()).toEqual([...new Set([...QUESTS.filter((q) => q.plain).map((q) => q.id), ...Object.keys(CLASSIC_TASKS)])].sort());
    for (const q of QUESTS) {
      const p = s.players.find((o) => o.path === q.path)!;
      expect(objectiveOf(s, p, q)).toBe(CLASSIC_TASKS[q.id] ?? q.plain ?? q.objective);
      // A computer chieftain is asked for the simpler thing.
      expect(objectiveOf(s, { ...p, kind: 'ai' }, q)).toBe(q.plain ?? q.objective);
      expect(taleOf(s, q)).toBe(CLASSIC_TALES[q.id] ?? q);
      if (q.plain && !CLASSIC_TASKS[q.id]) expect(taskOf(s, p.id, q), q.id).toBe(describeObjective({ ...q.plain, ...(goalOf(s, p.id, q) && ('count' in q.plain ? { count: goalOf(s, p.id, q) } : { percent: goalOf(s, p.id, q) })) } as Objective));
    }
    expect(taleOf(game('aesir').s, QUESTS.find((q) => q.id === 'aesir.bragi')!).text).toMatch(/feast/);
  });
  it('are the same in every game', () => {
    const bones = () => QUESTS.map((q) => JSON.stringify([q.path, q.tier, q.objective, q.plain]));
    useMod(BASE);
    const mine = bones();
    for (const m of ['slavic', 'arda', 'britain']) { useMod(m); expect(bones()).toEqual(mine); }
    useMod(BASE);
  });
  it('can all be put into words', () => {
    for (const q of QUESTS) expect(describeObjective(q.objective), q.id).not.toMatch(/undefined|^\s|^\d|\s$/);
  });
});

describe('errands', () => {
  it('name one place after another, and count when somebody comes near', () => {
    const { s, me, p, month, done } = take('dvergar.four');
    for (let k = 0; k < 5; k++) {
      const m = p.quest.mark!;
      expect(s.settlements.some((t) => t.x === m.x && t.y === m.y && t.owner !== me)).toBe(true);
      expect(p.explored[idx(s, m.x, m.y)]).toBe(1);
      const before = done();
      expect(month()).toBeUndefined();
      expect(done()).toBe(before);
      s.armies = s.armies.filter((a) => a.owner !== me);
      band(s, me, m.x + 1, m.y, ['swordsman']);
      const id = month();
      if (k === 4) expect(id).toBe('dvergar.four');
      else { expect(done()).toBe(before + 1); expect(p.quest.mark).not.toEqual(m); }
    }
    expect(p.quest.mark).toBeUndefined();
  });
});

describe('quiet and poor months', () => {
  it('quiet months must follow each other', () => {
    const { s, me, p, month, done } = take('vanir.nerthus');
    month(); month();
    expect(done()).toBe(2);
    p.quest.fought = true;
    month();
    expect(done()).toBe(0);
    for (let k = 0; k < 4; k++) expect(month()).toBeUndefined();
    expect(month()).toBe('vanir.nerthus');
    expect(s.players[me].quest.completed).toContain('vanir.nerthus');
  });
  it('an attack breaks the quiet, whoever wins', () => {
    const { s, me, p } = take('vanir.nerthus');
    const a = band(s, me, 10, 10, ['swordsman']), foe = band(s, (me + 1) % 4, 11, 10, ['archer']);
    finishAttack(s, a.id, 11, 10, { attackerWon: false, rounds: 1, survivors: new Set([foe.units[0].id]), attackerLosses: a.units, defenderLosses: [] } as never);
    expect(p.quest.fought).toBe(true);
  });
  it('poor months are those that end with an empty chest', () => {
    const { p, month, done } = take('jotnar.loki');
    p.gold = 400; month();
    expect(done()).toBe(0);
    p.gold = 30; month(); month();
    expect(done()).toBe(2);
  });
});

describe('feasts, gifts and treasures', () => {
  it('a feast needs guests, gold and a night’s sleep', () => {
    const { s, me, p, month } = take('dvergar.bragi'), hall = settlementById(s, p.capitalId)!;
    p.gold = 500;
    s.armies = s.armies.filter((a) => a.owner !== me);
    expect(throwFeast(s, me)).toMatch(/Only 0 warriors/);
    const a = band(s, me, hall.x, hall.y, Array(8).fill('swordsman'));
    expect(throwFeast(s, me)).toBeNull();
    expect([p.gold, a.moves]).toEqual([400, 0]);
    expect(throwFeast(s, me)).toMatch(/under the table/);
    expect(month()).toBeUndefined();
    expect(throwFeast(s, me)).toBeNull();
    expect(month()).toBe('dvergar.bragi');
  });
  it('gold given to rivals and treasures given to the god are counted', () => {
    const v = take('vanir.hnoss');
    v.p.gold = 300;
    expect(giftGold(v.s, v.me, (v.me + 1) % 4, 100)).toBeNull();
    expect(v.month()).toBe('vanir.hnoss');
    const j = take('jotnar.dvalin'), hall = settlementById(j.s, j.p.capitalId)!;
    j.s.items.push({ id: 7001, name: 'Spoon', slot: 'charm', artefact: true, holder: null, x: hall.x, y: hall.y });
    expect(treasuresOf(j.s, j.me).map((it) => it.id)).toContain(7001);
    expect(giveTreasure(j.s, (j.me + 1) % 4, 7001)).toMatch(/no such thing/);
    expect(giveTreasure(j.s, j.me, 7001)).toBeNull();
    expect(j.s.items.some((it) => it.id === 7001)).toBe(false);
    expect(j.month()).toBe('jotnar.dvalin');
  });
});

describe('riddles', () => {
  it('may be answered once a month, and the right answer is not always in the same place', () => {
    const { s, me, p, month, done } = take('jotnar.vafthrudnir'), places = new Set<number>(), told = new Set<string>();
    for (let k = 0; k < 5; k++) {
      const r = riddleNow(s, me)!;
      expect(riddleNow(s, me)).toEqual(r);
      expect(RIDDLES.find((x) => x.text === r.text)!.answers[0]).toBe(r.answers[r.right]);
      places.add(r.right); told.add(r.text);
      if (k === 1) { expect(answerRiddle(s, me, (r.right + 1) % 3)).toBe(false); expect(done()).toBe(1); s.turn++; k = 1; p.quest.riddleAt = -1; }
      const now = riddleNow(s, me)!;
      expect(answerRiddle(s, me, now.right)).toBe(true);
      expect(riddleNow(s, me)).toBeNull();
      const id = month();
      expect(id).toBe(k === 4 ? 'jotnar.vafthrudnir' : undefined);
    }
    expect(told.size).toBe(5);
    expect(places.size).toBeGreaterThan(1);
  });
});

describe('deeds of daring', () => {
  it('are told of by the odds, the losses and the company', () => {
    const { p } = take('aesir.tyr'), was = { ...p.stats };
    const gained = () => (['outnumbered', 'unscathed', 'loneHero'] as const).map((k) => p.stats[k] - was[k]);
    braveDeeds(p, 4, 4, 1, false);
    expect(gained()).toEqual([0, 0, 0]);
    braveDeeds(p, 4, 5, 1, false);
    expect(gained()).toEqual([1, 0, 0]);
    braveDeeds(p, 1, 3, 0, true);
    expect(gained()).toEqual([2, 1, 1]);
  });
});
