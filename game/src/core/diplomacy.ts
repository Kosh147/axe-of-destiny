// Diplomacy: relations, trade, hostages, gifts and proposals.
//
// Relations start neutral. Attacking another chieftain's settlement means war (and costs
// glory unless war was declared beforehand). Attacking the armies of a neutral chieftain
// does not break neutrality, but it is shameful too. Peace must be offered and accepted; breaking it is worst of all.

import { tally } from './tasks';
import { report } from './news';
import { changeGlory, mending, SHAME, shameOf, standingOf } from './glory';
import { economy, sharePaid, wayHome } from './settlement';
import type { Diplomacy, GameState, Relation } from './types';
import { newId } from './world';
import { realmPower } from './items';
import { TRADE_POWER } from '../data/powers';
import { RULES } from '../data/rules';
import { UNITS } from '../data/units';
import { TEMPERS } from '../content/rivals';

export const TRADE_NAMES = ['None', 'Limited', 'Partial', 'Full'] as const;
/** Share of the two partners' combined tax income that each of them earns from trade. */
export const TRADE_MULT = RULES.tradeShare;
/** Classic: the part of the next month's taxes lost to whoever cuts trade down by so many steps. */
export const TRADE_FINE = [0, 0.1, 0.5, 1];

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function newDiplomacy(n: number): Diplomacy {
  const grid = <T>(v: T) => Array.from({ length: n }, () => Array.from({ length: n }, () => v));
  return {
    relations: grid<Relation>('neutral'),
    trade: grid(0),
    declaredWar: grid(-1),
    attitude: grid(0),
    hostages: [],
    proposals: [],
  };
}

export const relation = (s: GameState, a: number, b: number): Relation => s.diplomacy.relations[a][b];
export const tradeLevel = (s: GameState, a: number, b: number) => s.diplomacy.trade[a][b];
export const attitude = (s: GameState, ai: number, toward: number) => s.diplomacy.attitude[ai][toward];
export const holdsHostage = (s: GameState, holder: number, of: number) =>
  s.diplomacy.hostages.some((h) => h.holder === holder && h.of === of);

/** Classic: whoever ends a trade pays for it in taxes, and in good name if it was by force of arms. */
function cutTrade(s: GameState, by: number, steps: number, byForce = false): void {
  if (!RULES.tradeFine || steps <= 0) return;
  const p = s.players[by];
  p.tradeCut = (p.tradeCut ?? 0) + steps;
  if (byForce) changeGlory(s, by, -steps * SHAME.lessTrade);
}

/** `by` is the one who wanted it so. */
function setRelation(s: GameState, a: number, b: number, r: Relation, by?: number, byForce = false): void {
  const d = s.diplomacy, before = d.trade[a][b];
  d.relations[a][b] = d.relations[b][a] = r;
  if (r === 'war') d.trade[a][b] = d.trade[b][a] = 0;
  if (r !== 'peace') {
    const cap = r === 'war' ? 0 : 2;
    d.trade[a][b] = d.trade[b][a] = Math.min(d.trade[a][b], cap);
  }
  if (by !== undefined) cutTrade(s, by, before - d.trade[a][b], byForce);
  if (r !== 'war') d.declaredWar[a][b] = d.declaredWar[b][a] = -1;
}

export function changeAttitude(s: GameState, ai: number, toward: number, delta: number): void {
  if (ai === toward) return;
  s.diplomacy.attitude[ai][toward] = clamp(s.diplomacy.attitude[ai][toward] + delta, -100, 100);
}

// ─── War ───────────────────────────────────────────────────────────────────

export function declareWar(s: GameState, a: number, b: number): string | null {
  const r = relation(s, a, b);
  if (r === 'war') return 'You are already at war.';
  const pa = s.players[a], pb = s.players[b];
  if (r === 'peace') changeGlory(s, a, -SHAME.endPeace);
  // Declaring war on the one who holds your son shames you both.
  if (holdsHostage(s, b, a)) { changeGlory(s, a, -SHAME.kinWar); changeGlory(s, b, -5); }
  setRelation(s, a, b, 'war', a);
  s.diplomacy.declaredWar[a][b] = s.turn;
  changeAttitude(s, b, a, -40);
  report(s, b, `${pa.name} has declared war on you!`);
  for (const o of s.players) if (o.alive && o.id !== a && o.id !== b) report(s, o.id, `${pa.name} has declared war on ${pb.name}.`);
  return null;
}

