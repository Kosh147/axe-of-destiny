// Relics (Extended): old things that come to light in monster dens and monasteries. Each is in the world once. Its
// finder decides at the start of the next month whether to keep it, offer it or sell it; four of a set, kept
// together, give something. They stand in the capital, and whoever takes that takes them too.

import { RELIC_SETS, RELICS, type RelicSet } from '../content/relics';
import { changeAttitude } from './diplomacy';
import { changeGlory } from './glory';
import { report } from './news';
import { extendedRules } from './quests';
import { rand } from './rng';
import type { GameState, Point } from './types';

/** How often one is found: in a den, in a wyrm's hoard, in a house of monks plundered for the first time. */
export const FIND = { den: 0.4, wyrm: 1, monks: 0.6 };
/** The computer's warriors look less closely, so that the people at the table have their share. */
const CARELESS = 0.6;
/** What it brings when it is not kept. */
export const OFFERED = 6, SOLD = 120;
/** What the sets give. */
const CHEAPER = 0.9, RICHER = 1.1, LOOT = 1.5, GUEST = 0.15;

export const relicsOf = (s: GameState, player: number): string[] => s.players[player].relics ?? [];
export const ofSet = (have: string[], set: RelicSet): number => have.filter((id) => RELICS[id]?.set === set).length;
export const hasSet = (s: GameState, player: number, set: RelicSet): boolean => ofSet(relicsOf(s, player), set) >= 4;

/** Perhaps something old lies here. */
export function seekRelic(s: GameState, player: number, chance: number, at: Point): void {
  if (!extendedRules(s) || rand(s) >= chance * (s.players[player].kind === 'ai' ? CARELESS : 1)) return;
  const gone = new Set([...(s.relicsGone ?? []), ...s.players.flatMap((p) => [...(p.relics ?? []), ...(p.finds ?? [])])]);
  const left = Object.keys(RELICS).filter((id) => !gone.has(id));
  if (!left.length) return;
  // Like calls to like: every other find belongs to a set already begun.
  const have = relicsOf(s, player), begun = left.filter((id) => ofSet(have, RELICS[id].set) > 0);
  const from = begun.length && rand(s) < 0.5 ? begun : left, id = from[Math.floor(rand(s) * from.length)], p = s.players[player];
  (p.finds ??= []).push(id);
  if (p.kind === 'ai') answerRelic(s, player, p.gold < 100 ? 'sell' : 'keep');
  else report(s, player, `Something old has come to light: ${RELICS[id].name}. You will decide at home what becomes of it.`, at);
}

export type RelicChoice = 'keep' | 'offer' | 'sell';

/** Decide about the oldest find. Returns the set that this completes, if it does. */
export function answerRelic(s: GameState, player: number, choice: RelicChoice): RelicSet | null {
  const p = s.players[player], id = p.finds?.shift();
  if (!p.finds?.length) delete p.finds;
  if (!id || !RELICS[id]) return null;
  if (choice !== 'keep') {
    (s.relicsGone ??= []).push(id);
    if (choice === 'offer') changeGlory(s, player, OFFERED);
    else p.gold += SOLD;
    return null;
  }
  (p.relics ??= []).push(id);
  return hasSet(s, player, RELICS[id].set) ? RELICS[id].set : null;
}

/** A relic goes from one hall to another. */
export function passRelic(s: GameState, from: number, to: number, id: string, at?: Point): void {
  const f = s.players[from];
  f.relics = (f.relics ?? []).filter((x) => x !== id);
  if (!f.relics.length) delete f.relics;
  (s.players[to].relics ??= []).push(id);
  report(s, to, `${RELICS[id].name}, from the hall of ${f.name}, is yours now.`, at);
  const set = RELIC_SETS[RELICS[id].set];
  if (hasSet(s, to, RELICS[id].set)) report(s, to, `The set is complete: ${set.name}. ${set.gives}`);
}

/** A capital has fallen: what stood in its hall goes to the victor. */
export function relicsTaken(s: GameState, victor: number, loser: number, at: Point): void {
  for (const id of [...relicsOf(s, loser)]) passRelic(s, loser, victor, id, at);
}

/** What a relic is worth to a chieftain in gold, whether he would get it or must part with it: the more there are of its kind
 * in his hall, the more. */
export function relicWorth(s: GameState, player: number, id: string, gives: boolean): number {
  const n = ofSet(relicsOf(s, player), RELICS[id].set);
  return gives ? (n >= 4 ? 600 : 90 + n * 50) : 80 + n * 40;
}

export const recruitPrice = (s: GameState, player: number, cost: number): number => (hasSet(s, player, 'arms') ? Math.round(cost * CHEAPER) : cost);
export const relicTax = (s: GameState, player: number): number => (hasSet(s, player, 'gold') ? RICHER : 1);
export const denLoot = (s: GameState, player: number, gold: number): number => (hasSet(s, player, 'beasts') ? Math.round(gold * LOOT) : gold);
/** Does one more come to serve this month? */
export const guestComes = (s: GameState, player: number): boolean => hasSet(s, player, 'feast') && rand(s) < GUEST;

/** The start of a chieftain's month. */
export function relicMonth(s: GameState, player: number): void {
  if (hasSet(s, player, 'holy') && s.turn % 3 === 0) changeGlory(s, player, 2);
  if (hasSet(s, player, 'road')) for (const o of s.players) if (o.alive && o.id !== player && o.kind === 'ai' && s.diplomacy.attitude[o.id][player] < 40) changeAttitude(s, o.id, player, 1);
}
