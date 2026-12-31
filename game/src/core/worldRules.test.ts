import { afterEach, describe, expect, it } from 'vitest';
import { CHAIN_STEPS, CHAINS } from '../content/chains';
import { HERO_NAMES, HERO_WOMEN } from '../content/heroes';
import { FINAL_WAYS, HOLD, QUESTS } from '../content/quests';
import { RULES } from '../data/rules';
import { isHero, isLady, UNITS } from '../data/units';
import '../mods';
import { attack, endTurn, forHire, incomeOf, recruitableFor } from './actions';
import { act, autoResolve, createBattle, legalMoves } from './battle';
import { talesGoOn, tellOn } from './chains';
import { answerMeeting, finishEncounter, meetAt } from './encounters';
import { beginGuide, guideNow } from './guide';
import { idx } from './grid';
import { heroesWon, heroName, learn, riseHero, stoodOutTale, swornReturns } from './heroes';
import { BASE, useMod } from './mods';
import { unitStats } from './items';
import { newGame } from './newGame';
import { checkQuest, secondWay } from './quests';
import { denFell, FORT_COST, inShadow, moveShadow, nobodyBorn, onRiver, owesTribute, restoreFort, specialMonth, takeTribute, taxFactor } from './special';
import { isWinter } from './season';
import { monstersRoam } from './roaming';
import type { Army, GameState, Rules, UnitType } from './types';
import { armyById, castleAt, isGreatRiver, makeUnit, newId, refreshMoves, settlementById, stepCost } from './world';

const game = (mod: string | null, more: object = {}, seed = 5, rules: Rules = 'extended'): GameState => {
  useMod(mod ?? BASE);
  return newGame({ mapSize: 'small', seed, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules, special: true, ...(mod && { mod }), ...more });
};
const band = (s: GameState, x: number, y: number, types: UnitType[], owner = 0): Army => {
  const a: Army = { id: newId(s), owner, x, y, units: types.map((t) => makeUnit(s, t)), ship: false, moves: 0 };
  refreshMoves(a);
  s.armies.push(a);
  return a;
};
const tile = (s: GameState, ok: (i: number) => boolean) => { const i = s.terrain.findIndex((_, k) => ok(k)); return { x: i % s.width, y: Math.floor(i / s.width) }; };
const JAN = 11, JULY = 5;
afterEach(() => useMod(BASE));

describe('Classic by the manual', () => {
  const classic = (more = {}) => game('classic', more, 5, 'core');

  it('has the numbers of the original, and older games keep their own', () => {
    classic();
    expect(UNITS.hero).toMatchObject({ melee: 6, hp: 5, move: 16 });
    expect(RULES.hire).toBe(false);
    expect(forHire('swordsman')).toBe(false);
    const old = game(null, {}, 5, 'core');
    expect(old.settings.mod).toBeUndefined();
    expect(UNITS.hero.move).not.toBe(16);
    expect(forHire('swordsman')).toBe(true);
  });

  it('asks no keep, and takes no toll for the way', () => {
    const s = classic(), inc = incomeOf(s, 0);
    band(s, s.armies[0].x, s.armies[0].y, Array(8).fill('swordsman'));
    band(s, s.armies[0].x, s.armies[0].y, Array(8).fill('swordsman'));
    expect(incomeOf(s, 0).total).toBe(inc.total);
  });

  it('holds a warrior who has a foe beside him, and does not let defenders run', () => {
    const s = classic(), a = band(s, 1, 1, ['swordsman']), d = band(s, 2, 1, ['swordsman', 'swordsman'], 1);
    const fight = () => { const b = createBattle(s, a.units, d.units, { terrain: 'grass', wall: 0, humanSide: 0, gates: false, mobile: [...a.units, ...d.units].map((u) => u.id) }); return b; };
    const b = fight();
    expect(b.zones).toBe(true);
    expect(b.mobile).toEqual(a.units.map((u) => u.id));
    const [me, f1, f2] = b.units;
    Object.assign(me, { x: 5, y: 5 }); Object.assign(f1, { x: 6, y: 5 }); Object.assign(f2, { x: 3, y: 5 });
    // (4, y) lies beside the second foe.
    expect(legalMoves(b, me).some((m) => m.x === 4)).toBe(false);
    useMod(BASE);
    const free = fight(), [m2, g1, g2] = free.units;
    Object.assign(m2, { x: 5, y: 5 }); Object.assign(g1, { x: 6, y: 5 }); Object.assign(g2, { x: 3, y: 5 });
    expect(free.zones).toBeUndefined();
    expect(legalMoves(free, m2).some((m) => m.x === 4)).toBe(true);
  });

  it('has none of the special rules, tales or growing heroes', () => {
    const s = classic();
    s.turn = JAN;
    expect(isWinter(s)).toBe(false);
    expect(s.shadow ?? s.ruins).toBeUndefined();
    const a = band(s, 5, 5, ['hero']);
    for (let k = 0; k < 10; k++) heroesWon(s, 0, a.units, a);
    expect(a.units[0].wins).toBeUndefined();
    for (let k = 0; k < 60; k++) { s.turn++; talesGoOn(s, 0); }
    expect(s.players[0].tale).toBeUndefined();
  });

  it('draws a world to order', () => {
    const part = (s: GameState, t: string) => s.terrain.filter((x) => x === t).length / s.terrain.length;
    const wet = classic({ land: { ocean: 0.7 } }), dry = classic({ land: { ocean: 0.35 } });
    expect(part(wet, 'ocean')).toBeGreaterThan(part(dry, 'ocean') + 0.15);
    expect(part(classic({ land: { forest: 0.7 } }), 'forest')).toBeGreaterThan(part(classic({ land: { forest: 0.1 } }), 'forest') * 2);
  });
});

