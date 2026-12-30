// The one rule that each Extended game has for itself (data/rules.ts, `special`):
//
//   winter   The Northern saga. From December to February rivers bear a rider, ships lie fast in them, and off the roads
//            every step through the snow is harder. Nothing grows.
//   tribute  The Slavic tale. From November to February a band that comes to a settlement of its lord's collects its
//            tribute, once a winter. From April to October places on rivers live by the boats that pass.
//   shadow   The Tale of Arna. A shadow creeps out from the mountain of fire. Under it the free peoples' fields give
//            less and nobody is born, and the servants of the mountain march faster. Deeds drive it back.
//   rome     The Matter of Britain. The legions left forts and roads that can be mended for less than new ones cost, and
//            raiders come over the sea.

import { SPECIAL_NEWS } from '../data/rules';
import { landRoute } from './building';
import { castleAt, lairAt, makeUnit, newId, armiesAt, exhaust, reveal, settlementAt } from './world';
import { garrisonOf, garrisonUnit } from './building';
import { FIRE_MOUNTAIN } from './fireMountain';
import { changeGlory } from './glory';
import { disc, idx, neighbors } from './grid';
import { report } from './news';
import { rand } from './rng';
import { economy, sizeOf } from './settlement';
import { monthOf, yearOf } from './calendar';
import { isRound, isWinter, riversOpen, specialOf } from './season';
import type { Army, GameState, Lair, Point, Settlement } from './types';

const far = (a: Point, b: Point) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

// ─── The shadow ────────────────────────────────────────────────────────────

/** How far it reaches at the start and at the least, how fast it creeps, and the part of the world it can cover. */
const SHADOW_START = 5, SHADOW_LEAST = 2, SHADOW_CREEP = 0.22, SHADOW_MOST = 0.3;
const shadowMost = (s: GameState) => Math.hypot(s.width, s.height) * SHADOW_MOST;
/** Those whom the shadow serves. */
export const isShadowLord = (s: GameState, player: number | null): boolean => player !== null && s.players[player].path === FIRE_MOUNTAIN.near;

export const inShadow = (s: GameState, p: Point): boolean =>
  s.shadow !== undefined && !!s.fireMountain && Math.hypot(p.x - s.fireMountain.x, p.y - s.fireMountain.y) <= s.shadow;

/** Something has been done that the mountain feels: below 0 the shadow draws back, above 0 it grows. */
export function moveShadow(s: GameState, by: number): void {
  if (s.shadow === undefined || specialOf(s) !== 'shadow') return;
  s.shadow = Math.max(SHADOW_LEAST, Math.min(shadowMost(s), s.shadow + by));
}
/** A den cleared, or a settlement taken: by the free peoples from the shadow, or the other way round. */
export const denFell = (s: GameState, by: number): void => { if (!isShadowLord(s, by)) moveShadow(s, -0.6); };
export function townFell(s: GameState, by: number, from: number | null): void {
  if (isShadowLord(s, by)) moveShadow(s, 0.4);
  else if (isShadowLord(s, from)) moveShadow(s, -1.2);
}

/** What a band marches farther this month, for the land it stands in. */
export const darkMarch = (s: GameState, a: Army): number => (isShadowLord(s, a.owner) && inShadow(s, a) ? 2 : 0);

// ─── Taxes and growth ──────────────────────────────────────────────────────

/** Has the place a river beside it? */
export const onRiver = (s: GameState, st: Point): boolean => [...disc(s, st.x, st.y, 1)].some((p) => !!s.rivers[idx(s, p.x, p.y)]);

/** By how much the rule of the game changes what a settlement pays this month. */
export function taxFactor(s: GameState, st: Settlement): number {
  if (riversOpen(s) && onRiver(s, st)) return 1.25;
  if (st.owner !== null && inShadow(s, st)) return isShadowLord(s, st.owner) ? 1.15 : 0.75;
  return 1;
}
export const nobodyBorn = (s: GameState, st: Settlement): boolean => isWinter(s) || (st.owner !== null && !isShadowLord(s, st.owner) && inShadow(s, st));

// ─── The round of the lord ─────────────────────────────────────────────────

/** Every winter has the number of the year it ends in. */
const winterOf = (s: GameState) => yearOf(s.turn) + (monthOf(s.turn) >= 6 ? 1 : 0);
export const owesTribute = (s: GameState, st: Settlement): boolean => isRound(s) && st.pop > 0 && !st.monastery && st.tribute !== winterOf(s);
/** What the place has ready: more when a hero comes for it. */
export const tributeDue = (s: GameState, st: Settlement, hero: boolean): number => Math.round((8 + economy(s, st).production * 0.8) * (hero ? 1.5 : 1));