/** Called before any attack on something another chieftain owns. Returns a warning, or null. */
export function attackWarning(s: GameState, attacker: number, owner: number | null, kind: 'settlement' | 'army'): string | null {
  if (owner == null || owner === attacker) return null;
  const r = relation(s, attacker, owner);
  const name = s.players[owner].name, cost = (n: number) => shameOf(s.players[attacker], n);
  if (r === 'peace') return `You are at peace with ${name}. Attacking breaks the treaty (glory −${cost(SHAME.oathbreaking)}) and means war.`;
  if (r === 'neutral' && kind === 'settlement') return `Attacking ${name}’s settlement without declaring war first is treachery (glory −${cost(SHAME.treachery)}) and means war.`;
  if (r === 'neutral' && RULES.ambushShame) return `You are not at war with ${name}. Falling upon their warriors unannounced is shameful (glory −${cost(SHAME.ambush)}). Declare war first.`;
  return null;
}

/** Apply the diplomatic consequences of an attack. */
export function onAttack(s: GameState, attacker: number, owner: number | null, kind: 'settlement' | 'army'): void {
  if (owner == null || owner === attacker) return;
  const r = relation(s, attacker, owner);
  const pa = s.players[attacker];
  if (r === 'peace') {
    changeGlory(s, attacker, -SHAME.oathbreaking);
    setRelation(s, attacker, owner, 'war', attacker, true);
    s.diplomacy.declaredWar[attacker][owner] = s.turn;
    changeAttitude(s, owner, attacker, -60);
    for (const o of s.players) if (o.alive && o.id !== attacker) changeAttitude(s, o.id, attacker, -10);
    report(s, owner, `${pa.name} has broken the peace and attacked you!`);
  } else if (r === 'neutral' && kind === 'settlement') {
    changeGlory(s, attacker, -SHAME.treachery);
    setRelation(s, attacker, owner, 'war', attacker, true);
    s.diplomacy.declaredWar[attacker][owner] = s.turn;
    changeAttitude(s, owner, attacker, -45);
    report(s, owner, `${pa.name} has attacked you without warning. It is war!`);
  } else if (r === 'neutral') {
    if (RULES.ambushShame) changeGlory(s, attacker, -SHAME.ambush);
    changeAttitude(s, owner, attacker, -25);
  } else {
    changeAttitude(s, owner, attacker, -5);
  }
}

// ─── Treaties ──────────────────────────────────────────────────────────────

export function canOfferPeace(s: GameState, from: number, to: number): string | null {
  if (relation(s, from, to) === 'peace') return 'You are already at peace.';
  return null;
}

export function maxTrade(s: GameState, a: number, b: number): number {
  const r = relation(s, a, b);
  return r === 'war' ? 0 : r === 'neutral' ? 2 : 3;
}

export function makePeace(s: GameState, from: number, to: number, hostage: boolean): void {
  setRelation(s, from, to, 'peace');
  if (hostage && s.players[from].sons > 0) {
    s.players[from].sons--;
    s.diplomacy.hostages.push({ holder: to, of: from });
  }
  changeAttitude(s, to, from, 15);
  changeAttitude(s, from, to, 15);
  // A computer chieftain keeps the peace it made for a good while.
  for (const [a, b] of [[from, to], [to, from]]) {
    const m = s.players[a].mind;
    if (m) { m.truce[b] = s.turn + 2 * TRUCE; m.restedSince = s.turn; }
  }
}

export function raiseTrade(s: GameState, a: number, b: number): void {
  const d = s.diplomacy;
  d.trade[a][b] = d.trade[b][a] = Math.min(maxTrade(s, a, b), d.trade[a][b] + 1);
  changeAttitude(s, a, b, 5);
  changeAttitude(s, b, a, 5);
}

/** One step less trade, by one side's will alone. */
export function lowerTrade(s: GameState, from: number, to: number): string | null {
  const d = s.diplomacy;
  if (d.trade[from][to] <= 0) return 'There is no trade to lower.';
  d.trade[from][to] = d.trade[to][from] = d.trade[from][to] - 1;
  if (RULES.tradeFine) cutTrade(s, from, 1); else changeGlory(s, from, -SHAME.lessTrade);
  changeAttitude(s, to, from, -8);
  report(s, to, `${s.players[from].name} has cut down the trade with you.`);
  return null;
}

/** Relative military strength, used by the AI. */
export function strength(s: GameState, p: number): number {
  return s.armies.filter((a) => a.owner === p).flatMap((a) => a.units)
    .reduce((n, u) => n + (UNITS[u.type].melee + UNITS[u.type].missile) * UNITS[u.type].hp, 0);
}

