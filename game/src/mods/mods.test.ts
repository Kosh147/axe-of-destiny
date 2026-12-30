import { afterEach, describe, expect, it } from 'vitest';
import { activeMod, addMod, allMods, BASE, modOf, moddable, tableNames, tableOf, useMod } from '../core/mods';
import './looks';
import { MONTHS } from '../core/calendar';
import { EUROPE_TOWNS, europeMap } from '../core/europe';
import { LAIRS } from '../core/lairs';
import { isGreatRiver } from '../core/world';
import { newGame, PATHS } from '../core/newGame';
import { playAiTurn } from '../core/ai';
import { endTurn } from '../core/actions';
import { QUEST_BY_ID, QUESTS, type QuestDef } from '../content/quests';
import { godHome } from '../content/gods';
import '../content/humor';
import '../content/lore';
import '../content/sayings';
import '../i18n/i18n';
import '../ui/opening';
import '../render/townArt';
import '../render/fogArt';
import '../audio/music';
import '../ui/ornaments';
import { UNITS } from '../data/units';
import { EMBLEMS } from '../ui/art';
import { portrait } from '../ui/portraits';
import { sceneUrl, type SceneKind } from '../ui/scenes';
import { migrate } from '../save/storage';

const opts = (over = {}) => ({ mapSize: 'small' as const, humans: 0, seed: 7, names: ['A', 'B', 'C', 'D'], goal: 'saga' as const, shortGoal: 10, difficulty: 'normal' as const, rules: 'extended' as const, ...over });
const tables = () => JSON.stringify({ PATHS, UNITS, QUESTS, MONTHS, LAIRS, EUROPE_TOWNS, map: europeMap(), byId: [...QUEST_BY_ID.keys()], homes: QUESTS.map((q) => godHome(q.god, q.path)), faces: QUESTS.slice(0, 5).map((q) => portrait(q.god, q.path)) });
const original = tables();

afterEach(() => useMod(BASE));

describe('Modifications', () => {
  it('leave nothing behind', () => {
    for (const m of allMods()) {
      useMod(m.id);
      expect(tables()).not.toBe(original);
      useMod(BASE);
      expect(tables()).toBe(original);
    }
  });

  it('never touch Classic, whatever its settings say', () => {
    const classic = JSON.stringify(newGame(opts({ rules: 'core' })));
    useMod('slavic');
    expect(JSON.stringify(newGame(opts({ rules: 'core' })))).toBe(classic);
    expect(activeMod()).toBe(BASE);
    expect(modOf({ rules: 'core', mod: 'slavic' })).toBe(BASE);
  });

  it('may change only tables that exist', () => {
    for (const m of allMods()) expect(Object.keys(m.tables).filter((t) => !tableNames().includes(t)), m.id).toEqual([]);
  });

  it('merge objects, replace lists, and see a copy of the original', () => {
    const t = moddable('test.table', { a: { x: 1, y: 2 }, list: [1, 2, 3] }), inner = t.a;
    addMod({ id: 'test', name: 'Test', blurb: '', tables: { 'test.table': { a: { y: 5 }, list: [9] } } });
    useMod('test');
    expect(t).toEqual({ a: { x: 1, y: 5 }, list: [9] });
    expect(t.a).toBe(inner);
    addMod({ id: 'test', tables: { 'test.table': (b: typeof t) => { b.list.push(4); return { ...b, a: { x: 0, y: 0 } }; } } });
    useMod(BASE);
    useMod('test');
    expect(t).toEqual({ a: { x: 0, y: 0 }, list: [1, 2, 3, 4] });
    useMod(BASE);
    expect(t).toEqual({ a: { x: 1, y: 2 }, list: [1, 2, 3] });
    expect(() => useMod('nowhere')).toThrow();
  });

  it.each([BASE, 'slavic', 'arda', 'britain'])('a god stands on the same tier in every tree, and nobody asks for help in the last task (%s)', (mod) => {
    useMod(mod);
    const tiers = new Map<string, Set<number>>();
    for (const q of QUESTS) tiers.set(q.god, (tiers.get(q.god) ?? new Set()).add(q.tier));
    expect([...tiers].filter(([, t]) => t.size > 1).map(([god, t]) => `${god}: ${[...t]}`)).toEqual([]);
    expect(QUESTS.filter((q) => q.tier === 6 && godHome(q.god, q.path) !== q.path)).toEqual([]);
    for (const p of PATHS) {
      const tree = QUESTS.filter((q) => q.path === p.id), heroes = tree.flatMap((q) => q.rewards).reduce((n, r) => n + (r.type === 'units' && r.unit === 'hero' ? r.count : 0), 0);
      expect(tree, p.id).toHaveLength(p.id === 'aesir' ? 25 : 21);
      expect(heroes, p.id).toBeGreaterThanOrEqual(5);
    }
  });

  it('old saves keep the favour of gods whose quests have passed to others', () => {
    const s = JSON.parse(JSON.stringify(newGame(opts({ mod: 'slavic' }))));
    s.saveVersion = 16;
    s.players[1].quest = { ...s.players[1].quest, active: 'vanir.perun', completed: ['vanir.rusalka', 'vanir.stribog'] };
    const q = migrate(s).players[1].quest;
    expect([q.active, ...q.completed]).toEqual(['vanir.dazhbog', 'vanir.rusalka', 'vanir.herdsman']);
  });

  it('are named in saves, and an unknown one is refused', () => {
    const s = newGame(opts({ mod: 'slavic' }));
    expect(migrate(JSON.parse(JSON.stringify(s))).settings.mod).toBe('slavic');
    expect(() => migrate({ ...JSON.parse(JSON.stringify(s)), settings: { ...s.settings, mod: 'nowhere' } })).toThrow(/modification/);
  });
});

