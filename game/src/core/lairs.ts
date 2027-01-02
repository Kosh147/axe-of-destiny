// Monster lairs: wolves in the forests, draugar in the barrows, trolls in the hills and,
// rarely, a wyrm on its hoard in the mountains. They never move; they guard treasure.

import { rand, type Rng } from './rng';
import type { GameState, Lair, LairKind, TerrainId, UnitType } from './types';
import { makeUnit, newId } from './world';
import type { ItemTemplate } from '../content/quests';
import { moddable } from './mods';
import { difficultyOf } from '../data/difficulty';

export interface LairDef {
  name: string;
  /** "the wolves of …" style label used in messages. */
  title: string;
  terrain: TerrainId[];
  guards: [UnitType, number, number][];
  /** A den left alone grows: a newcomer of this kind now and then, until there are so many warriors in all. */
  grows: [UnitType, number];
  gold: [number, number];
  /** Chance that the hoard holds a treasure. */
  treasure: number;
  weight: number;
}

export const LAIRS: Record<LairKind, LairDef> = {
  wolves:   { name: 'Wolf pack',   title: 'the wolf pack', terrain: ['forest', 'tundra'], guards: [['wolf', 7, 9]], grows: ['wolf', 14], gold: [25, 65], treasure: 0.15, weight: 4 },
  barrow:   { name: 'Barrow',      title: 'the barrow-wights', terrain: ['hills', 'tundra', 'grass'], guards: [['draugr', 4, 6]], grows: ['draugr', 12], gold: [75, 175], treasure: 0.6, weight: 3 },
  trollDen: { name: 'Troll den',   title: 'the troll den', terrain: ['hills', 'mountains', 'forest'], guards: [['troll', 3, 3], ['wolf', 1, 3]], grows: ['troll', 9], gold: [100, 200], treasure: 0.4, weight: 2 },
  wyrm:     { name: 'Wyrm’s lair', title: 'the wyrm', terrain: ['mountains', 'hills'], guards: [['wyrm', 1, 1], ['drake', 1, 2]], grows: ['drake', 4], gold: [375, 625], treasure: 1, weight: 0.7 },
  // They never settle anywhere (no terrain is theirs).
  raiders:  { name: 'Sea raiders', title: 'the raiders', terrain: [], guards: [], grows: ['swordsman', 0], gold: [0, 0], treasure: 0, weight: 0 },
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
  { name: 'Giant-feller', slot: 'weapon', melee: 1, power: 'giantbane', artefact: true },
  { name: 'Ægir’s Cup', slot: 'charm', power: 'calm', artefact: true },
  { name: 'Frozen Rune', slot: 'charm', spell: 'bind', charges: 2 },
  { name: 'Knotted Wind-rope', slot: 'charm', spell: 'storm', charges: 2 },
  { name: 'Thief’s Candle', slot: 'charm', spell: 'pilfer', charges: 1 },
];

const WYRM_HOARD: ItemTemplate[] = [
  { name: 'Wyrm-scale Byrnie', slot: 'armour', hp: 3, artefact: true },
  { name: 'Dragon-tooth Sword', slot: 'weapon', melee: 2, strikes: 1, artefact: true },
  { name: 'Ring of Nine Nights', slot: 'charm', power: 'income', artefact: true },
];

/** Something from a common hoard. */
export const hoardTreasure = (r: Rng): ItemTemplate => ({ ...HOARD[Math.floor(r() * HOARD.length)] });

/** An artefact from a common hoard. */
export const hoardArtefact = (r: Rng): ItemTemplate => { const l = HOARD.filter((h) => h.artefact); return { ...l[Math.floor(r() * l.length)] }; };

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
  const units = def.guards.flatMap(([type, lo, hi]) => Array.from({ length: type === 'wyrm' ? 1 : Math.max(lo - 1, Math.round(between(r, [lo, hi]) * (0.5 + difficultyOf(s).militia / 2))) }, () => makeUnit(s, type)));
  const pool = kind === 'wyrm' ? WYRM_HOARD : HOARD;
  const treasure = r() < def.treasure ? { ...pool[Math.floor(r() * pool.length)] } : null;
  return { id: newId(s), kind, x, y, units, gold: between(r, def.gold), treasure };
}

/** How many lairs a world of this size has when it is young. */
export const lairsWanted = (s: GameState) => Math.round(s.terrain.filter((t) => t !== 'ocean').length / 90);
const wyrmsWanted = (s: GameState) => Math.max(1, Math.round(lairsWanted(s) / 10));

