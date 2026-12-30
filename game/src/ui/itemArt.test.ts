import { afterAll, describe, expect, it } from 'vitest';
import { QUESTS, type ItemTemplate } from '../content/quests';
import '../core/lairs';
import { allMods, BASE, tableOf, useMod } from '../core/mods';
import '../mods';
import { ICONS } from './icons';
import { ITEM_ART, itemPic } from './itemArt';

describe('pictures', () => {
  afterAll(() => useMod(BASE));

  it('every treasure of every game has one of its own', () => {
    const all = new Set<string>();
    for (const id of new Set([BASE, ...allMods().map((m) => m.id)])) {
      useMod(id);
      const items: ItemTemplate[] = [...QUESTS.flatMap((q) => q.rewards.flatMap((r) => (r.type === 'item' ? [r.item] : []))), ...tableOf<ItemTemplate[]>('hoard', id), ...tableOf<ItemTemplate[]>('wyrmHoard', id)];
      const names = [...new Set(items.map((i) => i.name))];
      expect(names.length, id).toBeGreaterThan(35);
      expect(names.filter((n) => !ITEM_ART[n]), id).toEqual([]);
      names.forEach((n) => all.add(n));
    }
    expect(Object.keys(ITEM_ART).filter((n) => !all.has(n))).toEqual([]);
    expect(new Set(Object.values(ITEM_ART)).size).toBe(Object.keys(ITEM_ART).length);
    for (const b of Object.values(ITEM_ART)) expect(b).not.toMatch(/undefined|NaN/);
    expect(itemPic({ name: 'Something from an old save', slot: 'weapon' })).toContain('<path');
  });

  it('no two signs of the interface are the same', () => {
    expect(new Set(Object.values(ICONS)).size).toBe(Object.keys(ICONS).length);
  });
});
