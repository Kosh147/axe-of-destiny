// Monster lairs: wolves in the forests, draugar in the barrows, trolls in the hills and,
// rarely, a wyrm on its hoard in the mountains. They never move; they guard treasure.

import type { Rng } from './rng';
import type { GameState, Lair, LairKind, TerrainId, UnitType } from './types';
import { makeUnit, newId } from './world';
import type { ItemTemplate } from '../content/quests';
import { moddable } from './mods';

export interface LairDef {
  name: string;
  /** "the wolves of …" style label used in messages. */
  title: string;
  terrain: TerrainId[];
  guards: [UnitType, number, number][];
  gold: [number, number];
  /** Chance that the hoard holds a treasure. */
  treasure: number;
  weight: number;
}

export const LAIRS: Record<LairKind, LairDef> = {
  wolves:   { name: 'Wolf pack',   title: 'the wolf pack', terrain: ['forest', 'tundra'], guards: [['wolf', 3, 5]], gold: [20, 50], treasure: 0.15, weight: 4 },
  barrow:   { name: 'Barrow',      title: 'the barrow-wights', terrain: ['hills', 'tundra', 'grass'], guards: [['draugr', 2, 4]], gold: [60, 140], treasure: 0.6, weight: 3 },
  trollDen: { name: 'Troll den',   title: 'the troll den', terrain: ['hills', 'mountains', 'forest'], guards: [['troll', 2, 3], ['wolf', 0, 2]], gold: [80, 160], treasure: 0.4, weight: 2 },
  wyrm:     { name: 'Wyrm’s lair', title: 'the wyrm', terrain: ['mountains', 'hills'], guards: [['wyrm', 1, 1]], gold: [300, 500], treasure: 1, weight: 0.7 },
};

/** Treasures found in lairs (artefacts and charms). */
const HOARD: ItemTemplate[] = [
  { name: 'Barrow-blade', slot: 'weapon', melee: 1, artefact: true },
  { name: 'Grave-gold Ring', slot: 'charm', hp: 1, artefact: true },
  { name: 'Wolfskin Cloak', slot: 'armour', hp: 1, artefact: true },
  { name: 'Yew Bow of the Old Kings', slot: 'bow', missile: 1, artefact: true },
  { name: 'Draugr’s Helm', slot: 'armour', melee: 1, artefact: true },
  { name: 'Rune-bone', slot: 'charm', spell: 'fear', charges: 2 },
  { name: 'Ember-stone', slot: 'charm', spell: 'fireball', charges: 2 },
  { name: 'Healing Moss', slot: 'charm', spell: 'heal', charges: 2 },
];

const WYRM_HOARD: ItemTemplate[] = [
  { name: 'Wyrm-scale Byrnie', slot: 'armour', hp: 3, artefact: true },
  { name: 'Dragon-tooth Sword', slot: 'weapon', melee: 2, strikes: 1, artefact: true },
];

/** Something from a common hoard. */
export const hoardTreasure = (r: Rng): ItemTemplate => ({ ...HOARD[Math.floor(r() * HOARD.length)] });

const between = (r: Rng, [lo, hi]: [number, number]) => lo + Math.floor(r() * (hi - lo + 1));

function pickKind(r: Rng, t: TerrainId): LairKind | null {
  const kinds = (Object.keys(LAIRS) as LairKind[]).filter((k) => LAIRS[k].terrain.includes(t));
  if (!kinds.length) return null;
  const total = kinds.reduce((n, k) => n + LAIRS[k].weight, 0);
  let roll = r() * total;
  for (const k of kinds) if ((roll -= LAIRS[k].weight) <= 0) return k;
  return kinds[kinds.length - 1];
}

export function makeLair(s: GameState, r: Rng, kind: LairKind, x: number, y: number): Lair {
  const def = LAIRS[kind];
  const units = def.guards.flatMap(([type, lo, hi]) => Array.from({ length: between(r, [lo, hi]) }, () => makeUnit(s, type)));
  const pool = kind === 'wyrm' ? WYRM_HOARD : HOARD;
  const treasure = r() < def.treasure ? { ...pool[Math.floor(r() * pool.length)] } : null;
  return { id: newId(s), kind, x, y, units, gold: between(r, def.gold), treasure };
}

/** Scatter lairs over the wild, away from settlements (and further from capitals). */
export function placeLairs(s: GameState, r: Rng): void {
  const land = s.terrain.filter((t) => t !== 'ocean').length;
  const wanted = Math.round(land / 90);
  const capitals = s.players.map((p) => s.settlements.find((t) => t.id === p.capitalId)!).filter(Boolean);
  let wyrms = 0;
  for (let tries = 0; tries < wanted * 30 && s.lairs.length < wanted; tries++) {
    const x = Math.floor(r() * s.width), y = Math.floor(r() * s.height);
    const t = s.terrain[y * s.width + x];
    if (t === 'ocean') continue;
    const near = (px: number, py: number, d: number) => Math.max(Math.abs(px - x), Math.abs(py - y)) < d;
    if (s.settlements.some((st) => near(st.x, st.y, 3))) continue;
    if (capitals.some((c) => near(c.x, c.y, 7))) continue;
    if (s.lairs.some((l) => near(l.x, l.y, 4))) continue;
    let kind = pickKind(r, t);
    if (!kind) continue;
    if (kind === 'wyrm' && wyrms >= Math.max(1, Math.round(wanted / 10))) kind = 'trollDen';
    if (kind === 'wyrm') wyrms++;
    s.lairs.push(makeLair(s, r, kind, x, y));
  }
  // Names go round each kind's list, so that none is heard twice until all have been.
  const next: Partial<Record<LairKind, number>> = {};
  for (const l of s.lairs) next[l.kind] = l.name = (next[l.kind] ?? Math.floor(r() * 12)) + 1;
}

