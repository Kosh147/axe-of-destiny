import { describe, expect, it } from 'vitest';
import { applyVictory, attack, colonize, endTurn, moveArmy, recruit } from './actions';
import { resolveBattle } from './combat';
import { idx } from './grid';
import { newGame } from './newGame';
import { findPath } from './path';
import type { GameState } from './types';
import { makeUnit, settlementById, stepCost } from './world';
import { migrate } from '../save/storage';

const game = (seed = 42): GameState => newGame({ mapSize: 'small', seed, humans: 1, names: [] });

describe('new game', () => {
  it('is deterministic for a seed', () => {
    expect(JSON.stringify(game(7))).toEqual(JSON.stringify(game(7)));
    expect(game(7).terrain).not.toEqual(game(8).terrain);
  });

  it('gives each of the 4 players a capital and a starting army with a longship', () => {
    const s = game();
    expect(s.players).toHaveLength(4);
    for (const p of s.players) {
      const cap = settlementById(s, p.capitalId)!;
      expect(cap.owner).toBe(p.id);
      const army = s.armies.find((a) => a.owner === p.id)!;
      expect(army.ship).toBe(true);
      expect([army.x, army.y]).toEqual([cap.x, cap.y]);
      expect(army.moves).toBeGreaterThan(0);
    }
  });
});

describe('movement', () => {
  it('needs a ship to cross water', () => {
    const s = game();
    const a = s.armies[0];
    const sea = s.terrain.findIndex((t, i) => t === 'ocean' && s.players[0].explored[i]);
    const x = sea % s.width, y = Math.floor(sea / s.width);
    expect(isFinite(stepCost(s, a, x, y))).toBe(true);
    a.ship = false;
    expect(stepCost(s, a, x, y)).toBe(Infinity);
  });

  it('spends movement points along a path and keeps a multi-turn order', () => {
    const s = game();
    const a = s.armies[0];
    // Pick the farthest explored, reachable tile.
    let best: ReturnType<typeof findPath> = null;
    for (let i = 0; i < s.terrain.length; i++) {
      if (!s.players[0].explored[i]) continue;
      const p = findPath(s, a, i % s.width, Math.floor(i / s.width));
      if (p && (!best || p[p.length - 1].cost > best[best.length - 1].cost)) best = p;
    }
    expect(best).toBeTruthy();
    const before = a.moves;
    const r = moveArmy(s, a.id, best!);
    expect(r.kind).toBe('moved');
    expect(a.moves).toBeLessThanOrEqual(before);
    if (!(r.kind === 'moved' && r.arrived)) expect(a.dest).toBeDefined();
  });
});

describe('battles', () => {
  it('a strong war band beats a few farmers', () => {
    const s = game();
    const att = ['hero', 'swordsman', 'swordsman', 'archer'].map((t) => makeUnit(s, t as never));
    const def = ['farmer', 'farmer'].map((t) => makeUnit(s, t as never));
    let wins = 0;
    for (let i = 0; i < 50; i++) if (resolveBattle(s, att, def).attackerWon) wins++;
    expect(wins).toBeGreaterThan(45);
  });

  it('attack + burn empties a settlement and pays gold', () => {
    const s = game();
    const a = s.armies[0];
    const target = s.settlements.find((t) => t.owner === null && t.pop > 0)!;
    target.militia = [makeUnit(s, 'farmer')];
    target.treasury = 100;
    a.moves = 10;
    a.units.push(makeUnit(s, 'hero'), makeUnit(s, 'hero'));
    const out = attack(s, a.id, target.x, target.y);
    expect(out.won).toBe(true);
    const gold = s.players[0].gold;
    applyVictory(s, a.id, target.id, 'burn');
    expect(target.pop).toBe(0);
    expect(target.owner).toBeNull();
    expect(s.players[0].gold).toBe(gold + 100);
    // Now colonise the empty site.
    expect(colonize(s, a.id)).toBeTruthy();
    expect(target.owner).toBe(0);
    expect(target.pop).toBe(3);
  });
});

describe('turns', () => {
  it('cycles players and advances the year', () => {
    const s = game();
    const year = s.year;
    for (let i = 0; i < 4; i++) endTurn(s);
    expect(s.current).toBe(0);
    expect(s.year).toBe(year + 1);
  });

  it('recruits into the capital', () => {
    const s = game();
    const p = s.players[0];
    p.gold = 1000;
    p.volunteers.swordsman = 1;
    expect(recruit(s, 0, 'swordsman')).toBeNull();
    const cap = settlementById(s, p.capitalId)!;
    const units = s.armies.filter((a) => a.owner === 0 && a.x === cap.x && a.y === cap.y).flatMap((a) => a.units);
    expect(units.some((u) => u.type === 'swordsman')).toBe(true);
    expect(p.gold).toBe(960);
  });

  it('eliminates a player with no settlements', () => {
    const s = game();
    for (const st of s.settlements) if (st.owner === 3) st.owner = null;
    endTurn(s);
    expect(s.players[3].alive).toBe(false);
    expect(s.armies.some((a) => a.owner === 3)).toBe(false);
  });
});

describe('saves', () => {
  it('round-trips through JSON', () => {
    const s = game();
    const back = migrate(JSON.parse(JSON.stringify(s)));
    expect(back).toEqual(s);
    expect(back.terrain[idx(back, 0, 0)]).toBe('ocean');
  });

  it('rejects junk', () => {
    expect(() => migrate({ hello: 1 })).toThrow();
  });
});
