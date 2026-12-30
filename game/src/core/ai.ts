// Computer chieftains. They play by the same rules and see only what they have explored.
// Each Path has a temper (content/rivals.ts) that decides whom they fight, for how long, and what they
// do with what they take. A turn: answer messengers, weigh war and peace, pick a quest, hire, build,
// and then each war band makes for whatever is worth most to the chieftain's present aims.

import { fightSerpent } from './sea';
import { settleEncounter, settleMeeting } from './encounters';
import {
  applyVictory, attack, finishAttack, settleBattle, WAVE, buyShip, canColonize, canColonizeHere, colonize, defendersAt, incomeOf, moveArmy, recruit, recruitableFor,
  forHire, joinAll, priceOf, type AttackOutcome, type VictoryChoice,
} from './actions';
import { BUILDINGS, build, buildCastle, buildRoad, cannotBuild, cannotBuildCastle, nextCastleStep, planRoad, roadCost } from './building';
import { answerDeal, dealIdea, dealScore, sendDeal } from './deals';
import { answerProposal, aiAccepts, declareWar, demandTribute, propose, relation, strength, tradeLevel, tributeOf } from './diplomacy';
import { idx, neighbors } from './grid';
import { bearers, itemsOf, takeFromHall, unitStats } from './items';
import { reachOf, type PathStep, type Reach } from './path';
import { activeQuest, activeTask, objectiveOf, availableQuests, chooseQuest, giveDaughter, makeOffering, optionalQuest, progress } from './quests';
import type { BattleResult } from './battle';
import { GLORY_START } from './glory';
import { castAsRival } from './magic';
import { rand } from './rng';
import { underCastles } from './castles';
import { beachedAt, leaveShip, takeShip } from './ships';
import type { Army, BuildingId, GameState, Mind, Point, StatKey, Unit } from './types';
import { armyById, castleAt, isGreatRiver, hostileAt, isHostileSettlement, maxMoves, needsShip, takeUnits, settlementAt as townAt, settlementById, woundedBy } from './world';
import { difficultyOf } from '../data/difficulty';
import { ARMY_MAX, isHero, isRanged, SHIP_COST, UNITS } from '../data/units';
import { RIVAL_WORDS, TEMPERS, type Occasion } from '../content/rivals';
import type { QuestDef } from '../content/quests';

const power = (s: GameState, units: Unit[]) =>
  units.reduce((n, u) => {
    const st = unitStats(s, u);
    return n + (st.melee + st.missile * 0.8 + 1) * Math.max(1, st.hp - (u.wounds ?? 0));
  }, 0);

/** What walls are worth to the defenders. Farmers in the open, or behind a palisade, are beaten by a band no
 * stronger than they are; stone walls need half as much again. (Measured over some nine hundred battles.) */
const wallWorth = (wall: number) => (wall >= 0.3 ? 1.35 : wall > 0 ? 0.95 : 0.85);

/** Think a battle through: how often in `n` tries would this band win? Nothing in the world changes. */
function rehearse(s: GameState, a: Army, x: number, y: number, n = 3): number {
  let won = 0;
  for (let k = 0; k < n; k++) {
    // Other dice than the real ones: this is a guess, not foresight.
    const t: GameState = { ...s, rng: (s.rng ^ (0x9e3779b9 * (k + 1))) | 0, items: structuredClone(s.items) };
    const d = defendersAt(s, a.owner, x, y);
    let mine = structuredClone(a.units);
    // One line after another, with whoever is still standing.
    for (let rest = structuredClone([...d.units, ...d.waiting]), first = true; ; first = false) {
      const r = settleBattle(t, mine, { ...d, units: rest.slice(0, WAVE), wall: first ? d.wall : 0 }, x, y, mine.map((u) => u.id));
      if (!r.attackerWon) break;
      rest = rest.slice(WAVE);
      if (!rest.length) { won++; break; }
      mine = mine.filter((u) => r.survivors.has(u.id)).map((u) => woundedBy(u, r));
    }
  }
  return won / n;
}

const temperOf = (s: GameState, me: number) => TEMPERS[s.players[me].path];
const mindOf = (s: GameState, me: number): Mind =>
  (s.players[me].mind ??= { restedSince: 0, asked: {}, refused: {}, truce: {}, idle: 0 });
const ownTowns = (s: GameState, me: number) => s.settlements.filter((t) => t.owner === me);
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

/** What this turn's bands have in common. */
interface Campaign {
  /** Might already sent against a place this turn, by tile. */
  sent: Map<number, number>;
  /** Places already chosen for scouting this turn. */
  scouted: { x: number; y: number }[];
  /** A castle was raised this turn: one a turn is enough. */
  raised: boolean;
  idle: number;
  /** Bands still to move after this one. */
  left: number;
  /** There are rivals whose lands nobody has found. */
  unmet: boolean;
}

/** What a watching player may see of a computer chieftain's turn, as it happens. */
export type AiBeat =
  /** A band has walked this way (its first point is where it stood). */
  | { t: 'move'; army: number; route: Point[] }
  /** Battle is about to be joined. Whoever listens may fight it out and hand back the result; otherwise it is reckoned. */
  | { t: 'attack'; army: number; x: number; y: number }
  /** The battle is over, and the world has taken note. */
  | { t: 'fought'; army: number; x: number; y: number; out: AttackOutcome };

/** Play the turn out at once, with nobody watching. */
export function playAiTurn(s: GameState): void {
  const turn = aiTurn(s);
  while (!turn.next().done);
}

