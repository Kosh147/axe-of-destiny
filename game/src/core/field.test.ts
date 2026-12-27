import { describe, expect, it } from 'vitest';
import { act, createBattle, inCover, legalMoves, onHigh, unitById } from './battle';
import { BH, BW } from './battleSize';
import { crossable, layField } from './field';
import { applyVictory, attack, castleTrophies, endTurn, finishAttack } from './actions';
import { neighbors } from './grid';
import { newGame } from './newGame';
import { describeObjective, progress } from './quests';
import { QUESTS } from '../content/quests';
import type { Army, GameState, TerrainId, UnitType } from './types';
import { besieged, makeUnit, newId, settlementAt } from './world';

const game = (rules: 'core' | 'extended' = 'extended') => newGame({ mapSize: 'small', seed: 5, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules });
const band = (s: GameState, owner: number, x: number, y: number, types: UnitType[]): Army => {
  const a: Army = { id: newId(s), owner, x, y, units: types.map((t) => makeUnit(s, t)), ship: false, moves: 10 };
  s.armies.push(a);
  return a;
};
/** Dice for the fields alone. */
const mulberry = (a: number) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const LANDS: TerrainId[] = ['grass', 'forest', 'hills', 'mountains', 'tundra'];

describe('battlefields', () => {
  it('can always be crossed, leave both lines free, and differ from land to land', () => {
    const r = mulberry(7);
    for (const terrain of LANDS) for (const river of [false, true]) for (const walled of [false, true]) for (let k = 0; k < 60; k++) {
      const f = layField(r, { terrain, river, walled, road: true, footing: true });
      expect(crossable(f), terrain).toBe(true);
      for (const i of [...f.obstacles, ...f.water, ...f.high, ...f.cover]) {
        expect(i % BW).toBeGreaterThanOrEqual(3);
        expect(i % BW).toBeLessThanOrEqual(7);
        expect(Math.floor(i / BW)).toBeLessThan(BH);
      }
      // Nothing stands in a ford.
      expect(f.fords.some((i) => f.obstacles.includes(i) || f.cover.includes(i)), terrain).toBe(false);
      if (walled) expect(f.water.length + f.cliffs.length).toBe(0);
      else if (river) expect(f.water.length, terrain).toBeGreaterThan(0);
    }
    const of = (t: TerrainId, footing = true) => layField(mulberry(3), { terrain: t, walled: false, footing });
    expect(of('mountains').cliffs.length).toBeGreaterThan(5);
    expect(of('hills').high.length).toBeGreaterThan(3);
    expect(of('tundra').water.length).toBeGreaterThan(2);
    expect(of('forest').obstacles.length).toBeGreaterThan(of('grass').obstacles.length);
    // Classic knows no high ground and no cover.
    for (const t of LANDS) expect(of(t, false).high.length + of(t, false).cover.length).toBe(0);
  });

  it('nobody wades through a stream, and height and cover count', () => {
    const s = game();
    const b = createBattle(s, [makeUnit(s, 'swordsman')], [makeUnit(s, 'swordsman')], { terrain: 'grass', wall: 0, humanSide: 0 });
    const u = b.units.find((x) => x.side === 0)!, foe = b.units.find((x) => x.side === 1)!;
    [u.x, u.y, foe.x, foe.y] = [4, 4, 9, 4];
    b.obstacles = []; b.water = [4 * BW + 5]; b.high = [4 * BW + 4]; b.cover = [4 * BW + 9];
    expect(legalMoves(b, u).some((m) => m.x === 5 && m.y === 4)).toBe(false);
    expect(legalMoves(b, u).some((m) => m.x === 5 && m.y === 5)).toBe(true);
    expect([onHigh(b, u), inCover(b, u), inCover(b, foe)]).toEqual([true, false, true]);
    // Shots from height into the open, against shots from below into cover.
    const rate = (high: boolean, cover: boolean) => {
      let hit = 0;
      for (let k = 0; k < 1500; k++) {
        const c = createBattle(s, [makeUnit(s, 'archer')], [makeUnit(s, 'troll')], { terrain: 'grass', wall: 0, humanSide: 0 });
        const [a, t] = [c.units.find((x) => x.side === 0)!, c.units.find((x) => x.side === 1)!];
        [a.x, a.y, t.x, t.y] = [4, 4, 7, 4];
        c.high = high ? [4 * BW + 4] : []; c.cover = cover ? [4 * BW + 7] : [];
        c.side = 0; c.activeId = a.id; a.state = 'ready';
        if (act(c, s, { kind: 'shoot', target: t.id })!.some((e) => e.t === 'hit')) hit++;
      }
      return hit / 1500;
    };
    expect(rate(true, false)).toBeGreaterThan(rate(false, true) + 0.1);
    expect(unitById(b, u.id)).toBe(u);
  });
});

