// Chance meetings in the wild: spiders in the woods, giants in the mountains, a kraken in the deep.
// Extended only. They are rolled as an army marches off the roads, at most once a month for each army. On land the
// army may slip away, at the price of the rest of its march; from a kraken there is nowhere to go.

import { autoResolve, battleResult, createBattle, type Battle, type BattleResult, type Side } from './battle';
import { idx } from './grid';
import { ranAway } from './glory';
import { report } from './news';
import { dropItemsOfDead, pickUpItems, raiseFallen, unitStats } from './items';
import { hoardTreasure } from './lairs';
import { extendedRules } from './quests';
import { rand } from './rng';
import { victoryDraws } from './volunteers';
import type { Army, Difficulty, GameState, TerrainId, Unit, UnitType } from './types';
import { armyById, castleAt, exhaust, isOpenWater, lairAt, makeUnit, maxMoves, newId, settlementAt, spendMoves, woundedBy } from './world';
import { UNITS } from '../data/units';
import { moddable } from './mods';

export type EncounterKind = 'spiders' | 'giant' | 'bear' | 'dead' | 'kraken';

export interface EncounterDef {
  name: string;
  /** What the scouts say. */
  text: string;
  terrain: TerrainId[];
  type: UnitType;
  /** Beasts for a small band (up to 3), a middling one (up to 6) and a large one. */
  count: [number, number, number];
  gold: [number, number];
  /** Chance that a treasure lies there too. */
  treasure: number;
}

export const ENCOUNTERS: Record<EncounterKind, EncounterDef> = {
  spiders: { name: 'Giant spiders', text: 'The trees are hung with grey webs, and something as big as a calf moves among them.', terrain: ['forest'], type: 'spider', count: [1, 3, 5], gold: [50, 115], treasure: 0.25 },
  giant: { name: 'Mountain giant', text: 'What looked like a boulder stands up, and reaches for a pine tree.', terrain: ['mountains', 'hills'], type: 'giant', count: [1, 1, 2], gold: [115, 225], treasure: 0.35 },
  bear: { name: 'Cave bear', text: 'A bear taller than two men blocks the path to its cave, and the cave is full of bones.', terrain: ['forest', 'tundra', 'hills', 'mountains'], type: 'bear', count: [1, 1, 2], gold: [40, 100], treasure: 0.15 },
  dead: { name: 'Wandering dead', text: 'Dead men walk in the mist, still in the mail they were buried in.', terrain: ['tundra', 'hills'], type: 'draugr', count: [1, 2, 4], gold: [65, 150], treasure: 0.3 },
  kraken: { name: 'Kraken', text: 'The sea goes smooth and dark. Then the arms come up on both sides of the ship. There is nowhere to run!', terrain: ['ocean'], type: 'kraken', count: [1, 1, 1], gold: [175, 275], treasure: 0 },
};

/** Chance for each tile marched, by the land under foot. */
const CHANCE: Partial<Record<TerrainId, number>> = { forest: 0.04, mountains: 0.06, hills: 0.025, tundra: 0.015, ocean: 0.012 };
const TEMPER: Record<Difficulty, number> = { easy: 0.6, normal: 1, hard: 1.2, mythic: 1.4 };

const between = (s: GameState, [lo, hi]: [number, number]) => lo + Math.floor(rand(s) * (hi - lo + 1));

/** The army has just stepped onto its tile: does something rise to meet it? */
export function rollEncounter(s: GameState, a: Army): EncounterKind | null {
  // The original game had no such meetings, so Classic has none.
  if (!extendedRules(s)) return null;
  const i = idx(s, a.x, a.y), t = s.terrain[i];
  const chance = CHANCE[t];
  if (!chance || a.sky || s.roads[i] || a.met === s.turn) return null;
  // Krakens want ships; nothing bars the way of those on the wing.
  if (t === 'ocean' && !a.ship) return null;
  if (!a.ship && a.units.every((u) => UNITS[u.type].flies)) return null;
  if (t === 'ocean' ? !isOpenWater(s, a.x, a.y) : settlementAt(s, a.x, a.y) || castleAt(s, a.x, a.y) || lairAt(s, a.x, a.y)) return null;
  if (rand(s) >= chance * TEMPER[s.settings.difficulty ?? 'normal']) return null;
  const kinds = (Object.keys(ENCOUNTERS) as EncounterKind[]).filter((k) => ENCOUNTERS[k].terrain.includes(t));
  a.met = s.turn;
  return kinds[Math.floor(rand(s) * kinds.length)];
}