/** The turn, beat by beat. */
export function* aiTurn(s: GameState): Generator<AiBeat, void, BattleResult | undefined> {
  const me = s.current;
  if (s.players[me].kind !== 'ai' || !s.players[me].alive) return;
  const mind = mindOf(s, me);
  answerMail(s, me);
  diplomacy(s, me);
  quests(s, me);
  // Last month's recruits join the band waiting in the capital.
  const hall = settlementById(s, s.players[me].capitalId);
  if (hall) {
    joinAll(s, me, hall.x, hall.y);
    handOverShip(s, me, hall);
  }
  recruiting(s, me);
  evenOut(s, me);
  building(s, me);
  const c: Campaign = { sent: new Map(), scouted: [], raised: false, idle: 0, left: 0, unmet: hasUnmet(s, me) };
  mind.wantShip = false;
  // A siege is given up when it has taken too long, or when there is nobody left to besiege.
  if (mind.siege && (s.turn >= mind.siege.until || !hostileAt(s, me, mind.siege.x, mind.siege.y))) mind.siege = undefined;
  // The strongest bands choose first; the others support them.
  const bands = s.armies.filter((x) => x.owner === me).sort((a, b) => power(s, b.units) - power(s, a.units));
  for (const [i, a] of bands.entries()) {
    if (!s.armies.includes(a)) continue;
    c.left = bands.length - 1 - i;
    takeFromHall(s, a);
    for (let k = 0; k < 5 && !s.over; k++) if (!(yield* armyStep(s, me, a.id, c))) break;
    if (s.armies.includes(a)) takeFromHall(s, a);
  }
  mind.idle = c.idle;
}

/** A spent crew home from the sea gives its ship to the strongest band waiting there. */
function handOverShip(s: GameState, me: number, hall: { x: number; y: number }): void {
  const here = s.armies.filter((a) => a.owner === me && a.x === hall.x && a.y === hall.y);
  const fresh = here.filter((a) => !a.ship && !a.sky && a.moves > 0).sort((a, b) => b.units.length - a.units.length)[0];
  const crew = here.filter((a) => a.ship || a.sky).sort((a, b) => a.units.length - b.units.length)[0];
  if (crew && fresh && crew.units.length < 5 && fresh.units.length > crew.units.length) leaveShip(s, crew.id);
  if (fresh && beachedAt(s, hall.x, hall.y, me).length) takeShip(s, fresh.id);
}

// ─── Diplomacy ─────────────────────────────────────────────────────────────

function answerMail(s: GameState, me: number): void {
  for (const p of s.diplomacy.proposals.filter((x) => x.to === me))
    if (p.kind === 'deal') answerDeal(s, p.id, dealScore(s, me, p.from, p.deal!) >= 0);
    else answerProposal(s, p.id, aiAccepts(s, me, p.from, p.kind, p.hostage));
}

/** The chieftain has a word for the other's messenger. */
const say = (s: GameState, me: number, to: number, what: Occasion) =>
  (s.reports[to] ??= []).push(`${s.players[me].name}: \u201c${RIVAL_WORDS[s.players[me].path][what]}\u201d`);

/** Is this one's glory far above everyone else's? */
export function isLeader(s: GameState, p: number): boolean {
  const above = (o: { glory: number }) => o.glory - GLORY_START;
  const vp = above(s.players[p]);
  const rest = s.players.filter((o) => o.alive && o.id !== p).map(above);
  return vp >= 60 && vp > 1.35 * Math.max(...rest);
}

/** Has the last of the gods set this one the last task? */
export const nearlyThere = (s: GameState, p: number) => !!activeQuest(s.players[p])?.final;

/** The shortest way between the two realms, over the settlements that `me` knows of. */
function nearness(s: GameState, me: number, o: number): number {
  const mine = ownTowns(s, me);
  let best = Infinity;
  for (const t of s.settlements)
    if (t.owner === o && s.players[me].explored[idx(s, t.x, t.y)]) for (const m of mine) best = Math.min(best, far(t, m));
  return best;
}

/** Is there a living rival whose settlements it has never seen? */
const hasUnmet = (s: GameState, me: number) => s.players.some((o) => o.alive && o.id !== me && !isFinite(nearness(s, me, o.id)));

/** Has `me` seen where the other one's capital stands? */
function knowsSeat(s: GameState, me: number, o: number): boolean {
  const seat = settlementById(s, s.players[o].capitalId);
  return !!seat && !!s.players[me].explored[idx(s, seat.x, seat.y)];
}

/** Against one who is about to win, or who towers over all, each counts on the rest: those at war with that one
 * already in full, the others by half. */
function alliesAgainst(s: GameState, me: number, o: number): number {
  if (!nearlyThere(s, o) && !isLeader(s, o)) return 0;
  return s.players.filter((x) => x.alive && x.id !== me && x.id !== o)
    .reduce((n, x) => n + strength(s, x.id) * (relation(s, x.id, o) === 'war' ? 1 : relation(s, x.id, o) === 'peace' ? 0 : 0.5), 0);
}

/** How much `me` wants a war with `o`, and above all why. War comes at 60 or more. */
export function warDesire(s: GameState, me: number, o: number): { want: number; why: Occasion } {
  const t = temperOf(s, me), mind = mindOf(s, me), bold = difficultyOf(s).aiBold;
  const d = nearness(s, me, o);
  if (!isFinite(d)) return { want: 0, why: 'greed' };
  const ratio = strength(s, me) / Math.max(1, strength(s, o));
  const att = s.diplomacy.attitude[me][o];
  const leader = isLeader(s, o) || nearlyThere(s, o);
  const parts: Record<'greed' | 'grudge' | 'envy' | 'gods', number> = {
    greed: 12 + t.war * 45 * bold + Math.min(20, mind.idle * 5) + Math.min(35, (s.turn - mind.restedSince) * 0.7)
      + (t.prey === 'weak' ? Math.max(0, Math.min(30, (ratio - 1) * 25)) : 0)
      + (t.prey === 'rich' ? Math.min(25, s.players[o].gold / 20) : 0)
      + (t.prey === 'near' ? Math.max(0, 15 - d) : 0),
    grudge: Math.max(0, -att) * 0.7 + (s.turn - (mind.refused[o] ?? -99) < 6 ? 30 : 0),
    envy: (leader ? 45 * t.envy : 0) + (nearlyThere(s, o) ? 40 : 0),
    gods: questNeedsFighting(s, me) && noNeutralTargets(s, me) ? 35 : wantsCapital(s, me) ? (knowsSeat(s, me, o) ? 110 : wantsTowns(s, me) ? 90 : -40) : 0,
  };
  // Not everyone at once upon the same victim, unless that one is outshining them all.
  const beset = s.players.filter((x) => x.alive && x.id !== me && x.id !== o && relation(s, x.id, o) === 'war').length;
  const want = parts.greed + parts.grudge + parts.envy + parts.gods
    - Math.max(0, att) * 0.6 - tradeLevel(s, me, o) * 5 - d * 0.4
    - (leader ? 0 : beset * 30) - (relation(s, me, o) === 'peace' ? 40 : 0);
  const why = (parts.gods > 0 && 'gods') || (parts.envy && 'envy') || (parts.grudge > 20 && 'grudge') || 'greed';
  return { want, why: why as Occasion };
}

