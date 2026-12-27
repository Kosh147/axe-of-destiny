import { describe, expect, it } from 'vitest';
import { backAboard, joinInto, moveArmy, splitArmy } from './actions';
import { checkQuest, describeReward } from './quests';
import { findPath } from './path';
import { idx } from './grid';
import { newGame } from './newGame';
import { armyById, makeUnit, newId, refreshMoves } from './world';
import { BASE, useMod } from './mods';
import { giftKind, UNIT_HOME } from '../data/units';
import { godHome } from '../content/gods';
import { QUEST_BY_ID, QUESTS } from '../content/quests';
import type { Army, UnitType } from './types';

const fresh = (rules: 'core' | 'extended' = 'core', mod?: string) => newGame({ mapSize: 'small', seed: 5, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules, mod });
/** A ship with a crew at sea, beside a grassy shore to the east. */
function ashore(types: UnitType[] = ['swordsman', 'swordsman', 'archer']) {
  const s = fresh();
  s.lairs = []; s.castles = []; s.settlements = s.settlements.filter((t) => t.id === s.players[0].capitalId);
  for (let y = 4; y < 9; y++) for (let x = 4; x < 12; x++) { const i = idx(s, x, y); s.terrain[i] = x < 8 ? 'ocean' : 'grass'; s.rivers[i] = 0; s.roads[i] = 0; s.players[0].explored[i] = 1; }
  const a: Army = { id: newId(s), owner: 0, x: 7, y: 6, units: types.map((t) => makeUnit(s, t)), ship: true, moves: 0 };
  refreshMoves(a);
  s.armies = [a];
  return { s, a };
}

describe('going ashore', () => {
  it('lets the chosen land while the ship waits at sea with the others', () => {
    const { s, a } = ashore();
    expect(splitArmy(s, a.id, [a.units[0].id])).toMatch(/cannot leave the ship/);
    const id = splitArmy(s, a.id, [a.units[0].id], true) as number;
    const path = findPath(s, armyById(s, id)!, 9, 6)!;
    expect(path.every((p) => s.terrain[idx(s, p.x, p.y)] !== 'ocean')).toBe(true);
    moveArmy(s, id, path);
    const b = armyById(s, id)!;
    expect([b.x, b.ship, a.x, a.ship, a.units.length]).toEqual([9, false, 7, true, 2]);
    expect(backAboard(s, 0).size).toBe(0);
  });

  it('takes back those who did not get ashore', () => {
    const { s, a } = ashore();
    const id = splitArmy(s, a.id, [a.units[0].id], true) as number;
    expect(backAboard(s, 0).get(id)).toBe(a.id);
    expect([s.armies.length, a.units.length]).toEqual([1, 3]);
  });
});

describe('groups on one tile', () => {
  it('join two at a time, as many as there is room for', () => {
    const { s, a } = ashore(['swordsman', 'swordsman', 'archer', 'archer', 'archer']);
    a.x = 9;
    const b: Army = { ...a, id: newId(s), ship: false, units: Array.from({ length: 6 }, () => makeUnit(s, 'swordsman')) };
    refreshMoves(b);
    s.armies.push(b);
    expect(joinInto(s, b.id, a.id)).toBeNull();
    expect([a.units.length, b.units.length, a.ship]).toEqual([8, 3, true]);
    expect(joinInto(s, b.id, a.id)).toMatch(/full/);
    expect(joinInto(s, a.id, b.id, a.units.slice(0, 5).map((u) => u.id))).toBeNull();
    expect(joinInto(s, a.id, b.id)).toMatch(/full/);
    b.units.length = 2;
    expect(joinInto(s, a.id, b.id)).toBeNull();
    expect([s.armies.length, b.units.length, b.ship]).toEqual([1, 5, true]);
  });
});

describe('gifts of the gods', () => {
  it('are warriors of the giver’s own people, in every game', () => {
    for (const mod of [BASE, 'slavic', 'arda', 'britain']) {
      useMod(mod);
      for (const q of QUESTS) for (const r of q.rewards) if (r.type === 'units' || r.type === 'unlock') {
        const giver = godHome(q.god, q.path), home = UNIT_HOME[giftKind(giver, r.unit)];
        expect(home ?? giver, q.id).toBe(giver);
      }
    }
    useMod(BASE);
    const skadi = QUEST_BY_ID.get('aesir.skadi')!;
    expect(describeReward(skadi.rewards[0], 'jotnar')).toBe('2 Trolls');
  });

  it('arrive as they were promised', () => {
    const s = fresh(), p = s.players.find((q) => q.path === 'jotnar')!;
    const q = QUEST_BY_ID.get('jotnar.hodur')!;
    p.quest.active = q.id; p.stats.battlesWon += 50; p.quest.baseline = {};
    expect(checkQuest(s, p.id)?.id).toBe(q.id);
    const cap = s.settlements.find((t) => t.id === p.capitalId)!;
    expect(s.armies.filter((a) => a.owner === p.id && a.x === cap.x && a.y === cap.y).flatMap((a) => a.units).some((u) => u.type === 'hero')).toBe(true);
  });
});
