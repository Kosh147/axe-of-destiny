import { GLORY_START } from './glory';
import { startTurn } from './actions';
import { newDiplomacy } from './diplomacy';
import { guardTowns } from './castles';
import { placeLairs } from './lairs';
import { generateMap, makeNames } from './mapgen';
import { EUROPE, europeMap } from './europe';
import { makeRng, tileHash, type Rng } from './rng';
import { economy, militiaTypeFor, monasteryGuard, sizeOf } from './settlement';
import {
  SAVE_VERSION, type GameSettings, type GameState, type MapSize, type PathId, type Player, type Point, type Settlement,
} from './types';
import { makeUnit, newId, settlementById } from './world';
import '../mods';
import { HERO_OF_PATH } from '../data/units';
import { disc, idx, neighbors } from './grid';

export const MAP_SIZES: Record<MapSize, { width: number; height: number }> = {
  small: { width: 64, height: 44 },
  normal: { width: 96, height: 64 },
  large: { width: 136, height: 88 },
};

export const PATHS: { id: PathId; name: string; title: string; color: number }[] = [
  { id: 'aesir', name: 'Aesir', title: 'Path of Men', color: 0x3d7fe0 },
  { id: 'vanir', name: 'Vanir', title: 'Path of Elves', color: 0x2fb36a },
  { id: 'jotnar', name: 'Jotnar', title: 'Path of Trolls', color: 0xd04a3a },
  { id: 'dvergar', name: 'Dvergar', title: 'Path of Dwarves', color: 0xe0a92a },
];

export const DEFAULT_NAMES = ['Ragnhild', 'Bjorn', 'Sigurd', 'Astrid'];
export { START_YEAR } from './calendar';
import { START_YEAR } from './calendar';
import { moddable, modOf, useMod } from './mods';
import { raiseMountain } from './fireMountain';

export function newGame(settings: GameSettings): GameState {
  useMod(modOf(settings));
  const r = makeRng(settings.seed);
  const europe = settings.world === 'europe' ? europeMap() : null;
  const { width, height } = europe ? EUROPE : MAP_SIZES[settings.mapSize];
  const map = europe
    ? { terrain: europe.terrain, rivers: europe.rivers, sites: europe.towns.map((t) => ({ x: t.x, y: t.y })) }
    : generateMap(r, { width, height, ocean: 0.52, coldNorth: true });
  const names = europe ? europe.towns.map((t) => t.name) : makeNames(r, map.sites.length);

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
    beached: [],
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
    // Hamlets and villages, a fair number of townships and towns, and a few true cities. On the map of Europe, the great cities are great.
    const roll = r();
    const size = europe?.towns[i].size;
    const pop = size === 3 ? 70 + Math.floor(r() * 45) : size === 2 ? 18 + Math.floor(r() * 24) : size === 1 ? 3 + Math.floor(r() * 8)
      : roll < 0.36 ? 2 + Math.floor(r() * 8) : roll < 0.72 ? 10 + Math.floor(r() * 15) : roll < 0.9 ? 25 + Math.floor(r() * 25) : roll < 0.96 ? 50 + Math.floor(r() * 35) : 100 + Math.floor(r() * 20);
    const st: Settlement = { id: newId(s), name: names[i], x: p.x, y: p.y, owner: null, pop, treasury: 0, militia: [], sacked: 0, built: [] };
    if (europe?.towns[i].monastery) { st.monastery = true; st.pop = 6 + Math.floor(r() * 7); }
    return st;
  });

  // Capitals: coastal sites spread as far apart as possible.
  const coastal = s.settlements.filter((st) =>
    [...neighbors(s, st.x, st.y)].some((n) => s.terrain[idx(s, n.x, n.y)] === 'ocean'));
  const interior = (st: Settlement) =>
    st.x >= width * 0.12 && st.x < width * 0.88 && st.y >= height * 0.12 && st.y < height * 0.88;
  // Nobody should begin on a rock in the sea: a capital has neighbours it can march to.
  const lands = landmasses(s);
  const roomy = (st: Settlement) => s.settlements.filter((o) => o !== st && lands[idx(s, o.x, o.y)] === lands[idx(s, st.x, st.y)]
    && Math.max(Math.abs(o.x - st.x), Math.abs(o.y - st.y)) <= 14).length >= 3;
  const pool = [coastal.filter(interior).filter(roomy), coastal.filter(roomy), coastal.filter(interior), coastal, s.settlements].find((p) => p.length >= 4)!;
  const capitals: Settlement[] = europe
    ? PATHS.map((path) => s.settlements[europe.towns.findIndex((t) => t.capital === path.id)])
    : [pool[Math.floor(r() * pool.length)]];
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
      units: [makeUnit(s, HERO_OF_PATH[PATHS[i].id]), makeUnit(s, 'swordsman'), makeUnit(s, 'swordsman'), makeUnit(s, 'archer')],
      ship: true,
      moves: 0,
    });
  });

  if (!europe) makeMonasteries(s, r, capitals);
  fortifyAndJoin(s, r, capitals, s.settings.rules === 'core');

  // Fill storehouses halfway and muster full militias.
  for (const st of s.settlements) {
    // The older houses have lived in peace for a while already.
    if (st.monastery) st.peace = Math.floor(tileHash(st.x, st.y, 61) * 8);
    const e = economy(s, st);
    st.treasury = Math.floor(e.storeCap / 2);
    const size = sizeOf(st.pop);
    for (let k = 0; k < e.militiaCap; k++) st.militia.push(makeUnit(s, st.monastery ? monasteryGuard(st.peace)[k] : militiaTypeFor(k, size, st)));
  }

  guardTowns(s, r, capitals);

  // Monster dens in both rulesets: the original had its dragons lying on their hoards.
  placeLairs(s, r);
  raiseMountain(s);

  // Each chieftain knows the lands around their hall.
  for (const p of s.players) {
    const cap = settlementById(s, p.capitalId)!;
    for (const t of disc(s, cap.x, cap.y, 5)) p.explored[idx(s, t.x, t.y)] = 1;
    startTurn(s, p.id);
  }
  s.reports = {};
  return s;
}

