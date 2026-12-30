import { afterEach, describe, expect, it } from 'vitest';
import { allMods, useMod } from '../core/mods';
import '../mods';
import '../mods/looks';
import { TOWNS_OF } from './townArt';

afterEach(() => useMod('norse'));

describe('Towns', () => {
  it('look different for each people, in every game', () => {
    for (const id of new Set(['norse', ...allMods().map((m) => m.id)])) {
      useMod(id);
      const kinds = (['none', 'man', 'elf', 'giant', 'dwarf'] as const).map((r) => TOWNS_OF[r]);
      expect(new Set(kinds.map((t) => `${t.house}:${t.tower}:${t.crown}`)).size, id).toBe(5);
    }
  });
});
