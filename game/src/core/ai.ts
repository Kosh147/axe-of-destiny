// Computer chieftains. They play by the same rules and see only what they have explored.
// Each Path has a temperament: the Jotnar burn, the Vanir settle, the Dvergar and Aesir plunder.

import { fightSerpent } from './sea';
import { settleEncounter } from './encounters';
import {
  applyVictory, attack, buyShip, canColonize, canColonizeHere, colonize, defendersAt, moveArmy, recruit, recruitableFor,
  joinAll, type VictoryChoice,
} from './actions';
import { BUILDINGS, build, buildRoad, cannotBuild, planRoad, roadCost } from './building';
import { answerProposal, aiAccepts, declareWar, propose, relation, strength } from './diplomacy';
import { idx } from './grid';
import { takeFromHall, unitStats } from './items';
import { findPath, type PathStep } from './path';
import { activeQuest, availableQuests, chooseQuest, giveDaughter, makeOffering, progress } from './quests';
import { rand } from './rng';
import { sizeOf, wallFactor } from './settlement';
import type { Army, BuildingId, GameState, PathId, Settlement, Unit } from './types';
import { armyById, isHostileSettlement, settlementById } from './world';
import { difficultyOf } from '../data/difficulty';
import { ARMY_MAX, SHIP_COST, UNITS } from '../data/units';

const power = (s: GameState, units: Unit[]) =>
  units.reduce((n, u) => {
    const st = unitStats(s, u);
    return n + (st.melee + st.missile * 0.8 + 1) * st.hp;
  }, 0);


const VICTORY_TASTE: Record<PathId, VictoryChoice> = { aesir: 'sack', vanir: 'settle', jotnar: 'burn', dvergar: 'sack' };

export function playAiTurn(s: GameState): void {
  const me = s.current;
  if (s.players[me].kind !== 'ai' || !s.players[me].alive) return;
  answerMail(s, me);
  diplomacy(s, me);
  quests(s, me);
  // Last month's recruits join the band waiting in the capital.
  const hall = settlementById(s, s.players[me].capitalId);
  if (hall) joinAll(s, me, hall.x, hall.y);
  recruiting(s, me);
  building(s, me);
  for (const a of s.armies.filter((x) => x.owner === me)) {
    takeFromHall(s, a);
    for (let k = 0; k < 4 && !s.over; k++) if (!armyStep(s, me, a.id)) break;
    if (s.armies.includes(a)) takeFromHall(s, a);
  }
}

// ─── Diplomacy ─────────────────────────────────────────────────────────────

function answerMail(s: GameState, me: number): void {
  for (const p of s.diplomacy.proposals.filter((x) => x.to === me))
    answerProposal(s, p.id, aiAccepts(s, me, p.from, p.kind, p.hostage));
}

function diplomacy(s: GameState, me: number): void {
  const mine = strength(s, me);
  for (const o of s.players) {
    if (o.id === me || !o.alive) continue;
    const r = relation(s, me, o.id);
    const att = s.diplomacy.attitude[me][o.id];
    if (r === 'war') {
      // Sue for peace when outmatched.
      if (strength(s, o.id) > mine * 1.5 && rand(s) < 0.25) propose(s, me, o.id, 'peace', s.players[me].sons > 1);
    } else {
      if (rand(s) < 0.15 && att > -10) propose(s, me, o.id, 'trade');
      if (r === 'neutral' && att > 25 && rand(s) < 0.1) propose(s, me, o.id, 'peace');
      // Grudges lead to war. Greed does too, but only after the early years,
      // one war at a time, and against a rival whose lands are known.
      const grudge = att < -35 && mine > strength(s, o.id) * 1.2;
      const atWar = s.players.some((x) => x.alive && x.id !== me && relation(s, me, x.id) === 'war');
      const knowsThem = s.settlements.some((t) => t.owner === o.id && s.players[me].explored[idx(s, t.x, t.y)]);
      const greed = s.turn >= 20 && !atWar && knowsThem && noNeutralTargets(s, me)
        && mine > strength(s, o.id) * 1.5 && att < 0 && rand(s) < 0.1;
      // The gods demand blood, and there is no one else left to raid.
      const needy = s.turn >= 16 && !atWar && knowsThem && noNeutralTargets(s, me) && questNeedsFighting(s, me)
        && mine > strength(s, o.id) * 0.8 && att < 25 && rand(s) < 0.15;
      if (r === 'neutral' && (grudge || greed || needy)) declareWar(s, me, o.id);
    }
  }
}

function questNeedsFighting(s: GameState, me: number): boolean {
  const o = activeQuest(s.players[me])?.objective;
  return o?.type === 'stat' && ['raids', 'sacks', 'burns', 'battlesWon', 'capitalsTaken'].includes(o.stat);
}

