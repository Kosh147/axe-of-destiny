import { describe, expect, it } from 'vitest';
import { attack, incomeOf, moveArmy, splitArmy, taxOf } from './actions';
import { idx } from './grid';
import { findPath } from './path';
import { linkedTowns } from './links';
import { newGame } from './newGame';
import { gainVolunteers, hallRoom, victoryDraws } from './volunteers';
import { makeUnit, newId, refreshMoves, stepCost } from './world';
import { HERO_OF_PATH } from '../data/units';
import type { Army, GameState, Rules, UnitType } from './types';

const game = (rules: Rules = 'extended', seed = 5) => newGame({ mapSize: 'small', seed, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules });
const waiting = (s: GameState) => Object.values(s.players[0].volunteers).reduce((n, k) => n + k!, 0);
const capital = (s: GameState) => s.settlements.find((t) => t.id === s.players[0].capitalId)!;

describe('volunteers', () => {
  it('are as many as the families can send', () => {
    const after = (pop: number, months: number) => {
      let n = 0;
      for (let seed = 1; seed <= 12; seed++) {
        const s = game('core', seed);
        s.players[0].volunteers = {}; capital(s).pop = pop;
        for (let k = 0; k < months; k++) gainVolunteers(s, 0);
        n += waiting(s);
        expect(waiting(s)).toBeLessThanOrEqual(hallRoom(s, 0) + 1);
      }
      return n / 12;
    };
    expect(after(200, 4)).toBeGreaterThan(after(20, 4) + 1.5);
    const s = game(); capital(s).pop = 20;
    expect(hallRoom(s, 0)).toBe(3);
  });

  it('come after a victory, now and then', () => {
    const s = game(); s.players[0].volunteers = {};
    for (let k = 0; k < 40; k++) victoryDraws(s, 0, 1);
    expect(waiting(s)).toBe(0);
    for (let k = 0; k < 4; k++) victoryDraws(s, 0, 5);
    expect(waiting(s)).toBeGreaterThan(0);
  });

  it('bring a hero the month after one has fallen, and seldom otherwise', () => {
    const s = game(), hero = HERO_OF_PATH[s.players[0].path], army = s.armies.find((a) => a.owner === 0)!;
    let came = 0;
    for (let k = 0; k < 60; k++) { gainVolunteers(s, 0); came += s.players[0].volunteers[hero] ?? 0; s.players[0].volunteers[hero] = 0; }
    expect(came).toBeLessThan(8);
    army.units = army.units.filter((u) => u.type !== hero);
    gainVolunteers(s, 0);
    expect(s.players[0].volunteers[hero]).toBe(1);
  });
});

describe('roads and streams', () => {
  /** A second village five steps from the capital, with open grass between. */
  function pair(rules: Rules) {
    const s = game(rules), cap = capital(s), dx = cap.x > s.width / 2 ? -1 : 1;
    s.settlements = [cap];
    s.roads.fill(0); s.rivers = s.rivers.map(() => 0);
    for (let k = 1; k <= 5; k++) { s.terrain[idx(s, cap.x + dx * k, cap.y)] = 'grass'; s.players[0].explored[idx(s, cap.x + dx * k, cap.y)] = 1; }
    const st = { ...cap, id: newId(s), name: 'Farvik', x: cap.x + dx * 5, pop: 20, militia: [], built: [], treasury: 60 };
    cap.treasury = 60;
    s.settlements.push(st);
    return { s, st, cap, dx };
  }
  it('join settlements to the capital, which pays, in Extended', () => {
    for (const rules of ['core', 'extended'] as const) {
      const { s, st, cap, dx } = pair(rules), before = incomeOf(s, 0).total, tax = taxOf(s, st);
      for (let k = 1; k <= 3; k++) s.roads[idx(s, cap.x + dx * k, cap.y)] = 1;
      expect(linkedTowns(s, 0).size).toBe(0);
      s.roads[idx(s, cap.x + dx * 4, cap.y)] = 1;
      const now = incomeOf(s, 0);
      if (rules === 'core') { expect(now.total).toBe(before); continue; }
      expect(taxOf(s, st)).toBeGreaterThanOrEqual(tax + 2);
      expect(now.total - before).toBe(now.roads);
      expect(now.roads).toBeLessThan(before * 0.6);
    }
  });
  it('a stream is walked like a road in Extended, and forded in Classic', () => {
    for (const rules of ['core', 'extended'] as const) {
      const { s, cap, dx } = pair(rules), a = s.armies.find((o) => o.owner === 0)!;
      a.ship = false;
      s.rivers = s.rivers.slice(); s.rivers[idx(s, cap.x + dx * 2, cap.y)] = 1;
      expect(stepCost(s, a, cap.x + dx * 2, cap.y)).toBe(rules === 'core' ? 3 : 1);
    }
  });
});

it('the ship goes with those who sail, if they are told to take it', () => {
  const s = game(), cap = capital(s);
  const a: Army = { id: newId(s), owner: 0, x: cap.x, y: cap.y, units: Array.from({ length: 8 }, () => makeUnit(s, 'swordsman')), ship: true, magic: 'storm', moves: 0 };
  refreshMoves(a); s.armies = [a];
  const id = splitArmy(s, a.id, a.units.slice(0, 7).map((u) => u.id), false, true), b = s.armies.find((o) => o.id === id)!;
  expect([b.units.length, b.ship, b.magic, a.units.length, a.ship, a.magic]).toEqual([7, true, 'storm', 1, false, undefined]);
});

it('treasures of a fallen hero lie where he fell, until another hero comes', () => {
  const s = game(), cap = capital(s), hero = HERO_OF_PATH[s.players[0].path];
  s.settlements = [cap]; s.lairs = []; s.castles = []; s.items = [];
  const dx = cap.x > s.width / 2 ? -1 : 1, at = { x: cap.x + dx * 2, y: cap.y }, foe = { x: cap.x + dx * 3, y: cap.y };
  for (let k = 1; k <= 4; k++) s.terrain[idx(s, cap.x + dx * k, cap.y)] = 'grass';
  const put = (owner: number, p: { x: number; y: number }, types: UnitType[]) => {
    const a: Army = { id: newId(s), owner, ...p, units: types.map((t) => makeUnit(s, t)), ship: false, moves: 0 };
    refreshMoves(a); s.armies.push(a); return a;
  };
  s.armies = [];
  const a = put(0, at, [hero]);
  put(1, foe, Array(8).fill('fireGiant'));
  s.items.push({ id: newId(s), name: 'Gram', slot: 'weapon', melee: 2, holder: a.units[0].id, x: 0, y: 0 } as GameState['items'][number]);
  const out = attack(s, a.id, foe.x, foe.y);
  expect([out.won, out.relics]).toEqual([false, ['Gram']]);
  expect(s.items[0]).toMatchObject({ holder: null, ...at });
  s.armies = s.armies.filter((o) => o.owner !== 1);
  const b = put(0, { x: cap.x + dx, y: cap.y }, [hero]);
  moveArmy(s, b.id, findPath(s, b, at.x, at.y)!);
  expect(s.items[0].holder).toBe(b.units[0].id);
});