/** A band stands in a settlement of its lord's: is it time to pay? */
export function takeTribute(s: GameState, a: Army, hero: boolean): number {
  const st = settlementAt(s, a.x, a.y);
  if (!st || st.owner !== a.owner || st.id === s.players[a.owner].capitalId || !owesTribute(s, st)) return 0;
  const n = tributeDue(s, st, hero);
  st.tribute = winterOf(s);
  s.players[a.owner].gold += n;
  report(s, a.owner, `${st.name} has fed your warriors and paid its winter tribute: +${n} gold.`, st);
  return n;
}

// ─── What the legions left, and who comes over the sea ─────────────────────

export const FORT_COST = 120;
export const ruinAt = (s: GameState, x: number, y: number) => (castleAt(s, x, y) ? undefined : s.ruins?.find((r) => r.x === x && r.y === y));

function placeRuins(s: GameState): void {
  const free: Point[] = [];
  for (let y = 2; y < s.height - 2; y++) for (let x = 2; x < s.width - 2; x++) {
    const here = { x, y }, t = s.terrain[idx(s, x, y)];
    if (t === 'ocean' || t === 'mountains' || castleAt(s, x, y) || lairAt(s, x, y) || s.castles.some((c) => far(c, here) < 4)) continue;
    const near = s.settlements.map((o) => far(o, here));
    if (Math.min(...near) >= 2 && near.some((d) => d <= 6)) free.push(here);
  }
  const want = Math.max(5, Math.round(s.settlements.length / 7));
  s.ruins = [];
  for (let k = 0; k < 400 && free.length && s.ruins.length < want; k++) {
    const p = free.splice(Math.floor(rand(s) * free.length), 1)[0];
    if (!s.ruins.some((o) => far(o, p) < 7)) s.ruins.push(p);
  }
}

export function cannotRestore(s: GameState, a: Army): string | null {
  if (!ruinAt(s, a.x, a.y)) return 'There is no old fort here.';
  return s.players[a.owner].gold < FORT_COST ? `It costs ${FORT_COST} gold.` : null;
}

/** The old stones are set one on another again: a castle of the middling sort stands at once, and the way to the nearest
 * places is cleared of grass. */
function raiseFort(s: GameState, owner: number, at: Point): void {
  s.players[owner].gold -= FORT_COST;
  s.ruins = s.ruins!.filter((r) => r.x !== at.x || r.y !== at.y);
  const c = { id: newId(s), owner, x: at.x, y: at.y, level: 2 as const, garrison: [], raised: s.turn };
  s.castles.push(c);
  while (c.garrison.length < garrisonOf(s, c)) (c.garrison as Lair['units']).push(garrisonUnit(s, c));
  s.roads[idx(s, at.x, at.y)] = 1;
  const near = s.settlements.filter((t) => t.pop > 0 && far(t, at) <= 12).sort((p, q) => Number(q.owner === owner) - Number(p.owner === owner) || far(p, at) - far(q, at)).slice(0, 2);
  for (const st of near) for (const p of landRoute(s, at, st) ?? []) s.roads[idx(s, p.x, p.y)] = 1;
  reveal(s, owner);
  report(s, owner, `The old fort is manned again${near.length ? `, and the old road from it runs to ${near.map((t) => t.name).join(' and ')}` : ''}.`, at);
}

export function restoreFort(s: GameState, a: Army): string | null {
  const why = cannotRestore(s, a);
  if (why) return why;
  raiseFort(s, a.owner, { x: a.x, y: a.y });
  exhaust(a);
  return null;
}