/** Look for a wild spot, away from settlements (and further from capitals), and put a lair there. */
function tryLair(s: GameState, r: Rng, fromTowns: number, fromLairs: number): Lair | null {
  const x = Math.floor(r() * s.width), y = Math.floor(r() * s.height);
  const t = s.terrain[y * s.width + x];
  if (t === 'ocean') return null;
  const near = (p: { x: number; y: number }, d: number) => Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) < d;
  if (s.settlements.some((st) => near(st, s.players.some((p) => p.capitalId === st.id) ? fromTowns + 4 : fromTowns))) return null;
  if (s.lairs.some((l) => near(l, fromLairs))) return null;
  if (s.armies.some((a) => near(a, 2)) || s.castles.some((c) => near(c, 2)) || s.items.some((i) => i.holder === null && near(i, 1))) return null;
  let kind = pickKind(r, t);
  if (!kind) return null;
  if (kind === 'wyrm' && s.lairs.filter((l) => l.kind === 'wyrm').length >= wyrmsWanted(s)) kind = 'trollDen';
  const l = makeLair(s, r, kind, x, y);
  s.lairs.push(l);
  return l;
}

/** Scatter lairs over the wild when the world is made. */
export function placeLairs(s: GameState, r: Rng): void {
  const wanted = lairsWanted(s);
  for (let tries = 0; tries < wanted * 30 && s.lairs.length < wanted; tries++) tryLair(s, r, 3, 4);
  // Names go round each kind's list, so that none is heard twice until all have been.
  const next: Partial<Record<LairKind, number>> = {};
  for (const l of s.lairs) next[l.kind] = l.name = (next[l.kind] ?? Math.floor(r() * 12)) + 1;
}

/** Something creeps into an empty den. In a crowded world it makes do with less room. */
export function newLair(s: GameState): Lair | null {
  const r = () => rand(s);
  for (const [towns, lairs, tries] of [[3, 4, 60], [2, 3, 120], [1, 2, 400]]) for (let k = 0; k < tries; k++) {
    const l = tryLair(s, r, towns, lairs);
    if (!l) continue;
    l.name = Math.floor(r() * 12);
    // A name that nobody living bears, if there is one.
    for (let n = 0; n < 12 && s.lairs.some((o) => o !== l && lairName(o) === lairName(l)); n++) l.name++;
    return l;
  }
  return null;
}

/** Extended: so many months after the last visit the emptied chambers of a den are lived in again (core/dens.ts). */
const FORGETS = 6;

/** The chart of its chambers no longer holds. What was lying about in them is part of the hoard now. */
export function unchart(l: Lair): void {
  for (const r of l.rooms ?? []) l.gold += r.purse ?? 0;
  delete l.rooms;
}

function refill(s: GameState, l: Lair): void {
  unchart(l);
  const least = LAIRS[l.kind].guards.reduce((n, [, lo]) => n + lo, 0);
  while (l.units.length < least) { l.units.unshift(makeUnit(s, LAIRS[l.kind].grows[0])); l.gold += 15; }
}

/** The months that pass make a den stronger, and its hoard larger. */
const GROWTH = 0.05;
function densGrow(s: GameState): void {
  for (const l of s.lairs) {
    if (l.rooms && !l.roams && s.turn - (l.seen ?? s.turn) >= FORGETS) refill(s, l);
    if (l.roams || rand(s) >= GROWTH) continue;
    const [type, most] = LAIRS[l.kind].grows;
    if (l.units.length >= most) continue;
    l.units.push(makeUnit(s, type));
    l.gold += 15;
  }
}

/** Once a month: when most of the dens stand empty, the wild fills them again, and those who live near hear of it. */
export function wildReturns(s: GameState): void {
  densGrow(s);
  if (s.lairs.length >= lairsWanted(s) * 0.4 || rand(s) >= 0.5) return;
  const l = newLair(s);
  if (!l) return;
  for (const p of s.players) {
    if (!p.alive) continue;
    const st = s.settlements.filter((t) => t.owner === p.id && Math.max(Math.abs(t.x - l.x), Math.abs(t.y - l.y)) <= 9)
      .sort((a, b) => Math.hypot(a.x - l.x, a.y - l.y) - Math.hypot(b.x - l.x, b.y - l.y))[0];
    if (st) (s.reports[p.id] ??= []).push(`The wild stirs: folk speak of ${lairName(l)}, ${directionFrom(st, l)}.`);
  }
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
  raiders: { names: ['the raiders from over the sea'], woes: ['Nobody knows what they call themselves. They did not stay to talk.'] },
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
