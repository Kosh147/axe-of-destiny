import { describe, expect, it } from 'vitest';
import '../mods';
import { newGame } from './newGame';
import { regionAt, regionsOf, wildness } from './regions';
import { watersOf } from './waters';
import type { GameSettings } from './types';

const world = (more: Partial<GameSettings> = {}) => newGame({ mapSize: 'normal', seed: 7, humans: 1, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended', ...more });

describe('The lands of the world', () => {
  it('have a name each, the same whenever the world is loaded', () => {
    for (const more of [{}, { seed: 8 }, { mod: 'slavic' }, { mod: 'arda', world: 'europe' as const }, { mod: 'britain', world: 'europe' as const }, { world: 'europe' as const }]) {
      const s = world(more), all = regionsOf(s);
      expect(all.length).toBeGreaterThan(12);
      expect(new Set(all.map((r) => r.name)).size).toBe(all.length);
      expect(all.every((r) => r.tale.length > 20)).toBe(true);
      for (const r of all) for (const i of r.tiles) {
        expect(s.terrain[i]).not.toBe('ocean');
        expect(s.terrain[i]).not.toBe('grass');
        expect(regionAt(s, i % s.width, Math.floor(i / s.width))).toBe(r);
      }
      const again = regionsOf(JSON.parse(JSON.stringify(s)));
      expect(again.map((r) => [r.id, r.name, r.tiles.length])).toEqual(all.map((r) => [r.id, r.name, r.tiles.length]));
    }
  });

  it('of an atlas are the ones in the atlas', () => {
    const names = regionsOf(world({ world: 'europe' })).map((r) => r.name);
    expect(names).toEqual(expect.arrayContaining(['The Alps', 'The Carpathians', 'The Pyrenees', 'The Keel']));
    expect(regionsOf(world({ world: 'europe', mod: 'britain' })).map((r) => r.name)).toEqual(expect.arrayContaining(['The Grampians', 'Sherwood', 'Eryri']));
  });

  it('are wild only away from people', () => {
    const s = world(), t = s.settlements.find((q) => q.pop >= 3)!;
    expect(wildness(s, t.x, t.y)).toBeLessThan(0);
    expect(wildness(s, t.x + 1, t.y)).toBeLessThanOrEqual(0);
  });

  it('have rivers, bays and straits with names too', () => {
    const count: Record<string, number> = {};
    for (let seed = 1; seed <= 12; seed++) {
      const s = world({ seed }), all = watersOf(s);
      expect(new Set(all.map((w) => w.name)).size).toBe(all.length);
      for (const w of all) {
        count[w.kind] = (count[w.kind] ?? 0) + 1;
        for (const i of w.tiles) if (w.kind === 'river') expect(s.rivers[i]).toBeGreaterThan(0); else expect(s.terrain[i]).toBe('ocean');
      }
    }
    for (const k of ['river', 'bay', 'strait']) expect(count[k], k).toBeGreaterThan(11);
    const names = (mod?: string) => watersOf(world({ world: 'europe', mod })).map((w) => w.name);
    expect(names()).toEqual(expect.arrayContaining(['The Danube', 'The Rhine', 'The Baltic Sea', 'The Channel', 'The Pillars of Hercules']));
    expect(names('britain')).toEqual(expect.arrayContaining(['The Thames', 'The Irish Sea', 'The Severn']));
    expect(names('arda')).toEqual(expect.arrayContaining(['The Andurin', 'The Sea of Rhûl', 'The Bay of Swans']));
  });
});