describe('The Slavic tale', () => {
  it('asks and gives exactly what the saga does', () => {
    const base = tableOf<QuestDef[]>('quests'), own = tableOf<QuestDef[]>('quests', 'slavic');
    const bones = (q: QuestDef) => ({ path: q.path, tier: q.tier, final: q.final, objective: q.objective, rewards: q.rewards.map((r) => (r.type === 'item' ? { ...r, item: { ...r.item, name: '' } } : r.type === 'blessing' ? { ...r, blessing: { ...r.blessing, name: '' } } : r)) });
    expect(own.map(bones)).toEqual(base.map(bones));
    expect(new Set(own.map((q) => q.id)).size).toBe(88);
    expect(own.filter((q) => base.some((b) => b.id === q.id || b.god === q.god || b.title === q.title || b.text === q.text)).map((q) => q.id)).toEqual([]);
    const strength = (mod?: string) => Object.values(tableOf<typeof UNITS>('units', mod)).map(({ name, plural, short, ...rest }) => rest);
    expect(strength('slavic')).toEqual(strength());
  });

  it('gives every god a home, a face and a sign, and borrows few from other peoples', () => {
    useMod('slavic');
    const faces = tableOf<Record<string, object>>('portraits', 'slavic'), signs = tableOf<Record<string, string>>('godEmblems', 'slavic');
    for (const q of QUESTS) {
      expect(faces[q.god], q.god).toBeTruthy();
      expect(EMBLEMS[signs[q.god]], q.god).toBeTruthy();
      expect(portrait(q.god, q.path)).toMatch(/[Ⰰ-ⱞ]/);
    }
    for (const p of PATHS) expect(new Set(QUESTS.filter((q) => q.path === p.id).map((q) => godHome(q.god, p.id)).filter((h) => h !== p.id)).size, p.id).toBeLessThanOrEqual(2);
    for (const k of Object.keys(tableOf<object>('scenes', 'slavic')) as SceneKind[]) expect(sceneUrl(k), k).toBeTruthy();
  });

  it('puts four capitals on the map of Europe', () => {
    const s = newGame(opts({ mod: 'slavic', world: 'europe', mapSize: 'normal' }));
    expect(PATHS.map((p) => s.settlements.find((t) => t.id === s.players.find((q) => q.path === p.id)!.capitalId)!.name)).toEqual(['Kyiv', 'Dubrovnik', 'Lukomorye', 'Zavolochye']);
    expect(s.year).toBe(862);
    // Every capital can send a ship out, down a great river if need be.
    for (const p of s.players) {
      const c = s.settlements.find((t) => t.id === p.capitalId)!, seen = new Set<number>(), next = [[c.x, c.y]];
      while (next.length) {
        const [x, y] = next.pop()!;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          const X = x + dx, Y = y + dy, i = Y * s.width + X;
          if (X < 0 || Y < 0 || X >= s.width || Y >= s.height || seen.has(i) || (s.terrain[i] !== 'ocean' && !(s.rivers[i] && isGreatRiver(s, i)))) continue;
          seen.add(i);
          next.push([X, Y]);
        }
      }
      expect(seen.size, c.name).toBeGreaterThan(40);
    }
  });

  it('is played by the computer for three years', () => {
    const s = newGame(opts({ mod: 'slavic' }));
    for (let i = 0; i < 3 * 12 * 4 && !s.over; i++) { playAiTurn(s); endTurn(s); }
    expect(s.players.some((p) => p.stats.battlesWon > 0)).toBe(true);
    expect(s.players.flatMap((p) => p.quest.completed).every((q) => QUEST_BY_ID.has(q))).toBe(true);
  }, 90000);
});

