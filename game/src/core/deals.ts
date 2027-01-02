// Deals between chieftains: barter (this for that), gifts of maps and magic, and ultimatums (this, or else).
// Both rulesets have them, as the old saga did. Relations, trade and hostages themselves are in diplomacy.ts.

import { TEMPERS } from '../content/rivals';
import {
  attitude, changeAttitude, declareWar, executeHostage, giftDaughter, giftGold, holdsHostage, lowerTrade, makePeace, maxTrade,
  raiseTrade, relation, strength, TRADE_MULT, tradeLevel,
} from './diplomacy';
import { changeGlory, standingOf } from './glory';
import { unequipItem } from './items';
import { ofSet, passRelic, relicsOf, relicWorth } from './relics';
import { RELICS } from '../content/relics';
import { economy } from './settlement';
import type { Deal, GameState, Item, Term, Threat } from './types';
import { newId, settlementAt, settlementById } from './world';

/** Months before the same chieftain can be given another ultimatum. */
export const ULTIMATUM_REST = 12;

/** Everything of the gods' that a chieftain owns: borne by his warriors or kept in his halls. */
export function itemsOwned(s: GameState, p: number): Item[] {
  const mine = new Set(s.armies.filter((a) => a.owner === p).flatMap((a) => a.units.map((u) => u.id)));
  return s.items.filter((it) => it.holder !== null ? mine.has(it.holder) : settlementAt(s, it.x, it.y)?.owner === p);
}

/** The quarters of the world, as maps are cut up for barter. */
export const MAP_PARTS = ['the north-west', 'the north-east', 'the south-west', 'the south-east'] as const;
const inPart = (s: GameState, i: number, part?: number): boolean =>
  part === undefined || (Math.floor(i / s.width) >= s.height / 2 ? 2 : 0) + (i % s.width >= s.width / 2 ? 1 : 0) === part;

/** Tiles that `from` has seen and `to` has not. */
export function newLand(s: GameState, from: number, to: number, part?: number): number {
  const a = s.players[from].explored, b = s.players[to].explored;
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] && !b[i] && inPart(s, i, part)) n++;
  return n;
}

/** Roughly what a treasure is worth in gold. */
export const itemWorth = (it: Item): number =>
  ((it.melee ?? 0) + (it.missile ?? 0) + (it.hp ?? 0)) * 40 + (it.strikes ?? 0) * 60 + (it.power ? 120 : 0) + (it.charges ?? 0) * 25 + (it.artefact ? 30 : 0);

/** What someone who may choose parts with: the least of his treasures. */
const leastOf = (s: GameState, p: number) => itemsOwned(s, p).sort((a, b) => itemWorth(a) - itemWorth(b))[0];

/** Can `giver` fulfil this towards `taker`? Null, or why not. */
function termProblem(s: GameState, giver: number, taker: number, t: Term): string | null {
  const g = s.players[giver], who = g.name;
  switch (t.t) {
    case 'gold': return t.n > 0 && t.n <= g.gold ? null : `${who} does not have that much gold.`;
    case 'item': return itemsOwned(s, giver).some((it) => it.id === t.id) ? hall(s, taker) ? null : `${s.players[taker].name} has no hall to receive it.` : `${who} no longer has that treasure.`;
    case 'anyItem': return leastOf(s, giver) ? hall(s, taker) ? null : `${s.players[taker].name} has no hall to receive it.` : `${who} has no magic to give.`;
    case 'relic': return relicsOf(s, giver).includes(t.id) ? null : `${who} no longer has that treasure.`;
    case 'map': return newLand(s, giver, taker, t.part) ? null : `${who} knows no land that ${s.players[taker].name} has not seen.`;
    case 'daughter': return g.daughters > 0 ? null : `${who} has no unwed daughter.`;
    case 'war': {
      const o = s.players[t.on];
      if (!o?.alive || t.on === giver || t.on === taker) return 'There is no such enemy.';
      return relation(s, giver, t.on) === 'war' ? `${who} is at war with ${o.name} already.` : null;
    }
  }
}
const hall = (s: GameState, p: number) => settlementById(s, s.players[p].capitalId) ?? s.settlements.find((t) => t.owner === p);

