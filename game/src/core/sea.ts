// The open sea: storms and serpents. As the manual has it, they come only far from land, so a ship that
// keeps to the coast is safe and one that crosses open water may save days but risks both. A serpent must
// be fought where it rises: there is nowhere to run to.

import { createBattle, autoResolve, battleResult, type Battle, type BattleResult, type Side } from './battle';
import { changeHonour } from './diplomacy';
import { dropItemsOfDead, groupPower } from './items';
import { extendedRules } from './quests';
import { rand } from './rng';
import type { Army, GameState, Unit } from './types';
import { armyById, exhaust, makeUnit, woundedBy } from './world';
import { difficultyOf } from '../data/difficulty';
import { UNITS } from '../data/units';

const report = (s: GameState, player: number, msg: string) => (s.reports[player] ??= []).push(msg);

/** Gold and honour for slaying a sea serpent. */
export const SERPENT_GOLD = 100;

/** A ship has just sailed into open water: perhaps a storm, perhaps a serpent. Returns true for a serpent. */
export function openSeaPeril(s: GameState, a: Army): boolean {
  const base = difficultyOf(s).storm;
  if (!base || a.sky) return false;
  if (rand(s) < base * 0.6 && !stormproof(s, a)) storm(s, a);
  return a.units.length > 0 && rand(s) < base * 0.5;
}

/** No storm can harm it: a storm ship, a flying one, or one with something aboard that calms the sea. */
export const stormproof = (s: GameState, a: Army): boolean => !!a.sky || a.magic === 'storm' || groupPower(s, a.units, 'calm');

export function storm(s: GameState, a: Army): void {
  const lost = Math.max(1, Math.round(a.units.length * 0.25));
  const victims: Unit[] = [];
  for (let k = 0; k < lost && a.units.length; k++) victims.push(...a.units.splice(Math.floor(rand(s) * a.units.length), 1));
  dropItemsOfDead(s, new Set(victims.map((u) => u.id)), a.x, a.y);
  report(s, a.owner, `A storm in the open sea washed ${victims.map((u) => UNITS[u.type].name.toLowerCase()).join(' and ')} overboard. Keep close to the coast.`);
  if (!a.units.length) s.armies = s.armies.filter((o) => o !== a);
}

/** The serpent (two of them on Mythic) that rises beside the ship. */
export function serpentsFor(s: GameState): Unit[] {
  return Array.from({ length: s.settings.difficulty === 'mythic' ? 2 : 1 }, () => makeUnit(s, 'serpent'));
}

/** Set up the fight with the serpent. Nobody may flee or retreat: the ship is the only ground there is. */
export function prepareSerpentBattle(s: GameState, armyId: number, monsters: Unit[], humanSide: Side | null): Battle {
  const a = armyById(s, armyId)!;
  return createBattle(s, a.units, monsters, { terrain: 'ocean', wall: 0, humanSide, gates: extendedRules(s), mobile: [] });
}

/** Apply the fight's outcome. Beaten, the crew goes down with the ship. */
export function finishSerpentBattle(s: GameState, armyId: number, result: BattleResult): { won: boolean; gold: number } {
  const a = armyById(s, armyId);
  if (!a) return { won: false, gold: 0 };
  const dead = new Set(a.units.map((u) => u.id).filter((id) => !result.survivors.has(id)));
  dropItemsOfDead(s, dead, a.x, a.y);
  a.units = a.units.filter((u) => result.survivors.has(u.id)).map((u) => woundedBy(u, result));
  if (!result.attackerWon || !a.units.length) {
    s.armies = s.armies.filter((o) => o !== a);
    report(s, a.owner, 'A sea serpent dragged your longship and all its crew into the deep.');
    return { won: false, gold: 0 };
  }
  exhaust(a);
  s.players[a.owner].gold += SERPENT_GOLD;
  changeHonour(s, a.owner, 5);
  report(s, a.owner, `Your warriors slew a sea serpent in the open sea: +${SERPENT_GOLD} gold, and great honour.`);
  return { won: true, gold: SERPENT_GOLD };
}

/** The fight fought out without a screen (computer chieftains). */
export function fightSerpent(s: GameState, armyId: number): boolean {
  const b = prepareSerpentBattle(s, armyId, serpentsFor(s), null);
  autoResolve(b, s);
  return finishSerpentBattle(s, armyId, battleResult(b)).won;
}