describe('The Tale of Arna', () => {
  it('asks and gives exactly what the saga does', () => {
    const base = tableOf<QuestDef[]>('quests'), own = tableOf<QuestDef[]>('quests', 'arda'), slavic = tableOf<QuestDef[]>('quests', 'slavic');
    const bones = (q: QuestDef) => ({ path: q.path, tier: q.tier, final: q.final, objective: q.objective, rewards: q.rewards.map((r) => (r.type === 'item' ? { ...r, item: { ...r.item, name: '' } } : r.type === 'blessing' ? { ...r, blessing: { ...r.blessing, name: '' } } : r)) });
    expect(own.map(bones)).toEqual(base.map(bones));
    expect(new Set([...own, ...slavic, ...base].map((q) => q.id)).size).toBe(3 * 88);
    expect(own.filter((q) => base.some((b) => b.title === q.title || b.text === q.text)).map((q) => q.id)).toEqual([]);
    const strength = (mod?: string) => Object.values(tableOf<typeof UNITS>('units', mod)).map(({ name, plural, short, kin, fastIn, ...rest }) => rest);
    expect(strength('arda')).toEqual(strength());
  });

  it('gives every power a home, a face and a sign, and borrows few from other peoples', () => {
    useMod('arda');
    const faces = tableOf<Record<string, object>>('portraits', 'arda'), signs = tableOf<Record<string, string>>('godEmblems', 'arda');
    for (const q of QUESTS) {
      expect(faces[q.god], q.god).toBeTruthy();
      expect(EMBLEMS[signs[q.god]], q.god).toBeTruthy();
      expect(portrait(q.god, q.path).length).toBeGreaterThan(500);
    }
    for (const p of PATHS) expect(new Set(QUESTS.filter((q) => q.path === p.id).map((q) => godHome(q.god, p.id)).filter((h) => h !== p.id)).size, p.id).toBeLessThanOrEqual(2);
    for (const k of Object.keys(tableOf<object>('scenes', 'arda')) as SceneKind[]) expect(sceneUrl(k), k).toBeTruthy();
  });

  it('has a world of its own, where every seat can be reached from every other', () => {
    for (const mapSize of ['small', 'normal', 'large'] as const) {
      const s = newGame(opts({ mod: 'arda', world: 'europe', mapSize }));
      const seats = PATHS.map((p) => s.settlements.find((t) => t.id === s.players.find((q) => q.path === p.id)!.capitalId)!);
      expect(seats.map((c) => c.name)).toEqual(['Minar Tareth', 'Caras Galdan', 'Barath-gûr', 'Erevor']);
      expect(s.year).toBe(2950);
      const seen = new Set<number>(), next = [[seats[0].x, seats[0].y]];
      while (next.length) {
        const [x, y] = next.pop()!;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          const X = x + dx, Y = y + dy, i = Y * s.width + X;
          if (X < 0 || Y < 0 || X >= s.width || Y >= s.height || seen.has(i) || s.terrain[i] === 'ocean') continue;
          seen.add(i);
          next.push([X, Y]);
        }
      }
      for (const c of seats) expect(seen.has(c.y * s.width + c.x), `${mapSize} ${c.name}`).toBe(true);
      const m = s.fireMountain!, dark = seats[2];
      expect(Math.max(Math.abs(m.x - dark.x), Math.abs(m.y - dark.y)), mapSize).toBeLessThan(14);
    }
    expect(newGame(opts({ mod: 'arda' })).fireMountain).toBeTruthy();
    expect(newGame(opts({ mod: 'slavic' })).fireMountain).toBeUndefined();
  });

  it('is played by the computer for three years', () => {
    const s = newGame(opts({ mod: 'arda' }));
    for (let i = 0; i < 3 * 12 * 4 && !s.over; i++) { playAiTurn(s); endTurn(s); }
    expect(s.players.some((p) => p.stats.battlesWon > 0)).toBe(true);
    expect(s.players.flatMap((p) => p.quest.completed).every((q) => QUEST_BY_ID.has(q))).toBe(true);
  }, 90000);
});