/** What travellers tell of `me`'s plans for `o`. */
export function warMood(s: GameState, me: number, o: number): 'war' | 'truce' | 'calm' | 'restless' | 'gathering' {
  if (relation(s, me, o) === 'war') return 'war';
  if ((s.players[me].mind?.truce[o] ?? 0) > s.turn) return 'truce';
  const { want } = warDesire(s, me, o);
  return want >= 60 ? 'gathering' : want >= 38 ? 'restless' : 'calm';
}

function diplomacy(s: GameState, me: number): void {
  const mine = strength(s, me);
  const t = temperOf(s, me), mind = mindOf(s, me), dif = difficultyOf(s);
  const rivals = s.players.filter((o) => o.id !== me && o.alive);
  let wars = 0;
  for (const o of rivals) {
    const r = relation(s, me, o.id);
    const att = s.diplomacy.attitude[me][o.id];
    if (r === 'war') {
      // A war that does not lead to the seat the gods ask for does not stand in the way of one that does.
      if (!wantsCapital(s, me) || wantsTowns(s, me) || knowsSeat(s, me, o.id)) wars++;
      const began = Math.max(s.diplomacy.declaredWar[me][o.id], s.diplomacy.declaredWar[o.id][me], 0);
      const losing = strength(s, o.id) > mine * 1.5, 
        // The gods have asked for that one's seat: no peace before it falls.
        weary = s.turn - began > t.patience && !(wantsCapital(s, me) && (wantsTowns(s, me) || knowsSeat(s, me, o.id)));
      if ((losing && rand(s) < 0.3) || (weary && rand(s) < 0.2)) {
        if (o.kind === 'human' && !s.diplomacy.proposals.some((p) => p.from === me && p.to === o.id)) say(s, me, o.id, losing ? 'beaten' : 'weary');
        propose(s, me, o.id, 'peace', losing && s.players[me].sons > 1);
      }
      continue;
    }
    // Neighbours chafe, and the glory of the great is hard to bear: gifts and trade mend it.
    const near = nearness(s, me, o.id);
    const settled = 6 * tradeLevel(s, me, o.id) - (near < 12 ? 20 : near < 20 ? 8 : 0) - (isLeader(s, o.id) ? 30 * t.envy : 0) + (r === 'peace' ? 20 : 0);
    if (att > settled && s.turn > 6) s.diplomacy.attitude[me][o.id] = Math.max(-100, att - 2);
    if (rand(s) < 0.12 && att > -10 && isFinite(near) && warDesire(s, me, o.id).want < 45) propose(s, me, o.id, 'trade');
    if (r === 'neutral' && att > 25 && rand(s) < 0.08) propose(s, me, o.id, 'peace');
    if (o.kind === 'human' && s.turn > 8 && rand(s) < 0.04) { const d = dealIdea(s, me, o.id); if (d) sendDeal(s, me, o.id, d); }
  }
  if (s.turn < dif.aiWarFrom || wars >= (dif.aiBold > 1.5 ? 2 : 1)) return;
  const plans = rivals.filter((o) => relation(s, me, o.id) !== 'war' && (mind.truce[o.id] ?? 0) <= s.turn)
    .map((o) => ({ o, ratio: (mine + alliesAgainst(s, me, o.id)) / Math.max(1, strength(s, o.id)), ...warDesire(s, me, o.id) }))
    .sort((a, b) => b.want - a.want);
  for (const p of plans) {
    if (p.want < 40) break;
    // Silver first, if they are the kind who asks.
    if (p.ratio > 1.15 && s.turn - (mind.asked[p.o.id] ?? -99) > 15 && relation(s, me, p.o.id) === 'neutral'
      && s.players[p.o.id].gold >= tributeOf(s, p.o.id) && rand(s) < t.tribute * 0.5) {
      mind.asked[p.o.id] = s.turn;
      demandTribute(s, me, p.o.id);
      return;
    }
    const waiting = s.diplomacy.proposals.some((x) => x.from === me && x.to === p.o.id);
    if (p.want >= 60 && p.ratio >= t.odds / dif.aiBold && !waiting && rand(s) < 0.35) {
      const slighted = s.turn - (mind.refused[p.o.id] ?? -99) < 6;
      declareWar(s, me, p.o.id);
      say(s, me, p.o.id, slighted ? 'refused' : p.why);
      return;
    }
  }
}

const statOf = (s: GameState, me: number): StatKey | null => {
  const o = activeTask(s, s.players[me]);
  return o?.type === 'stat' ? o.stat : null;
};
const wantsWorld = (s: GameState, me: number) => activeTask(s, s.players[me])?.type === 'dominion';
const wantsCapital = (s: GameState, me: number) => statOf(s, me) === 'capitalsTaken' || wantsWorld(s, me);
/** Is the fall of this one's seat still wanted by the gods? */
const wantsSeatOf = (s: GameState, me: number, o: number) => wantsCapital(s, me) && !s.players[me].quest.seats?.includes(o);
/** Any settlement of a rival counts towards the quest as well. */
const wantsTowns = (s: GameState, me: number) => {
  const o = activeTask(s, s.players[me]);
  return o?.type === 'dominion' || (o?.type === 'stat' && o.or?.stat === 'rivalTowns');
};
/** Would taking this settlement of a rival bring the quest forward? */
function countsForQuest(s: GameState, me: number, st: { id: number; pop: number }): boolean {
  const p = s.players[me], o = activeTask(s, p);
  if (o?.type === 'dominion') return true;
  return o?.type === 'stat' && o.or?.stat === 'rivalTowns' && st.pop >= (o.or.families ?? 0) && !(o.or.families && p.quest.struck?.some((k) => !k.holy && k.id === st.id));
}
/** How many settlements are enough for now: as many as the temper asks, sooner or later; all of them for the last task. */
const landWanted = (s: GameState, me: number) => (wantsWorld(s, me) ? Infinity : Math.min(temperOf(s, me).land, 4 + s.turn / 4));

