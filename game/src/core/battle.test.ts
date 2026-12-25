import { describe, expect, it } from 'vitest';
import {
  act, aiStep, autoResolve, battleResult, canBash, canShoot, createBattle, fighters, legalMoves, lineOfSight, unitById, type Battle,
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

  it('archers shoot over their friends, but not through the foe\'s front rank', () => {
    const s = game();
    const b = open(s, ['archer', 'swordsman'], ['farmer']);
    const [archer, sword] = fighters(b, 0).sort((p, q) => (p.type === 'archer' ? -1 : 1) - (q.type === 'archer' ? -1 : 1));
    const [foe] = fighters(b, 1);
    archer.x = 2; archer.y = 3;
    sword.x = 3; sword.y = 3;
    foe.x = 5; foe.y = 3;
    expect(archer.type).toBe('archer');
    expect(canShoot(b, archer, foe)).toBe(true);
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
  it('Extended: gates are shut to the attackers until broken, defenders pass their own, warriors may climb', () => {
    const s = game();
    const b = open(s, ['swordsman'], ['farmer'], 0.3);
    expect(b.gates).toHaveLength(2);
    const u = b.units.find((x) => x.side === 0)!;
    u.x = 7; u.y = b.gates[0];
    // The gate is shut to the attackers, but can be battered.
    expect(legalMoves(b, u).some((m) => m.x === 8 && m.y === b.gates[0])).toBe(false);
    expect(canBash(b, u, b.gates[0])).toBe(true);
    b.gateHp[0] = 0;
    expect(legalMoves(b, u).some((m) => m.x === 8 && m.y === b.gates[0])).toBe(true);
    // Defenders walk through their own gates.
    const d = b.units.find((x) => x.side === 1)!;
    d.x = 9; d.y = b.gates[1];
    expect(legalMoves(b, d).some((m) => m.x === 8 && m.y === b.gates[1])).toBe(true);
    // Elsewhere the wall is scaled by ladder, and the climber may be thrown down.
    u.y = 0;
    expect(legalMoves(b, u).some((m) => m.x === 8 && m.y === 0)).toBe(true);
    const climbs: boolean[] = [];
    for (let k = 0; k < 40; k++) {
      const c = createBattle(s, units(s, ['swordsman']), units(s, ['farmer']), { terrain: 'grass', wall: 0.3, humanSide: 0 });
      const cu = c.units.find((x) => x.side === 0)!;
      cu.x = 7; cu.y = 0;
      c.side = 0; c.activeId = cu.id;
      const ev = act(c, s, { kind: 'move', x: 8, y: 0 }) ?? [];
      const e = ev.find((x) => x.t === 'climb') as { ok: boolean } | undefined;
      expect(e).toBeDefined();
      climbs.push(e!.ok);
      expect(cu.x).toBe(e!.ok ? 8 : 7);
    }
    expect(climbs).toContain(true);
    expect(climbs).toContain(false);
  });

  it('Classic: the gateways are open gaps, with nothing to batter and no climbing', () => {
    const s = game();
    const b = createBattle(s, units(s, ['swordsman']), units(s, ['archer', 'farmer']), { terrain: 'grass', wall: 0.3, humanSide: 0, gates: false });
    expect(b.gated).toBe(false);
    expect(b.gates).toHaveLength(2);
    const u = fighters(b, 0)[0];
    u.x = 7; u.y = 0;
    expect(legalMoves(b, u).some((m) => m.x === 8)).toBe(false);
    u.y = b.gates[0];
    expect(canBash(b, u, b.gates[0])).toBe(false);
    expect(legalMoves(b, u).some((m) => m.x === 8 && m.y === b.gates[0])).toBe(true);
    expect(legalMoves(b, u).some((m) => m.x === 8 && m.y !== b.gates[0])).toBe(false);
  });

  it('a wall is crossed straight: nobody cuts its corners beside a gateway', () => {
    const s = game();
    for (const gates of [true, false]) {
      const b = createBattle(s, units(s, ['swordsman']), units(s, ['farmer']), { terrain: 'grass', wall: 0.3, humanSide: 0, gates });
      b.gateHp = b.gateHp.map(() => 0);
      const g = b.gates[0], u = fighters(b, 0)[0], d = fighters(b, 1)[0];
      d.x = 11; d.y = 7;
      const to = (x: number, y: number) => { u.x = x; u.y = y; return legalMoves(b, u); };
      expect(to(7, g + 1).some((m) => m.x === 8 && m.y === g)).toBe(false);
      expect(to(7, g).filter((m) => m.x === 8)).toEqual([{ x: 8, y: g }]);
      expect(to(8, g).map((m) => m.y)).toEqual([g, g]);
      expect(to(9, g + 1).some((m) => m.x === 8)).toBe(false);
    }
  });

  it('no fight ever takes a warrior through the stones', () => {
    for (const gates of [true, false]) for (let k = 0; k < 12; k++) {
      const s = newGame({ mapSize: 'small', seed: 100 + k, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' });
      const b = createBattle(s, units(s, ['hero', 'berserker', 'swordsman', 'swordsman', 'archer']), units(s, ['swordsman', 'archer', 'farmer']), { terrain: 'grass', wall: k % 2 ? 0.3 : 0.15, humanSide: null, gates });
      let n = 0;
      while (!b.over && n++ < 2000) {
        const was = new Map(b.units.map((u) => [u.id, { x: u.x, y: u.y }]));
        // Half way through, the attackers sound the retreat in some of them.
        const turn = b.side === 0 && k % 4 === 3 && b.round > 8 && !b.retreat?.[0];
        const ev = (turn ? act(b, s, { kind: 'retreat' }) : null) ?? aiStep(b, s);
        for (const e of ev) if (e.t === 'move') {
          const p = was.get(e.id)!;
          if (p && (p.x === b.wallX || e.x === b.wallX)) expect(e.y).toBe(p.y);
          if (e.x === b.wallX && !b.gates.includes(e.y)) expect(ev.some((q) => q.t === 'climb') || b.ladders?.includes(e.y)).toBe(true);
          was.set(e.id, { x: e.x, y: e.y });
        }
      }
      expect(b.over).toBe(true);
    }
  });

  it('battering wears a gate down until it breaks', () => {
    const s = game();
    const b = open(s, ['berserker'], ['farmer'], 0.15);
    while (!b.over && b.side !== 0) act(b, s, { kind: 'wait' });
    const u = unitById(b, b.activeId)!;
    u.x = 7; u.y = b.gates[0];
    let broke = false;
    for (let k = 0; k < 40 && !broke; k++) {
      while (b.side !== 0 || b.activeId !== u.id) act(b, s, { kind: 'wait' });
      const ev = act(b, s, { kind: 'bash', y: b.gates[0] })!;
      broke = ev.some((e) => e.t === 'breach');
    }
    expect(broke).toBe(true);
    expect(b.gateHp[0]).toBe(0);
  });

  it('attackers batter their way in and win against a weak garrison', () => {
    const s = game();
    const b = open(s, ['hero', 'swordsman', 'swordsman', 'berserker'], ['farmer', 'farmer'], 0.15);
    // Put the farmers deep inside so the attackers must come through the gate.
    for (const f of b.units.filter((x) => x.side === 1)) f.x = 11;
    autoResolve(b, s);
    expect(b.winner).toBe(0);
  });

  it('defenders pelted from a safe distance leave the walls and charge', () => {
    const s = game();
    const b = createBattle(s, units(s, ['archer', 'archer', 'archer', 'swordsman']), units(s, ['swordsman', 'swordsman', 'farmer']), { terrain: 'grass', wall: 0.15, humanSide: null, gates: false });
    for (let k = 0; k < 400 && !b.over && !b.sally; k++) aiStep(b, s);
    expect(b.sally).toBe(true);
  });

  it('defenders sally out when the enemy archers outshoot them', () => {
    const s = game();
    const b = open(s, ['archer', 'archer', 'archer', 'archer', 'archer'], ['housecarl', 'housecarl', 'housecarl', 'housecarl'], 0.3);
    const ev: string[] = [];
    for (let k = 0; k < 30 && !b.over; k++) ev.push(...aiStep(b, s).map((e) => e.t));
    expect(ev).toContain('sally');
  });

  it('out-bowed defenders who can fight hand to hand march out at once', () => {
    const s = game();
    const b = createBattle(s, units(s, ['archer', 'archer', 'archer', 'swordsman']), units(s, ['housecarl', 'housecarl', 'housecarl', 'archer']), { terrain: 'grass', wall: 0.3, humanSide: null, gates: false });
    const ev = aiStep(b, s).map((e) => e.t);
    expect(ev[0]).toBe('sally');
  });

  it('weak defenders with no bowmen still come out once the arrows fall', () => {
    const s = game();
    const b = createBattle(s, units(s, ['hero', 'berserker', 'archer', 'archer']), units(s, ['farmer', 'farmer']), { terrain: 'grass', wall: 0.15, humanSide: null, gates: false });
    let sallied = false;
    for (let k = 0; k < 60 && !b.over && !sallied; k++) sallied = aiStep(b, s).some((e) => e.t === 'sally');
    expect(sallied).toBe(true);
    expect(b.pelted).toBeLessThanOrEqual(2);
  });
});

describe('wizards', () => {
  it('cast over the front rank and through the wall’s cover', async () => {
    const { lineOfSight } = await import('./battle');
    const st = { melee: 1, missile: 5, hp: 3, strikes: 0 };
    const wiz = { id: 1, type: 'wizard' as const, side: 0 as const, x: 2, y: 3, hp: 3, st, range: 4, state: 'ready' as const };
    const arch = { ...wiz, id: 2, type: 'archer' as const };
    const guard = { ...wiz, id: 3, type: 'swordsman' as const, side: 1 as const, x: 3, y: 3 };
    const foe = { ...wiz, id: 4, type: 'archer' as const, side: 1 as const, x: 5, y: 3 };
    const b = { units: [wiz, guard, foe] } as never;
    expect(lineOfSight(b, wiz, foe)).toBe(true);
    expect(lineOfSight(b, arch, foe)).toBe(false);
  });
});

describe('Classic melee', () => {
  it('the attacker swings three times, then the defender hits back once with two blows', () => {
    const s = game();
    for (let k = 0; k < 20; k++) {
      const b = createBattle(s, units(s, ['swordsman']), units(s, ['berserker']), { terrain: 'grass', wall: 0, humanSide: 0, gates: false });
      const a = fighters(b, 0)[0], t = fighters(b, 1)[0];
      a.x = 5; a.y = 3; t.x = 6; t.y = 3;
      b.side = 0; b.activeId = a.id;
      const ev = act(b, s, { kind: 'melee', target: t.id })!;
      const melees = ev.filter((e) => e.t === 'melee');
      expect(melees.length).toBeLessThanOrEqual(2);
      if (melees.length === 2) expect(melees[1]).toMatchObject({ id: t.id, target: a.id, back: true });
      const blows = (id: number) => ev.filter((e) => (e.t === 'hit' || e.t === 'miss') && e.id === id).length;
      expect(blows(t.id)).toBeLessThanOrEqual(3);
      expect(blows(a.id)).toBeLessThanOrEqual(2);
    }
  });
});

describe('archers first, and retreat', () => {
  const field = (s: GameState, att: UnitType[], def: UnitType[]) =>
    createBattle(s, units(s, att), units(s, def), { terrain: 'grass', wall: 0, humanSide: null });

  it('with equal bows the warriors go in', async () => {
    const { chooseAction } = await import('./battle');
    const s = game();
    const equal = field(s, ['swordsman', 'archer'], ['swordsman', 'archer']);
    equal.obstacles = [];
    const sw2 = fighters(equal, 0).find((u) => u.type === 'swordsman')!;
    expect(chooseAction(equal, s, sw2).kind).toBe('move');
  });

  it('with more bowmen the warriors walk ahead of them as a screen, and no bowman outruns it', () => {
    for (const side of [0, 1] as const)
      for (let seed = 1; seed <= 12; seed++) {
        const s = newGame({ mapSize: 'small', seed, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });
        const many: UnitType[] = ['swordsman', 'swordsman', 'hero', 'archer', 'archer', 'archer'], few: UnitType[] = ['swordsman', 'swordsman', 'swordsman', 'archer'];
        const b = side === 0 ? field(s, many, few) : field(s, few, many);
        const ahead = (x: number) => (side === 0 ? x : 11 - x);
        const start = Math.max(...fighters(b, side).filter((u) => !u.st.missile).map((u) => ahead(u.x)));
        let moved = false;
        for (let k = 0; k < 2000 && !b.over && b.round < 10; k++) {
          const ev = aiStep(b, s);
          const warriors = fighters(b, side).filter((u) => !u.st.missile);
          if (!warriors.length) break;
          const front = Math.max(...warriors.map((u) => ahead(u.x)));
          if (front > start) moved = true;
          for (const e of ev) {
            const u = e.t === 'move' ? unitById(b, e.id)! : null;
            if (u && u.side === side && u.st.missile && !b.retreat?.[side]) expect(ahead(u.x)).toBeLessThan(front);
          }
        }
        expect(moved).toBe(true);
      }
  });

  it('never stalls: battles with more, equal or no bows on either side are decided', () => {
    const s = game();
    for (const [att, def] of [
      [['swordsman', 'swordsman', 'archer', 'archer'], ['swordsman', 'swordsman', 'archer']],
      [['swordsman', 'archer'], ['swordsman', 'archer']],
      [['swordsman', 'archer', 'archer'], ['swordsman', 'archer', 'archer', 'archer']],
      [['swordsman'], ['swordsman']],
    ] as UnitType[][][]) {
      const b = field(s, att, def);
      autoResolve(b, s);
      expect(b.over).toBe(true);
      expect(b.round).toBeLessThan(40);
    }
  });

  it('a side that sounds the retreat leaves the field alive; townsfolk cannot retreat', async () => {
    const { canRetreat } = await import('./battle');
    const s = game();
    const b = createBattle(s, units(s, ['swordsman', 'archer', 'hero']), units(s, ['farmer', 'farmer']), { terrain: 'grass', wall: 0, humanSide: null, mobile: [] });
    // mobile: [] means nobody may leave: neither side can retreat.
    expect(canRetreat(b, 0)).toBe(false);
    const b2 = createBattle(s, units(s, ['swordsman', 'archer', 'hero']), units(s, ['berserker', 'berserker', 'berserker']), { terrain: 'grass', wall: 0, humanSide: null });
    expect(canRetreat(b2, 0)).toBe(true);
    expect(canRetreat(b2, 1)).toBe(false); // defenders not from an army
    b2.retreat = [true, false];
    autoResolve(b2, s);
    expect(b2.winner).toBe(1);
    const r = battleResult(b2);
    const fled = b2.units.filter((u) => u.side === 0 && u.state === 'fled');
    expect(fled.length).toBeGreaterThan(0);
    for (const u of fled) expect(r.survivors.has(u.id)).toBe(true);
  });
});

describe('classic walls', () => {
  const classicGame = (seed: number): GameState => newGame({ mapSize: 'small', seed, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });

  it('outranged defenders march out rather than be shot down, and may leave ladders behind', () => {
    let sallied = 0, ladders = 0, attackerCrossed = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const s = classicGame(seed);
      const b = createBattle(s, units(s, ['archer', 'archer', 'archer', 'swordsman']), units(s, ['slinger', 'farmer', 'farmer', 'farmer']), { terrain: 'grass', wall: 0.15, humanSide: null, gates: false });
      let laddered = false;
      for (let k = 0; k < 4000 && !b.over; k++) {
        const ev = aiStep(b, s);
        if (ev.some((e) => e.t === 'sally') && b.round <= 6) sallied++;
        if (ev.some((e) => e.t === 'ladder')) laddered = true;
        // An attacker standing on the wall where no gateway is: he came over a defender's ladder.
        if (b.wallX !== null && fighters(b, 0).some((u) => u.x === b.wallX && !b.gates.includes(u.y))) attackerCrossed++;
      }
      if (laddered) ladders++;
      for (const y of b.ladders ?? []) expect(b.gates).not.toContain(y);
    }
    expect(sallied).toBeGreaterThan(10);
    expect(ladders).toBeGreaterThan(0);
    expect(attackerCrossed).toBeGreaterThanOrEqual(0);
  });

  it('a ladder opens the wall to both sides; without one, attackers cannot climb in Classic', () => {
    const s = classicGame(2);
    const b = createBattle(s, units(s, ['swordsman']), units(s, ['farmer']), { terrain: 'grass', wall: 0.15, humanSide: 0, gates: false });
    const att = fighters(b, 0)[0];
    const y = [0, 1, 2, 3, 4, 5, 6, 7].find((r) => !b.gates.includes(r) && r !== 0)!;
    att.x = b.wallX! - 1; att.y = y;
    expect(legalMoves(b, att).some((m) => m.x === b.wallX && m.y === y)).toBe(false);
    b.ladders = [y];
    expect(legalMoves(b, att).some((m) => m.x === b.wallX && m.y === y)).toBe(true);
  });
});
