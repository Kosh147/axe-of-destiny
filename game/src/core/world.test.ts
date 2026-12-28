import { describe, expect, it } from 'vitest';
import { attack } from './actions';
import { build, buildCastle, buildRoad, CASTLE_COST, planRoad, ROAD_COST_PER_TILE } from './building';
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
    s.players[0].gold = CASTLE_COST + (s.roads[idx(s, a.x, a.y)] ? 0 : ROAD_COST_PER_TILE);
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
    let out = attack(s, a.id, lair.x, lair.y);
    // A large pack waits deeper in.
    if (out.broken) out = attack(s, a.id, lair.x, lair.y);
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
    // Castles guard some of the larger independent towns, never close to a chieftain's hall.
    expect(s.castles.length).toBeGreaterThan(0);
    expect(s.castles.every((c) => c.owner === null && c.garrison.length > 0)).toBe(true);
    expect(buildCastle(s, a.id)).toBeNull();
    expect(s.castles.filter((c) => c.owner === 0)).toHaveLength(1);
    for (const p of s.players)
      expect(questsForPath(p, s).some((q) => q.objective.type === 'stat' && q.objective.stat === 'lairsCleared')).toBe(true);
  });
});

describe('castles as in the original', () => {
  const setup = async () => {
    const { newGame } = await import('./newGame');
    const s = newGame({ mapSize: 'normal', seed: 77, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });
    // A wide stretch of land, cleared of settlements, lairs and armies.
    s.terrain.fill('grass');
    s.settlements = s.settlements.filter((t) => t.id === s.players[0].capitalId || t.id === s.players[1].capitalId);
    const [c0, c1] = s.settlements;
    c0.x = 2; c0.y = 2; c1.x = 40; c1.y = 40;
    s.lairs = [];
    s.armies = s.armies.filter((a) => a.owner === 0);
    const a = s.armies[0];
    a.x = 20; a.y = 20; a.ship = false;
    s.players[0].gold = 5000;
    s.castles = [];
    return { s, a };
  };

  it('grows road, small, medium and large castle, one step a turn, each with a bigger garrison', async () => {
    const { buildCastle, cannotBuildCastle, CASTLE_LEVELS } = await import('./building');
    const { s, a } = await setup();
    expect(buildCastle(s, a.id)).toBeNull();
    const c = s.castles[0];
    expect(c.level).toBe(1);
    expect(s.roads[a.y * s.width + a.x]).toBe(1);
    expect(c.garrison).toHaveLength(CASTLE_LEVELS[1].garrison);
    expect(cannotBuildCastle(s, a)).toMatch(/One building step a turn/);
    s.turn++;
    expect(buildCastle(s, a.id)).toBeNull();
    expect(c.level).toBe(2);
    s.turn++;
    expect(buildCastle(s, a.id)).toBeNull();
    expect(c.level).toBe(3);
    expect(c.garrison).toHaveLength(12);
    s.turn++;
    expect(cannotBuildCastle(s, a)).toMatch(/large castle already/);
  });

  it('its garrison rides out against a group in reach, not a lone warrior, not at peace, and mends', async () => {
    const { buildCastle, repairGarrisons } = await import('./building');
    const { castleSallies } = await import('./castles');
    const { makeUnit } = await import('./world');
    const { s, a } = await setup();
    buildCastle(s, a.id);
    const c = s.castles[0];
    s.armies = [];
    const foe = (n: number, dx: number) => {
      const army = { id: 900 + n + dx, owner: 1, x: c.x + dx, y: c.y, units: Array.from({ length: n }, () => makeUnit(s, 'farmer')), ship: false, moves: 0 };
      s.armies.push(army);
      return army;
    };
    foe(1, 1);
    castleSallies(s, 1);
    expect(s.armies).toHaveLength(1); // a lone warrior is left alone
    s.armies = [];
    foe(2, 4); // beyond a small castle's 2 tiles
    castleSallies(s, 1);
    expect(s.armies).toHaveLength(1);
    s.armies = [];
    s.diplomacy.relations[0][1] = s.diplomacy.relations[1][0] = 'peace';
    foe(2, 2);
    castleSallies(s, 1);
    expect(s.armies).toHaveLength(1);
    s.diplomacy.relations[0][1] = s.diplomacy.relations[1][0] = 'neutral';
    castleSallies(s, 1);
    expect(s.armies).toHaveLength(0);
    expect(s.reports[1].join(' ')).toMatch(/garrison/);
    c.garrison = [];
    repairGarrisons(s, 0);
    expect(c.garrison).toHaveLength(1);
  });

  it('pays gold to whoever beats a manned castle, and the castle changes hands', async () => {
    const { buildCastle } = await import('./building');
    const { attack } = await import('./actions');
    const { makeUnit } = await import('./world');
    const { s, a } = await setup();
    buildCastle(s, a.id);
    const c = s.castles[0];
    c.garrison = [makeUnit(s, 'farmer')];
    s.armies = [{ id: 999, owner: 1, x: c.x + 1, y: c.y, units: Array.from({ length: 8 }, () => makeUnit(s, 'berserker')), ship: false, moves: 12 }];
    const gold = s.players[1].gold;
    const out = attack(s, 999, c.x, c.y);
    expect(out.won).toBe(true);
    expect(s.players[1].gold).toBeGreaterThan(gold);
    expect(c.owner).toBe(1);
  });
});