const questNeedsFighting = (s: GameState, me: number) => ['raids', 'sacks', 'burns', 'battlesWon', 'capitalsTaken'].includes(statOf(s, me) ?? '');

function noNeutralTargets(s: GameState, me: number): boolean {
  return !s.settlements.some((t) => t.owner === null && (t.pop > 0 || t.militia.length) && s.players[me].explored[idx(s, t.x, t.y)]);
}

// ─── Quests and recruiting ─────────────────────────────────────────────────

/** Months a quest is likely to take. What grows by itself can wait while a deed that only counts once asked for is done. */
function monthsFor(s: GameState, me: number, q: QuestDef): number {
  const p = s.players[me], o = objectiveOf(s, p, q);
  const { value, target } = progress(s, me, o);
  const left = target - value;
  if (o.type !== 'stat') {
    if (left <= 0) return 0;
    const income = Math.max(5, incomeOf(s, me).total);
    const rate = o.type === 'gold' ? income : o.type === 'population' ? Math.max(1, value * 0.03) : o.type === 'explored' ? 0.6
      : o.type === 'warriors' ? 1.2 : o.type === 'settlements' ? 0.25 : 0.12;
    return 8 + left / rate;
  }
  switch (o.stat) {
    case 'daughtersGiven': return p.daughters >= target ? 0 : 14 * target;
    case 'offerings': return p.gold >= target ? 1 : (target - p.gold) / Math.max(5, incomeOf(s, me).total);
    case 'lairsCleared': return target * 5;
    case 'monasteries': return target * 5;
    case 'colonies': return target * 4;
    case 'burns': return target * 3;
    case 'capitalsTaken': return o.or ? 15 : 30 * target;
    case 'battlesWon': return target * 1.5;
    default: return target * 2;
  }
}

function quests(s: GameState, me: number): void {
  const p = s.players[me];
  if (!activeQuest(p)) {
    // Their own gods first; those of other peoples only for a quick gift. The last quest waits for the quick ones, no longer.
    const rank = (q: QuestDef) => {
      const t = monthsFor(s, me, q);
      return s.settings.goal === 'short' ? t : q.final ? 40 : optionalQuest(q) ? 10 + 2 * t : t;
    };
    const options = availableQuests(p, s).map((q) => ({ q, t: rank(q) })).sort((a, b) => a.t - b.t);
    if (options[0]) chooseQuest(s, me, options[0].q.id);
  }
  const o = activeTask(s, p);
  if (o?.type === 'stat') {
    if (o.stat === 'daughtersGiven') giveDaughter(s, me);
    if (o.stat === 'offerings' && p.gold > 150) makeOffering(s, me);
  }
}

/** Is there water to sail on near the capital? A ship bought far inland would only be a load to carry. */
function nearWater(s: GameState, me: number): boolean {
  const cap = settlementById(s, s.players[me].capitalId);
  if (!cap) return false;
  for (let y = Math.max(0, cap.y - 3); y <= Math.min(s.height - 1, cap.y + 3); y++) {
    for (let x = Math.max(0, cap.x - 3); x <= Math.min(s.width - 1, cap.x + 3); x++) {
      const i = idx(s, x, y);
      if (s.terrain[i] === 'ocean' || (s.rivers[i] && isGreatRiver(s, i))) return true;
    }
  }
  return false;
}

/** Fewer than this never leave home by themselves: they would only die one by one. */
const WAR_BAND = 4;

function recruiting(s: GameState, me: number): void {
  const p = s.players[me], mind = mindOf(s, me);
  const o = activeTask(s, p);
  const force = s.armies.filter((a) => a.owner === me).reduce((n, a) => n + a.units.length, 0);
  // A band that has run out of land needs a ship before it needs more men.
  const ships = s.armies.filter((a) => a.owner === me && (a.ship || a.sky)).length;
  const wantShip = (ships ? mind.idle > 0 && ships < 6 : mind.wantShip || (s.turn > 18 && hasUnmet(s, me))) && nearWater(s, me);
  if (wantShip && force >= WAR_BAND && p.gold >= SHIP_COST + 40) buyShip(s, me);
  // Saving for a gold quest: only hire when there is plenty to spare.
  let reserve = savings(s, me, 60) > 60 ? savings(s, me, 60) * 0.8 : 60;
  if (wantShip && force >= (mind.idle ? 5 : 14)) reserve = Math.max(reserve, SHIP_COST + 40);
  // Beaten to the ground: every coin goes to a new band.
  if (force < WAR_BAND) reserve = 0;
  // A hero who waits in the hall is worth saving for, once there is a band for him to lead.
  const all0 = s.armies.filter((a) => a.owner === me).flatMap((a) => a.units);
  const waits = recruitableFor(s, me).find((u) => isHero(u) && (p.volunteers[u] ?? 0) > 0);
  const forHero = waits && force >= WAR_BAND && !all0.some((u) => isHero(u.type)) ? UNITS[waits].cost : 0;
  const might = (u: (typeof prefs)[number]) => UNITS[u].melee + UNITS[u].missile + (o?.type === 'heroes' && isHero(u) ? 20 : 0);
  const prefs = [...recruitableFor(s, me)];
  prefs.sort((a, b) => (o?.type === 'warriors' ? UNITS[a].cost - UNITS[b].cost : might(b) - might(a)));
  // With men enough, a chieftain keeps silver for the best: heroes and picked warriors.
  const picky = o?.type !== 'warriors' && p.gold < reserve + 400 && force >= 12 + s.turn / 6;
  // Bows and blades in measure: whoever is lacking is hired first. A few common warriors are always
  // needed as well, for only they can settle new land.
  const want = TEMPERS[p.path].bows, settlers = () => s.armies.filter((a) => a.owner === me).flatMap((a) => a.units).filter((u) => UNITS[u.type].colonist).length;
  for (let guard = 0; guard < 12; guard++) {
    const all = s.armies.filter((a) => a.owner === me).flatMap((a) => a.units), bows = all.filter((u) => isRanged(u.type)).length;
    const lackBows = bows < want * all.length;
    if (o?.type !== 'warriors' && o?.type !== 'heroes') prefs.sort((a, b) => Number(isRanged(b) === lackBows) - Number(isRanged(a) === lackBows) || might(b) - might(a));
    const land = ownTowns(s, me).length < landWanted(s, me) && settlers() < 2 + all.length / 6;
    const t = prefs.find((u) => (!picky || might(u) > 5 || (land && UNITS[u].colonist)) && (p.volunteers[u] ?? 0) > 0 && p.gold - UNITS[u].cost >= reserve + (isHero(u) ? 0 : forHero));
    if (!t || recruit(s, me, t)) break;
  }
  // A full chest and an empty hall: hired swords.
  const pick = prefs.find((u) => forHire(u) && (p.volunteers[u] ?? 0) <= 0);
  while (pick && o?.type !== 'gold' && p.gold - priceOf(s, me, pick).cost >= reserve + forHero + 350) if (recruit(s, me, pick)) break;
}

