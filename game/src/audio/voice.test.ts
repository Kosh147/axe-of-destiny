import { describe, expect, it } from 'vitest';
import { QUESTS } from '../content/quests';
import { PATHS } from '../core/newGame';
import { allMods, BASE, useMod } from '../core/mods';
import '../mods/looks';
import { FILM } from '../ui/opening';

const recorded = new Set(Object.keys(import.meta.glob('../../public/voice/**/*.m4a')).map((f) => f.replace('../../public/voice/', '').replace('.m4a', '')));
const script = Object.values(import.meta.glob<Record<string, Record<string, string[]>>>('../../docs/voice/lines.json', { import: 'default', eager: true }))[0];

describe('The narrator', () => {
  it('has a recording in both languages of every god and every line of the film', () => {
    const lines = [BASE, ...allMods().map((m) => m.id)].flatMap((id) => {
      useMod(id);
      const film = `film/${FILM.voice}`;
      return [...QUESTS.map((q) => `god/${q.id}`), ...['year', 'dream', 'thunder', 'quest'].map((l) => `${film}${l}`),
        ...PATHS.flatMap((p) => [`${film}oath-${p.id}`, `${film}oath-any-${p.id}`])];
    });
    useMod(BASE);
    const missing = lines.flatMap((l) => ['en', 'ru'].filter((g) => !recorded.has(`${g}/${l}`) || !script[l]?.[g]).map((g) => `${g}/${l}`));
    expect(missing).toEqual([]);
  });
});