describe('the rule of each game', () => {
  it('freezes rivers and slows the march in the northern winter', () => {
    const s = game(null), a = band(s, 0, 0, ['swordsman']);
    s.players[0].explored.fill(1);
    const river = tile(s, (i) => isGreatRiver(s, i) && s.terrain[i] === 'grass' && !s.roads[i] && !s.settlements.some((t) => idx(s, t.x, t.y) === i));
    const plain = tile(s, (i) => !s.rivers[i] && s.terrain[i] === 'grass' && !s.roads[i] && !s.settlements.some((t) => idx(s, t.x, t.y) === i));
    s.turn = JULY;
    const summer = [stepCost(s, a, river.x, river.y), stepCost(s, a, plain.x, plain.y)];
    s.turn = JAN;
    expect(isWinter(s)).toBe(true);
    expect(stepCost(s, a, plain.x, plain.y)).toBe(summer[1] + 1);
    expect(stepCost(s, a, river.x, river.y)).toBe(stepCost(s, a, plain.x, plain.y));
    expect(summer[0]).toBeGreaterThan(summer[1]);
    expect(nobodyBorn(s, s.settlements[0])).toBe(true);
    // A game begun before this rule goes on without it.
    delete s.settings.special;
    expect(isWinter(s)).toBe(false);
  });

  it('lets a band collect tribute once a winter, and rivers pay in summer', () => {
    const s = game('slavic'), st = s.settlements.find((t) => t.owner === null && t.pop > 0 && !t.monastery)!;
    st.owner = 0;
    s.turn = JAN;
    const a = band(s, st.x, st.y, ['hero']), gold = s.players[0].gold;
    expect(owesTribute(s, st)).toBe(true);
    const n = takeTribute(s, a, true);
    expect(n).toBeGreaterThan(5);
    expect(s.players[0].gold).toBe(gold + n);
    s.turn++;
    expect(takeTribute(s, a, true)).toBe(0);
    s.turn += 11;
    expect(owesTribute(s, st)).toBe(true);
    s.turn = JULY;
    expect(owesTribute(s, st)).toBe(false);
    const wet = s.settlements.find((t) => onRiver(s, t))!, dry = s.settlements.find((t) => !onRiver(s, t))!;
    expect(taxFactor(s, wet)).toBe(1.25);
    expect(taxFactor(s, dry)).toBe(1);
  });

  it('spreads the shadow, and deeds drive it back', () => {
    const s = game('arda'), m = s.fireMountain!, from = s.shadow!;
    for (let k = 0; k < 40; k++) specialMonth(s);
    expect(s.shadow).toBeGreaterThan(from + 5);
    expect(inShadow(s, m)).toBe(true);
    const lord = s.players.findIndex((p) => p.path === 'jotnar'), free = s.players.findIndex((p) => p.path === 'aesir');
    const st = s.settlements.sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0];
    st.owner = free;
    expect(taxFactor(s, st)).toBeLessThan(1);
    expect(nobodyBorn(s, st)).toBe(true);
    st.owner = lord;
    expect(taxFactor(s, st)).toBeGreaterThan(1);
    const before = s.shadow!;
    denFell(s, lord);
    expect(s.shadow).toBe(before);
    denFell(s, free);
    expect(s.shadow).toBeLessThan(before);
    moveShadow(s, -999);
    expect(s.shadow).toBe(2);
    // It never covers the whole world.
    for (let k = 0; k < 2000; k++) specialMonth(s);
    expect(s.shadow).toBeLessThan(Math.hypot(s.width, s.height) / 3);
  });

  it('has old forts to restore, and raiders who come and go', () => {
    const s = game('britain'), at = { ...s.ruins![0] }, a = band(s, at.x, at.y, ['swordsman']);
    s.players[0].gold = FORT_COST - 1;
    expect(restoreFort(s, a)).toBeTruthy();
    s.players[0].gold = FORT_COST;
    expect(restoreFort(s, a)).toBeNull();
    expect(castleAt(s, at.x, at.y)).toMatchObject({ owner: 0, level: 2 });
    expect(castleAt(s, at.x, at.y)!.garrison.length).toBeGreaterThan(0);
    expect(s.players[0].gold).toBe(0);
    expect(a.moves).toBe(0);
    let seen = 0;
    s.turn = 20;
    for (let k = 0; k < 120; k++) {
      s.turn++;
      monstersRoam(s);
      specialMonth(s);
      const l = s.lairs.filter((o) => o.kind === 'raiders');
      expect(l.length).toBeLessThanOrEqual(1);
      // They never settle down.
      for (const o of l) { expect(o.roams).toBeTruthy(); if (o.roams!.since === s.turn) seen++; }
    }
    expect(seen).toBeGreaterThan(3);
  });
});