/** Can the deal be made as it stands? Null, or why not. */
export function dealProblem(s: GameState, from: number, to: number, d: Deal): string | null {
  if (!d.give.length && !d.want.length && !d.both.length) return 'Nothing is offered and nothing is asked.';
  if (d.both.includes('peace') && relation(s, from, to) === 'peace') return 'You are already at peace.';
  if (d.both.includes('trade')) {
    if (relation(s, from, to) === 'war' && !d.both.includes('peace')) return 'There is no trade in wartime.';
    if (tradeLevel(s, from, to) >= (d.both.includes('peace') ? 3 : maxTrade(s, from, to))) return 'Trade cannot grow further without a peace treaty.';
  }
  for (const t of d.give) { const e = termProblem(s, from, to, t); if (e) return e; }
  for (const t of d.want) { const e = termProblem(s, to, from, t); if (e) return e; }
  if (d.threat) {
    const e = threatProblem(s, from, to, d.threat);
    if (e) return e;
    const last = s.diplomacy.ultimatums?.[`${from}:${to}`];
    if (last !== undefined && s.turn - last < ULTIMATUM_REST) return 'They have had an ultimatum from you within the year. Another so soon frightens nobody.';
  }
  return null;
}

/** Can `from` make good this threat? */
export function threatProblem(s: GameState, from: number, to: number, threat: Threat): string | null {
  if (threat === 'war') return relation(s, from, to) === 'war' ? 'You are already at war.' : null;
  if (threat === 'trade') return tradeLevel(s, from, to) > 0 ? null : 'There is no trade to lower.';
  return holdsHostage(s, from, to) ? null : 'You hold no such hostage.';
}

// ─── What the computer thinks of it ────────────────────────────────────────

const taxes = (s: GameState, p: number) => s.settlements.filter((t) => t.owner === p).reduce((n, t) => n + economy(s, t).income, 0);

/** What a term is worth to `ai` in gold, coming from `other` (or, if `gives`, going to him). */
function worth(s: GameState, ai: number, other: number, t: Term, gives: boolean): number {
  const from = gives ? ai : other;
  switch (t.t) {
    case 'gold': return t.n;
    case 'item': { const it = s.items.find((x) => x.id === t.id); return it ? itemWorth(it) * (gives ? 1.6 : 1) : 0; }
    case 'anyItem': { const it = leastOf(s, from); return it ? itemWorth(it) * (gives ? 1.6 : 0.8) : 0; }
    case 'relic': return relicWorth(s, ai, t.id, gives);
    case 'map': { const n = newLand(s, from, gives ? other : ai, t.part); return gives ? 15 + Math.min(200, n * 0.3) : Math.min(150, n * 0.2); }
    case 'daughter': return gives ? 90 : 50 + s.players[from].gold * 0.1;
    case 'war': {
      const ratio = strength(s, t.on) / Math.max(1, strength(s, ai));
      if (!gives) return relation(s, ai, t.on) === 'war' ? 60 + Math.min(140, ratio * 70) : Math.max(0, -attitude(s, ai, t.on));
      // Nobody is paid enough to die, nor to break a sworn truce.
      if (ratio > 1.6 || (s.players[ai].mind?.truce[t.on] ?? 0) > s.turn) return Infinity;
      return Math.max(40, 80 + ratio * 120 + attitude(s, ai, t.on) * 1.5 - TEMPERS[s.players[ai].path].war * 60) + (relation(s, ai, t.on) === 'peace' ? 200 : 0);
    }
  }
}

/** Peace and trade: worth something to those who like the other one or fear them. */
function bondWorth(s: GameState, ai: number, from: number, bond: 'peace' | 'trade'): number {
  const heart = attitude(s, ai, from) + standingOf(s.players[from]) / 2;
  if (bond === 'trade') return Math.max(-120, Math.min(40, (heart + 10) * 2));
  let score = heart - 10;
  if (strength(s, ai) < strength(s, from)) score += 15;
  const began = Math.max(s.diplomacy.declaredWar[ai][from], s.diplomacy.declaredWar[from][ai]);
  if (relation(s, ai, from) === 'war' && began >= 0) score += s.turn - began < 3 ? -30 : s.turn - began > TEMPERS[s.players[ai].path].patience ? 35 : 0;
  return Math.max(-300, Math.min(120, score * 3));
}

/** How well `ai` likes the deal `from` proposes: at 0 or more it is accepted. */
export function dealScore(s: GameState, ai: number, from: number, d: Deal): number {
  const gain = d.give.reduce((n, t) => n + worth(s, ai, from, t, false), 0) + d.both.reduce((n, b) => n + bondWorth(s, ai, from, b), 0);
  const cost = d.want.reduce((n, t) => n + worth(s, ai, from, t, true), 0);
  if (!isFinite(cost)) return -Infinity;
  const heart = attitude(s, ai, from) * 0.4 + standingOf(s.players[from]) * 0.3;
  if (d.threat) return fear(s, ai, from, d.threat) + gain - cost * 1.1 - 15 - TEMPERS[s.players[ai].path].envy * 20 + heart * 0.5;
  if (!d.want.length) return gain;
  // A friend asks no profit; an enemy, a great deal.
  const enemy = relation(s, ai, from) === 'war' && !d.both.includes('peace') ? 50 : 0;
  return gain - cost * 1.1 - Math.max(0, 15 - heart) - enemy;
}

