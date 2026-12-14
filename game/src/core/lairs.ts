// Monster lairs: wolves in the forests, draugar in the barrows, trolls in the hills and,
// rarely, a wyrm on its hoard in the mountains. They never move; they guard treasure.

import type { Rng } from './rng';
import type { GameState, Lair, LairKind, TerrainId, UnitType } from './types';
import { makeUnit, newId } from './world';
import type { ItemTemplate } from '../content/quests';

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
}

export const lairName = (l: Lair) => LAIRS[l.kind].title;