describe('the last task', () => {
  it('has another way on every Path, which must be held', () => {
    for (const rules of ['core', 'extended'] as Rules[]) {
      const s = game(rules === 'core' ? 'classic' : null, {}, 5, rules), p = s.players[0], q = QUESTS.find((x) => x.path === p.path && x.final)!;
      p.quest.active = q.id;
      const w = secondWay(s, 0);
      expect(w.value).toBeLessThan(w.target);
      expect(FINAL_WAYS.aesir.type).toBe('artefacts');
      expect(checkQuest(s, 0)).toBeNull();
      const home = settlementById(s, p.capitalId)!;
      for (let k = 0; k < w.target; k++) s.items.push({ id: newId(s), name: 'x', slot: 'charm', artefact: true, holder: null, x: home.x, y: home.y });
      for (let k = 1; k < HOLD; k++) { expect(checkQuest(s, 0)).toBeNull(); expect(secondWay(s, 0).held).toBe(k); }
      // To lose hold of it is to begin again.
      const kept = s.items;
      s.items = [];
      expect(checkQuest(s, 0)).toBeNull();
      expect(secondWay(s, 0).held).toBe(0);
      s.items = kept;
      for (let k = 1; k < HOLD; k++) expect(checkQuest(s, 0)).toBeNull();
      expect(checkQuest(s, 0)?.id).toBe(q.id);
      expect(s.over).toBe(true);
    }
  });
});

