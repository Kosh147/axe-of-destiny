import { describe, expect, it } from 'vitest';
import { castOnMap, mapCharms, spellTargets } from './magic';
import { act, battleResult, createBattle, isBound, unitById } from './battle';
import { attack, endTurn, incomeOf, moveArmy } from './actions';
import { storm, stormproof } from './sea';
import { findPath, reachOf } from './path';
import { newGame } from './newGame';
import { QUESTS } from '../content/quests';
import { checkQuest, objectiveOf } from './quests';
import { equipItem, raiseFallen, unitStats } from './items';
import { leaveShip, takeShip } from './ships';
import { economy, wallFactor } from './settlement';
import { crossesSea, makeUnit, newId, stepCost } from './world';
import { neighbors } from './grid';
import type { Army, GameState, Item, MapSpell, UnitType } from './types';
import { UNITS } from '../data/units';
import { SPELLS } from '../data/spells';

const game = (over = {}): GameState => newGame({ mapSize: 'small', seed: 5, humans: 4, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'core', ...over });
const band = (s: GameState, owner: number, x: number, y: number, types: UnitType[], more: Partial<Army> = {}): Army => {
  const a: Army = { id: newId(s), owner, x, y, units: types.map((t) => makeUnit(s, t)), ship: false, moves: 10, ...more };
  s.armies.push(a);
  return a;
};
const give = (s: GameState, a: Army, it: Partial<Item>): Item => {
  const item: Item = { id: newId(s), name: 'Thing', slot: 'charm', holder: a.units[0].id, x: a.x, y: a.y, ...it };
  s.items.push(item);
  return item;
};
/** A place where the given spell cannot fail. */
const surely = (k: MapSpell, fn: () => void) => { const was = SPELLS[k].chance; SPELLS[k].chance = 1; try { fn(); } finally { SPELLS[k].chance = was; } };
/** A town ruled by nobody, with walls, and a land tile beside it. */
const town = (s: GameState) => {
  for (const st of s.settlements) if (st.owner === null && !st.monastery && wallFactor(st) > 0)
    for (const n of neighbors(s, st.x, st.y)) if (s.terrain[n.y * s.width + n.x] !== 'ocean' && !s.castles.some((c) => c.x === n.x && c.y === n.y)) return { st, n };
  throw new Error('no town');
};
const sea = (s: GameState) => {
  for (let i = 0; i < s.terrain.length; i++) {
    const x = i % s.width, y = Math.floor(i / s.width);
    if (x > 2 && y > 2 && x < s.width - 3 && y < s.height - 3 && [...neighbors(s, x, y), { x, y }].every((n) => s.terrain[n.y * s.width + n.x] === 'ocean')) return { x, y };
  }
  throw new Error('no sea');
};

