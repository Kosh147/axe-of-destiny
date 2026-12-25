// The words on the chart of lands nobody has been to. The Northern chart is lettered in runes, with the Old
// Norse reading beneath; a modification may letter it otherwise. No Latin: no monk had a hand in this one.

import { moddable } from '../core/mods';

export type Beast = 'serpent' | 'whale' | 'kraken' | 'maelstrom' | 'mermaid' | 'giant' | 'dragon' | 'tree' | 'wolf' | 'troll' | 'ship';

export const CHART = moddable('chart', {
  /** True: large names are carved in runes. False: they are written as `old` gives them. */
  runes: true,
  title: ['Kringla heimsins', 'Norðrlönd'],
  warning: 'HÉR ERU DREKAR',
  /** Who blows from the north, the east, the south and the west: the four dwarfs that hold up the sky. */
  winds: ['Norðri', 'Austri', 'Suðri', 'Vestri'],
  /** The four letters of the wind rose: norðr, austr, suðr, vestr. */
  quarters: ['n', 'a', 's', 'v'],
  towns: ['Útgarðr', 'Skrælingjar', 'Hvítaborg', 'Jómsborg', 'Svartheimr', 'Gandvík', 'Bjarmaland', 'Kvenland',
    'Risaland', 'Ísaborg', 'Hálogaland', 'Álfheimr', 'Myrkviðr', 'Glæsisvellir', 'Ódáinsakr', 'Járnviðr'],
  seas: ['MYRKVAHAF', 'Dumbshaf', 'Norðrhaf', 'Ginnungagap', 'Úthaf', 'Hafsbotn'],
  lands: ['ÓKUNN LÖND', 'Jötunheimar', 'Hvítramannaland', 'Svartálfaheimr', 'Norðrhálfa', 'Náströnd'],
  /** What travellers say, in small letters. */
  remarks: ['Engi kom aptr', 'Hér búa risar', 'Hér sér eigi sól', 'Gull undir ormi', 'Vargar ok tröll', 'Illt til matar'],
  /** Every beast is named once. */
  beasts: { serpent: 'Miðgarðsormr', whale: 'Lyngbakr', kraken: 'Hafgufa', maelstrom: 'Svelgr', mermaid: 'Margýgr', giant: 'Hrímþurs',
    dragon: 'Fáfnir', tree: 'Yggdrasill', wolf: 'Fenrir', troll: 'Trölla-þing', ship: 'Naglfar' } as Record<Beast, string>,
  /** How a name was once spelled, for charts without runes. */
  old: {} as Record<string, string>,
});

/** Everything written on the chart, for the translators. */
export const chartTexts = (): string[] => [
  ...CHART.title, CHART.warning, ...CHART.winds, ...CHART.towns, ...CHART.seas, ...CHART.lands, ...CHART.remarks, ...Object.values(CHART.beasts),
];

/** The strokes of the sixteen runes, as lines [x, y, x, y] in a box one high, and how wide each one is. */
const STAVES: Record<string, [number, number[][]]> = {
  f: [0.5, [[0, 0, 0, 1], [0, 0.4, 0.4, 0], [0, 0.72, 0.5, 0.2]]],
  u: [0.5, [[0, 0, 0, 1], [0, 0, 0.5, 0.35], [0.5, 0.35, 0.5, 1]]],
  þ: [0.4, [[0, 0, 0, 1], [0, 0.24, 0.4, 0.5], [0.4, 0.5, 0, 0.76]]],
  o: [0.5, [[0.25, 0, 0.25, 1], [0, 0.28, 0.5, 0.48], [0, 0.5, 0.5, 0.7]]],
  r: [0.48, [[0, 0, 0, 1], [0, 0, 0.44, 0.22], [0.44, 0.22, 0.04, 0.5], [0.04, 0.5, 0.48, 1]]],
  k: [0.44, [[0, 0, 0, 1], [0, 0.52, 0.44, 0.06]]],
  h: [0.5, [[0.25, 0, 0.25, 1], [0, 0.3, 0.5, 0.7], [0.5, 0.3, 0, 0.7]]],
  n: [0.46, [[0.23, 0, 0.23, 1], [0, 0.36, 0.46, 0.6]]],
  i: [0, [[0, 0, 0, 1]]],
  a: [0.46, [[0.23, 0, 0.23, 1], [0, 0.6, 0.46, 0.36]]],
  s: [0.4, [[0, 0, 0, 0.58], [0, 0.58, 0.4, 0.4], [0.4, 0.4, 0.4, 1]]],
  t: [0.5, [[0.25, 0, 0.25, 1], [0.25, 0, 0, 0.26], [0.25, 0, 0.5, 0.26]]],
  b: [0.42, [[0, 0, 0, 1], [0, 0, 0.42, 0.25], [0.42, 0.25, 0, 0.5], [0, 0.5, 0.42, 0.75], [0.42, 0.75, 0, 1]]],
  l: [0.36, [[0, 0, 0, 1], [0, 0, 0.36, 0.3]]],
  m: [0.56, [[0.28, 0, 0.28, 1], [0.28, 0.5, 0, 0], [0.28, 0.5, 0.56, 0]]],
  ' ': [0.1, [[0.05, 0.3, 0.05, 0.36], [0.05, 0.64, 0.05, 0.7]]],
};

/** Sixteen runes had to do for every sound: d was cut as t, g as k, p as b, e as i. */
const SOUNDS: Record<string, string> = {
  á: 'a', æ: 'a', ǫ: 'a', e: 'i', é: 'i', í: 'i', j: 'i', y: 'u', ý: 'u', ú: 'u', v: 'u', w: 'u', ó: 'o', ö: 'o', ø: 'o',
  d: 't', ð: 'þ', g: 'k', c: 'k', q: 'k', x: 'k', p: 'b', z: 's', '-': ' ',
};

/** A name in the letters of the Younger Futhark; the same rune is never cut twice running. */
export function futhark(name: string): string {
  return [...name.toLowerCase()].map((c) => SOUNDS[c] ?? c).filter((c, i, all) => c in STAVES && c !== all[i - 1]).join('');
}

/** The lines of a carved name `size` high, centred on nought, and its width. */
export function runeLines(name: string, size: number, gap = 0.3): { lines: number[][]; width: number } {
  const word = futhark(name);
  const lines: number[][] = [];
  let x = 0;
  for (const c of word) {
    const [w, strokes] = STAVES[c];
    for (const [a, b, d, e] of strokes) lines.push([(x + a) * size, (b - 0.5) * size, (x + d) * size, (e - 0.5) * size]);
    x += w + gap;
  }
  const width = Math.max(0, x - gap) * size;
  return { lines: lines.map(([a, b, c, d]) => [a - width / 2, b, c - width / 2, d]), width };
}
