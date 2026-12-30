import { describe, expect, it } from 'vitest';
import '../mods';
import { newGame } from './newGame';
import { regionAt, regionsOf, wildness } from './regions';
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
});