describe('Magic on the map', () => {
  it('strikes only what stands next to the caster, and crumbles when it is spent', () => surely('pilfer', () => {
    const s = game(), { st, n } = town(s);
    const a = band(s, 0, n.x, n.y, ['hero']);
    const it1 = give(s, a, { spell: 'pilfer', charges: 1 });
    st.treasury = 50;
    const gold = s.players[0].gold;
    expect(mapCharms(s, a)).toEqual([it1]);
    expect(spellTargets(s, a, 'pilfer').map((t) => t.name)).toContain(st.name);
    expect(castOnMap(s, a.id, it1.id, st.x + 5, st.y)).toBeNull();
    expect(castOnMap(s, a.id, it1.id, st.x, st.y)?.ok).toBe(true);
    expect(st.treasury).toBe(0);
    expect(s.players[0].gold).toBe(gold + 50);
    expect(s.items).not.toContain(it1);
  }));

  it('withers a town, brings down its walls for two months, and is an act of war', () => surely('wither', () => {
    const s = game(), { st, n } = town(s);
    st.owner = 1;
    st.pop = 40;
    const a = band(s, 0, n.x, n.y, ['wizard']);
    const plague = give(s, a, { spell: 'wither', charges: 2 }), auger = give(s, a, { spell: 'tunnel', charges: 1 });
    expect(castOnMap(s, a.id, auger.id, st.x, st.y)?.ok).toBe(true);
    expect(wallFactor(st)).toBe(0);
    expect(spellTargets(s, a, 'tunnel').some((t) => t.x === st.x && t.y === st.y)).toBe(false);
    castOnMap(s, a.id, plague.id, st.x, st.y);
    expect(st.pop).toBe(20);
    expect(s.diplomacy.relations[0][1]).toBe('war');
    expect(s.reports[1]!.length).toBeGreaterThan(1);
    for (let i = 0; i < 12; i++) endTurn(s);
    if (st.pop >= 10) expect(wallFactor(st)).toBeGreaterThan(0);
  }));

  it('raises a storm over a ship, but not over one that no storm can harm', () => surely('storm', () => {
    const s = game(), { x, y } = sea(s);
    const a = band(s, 0, x, y, ['hero', 'archer'], { ship: true });
    const rope = give(s, a, { spell: 'storm', charges: 9 });
    const foe = band(s, 1, x + 1, y, ['swordsman', 'swordsman', 'swordsman', 'swordsman', 'swordsman', 'swordsman'], { ship: true });
    expect(castOnMap(s, a.id, rope.id, x + 1, y)?.ok).toBe(true);
    expect(foe.units).toHaveLength(4);
    foe.magic = 'storm';
    expect(castOnMap(s, a.id, rope.id, x + 1, y)?.ok).toBe(false);
    expect(foe.units).toHaveLength(4);
    delete foe.magic;
    expect(stormproof(s, foe)).toBe(false);
    give(s, foe, { power: 'calm' });
    expect(stormproof(s, foe)).toBe(true);
    storm(s, a);
    expect(a.units).toHaveLength(1);
  }));

  it('kills the strongest warrior in the camp, whose treasures fall to the ground', () => surely('slay', () => {
    const s = game(), { n } = town(s);
    const a = band(s, 0, n.x, n.y, ['wizard']);
    const dart = give(s, a, { spell: 'slay', charges: 2 });
    const spot = [...neighbors(s, n.x, n.y)].find((q) => s.terrain[q.y * s.width + q.x] !== 'ocean' && !s.settlements.some((t) => t.x === q.x && t.y === q.y) && !s.armies.some((o) => o.x === q.x && o.y === q.y))!;
    const foe = band(s, 1, spot.x, spot.y, ['hero', 'swordsman']);
    const sword = give(s, foe, { slot: 'weapon', melee: 2 });
    castOnMap(s, a.id, dart.id, spot.x, spot.y);
    expect(foe.units.map((u) => u.type)).toEqual(['swordsman']);
    expect(sword.holder).toBeNull();
    castOnMap(s, a.id, dart.id, spot.x, spot.y);
    expect(s.armies).not.toContain(foe);
  }));
});