describe('The Matter of Britain', () => {
  it('asks and gives exactly what the saga does', () => {
    const others = [undefined, 'slavic', 'arda'].map((m) => tableOf<QuestDef[]>('quests', m)), own = tableOf<QuestDef[]>('quests', 'britain'), base = others[0];
    const bones = (q: QuestDef) => ({ path: q.path, tier: q.tier, final: q.final, objective: q.objective, rewards: q.rewards.map((r) => (r.type === 'item' ? { ...r, item: { ...r.item, name: '' } } : r.type === 'blessing' ? { ...r, blessing: { ...r.blessing, name: '' } } : r)) });
    expect(own.map(bones)).toEqual(base.map(bones));
    expect(new Set([...own, ...others.flat()].map((q) => q.id)).size).toBe(4 * 88);
    expect(own.filter((q) => base.some((b) => b.title === q.title || b.text === q.text)).map((q) => q.id)).toEqual([]);
    const strength = (mod?: string) => Object.values(tableOf<typeof UNITS>('units', mod)).map(({ name, plural, short, kin, fastIn, ...rest }) => rest);
    expect(strength('britain')).toEqual(strength());
  });

  it('gives every god a home, a face and a sign, and borrows few from other peoples', () => {
    useMod('britain');
    const faces = tableOf<Record<string, object>>('portraits', 'britain'), signs = tableOf<Record<string, string>>('godEmblems', 'britain');
    for (const q of QUESTS) {
      expect(faces[q.god], q.god).toBeTruthy();
      expect(EMBLEMS[signs[q.god]], q.god).toBeTruthy();
      expect(portrait(q.god, q.path), q.god).toMatch(/[ᚁ-ᚚ]/);
    }
    for (const p of PATHS) expect(new Set(QUESTS.filter((q) => q.path === p.id).map((q) => godHome(q.god, p.id)).filter((h) => h !== p.id)).size, p.id).toBeLessThanOrEqual(2);
    for (const k of Object.keys(tableOf<object>('scenes', 'britain')) as SceneKind[]) expect(sceneUrl(k), k).toBeTruthy();
  });

  it('is played on the British Isles, a sheet taller than wide, where every seat lies by one sea', () => {
    for (const mapSize of ['small', 'large'] as const) {
      const s = newGame(opts({ mod: 'britain', world: 'europe', mapSize }));
      expect([s.width, s.height, s.year]).toEqual([64, 96, 600]);
      expect(s.terrain).toHaveLength(64 * 96);
      const seats = PATHS.map((p) => s.settlements.find((t) => t.id === s.players.find((q) => q.path === p.id)!.capitalId)!);
      expect(seats.map((c) => c.name)).toEqual(['Caerleon', 'Tara', 'Craig Phadrig', 'Cantwaraburh']);
      // Everywhere a ship can come from the north-west corner.
      const sea = new Set<number>([0]), next = [[0, 0]];
      expect(s.terrain[0]).toBe('ocean');
      while (next.length) {
        const [x, y] = next.pop()!;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          const X = x + dx, Y = y + dy, i = Y * s.width + X;
          if (X < 0 || Y < 0 || X >= s.width || Y >= s.height || sea.has(i) || s.terrain[i] !== 'ocean') continue;
          sea.add(i);
          next.push([X, Y]);
        }
      }
      for (const c of seats) {
        let near = false;
        for (let dx = -8; dx <= 8; dx++) for (let dy = -8; dy <= 8; dy++) if (sea.has((c.y + dy) * s.width + c.x + dx)) near = true;
        expect(near, c.name).toBe(true);
      }
    }
    const e = newGame(opts({ mod: 'arda', world: 'europe' }));
    expect([e.width, e.height]).toEqual([96, 64]);
  });

  it.each(['random', 'europe'] as const)('is played by the computer for three years (%s)', (world) => {
    const s = newGame(opts({ mod: 'britain', world }));
    for (let i = 0; i < 3 * 12 * 4 && !s.over; i++) { playAiTurn(s); endTurn(s); }
    expect(s.players.some((p) => p.stats.battlesWon > 0)).toBe(true);
    expect(s.players.flatMap((p) => p.quest.completed).every((q) => QUEST_BY_ID.has(q))).toBe(true);
  }, 90000);
});

describe('gods of other peoples', () => {
  it('stand in every tree of every game, at the tier they have at home', () => {
    for (const mod of [BASE, 'slavic', 'arda', 'britain']) {
      useMod(mod);
      const at = new Map(QUESTS.filter((q) => godHome(q.god, q.path) === q.path).map((q) => [q.god, q.tier]));
      for (const p of PATHS) {
        const guests = QUESTS.filter((q) => q.path === p.id && godHome(q.god, p.id) !== p.id);
        expect(guests.length, `${mod} ${p.id}`).toBeGreaterThanOrEqual(5);
        for (const q of guests) if (at.has(q.god)) expect(at.get(q.god), `${mod} ${q.id}`).toBe(q.tier);
      }
    }
    useMod(BASE);
  });
});