describe('after a sack', () => {
  it('a Classic town is never left empty, and its defenders come back year by year', async () => {
    const { newGame } = await import('./newGame');
    const { applyVictory, endTurn } = await import('./actions');
    const s = newGame({ mapSize: 'normal', seed: 77, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });
    const st = s.settlements.find((t) => t.owner === null && !t.monastery && t.pop >= 25)!;
    const a = s.armies.find((x) => x.owner === 0)!;
    a.x = st.x; a.y = st.y;
    st.militia = [];
    applyVictory(s, a.id, st.id, 'sack');
    const after = st.militia.length;
    expect(after).toBeGreaterThan(0);
    for (let k = 0; k < s.players.length; k++) endTurn(s);
    expect(st.militia.length).toBeGreaterThan(after);
  });
});

describe('ships left on land', () => {
  it('a group leaves its ship, walks on faster, and a group of its people takes it up again; a foe takes one left alone', async () => {
    const { newGame } = await import('./newGame');
    const { leaveShip, takeShip, beachedAt } = await import('./ships');
    const { moveArmy, splitArmy } = await import('./actions');
    const { stepCost } = await import('./world');
    const s = newGame({ mapSize: 'normal', seed: 77, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });
    s.terrain.fill('grass');
    s.settlements = s.settlements.filter((t) => t.id === s.players[0].capitalId);
    s.settlements[0].x = 2; s.settlements[0].y = 2;
    s.lairs = [];
    s.armies = s.armies.filter((a) => a.owner === 0);
    const a = s.armies[0];
    a.x = 20; a.y = 20; a.moves = 12;
    s.players[0].explored.fill(1);
    const withShip = stepCost(s, a, 21, 20);
    expect(leaveShip(s, a.id)).toBeNull();
    expect(a.ship).toBe(false);
    expect(stepCost(s, a, 21, 20)).toBeLessThan(withShip);
    expect(beachedAt(s, 20, 20, 0)).toHaveLength(1);
    // Half the band stays by the ship and takes it.
    const other = splitArmy(s, a.id, [a.units[3].id]) as number;
    expect(takeShip(s, other)).toBeNull();
    expect(s.armies.find((x) => x.id === other)!.ship).toBe(true);
    expect(beachedAt(s, 20, 20)).toHaveLength(0);
    // Left again, and a neutral chieftain's band comes upon it.
    leaveShip(s, other);
    s.armies = s.armies.filter((x) => x.id !== other && x.id !== a.id);
    const foe = { id: 777, owner: 1, x: 19, y: 20, units: [makeUnit(s, 'swordsman')], ship: false, moves: 12 };
    s.armies.push(foe);
    s.players[1].explored.fill(1);
    moveArmy(s, foe.id, [{ x: 20, y: 20, cost: 2 } as never]);
    expect(beachedAt(s, 20, 20, 0)).toHaveLength(0);
    expect(beachedAt(s, 20, 20, 1)).toHaveLength(1);
    expect(s.reports[0].join(' ')).toMatch(/took a ship of yours/);
  });

  it('two groups with ships joining on land keep one and leave the other on the shore', async () => {
    const { newGame } = await import('./newGame');
    const { joinAll } = await import('./actions');
    const { beachedAt } = await import('./ships');
    const s = newGame({ mapSize: 'normal', seed: 77, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });
    s.terrain.fill('grass');
    const a = s.armies.find((x) => x.owner === 0)!;
    a.units = a.units.slice(0, 2);
    s.armies.push({ id: 555, owner: 0, x: a.x, y: a.y, units: [makeUnit(s, 'swordsman')], ship: true, moves: 12 });
    joinAll(s, 0, a.x, a.y);
    expect(s.armies.filter((x) => x.owner === 0 && x.x === a.x && x.y === a.y)).toHaveLength(1);
    expect(beachedAt(s, a.x, a.y, 0)).toHaveLength(1);
  });
});

describe('defenders who retreat', () => {
  it('fall back to a free tile next to the field, and the victor advances', async () => {
    const { newGame } = await import('./newGame');
    const { finishAttack } = await import('./actions');
    const s = newGame({ mapSize: 'normal', seed: 77, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core' });
    s.terrain.fill('grass');
    s.settlements = s.settlements.filter((t) => t.id === s.players[0].capitalId || t.id === s.players[1].capitalId);
    s.settlements[0].x = 2; s.settlements[0].y = 2; s.settlements[1].x = 40; s.settlements[1].y = 40;
    s.lairs = [];
    const att = { id: 801, owner: 0, x: 20, y: 20, units: [makeUnit(s, 'hero'), makeUnit(s, 'berserker')], ship: false, moves: 12 };
    const def = { id: 802, owner: 1, x: 21, y: 20, units: [makeUnit(s, 'swordsman'), makeUnit(s, 'archer')], ship: false, moves: 12 };
    s.armies = [att, def];
    const fledId = def.units[0].id;
    const result = { attackerWon: true, survivors: new Set([...att.units.map((u) => u.id), fledId]), rounds: 3, attackerLosses: {}, defenderLosses: { archer: 1 } };
    const out = finishAttack(s, 801, 21, 20, result);
    expect(out.won).toBe(true);
    expect(att.x).toBe(21);
    expect(def.units.map((u) => u.id)).toEqual([fledId]);
    expect(Math.max(Math.abs(def.x - 21), Math.abs(def.y - 20))).toBe(1);
    expect(def.x === 21 && def.y === 20).toBe(false);
  });
});