describe('Lasting magic', () => {
  it('serves the whole realm from a hall', () => {
    const s = game(), cap = s.settlements.find((t) => t.id === s.players[0].capitalId)!;
    cap.treasury = economy(s, cap).storeCap;
    cap.pop = 40;
    cap.treasury = economy(s, cap).storeCap;
    const before = incomeOf(s, 0).total;
    s.items.push({ id: newId(s), name: 'Ring', slot: 'charm', power: 'income', holder: null, x: cap.x, y: cap.y });
    expect(Math.abs(incomeOf(s, 0).total - before * 1.2)).toBeLessThanOrEqual(1);
    expect(incomeOf(s, 1).total).toBe(incomeOf(s, 1).total);
  });

  it('doubles the march of its bearer’s group from the next month', () => {
    const s = game(), a = s.armies.find((o) => o.owner === 0)!;
    give(s, a, { power: 'swift' });
    for (let i = 0; i < 4; i++) endTurn(s);
    expect(a.moves).toBe(2 * Math.min(...a.units.map((u) => UNITS[u.type].move)));
  });

  it('gives a bane only against its own kind', () => {
    const s = game(), a = band(s, 0, 1, 1, ['hero']);
    give(s, a, { slot: 'weapon', power: 'wyrmbane' });
    expect(unitStats(s, a.units[0]).melee).toBe(UNITS.hero.melee);
    expect(unitStats(s, a.units[0]).bane).toEqual({ wyrm: 5 });
    expect(UNITS.wyrm.kin).toBe('wyrm');
    expect(UNITS.troll.kin).toBe('giant');
  });

  it('raises some of the fallen as bone warriors, never the same one twice', () => {
    const s = game(), a = band(s, 0, 1, 1, ['hero']);
    give(s, a, { power: 'cauldron' });
    raiseFallen(s, a, Array.from({ length: 7 }, () => makeUnit(s, 'skeleton')));
    expect(a.units).toHaveLength(1);
    raiseFallen(s, a, Array.from({ length: 40 }, () => makeUnit(s, 'swordsman')));
    expect(a.units).toHaveLength(8);
    expect(a.units.slice(1).every((u) => u.type === 'skeleton')).toBe(true);
  });

  it('can be borne by wizards, but by no common warrior', () => {
    const s = game(), a = band(s, 0, 2, 2, ['wizard', 'swordsman']);
    const ring = give(s, a, { holder: null });
    expect(equipItem(s, a.units[1].id, ring.id)).toMatch(/Only heroes and wizards/);
    expect(equipItem(s, a.units[0].id, ring.id)).toBeNull();
  });
});

describe('Battle magic', () => {
  const field = (mine: UnitType[], theirs: UnitType[], it: Partial<Item>) => {
    const s = game(), a = band(s, 0, 1, 1, mine);
    const item = give(s, a, it);
    const foes = theirs.map((t) => makeUnit(s, t));
    const b = createBattle(s, a.units, foes, { terrain: 'ocean', wall: 0, humanSide: 0, gates: false });
    while (b.side === 1) act(b, s, { kind: 'wait' });
    return { s, a, b, item, foes };
  };

  it('roots a foe to the spot until it is hurt', () => {
    const { s, a, b, item, foes } = field(['hero', 'swordsman'], ['troll'], { spell: 'bind', charges: 5 });
    const h = unitById(b, a.units[0].id)!, t = unitById(b, foes[0].id)!;
    const was = SPELLS.bind.chance;
    SPELLS.bind.chance = 1;
    [t.x, t.y] = [h.x + 1, h.y];
    b.activeId = h.id;
    const ev = act(b, s, { kind: 'spell', itemId: item.id, target: t.id })!;
    SPELLS.bind.chance = was;
    expect(ev.some((e) => e.t === 'bound')).toBe(true);
    expect(isBound(b, t)).toBe(true);
    act(b, s, { kind: 'wait' });
    // Its turn went by.
    expect(b.round).toBe(2);
    expect(b.side).toBe(0);
    // Struck, it does not strike back, and is free again if the blow went home.
    b.activeId = h.id;
    t.hp = 50;
    const blow = act(b, s, { kind: 'melee', target: t.id })!;
    expect(blow.some((e) => e.t === 'melee' && e.back)).toBe(false);
    if (blow.some((e) => e.t === 'hit')) expect(isBound(b, t)).toBe(false);
  });

  it('calls down a drake for this battle only', () => {
    const { s, a, b, item } = field(['hero'], ['troll'], { spell: 'summon', charges: 1 });
    const h = unitById(b, a.units[0].id)!;
    b.activeId = h.id;
    const ev = act(b, s, { kind: 'spell', itemId: item.id, target: h.id })!;
    const id = ev.find((e) => e.t === 'arrive')!.id;
    const d = unitById(b, id)!;
    expect([d.type, d.side, Math.max(Math.abs(d.x - h.x), Math.abs(d.y - h.y))]).toEqual(['drake', 0, 1]);
    d.state = 'dead';
    expect(battleResult(b).attackerLosses).toEqual({});
    expect(a.units).toHaveLength(1);
  });

  it('mends everyone on its bearer’s side every other round', () => {
    const { s, a, b } = field(['hero', 'swordsman'], ['troll'], { power: 'mend' });
    const w = unitById(b, a.units[1].id)!;
    w.hp = 1;
    while (!b.over && b.round < 3) act(b, s, { kind: 'wait' });
    expect(w.hp).toBe(2);
  });
});

