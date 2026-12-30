import { describe, expect, it } from 'vitest';
import { incomeOf, endTurn, gloryDraw, moveArmy } from './actions';
import { castleSallies } from './castles';
import { MEETINGS } from '../content/meetings';
import { answerMeeting, canSlipAway, enterLand, encounterFoes, ENCOUNTERS, meetAt, settleMeeting, travellersMove, settleEncounter, slipAway, type EncounterKind } from './encounters';
import { regionAt, regionsOf, wildness } from './regions';
import { unitStats } from './items';
import { newGame } from './newGame';
import { militiaCap, militiaTypeFor } from './settlement';
import type { Army, GameState, Rules, TerrainId, UnitType } from './types';
import { hostileAt, isOpenWater, makeUnit, newId, refreshMoves } from './world';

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
  it('stand on the map where someone travels, and nobody meets them twice', () => {
    const s = game('extended'), at = wild(s, 'forest');
    const a = band(s, at.x, at.y, ['hero', 'swordsman', 'swordsman']);
    let near = 0;
    for (let k = 0; k < 60; k++) {
      s.sights = [];
      travellersMove(s);
      near += s.sights.filter((q) => Math.max(Math.abs(q.x - a.x), Math.abs(q.y - a.y)) <= 3).length;
      for (const q of s.sights) {
        const t = s.terrain[q.y * s.width + q.x];
        expect(q.beast ? ENCOUNTERS[q.beast].terrain : MEETINGS[q.meeting!].terrain).toContain(t);
        // Never on the plains, never where people live.
        expect(t).not.toBe('grass');
        if (t !== 'ocean') expect(wildness(s, q.x, q.y)).toBeGreaterThan(0);
      }
    }
    expect(near).toBeGreaterThan(6);
    expect(near).toBeLessThan(40);
    s.sights = [{ id: 1, x: a.x, y: a.y, meeting: 'stag', until: 99 }];
    expect(meetAt(s, a)?.meeting).toBe('stag');
    expect(meetAt(s, a)).toBeNull();
    // They do not wait for ever.
    s.armies = [];
    s.sights = [{ id: 1, x: a.x, y: a.y, meeting: 'stag', until: s.turn }];
    travellersMove(s);
    expect(s.sights.some((q) => q.id === 1)).toBe(false);
  });

  it('wait in a new land, whose page is written once', () => {
    let met = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const s = game('extended', seed), wilds = (id: number) => regionsOf(s)[id].tiles.map((i) => ({ x: i % s.width, y: Math.floor(i / s.width) })).filter((q) => wildness(s, q.x, q.y) > 0);
      const r = regionsOf(s).find((q) => q.kind === 'forest' && wilds(q.id).length > 12)!, to = wilds(r.id)[3];
      const a = band(s, to.x, to.y, ['hero', 'swordsman']);
      s.sights = [];
      const first = enterLand(s, a);
      expect(first?.region.name).toBe(r.name);
      expect(s.players[0].book).toEqual([{ turn: s.turn, k: 'land', id: r.id }]);
      expect(enterLand(s, a)).toBeNull();
      const q = first!.sight;
      if (!q) continue;
      met++;
      expect(regionAt(s, q.x, q.y)).toBe(r);
      expect(s.players[0].explored[q.y * s.width + q.x]).toBe(1);
      // The computer's bands write no books.
      s.players[1].kind = 'ai';
      expect(enterLand(s, band(s, to.x, to.y, ['hero'], 1))).toBeNull();
    }
    expect(met).toBeGreaterThan(4);
    const s = game('core'), i = regionsOf(s)[0].tiles[0];
    expect(enterLand(s, band(s, i % s.width, Math.floor(i / s.width), ['hero']))).toBeNull();
  });

  it('stop a band that walks into them, with orders to go on', () => {
    const s = game('extended');
    const y = [...Array(s.height).keys()].find((r) => [...Array(s.width - 5).keys()].some((c) => [0, 1, 2, 3].every((k) => ['grass', 'forest', 'hills'].includes(s.terrain[r * s.width + c + k]) && !hostileAt(s, 0, c + k, r))))!;
    const x = [...Array(s.width - 5).keys()].find((c) => [0, 1, 2, 3].every((k) => ['grass', 'forest', 'hills'].includes(s.terrain[y * s.width + c + k]) && !hostileAt(s, 0, c + k, y)))!;
    const a = band(s, x, y, ['hero', 'swordsman']);
    a.moves = 50;
    s.sights = [{ id: 1, x: x + 1, y, meeting: 'toll', until: 99 }];
    const r = moveArmy(s, a.id, [1, 2, 3].map((k) => ({ x: x + k, y, cost: k })));
    expect(r).toMatchObject({ kind: 'meeting', meeting: 'toll', steps: 1 });
    expect(a.dest).toEqual({ x: x + 3, y });
  });

  it('every choice can be made, and those for heroes only by heroes', () => {
    const s = game('extended'), at = wild(s, 'forest');
    for (const [id, def] of Object.entries(MEETINGS)) {
      expect(def.options.some((o) => !o.hero && !o.cost), id).toBe(true);
      def.options.forEach((o, i) => {
        for (let k = 0; k < 6; k++) {
          s.players[0].gold = 500;
          s.armies = [];
          const a = band(s, at.x, at.y, ['hero', 'swordsman', 'archer']), folk = band(s, at.x, at.y, ['swordsman', 'archer']);
          const out = answerMeeting(s, a.id, id, i)!;
          expect(out.text.length).toBeGreaterThan(5);
          expect(a.units.every((u) => (u.wounds ?? 0) < unitStats(s, u).hp)).toBe(true);
          expect(answerMeeting(s, folk.id, id, i) === null).toBe(!!o.hero);
        }
      });
      s.players[0].gold = 0;
      const a = band(s, at.x, at.y, ['swordsman', 'archer']);
      settleMeeting(s, a.id, id);
    }
  });

  it('never happen in Classic, as in the original', () => {
    const s = game('core'), at = wild(s, 'forest');
    band(s, at.x, at.y, ['hero', 'swordsman']);
    for (let k = 0; k < 200; k++) travellersMove(s);
    expect(s.sights ?? []).toEqual([]);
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
        for (let k = 0; k < 150; k++) {
          const p = kind === 'kraken' ? sea : at;
          const a = band(s, p.x, p.y, types);
          a.ship = kind === 'kraken';
          if (settleEncounter(s, a.id, kind, undefined, true)!.won) won++;
          s.armies = [];
        }
        return won / 150;
      };
      const strong = rate(['hero', 'swordsman', 'swordsman', 'swordsman', 'archer', 'archer']);
      const lone = rate(['swordsman']);
      expect(strong, kind).toBeGreaterThan(0.5);
      expect(lone, kind).toBeLessThan(0.65);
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
  it('a great name draws more volunteers, a shamed one fewer', () => {
    expect(gloryDraw({ glory: 50 })).toBe(1);
    expect(gloryDraw({ glory: 0 })).toBeCloseTo(0.6);
    expect(gloryDraw({ glory: 900 })).toBeCloseTo(1.8);
  });
});
