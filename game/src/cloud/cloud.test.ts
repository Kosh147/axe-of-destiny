import { describe, expect, it } from 'vitest';
import { newGame } from '../core/newGame';
import { scoreOf, titleFor } from '../core/score';
import type { SaveRecord } from '../save/storage';
import { enter, entriesOf, type HallEntry } from '../save/hall';
import { pack, unpack } from './pack';
import { CloudConflict, settle, sync, type CloudMeta, type CloudStore, type LocalStore } from './sync';

const game = (n: number) => ({ settings: { rules: 'core' }, turn: n }) as unknown as SaveRecord['state'];
let clock = 1000;
const save = (name: string, turn = 1, more: Partial<SaveRecord> = {}): SaveRecord =>
  ({ name, savedAt: ++clock, year: 793, player: 'Ragnhild', state: game(turn), dirty: true, ...more });

/** One browser. */
function device() {
  const m = new Map<string, SaveRecord>();
  let graves: string[] = [];
  const store: LocalStore = {
    all: async () => [...m.values()].map((r) => structuredClone(r)),
    put: async (r) => { m.set(r.name, structuredClone(r)); },
    del: async (n) => { m.delete(n); },
    buried: () => [...graves],
    unbury: (_, n) => { graves = graves.filter((g) => g !== n); },
  };
  return {
    m, store,
    play: (name: string, turn: number) => { const old = m.get(name); m.set(name, { ...save(name, turn), owner: old?.owner, rev: old?.rev }); },
    remove: (name: string) => { m.delete(name); graves.push(name); },
    turn: (name: string) => m.get(name)?.state.turn,
  };
}
function sky() {
  const m = new Map<string, { meta: CloudMeta; json: string }>();
  const store: CloudStore = {
    list: async () => [...m.values()].map((x) => x.meta),
    get: async (n) => m.get(n)?.json ?? null,
    put: async (meta, json, expect) => {
      if ((m.get(meta.name)?.meta.rev ?? null) !== expect) throw new CloudConflict();
      m.set(meta.name, { meta, json });
    },
    del: async (n) => { m.delete(n); },
  };
  return { m, store };
}