/** Would computer player `ai` accept this offer from `from`? */
export function aiAccepts(s: GameState, ai: number, from: number, kind: 'peace' | 'trade' | 'tribute', hostage: boolean): boolean {
  if (kind === 'tribute') return s.players[ai].gold > 60 && strength(s, from) > strength(s, ai) * 1.6;
  let score = attitude(s, ai, from) + standingOf(s.players[from]) / 2;
  if (kind === 'peace') {
    if (hostage) score += 25;
    if (strength(s, ai) < strength(s, from)) score += 15;
    // A fresh war is not given up lightly.
    if (relation(s, ai, from) === 'war' && s.diplomacy.declaredWar[ai][from] >= 0 && s.turn - s.diplomacy.declaredWar[ai][from] < 3) score -= 30;
    // A long war wears out the will to fight, sooner in some than in others.
    const began = Math.max(s.diplomacy.declaredWar[ai][from], s.diplomacy.declaredWar[from][ai]);
    if (relation(s, ai, from) === 'war' && began >= 0 && s.turn - began > TEMPERS[s.players[ai].path].patience) score += 35;
    return score >= 10;
  }
  return score >= -10;
}

/**
 * Offer peace or better trade. A computer player answers at once; a human answers at
 * the start of their next turn. Returns a message for the sender.
 */
export function propose(s: GameState, from: number, to: number, kind: 'peace' | 'trade', hostage = false): string {
  const pf = s.players[from], pt = s.players[to];
  if (kind === 'peace') {
    const err = canOfferPeace(s, from, to);
    if (err) return err;
    if (hostage && pf.sons <= 0) return 'You have no son at home to send as a hostage.';
  } else if (tradeLevel(s, from, to) >= maxTrade(s, from, to)) {
    return relation(s, from, to) === 'war' ? 'There is no trade in wartime.' : 'Trade cannot grow further without a peace treaty.';
  }
  if (s.diplomacy.proposals.some((p) => p.from === from && p.to === to && p.kind === kind)) return 'Your messenger is already on the way.';

  if (pt.kind === 'ai') {
    if (!aiAccepts(s, to, from, kind, hostage)) {
      changeAttitude(s, to, from, -2);
      return `${pt.name} refuses.`;
    }
    applyProposal(s, from, to, kind, hostage);
    return kind === 'peace' ? `${pt.name} accepts peace.` : `${pt.name} agrees to ${TRADE_NAMES[tradeLevel(s, from, to)].toLowerCase()} trade.`;
  }
  s.diplomacy.proposals.push({ id: newId(s), from, to, kind, hostage });
  return `Your messenger sails to ${pt.name}. You will hear the answer soon.`;
}

function applyProposal(s: GameState, from: number, to: number, kind: 'peace' | 'trade' | 'tribute', hostage: boolean): void {
  if (kind === 'peace') makePeace(s, from, to, hostage);
  else if (kind === 'trade') raiseTrade(s, from, to);
}

/** Months without war that a tribute buys. */
export const TRUCE = 12;

/** What `to` could be asked for: a fifth of the treasury, in tens. */
export const tributeOf = (s: GameState, to: number) => Math.max(30, Math.round(s.players[to].gold * 0.02) * 10);

/** A computer chieftain asks for gold and hints at war. Another one pays only when clearly weaker. */
export function demandTribute(s: GameState, from: number, to: number): void {
  const amount = tributeOf(s, to);
  if (s.diplomacy.proposals.some((p) => p.from === from && p.to === to && p.kind === 'tribute')) return;
  const p = { id: newId(s), from, to, kind: 'tribute' as const, hostage: false, amount };
  s.diplomacy.proposals.push(p);
  if (s.players[to].kind === 'ai') answerProposal(s, p.id, s.players[to].gold >= amount && strength(s, from) > strength(s, to) * 1.6);
}

function answerTribute(s: GameState, from: number, to: number, amount: number, accept: boolean): void {
  const pf = s.players[from], pt = s.players[to];
  if (accept && pt.gold >= amount) {
    pt.gold -= amount;
    pf.gold += amount;
    changeAttitude(s, from, to, 10);
    if (pf.mind) { pf.mind.truce[to] = s.turn + TRUCE; delete pf.mind.refused[to]; }
    report(s, from, `${pt.name} paid you a tribute of ${amount} gold.`);
  } else {
    changeAttitude(s, from, to, -15);
    changeGlory(s, to, 1);
    if (pf.mind) pf.mind.refused[to] = s.turn;
    report(s, from, `${pt.name} refused to pay you tribute.`);
  }
}