/** Bands that stand together exchange warriors, so that each has both bows to soften the foe and blades to stand before them. */
function evenOut(s: GameState, me: number): void {
  const bows = (a: Army) => a.units.filter((u) => isRanged(u.type)), share = (a: Army) => bows(a).length / a.units.length;
  const mine = s.armies.filter((a) => a.owner === me && a.units.length >= 3 && s.terrain[idx(s, a.x, a.y)] !== 'ocean');
  for (const [i, a] of mine.entries()) for (const b of mine.slice(i + 1)) {
    if (a.x !== b.x || a.y !== b.y) continue;
    for (let k = 0; k < 4; k++) {
      const [much, few] = share(a) > share(b) ? [a, b] : [b, a];
      const bow = bows(much).pop(), blade = few.units.filter((u) => !isRanged(u.type) && !isHero(u.type)).pop();
      if (!bow || !blade || share(much) - share(few) < 0.25) break;
      much.units = much.units.filter((u) => u !== bow);
      few.units = few.units.filter((u) => u !== blade);
      takeUnits(few, much, [bow]);
      takeUnits(much, few, [blade]);
    }
  }
}

/** Spend surplus gold on walls, markets, mead-halls and roads. */
function building(s: GameState, me: number): void {
  const p = s.players[me];
  const keep = savings(s, me, 250);
  const mine = ownTowns(s, me).sort((a, b) => b.pop - a.pop);
  // Roads from the capital to the larger settlements.
  if (p.gold > keep + 40 && rand(s) < 0.35) {
    for (const st of mine.slice(0, 4)) {
      if (st.id === p.capitalId) continue;
      const path = planRoad(s, me, p.capitalId!, st.id);
      if (path && path.length <= 14 && roadCost(s, path) > 0 && p.gold - roadCost(s, path) >= keep) {
        buildRoad(s, me, p.capitalId!, st.id);
        break;
      }
    }
  }
  const order: BuildingId[] = ['market', 'palisade', 'meadHall', 'musterYard', 'stoneWalls', 'highWalls'];
  for (const id of order) for (const st of mine) {
    if (p.gold - BUILDINGS[id].cost < keep) return;
    if (!cannotBuild(s, me, st, id)) build(s, me, st.id, id);
  }
}

/** Gold to keep in the chest: more when the gods ask for a hoard. */
function savings(s: GameState, me: number, base: number): number {
  const o = activeTask(s, s.players[me]);
  // On a thin income it is no use to sit on the chest: first the land, then the hoard.
  if (o?.type !== 'gold') return base;
  const goal = s.players[me].quest.goal ?? o.count;
  return goal - s.players[me].gold < incomeOf(s, me).total * 7 ? Math.max(base, goal + 20) : base;
}

// ─── Armies ────────────────────────────────────────────────────────────────

interface Plan { path: PathStep[]; goal: 'attack' | 'storm' | 'gather' | 'colonize' | 'explore' | 'home' | 'castle' | 'fetch' }

/** One decision for one army. Returns false when the army is finished for the turn. */
function* armyStep(s: GameState, me: number, id: number, c: Campaign): Generator<AiBeat, boolean, BattleResult | undefined> {
  const a = armyById(s, id);
  if (!a || a.moves <= 0 || !a.units.length) return false;

  if (canColonizeHere(s, a) && townAt(s, a.x, a.y)?.owner === null && a.units.length >= 2) {
    colonize(s, a.id);
    return true;
  }
  // A ship won or left here is taken when one is needed.
  if (needsShip(a) && a.units.length >= 4 && (mindOf(s, me).wantShip || c.unmet) && beachedAt(s, a.x, a.y, me).length) takeShip(s, a.id);
  castAsRival(s, a, (o) => relation(s, me, o) === 'war');
  if (raiseCastle(s, me, a, c)) return false;
  // Near land when it can; across the open sea when there is no other way.
  if (!a.ship) a.sail = undefined;
  let plan = choosePlan(s, me, a, c);
  if (!plan && a.ship && a.sail !== 'open') { a.sail = 'open'; plan = choosePlan(s, me, a, c); }
  if (!plan || !plan.path.length) return false;
  const from = { x: a.x, y: a.y };
  const r = moveArmy(s, a.id, plan.path);
  if (r.steps) yield { t: 'move', army: a.id, route: [from, ...plan.path.slice(0, r.steps).map(({ x, y }) => ({ x, y }))] };
  if (r.kind === 'serpent') {
    fightSerpent(s, r.armyId);
    return false;
  }
  if (r.kind === 'meeting') return settleMeeting(s, r.armyId, r.meeting);
  if (r.kind === 'encounter') return !!settleEncounter(s, r.armyId, r.foe)?.won && armyById(s, r.armyId)!.moves > 0;
  if (r.kind === 'attack') {
    // Marching past, not meaning to fight: whoever stands there now stays unharmed.
    if (plan.goal !== 'attack' && plan.goal !== 'storm') return false;
    const result = yield { t: 'attack', army: r.armyId, x: r.x, y: r.y };
    const out = result ? finishAttack(s, r.armyId, r.x, r.y, result) : attack(s, r.armyId, r.x, r.y);
    yield { t: 'fought', army: r.armyId, x: r.x, y: r.y, out };
    if (out.won && out.settlementId != null) applyVictory(s, r.armyId, out.settlementId, victoryChoice(s, me, r.armyId, out.settlementId));
    const b = armyById(s, r.armyId);
    // The ramparts are taken: a band that can still do it goes on at once, the others leave it to the next.
    if (b && out.broken && b.moves > 0 && plan.goal === 'attack' && rehearse(s, b, r.x, r.y) < 0.5) return false;
    return !!b && b.moves > 0;
  }
  return r.steps > 0 && plan.goal !== 'gather';
}

