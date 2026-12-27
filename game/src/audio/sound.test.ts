import { describe, expect, it } from 'vitest';
import { SAMPLES, SOUND_CREDITS } from './sound';

const files = Object.keys(import.meta.glob('../../public/sounds/*.m4a', { query: '?url' })).map((f) => f.replace(/^.*\/|\.m4a$/g, ''));
const readme = Object.values(import.meta.glob<string>('../../docs/sounds/README.md', { query: '?raw', import: 'default', eager: true }))[0];

describe('Recorded effects', () => {
  it('has a file for every sound, and no stray files', () => {
    expect(files.sort()).toEqual(Object.values(SAMPLES).flat().sort());
  });
  it('credits every maker in the docs as well', () => {
    for (const c of SOUND_CREDITS) expect(readme).toContain(`| [${c.title}](${c.url}) | ${c.by} | ${c.license} |`);
  });
});