describe('cloud saves', () => {
  it('go from one device to another and back', async () => {
    const a = device(), b = device(), c = sky();
    a.play('Saga', 5);
    expect(await sync(a.store, c.store, 'me')).toMatchObject({ up: 1, down: 0, conflicts: [] });
    expect(await sync(b.store, c.store, 'me')).toMatchObject({ up: 0, down: 1 });
    expect(b.turn('Saga')).toBe(5);
    b.play('Saga', 9);
    await sync(b.store, c.store, 'me');
    await sync(a.store, c.store, 'me');
    expect(a.turn('Saga')).toBe(9);
    // Nothing new: nothing travels.
    expect(await sync(a.store, c.store, 'me')).toEqual({ up: 0, down: 0, conflicts: [] });
  });

  it('never overwrite a game that went on in two places', async () => {
    for (const [choice, here, cloud] of [['here', 7, 7], ['cloud', 8, 8], ['both', 8, 8]] as const) {
      const a = device(), b = device(), c = sky();
      a.play('Saga', 5);
      await sync(a.store, c.store, 'me'); await sync(b.store, c.store, 'me');
      a.play('Saga', 7); b.play('Saga', 8);
      await sync(b.store, c.store, 'me');
      const r = await sync(a.store, c.store, 'me');
      expect(r.conflicts).toHaveLength(1);
      expect([a.turn('Saga'), b.turn('Saga')]).toEqual([7, 8]);
      await settle(a.store, c.store, 'me', r.conflicts[0], choice);
      expect((await sync(a.store, c.store, 'me')).conflicts).toEqual([]);
      expect(a.turn('Saga')).toBe(here);
      expect(JSON.parse(c.m.get('Saga')!.json).turn).toBe(cloud);
      expect(a.turn('Saga (2)')).toBe(choice === 'both' ? 7 : undefined);
      expect(c.m.has('Saga (2)')).toBe(choice === 'both');
    }
  });

  it('are deleted everywhere, unless the game went on elsewhere', async () => {
    const a = device(), b = device(), c = sky();
    a.play('Old', 1); a.play('Live', 1);
    await sync(a.store, c.store, 'me'); await sync(b.store, c.store, 'me');
    a.remove('Old'); a.remove('Live'); b.play('Live', 2);
    await sync(a.store, c.store, 'me');
    expect(c.m.size).toBe(0);
    await sync(b.store, c.store, 'me');
    expect(b.turn('Old')).toBeUndefined();
    expect(b.turn('Live')).toBe(2);
    expect([...c.m.keys()]).toEqual(['Live']);
  });

  it('of two people in one browser stay apart', async () => {
    const a = device(), mine = sky(), theirs = sky();
    a.play('Saga', 3);
    await sync(a.store, mine.store, 'me');
    await sync(a.store, theirs.store, 'you');
    expect(theirs.m.size).toBe(0);
    theirs.m.set('Saga', { meta: { name: 'Saga', savedAt: 1, year: 1, player: 'x', rev: 'r' }, json: '{"turn":50}' });
    await sync(a.store, theirs.store, 'you');
    expect(a.turn('Saga')).toBe(3);
  });

  it('keep what is saved while a round is under way', async () => {
    const a = device(), c = sky();
    a.play('Saga', 3);
    const put = c.store.put;
    c.store.put = async (...x) => { await put(...x); if (a.turn('Saga') === 3) a.play('Saga', 4); };
    await sync(a.store, c.store, 'me');
    expect(a.m.get('Saga')).toMatchObject({ dirty: true });
    expect(await sync(a.store, c.store, 'me')).toMatchObject({ up: 1, conflicts: [] });
    expect(JSON.parse(c.m.get('Saga')!.json).turn).toBe(4);
  });

  it('are packed small and come back whole', async () => {
    const text = JSON.stringify(newGame({ mapSize: 'large', humans: 1, seed: 4, names: ['Ратибор', 'B', 'C', 'D'], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' }));
    const data = await pack(text);
    expect(data.length).toBeLessThan(text.length / 8);
    expect(await unpack(data)).toBe(text);
  });
});

describe('the worth of a saga', () => {
  const s = () => newGame({ mapSize: 'small', humans: 1, seed: 4, names: ['A', 'B', 'C', 'D'], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules: 'extended' });
  it('adds up, and is worth more on a harder game', () => {
    const g = s();
    g.players[0].victoryPoints = 600; g.players[0].stats.lairsCleared = 4; g.turn = 100;
    const lost = scoreOf(g, 0);
    g.winner = 0;
    const won = scoreOf(g, 0);
    expect(won.total).toBe(lost.total + 1000 + 500);
    expect(won.parts.reduce((n, x) => n + x.points, 0)).toBe(won.total);
    g.settings.difficulty = 'mythic';
    expect(scoreOf(g, 0).total).toBe(won.total * 2);
    expect(titleFor(0)).toBe('Forgotten by the skalds');
    expect(won.title).toBe('Chosen of the Gods');
  });

  it('is written once for each saga, the best of each table on top', () => {
    const g = { ...s(), gameId: 'x' };
    const [e] = entriesOf(g, 1);
    const at = (id: string, score: number, more: Partial<HallEntry> = {}): HallEntry => ({ ...e, id, score, ...more });
    expect(enter([at('a', 50)], [at('a', 40)]).map((x) => x.score)).toEqual([50]);
    expect(enter([at('a', 50)], [at('a', 90), at('b', 70)]).map((x) => x.id)).toEqual(['a', 'b']);
    const many = Array.from({ length: 30 }, (_, i) => at(`n${i}`, i));
    const kept = enter(many, [at('classic', 1, { rules: 'core' })]);
    expect(kept.filter((x) => x.rules === 'extended')).toHaveLength(20);
    expect(kept.some((x) => x.id === 'classic')).toBe(true);
  });
});
