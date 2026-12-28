import { UNITS } from '../data/units';
import { dateOf } from './calendar';
import { describe, expect, it } from 'vitest';
import { applyVictory, attack, colonize, endTurn, moveArmy, recruit } from './actions';
import { resolveBattle } from './combat';
import { idx } from './grid';
import { newGame } from './newGame';
import { findPath } from './path';
import { SAVE_VERSION, type GameState } from './types';
import { makeUnit, settlementById, stepCost } from './world';
import { migrate } from '../save/storage';
import { QUESTS } from '../content/quests';
import { artefactCount, equipItem, itemsOnTile, pickUpItems, unequipItem, unitStats } from './items';
import { availableQuests, checkQuest, chooseQuest, giveDaughter, makeOffering, progress } from './quests';

const game = (seed = 42, goal: 'saga' | 'short' = 'saga'): GameState =>
  newGame({ mapSize: 'small', seed, humans: 1, names: [], goal, shortGoal: 2, difficulty: 'normal', rules: 'extended' });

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
    const target = s.settlements.find((t) => t.owner === null && t.pop > 0 && !t.monastery)!;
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
  it('cycles players; each round is a Norse month, from Einmánuðr (March), and the year turns with Þorri', () => {
    const s = game();
    const year = s.year;
    expect(dateOf(s).month).toBe('Einmánuðr');
    for (let i = 0; i < 4; i++) endTurn(s);
    expect(s.current).toBe(0);
    expect(s.turn).toBe(2);
    expect(dateOf(s)).toMatchObject({ month: 'Gaukmánuðr', year });
    s.turn = 11;
    expect(dateOf(s)).toMatchObject({ month: 'Þorri', year: year + 1 });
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
    expect(p.gold).toBe(1000 - UNITS.swordsman.cost);
    // They cannot march yet, and those who stood ready in the capital still can.
    const here = s.armies.filter((a) => a.owner === 0 && a.x === cap.x && a.y === cap.y);
    expect(here).toHaveLength(2);
    expect(here.map((a) => a.moves > 0).sort()).toEqual([false, true]);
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

describe('quests', () => {
  it('every quest has its own id and every Path has starting quests', () => {
    expect(new Set(QUESTS.map((q) => q.id)).size).toBe(QUESTS.length);
    const s = game();
    for (const p of s.players) expect(availableQuests(p).length).toBeGreaterThan(0);
  });

  it("Völund's quest: give a daughter, get an artefact sword that a hero picks up", () => {
    const s = game();
    const p = s.players[0];
    expect(chooseQuest(s, 0, 'aesir.volund')).toBeNull();
    expect(chooseQuest(s, 0, 'aesir.tjalfi')).not.toBeNull(); // one at a time
    expect(checkQuest(s, 0)).toBeNull();
    expect(giveDaughter(s, 0)).toBeNull();
    expect(p.daughters).toBe(1);
    expect(checkQuest(s, 0)?.id).toBe('aesir.volund');
    expect(p.quest.completed).toContain('aesir.volund');
    expect(p.glory).toBe(60);
    expect(p.quest.justCompleted).toEqual(['aesir.volund']);
    // Next year's check no longer announces it.
    checkQuest(s, 0);
    expect(p.quest.justCompleted).toEqual([]);
    // The sword is laid in the hall of the capital, and the news says so.
    const cap = settlementById(s, p.capitalId)!;
    const sword = itemsOnTile(s, cap.x, cap.y)[0];
    expect(sword?.artefact).toBe(true);
    expect(s.reports[0].some((m) => /laid in your hall/.test(m))).toBe(true);
    expect(artefactCount(s, 0)).toBe(1);
    // The starting hero stands in the capital; he takes it up from his gear, and can lay it down again.
    const army = s.armies.find((a) => a.owner === 0 && a.x === cap.x && a.y === cap.y)!;
    pickUpItems(s, army);
    expect(sword.holder).toBeNull();
    const hero = army.units.find((u) => u.type === 'hero')!;
    expect(equipItem(s, army.units.find((u) => u.type !== 'hero')!.id, sword.id)).toMatch(/heroes/);
    expect(equipItem(s, hero.id, sword.id)).toBeNull();
    expect(unitStats(s, hero).melee).toBe(7);
    expect(artefactCount(s, 0)).toBe(1);
    expect(unequipItem(s, sword.id)).toBeNull();
    expect(itemsOnTile(s, cap.x, cap.y)).toContain(sword);
    // The next tier opens only when every god of the first is satisfied.
    expect(availableQuests(p).map((q) => q.tier)).toEqual([1, 1, 1]);
    p.quest.completed.push('aesir.tjalfi', 'aesir.ratatosk', 'aesir.sif');
    expect(availableQuests(p).map((q) => q.id)).toContain('aesir.groa');
    expect(availableQuests(p).every((q) => q.tier === 2)).toBe(true);
  });

  it('stat objectives count from when the quest was accepted', () => {
    const s = game();
    const p = s.players[0];
    p.stats.raids = 5;
    chooseQuest(s, 0, 'aesir.tjalfi');
    const q = QUESTS.find((x) => x.id === 'aesir.tjalfi')!;
    expect(progress(s, 0, q.objective).value).toBe(0);
    p.stats.raids += 2;
    expect(checkQuest(s, 0)?.id).toBe('aesir.tjalfi');
    expect(s.armies.filter((a) => a.owner === 0).flatMap((a) => a.units).filter((u) => u.type === 'berserker')).toHaveLength(2);
  });

  it('offerings take gold up to what the god asks', () => {
    const s = game();
    s.settings.difficulty = 'hard';
    const p = s.players[0];
    p.quest.completed.push('aesir.volund', 'aesir.tjalfi', 'aesir.ratatosk', 'aesir.sif');
    expect(chooseQuest(s, 0, 'aesir.groa')).toBeNull();
    p.gold = 500;
    expect(makeOffering(s, 0)).toBeNull();
    expect(p.gold).toBe(300);
    expect(checkQuest(s, 0)?.id).toBe('aesir.groa');
  });

  it('short game ends after the goal number of quests', () => {
    const s = game(42, 'short');
    s.players[0].stats.raids = 0;
    chooseQuest(s, 0, 'aesir.volund');
    giveDaughter(s, 0);
    endTurn(s);
    expect(s.over).toBe(false);
    while (s.current !== 0) endTurn(s);
    chooseQuest(s, 0, 'aesir.ratatosk');
    const to = s.players[0].quest.mark!, a = s.armies.find((o) => o.owner === 0)!;
    [a.x, a.y] = [to.x, to.y - 1];
    endTurn(s);
    expect(s.over).toBe(true);
    expect(s.winner).toBe(0);
  });

  it('joins glory and honour of a save from before 0.33', () => {
    const old = JSON.parse(JSON.stringify(game()));
    old.saveVersion = 15;
    for (const p of old.players) { delete p.glory; p.honour = 70; p.victoryPoints = 30; delete p.stats.monasteries; }
    const m = migrate(old);
    expect([m.players[0].glory, m.players[0].stats.monasteries, m.saveVersion]).toEqual([100, 0, SAVE_VERSION]);
  });

  it('migrates a version 1 save', () => {
    const s = game() as any;
    const v1 = JSON.parse(JSON.stringify(s));
    v1.saveVersion = 1;
    delete v1.items;
    delete v1.winReason;
    delete v1.settings.goal;
    for (const p of v1.players) { delete p.quest; delete p.stats; delete p.blessings; delete p.sons; }
    const m = migrate(v1);
    expect(m.saveVersion).toBe(SAVE_VERSION);
    expect(m.lairs).toEqual([]);
    expect(m.settlements[0].built).toEqual([]);
    expect(m.settings.difficulty).toBe('normal');
    expect(m.diplomacy.relations[0][1]).toBe('neutral');
    expect(m.players[0].glory).toBe(50);
    expect(m.items).toEqual([]);
    expect(m.settings.goal).toBe('saga');
    expect(m.players[0].quest.completed).toEqual([]);
    expect(m.players[0].stats.raids).toBe(0);
  });
});

describe('armies, peoples and the wider world', () => {
  it('every Path tree has three or four gods from each of two neighbouring peoples', async () => {
    const { godHome } = await import('../content/gods');
    for (const path of ['aesir', 'vanir', 'jotnar', 'dvergar'] as const) {
      const outside = QUESTS.filter((q) => q.path === path).map((q) => godHome(q.god, q.path)).filter((h) => h !== path);
      const counts = Object.values(outside.reduce<Record<string, number>>((m, h) => ({ ...m, [h]: (m[h] ?? 0) + 1 }), {}));
      expect(counts, path).toHaveLength(2);
      for (const n of counts) expect([3, 4], path).toContain(n);
    }
  });

  it('splits chosen warriors off, ungroups and regroups an army on land', async () => {
    const { joinAll, splitAll, splitArmy } = await import('./actions');
    const s = game();
    const a = s.armies.find((x) => x.owner === 0)!;
    a.ship = false;
    s.terrain[idx(s, a.x, a.y)] = 'grass';
    const [u1, u2] = a.units;
    const id = splitArmy(s, a.id, [u1.id, u2.id]);
    expect(typeof id).toBe('number');
    expect(a.units).toHaveLength(2);
    expect(s.armies.find((x) => x.id === id)!.units.map((u) => u.id)).toEqual([u1.id, u2.id]);
    expect(splitAll(s, a.id)).toBeNull();
    expect(s.armies.filter((x) => x.owner === 0 && x.x === a.x && x.y === a.y)).toHaveLength(3);
    joinAll(s, 0, a.x, a.y);
    const here = s.armies.filter((x) => x.owner === 0 && x.x === a.x && x.y === a.y);
    expect(here).toHaveLength(1);
    expect(here[0].units).toHaveLength(4);
  });

  it('sees in a circle, not a square', async () => {
    const { disc } = await import('./grid');
    const s = game();
    const pts = [...disc(s, 20, 20, 3)];
    expect(pts.some((p) => p.x === 23 && p.y === 23)).toBe(false);
    expect(pts.some((p) => p.x === 23 && p.y === 20)).toBe(true);
  });

  it('has monasteries that cannot be settled', () => {
    const s = game();
    const m = s.settlements.find((t) => t.monastery)!;
    expect(m).toBeTruthy();
    expect(m.militia.slice(0, 6).map((u) => u.type)).toEqual(['monk', 'monk', 'monk', 'monk', 'knight', 'knight']);
  });
});

describe('what the original had: Europe, heroes of each people, wizards, flying ships', () => {
  const europe = (rules: 'core' | 'extended' = 'core') =>
    newGame({ mapSize: 'normal', world: 'europe', seed: 5, humans: 1, names: [], goal: 'saga', shortGoal: 2, difficulty: 'normal', rules });

  it('builds the map of Europe the same way every game, with each people at its seat', () => {
    const a = europe(), b = europe();
    expect(a.terrain).toEqual(newGame({ ...a.settings, seed: 99 }).terrain);
    expect(a.width).toBe(96);
    const seats = a.players.map((p) => settlementById(a, p.capitalId)!.name);
    expect(seats).toEqual(['Birka', 'Áth Cliath', 'Útgard', 'Nidavellir']);
    expect(b.settlements.find((t) => t.name === 'Lindisfarne')?.monastery).toBe(true);
    expect(a.settlements.length).toBeGreaterThan(100);
    expect(a.rivers.filter(Boolean).length).toBeGreaterThan(150);
  });

  it('gives every people its own hero, at the start and from quests and recruiting', async () => {
    const { recruitableFor } = await import('./actions');
    const s = europe();
    const heroes = s.players.map((p) => s.armies.find((a) => a.owner === p.id)!.units[0].type);
    expect(heroes).toEqual(['hero', 'elfLord', 'jotun', 'thane']);
    expect(recruitableFor(s, 3)).toContain('thane');
    expect(recruitableFor(s, 3)).not.toContain('hero');
  });

  it('a flying ship crosses mountains as fast as the sea', () => {
    const s = game();
    const a = s.armies.find((x) => x.owner === 0)!;
    a.sky = true;
    s.players[0].explored.fill(1);
    s.terrain[idx(s, a.x + 1, a.y)] = 'mountains';
    s.terrain[idx(s, a.x + 1, a.y)] = 'ocean';
    const sea = stepCost(s, a, a.x + 1, a.y);
    s.terrain[idx(s, a.x + 1, a.y)] = 'mountains';
    expect(stepCost(s, a, a.x + 1, a.y)).toBe(sea);
    expect(stepCost(s, { ...a, sky: false, ship: false }, a.x + 1, a.y)).toBeGreaterThan(sea);
  });

  it('migrates old heroes to their people', () => {
    const s = game();
    const old: any = JSON.parse(JSON.stringify(s));
    old.saveVersion = 9;
    delete old.settings.world;
    for (const a of old.armies) for (const u of a.units) if (u.type !== 'swordsman' && u.type !== 'archer') u.type = 'hero';
    const m = migrate(old);
    expect(m.armies.find((a) => a.owner === 2)!.units[0].type).toBe('jotun');
    expect(m.settings.world).toBe('random');
  });
});
