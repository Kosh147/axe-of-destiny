// How a modification writes down its wild lands: name and tale, each with its Russian beside it (content/lands.ts).

import type { LandKind } from '../content/lands';

/** Name, Russian name, tale, Russian tale. */
export type LandList = Record<LandKind, [string, string, string, string][]>;

/** The table 'lands'. */
export const landTable = (l: LandList): Record<LandKind, [string, string][]> =>
  Object.fromEntries(Object.entries(l).map(([k, list]) => [k, list.map(([name, , tale]) => [name, tale])])) as Record<LandKind, [string, string][]>;
/** Its Russian. */
export const landRussian = (l: LandList): Record<string, string> =>
  Object.fromEntries(Object.values(l).flat().flatMap(([name, ru, tale, taleRu]) => [[name, ru], [tale, taleRu]]));
