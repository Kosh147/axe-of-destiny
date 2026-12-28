// Saves live in the browser (IndexedDB). They can also be exported to and imported
// from a .json file, which is the way to move a game between devices.

import { yearOf } from '../core/calendar';
import { newDiplomacy } from '../core/diplomacy';
import { newPlayerExtras } from '../core/newGame';
import { modById, modOf, BASE } from '../core/mods';
import '../mods';
import { SAVE_VERSION, type GameState } from '../core/types';

// The game's working title was Oathbound; the storage names stay so that old saves keep loading.
const DB_NAME = 'oathbound';
const STORE = 'saves';
/** The one autosave of versions before 0.24. */
const OLD_AUTOSAVE = 'Autosave';
/** Every game has an autosave of its own; those of the latest games are kept. */
const AUTO = 'auto:';
const AUTOS_KEPT = 5;
export const isAuto = (name: string) => name === OLD_AUTOSAVE || name.startsWith(AUTO);

export interface SaveMeta {
  name: string;
  savedAt: number;
  year: number;
  player: string;
  /** Which rules the game is played by (older saves without it are Extended). */
  rules?: 'core' | 'extended';
  /** The modification it is played by, if any. */
  mod?: string;
  auto?: boolean;
}

export interface SaveRecord extends SaveMeta {
  state: GameState;
  /** Cloud saves: whose cloud it is in, the revision last seen there, and whether it has changed here since. */
  owner?: string;
  rev?: string;
  dirty?: boolean;
}

/**
 * Upgrades older save formats step by step.
 * When GameState changes: bump SAVE_VERSION and add `MIGRATIONS[oldVersion] = (s) => …`.
 */