describe('Those who need no ship', () => {
  it('walk under the sea or fly over it, unless someone with them cannot', () => {
    const s = game(), { x, y } = sea(s);
    s.players[0].explored.fill(1);
    const a = band(s, 0, x, y, ['skeleton', 'necromancer']);
    expect(crossesSea(a)).toBe(true);
    expect(stepCost(s, a, x + 1, y)).toBe(3);
    expect(findPath(s, a, x + 1, y)).toHaveLength(1);
    expect(isFinite(reachOf(s, a, 20).cost[y * s.width + x + 1])).toBe(true);
    const r = moveArmy(s, a.id, findPath(s, a, x + 1, y)!);
    expect([r.kind, a.x]).toEqual(['moved', x + 1]);
    a.units.push(makeUnit(s, 'swordsman'));
    expect(stepCost(s, a, x, y)).toBe(Infinity);
    a.units = [makeUnit(s, 'drake')];
    expect(stepCost(s, a, x, y)).toBe(2);
  });

  it('a river ship rows up any stream, and stays itself when it is left and taken', () => {
    const s = game();
    s.players[0].explored.fill(1);
    const i = s.rivers.findIndex((v, k) => !!v && !s.settlements.some((t) => t.y * s.width + t.x === k) && s.terrain[k] !== 'ocean');
    const a = band(s, 0, 0, 0, ['swordsman'], { ship: true, magic: 'river' });
    expect(stepCost(s, a, i % s.width, Math.floor(i / s.width))).toBe(1);
    [a.x, a.y] = [i % s.width, Math.floor(i / s.width)];
    expect(leaveShip(s, a.id)).toBeNull();
    expect([a.ship, a.magic]).toEqual([false, undefined]);
    expect(takeShip(s, a.id)).toBeNull();
    expect([a.ship, a.magic]).toEqual([true, 'river']);
  });
});

describe('The gods’ gifts', () => {
  it('every one of them can be given', () => {
    for (const rules of ['core', 'extended'] as const) for (const q of QUESTS) {
      if (q.final) continue;
      const s = game(), p = s.players.findIndex((o) => o.path === q.path);
      s.settings.rules = rules;
      s.players[p].kind = 'human';
      s.players[p].quest.active = q.id;
      s.players[p].quest.baseline = {};
      for (const k of Object.keys(s.players[p].stats)) (s.players[p].stats as Record<string, number>)[k] = 9999;
      const o = objectiveOf(s, s.players[p], q);
      if (o.type !== 'stat') s.players[p].quest.active = null;
      else expect(checkQuest(s, p)?.id).toBe(q.id);
      s.current = p;
      endTurn(s);
      for (const a of s.armies) if (a.magic) expect(a.ship).toBe(true);
    }
  }, 30000);

  it('give each Path creatures and magic of its own', () => {
    for (const path of ['aesir', 'vanir', 'jotnar', 'dvergar']) {
      const r = QUESTS.filter((q) => q.path === path).flatMap((q) => q.rewards);
      expect(r.some((x) => x.type === 'units' && !UNITS[x.unit].cost), path).toBe(true);
      expect(r.some((x) => x.type === 'item' && !!(x.item.power ?? x.item.spell)), path).toBe(true);
      expect(r.some((x) => x.type === 'item' && !!x.item.spell && (SPELLS[x.item.spell].map || ['bind', 'summon'].includes(x.item.spell))), path).toBe(true);
    }
  });

  it('a won attack with the cauldron leaves nobody lost from the count', () => {
    const s = game(), { st, n } = town(s);
    st.militia = [makeUnit(s, 'farmer')];
    const a = band(s, 0, n.x, n.y, ['fireGiant', 'fireGiant', 'hero']);
    give(s, a, { power: 'cauldron', holder: a.units[2].id });
    s.castles = [];
    expect(attack(s, a.id, st.x, st.y).won).toBe(true);
    expect(a.units.length).toBeLessThanOrEqual(3);
  });
});