describe('sieges', () => {
  /** A strong town of player 1's, and two squares beside it. */
  const siege = () => {
    const s = game();
    const st = s.settlements.find((t) => t.owner === null && !t.monastery && t.pop > 0 && !s.castles.some((c) => c.x === t.x && c.y === t.y)
      && [...neighbors(s, t.x, t.y)].filter((n) => s.terrain[n.y * s.width + n.x] !== 'ocean' && !settlementAt(s, n.x, n.y)).length >= 2)!;
    s.armies = [];
    s.castles = [];
    s.lairs = [];
    st.pop = 60;
    st.built = ['palisade'];
    st.militia = Array.from({ length: 6 }, () => makeUnit(s, 'housecarl'));
    const near = [...neighbors(s, st.x, st.y)].filter((n) => s.terrain[n.y * s.width + n.x] !== 'ocean' && !settlementAt(s, n.x, n.y));
    return { s, st, near };
  };
  /** An assault beaten off, with this much done. */
  const beaten = (s: GameState, a: Army, st: { x: number; y: number; militia: { id: number }[] }, dead: number, gateHp: number[]) =>
    finishAttack(s, a.id, st.x, st.y, {
      attackerWon: false, rounds: 9, attackerLosses: {}, defenderLosses: {}, gateHp,
      survivors: new Set([...a.units.slice(0, 1).map((u) => u.id), ...st.militia.slice(dead).map((u) => u.id)]),
      wounds: new Map(st.militia.map((u) => [u.id, 2])),
    });

  it('keep the garrison worn and the gates broken while the attackers camp there, and end when they leave', () => {
    const { s, st, near } = siege();
    const first = band(s, 0, near[0].x, near[0].y, ['swordsman', 'swordsman']);
    const second = band(s, 0, near[1].x, near[1].y, ['swordsman', 'swordsman']);
    beaten(s, first, st, 3, [0, 0]);
    expect(st.militia).toHaveLength(3);
    expect(besieged(s, st)).toBe(true);
    for (let k = 0; k < 4; k++) endTurn(s);
    expect(st.militia).toHaveLength(3);
    expect(st.militia.every((u) => u.wounds === 2)).toBe(true);
    expect(st.assault?.gateHp).toEqual([0, 0]);
    s.armies = s.armies.filter((a) => a !== first && a !== second);
    for (let k = 0; k < 4; k++) endTurn(s);
    expect(st.assault).toBeUndefined();
    expect(st.militia.length).toBeGreaterThan(3);
    expect(st.militia.some((u) => u.wounds)).toBe(false);
  });

  it('let two groups take what one cannot', () => {
    let one = 0, two = 0;
    for (let k = 0; k < 12; k++) {
      const { s, st, near } = siege();
      s.rng = 1000 + k * 7919;
      const mk = (i: number) => band(s, 0, near[i].x, near[i].y, ['swordsman', 'swordsman', 'swordsman', 'swordsman', 'archer', 'archer']);
      const a = mk(0), b = mk(1);
      if (attack(s, a.id, st.x, st.y).won) { one++; two++; } else if (attack(s, b.id, st.x, st.y).won) two++;
    }
    expect(two).toBeGreaterThan(one);
  });
});

describe('spoils', () => {
  it('a castle taken pays for its level and for the arms of its men', () => {
    const s = game(), c = s.castles.find((x) => x.owner === null)!;
    c.garrison = c.garrison.slice(0, 2);
    const worth = castleTrophies(c);
    expect(worth).toBe(75 * c.level + 24);
    const n = [...neighbors(s, c.x, c.y)].find((q) => s.terrain[q.y * s.width + q.x] !== 'ocean')!;
    s.armies = [];
    const a = band(s, 0, n.x, n.y, Array(8).fill('fireGiant'));
    const gold = s.players[0].gold;
    const out = attack(s, a.id, c.x, c.y);
    expect([out.won, out.trophies, s.players[0].gold - gold]).toEqual([true, worth, worth]);
  });

  it('Loki takes a capital, or four greater places of rivals, each of them once', () => {
    const s = game(), q = QUESTS.find((x) => x.id === 'aesir.loki')!, me = s.players.findIndex((p) => p.path === 'aesir'), foe = (me + 1) % 4;
    s.settings.difficulty = 'hard';
    s.players[me].quest.baseline = { ...s.players[me].stats };
    expect(progress(s, me, q.objective)).toEqual({ value: 0, target: 4 });
    expect(describeObjective(q.objective)).toMatch(/capital, or 4 of their settlements with 25 families or more/);
    const st = s.settlements.find((t) => t.owner === null && t.pop > 0 && !t.monastery)!;
    st.owner = foe;
    const a = band(s, me, st.x, st.y, ['swordsman', 'swordsman', 'swordsman']);
    applyVictory(s, a.id, st.id, 'raid');
    expect(progress(s, me, q.objective).value).toBe(0);
    // A hamlet does not amuse him.
    st.pop = 12;
    applyVictory(s, a.id, st.id, 'sack');
    expect(progress(s, me, q.objective).value).toBe(0);
    for (let i = 0; i < 2; i++) { st.owner = foe; st.pop = 60; applyVictory(s, a.id, st.id, 'sack'); }
    expect(progress(s, me, q.objective)).toEqual({ value: 1, target: 4 });
    const seat = s.settlements.find((t) => t.id === s.players[foe].capitalId)!;
    applyVictory(s, a.id, seat.id, 'sack');
    expect(progress(s, me, q.objective)).toEqual({ value: 1, target: 1 });
  });
});
