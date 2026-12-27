import { BASE, useMod } from '../core/mods';
import '../mods/looks';
import { describe, expect, it } from 'vitest';
import { PAINTINGS, paintingUrl, storyboard, titleScene, type Painting } from './opening';

const credits = Object.values(import.meta.glob<string>('../../docs/paintings/README.md', { query: '?raw', import: 'default', eager: true }))[0];
const told = (text: string) => ({ text, line: text });
const plan = (n: number) => storyboard({ year: told('a'), dream: told('b'), thunder: told('c'), oaths: Array.from({ length: n }, (_, i) => told(`oath ${i}`)), quest: told('d') });

describe('The opening film', () => {
  it('has a file and a source for every painting', () => {
    for (const p of Object.keys(PAINTINGS) as Painting[]) {
      expect(paintingUrl(p), p).toBeTruthy();
      expect(credits).toContain(`| ${p} |`);
    }
    expect(titleScene()).toContain(paintingUrl('hunt'));
  });
  it.each([['slavic', 'bogatyrs'], ['arda', 'vesuvius'], ['britain', 'riders']] as const)('is told over pictures of its own in the game %s', (id, menu) => {
    const before = plan(1);
    useMod(id);
    const { shots } = plan(1);
    expect(titleScene()).toContain(paintingUrl(menu));
    useMod(BASE);
    for (const s of shots) { expect(PAINTINGS[s.painting], s.painting).toBeTruthy(); expect(paintingUrl(s.painting)).toBeTruthy(); }
    expect(shots.filter((s, i) => s.painting === before.shots[i].painting)).toEqual([]);
    expect(shots.map((s) => [s.at, s.blend])).toEqual(before.shots.map((s) => [s.at, s.blend]));
    expect(plan(1)).toEqual(before);
  });
  it('tells every chieftain’s oath, one caption at a time, with the shots in order', () => {
    for (const n of [0, 1, 4]) {
      const { shots, captions, title } = plan(n);
      expect(captions).toHaveLength(4 + n);
      captions.forEach((c, i) => { expect(c.until - c.at).toBeGreaterThan(4); if (i) expect(c.at).toBeGreaterThanOrEqual(captions[i - 1].until); });
      shots.forEach((s, i) => { if (i) expect(s.at).toBeGreaterThan(shots[i - 1].at + shots[i - 1].blend); });
      expect(title).toBeGreaterThan(captions[captions.length - 1].until);
      expect(shots.filter((s) => !s.blend && s.at).map((s) => s.at)).toEqual([10.5, 14.3]);
    }
  });
});