function victoryChoice(s: GameState, me: number, armyId: number, sid: number): VictoryChoice {
  const p = s.players[me], t = temperOf(s, me);
  const a = armyById(s, armyId)!;
  const st = settlementById(s, sid)!;
  if (st.monastery) return 'plunder';
  const o = activeTask(s, p);
  const towns = ownTowns(s, me);
  // A chieftain with next to nothing gives even the last man for a village.
  const settler = canColonize(a) && a.units.length > (towns.length < 4 ? 0 : 1);
  if (o?.type === 'stat') {
    if (o.stat === 'burns') return 'burn';
    if (o.stat === 'sacks' && !st.sacked) return 'sack';
    if (o.stat === 'colonies' && settler) return 'settle';
  }
  if ((o?.type === 'settlements' || o?.type === 'population' || o?.type === 'dominion') && settler) return 'settle';
  const home = settlementById(s, p.capitalId);
  const close = !home || towns.some((t) => far(t, st) <= 14);
  // A rival's town is worth more as one's own, if it can be held; otherwise it must not be left to them.
  if (st.owner !== null && t.taste !== 'burn') return settler && close ? 'settle' : 'burn';
  // Land first, plunder after: how much land depends on the temper and the age of the world.
  if (settler && close && towns.length < landWanted(s, me)) return 'settle';
  return t.taste === 'settle' ? (settler && towns.length < t.land ? 'settle' : 'sack') : t.taste;
}

/** Castles stand beside the larger towns, a step each month. The band that is there does the work. */
function castleSite(s: GameState, me: number, a: Army): { x: number; y: number } | null {
  const mine = s.castles.filter((k) => k.owner === me);
  const towns = ownTowns(s, me);
  // First the one begun, then a new one where a town has none.
  const begun = mine.find((k) => k.level < 2);
  if (begun) return begun;
  if (mine.length >= Math.floor(towns.length * temperOf(s, me).castles)) return null;
  for (const st of towns.sort((p, q) => Number(q.id === s.players[me].capitalId) - Number(p.id === s.players[me].capitalId) || q.pop - p.pop)) {
    if (st.pop < 8 || s.castles.some((k) => far(k, st) < 4)) continue;
    for (const n of neighbors(s, st.x, st.y)) {
      const i = idx(s, n.x, n.y);
      if (s.terrain[i] !== 'ocean' && !townAt(s, n.x, n.y) && !castleAt(s, n.x, n.y) && !s.armies.some((o) => o !== a && o.x === n.x && o.y === n.y)) return n;
    }
  }
  return null;
}

function raiseCastle(s: GameState, me: number, a: Army, c: Campaign): boolean {
  if (c.raised || cannotBuildCastle(s, a)) return false;
  const site = castleSite(s, me, a);
  if (!site || site.x !== a.x || site.y !== a.y || s.players[me].gold < savings(s, me, 40) + nextCastleStep(s, a)!.cost) return false;
  c.raised = true;
  return !buildCastle(s, a.id);
}

/** A part of the way: stop with at least `left` movement still to go. */
const shortOf = (path: PathStep[], left: number) => {
  const end = path[path.length - 1].cost - left;
  return path.filter((p, i) => i < path.length - 1 && p.cost <= end);
};

interface Candidate { x: number; y: number; score: number; goal: Plan['goal']; need?: number }

