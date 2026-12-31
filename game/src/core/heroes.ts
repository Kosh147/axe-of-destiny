// Heroes who grow (Extended). Every hero has a name. A hero who has come through a few victories learns something
// (content/heroes.ts), and the chieftain chooses what. Now and then a common warrior stands out so far that the others
// follow him. And one hero of a rival's, left for dead on some field, may come back and ask after whoever left him there.

import { GROWS_AT, HERO_NAMES, HERO_TRAITS, HERO_WOMEN } from '../content/heroes';
import { HERO_OF_PATH, isHero, isLady, rankOf } from '../data/units';
import type { AttackOutcome } from './actions';
import type { BattleResult } from './battle';
import { changeGlory } from './glory';
import { report } from './news';
import { rand } from './rng';
import type { Army, GameState, HeroTrait, Unit } from './types';
import { makeUnit, settlementById } from './world';

const extended = (s: GameState) => (s.settings.rules ?? 'extended') === 'extended';

/** The name of a hero, always the same for the same one: "Ulf", and with a deed behind him "Ulf Hard-hand". */
export function heroName(u: Unit): string {
  const path = (Object.keys(HERO_OF_PATH) as (keyof typeof HERO_OF_PATH)[]).find((p) => HERO_OF_PATH[p] === u.type) ?? 'aesir';
  const list = (isLady(u) ? HERO_WOMEN : HERO_NAMES)[path], name = u.name ?? list[(u.id * 7) % list.length], last = u.traits?.[u.traits.length - 1];
  return last ? `${name} ${HERO_TRAITS[last].by}` : name;
}

/** What he may learn now: three things, drawn once, so that asking again changes nothing. */
function offer(s: GameState, u: Unit): HeroTrait[] {
  const open = (Object.keys(HERO_TRAITS) as HeroTrait[]).filter((t) => !u.traits?.includes(t));
  while (open.length > 3) open.splice(Math.floor(rand(s) * open.length), 1);
  return open;
}

/** The chieftain has chosen what the hero makes of what he has seen. */
export function learn(s: GameState, u: Unit, trait: HeroTrait): boolean {
  if (!u.grows?.includes(trait)) return false;
  (u.traits ??= []).push(trait);
  delete u.grows;
  if (GROWS_AT[u.traits.length] !== undefined && (u.wins ?? 0) >= GROWS_AT[u.traits.length]) u.grows = offer(s, u);
  return true;
}

/** Heroes of this chieftain who wait for a word. */
export const growing = (s: GameState, player: number): { army: Army; unit: Unit }[] =>
  s.armies.filter((a) => a.owner === player).flatMap((army) => army.units.filter((u) => u.grows?.length).map((unit) => ({ army, unit })));

/** These have won a fight: the heroes among them will remember it. Called with the survivors. */
export function heroesWon(s: GameState, owner: number, units: Unit[], at: { x: number; y: number }): void {
  if (!extended(s)) return;
  const p = s.players[owner];
  for (const u of units) {
    if (!isHero(u.type)) continue;
    u.wins = (u.wins ?? 0) + 1;
    if (u.traits?.includes('famed')) changeGlory(s, owner, 1);
    if (u.traits?.includes('lucky')) p.gold += 25;
    if (u.grows || !(GROWS_AT[u.traits?.length ?? 0] <= u.wins)) continue;
    u.grows = offer(s, u);
    if (p.kind === 'ai') learn(s, u, u.grows[Math.floor(rand(s) * u.grows.length)]);
    else report(s, owner, `${heroName(u)} has come through ${u.wins} victories, and has learnt something from them. Choose what.`, at);
  }
}

/** Does the band have someone who knows a shorter way? */
export const pathfinder = (a: Army): number => (a.units.some((u) => u.traits?.includes('path')) ? 1 : 0);

/** Who would rise, if somebody did. */
const rising = (a: Army): Unit | undefined => a.units.filter((o) => !isHero(o.type)).sort((p, q) => rankOf(q.type) - rankOf(p.type))[0];
/** The meeting in which it is told (content/meetings.ts). */
export const stoodOutTale = (a: Army): string => { const u = rising(a); return u && isLady(u) ? 'stoodOutHer' : 'stoodOut'; };

/** One of the common warriors becomes the hero of his people. Returns the new hero, or null if there is nobody. */
export function riseHero(s: GameState, a: Army): Unit | null {
  const u = rising(a);
  if (!u) return null;
  if (isLady(u)) u.lady = true;
  const type = HERO_OF_PATH[s.players[a.owner].path];
  Object.assign(u, { type, hp: makeUnit(s, type).hp });
  delete u.wounds;
  s.players[a.owner].roseAt = s.turn;
  return u;
}

