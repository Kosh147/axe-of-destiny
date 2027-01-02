import { describe, expect, it } from 'vitest';
import { act, aiStep, autoResolve, battleResult, createBattle, fighters, type BattleEvent, type BattleResult } from './battle';
import { attack, endTurn } from './actions';
import { tellOn } from './chains';
import { answerRoom, answerTale, chart, closedDen, enterDen, finishRoom, isDen, leaveDen, openRooms, prepareRoom, sendIn, takeHoard } from './dens';
import { makeLair, wildReturns } from './lairs';
import { newGame } from './newGame';
import { rand } from './rng';
import type { Army, GameState, Lair, LairKind, UnitType } from './types';
import { armyById, lairAt, makeUnit, newId } from './world';
import { CHAIN_STEPS } from '../content/chains';
import { DEN_TALES } from '../content/dens';

const game = (seed = 5) => newGame({ mapSize: 'small', seed, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' });

/** Fight against a master and two of its kind, and gather what happened. */
function fight(kind: LairKind, type: UnitType, seed: number, asleep = false) {
  const s = game(seed), foes = [makeUnit(s, type), makeUnit(s, type), { ...makeUnit(s, type), chief: kind }];
  const b = createBattle(s, Array.from({ length: 6 }, () => makeUnit(s, 'swordsman')), foes, { terrain: 'hills', wall: 0, humanSide: null, inside: 'den', den: kind, asleep });
  const first = b.units.find((u) => u.chief)!.state, ev: BattleEvent[] = [];
  for (let k = 0; k < 5000 && !b.over; k++) ev.push(...aiStep(b, s));
  return { b, ev, first };
}

describe('the masters of dens', () => {
  it('call the pack, or raise the dead, and no more often than they may', () => {
    for (const [kind, type, most] of [['wolves', 'wolf', 2], ['barrow', 'draugr', 1]] as const) {
      let came = 0;
      for (let seed = 1; seed <= 8; seed++) {
        const { b, ev } = fight(kind, type, seed), n = ev.filter((e) => e.t === 'arrive' && e.dark).length;
        expect(n).toBeLessThanOrEqual(most);
        expect(b.over).toBe(true);
        came += n;
      }
      expect(came).toBeGreaterThan(0);
    }
  });

  it('sleep for a while, if nobody has made a noise', () => {
    expect(fight('wyrm', 'wyrm', 3, true).first).toBe('done');
    expect(fight('wyrm', 'wyrm', 3).first).toBe('ready');
  });

  it('are stronger than their kind, and a shrine strengthens those who came', () => {
    const s = game(), plain = makeUnit(s, 'troll'), chief = { ...makeUnit(s, 'troll'), chief: 'trollDen' as const };
    const b = createBattle(s, [makeUnit(s, 'swordsman')], [plain, chief], { terrain: 'hills', wall: 0, humanSide: 0, bless: 'strong' });
    const [p, c] = [plain, chief].map((u) => b.units.find((o) => o.id === u.id)!);
    expect([c.st.melee - p.st.melee, c.hp - p.hp]).toEqual([1, 4]);
    const plainField = createBattle(s, [makeUnit(s, 'swordsman')], [plain], { terrain: 'hills', wall: 0, humanSide: 0 });
    expect(fighters(b, 0)[0].st.melee).toBe(fighters(plainField, 0)[0].st.melee + 1);
    expect(act(b, s, { kind: 'wait' })).not.toBeNull();
  });
});

const KINDS: LairKind[] = ['wolves', 'barrow', 'trollDen', 'wyrm'];
/** A band of eight before the only den in the world. */
function before(kind: LairKind, seed = 1, types: UnitType[] = ['hero', 'hero', 'berserker', 'berserker', 'berserker', 'elfArcher', 'elfArcher', 'healer']): { s: GameState; l: Lair; a: Army } {
  const s = game(1 + (seed % 5)), at = s.lairs[0];
  s.rng = seed * 7919;
  s.lairs = [];
  const l = makeLair(s, () => rand(s), kind, at.x, at.y);
  s.lairs.push(l);
  const a: Army = { id: newId(s), owner: 0, x: at.x, y: at.y + 1, units: types.map((t) => makeUnit(s, t)), ship: false, moves: 10 };
  s.armies = [a];
  return { s, l, a };
}
const walkover = (ids: number[]): BattleResult => ({ attackerWon: true, survivors: new Set(ids), rounds: 1, attackerLosses: {}, defenderLosses: {} });

describe('a den', () => {
  it('has a way from the mouth to every chamber, and everything it holds is in one of them', () => {
    for (const kind of KINDS) for (let seed = 1; seed <= 12; seed++) {
      const { s, l } = before(kind, seed), rooms = chart(s, l, 0), seen = new Set([0]);
      for (const i of seen) rooms[i].to.forEach((j) => seen.add(j));
      expect(seen.size).toBe(rooms.length);
      expect(rooms.reduce((n, r) => n + (r.gold ?? 0), 0)).toBe(l.gold);
      expect(rooms.flatMap((r) => r.foes ?? []).sort()).toEqual(l.units.map((u) => u.id).sort());
      expect(Math.max(...rooms.map((r) => r.foes?.length ?? 0))).toBeLessThanOrEqual(8);
      expect(l.units.filter((u) => u.chief)).toHaveLength(1);
      expect(rooms.filter((r) => r.prize)).toHaveLength(l.treasure ? 1 : 0);
      for (const r of rooms) expect(!!r.foes || !!r.tale || r.k === 'hoard' || r.k === 'quest').toBe(true);
      expect(chart(s, l, 0)).toBe(rooms);
    }
  });

  it('lets one band in a month, who can come out with what they carry', () => {
    const { s, l, a } = before('wolves'), gold = s.players[0].gold;
    expect(enterDen(s, a.id, l)).not.toBeNull();
    expect(a.moves).toBe(0);
    expect(openRooms(l.rooms!)).toEqual([0]);
    const first = l.rooms![0].gold!, out = finishRoom(s, l, 0, walkover(a.units.map((u) => u.id)));
    expect(out.won && !out.cleared).toBe(true);
    expect(s.players[0].gold).toBe(gold);
    expect(leaveDen(s, l)).toBe(first);
    expect(s.players[0].gold).toBe(gold + first);
    expect(closedDen(s, l)).not.toBeNull();
    expect(enterDen(s, a.id, l)).toBeNull();
    s.turn++;
    expect(enterDen(s, a.id, l)).not.toBeNull();
    expect(openRooms(l.rooms!)).not.toContain(0);
  });

  it('keeps what the fallen carried for whoever goes in next', () => {
    const { s, l, a } = before('wolves');
    s.items.push({ id: newId(s), name: 'Test Blade', slot: 'weapon', melee: 1, holder: a.units[0].id, x: 0, y: 0 });
    enterDen(s, a.id, l);
    l.visit!.gold = 50;
    const out = finishRoom(s, l, 0, { attackerWon: false, survivors: new Set(l.units.map((u) => u.id)), rounds: 3, attackerLosses: {}, defenderLosses: {} });
    expect([out.alive, s.armies.length, l.visit, l.rooms![0].purse]).toEqual([false, 0, undefined, 50]);
    const b: Army = { id: newId(s), owner: 0, x: l.x, y: l.y + 1, units: [makeUnit(s, 'hero')], ship: false, moves: 5 };
    s.armies.push(b);
    s.turn++;
    enterDen(s, b.id, l);
    const purse = l.rooms![0].gold! + 50;
    finishRoom(s, l, 0, walkover([b.units[0].id]));
    expect(l.visit!.gold).toBe(purse);
    expect(s.items.find((i) => i.name === 'Test Blade')!.holder).toBe(b.units[0].id);
  });

  it('is cleared when its master falls, and counts once', () => {
    const { s, l, a } = before('barrow'), p = s.players[0];
    enterDen(s, a.id, l);
    const at = l.rooms!.length - 1, under = l.rooms![at].gold!, gold = p.gold;
    const out = finishRoom(s, l, at, walkover(a.units.map((u) => u.id)));
    expect(out.cleared!.gold).toBe(under);
    expect([p.stats.lairsCleared, p.stats.battlesWon, lairAt(s, l.x, l.y), a.x, a.y]).toEqual([1, 1, undefined, l.x, l.y]);
    expect(p.gold).toBeGreaterThanOrEqual(gold + under);
  });

  it('can be seen to by a captain, and everyone comes out at the end of the month at the latest', () => {
    const ends = { cleared: 0, left: 0, dead: 0 };
    for (const kind of KINDS) for (let seed = 1; seed <= 8; seed++) {
      const { s, l, a } = before(kind, seed), story = sendIn(s, a.id, l)!;
      ends[story.end]++;
      expect(l.visit).toBeUndefined();
      expect(story.end === 'dead').toBe(!armyById(s, a.id));
    }
    expect(ends.cleared).toBeGreaterThan(16);
    expect(ends.dead).toBeLessThan(5);
    const { s, l, a } = before('wolves', 3);
    enterDen(s, a.id, l);
    endTurn(s);
    expect(l.visit).toBeUndefined();
  });

  it('every choice in its chambers can be carried out', () => {
    for (const id of Object.keys(DEN_TALES)) DEN_TALES[id].options.forEach((_, k) => {
      for (let seed = 1; seed <= 4; seed++) {
        const { s, l, a } = before('wyrm', seed, ['hero', 'swordsman', 'healer', 'wizard']);
        s.players[0].gold = 500;
        enterDen(s, a.id, l);
        l.rooms![1] = { ...l.rooms![1], k: 'tale', tale: id, foes: undefined };
        expect(answerRoom(s, l, 1, k)!.text).not.toBe('');
        expect(l.rooms![1].done).toBe(true);
        expect(a.units.every((u) => (u.wounds ?? 0) < u.hp + 3)).toBe(true);
        expect(answerRoom(s, l, 1, k)).toBeNull();
      }
    });
  });

  it('of a wyrm stays quiet, if one takes only a little', () => {
    const { s, l, a } = before('wyrm', 2);
    enterDen(s, a.id, l);
    const i = l.rooms!.findIndex((r) => r.k === 'hoard'), gold = l.rooms![i].gold!;
    takeHoard(s, l, i, false);
    expect([l.visit!.noise, l.visit!.gold]).toEqual([0, Math.ceil(gold / 2)]);
    const b = prepareRoom(s, l, l.rooms!.length - 1, null);
    expect(b.units.find((u) => u.chief)!.bound).toBe(2);
    autoResolve(b, s);
    expect(battleResult(b).rounds).toBeGreaterThan(0);
  });

  it('fills again after half a year, and is fought as before by computer chieftains and in Classic', () => {
    const { s, l, a } = before('wolves');
    enterDen(s, a.id, l);
    finishRoom(s, l, 0, walkover(a.units.map((u) => u.id)));
    leaveDen(s, l);
    s.turn += 5;
    wildReturns(s);
    expect(l.rooms).toBeDefined();
    s.turn++;
    wildReturns(s);
    expect(l.rooms).toBeUndefined();
    expect(l.units.length).toBeGreaterThanOrEqual(7);
    chart(s, l, 0);
    let out = attack(s, a.id, l.x, l.y);
    while (out.broken) out = attack(s, a.id, l.x, l.y);
    expect(out.won).toBe(true);
    s.settings.rules = 'core';
    expect(isDen(s, l)).toBe(false);
  });

  it('may hold a part of a tale, which leads on to another den', () => {
    const { s, l, a } = before('wolves'), p = s.players[0], home = s.settlements.find((t) => t.id === p.capitalId)!;
    [l.x, l.y] = [home.x + 3, home.y];
    s.terrain.fill('grass');
    s.lairs.push(makeLair(s, () => rand(s), 'barrow', home.x - 3, home.y));
    expect(tellOn(s, 0, 'bell.tongue', home)).toBe(true);
    const den = lairAt(s, p.tale!.x, p.tale!.y)!;
    enterDen(s, a.id, den);
    const i = den.rooms!.findIndex((r) => r.tale === 'bell.tongue');
    expect(i).toBeGreaterThan(0);
    expect(answerTale(s, den, i, 1)!.changes.length).toBeGreaterThan(0);
    expect(p.tale!.step).toBe('bell.sister');
    expect([p.tale!.x, p.tale!.y]).not.toEqual([den.x, den.y]);
    expect(CHAIN_STEPS['bell.sister'].den).toBe(true);
  });
});
