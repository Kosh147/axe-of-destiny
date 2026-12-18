import { describe, expect, it } from 'vitest';
import { attack } from './actions';
import { build, buildCastle, buildRoad, CASTLE_COST, planRoad } from './building';
import { idx, neighbors } from './grid';
import { newGame } from './newGame';
import { economy, wallFactor } from './settlement';
import type { GameState } from './types';
import { castleAt, GREAT_RIVER_FLOW, isGreatRiver, makeUnit, riverFlow, settlementById, stepCost } from './world';

const game = (seed = 7): GameState =>
  newGame({ mapSize: 'normal', seed, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' });

describe('the world', () => {
  it('has rivers that reach the sea and lairs in the wild', () => {
    const s = game();
    const riverTiles = s.rivers.filter(Boolean).length;
    expect(riverTiles).toBeGreaterThan(8);
    // Every river tile touches another river tile or the sea.
    for (let i = 0; i < s.rivers.length; i++) if (s.rivers[i]) {
      const x = i % s.width, y = Math.floor(i / s.width);
      expect([...neighbors(s, x, y)].some((n) => s.rivers[idx(s, n.x, n.y)] || s.terrain[idx(s, n.x, n.y)] === 'ocean')).toBe(true);
    }
    expect(s.lairs.length).toBeGreaterThan(3);
    for (const l of s.lairs) expect(l.units.length).toBeGreaterThan(0);
  });

  it('great rivers carry longships, streams must be portaged; rivers slow walkers', () => {
    const s = game();
    const flow = riverFlow(s);
    const small = s.rivers.findIndex((r, k) => r && s.terrain[k] !== 'ocean' && flow[k] < GREAT_RIVER_FLOW);
    expect(small).toBeGreaterThanOrEqual(0);
    {
      const army = { ...s.armies[0], units: [makeUnit(s, 'swordsman')] };
      s.players[army.owner].explored[small] = 1;
      expect(stepCost(s, { ...army, ship: true }, small % s.width, Math.floor(small / s.width))).toBeGreaterThan(1);
    }
    const i = s.rivers.findIndex((r, k) => r && s.terrain[k] !== 'ocean' && isGreatRiver(s, k));
    const x = i % s.width, y = Math.floor(i / s.width);
    const army = { ...s.armies[0], units: [makeUnit(s, 'swordsman')] };
    s.players[army.owner].explored[i] = 1;
    expect(stepCost(s, { ...army, ship: true }, x, y)).toBe(1);
    const onFoot = stepCost(s, { ...army, ship: false }, x, y);
    s.roads[i] = 1;
    expect(stepCost(s, { ...army, ship: false }, x, y)).toBe(1);
    expect(onFoot).toBeGreaterThan(1);
  });

  it('builds walls, markets and roads between your settlements', () => {
    const s = game();
    const p = s.players[0];
    const cap = settlementById(s, p.capitalId)!;
    p.gold = 2000;
    expect(build(s, 0, cap.id, 'stoneWalls')).toMatch(/palisade/);
    const before = economy(s, cap).income;
    expect(build(s, 0, cap.id, 'market')).toBeNull();
    expect(economy(s, cap).income).toBeGreaterThanOrEqual(before);
    // A hamlet with a palisade gets walls it would not have by size.
    const hamlet = s.settlements.find((t) => t.owner === null && t.pop > 0 && t.pop < 10 && !t.monastery && !t.built.length)!;
    hamlet.owner = 0;
    expect(wallFactor(hamlet)).toBe(0);
    build(s, 0, hamlet.id, 'palisade');
    expect(wallFactor(hamlet)).toBe(0.15);
    // Roads need explored land between them.
    p.explored.fill(1);
    const path = planRoad(s, 0, cap.id, hamlet.id);
    if (path) {
      const gold = p.gold;
      expect(buildRoad(s, 0, cap.id, hamlet.id)).toBeNull();
      expect(p.gold).toBeLessThan(gold);
      for (const t of path) expect(s.roads[idx(s, t.x, t.y)]).toBe(1);
    }
  });

  it('castles shelter their garrison and can be seized', () => {
    const s = game();
    const a = s.armies[0];
    const land = [...neighbors(s, a.x, a.y)].find((n) => s.terrain[idx(s, n.x, n.y)] !== 'ocean'
      && !s.settlements.some((t) => t.x === n.x && t.y === n.y))!;
    a.x = land.x; a.y = land.y;
    s.players[0].gold = CASTLE_COST;
    expect(buildCastle(s, a.id)).toBeNull();
    expect(castleAt(s, a.x, a.y)?.owner).toBe(0);
    expect(s.players[0].gold).toBe(0);
    expect(a.moves).toBe(0);
  });

  it('clearing a lair pays its hoard', () => {
    const s = game();
    const lair = s.lairs.find((l) => l.kind === 'wolves') ?? s.lairs[0];
    const a = s.armies[0];
    a.units = Array.from({ length: 8 }, () => makeUnit(s, 'hero'));
    a.x = lair.x + 1; a.y = lair.y; a.moves = 12;
    const gold = s.players[0].gold;
    const out = attack(s, a.id, lair.x, lair.y);
    expect(out.won).toBe(true);
    expect(s.lairs.includes(lair)).toBe(false);
    expect(s.players[0].gold).toBe(gold + lair.gold);
    expect(s.players[0].stats.lairsCleared).toBe(1);
  });
});

describe('core rules', () => {
  it('a Classic game has lairs, roads and castles as in the original, but no settlement buildings', async () => {
    const { newGame } = await import('./newGame');
    const { cannotBuild, cannotBuildCastle, buildCastle } = await import('./building');
    const { questsForPath } = await import('./quests');
    const s = newGame({ mapSize: 'normal', seed: 77, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });
    expect(s.lairs.length).toBeGreaterThan(0);
    expect(s.roads.some(Boolean)).toBe(true);
    // Independent towns have walls by their size only: nothing built.
    expect(s.settlements.every((t) => t.built.length === 0)).toBe(true);
    const cap = s.settlements.find((t) => t.id === s.players[0].capitalId)!;
    expect(cannotBuild(s, 0, cap, 'palisade')).toMatch(/Classic/);
    // A castle on open land, away from the capital.
    const a = s.armies.find((x) => x.owner === 0)!;
    const spot = [...Array(s.width * s.height).keys()]
      .map((i) => ({ x: i % s.width, y: Math.floor(i / s.width) }))
      .find((p) => s.terrain[p.y * s.width + p.x] !== 'ocean' && !s.settlements.some((t) => t.x === p.x && t.y === p.y))!;
    a.x = spot.x; a.y = spot.y;
    s.players[0].gold = 1000;
    expect(cannotBuildCastle(s, a)).toBeNull();
    expect(buildCastle(s, a.id)).toBeNull();
    expect(s.castles).toHaveLength(1);
    for (const p of s.players)
      expect(questsForPath(p, s).some((q) => q.objective.type === 'stat' && q.objective.stat === 'lairsCleared')).toBe(true);
  });
});