describe('heroes who grow', () => {
  it('learn something after three victories and after eight', () => {
    const s = game(null), a = band(s, 5, 5, ['hero', 'swordsman']), u = a.units[0];
    delete u.lady;
    const name = heroName(u);
    expect(HERO_NAMES.aesir).toContain(name);
    for (let k = 0; k < 2; k++) heroesWon(s, 0, a.units, a);
    expect(u.grows).toBeUndefined();
    heroesWon(s, 0, a.units, a);
    expect(u.grows).toHaveLength(3);
    expect(a.units[1].wins).toBeUndefined();
    u.grows = ['strong', 'tough', 'path'];
    const was = unitStats(s, u);
    expect(learn(s, u, 'lucky')).toBe(false);
    expect(learn(s, u, 'strong')).toBe(true);
    expect(unitStats(s, u).melee).toBe(was.melee + 1);
    expect(heroName(u)).toBe(`${name} Hard-hand`);
    for (let k = 0; k < 5; k++) heroesWon(s, 0, a.units, a);
    expect(u.grows).toHaveLength(3);
  });

  it('rise from the common warriors', () => {
    const s = game(null), a = band(s, 5, 5, ['archer', 'swordsman']);
    const n = a.units.length, u = riseHero(s, a)!;
    expect(isHero(u.type)).toBe(true);
    expect(a.units).toHaveLength(n);
    a.units = a.units.filter((x) => isHero(x.type));
    expect(riseHero(s, a)).toBeNull();
    // Now and then a hard fight in the wild brings one forward, and the meeting that follows makes him a hero.
    let stood = 0;
    for (let k = 0; k < 60; k++) {
      s.turn += 10;
      const b = band(s, 5, 5, ['swordsman', 'swordsman', 'swordsman']);
      const out = finishEncounter(s, b.id, 'bear', { attackerWon: true, survivors: new Set(b.units.slice(1).map((x) => x.id)), wounds: new Map() } as never);
      if (out.stoodOut) { stood++; answerMeeting(s, b.id, 'stoodOut', 0); expect(armyById(s, b.id)!.units.filter((x) => isHero(x.type))).toHaveLength(1); }
    }
    expect(stood).toBeGreaterThan(15);
    expect(stood).toBeLessThan(50);
  });

  it('come back from the dead to look for you, once', () => {
    let sworn = 0;
    for (let k = 0; k < 8; k++) {
      const s = game(null, {}, 20 + k), at = tile(s, (i) => s.terrain[i] === 'grass' && !s.settlements.some((t) => idx(s, t.x, t.y) === i));
      s.armies = [];
      const mine = band(s, at.x, at.y, Array(8).fill('hero')), foe = band(s, at.x + 1, at.y, ['hero'], 1);
      if (!attack(s, mine.id, foe.x, foe.y).won || !s.players[0].sworn) continue;
      sworn++;
      const w = s.players[0].sworn!;
      swornReturns(s, 0);
      expect(w.unit).toBeUndefined();
      s.turn = w.back;
      swornReturns(s, 0);
      const b = s.armies.find((o) => o.units.some((u) => u.id === w.unit))!;
      expect(b.owner).toBe(1);
      expect(heroName(b.units[0])).toBe(w.name);
      Object.assign(b, { x: mine.x, y: mine.y - 1 });
      s.terrain[idx(s, b.x, b.y)] = 'grass';
      s.settlements = s.settlements.filter((t) => t.x !== b.x || t.y !== b.y);
      refreshMoves(mine);
      mine.units = Array.from({ length: 8 }, () => makeUnit(s, 'hero'));
      const gold = s.players[0].gold;
      if (attack(s, mine.id, b.x, b.y).won) { expect(s.players[0].gold).toBeGreaterThanOrEqual(gold + 150); expect(s.players[0].sworn!.owner).toBe(-1); }
    }
    expect(sworn).toBeGreaterThan(1);
  });
});