// ─── Lore ──────────────────────────────────────────────────────────────────

/** Each lair has its own name and its own trouble, told by the people who live near it. */
const LORE: Record<LairKind, { names: string[]; woes: string[] }> = {
  wolves: {
    names: ['the Grey Pack of Járnvid', 'Sköll’s brood', 'the wolves of the Iron Wood', 'the Moon-howlers', 'the pack of Old One-ear', 'the Hel-hounds of the fells', 'the Red-jaws', 'the pack of Lame Hati', 'the Ice-river pack', 'the grey guests', 'Angrboda’s hounds', 'the Night-runners'],
    woes: [
      'They have learned to take children from the summer pastures.',
      'A she-wolf as big as a horse leads them; folk say she is Angrboda’s get.',
      'No herd is safe within a day’s walk of their den, and the shepherds no longer go out alone.',
      'They howl under the walls at night, and the dogs whine and will not answer.',
    ],
  },
  barrow: {
    names: ['the howe of Kár the Old', 'Glám’s howe', 'the mound of Thráin the Restless', 'the howe of the Nine Brothers', 'Hrapp’s grave', 'the barrow of the Drowned Jarl', 'the howe of Queen Ása', 'Sigurd Snake-foot’s grave', 'the ship-mound of Hálf', 'the Silent Howe', 'the grave of the Twin Spears', 'Thorolf Halt-foot’s howe'],
    woes: [
      'The dead jarl walks at night, and cattle die of fright in their byres.',
      'Lights burn on the mound at midwinter; those who go to look are found frozen in the morning.',
      'He was buried with his gold and will not let it go. He rides the roofs of the farms and breaks their beams.',
      'The draugar were not given their grave-goods, and now they come to take them.',
    ],
  },
  trollDen: {
    names: ['Grýla’s cave', 'the den of Skrám Stone-hand', 'the Troll-wives’ hollow', 'the cave under the Hanging Jaw', 'Bergbúi’s hall', 'the Trolls of Kjölr', 'the hole under Ravenstone', 'Hallmund’s cave', 'the Bone Kitchen', 'the den of Surly Gyda', 'the Drip-stone hall', 'Kráka’s hole'],
    woes: [
      'Trolls come down at dusk and carry off sheep and shepherds alike.',
      'They have dammed the river with boulders, and the valley farms go thirsty.',
      'They turn to stone in daylight, so they raid only in the long nights, and the nights are long now.',
      'The troll-wife calls men by name from the rocks, and those who answer are never seen again.',
    ],
  },
  wyrm: {
    names: ['Fáfnir’s get', 'the wyrm Grafvitnir', 'Orm the Gold-sleeper', 'Nidhogg’s whelp', 'the Ash-breather', 'old Ring-belly'],
    woes: [
      'It sleeps coiled on the gold of drowned kings and poisons the springs.',
      'Its breath has blackened the high pastures for three winters.',
      'It ate a whole ship’s crew who went to steal from its hoard, and it still wears their rings on its claws.',
    ],
  },
};

const pickBy = <T>(list: T[], n: number) => list[Math.abs(n) % list.length];

/** The lair's own name: "Glám’s howe". */
export const lairName = (l: Lair) => pickBy(LORE[l.kind].names, l.name ?? l.id * 7 + l.x);

/** What is wrong there, as the locals tell it. */
export const lairWoe = (l: Lair) => pickBy(LORE[l.kind].woes, l.id * 3 + l.y);

const COMPASS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];

/** "3 months' march north-east of Hrafnsey" (y grows southwards on the map). A turn is a month, and a
 * month's march is some three or four tiles over mixed country. */
export function directionFrom(from: { x: number; y: number; name: string }, to: { x: number; y: number }): string {
  const dx = to.x - from.x, dy = to.y - from.y;
  const d = Math.max(1, Math.round(Math.hypot(dx, dy) / 3.5));
  const sector = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  const dir = COMPASS[(sector + 8) % 8];
  return d === 1 ? `a month’s march ${dir} of ${from.name}` : `${d} months’ march ${dir} of ${from.name}`;
}

/** Every name and tale of the lairs, for checking translations. */
export const lairTexts = (): string[] => [
  ...Object.values(LAIRS).map((l) => l.name),
  ...Object.values(LORE).flatMap((l) => [...l.names, ...l.woes]),
  ...[...HOARD, ...WYRM_HOARD].map((i) => i.name),
];

// What a modification may change (see core/mods.ts).
moddable('lairs', LAIRS);
moddable('hoard', HOARD);
moddable('wyrmHoard', WYRM_HOARD);
moddable('lairLore', LORE);