const MIGRATIONS: Record<number, (s: any) => any> = {
  // v2 (milestone 0.2): gods' quests, items, blessings, family.
  1: (s) => ({
    ...s,
    saveVersion: 2,
    settings: { goal: 'saga', shortGoal: 10, ...s.settings },
    players: s.players.map((p: any) => ({ ...newPlayerExtras(), ...p })),
    items: [],
    winReason: null,
  }),
  // v3 (milestone 0.4): diplomacy and honour.
  2: (s) => ({
    ...s,
    saveVersion: 3,
    players: s.players.map((p: any) => ({ honour: 50, ...p })),
    diplomacy: newDiplomacy(s.players.length),
  }),
  // v4 (milestone 0.5): difficulty.
  3: (s) => ({ ...s, saveVersion: 4, settings: { difficulty: 'normal', ...s.settings } }),
  // v5 (milestone 0.6): rivers, roads, castles, lairs, buildings. Old worlds get no rivers or lairs.
  4: (s) => ({
    ...s,
    saveVersion: 5,
    rivers: new Array(s.width * s.height).fill(0),
    roads: new Array(s.width * s.height).fill(0),
    castles: [],
    lairs: [],
    settlements: s.settlements.map((t: any) => ({ built: [], ...t })),
    players: s.players.map((p: any) => ({ ...p, stats: { lairsCleared: 0, ...p.stats } })),
  }),
  // v6 (milestone 0.8): rulesets. Older games used everything.
  5: (s) => ({ ...s, saveVersion: 6, settings: { rules: 'extended', ...s.settings } }),
  // v7 (milestone 0.10): the great gods are shared between Paths; some quests were renamed.
  6: (s) => {
    const ren = (id: string) => QUEST_RENAMES[id] ?? id;
    return {
      ...s,
      saveVersion: 7,
      players: s.players.map((p: any) => ({
        ...p,
        quest: { ...p.quest, active: p.quest.active ? ren(p.quest.active) : p.quest.active,
          completed: p.quest.completed.map(ren), justCompleted: (p.quest.justCompleted ?? []).map(ren) },
      })),
    };
  },
  // v8: each Path's tree takes gods from two neighbouring peoples; Garm's quest went to Andvari.
  7: (s) => {
    const ren = (id: string) => (id === 'jotnar.garm' ? 'jotnar.andvari' : id);
    return {
      ...s,
      saveVersion: 8,
      players: s.players.map((p: any) => ({
        ...p,
        quest: { ...p.quest, active: p.quest.active ? ren(p.quest.active) : p.quest.active,
          completed: p.quest.completed.map(ren), justCompleted: (p.quest.justCompleted ?? []).map(ren) },
      })),
    };
  },
  // v9: two gods of each neighbouring people in every tree.
  8: (s) => {
    const ren = (id: string) => QUEST_RENAMES_V9[id] ?? id;
    return {
      ...s,
      saveVersion: 9,
      players: s.players.map((p: any) => ({
        ...p,
        quest: { ...p.quest, active: p.quest.active ? ren(p.quest.active) : p.quest.active,
          completed: p.quest.completed.map(ren), justCompleted: (p.quest.justCompleted ?? []).map(ren) },
      })),
    };
  },
  // v10: each people has its own hero; wizards and flying ships exist; the Europe map.
  9: (s) => {
    const heroOf: Record<string, string> = { aesir: 'hero', vanir: 'elfLord', jotnar: 'jotun', dvergar: 'thane' };
    const pathOf = (owner: number) => s.players[owner]?.path ?? 'aesir';
    return {
      ...s,
      saveVersion: 10,
      settings: { ...s.settings, world: s.settings.world ?? 'random' },
      armies: s.armies.map((a: any) => ({
        ...a,
        units: a.units.map((u: any) => (u.type === 'hero' ? { ...u, type: heroOf[pathOf(a.owner)] } : u)),
      })),
      players: s.players.map((p: any) => {
        const v = { ...p.volunteers };
        if (v.hero && p.path !== 'aesir') { v[heroOf[p.path]] = v.hero; delete v.hero; }
        return { ...p, volunteers: v };
      }),
    };
  },
  // v11: castles grow in three steps and keep garrisons. Old keeps become medium castles, to be manned.
  10: (s) => ({
    ...s,
    saveVersion: 11,
    castles: s.castles.map((c: any) => ({ level: 2, garrison: [], raised: -1, ...c })),
  }),
  // v12: ships can be left on land and taken up again.
  11: (s) => ({ ...s, saveVersion: 12, beached: s.beached ?? [] }),
  // 0.16: a turn is a month, not a year.
  12: (s) => ({ ...s, saveVersion: 13, year: yearOf(s.turn ?? 1) }),
  // 0.21: no farmers or slingers on the walls of forts and towns.
  13: (s) => ({
    ...s,
    saveVersion: 14,
    settlements: s.settlements.map((t: any) => (t.pop < 25 || t.monastery ? t : {
      ...t,
      militia: t.militia.map((u: any, k: number) => (u.type === 'farmer' || u.type === 'slinger' ? { ...u, type: k % 2 ? 'archer' : 'swordsman', hp: k % 2 ? 2 : 3 } : u)),
    })),
  }),
  // 0.22: modifications. Every older game is played by the original tables.
  14: (s) => ({ ...s, saveVersion: 15 }),
  // 0.33: glory and honour are one.
  15: (s) => ({
    ...s,
    saveVersion: 16,
    players: s.players.map(({ honour, victoryPoints, ...p }: any) => ({ ...p, glory: (honour ?? 50) + (victoryPoints ?? 0), stats: { monasteries: 0, ...p.stats } })),
  }),
  // 0.40: Classic asks for great settlements again (a quest already in hand keeps its task), and in Arna and Britain
  // some quests passed to the gods of neighbouring peoples.
  19: (s) => ({
    ...s,
    saveVersion: 20,
    players: s.players.map((p: any) => ({
      ...p,
      quest: { ...renamed(p.quest, QUESTS_TO_NEIGHBOURS[modOf(s.settings)] ?? {}), ...(p.quest.active && s.settings.rules === 'core' && { plain: true }) },
    })),
  }),
  // 0.39: many quests ask for something else. A quest already in hand keeps the task it was taken for.
  18: (s) => ({
    ...s,
    saveVersion: 19,
    players: s.players.map((p: any) => (p.quest.active ? { ...p, quest: { ...p.quest, plain: true } } : p)),
  }),
  // 0.35: monks guard their own monasteries.
  17: (s) => ({
    ...s,
    saveVersion: 18,
    settlements: s.settlements.map((t: any) => (t.monastery ? { ...t, peace: 8, militia: t.militia.map((u: any) => (u.type === 'farmer' ? { ...u, type: 'monk' } : u)) } : t)),
  }),
  // 0.34: a god stands on the same tier in every tree, and so some quests have passed to others.
  16: (s) => {
    const passed = QUESTS_PASSED_ON[modOf(s.settings)] ?? {};
    return {
      ...s,
      saveVersion: 17,
      players: s.players.map((p: any) => ({ ...p, quest: renamed(p.quest, passed) })),
    };
  },
};