function noNeutralTargets(s: GameState, me: number): boolean {
  return !s.settlements.some((t) => t.owner === null && (t.pop > 0 || t.militia.length) && s.players[me].explored[idx(s, t.x, t.y)]);
}

// ─── Quests and recruiting ─────────────────────────────────────────────────

function quests(s: GameState, me: number): void {
  const p = s.players[me];
  if (!activeQuest(p)) {
    const options = availableQuests(p, s).filter((q) => {
      const o = q.objective;
      if (o.type === 'stat' && o.stat === 'daughtersGiven') return p.daughters > 0;
      if (o.type === 'stat' && o.stat === 'offerings') return p.gold > o.count + 100;
      return true;
    });
    // Prefer what is nearest to done.
    options.sort((a, b) => {
      const pa = progress(s, me, a.objective), pb = progress(s, me, b.objective);
      return pb.value / pb.target - pa.value / pa.target || a.tier - b.tier;
    });
    if (options[0]) chooseQuest(s, me, options[0].id);
  }
  const q = activeQuest(p);
  if (q?.objective.type === 'stat') {
    if (q.objective.stat === 'daughtersGiven') giveDaughter(s, me);
    if (q.objective.stat === 'offerings' && p.gold > 150) makeOffering(s, me);
  }
}

function recruiting(s: GameState, me: number): void {
  const p = s.players[me];
  // Saving for a gold quest: only hire when there is plenty to spare.
  const reserve = savings(s, me, 60) > 60 ? savings(s, me, 60) * 0.8 : 60;
  const prefs = [...recruitableFor(s, me)].sort((a, b) => (UNITS[b].melee + UNITS[b].missile) - (UNITS[a].melee + UNITS[a].missile));
  for (let guard = 0; guard < 12; guard++) {
    const t = prefs.find((u) => (p.volunteers[u] ?? 0) > 0 && p.gold - UNITS[u].cost >= reserve);
    if (!t || recruit(s, me, t)) break;
  }
  if (p.gold > SHIP_COST + 150) buyShip(s, me);
}

/** Spend surplus gold on walls, markets, mead-halls and roads. */
function building(s: GameState, me: number): void {
  const p = s.players[me];
  const keep = savings(s, me, 250);
  const mine = s.settlements.filter((t) => t.owner === me).sort((a, b) => b.pop - a.pop);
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
  const order: BuildingId[] = ['market', 'palisade', 'meadHall', 'stoneWalls'];
  for (const id of order) for (const st of mine) {
    if (p.gold - BUILDINGS[id].cost < keep) return;
    if (!cannotBuild(s, me, st, id)) build(s, me, st.id, id);
  }
}

/** Gold to keep in the chest: more when the gods ask for a hoard. */
function savings(s: GameState, me: number, base: number): number {
  const o = activeQuest(s.players[me])?.objective;
  return o?.type === 'gold' ? Math.max(base, o.count + 20) : base;
}

// ─── Armies ────────────────────────────────────────────────────────────────

interface Plan { path: PathStep[]; goal: 'attack' | 'colonize' | 'explore' | 'home' }

/** One decision for one army. Returns false when the army is finished for the turn. */
function armyStep(s: GameState, me: number, id: number): boolean {
  const a = armyById(s, id);
  if (!a || a.moves <= 0 || !a.units.length) return false;

  if (canColonizeHere(s, a) && settlementAt(s, a)?.owner === null && a.units.length >= 3) {
    colonize(s, a.id);
    return true;
  }
  // Near land when it can; across the open sea when there is no other way.
  if (!a.ship) a.sail = undefined;
  let plan = choosePlan(s, me, a);
  if (!plan && a.ship && a.sail !== 'open') { a.sail = 'open'; plan = choosePlan(s, me, a); }
  if (!plan) return false;
  const r = moveArmy(s, a.id, plan.path);
  if (r.kind === 'serpent') {
    fightSerpent(s, r.armyId);
    return false;
  }
  if (r.kind === 'encounter') return !!settleEncounter(s, r.armyId, r.foe)?.won && armyById(s, r.armyId)!.moves > 0;
  if (r.kind === 'attack') {
    const out = attack(s, r.armyId, r.x, r.y);
    if (out.won && out.settlementId != null) applyVictory(s, r.armyId, out.settlementId, victoryChoice(s, me, r.armyId, out.settlementId));
    return !!armyById(s, r.armyId) && (armyById(s, r.armyId)!.moves > 0);
  }
  return r.steps > 0;
}

const settlementAt = (s: GameState, a: Army) => s.settlements.find((t) => t.x === a.x && t.y === a.y);