export function answerProposal(s: GameState, id: number, accept: boolean): void {
  const p = s.diplomacy.proposals.find((x) => x.id === id);
  if (!p) return;
  s.diplomacy.proposals = s.diplomacy.proposals.filter((x) => x !== p);
  if (p.kind === 'deal') return; // see deals.ts
  if (p.kind === 'tribute') return answerTribute(s, p.from, p.to, p.amount ?? 0, accept);
  const to = s.players[p.to];
  if (accept && (p.kind === 'trade' ? tradeLevel(s, p.from, p.to) < maxTrade(s, p.from, p.to) : relation(s, p.from, p.to) !== 'peace')) {
    applyProposal(s, p.from, p.to, p.kind, p.hostage);
    report(s, p.from, `${to.name} accepted your offer of ${p.kind === 'peace' ? 'peace' : 'trade'}.`);
  } else {
    report(s, p.from, `${to.name} refused your offer of ${p.kind === 'peace' ? 'peace' : 'trade'}.`);
  }
}

// ─── Gifts and hostages ────────────────────────────────────────────────────

export function giftGold(s: GameState, from: number, to: number, amount: number): string | null {
  const pf = s.players[from];
  amount = Math.floor(amount);
  if (amount <= 0) return 'Name an amount.';
  if (amount > pf.gold) return 'You do not have that much gold.';
  pf.gold -= amount;
  tally(pf, 'goldGiven', amount);
  s.players[to].gold += amount;
  changeAttitude(s, to, from, Math.min(30, Math.ceil(amount / 10)));
  report(s, to, `${pf.name} sends you a gift of ${amount} gold.`);
  return null;
}

/** A daughter given in marriage brings a dowry of 10% of her father's wealth (paid by her mother's kin). */
export function giftDaughter(s: GameState, from: number, to: number): string | null {
  const pf = s.players[from];
  if (pf.daughters <= 0) return 'You have no unwed daughter at home.';
  pf.daughters--;
  const dowry = Math.floor(pf.gold * 0.1);
  s.players[to].gold += dowry;
  changeAttitude(s, to, from, 20);
  changeGlory(s, from, 2);
  report(s, to, `${pf.name} gives you a daughter in marriage, with a dowry of ${dowry} gold.`);
  return null;
}

export function returnHostage(s: GameState, holder: number, of: number): string | null {
  const i = s.diplomacy.hostages.findIndex((h) => h.holder === holder && h.of === of);
  if (i < 0) return 'You hold no such hostage.';
  s.diplomacy.hostages.splice(i, 1);
  s.players[of].sons++;
  changeAttitude(s, of, holder, 20);
  report(s, of, `${s.players[holder].name} sends your son home unharmed.`);
  return null;
}

export function executeHostage(s: GameState, holder: number, of: number): string | null {
  const i = s.diplomacy.hostages.findIndex((h) => h.holder === holder && h.of === of);
  if (i < 0) return 'You hold no such hostage.';
  s.diplomacy.hostages.splice(i, 1);
  // Justified only if the hostage's father started a war against you.
  const theyBrokeFaith = relation(s, holder, of) === 'war' && s.diplomacy.declaredWar[of][holder] >= 0;
  if (!theyBrokeFaith) changeGlory(s, holder, -SHAME.hostage);
  changeAttitude(s, of, holder, -60);
  for (const o of s.players) if (o.alive && o.id !== holder && o.id !== of && !theyBrokeFaith) changeAttitude(s, o.id, holder, -10);
  report(s, of, `${s.players[holder].name} has put your son to death!`);
  return null;
}

// ─── Yearly ────────────────────────────────────────────────────────────────

/** What each trading partner brings in every month. */
export function tradeSources(s: GameState, p: number): { name: string; amount: number }[] {
  const tax = (id: number) => s.settlements.reduce((n, t) => n + (t.owner === id ? Math.round(economy(s, t).income * sharePaid(wayHome(s, t))) : 0), 0);
  return s.players.filter((o) => o.id !== p && o.alive && tradeLevel(s, p, o.id) > 0)
    .map((o) => ({ name: o.name, amount: Math.round((tax(p) + tax(o.id)) * TRADE_MULT[tradeLevel(s, p, o.id)] * (realmPower(s, p, 'trade') ? TRADE_POWER : 1)) }));
}

export const tradeIncome = (s: GameState, p: number): number => tradeSources(s, p).reduce((n, t) => n + t.amount, 0);

/**
 * Glory grows by 1 a month while you keep at least one peace treaty, up to 60 above your deeds and 10 more for
 * each peace you keep. Trade alone does not make a chieftain honourable. Grudges fade slowly.
 */
export function yearlyDiplomacy(s: GameState, p: number): void {
  let peaces = 0;
  for (const o of s.players) {
    if (o.id === p || !o.alive) continue;
    if (relation(s, p, o.id) === 'peace') peaces++;
    const att = s.diplomacy.attitude[p][o.id];
    if (att !== 0) s.diplomacy.attitude[p][o.id] = att - Math.sign(att);
  }
  if (mending(s.players[p], peaces)) changeGlory(s, p, 1);
}
