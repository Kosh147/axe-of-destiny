import { describe, expect, it } from 'vitest';
import { CUES, cueFor, TRACKS } from './music';

const files = Object.keys(import.meta.glob('../../public/music/*.m4a', { query: '?url' })).map((f) => f.replace(/^.*\/|\.m4a$/g, ''));
const credits = Object.values(import.meta.glob<string>('../../public/music/CREDITS.md', { query: '?raw', import: 'default', eager: true }))[0];

describe('Recorded music', () => {
  it('has a file for every track, and no stray files', () => {
    expect(files.sort()).toEqual(Object.keys(TRACKS).sort());
  });
  it('plays every track somewhere, and every cue has a track', () => {
    expect([...new Set(Object.values(CUES).flat())].sort()).toEqual(Object.keys(TRACKS).sort());
    expect(Object.values(CUES).every((c) => c.length > 0)).toBe(true);
  });
  it('credits every track', () => {
    for (const t of Object.values(TRACKS)) expect(credits).toContain(`| ${t.title} | ${t.by} |`);
  });
});

describe('Music of the peoples', () => {
  it('gives each of them their own events, and falls back on the common tracks', () => {
    const events = ['victory', 'defeat', 'war', 'quest', 'feast', 'battle.monster'] as const;
    for (const e of events) expect(new Set((['aesir', 'vanir', 'jotnar', 'dvergar'] as const).map((p) => CUES[cueFor(e, p)]![0])).size).toBeGreaterThanOrEqual(3);
    expect(cueFor('victory', 'aesir')).toBe('victory');
    expect(cueFor('title', 'vanir')).toBe('title');
  });
});