function victoryChoice(s: GameState, me: number, armyId: number, sid: number): VictoryChoice {
  const p = s.players[me];
  const a = armyById(s, armyId)!;
  const st = settlementById(s, sid)!;
  const q = activeQuest(p);
  if (q?.objective.type === 'stat') {
    if (q.objective.stat === 'burns') return 'burn';
    if (q.objective.stat === 'sacks') return 'sack';
    if (q.objective.stat === 'colonies' && canColonize(a)) return 'settle';
  }
  if ((q?.objective.type === 'settlements' || q?.objective.type === 'population') && canColonize(a) && a.units.length > 2) return 'settle';
  const taste = VICTORY_TASTE[p.path];
  if (taste === 'settle' && (!canColonize(a) || a.units.length <= 2)) return 'sack';
  // Even a raider keeps a good harbour for himself now and then.
  if (taste !== 'settle' && canColonize(a) && a.units.length >= 5 && sizeOf(st.pop) >= 2 && rand(s) < 0.3) return 'settle';
  return taste;
}

function choosePlan(s: GameState, me: number, a: Army): Plan | null {
  const p = s.players[me];
  const ex = p.explored;
  const cap = settlementById(s, p.capitalId);
  const myPower = power(s, a.units);

  // A spent band goes home to refill.
  if (cap && a.units.length <= 2 && (a.x !== cap.x || a.y !== cap.y)) {
    const path = findPath(s, a, cap.x, cap.y);
    if (path) return { path, goal: 'home' };
  }
  // Wait in the capital for recruits if very weak.
  if (cap && a.x === cap.x && a.y === cap.y && a.units.length < 3 && p.gold >= UNITS.swordsman.cost) return null;

  const dist = (t: { x: number; y: number }) => Math.hypot(t.x - a.x, t.y - a.y);
  const candidates: { st: Settlement; score: number; goal: Plan['goal'] }[] = [];
  for (const st of s.settlements) {
    if (!ex[idx(s, st.x, st.y)] || (st.x === a.x && st.y === a.y)) continue;
    if (isHostileSettlement(st, me)) {
      if (st.owner !== null && relation(s, me, st.owner) !== 'war') continue;
      const d = defendersAt(s, me, st.x, st.y);
      const defPower = power(s, d.units) * (1 + wallFactor(st));
      // A full war band that has nothing better to do takes more risks.
      const caution = a.units.length >= ARMY_MAX ? Math.min(1.15, difficultyOf(s).aiCaution) : difficultyOf(s).aiCaution;
      if (myPower < defPower * caution) continue;
      const value = st.treasury + st.pop * 3 + (st.owner !== null ? 40 : 0) + (p.capitalId != null && s.players[st.owner ?? me]?.capitalId === st.id ? 60 : 0);
      candidates.push({ st, score: value / (4 + dist(st)), goal: 'attack' });
    } else if (st.owner === null && st.pop === 0 && st.militia.length === 0 && canColonize(a) && a.units.length >= 4) {
      candidates.push({ st, score: 30 / (4 + dist(st)), goal: 'colonize' });
    }
  }
  // Monster lairs: gold and treasure for those strong enough.
  for (const l of s.lairs) {
    if (!ex[idx(s, l.x, l.y)]) continue;
    const defPower = power(s, l.units);
    if (myPower < defPower * difficultyOf(s).aiCaution * 1.2) continue;
    const value = l.gold + (l.treasure ? 120 : 0);
    candidates.push({ st: { x: l.x, y: l.y } as Settlement, score: value / (4 + dist(l)), goal: 'attack' });
  }
  candidates.sort((x, y) => y.score - x.score);
  for (const c of candidates.slice(0, 6)) {
    const path = findPath(s, a, c.st.x, c.st.y);
    if (path) return { path, goal: c.goal };
  }

  // Nothing worth taking in sight: explore.
  for (let tries = 0; tries < 8; tries++) {
    const r = 6 + tries * 2;
    const x = Math.max(0, Math.min(s.width - 1, a.x + Math.round((rand(s) * 2 - 1) * r)));
    const y = Math.max(0, Math.min(s.height - 1, a.y + Math.round((rand(s) * 2 - 1) * r)));
    if (ex[idx(s, x, y)]) continue;
    const path = findPath(s, a, x, y);
    if (path) return { path, goal: 'explore' };
  }
  // Fill up at home if there is room.
  if (cap && (a.x !== cap.x || a.y !== cap.y) && a.units.length < ARMY_MAX) {
    const path = findPath(s, a, cap.x, cap.y);
    if (path) return { path, goal: 'home' };
  }
  return null;
}
