import { describe, expect, it } from 'vitest';
import {
  act, autoResolve, battleResult, canShoot, createBattle, fighters, legalMoves, lineOfSight, unitById, type Battle,
} from './battle';
import { newGame } from './newGame';
import type { GameState, UnitType } from './types';
import { makeUnit } from './world';

const game = (): GameState => newGame({ mapSize: 'small', seed: 5, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' });
const units = (s: GameState, types: UnitType[]) => types.map((t) => makeUnit(s, t));
const open = (s: GameState, att: UnitType[], def: UnitType[], wall = 0): Battle =>
  createBattle(s, units(s, att), units(s, def), { terrain: 'grass', wall, humanSide: 0 });

describe('tactical battle', () => {
  it('deploys attackers left and defenders right, defenders act first', () => {
    const s = game();
    const b = open(s, ['hero', 'archer'], ['farmer', 'slinger']);
    for (const u of fighters(b, 0)) expect(u.x).toBeLessThanOrEqual(1);
    for (const u of fighters(b, 1)) expect(u.x).toBeGreaterThanOrEqual(9);
    expect(b.side).toBe(1);
    expect(unitById(b, b.activeId)!.side).toBe(1);
  });

  it('moves one square and rejects illegal actions', () => {
    const s = game();
    const b = open(s, ['swordsman'], ['farmer']);
    act(b, s, { kind: 'wait' }); // defender waits
    const u = unitById(b, b.activeId)!;
    expect(u.side).toBe(0);
    expect(act(b, s, { kind: 'move', x: u.x + 3, y: u.y })).toBeNull();
    const m = legalMoves(b, u)[0];
    expect(act(b, s, { kind: 'move', x: m.x, y: m.y })?.[0]).toMatchObject({ t: 'move' });
    expect(b.round).toBe(2);
  });

  it('a unit in between blocks the shot', () => {
    const s = game();
    const b = open(s, ['archer'], ['farmer', 'farmer']);
    const archer = fighters(b, 0)[0];
    const [f1, f2] = fighters(b, 1);
    archer.x = 2; archer.y = 3;
    f1.x = 4; f1.y = 3;
    f2.x = 6; f2.y = 3;
    expect(lineOfSight(b, archer, f2)).toBe(false);
    expect(canShoot(b, archer, f1)).toBe(true);
    expect(canShoot(b, archer, f2)).toBe(false);
  });

  it('attackers can flee from the left edge and survive', () => {
    const s = game();
    const b = open(s, ['archer', 'swordsman'], ['housecarl']);
    act(b, s, { kind: 'wait' });
    const archer = fighters(b, 0).find((u) => u.type === 'archer')!;
    expect(archer.x).toBe(0);
    b.activeId = archer.id;
    expect(act(b, s, { kind: 'flee' })).not.toBeNull();
    expect(archer.state).toBe('fled');
    autoResolve(b, s);
    expect(battleResult(b).survivors.has(archer.id)).toBe(true);
  });

  it('a strong war band beats a small militia, even behind walls', () => {
    const s = game();
    let wins = 0;
    for (let i = 0; i < 20; i++) {
      const b = open(s, ['hero', 'swordsman', 'swordsman', 'archer'], ['farmer', 'farmer', 'slinger'], 0.3);
      autoResolve(b, s);
      if (battleResult(b).attackerWon) wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(18);
  });

  it('is deterministic for the same RNG state', () => {
    const run = () => {
      const s = game();
      const b = open(s, ['hero', 'swordsman', 'archer'], ['housecarl', 'slinger', 'farmer', 'farmer']);
      autoResolve(b, s);
      return JSON.stringify(b.units);
    };
    expect(run()).toEqual(run());
  });

  it('charms spend charges and crumble when empty', () => {
    const s = game();
    const b0 = units(s, ['hero']);
    s.items.push({ id: 9999, name: 'Test-stone', slot: 'charm', spell: 'fireball', charges: 1, holder: b0[0].id, x: 0, y: 0 });
    const b = createBattle(s, b0, units(s, ['housecarl']), { terrain: 'grass', wall: 0, humanSide: 0 });
    act(b, s, { kind: 'wait' });
    const foe = fighters(b, 1)[0];
    foe.x = 5;
    const ev = act(b, s, { kind: 'spell', itemId: 9999, target: foe.id });
    expect(ev?.[0]).toMatchObject({ t: 'spell', spell: 'fireball' });
    expect(s.items.some((i) => i.id === 9999)).toBe(false);
  });
});

describe('walls and gates', () => {
  it('the wall can only be passed straight through a gate', () => {
    const s = game();
    const b = open(s, ['swordsman'], ['farmer'], 0.3);
    expect(b.gates).toHaveLength(2);
    const u = b.units.find((x) => x.side === 0)!;
    u.x = 8; u.y = 0; // right before the wall, not at a gate
    const moves = legalMoves(b, u);
    expect(moves.some((m) => m.x === 9)).toBe(false);
    u.y = b.gates[0];
    expect(legalMoves(b, u).some((m) => m.x === 9 && m.y === b.gates[0])).toBe(true);
    expect(legalMoves(b, u).some((m) => m.x === 9 && m.y !== b.gates[0])).toBe(false);
  });

  it('attackers find the gate and win against a weak garrison', () => {
    const s = game();
    const b = open(s, ['hero', 'swordsman', 'swordsman', 'berserker'], ['farmer', 'farmer'], 0.15);
    // Put the farmers deep inside so the attackers must come through the gate.
    for (const f of b.units.filter((x) => x.side === 1)) f.x = 11;
    autoResolve(b, s);
    expect(b.winner).toBe(0);
  });
});