describe('tales in parts', () => {
  it('lead from step to step, and every one comes to an end', () => {
    for (const c of Object.values(CHAINS)) {
      const open = [c.first], seen = new Set<string>();
      while (open.length) {
        const id = open.pop()!;
        if (seen.has(id)) continue;
        seen.add(id);
        expect(CHAIN_STEPS[id], id).toBeTruthy();
        // Somebody without a hero and without silver can always do something.
        expect(CHAIN_STEPS[id].options.some((o) => !o.hero && !o.cost), id).toBe(true);
        for (const o of CHAIN_STEPS[id].options) for (const r of o.outcomes) if (r.next) open.push(r.next);
      }
      expect(seen.size).toBeGreaterThan(2);
    }
  });

  it('wait for one chieftain at a place on the map', () => {
    const s = game(null), p = s.players[0], home = settlementById(s, p.capitalId)!;
    p.gold = 500;
    expect(tellOn(s, 0, 'chest.net', home)).toBe(true);
    const at = p.tale!, theirs = band(s, at.x, at.y, ['swordsman'], 1);
    expect(meetAt(s, theirs)).toBeNull();
    s.armies = s.armies.filter((a) => a !== theirs);
    const a = band(s, at.x, at.y, ['hero', 'swordsman']);
    expect(meetAt(s, a)?.meeting).toBe('chest.net');
    answerMeeting(s, a.id, 'chest.net', 0);
    expect(p.tale?.step).toBe('chest.smith');
    expect(s.sights!.filter((q) => q.for === 0)).toHaveLength(1);
    Object.assign(a, { x: p.tale!.x, y: p.tale!.y });
    meetAt(s, a);
    answerMeeting(s, a.id, 'chest.smith', 2);
    expect(p.tale).toBeUndefined();
    expect(p.taleAt).toBe(s.turn);
  });

  it('begin by themselves, one at a time, and none twice', () => {
    const s = game(null), p = s.players[0];
    for (let k = 0; k < 400; k++) { s.turn++; talesGoOn(s, 0); s.sights = (s.sights ?? []).filter((q) => q.until > s.turn); }
    expect([...p.tales!].sort()).toEqual(Object.keys(CHAINS).sort());
  });
});

describe('the guided start', () => {
  it('goes on as things are done, and then is over', () => {
    const s = game(null), p = s.players[0];
    beginGuide(s, 0);
    expect(guideNow(s, 0)!.at).toBe(1);
    p.quest.active = QUESTS.find((q) => q.path === p.path)!.id;
    expect(guideNow(s, 0)!.at).toBe(2);
    s.armies.find((a) => a.owner === 0)!.x += 1;
    expect(guideNow(s, 0)!.at).toBe(3);
    endTurn(s);
    s.current = 0;
    s.turn++;
    expect(guideNow(s, 0)!.at).toBe(4);
    p.explored.fill(1);
    p.stats.raids++;
    expect(guideNow(s, 0)!.at).toBe(5);
    p.stats.raids++;
    expect(guideNow(s, 0)!.at).toBe(6);
    band(s, 3, 3, ['swordsman']);
    expect(guideNow(s, 0)!.at).toBe(7);
    s.settlements.find((t) => t.owner === null)!.owner = 0;
    p.quest.completed.push('x');
    expect(guideNow(s, 0)).toBeUndefined();
    expect(p.guide).toBeUndefined();
  });
});

describe('women of the sagas', () => {
  it('serve in Extended and stay out of Classic', () => {
    const e = game(null), c = game(null, {}, 5, 'core');
    expect(recruitableFor(e, 0)).toEqual(expect.arrayContaining(['maiden', 'healer']));
    expect(recruitableFor(c, 0)).not.toContain('maiden');
    const born = (s: GameState) => Array.from({ length: 200 }, () => makeUnit(s, 'hero')).filter(isLady).length;
    expect(born(c)).toBe(0);
    expect(born(e)).toBeGreaterThan(50);
    expect(born(e)).toBeLessThan(110);
  });
  it('have names of their own, and rise under them', () => {
    const s = game(null), a = band(s, 5, 5, ['maiden']);
    expect(stoodOutTale(a)).toBe('stoodOutHer');
    const u = riseHero(s, a)!;
    expect(isLady(u)).toBe(true);
    expect(HERO_WOMEN.aesir).toContain(heroName(u));
    expect(stoodOutTale(band(s, 5, 5, ['swordsman']))).toBe('stoodOut');
  });
  it('close the worst wound near them after a round, one point at a time', () => {
    const s = game(null), us = band(s, 5, 5, ['swordsman', 'healer']), foe = band(s, 6, 5, ['swordsman'], 1);
    us.units[0].wounds = 2;
    const b = createBattle(s, us.units, foe.units, { terrain: 'grass', wall: 0, humanSide: 0 });
    const [hurt, healer, enemy] = b.units;
    Object.assign(hurt, { x: 0, y: 0 }); Object.assign(healer, { x: 0, y: 1 });
    const hp = hurt.hp;
    for (const u of b.units) u.state = 'done';
    enemy.state = 'ready'; b.side = 1; b.activeId = enemy.id;
    act(b, s, { kind: 'wait' });
    expect(hurt.hp).toBe(hp + 1);
    autoResolve(b, s);
    expect(b.over).toBeTruthy();
  });
});