/** As many beasts as the size of the band calls out. */
export function encounterFoes(s: GameState, a: Army, kind: EncounterKind): Unit[] {
  const def = ENCOUNTERS[kind];
  const n = def.count[a.units.length <= 3 ? 0 : a.units.length <= 6 ? 1 : 2];
  return Array.from({ length: n }, () => makeUnit(s, def.type));
}

export const canSlipAway = (kind: EncounterKind) => kind !== 'kraken';

/** Back the way they came: the army is safe, and done marching for the month. */
export function slipAway(s: GameState, armyId: number): void {
  const a = armyById(s, armyId);
  if (a) exhaust(a);
}

export function prepareEncounter(s: GameState, armyId: number, foes: Unit[], humanSide: Side | null): Battle {
  const a = armyById(s, armyId)!;
  const terrain = s.terrain[idx(s, a.x, a.y)];
  return createBattle(s, a.units, foes, { terrain, wall: 0, humanSide, gates: extendedRules(s), mobile: terrain === 'ocean' ? [] : a.units.map((u) => u.id) });
}

export interface EncounterOutcome { won: boolean; gold: number; treasure: string | null }

export function finishEncounter(s: GameState, armyId: number, kind: EncounterKind, r: BattleResult): EncounterOutcome {
  const lost: EncounterOutcome = { won: false, gold: 0, treasure: null };
  const a = armyById(s, armyId);
  if (!a) return lost;
  const def = ENCOUNTERS[kind], p = s.players[a.owner];
  const say = (msg: string) => report(s, a.owner, msg, a);
  dropItemsOfDead(s, new Set(a.units.map((u) => u.id).filter((id) => !r.survivors.has(id))), a.x, a.y);
  const fallen = a.units.filter((u) => !r.survivors.has(u.id));
  a.units = a.units.filter((u) => r.survivors.has(u.id)).map((u) => woundedBy(u, r));
  if (!r.attackerWon || !a.units.length) {
    if (a.units.length) { exhaust(a); if (r.retreated?.[0]) say(`Your warriors ran from the field, and it is talked of: glory −${ranAway(s, a.owner)}.`); }
    else s.armies = s.armies.filter((o) => o !== a);
    say(`${def.name}: your warriors were beaten in the wild.`);
    return lost;
  }
  spendMoves(a, Math.ceil(maxMoves(a) * 0.25));
  p.stats.battlesWon++;
  victoryDraws(s, a.owner, 2);
  if (kind !== 'kraken') raiseFallen(s, a, fallen);
  const gold = between(s, def.gold);
  p.gold += gold;
  const treasure = rand(s) < def.treasure ? hoardTreasure(() => rand(s)) : null;
  if (treasure) {
    s.items.push({ ...treasure, id: newId(s), holder: null, x: a.x, y: a.y });
    pickUpItems(s, a);
  }
  say(`${def.name}: your warriors won, and took ${gold} gold${treasure ? ` and ${treasure.name}` : ''}.`);
  return { won: true, gold, treasure: treasure?.name ?? null };
}

/** The meeting settled without a screen. Computer chieftains fight only where they expect to win. */
export function settleEncounter(s: GameState, armyId: number, kind: EncounterKind, foes = encounterFoes(s, armyById(s, armyId)!, kind), force = false): EncounterOutcome | null {
  const a = armyById(s, armyId)!;
  const might = (units: Unit[]) => units.reduce((n, u) => { const st = unitStats(s, u); return n + (st.melee + st.missile) * st.hp; }, 0);
  if (!force && canSlipAway(kind) && might(a.units) < might(foes) * 1.2) { slipAway(s, armyId); return null; }
  const b = prepareEncounter(s, armyId, foes, null);
  autoResolve(b, s);
  return finishEncounter(s, armyId, kind, battleResult(b));
}

/** Every text here, for checking translations. */
export const encounterTexts = (): string[] => Object.values(ENCOUNTERS).flatMap((e) => [e.name, e.text]);

// What a modification may change (see core/mods.ts).
moddable('encounters', ENCOUNTERS);
moddable('encounterChance', CHANCE);