/** Sails on the horizon: raiders land a little way from some place on the shore, and it has a month to prepare. */
function landRaiders(s: GameState): void {
  if (s.turn < 9 || s.lairs.some((l) => l.kind === 'raiders') || rand(s) >= 0.16) return;
  const goals = s.settlements.filter((t) => t.pop >= 8 && !t.monastery && (t.owner !== null || rand(s) < 0.3));
  for (let k = 0; k < 12 && goals.length; k++) {
    const st = goals.splice(Math.floor(rand(s) * goals.length), 1)[0];
    const shore = [...disc(s, st.x, st.y, 4)].filter((p) => far(p, st) >= 3 && s.terrain[idx(s, p.x, p.y)] !== 'ocean' && !settlementAt(s, p.x, p.y) && !castleAt(s, p.x, p.y) && !lairAt(s, p.x, p.y)
      && !armiesAt(s, p.x, p.y).length && [...neighbors(s, p.x, p.y)].some((n) => s.terrain[idx(s, n.x, n.y)] === 'ocean') && (landRoute(s, p, st)?.length ?? 99) <= 5);
    if (!shore.length) continue;
    const at = shore[Math.floor(rand(s) * shore.length)], n = Math.min(12, 4 + Math.floor(s.turn / 15) + Math.floor(sizeOf(st.pop) / 2));
    s.lairs.push({
      id: newId(s), kind: 'raiders', x: at.x, y: at.y, gold: 40 + n * 10, treasure: null,
      units: Array.from({ length: n }, (_, i) => makeUnit(s, i % 3 === 2 ? 'archer' : i === 0 && n > 7 ? 'housecarl' : 'swordsman')),
      roams: { home: { ...at }, goal: st.id, since: s.turn },
    });
    if (st.owner !== null) {
      for (const p of disc(s, at.x, at.y, 1)) s.players[st.owner].explored[idx(s, p.x, p.y)] = 1;
      report(s, st.owner, `Strange sails! Raiders have landed near ${st.name}, ${n} of them.`, at);
    }
    return;
  }
}

/** The masons of a computer chieftain mend a fort that stands near his own towns, when there is silver to spare. */
function mendForts(s: GameState, player: number): void {
  if (s.players[player].gold < FORT_COST * 2.5 || rand(s) >= 0.4) return;
  const mine = s.settlements.filter((t) => t.owner === player);
  const site = s.ruins?.find((r) => mine.some((t) => far(t, r) <= 5) && !armiesAt(s, r.x, r.y).some((a) => a.owner !== player) && !lairAt(s, r.x, r.y));
  if (site) raiseFort(s, player, site);
}

// ─── The turning of the year ───────────────────────────────────────────────

export function beginSpecial(s: GameState): void {
  const rule = specialOf(s);
  if (rule === 'shadow' && s.fireMountain) s.shadow = SHADOW_START;
  if (rule === 'rome') placeRuins(s);
}

/** Once a month, for the whole world. */
export function specialMonth(s: GameState): void {
  const rule = specialOf(s);
  if (rule === 'shadow') moveShadow(s, SHADOW_CREEP);
  if (rule === 'rome') landRaiders(s);
}

/** At the start of a chieftain's month: what the season brings, and what is told of it. */
export function specialTurn(s: GameState, player: number): void {
  const rule = specialOf(s), month = monthOf(s.turn), p = s.players[player];
  if (!rule) return;
  if (rule === 'rome' && p.kind === 'ai') mendForts(s, player);
  // The bands of a computer chieftain do not go round on purpose: in January his men bring in half of what is still owed.
  if (rule === 'tribute' && p.kind === 'ai' && month === 0)
    for (const st of stillOwing(s, player)) { st.tribute = winterOf(s); p.gold += Math.round(tributeDue(s, st, false) / 2); }
  if (p.kind !== 'human') return;
  if (rule === 'winter' && month === 11) report(s, player, SPECIAL_NEWS.frost);
  if (rule === 'winter' && month === 2 && s.turn > 1) report(s, player, SPECIAL_NEWS.thaw);
  if (rule === 'tribute' && month === 10) report(s, player, SPECIAL_NEWS.round);
  if (rule === 'tribute' && month === 3) report(s, player, SPECIAL_NEWS.boats);
  if (rule === 'shadow' && !isShadowLord(s, player)) {
    // Told once of each place, when the shadow falls on it and when it is lifted.
    for (const st of s.settlements) if (st.owner === player) {
      const dark = inShadow(s, st);
      if (dark && !st.dark) report(s, player, `The shadow has fallen on ${st.name}.`, st);
      if (!dark && st.dark) { report(s, player, `The shadow has lifted from ${st.name}. People stand in the street and look up.`, st); changeGlory(s, player, 1); }
      if (dark) st.dark = true; else delete st.dark;
    }
  }
}

/** The places of a chieftain's that have not paid this winter. */
export const stillOwing = (s: GameState, player: number): Settlement[] =>
  s.settlements.filter((t) => t.owner === player && t.id !== s.players[player].capitalId && owesTribute(s, t));
