import { describe, expect, it } from 'vitest';
import '../mods';
import { QUESTS } from '../content/quests';
import { CLASSIC_TASKS } from '../content/classicQuests';
import { nameOf, TRAITS, UNITS } from '../data/units';
import { UNIT_ABOUT } from '../data/unitAbout';
import { applyVictory, HIRE_MOST, HIRE_PRICE, priceOf, recruit } from './actions';
import { autoResolve, createBattle } from './battle';
import { build, cannotBuild, garrisonOf } from './building';
import { newGame } from './newGame';
import { migrate } from '../save/storage';
import { checkQuest, chooseQuest, progress, objectiveOf } from './quests';
import { sizeOf } from './settlement';
import type { Difficulty, GameState, Rules, UnitType } from './types';
import { drawOf } from './volunteers';
import { makeUnit, newId, settlementById } from './world';

const game = (rules: Rules = 'extended', difficulty: Difficulty = 'normal', seed = 5) =>
  newGame({ mapSize: 'small', seed, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty, rules });
const capital = (s: GameState, p = 0) => settlementById(s, s.players[p].capitalId)!;

describe('great places brought low, in Classic', () => {
  it('are asked for later and larger, and by every people', () => {
    for (const path of ['aesir', 'vanir', 'jotnar', 'dvergar']) {
      const own = QUESTS.filter((q) => q.path === path && CLASSIC_TASKS[q.id]).sort((a, b) => a.tier - b.tier);
      expect(own.length, path).toBeGreaterThanOrEqual(3);
      const sizes = own.map((q) => { const o = CLASSIC_TASKS[q.id]; return o.type === 'conquer' ? o.families : 0; });
      expect(sizes, path).toEqual([...sizes].sort((a, b) => a - b));
    }
    for (const id of Object.keys(CLASSIC_TASKS)) expect(QUESTS.some((q) => q.id === id), id).toBe(true);
  });

  it('are there to be found, count once each, and a raid is not enough', () => {
    const s = game('core'), me = s.players.findIndex((p) => p.path === 'aesir'), p = s.players[me], q = QUESTS.find((o) => o.id === 'aesir.tyr')!;
    s.current = me;
    p.quest.completed = QUESTS.filter((o) => o.path === q.path && o.tier < q.tier).map((o) => o.id);
    expect(chooseQuest(s, me, q.id)).toBeNull();
    const great = s.settlements.filter((t) => t.owner !== me && !t.monastery && t.pop >= 50);
    expect(great.length).toBeGreaterThanOrEqual(3);
    const done = () => progress(s, me, objectiveOf(s, p, q)).value;
    const strike = (st: (typeof great)[0], choice: 'raid' | 'sack' | 'burn') => {
      const a = { id: newId(s), owner: me, x: st.x, y: st.y, units: [makeUnit(s, 'swordsman')], ship: false, moves: 9 };
      s.armies.push(a); st.militia = []; applyVictory(s, a.id, st.id, choice);
    };
    const [a, b] = great, small = s.settlements.find((t) => t.owner === null && !t.monastery && t.pop > 0 && t.pop < 50)!;
    strike(a, 'raid'); expect(done()).toBe(0);
    strike(small, 'sack'); expect(done()).toBe(0);
    strike(a, 'sack'); expect(done()).toBe(1);
    a.pop = 80; strike(a, 'sack'); expect(done()).toBe(1);
    expect(checkQuest(s, me)).toBeFalsy();
    strike(b, 'burn'); expect(done()).toBe(2);
    expect(checkQuest(s, me)?.id).toBe(q.id);
  });
});

describe('strength of places', () => {
  it('grows with the level of difficulty', () => {
    const small = (['easy', 'normal', 'hard'] as const).map((d) => garrisonOf(game('extended', d), { level: 3, owner: null }));
    expect(small).toEqual([...small].sort((a, b) => a - b));
    expect(small[0]).toBeLessThan(small[2]);
    expect(garrisonOf(game('extended', 'easy'), { level: 3, owner: 0 })).toBe(12);
  });

  it('the new buildings need a town, and the yard draws more volunteers', () => {
    const s = game(), st = capital(s);
    s.players[0].gold = 5000; st.pop = 10;
    expect(cannotBuild(s, 0, st, 'musterYard')).toMatch(/too small/);
    st.pop = 40;
    expect(sizeOf(st.pop)).toBeGreaterThanOrEqual(3);
    const before = drawOf(s, 0);
    expect(build(s, 0, st.id, 'musterYard')).toBeNull();
    expect(drawOf(s, 0)).toBeGreaterThan(before);
    expect(cannotBuild(s, 0, st, 'highWalls')).toMatch(/Needs/);
    st.built.push('palisade', 'stoneWalls');
    expect(build(s, 0, st.id, 'highWalls')).toBeNull();
  });
});