/** Has somebody shown in this fight what is in him? More likely after a hard one, and where there is no hero to look up to. */
export function standsOut(s: GameState, a: Army, hard: boolean): boolean {
  const p = s.players[a.owner];
  if (!extended(s) || a.units.every((u) => isHero(u.type)) || s.turn - (p.roseAt ?? -99) < 8) return false;
  return rand(s) < (hard ? 0.4 : 0.12) + (a.units.some((u) => isHero(u.type)) ? 0 : 0.15);
}

// ─── The one who remembers ─────────────────────────────────────────────────

/** Gold and glory for the end of a sworn enemy. */
export const BOUNTY = 150, BOUNTY_GLORY = 8;

interface Company { owner: number; units: Unit[] }
/** Who stood on each side before the first blow. */
export const companies = (att: Army, def: Army[]): Company[] => [att, ...def].map((a) => ({ owner: a.owner, units: [...a.units] }));

/** After a battle between chieftains: heroes have won or fallen, and one of them may not be as dead as he looks. */
export function afterBattle(s: GameState, sides: Company[], r: BattleResult, at: { x: number; y: number }, out: Pick<AttackOutcome, 'targetName'>): void {
  if (!extended(s)) return;
  const attacker = sides[0].owner;
  for (const side of sides) {
    const won = (side.owner === attacker) === r.attackerWon;
    // The units may have been copied when their wounds were written down.
    const alive = s.armies.filter((a) => a.owner === side.owner).flatMap((a) => a.units).filter((u) => side.units.some((o) => o.id === u.id));
    if (won) heroesWon(s, side.owner, alive, at);
    const foes = side.owner === attacker ? [...new Set(sides.slice(1).map((c) => c.owner))] : [attacker];
    for (const foe of foes) {
      const p = s.players[foe], sworn = p.sworn;
      if (p.kind !== 'human' || s.players[side.owner].kind !== 'ai') continue;
      const dead = side.units.filter((u) => isHero(u.type) && !r.survivors.has(u.id));
      if (sworn?.unit !== undefined && side.units.some((u) => u.id === sworn.unit)) {
        if (dead.some((u) => u.id === sworn.unit)) {
          p.gold += BOUNTY;
          changeGlory(s, foe, BOUNTY_GLORY);
          report(s, foe, `${sworn.name} will not come back a second time. The feud is over: +${BOUNTY} gold and +${BOUNTY_GLORY} glory.`, at);
          p.sworn = { name: '', owner: -1, back: s.turn + 30 };
        } else if (won) report(s, foe, `${sworn.name} sends you greetings from the field at ${out.targetName}, and says that this was for the last time.`, at);
        continue;
      }
      // Only one at a time, and nobody new for a while after the last.
      if (sworn && (sworn.owner >= 0 || s.turn < sworn.back)) continue;
      const u = dead[0];
      if (!u || won || rand(s) >= 0.6) continue;
      p.sworn = { ...(isLady(u) && { lady: true as const }), name: heroName(u), owner: side.owner, back: s.turn + 5 + Math.floor(rand(s) * 5) };
      report(s, foe, isLady(u) ? `${p.sworn.name} was struck down among the last of them. When your people came to bury the dead, she was not there.`
        : `${p.sworn.name} fell among the last of them. When your people came to bury the dead, there was one too few.`, at);
    }
  }
}

/** At the start of a player's month: is the one who was left for dead on his feet again? */
export function swornReturns(s: GameState, player: number): void {
  const p = s.players[player], w = p.sworn;
  if (!w || w.owner < 0) return;
  if (w.unit !== undefined) {
    // Whatever else has become of him, it was not your doing.
    if (!s.armies.some((a) => a.units.some((u) => u.id === w.unit))) p.sworn = { name: '', owner: -1, back: s.turn + 20 };
    return;
  }
  const lord = s.players[w.owner], home = settlementById(s, lord.capitalId);
  if (!lord.alive || !home) { delete p.sworn; return; }
  if (s.turn < w.back) return;
  const { lady: _, ...body } = makeUnit(s, HERO_OF_PATH[lord.path]);
  const u: Unit = { ...body, ...(w.lady && { lady: w.lady }), name: w.name, wins: GROWS_AT[1], traits: ['strong', 'tough'] };
  // The added name of the first life stays part of the name: the new one is what the scar earned.
  u.name = w.name.split(' ')[0];
  w.name = heroName(u);
  w.unit = u.id;
  s.armies.push({ id: u.id + 1e6, owner: w.owner, x: home.x, y: home.y, units: [u], ship: false, moves: 0 });
  report(s, player, w.lady ? `${w.name}, whom you left for dead, is alive. She serves ${lord.name}, has a new scar, and asks every traveller where you are. Whoever ends this feud wins ${BOUNTY} gold.`
    : `${w.name}, whom you left for dead, is alive. He serves ${lord.name}, has a new scar, and asks every traveller where you are. Whoever ends this feud wins ${BOUNTY} gold.`);
}
