import { afterEach, describe, expect, it } from 'vitest';
import { setLang, translate } from '../i18n/i18n';
import { BASE, useMod } from '../core/mods';
import '../mods/looks';
import { CHART, chartTexts, futhark, runeLines } from './chartWords';

afterEach(async () => { useMod(BASE); await setLang('en'); });

describe('The chart of unknown lands', () => {
  it('is carved in the sixteen runes', () => {
    expect(futhark('Jötunheimar')).toBe('iotunhimar');
    expect(futhark('HÉR ERU DREKAR')).toBe('hir iru trikar');
    expect(runeLines('Gandvík', 20).width).toBeGreaterThan(40);
    for (const x of chartTexts()) expect(futhark(x).length, x).toBeGreaterThan(2);
  });

  it('has no Latin', () => {
    for (const mod of [BASE, 'slavic', 'arda', 'britain']) {
      useMod(mod);
      expect(chartTexts().filter((x) => /\b(mare|terra|oceanus|hic|mappa|ultima|septentrio\w*|incognita)\b/i.test(x))).toEqual([]);
    }
  });

  it('is read in Russian, in both games', async () => {
    await setLang('ru');
    for (const mod of [BASE, 'slavic', 'arda', 'britain']) {
      useMod(mod);
      expect(chartTexts().filter((x) => /[A-Za-z]/.test(translate(x)))).toEqual([]);
    }
  });

  it('is written in the old spelling in the Slavic tale', () => {
    useMod('slavic');
    expect(CHART.runes).toBe(false);
    expect(chartTexts().filter((x) => !CHART.old[x])).toEqual([]);
  });
});
