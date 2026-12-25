import { describe, expect, it } from 'vitest';
import { incomeOf, endTurn, gloryDraw } from './actions';
import { castleSallies } from './castles';
import { canSlipAway, encounterFoes, ENCOUNTERS, rollEncounter, settleEncounter, slipAway, type EncounterKind } from './encounters';
import { newGame } from './newGame';
import { militiaCap, militiaTypeFor } from './settlement';
import type { Army, GameState, Rules, TerrainId, UnitType } from './types';
import { isOpenWater, makeUnit, newId, refreshMoves } from './world';

const game = (rules: Rules = 'core', seed = 5) => {
  const s = newGame({ mapSize: 'normal', seed, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules });
  s.armies = [];
  return s;
};
const band = (s: GameState, x: number, y: number, types: UnitType[], owner = 0): Army => {
  const a: Army = { id: newId(s), owner, x, y, units: types.map((t) => makeUnit(s, t)), ship: false, moves: 0 };
  refreshMoves(a);
  s.armies.push(a);
  return a;
};
const wild = (s: GameState, t: TerrainId) => {
  const i = s.terrain.findIndex((q, k) => q === t && !s.roads[k]
    && (t !== 'ocean' || isOpenWater(s, k % s.width, Math.floor(k / s.width)))
    && ![...s.settlements, ...s.castles, ...s.lairs].some((o) => o.y * s.width + o.x === k));
  return { x: i % s.width, y: Math.floor(i / s.width) };
};

describe('meetings in the wild', () => {
  it('happen now and then off the roads, once a month at most, with beasts of that land', () => {
    const s = game('extended');
    for (const t of ['forest', 'mountains', 'hills', 'ocean'] as TerrainId[]) {
      const at = wild(s, t);
      const a = band(s, at.x, at.y, ['hero', 'swordsman']);
      a.ship = t === 'ocean';
      let met = 0;
      for (let k = 0; k < 1500; k++) {
        const kind = rollEncounter(s, a);
        if (!kind) continue;
        met++;
        expect(ENCOUNTERS[kind].terrain).toContain(t);
        expect(rollEncounter(s, a)).toBeNull();
        a.met = undefined;
      }
      expect(met, t).toBeGreaterThan(3);
      expect(met, t).toBeLessThan(200);
    }
    const at = wild(s, 'forest');
    s.roads[at.y * s.width + at.x] = 1;
    const a = band(s, at.x, at.y, ['hero']);
    for (let k = 0; k < 300; k++) expect(rollEncounter(s, a)).toBeNull();
  });

  it('never happen in Classic, as in the original', () => {
    const s = game('core');
    for (const t of ['forest', 'mountains', 'hills', 'tundra', 'ocean'] as TerrainId[]) {
      const at = wild(s, t), a = band(s, at.x, at.y, ['hero', 'swordsman']);
      a.ship = t === 'ocean';
      for (let k = 0; k < 1500; k++) expect(rollEncounter(s, a)).toBeNull();
    }
  });

  it('grow with the band, pay the winner, and can be slipped away from on land', () => {
    const s = game('extended');
    const at = wild(s, 'forest');
    const few = band(s, at.x, at.y, ['hero', 'swordsman']);
    const many = band(s, at.x, at.y, Array(8).fill('swordsman'));
    expect(encounterFoes(s, many, 'spiders').length).toBeGreaterThan(encounterFoes(s, few, 'spiders').length);
    expect((Object.keys(ENCOUNTERS) as EncounterKind[]).filter((k) => !canSlipAway(k))).toEqual(['kraken']);
    const gold = s.players[0].gold;
    slipAway(s, few.id);
    expect(few.moves).toBe(0);
    expect(few.units).toHaveLength(2);
    const out = settleEncounter(s, many.id, 'bear', undefined, true)!;
    if (out.won) expect(s.players[0].gold).toBe(gold + out.gold);
    else expect(s.players[0].gold).toBe(gold);
  });

  it('can be beaten by a fair band more often than not, and are no walkover for a small one', () => {
    const s = game('extended');
    const at = wild(s, 'forest');
    const sea = wild(s, 'ocean');
    for (const kind of Object.keys(ENCOUNTERS) as EncounterKind[]) {
      const rate = (types: UnitType[]) => {
        let won = 0;
        for (let k = 0; k < 40; k++) {
          const p = kind === 'kraken' ? sea : at;
          const a = band(s, p.x, p.y, types);
          a.ship = kind === 'kraken';
          if (settleEncounter(s, a.id, kind, undefined, true)!.won) won++;
          s.armies = [];
        }
        return won / 40;
      };
      const strong = rate(['hero', 'swordsman', 'swordsman', 'swordsman', 'archer', 'archer']);
      const lone = rate(['swordsman']);
      expect(strong, kind).toBeGreaterThan(0.5);
      expect(lone, kind).toBeLessThan(0.5);
    }
  });
});

describe('towns and their castles', () => {
  it('keep no farmers from forts up, and more bows the bigger they are', () => {
    for (let size = 3; size <= 5; size++) {
      const men = Array.from({ length: militiaCap(size) }, (_, i) => militiaTypeFor(i, size, { x: 3, y: 9 }));
      expect(men.some((t) => t === 'farmer' || t === 'slinger')).toBe(false);
      expect(men.filter((t) => t === 'archer').length).toBeGreaterThanOrEqual(size);
    }
  });

  it('an independent castle rides out against a band that comes close, and mends', () => {
    const s = game();
    const c = s.castles.find((x) => x.level === 1) ?? s.castles[0];
    expect(c.owner).toBeNull();
    s.castles = [c];
    const full = c.garrison.length;
    const a = band(s, c.x + 1, c.y, ['swordsman', 'swordsman']);
    castleSallies(s, 0);
    expect(s.reports[0].join(' ')).toMatch(/garrison of the castle of/);
    expect(s.armies.includes(a) ? c.garrison.length < full || a.units.length < 2 : true).toBe(true);
    c.garrison = c.garrison.slice(0, 1);
    s.armies = [];
    for (let k = 0; k < s.players.length; k++) endTurn(s);
    expect(c.garrison.length).toBeGreaterThan(1);
  });
});

describe('gold and glory', () => {
  it('the treasury tells where its gold comes from', () => {
    const s = game();
    const inc = incomeOf(s, 0);
    expect(inc.taxes.length).toBe(s.settlements.filter((t) => t.owner === 0).length);
    expect(inc.total).toBe([...inc.taxes, ...inc.trade].reduce((n, x) => n + x.amount, 0));
    expect(inc.total).toBeGreaterThan(0);
  });
  it('glory draws up to half as many volunteers again', () => {
    expect(gloryDraw({ victoryPoints: 0 })).toBe(1);
    expect(gloryDraw({ victoryPoints: 40 })).toBeCloseTo(1.2);
    expect(gloryDraw({ victoryPoints: 900 })).toBe(1.5);
  });
});