/** 0.34: gods who stood on another tier than at home gave their quests to others, game by game. */
const QUESTS_PASSED_ON: Record<string, Record<string, string>> = {
  [BASE]: {
    'aesir.idunn': 'aesir.freyr',
    'vanir.freya': 'vanir.hnoss',
    'vanir.ullr': 'vanir.vidar',
    'jotnar.fjalar': 'jotnar.dvalin',
    'jotnar.odin': 'jotnar.mimir',
    'dvergar.volund': 'dvergar.skirnir',
    'dvergar.idunn': 'dvergar.freyr',
    'dvergar.odin': 'dvergar.bragi',
  },
  slavic: {
    'aesir.zhiva': 'aesir.belun',
    'vanir.stribog': 'vanir.herdsman',
    'vanir.vodyanoy': 'vanir.chernobog',
    'vanir.yaga': 'vanir.morana',
    'vanir.perun': 'vanir.dazhbog',
    'jotnar.poloz': 'jotnar.dubynya',
    'jotnar.shubin': 'jotnar.divya',
    'jotnar.volkh': 'jotnar.vseslav',
    'dvergar.firebird': 'dvergar.ravijojla',
    'dvergar.perun': 'dvergar.stribog',
    'dvergar.svetovit': 'dvergar.yarovit',
    'dvergar.mokosh': 'dvergar.zhiva',
  },
  arda: {
    'aesir.yavanna': 'aesir.este',
    'vanir.thorondor': 'vanir.elendil',
  },
};

/** 0.40: neighbours who took over a quest, game by game. */
const QUESTS_TO_NEIGHBOURS: Record<string, Record<string, string>> = {
  arda: {
    'aesir.vaire': 'aesir.cirdan',
    'vanir.ingwe': 'vanir.beor',
    'vanir.nessa': 'vanir.tilion',
    'vanir.melian': 'vanir.narvi',
    'jotnar.ulfang': 'jotnar.nienna',
    'jotnar.bolg': 'jotnar.turin',
    'jotnar.ungoliant': 'jotnar.feanor',
  },
  britain: {
    'aesir.elen': 'aesir.weland',
    'aesir.gwalchmai': 'aesir.cuchulainn',
    'vanir.flidais': 'vanir.scathach',
    'vanir.mugruith': 'vanir.merlin',
    'jotnar.cruithne': 'jotnar.cei',
    'jotnar.talorc': 'jotnar.finn',
    'jotnar.washer': 'jotnar.morrigan',
    'dvergar.wade': 'dvergar.broichan',
    'dvergar.offa': 'dvergar.aneirin',
    'dvergar.sigemund': 'dvergar.assipattle',
  },
};

/** A chieftain's quests under their new ids. */
function renamed(quest: any, ids: Record<string, string>): any {
  const ren = (id: string) => ids[id] ?? id;
  return { ...quest, active: quest.active ? ren(quest.active) : quest.active, completed: quest.completed.map(ren), justCompleted: (quest.justCompleted ?? []).map(ren) };
}

const QUEST_RENAMES_V9: Record<string, string> = {
  'aesir.jord': 'aesir.idunn', 'vanir.tyr': 'vanir.gerd', 'jotnar.geirrod': 'jotnar.hreidmar', 'dvergar.nyi': 'dvergar.volund',
};

const QUEST_RENAMES: Record<string, string> = {
  'vanir.gna': 'vanir.ullr', 'vanir.gefjon': 'vanir.tyr', 'vanir.hnoss': 'vanir.thor', 'dvergar.lit': 'dvergar.idunn',
  'jotnar.utgard': 'jotnar.loki', 'jotnar.gymir': 'jotnar.hermod', 'dvergar.andvari': 'dvergar.tyr', 'dvergar.hreidmar': 'dvergar.thor',
};