function choosePlan(s: GameState, me: number, a: Army, c: Campaign): Plan | null {
  const p = s.players[me], ex = p.explored, dif = difficultyOf(s);
  const cap = settlementById(s, p.capitalId);
  const atHome = !!cap && a.x === cap.x && a.y === cap.y;
  const myPower = power(s, a.units);
  const step = Math.max(6, maxMoves(a));
  // At war a band will march far; otherwise it looks for what is near.
  const atWar = s.players.some((x) => x.alive && x.id !== me && relation(s, me, x.id) === 'war');
  const reach = reachOf(s, a, step * (atWar || a.ship || a.sky ? 12 : 7));
  const costTo = (q: { x: number; y: number }) => reach.cost[idx(s, q.x, q.y)];
  const others = s.armies.filter((o) => o.owner === me && o !== a);
  // Nobody makes camp within reach of a castle that would ride out and beat them.
  const peril = a.sky || a.units.length < 2 ? new Set<number>() : underCastles(s, me, a.units);
  const trapped = peril.has(idx(s, a.x, a.y)) && !townAt(s, a.x, a.y);
  const unsafe = (path: PathStep[], strike: boolean) => {
    if (!peril.size || trapped) return false;
    const last = path[path.length - 1];
    if (strike && last.cost <= a.moves) return false;
    const camp = path.filter((q) => q.cost <= a.moves).pop();
    return !!camp && peril.has(idx(s, camp.x, camp.y)) && !townAt(s, camp.x, camp.y);
  };
  const foes = s.armies.filter((o) => o.owner !== me && relation(s, me, o.owner) === 'war' && ex[idx(s, o.x, o.y)]);
  const threatHome = cap ? foes.filter((f) => far(f, cap) <= 7).reduce((n, f) => n + power(s, f.units), 0) : 0;
  const home = (): Plan | null => { const path = cap && !atHome ? reach.to(cap.x, cap.y) : null; return path && { path, goal: 'home' }; };

  // A spent band goes home, or falls in with a nearer one that has room.
  if (a.units.length <= 2 && !atHome) {
    const friend = others.filter((o) => o.units.length >= 3 && o.units.length + a.units.length <= ARMY_MAX && costTo(o) < Math.min(step * 2, cap ? costTo(cap) : Infinity))
      .sort((x, y) => costTo(x) - costTo(y))[0];
    if (friend) { const path = reach.to(friend.x, friend.y); if (path) return { path, goal: 'home' }; }
    const h = home();
    if (h) return h;
  }
  // In the capital a band waits until it is worth sending: longer as the world fills with stronger foes.
  if (atHome) {
    const full = s.turn < 8 ? 3 : s.turn < 20 ? 5 : ARMY_MAX - 1;
    const purse = p.gold + 2 * incomeOf(s, me).total - (bandsOf(s, me) > 1 ? savings(s, me, 60) : 0);
    const coming = recruitableFor(s, me).some((u) => (p.volunteers[u] ?? 0) > 0 && UNITS[u].cost <= purse);
    const called = mindOf(s, me).siege && a.units.length >= 4;
    if (a.units.length < full && coming && !called) return null;
    // A few men left out of a beaten host wait for more, however long it takes.
    if (a.units.length < WAR_BAND && s.turn > 8 && !others.some((f) => f.units.length >= WAR_BAND)) return null;
  }

  const o = activeTask(s, p), stat = statOf(s, me);
  const towns = ownTowns(s, me);
  const nearTown = (q: { x: number; y: number }, r: number) => towns.some((st) => far(st, q) <= r);
  const list: Candidate[] = [];
  /** Can it be taken, by this band or by all that are at hand? */
  const weigh = (x: number, y: number, value: number, care: number, prize = false) => {
    const cost = costTo({ x, y });
    if (!isFinite(cost)) return;
    const d = defendersAt(s, me, x, y);
    // Lines that are met one at a time are easier to break than a host that stands together.
    const need = (power(s, d.units) * wallWorth(d.wall) + power(s, d.waiting) * 0.7) * care;
    const sent = c.sent.get(idx(s, x, y)) ?? 0;
    // Enough have gone already.
    if (sent > need * 1.5 && sent > 0) value *= 0.25;
    let goal: Plan['goal'] = 'attack';
    if (myPower < need) {
      // Too strong for one: the bands gather, and strike when all are near.
      // Those whom the gods have sent against a capital besiege nothing else, and come from far away.
      if (stat === 'capitalsTaken' && !wantsTowns(s, me) && atWar && !prize) return;
      const siege = mindOf(s, me).siege, here = !!siege && siege.x === x && siege.y === y;
      if (siege && !here) return;
      const friends = dif.aiCaution >= 1.5 || a.units.length < 4 ? [] : others.filter((f) => f.units.length >= 4 && far(f, { x, y }) <= (prize ? 40 : 12));
      const near = friends.filter((f) => far(f, { x, y }) <= 5);
      const sum = (l: Army[]) => l.reduce((n, f) => n + power(s, f.units), 0) * 0.75;
      if (myPower + sum(friends) < need * 1.1) return;
      goal = myPower + sum(near) < need * 1.1 || cost > a.moves ? 'gather' : 'storm';
      // Those who have begun a siege see it through.
      value *= here ? 2 : 0.6;
    }
    list.push({ x, y, score: value / (6 + cost), goal, need });
  };

  const full = a.units.length >= ARMY_MAX;
  // A full war band that has nothing better to do takes more risks.
  const care = dif.aiCaution * (full ? 0.92 : 1);
  for (const st of s.settlements) {
    if (!ex[idx(s, st.x, st.y)] || (st.x === a.x && st.y === a.y)) continue;
    if (isHostileSettlement(st, me)) {
      if (st.owner !== null && relation(s, me, st.owner) !== 'war') continue;
      if (st.monastery && st.treasury < 20 && stat !== 'monasteries') continue;
      // Nobody goes to a place that still burns, unless to stay there or for the gods.
      if (st.sacked > 0 && (st.owner === null || !(canColonize(a) || countsForQuest(s, me, st)))) continue;
      let value = 10 + st.treasury + st.pop * 2 + (st.owner !== null ? 70 : 0) + (st.pop > 0 ? 0 : -30);
      if (st.owner !== null && s.players[st.owner].capitalId === st.id) value += wantsSeatOf(s, me, st.owner) ? 600 : wantsTowns(s, me) ? 0 : 90;
      if (st.owner !== null && countsForQuest(s, me, st)) value += 250;
      if (stat === 'monasteries' && st.monastery && !p.quest.struck?.some((k) => k.holy && k.id === st.id)) value += 300;
      if (['raids', 'sacks', 'burns', 'battlesWon'].includes(stat ?? '')) value += 80;
      // Good land close to home, and someone in the band who can plough: worth more than any chest.
      if (!st.monastery && st.owner === null && towns.length < landWanted(s, me) && nearTown(st, 14)) value += canColonize(a) && a.units.length > 2 ? 110 : 30;
      // When the gods ask for a rival's seat, nobody waits for perfect odds.
      const prize = st.owner !== null && wantsSeatOf(s, me, st.owner) && s.players[st.owner].capitalId === st.id;
      weigh(st.x, st.y, value, care * (prize ? 0.8 : 1), prize);
    } else if (st.owner === null && canColonize(a) && a.units.length >= 3) {
      const land = stat === 'colonies' || o?.type === 'settlements' || o?.type === 'population' || o?.type === 'dominion' ? 160 : towns.length < landWanted(s, me) ? 110 : 25;
      if (isFinite(costTo(st)) && !c.sent.has(idx(s, st.x, st.y))) list.push({ x: st.x, y: st.y, score: land / (6 + costTo(st)), goal: 'colonize' });
    }
  }
  // Monster lairs: gold and treasure for those strong enough.
  for (const l of s.lairs) {
    if (!ex[idx(s, l.x, l.y)]) continue;
    const value = l.gold + (l.treasure ? (o?.type === 'artefacts' ? 300 : 100) : 0) + (stat === 'lairsCleared' ? 250 : stat === 'battlesWon' ? 60 : 0) + (l.roams && nearTown(l, 7) ? 130 : 0);
    weigh(l.x, l.y, value, care * (stat === 'lairsCleared' ? 1 : 1.15));
  }
  // Treasures lying where a hero fell, or in an emptied den: for a band with someone who can bear them.
  const hands = bearers(a);
  if (hands.length) for (const it of s.items) {
    if (it.holder !== null || !ex[idx(s, it.x, it.y)] || (it.x === a.x && it.y === a.y) || townAt(s, it.x, it.y) || hostileAt(s, me, it.x, it.y)) continue;
    const cost = costTo(it);
    if (!isFinite(cost) || c.sent.has(idx(s, it.x, it.y)) || !hands.some((h) => !itemsOf(s, h).some((q) => q.slot === it.slot))) continue;
    const value = (it.artefact ? (o?.type === 'artefacts' ? 450 : 260) : 120) + 12 * ((it.melee ?? 0) + (it.missile ?? 0) + (it.hp ?? 0) + (it.strikes ?? 0) * 2) + (it.power ? 40 : 0) + (it.charges ?? 0) * 8;
    // Within a month's march nothing else is so easily won.
    list.push({ x: it.x, y: it.y, score: (value * (cost <= maxMoves(a) ? 1.5 : 1)) / (6 + cost), goal: 'fetch' });
  }
  // Castles: a bounty, and an end to their sallies.
  for (const k of s.castles) {
    if (k.owner === me || !ex[idx(s, k.x, k.y)] || (k.owner !== null && relation(s, me, k.owner) !== 'war')) continue;
    weigh(k.x, k.y, 40 * k.level + (k.owner !== null || nearTown(k, 8) ? 50 : 0) + (stat === 'battlesWon' ? 60 : 0), care);
  }
  // Enemy war bands, above all those near one's own towns.
  for (const f of foes) {
    if (townAt(s, f.x, f.y) || castleAt(s, f.x, f.y)) continue;
    weigh(f.x, f.y, 30 + f.units.length * 12 + (nearTown(f, 6) ? 120 : 0) + (cap && far(f, cap) <= 7 ? 150 : 0), Math.min(care, 1.2));
  }
  // A castle of one's own, when there is gold for it.
  if (!c.raised && a.units.length >= 3) {
    const site = castleSite(s, me, a);
    if (site && isFinite(costTo(site)) && costTo(site) <= step && p.gold >= savings(s, me, 60) + 220) list.push({ ...site, score: 60 / (6 + costTo(site)), goal: 'castle' });
  }

  // With foes at the gates and no way to beat them in the field, those who are near man the walls.
  if (cap && threatHome > 0 && far(a, cap) <= 9 && !list.some((x) => x.goal === 'attack' && foes.some((f) => f.x === x.x && f.y === x.y))) {
    const inside = others.filter((f) => f.x === cap.x && f.y === cap.y).reduce((n, f) => n + power(s, f.units), 0);
    if (inside < threatHome) return atHome ? null : home();
  }

  list.sort((x, y) => y.score - x.score);
  // Someone must find out who else lives in the world: a ship's crew, or the last and smallest band.
  const scout = (o?.type === 'explored' && c.scouted.length < 2)
    || (c.unmet && s.turn > 6 && !c.scouted.length && !(mindOf(s, me).siege && a.units.length >= 4) && (a.ship || a.sky || (c.left === 0 && bandsOf(s, me) > 1)));
  for (const best of scout ? [] : list.slice(0, 5)) {
    const path = reach.to(best.x, best.y);
    if (path) {
      if (unsafe(best.goal === 'gather' ? shortOf(path, 5) : path, best.goal !== 'gather')) continue;
      // At the gates, think the fight through before the horn is blown.
      if (best.goal === 'attack' && dif.aiCaution < 1.5 && costTo(best) <= a.moves && best.need! > myPower * 0.45) {
        // Those who have no other band to lose want to be surer.
        const only = !others.some((f) => f.units.length >= WAR_BAND);
        if (rehearse(s, a, best.x, best.y, only ? 6 : 3) < (only ? 0.8 : 0.6)) continue;
      }
      if (best.goal === 'gather') mindOf(s, me).siege ??= { x: best.x, y: best.y, until: s.turn + (wantsCapital(s, me) ? 24 : 9) };
      const i = idx(s, best.x, best.y);
      c.sent.set(i, (c.sent.get(i) ?? 0) + myPower);
      return best.goal === 'gather' ? { path: shortOf(path, 5), goal: 'gather' } : { path, goal: best.goal };
    }
  }

  // Nothing worth taking in reach: find out what lies beyond the edge of the map.
  const edge = frontier(s, me, a, reach, c, (path) => unsafe(path, false));
  if (edge) return edge;
  if (scout && list.length) { const path = reach.to(list[0].x, list[0].y); if (path && list[0].goal !== 'gather' && !unsafe(path, true)) return { path, goal: list[0].goal }; }
  c.idle++;
  if (needsShip(a)) mindOf(s, me).wantShip = true;
  // Fill up at home if there is room, and be there when a ship is bought.
  return home();
}

const bandsOf = (s: GameState, me: number) => s.armies.filter((a) => a.owner === me && a.units.length > 2).length;

/** The nearest unknown land or water, apart from where others are already going. */
function frontier(s: GameState, me: number, a: Army, reach: Reach, c: Campaign, unsafe: (path: PathStep[]) => boolean): Plan | null {
  const ex = s.players[me].explored;
  // The nearest first; if the way there is a trap, the next in another direction.
  const shun: { x: number; y: number }[] = [];
  for (let k = 0; k < 4; k++) {
    let best = Infinity, at = -1;
    for (let i = 0; i < reach.cost.length; i++) {
      if (ex[i] || !(reach.cost[i] < best)) continue;
      const q = { x: i % s.width, y: Math.floor(i / s.width) };
      if (c.scouted.some((o) => far(o, q) < 8) || shun.some((o) => far(o, q) < 5)) continue;
      best = reach.cost[i];
      at = i;
    }
    if (at < 0) return null;
    const to = { x: at % s.width, y: Math.floor(at / s.width) };
    const path = reach.to(to.x, to.y);
    if (path && !unsafe(path)) {
      c.scouted.push(to);
      return { path, goal: 'explore' };
    }
    shun.push(to);
  }
  return null;
}
