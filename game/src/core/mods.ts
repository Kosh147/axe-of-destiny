// Modifications: other games played by the Extended rules.
//
// Every table of the game that a modification may change is registered here by the module that owns it:
//
//     export const UNITS = moddable('units', { hero: … });
//
// Making a modification active writes its changes into those tables, in place, so that the rules, the
// screens and the drawings all see them without knowing that modifications exist. Before anything is
// written the tables are put back exactly as they were, so nothing of one game is ever left in another.
// The Northern saga is the tables as they stand in the source: no modification at all. Classic has one of its own, hidden.
// docs/MODS.md tells how to make one.

import type { GameSettings } from './types';

/** The game as it is written in the source. */
export const BASE = 'norse';

export interface Mod {
  id: string;
  /** Shown in the chooser, the top bar and the list of saves. */
  name: string;
  blurb: string;
  /** Whose world it is, if it is somebody's: shown in the chooser. */
  notice?: string;
  /** Not a game to choose: Classic is played by it. */
  hidden?: true;
  /**
   * What it changes, by table name. An object is merged into the table; a list or a plain value takes its
   * place; a function is given a copy of the original and returns the whole new table.
   */
  tables: Record<string, unknown>;
}

interface Table { base: unknown; write: (v: unknown) => void }

const tables = new Map<string, Table>();
const mods = new Map<string, Mod>();
const listeners: ((id: string) => void)[] = [];
let active = BASE;

const isPlain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;

/** A copy that shares nothing but functions with the original. */
function copy<T>(v: T): T {
  if (Array.isArray(v)) return v.map(copy) as T;
  if (isPlain(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, copy(x)])) as T;
  return v;
}

function merge(base: unknown, change: unknown): unknown {
  if (!isPlain(base) || !isPlain(change)) return copy(change);
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(change)) out[k] = k in base ? merge(base[k], v) : copy(v);
  return out;
}

/** Make `target` equal to `v`, keeping it, and the objects in it, the same objects. */
function overwrite(target: any, v: any): void {
  for (const k of Object.keys(target)) if (!(k in v)) delete target[k];
  if (Array.isArray(target)) target.length = v.length;
  for (const k of Object.keys(v)) {
    const old = target[k], now = v[k];
    if ((isPlain(old) && isPlain(now)) || (Array.isArray(old) && Array.isArray(now))) overwrite(old, now);
    else target[k] = now;
  }
}

function fill(name: string): void {
  const t = tables.get(name)!;
  const change = mods.get(active)?.tables[name];
  const base = copy(t.base);
  t.write(change === undefined ? base : typeof change === 'function' ? copy(change(base)) : merge(base, change));
}

function register(name: string, table: Table): void {
  tables.set(name, table);
  if (active !== BASE) fill(name);
}

/** Let modifications change this table. */
export function moddable<T extends object>(name: string, table: T): T {
  register(name, { base: copy(table), write: (v) => overwrite(table, v) });
  return table;
}

/** Let modifications change a single value: `export let SHIP_COST = 300; moddableValue('shipCost', SHIP_COST, (v) => { SHIP_COST = v; });` */
export function moddableValue<T>(name: string, base: T, write: (v: T) => void): void {
  register(name, { base, write: write as (v: unknown) => void });
}

/** Run now and after every change of game: for what is worked out from the tables. */
export function onModChange(fn: (id: string) => void): void {
  listeners.push(fn);
  fn(active);
}

/** Add a modification, or add tables to one that is there already (its drawings are added apart from its rules). */
export function addMod(mod: Mod | Pick<Mod, 'id' | 'tables'>): void {
  const known = mods.get(mod.id);
  if (!known && !('name' in mod)) throw new Error(`No modification “${mod.id}” to add to.`);
  mods.set(mod.id, known ? { ...known, ...mod, tables: { ...known.tables, ...mod.tables } } : mod as Mod);
}

/** The table as the source has it, whatever is being played: `mod` gives it as that modification has it. */
export function tableOf<T>(name: string, mod = BASE): T {
  const base = copy(tables.get(name)!.base), change = mods.get(mod)?.tables[name];
  return (change === undefined ? base : typeof change === 'function' ? copy(change(base)) : merge(base, change)) as T;
}

/** The games one can choose. */
export const allMods = (): Mod[] => [...mods.values()].filter((m) => !m.hidden);
export const modById = (id: string): Mod | undefined => mods.get(id);
export const activeMod = (): string => active;
/** Names of all tables, for the tests and for whoever writes a modification. */
export const tableNames = (): string[] => [...tables.keys()];

/** Play by the tables of this modification from now on. */
export function useMod(id: string): void {
  if (id !== BASE && !mods.has(id)) throw new Error('This game was made with a modification that this version does not have.');
  if (id === active) return;
  active = id;
  for (const name of tables.keys()) fill(name);
  for (const fn of listeners) fn(id);
}

/** What a Classic game is played by since 0.45. Older ones name nothing, and go on by the tables as they stand in the source. */
export const CLASSIC_ID = 'classic';
/** Which game the settings ask for. Classic is never modified by the other games. */
export const modOf = (s: Pick<GameSettings, 'rules' | 'mod'>): string => (s.rules === 'core' ? (s.mod === CLASSIC_ID ? CLASSIC_ID : BASE) : s.mod ?? BASE);
