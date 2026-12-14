import { difficultyOf } from '../data/difficulty';
import { startTurn } from './actions';
import { newDiplomacy } from './diplomacy';
import { placeLairs } from './lairs';
import { generateMap, makeNames } from './mapgen';
import { makeRng } from './rng';
import { economy, militiaCap, militiaTypeFor, sizeOf } from './settlement';
import {
  SAVE_VERSION, type GameSettings, type GameState, type MapSize, type PathId, type Player, type Settlement,
} from './types';
import { makeUnit, newId, settlementById } from './world';
import { area, idx, neighbors } from './grid';

export const MAP_SIZES: Record<MapSize, { width: number; height: number }> = {
  small: { width: 48, height: 32 },
  normal: { width: 64, height: 40 },
  large: { width: 96, height: 64 },
};

export const PATHS: { id: PathId; name: string; title: string; color: number }[] = [
  { id: 'aesir', name: 'Aesir', title: 'Path of Men', color: 0x3d7fe0 },
  { id: 'vanir', name: 'Vanir', title: 'Path of Elves', color: 0x2fb36a },
  { id: 'jotnar', name: 'Jotnar', title: 'Path of Trolls', color: 0xd04a3a },
  { id: 'dvergar', name: 'Dvergar', title: 'Path of Dwarves', color: 0xe0a92a },
];

export const DEFAULT_NAMES = ['Ragnhild', 'Bjorn', 'Sigurd', 'Astrid'];
export const START_YEAR = 793;

export function newGame(settings: GameSettings): GameState {
  const r = makeRng(settings.seed);
  const { width, height } = MAP_SIZES[settings.mapSize];
  const map = generateMap(r, { width, height, ocean: 0.52, coldNorth: true });
  const names = makeNames(r, map.sites.length);

  const s: GameState = {
    saveVersion: SAVE_VERSION,
    settings,
    rng: (settings.seed ^ 0x9e3779b9) | 0,
    width,
    height,
    terrain: map.terrain,
    rivers: map.rivers,
    roads: new Array(width * height).fill(0),
    settlements: [],
    castles: [],
    lairs: [],
    armies: [],
    players: [],
    current: 0,
    year: START_YEAR,
    turn: 1,
    nextId: 1,
    reports: {},
    items: [],
    diplomacy: newDiplomacy(4),
    winner: null,
    winReason: null,
    over: false,
  };

  s.settlements = map.sites.map((p, i): Settlement => {
    // Mostly hamlets and villages, a few larger places.
    const roll = r();
    const pop = roll < 0.45 ? 2 + Math.floor(r() * 8) : roll < 0.85 ? 10 + Math.floor(r() * 15) : 25 + Math.floor(r() * 30);
    return { id: newId(s), name: names[i], x: p.x, y: p.y, owner: null, pop, treasury: 0, militia: [], sacked: 0, built: [] };
  });

  // Capitals: coastal sites spread as far apart as possible.
  const coastal = s.settlements.filter((st) =>
    [...neighbors(s, st.x, st.y)].some((n) => s.terrain[idx(s, n.x, n.y)] === 'ocean'));
  const interior = (st: Settlement) =>
    st.x >= width * 0.12 && st.x < width * 0.88 && st.y >= height * 0.12 && st.y < height * 0.88;
  const pool = [coastal.filter(interior), coastal, s.settlements].find((p) => p.length >= 4)!;
  const capitals: Settlement[] = [pool[Math.floor(r() * pool.length)]];
  while (capitals.length < 4) {
    let best = pool[0], bestD = -1;
    for (const c of pool) {
      if (capitals.includes(c)) continue;
      const d = Math.min(...capitals.map((k) => Math.hypot(k.x - c.x, k.y - c.y)));
      if (d > bestD) { bestD = d; best = c; }
    }
    capitals.push(best);
  }

  s.players = PATHS.map((path, i): Player => ({
    id: i,
    name: settings.names[i]?.trim() || DEFAULT_NAMES[i],
    path: path.id,
    color: path.color,
    kind: settings.kinds?.[i] ?? (i < settings.humans ? 'human' : 'ai'),
    alive: true,
    gold: 300,
    capitalId: capitals[i].id,
    volunteers: { swordsman: 2, archer: 1 },
    explored: new Array(width * height).fill(0),
    ...newPlayerExtras(),
  }));

  capitals.forEach((cap, i) => {
    cap.owner = i;
    cap.pop = 18;
    s.armies.push({
      id: newId(s),
      owner: i,
      x: cap.x,
      y: cap.y,
      units: [makeUnit(s, 'hero'), makeUnit(s, 'swordsman'), makeUnit(s, 'swordsman'), makeUnit(s, 'archer')],
      ship: true,
      moves: 0,
    });
  });

  // Fill storehouses halfway and muster full militias.
  for (const st of s.settlements) {
    const e = economy(s, st);
    st.treasury = Math.floor(e.storeCap / 2);
    const size = sizeOf(st.pop);
    for (let k = 0; k < Math.round(militiaCap(size) * difficultyOf(s).militia); k++) st.militia.push(makeUnit(s, militiaTypeFor(k, size)));
  }

  if (s.settings.rules !== 'core') placeLairs(s, r);

  // Each chieftain knows the lands around their hall.
  for (const p of s.players) {
    const cap = settlementById(s, p.capitalId)!;
    for (const t of area(s, cap.x, cap.y, 5)) p.explored[idx(s, t.x, t.y)] = 1;
    startTurn(s, p.id);
  }
  s.reports = {};
  return s;
}

/** Player fields added in save version 2 (also used by the v1 → v2 migration). */
export function newPlayerExtras(): Pick<Player, 'sons' | 'daughters' | 'unlocked' | 'blessings' | 'stats' | 'quest' | 'victoryPoints' | 'honour'> {
  return {
    sons: 1,
    daughters: 2,
    unlocked: [],
    blessings: [],
    stats: { raids: 0, burns: 0, sacks: 0, battlesWon: 0, colonies: 0, capitalsTaken: 0, daughtersGiven: 0, offerings: 0, lairsCleared: 0 },
    quest: { active: null, baseline: {}, completed: [], justCompleted: [] },
    victoryPoints: 0,
    honour: 50,
  };
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}