/** The number of the island or continent that each tile belongs to (0 for the sea). */
function landmasses(s: GameState): Int32Array {
  const id = new Int32Array(s.width * s.height);
  let n = 0;
  for (let i = 0; i < id.length; i++) {
    if (id[i] || s.terrain[i] === 'ocean') continue;
    n++;
    const next = [i];
    id[i] = n;
    while (next.length) {
      const k = next.pop()!;
      for (const q of neighbors(s, k % s.width, Math.floor(k / s.width))) {
        const j = idx(s, q.x, q.y);
        if (!id[j] && s.terrain[j] !== 'ocean') { id[j] = n; next.push(j); }
      }
    }
  }
  return id;
}

/** Player fields added in save version 2 (also used by the v1 → v2 migration). */
export function newPlayerExtras(): Pick<Player, 'sons' | 'daughters' | 'unlocked' | 'blessings' | 'stats' | 'quest' | 'glory'> {
  return {
    sons: 1,
    daughters: 2,
    unlocked: [],
    blessings: [],
    stats: { raids: 0, burns: 0, sacks: 0, battlesWon: 0, colonies: 0, capitalsTaken: 0, rivalTowns: 0, monasteries: 0, daughtersGiven: 0, offerings: 0, lairsCleared: 0,
      errands: 0, feasts: 0, treasures: 0, goldGiven: 0, outnumbered: 0, unscathed: 0, loneHero: 0, quietMonths: 0, poorMonths: 0, riddles: 0 },
    quest: { active: null, baseline: {}, completed: [], justCompleted: [] },
    glory: GLORY_START,
  };
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

const MONASTERY_NAMES = ['Lindisfarne', 'Iona', 'Jarrow', 'Wearmouth', 'Kells', 'Clonmacnoise', 'Noirmoutier', 'Skellig',
  'Inishmurray', 'Portmahomack', 'Whitby', 'Lismore'];

/**
 * A few quiet places are houses of monks, the first prey of the longships: few people and
 * two old guards, but storehouses full of silver, altar plate and gifts. Mostly on the shore.
 */
function makeMonasteries(s: GameState, r: Rng, capitals: Settlement[]): void {
  const want = Math.max(2, Math.round(s.settlements.length / 12));
  const shore = (st: Settlement) => [...neighbors(s, st.x, st.y)].some((n) => s.terrain[idx(s, n.x, n.y)] === 'ocean');
  const far = (st: Settlement) => capitals.every((c) => Math.hypot(c.x - st.x, c.y - st.y) >= 5);
  const pool = s.settlements.filter((st) => !capitals.includes(st) && far(st)).sort((a, b) => Number(shore(b)) - Number(shore(a)) || r() - 0.5);
  const names = [...MONASTERY_NAMES];
  for (const st of pool.slice(0, want)) {
    st.monastery = true;
    st.pop = 6 + Math.floor(r() * 7);
    st.name = names.splice(Math.floor(r() * names.length), 1)[0] ?? st.name;
  }
}

/** Independent towns are not defenceless: some raised walls and a mead-hall, and old roads join neighbours. */
/** Independent towns get walls and mead-halls (Extended only), and roads to their neighbours (both rulesets). */
function fortifyAndJoin(s: GameState, r: Rng, capitals: Settlement[], classic: boolean): void {
  const towns = s.settlements.filter((st) => !capitals.includes(st) && !st.monastery);
  for (const st of classic ? [] : towns) {
    const size = sizeOf(st.pop);
    if (size >= 1 && r() < 0.3) st.built.push('palisade');
    if (size >= 2 && r() < 0.3) { if (!st.built.includes('palisade')) st.built.push('palisade'); st.built.push('stoneWalls'); }
    if (size >= 2 && r() < 0.25) st.built.push('meadHall');
  }
  // Roads between nearby towns of some size.
  const big = towns.filter((st) => sizeOf(st.pop) >= 2);
  for (const a of big) {
    if (r() > 0.55) continue;
    const near = big.filter((b) => b !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
    if (!near || Math.hypot(near.x - a.x, near.y - a.y) > 11) continue;
    const path = landRoute(s, a, near);
    if (path) for (const p of path) s.roads[idx(s, p.x, p.y)] = 1;
  }
}

/** Cheapest way over land between two places (mountains are hard going), or null. */
function landRoute(s: GameState, a: Point, b: Point): Point[] | null {
  const start = idx(s, a.x, a.y), goal = idx(s, b.x, b.y);
  const dist = new Map<number, number>([[start, 0]]);
  const prev = new Map<number, number>();
  const open: [number, number][] = [[0, start]];
  while (open.length) {
    open.sort((p, q) => p[0] - q[0]);
    const [d, cur] = open.shift()!;
    if (cur === goal) break;
    if (d > (dist.get(cur) ?? Infinity) || d > 30) continue;
    const cx = cur % s.width, cy = Math.floor(cur / s.width);
    for (const n of neighbors(s, cx, cy)) {
      const ni = idx(s, n.x, n.y);
      const t = s.terrain[ni];
      if (t === 'ocean') continue;
      const nd = d + (s.roads[ni] ? 0.2 : t === 'mountains' ? 3 : t === 'forest' || t === 'hills' ? 1.5 : 1);
      if (nd < (dist.get(ni) ?? Infinity)) { dist.set(ni, nd); prev.set(ni, cur); open.push([nd, ni]); }
    }
  }
  if (!prev.has(goal)) return null;
  const out: Point[] = [];
  for (let c = prev.get(goal)!; c !== start; c = prev.get(c)!) out.push({ x: c % s.width, y: Math.floor(c / s.width) });
  return out;
}

// What a modification may change (see core/mods.ts).
moddable('mapSizes', MAP_SIZES);
moddable('paths', PATHS);
moddable('chieftains', DEFAULT_NAMES);
moddable('monasteries', MONASTERY_NAMES);