export function migrate(raw: unknown): GameState {
  let s = raw as any;
  if (!s || typeof s !== 'object' || typeof s.saveVersion !== 'number' || !Array.isArray(s.terrain))
    throw new Error('This file is not an Axe of Destiny save.');
  if (s.saveVersion > SAVE_VERSION) throw new Error('This save comes from a newer version of the game.');
  while (s.saveVersion < SAVE_VERSION) {
    const step = MIGRATIONS[s.saveVersion];
    if (!step) throw new Error(`No migration from save version ${s.saveVersion}.`);
    s = step(s);
  }
  const mod = modOf((s as GameState).settings);
  if (mod !== BASE && !modById(mod)) throw new Error('This game was made with a modification that this version does not have.');
  return s as GameState;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'name' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function saveGame(name: string, state: GameState): Promise<void> {
  const old = await tx<SaveRecord | undefined>('readonly', (st) => st.get(name));
  const record: SaveRecord = {
    name,
    savedAt: Date.now(),
    year: state.year,
    player: state.players[state.current]?.name ?? '',
    rules: state.settings.rules ?? 'extended',
    ...(modOf(state.settings) !== BASE ? { mod: modOf(state.settings) } : {}),
    ...(isAuto(name) ? { auto: true } : {}),
    state: structuredClone(state),
    ...(old?.owner ? { owner: old.owner, rev: old.rev } : {}),
    dirty: true,
  };
  await tx('readwrite', (st) => st.put(record));
}

/** Save the game under its own autosave, and let go of the oldest ones. */
export async function autosave(state: GameState): Promise<void> {
  await saveGame(AUTO + (state.gameId ?? 'game'), state);
  const autos = (await listSaves()).filter((m) => m.auto);
  for (const m of autos.slice(AUTOS_KEPT)) await deleteSave(m.name);
}

/** The name of the newest autosave, if there is one. */
export async function latestAuto(): Promise<string | null> {
  return (await listSaves()).find((m) => m.auto)?.name ?? null;
}

/** Ask the browser not to clear the saves away when space runs short. It may refuse. */
export async function keepStorage(): Promise<void> {
  try { if (!(await navigator.storage?.persisted?.())) await navigator.storage?.persist?.(); } catch { /* not supported */ }
}

export async function loadGame(name: string): Promise<GameState | null> {
  const rec = await tx<SaveRecord | undefined>('readonly', (st) => st.get(name));
  return rec ? migrate(rec.state) : null;
}

export async function listSaves(): Promise<SaveMeta[]> {
  const all = await tx<SaveRecord[]>('readonly', (st) => st.getAll());
  return all
    .map(({ name, savedAt, year, player, state }) => ({ name, savedAt, year, player, rules: state?.settings?.rules ?? 'extended', mod: state?.settings ? modOf(state.settings) : BASE, auto: isAuto(name) }))
    .sort((a, b) => b.savedAt - a.savedAt);
}

export async function deleteSave(name: string): Promise<void> {
  const old = await tx<SaveRecord | undefined>('readonly', (st) => st.get(name));
  if (old?.owner && old.rev) setBuried([...buried(), { uid: old.owner, name }]);
  await tx('readwrite', (st) => st.delete(name));
}

// Saves deleted here that are still in someone's cloud, until the next time it is reached.
const GRAVES = 'axe-of-destiny-deleted';
type Grave = { uid: string; name: string };
function buried(): Grave[] {
  try { return JSON.parse(localStorage.getItem(GRAVES) ?? '[]'); } catch { return []; }
}
function setBuried(g: Grave[]): void {
  try { localStorage.setItem(GRAVES, JSON.stringify(g)); } catch { /* private mode */ }
}

/** This browser's saves, as the cloud sees them (src/cloud/sync.ts). */
export const localStore = {
  all: () => tx<SaveRecord[]>('readonly', (st) => st.getAll()),
  put: async (r: SaveRecord) => { await tx('readwrite', (st) => st.put(r)); },
  del: async (name: string) => { await tx('readwrite', (st) => st.delete(name)); },
  buried: (uid: string) => buried().filter((g) => g.uid === uid).map((g) => g.name),
  unbury: (uid: string, name: string) => setBuried(buried().filter((g) => g.uid !== uid || g.name !== name)),
};

export function exportToFile(name: string, state: GameState): void {
  const blob = new Blob([JSON.stringify(state)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `axe-of-destiny-${name.replace(/[^\w-]+/g, '_')}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function importFromFile(file: File): Promise<GameState> {
  return migrate(JSON.parse(await file.text()));
}