/** What it would pay to be spared. */
function fear(s: GameState, ai: number, from: number, threat: Threat): number {
  if (threat === 'war') return Math.max(0, Math.min(450, (strength(s, from) / Math.max(1, strength(s, ai)) - 1.15) * 260));
  if (threat === 'hostage') return 160;
  const lvl = tradeLevel(s, ai, from);
  return Math.min(250, (taxes(s, ai) + taxes(s, from)) * (TRADE_MULT[lvl] - TRADE_MULT[lvl - 1]) * 6);
}

// ─── Making it ─────────────────────────────────────────────────────────────

const tell = (s: GameState, p: number, msg: string) => (s.reports[p] ??= []).push(msg);

function hand(s: GameState, from: number, to: number, t: Term): void {
  const f = s.players[from], r = s.players[to];
  switch (t.t) {
    case 'gold': f.gold -= t.n; r.gold += t.n; tell(s, to, `You have received ${t.n} gold from ${f.name}.`); break;
    case 'item': case 'anyItem': {
      const it = t.t === 'item' ? s.items.find((x) => x.id === t.id) : leastOf(s, from), h = hall(s, to);
      if (!it || !h) break;
      if (it.holder !== null) unequipItem(s, it.id);
      it.x = h.x; it.y = h.y;
      tell(s, to, `${it.name}, from ${f.name}, now lies in the hall of ${h.name}.`);
      break;
    }
    case 'relic': passRelic(s, from, to, t.id); break;
    case 'map':
      f.explored.forEach((v, i) => { if (v && inPart(s, i, t.part)) r.explored[i] = 1; });
      tell(s, to, t.part === undefined ? `The maps of ${f.name} are yours: you now know every land they have seen.` : `A map from ${f.name} is yours: you now know what they have seen of ${MAP_PARTS[t.part]}.`);
      break;
    case 'daughter': giftDaughter(s, from, to); break;
    case 'war': declareWar(s, from, t.on); break;
  }
}

function strike(s: GameState, from: number, to: number, d: Deal): void {
  if (d.both.includes('peace')) makePeace(s, from, to, false);
  if (d.both.includes('trade')) raiseTrade(s, from, to);
  for (const t of d.give) hand(s, from, to, t);
  for (const t of d.want) hand(s, to, from, t);
}

function makeGood(s: GameState, from: number, to: number, threat: Threat): void {
  if (threat === 'war') declareWar(s, from, to);
  else if (threat === 'trade') lowerTrade(s, from, to);
  else executeHostage(s, from, to);
}

/** Send a gift, a barter or an ultimatum. A computer chieftain answers at once. Returns what to tell the sender. */
export function sendDeal(s: GameState, from: number, to: number, d: Deal): { msg: string; ok: boolean } {
  const problem = dealProblem(s, from, to, d);
  if (problem) return { msg: problem, ok: false };
  const pt = s.players[to];
  const gift = !d.want.length && !d.both.length && !d.threat;
  if (gift) {
    const n = Math.min(30, Math.ceil(d.give.reduce((m, t) => m + (t.t === 'daughter' ? 0 : worth(s, to, from, t, false)), 0) / 10));
    strike(s, from, to, d);
    changeAttitude(s, to, from, n);
    return { msg: 'Your gift is on its way.', ok: true };
  }
  if (s.diplomacy.proposals.some((p) => p.from === from && p.to === to && p.kind === 'deal')) return { msg: 'Your messenger is already on the way.', ok: false };
  if (d.threat) (s.diplomacy.ultimatums ??= {})[`${from}:${to}`] = s.turn;
  if (pt.kind !== 'ai') {
    s.diplomacy.proposals.push({ id: newId(s), from, to, kind: 'deal', hostage: false, deal: d });
    return { msg: `Your messenger sails to ${pt.name}. You will hear the answer soon.`, ok: true };
  }
  const yes = dealScore(s, to, from, d) >= 0;
  settleDeal(s, from, to, d, yes);
  return { msg: yes ? (d.threat ? `${pt.name} yields.` : `${pt.name} agrees.`) : d.threat ? `${pt.name} refuses, and you keep your word.` : `${pt.name} refuses.`, ok: true };
}