describe('swords for hire', () => {
  it('come when nobody is waiting, at double the price, a few a month, and no heroes', () => {
    const s = game(), p = s.players[0];
    p.gold = 5000; p.volunteers = { swordsman: 1 };
    expect(priceOf(s, 0, 'swordsman')).toEqual({ cost: UNITS.swordsman.cost, hired: false });
    expect(recruit(s, 0, 'swordsman')).toBeNull();
    for (let k = 0; k < HIRE_MOST; k++) expect(recruit(s, 0, 'swordsman')).toBeNull();
    expect(p.gold).toBe(5000 - UNITS.swordsman.cost * (1 + HIRE_MOST * HIRE_PRICE));
    expect(recruit(s, 0, 'archer')).toMatch(/hire/);
    expect(p.volunteers.swordsman).toBe(0);
    s.turn++;
    expect(recruit(s, 0, 'archer')).toBeNull();
    for (const t of ['hero', 'elfLord', 'jotun', 'thane'] as UnitType[]) expect(priceOf(s, 0, t).hired).toBe(false);
  });
});

describe('what warriors are', () => {
  it('is told for every one of them', () => {
    for (const [t, d] of Object.entries(UNITS)) {
      expect(UNIT_ABOUT[t as UnitType], t).toMatch(/\.$/);
      expect(d.armour ?? 0).toBeLessThanOrEqual(3);
      for (const k of d.traits ?? []) expect(TRAITS[k], k).toBeTruthy();
    }
  });
  it('the dwarves’ man with the axe is an axeman', () => {
    expect(nameOf('swordsman', 'dvergar')).toBe('Axeman');
    expect(nameOf('swordsman', 'dvergar', 2)).toBe('Axemen');
    expect(nameOf('swordsman', 'aesir')).toBe('Swordsman');
    expect(nameOf('archer', 'dvergar')).toBe('Archer');
  });
  it('matters in the extended rules only: bowmen do worse hand to hand', () => {
    const wins = (rules: Rules) => {
      const s = game(rules); let n = 0;
      for (let k = 0; k < 120; k++) {
        const b = createBattle(s, Array.from({ length: 4 }, () => makeUnit(s, 'swordsman')), Array.from({ length: 4 }, () => makeUnit(s, 'archer')), { terrain: 'grass', wall: 0, humanSide: null, gates: rules === 'core' ? false : undefined });
        autoResolve(b, s);
        if (b.winner === 0) n++;
      }
      return n;
    };
    expect(wins('extended')).toBeGreaterThan(wins('core'));
  });
});

describe('a game saved before 0.40', () => {
  it('finds its quests again under the gods who took them over, and Classic keeps the task in hand', () => {
    const old = (rules: Rules, mod: string | undefined, active: string, completed: string[]) => {
      const s = structuredClone(newGame({ mapSize: 'small', seed: 5, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules, ...(mod && { mod }) })) as GameState;
      s.saveVersion = 19;
      Object.assign(s.players[0].quest, { active, completed });
      return migrate(s).players[0].quest;
    };
    expect(old('extended', 'britain', 'aesir.gwalchmai', ['aesir.elen', 'aesir.cei'])).toMatchObject({ active: 'aesir.cuchulainn', completed: ['aesir.weland', 'aesir.cei'] });
    expect(old('extended', 'arda', 'jotnar.bolg', ['jotnar.ulfang'])).toMatchObject({ active: 'jotnar.turin', completed: ['jotnar.nienna'] });
    expect(old('extended', 'britain', 'aesir.cei', []).plain).toBeUndefined();
    expect(old('core', undefined, 'aesir.tyr', []).plain).toBe(true);
  });
});