/** The answer has been given: carry it out. Returns why it fell through, if it did. */
export function settleDeal(s: GameState, from: number, to: number, d: Deal, accept: boolean): string | null {
  if (accept) {
    const problem = dealProblem(s, from, to, { ...d, threat: undefined });
    if (problem) return problem;
    strike(s, from, to, d);
    changeAttitude(s, to, from, d.threat ? -20 : 4);
    return null;
  }
  if (d.threat) {
    changeAttitude(s, to, from, -15);
    changeGlory(s, to, 1);
    if (!threatProblem(s, from, to, d.threat)) makeGood(s, from, to, d.threat);
  } else changeAttitude(s, to, from, -1);
  return null;
}

/** A human chieftain answers the messenger. Returns why the deal fell through, if it did. */
export function answerDeal(s: GameState, id: number, accept: boolean): string | null {
  const p = s.diplomacy.proposals.find((x) => x.id === id);
  if (!p?.deal) return null;
  s.diplomacy.proposals = s.diplomacy.proposals.filter((x) => x !== p);
  const who = s.players[p.to].name, problem = settleDeal(s, p.from, p.to, p.deal, accept);
  tell(s, p.from, problem ? `The deal with ${who} fell through. ${problem}`
    : p.deal.threat ? (accept ? `${who} yielded to your ultimatum.` : `${who} refused your ultimatum, and you kept your word.`)
      : accept ? `${who} agreed to your deal.` : `${who} refused your deal.`);
  return problem;
}

// ─── Words ─────────────────────────────────────────────────────────────────

/** Months before the same chieftain listens to idle threats again. */
export const BOAST_REST = 6;

/** Nothing is asked and nothing is done: a messenger is rude on your behalf. Those who fear you keep the peace a little
 * longer; the others laugh, and like you less. */
export function threatenIdly(s: GameState, from: number, to: number, words: string): string {
  const key = `boast:${from}:${to}`, last = s.diplomacy.ultimatums?.[key], pt = s.players[to];
  if (last !== undefined && s.turn - last < BOAST_REST) return 'They have not stopped laughing at the last one yet.';
  (s.diplomacy.ultimatums ??= {})[key] = s.turn;
  if (pt.kind !== 'ai') { tell(s, to, `A messenger from ${s.players[from].name}: \u201c${words}\u201d`); return `Your messenger sails to ${pt.name}.`; }
  const afraid = strength(s, from) > strength(s, to) * 1.3;
  changeAttitude(s, to, from, afraid ? -2 : -6);
  if (afraid && pt.mind) pt.mind.truce[from] = Math.max(pt.mind.truce[from] ?? 0, s.turn + 4);
  return afraid ? `${pt.name} swallows, and says that nobody was thinking of war.` : `${pt.name} laughs until the messenger laughs too.`;
}

/** A letter to one who plays at the same table, with silver in it or without. */
export function sendLetter(s: GameState, from: number, to: number, words: string, gold = 0): string | null {
  const text = words.replace(/[\u201c\u201d"<>]/g, '’').replace(/\s+/g, ' ').trim().slice(0, 240);
  if (!text) return 'The letter is empty.';
  if (gold > 0) { const e = giftGold(s, from, to, gold); if (e) return e; }
  tell(s, to, `A letter from ${s.players[from].name}: \u201c${text}\u201d`);
  return null;
}

/** Now and then a computer chieftain has a bargain in mind for a human neighbour. */
export function dealIdea(s: GameState, ai: number, human: number): Deal | null {
  const me = s.players[ai];
  if (relation(s, ai, human) === 'war' || attitude(s, ai, human) < -10) return null;
  // Old things that lie alone in one hall and have their like in the other: one for one, or for gold.
  const alone = (a: number, b: number) => relicsOf(s, a).find((id) => { const set = RELICS[id].set; return ofSet(relicsOf(s, a), set) < 2 && ofSet(relicsOf(s, b), set) > 0; });
  const mine = alone(ai, human), yours = alone(human, ai);
  if (mine) {
    if (yours && RELICS[mine].set !== RELICS[yours].set) return { give: [{ t: 'relic', id: mine }], want: [{ t: 'relic', id: yours }], both: [] };
    const n = Math.ceil((relicWorth(s, ai, mine, true) * 1.2) / 10) * 10;
    if (s.players[human].gold >= n) return { give: [{ t: 'relic', id: mine }], want: [{ t: 'gold', n }], both: [] };
  }
  const foe = s.players.find((o) => o.alive && o.id !== ai && o.id !== human && relation(s, ai, o.id) === 'war' && relation(s, human, o.id) === 'neutral');
  if (foe && me.gold >= 120) return { give: [{ t: 'gold', n: Math.floor(Math.min(200, me.gold * 0.4) / 10) * 10 }], want: [{ t: 'war', on: foe.id }], both: [] };
  if (newLand(s, ai, human) > 60 && newLand(s, human, ai) > 60) return { give: [{ t: 'map' }], want: [{ t: 'map' }], both: [] };
  return null;
}
