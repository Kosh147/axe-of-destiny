// Events (Extended): now and then something happens in a chieftain's lands and asks for a decision. The texts and
// what follows from each choice are in content/events.ts. A human is asked at the start of the month; a computer
// chieftain decides at once.

import { EVENTS, type Effects, type EventDef, type Outcome } from '../content/events';
import { changeAttitude, changeHonour } from './diplomacy';
import { disc, idx, neighbors } from './grid';
import { hoardTreasure } from './lairs';
import { extendedRules } from './quests';
import { rand } from './rng';
import { rouse } from './roaming';
import type { GameState, PendingEvent, Player } from './types';
import { newId, settlementById } from './world';
import { HERO_OF_PATH, UNITS } from '../data/units';

/** Months of quiet after an event, and the chance of the next in each month after that. */
const REST = 4, CHANCE = 0.2, FROM_TURN = 5;

const report = (s: GameState, p: number, msg: string) => (s.reports[p] ??= []).push(msg);

/** Sums grow with the realm, so that they still matter to the mighty. */
export function eventGold(s: GameState, player: number, n: number): number {
  const towns = s.settlements.filter((t) => t.owner === player).length;
  return Math.round((n * Math.min(3, 0.85 + towns * 0.15)) / 10) * 10;
}

/** Roll for an event at the start of a chieftain's month. */
export function rollEvent(s: GameState, player: number): void {
  const p = s.players[player];
  if (!extendedRules(s)) return;
  if (p.venture && p.venture.turn <= s.turn) {
    const { gold, place } = p.venture;
    delete p.venture;
    if (gold) { p.gold += gold; report(s, player, `The merchant of ${place} is back, sunburnt and rich: +${gold} gold.`); }
    else report(s, player, `The merchant of ${place} has not come back. Neither has your silver.`);
  }
  if (p.event || s.turn < FROM_TURN || s.turn - (p.eventAt ?? 0) < REST || rand(s) >= CHANCE) return;
  const e = pickEvent(s, p);
  if (!e) return;
  p.eventAt = s.turn;
  p.eventsSeen = [e.id, ...(p.eventsSeen ?? [])].slice(0, 9);
  p.event = e;
  if (p.kind === 'ai') answerEvent(s, player, bestOption(s, p, e));
}

function pickEvent(s: GameState, p: Player): PendingEvent | null {
  const towns = s.settlements.filter((t) => t.owner === p.id && t.pop >= 8);
  const rivals = s.players.filter((o) => o.alive && o.id !== p.id);
  if (!towns.length || !rivals.length) return null;
  const place = towns[Math.floor(rand(s) * towns.length)], rival = rivals[Math.floor(rand(s) * rivals.length)];
  const fits = ({ needs = {} }: EventDef) => (!needs.coast || [...neighbors(s, place.x, place.y)].some((n) => s.terrain[idx(s, n.x, n.y)] === 'ocean')) && (!needs.daughter || p.daughters > 0)
    && (!needs.den || s.lairs.some((l) => !l.roams && l.kind !== 'wyrm' && Math.hypot(l.x - place.x, l.y - place.y) <= 14));
  const ids = Object.keys(EVENTS).filter((id) => !p.eventsSeen?.includes(id) && fits(EVENTS[id]) && !(p.venture && EVENTS[id].options.some((o) => o.outcomes.some((r) => r.effects?.venture))));
  return ids.length ? { id: ids[Math.floor(rand(s) * ids.length)], place: place.id, rival: rival.id } : null;
}

/** The names filled in. */
export const eventText = (s: GameState, e: PendingEvent, text: string): string =>
  text.replaceAll('{place}', settlementById(s, e.place)?.name ?? '').replaceAll('{rival}', s.players[e.rival].name);

/** What the computer thinks a turn of events is worth, in gold. */
const worth = (e: Effects = {}): number => (e.gold ?? 0) + (e.honour ?? 0) * 9 + (e.pop ?? 0) * 500 - (e.store ?? 0) * 60 + (e.treasure ? 130 : 0)
  + (e.goodwill ?? 0) * 1.5 + (e.join ? e.join[1] * (UNITS[e.join[0]].hero ? 160 : 35) : 0) + (e.land ? 25 : 0) - (e.wakes ? 90 : 0) - (e.daughter ? 40 : 0)
  + (e.venture ? e.venture.gold * e.venture.chance : 0);

function bestOption(s: GameState, p: Player, e: PendingEvent): number {
  const scores = EVENTS[e.id].options.map((o) => {
    const cost = eventGold(s, p.id, o.cost ?? 0), all = o.outcomes.reduce((n, r) => n + (r.weight ?? 1), 0);
    return cost > p.gold * 0.6 ? -Infinity : o.outcomes.reduce((n, r) => n + worth(r.effects) * (r.weight ?? 1), 0) / all - (o.cost ?? 0);
  });
  return scores.indexOf(Math.max(...scores));
}

export interface EventOutcome { text: string; changes: string[] }

/** Carry out the choice. Null if it cannot be paid for, or nothing is asked. */
export function answerEvent(s: GameState, player: number, option: number): EventOutcome | null {
  const p = s.players[player], e = p.event;
  if (!e || !EVENTS[e.id]) { delete p.event; return null; }
  const o = EVENTS[e.id].options[option], cost = eventGold(s, player, o?.cost ?? 0);
  if (!o || cost > p.gold) return null;
  delete p.event;
  p.gold -= cost;
  let roll = rand(s) * o.outcomes.reduce((n, r) => n + (r.weight ?? 1), 0);
  const out: Outcome = o.outcomes.find((r) => (roll -= r.weight ?? 1) < 0) ?? o.outcomes[o.outcomes.length - 1];
  return { text: eventText(s, e, out.text), changes: apply(s, p, e, out.effects ?? {}, cost) };
}

function apply(s: GameState, p: Player, e: PendingEvent, f: Effects, cost: number): string[] {
  const st = settlementById(s, e.place), said: string[] = [];
  if (cost) said.push(`−${cost} gold`);
  if (f.gold) { const n = eventGold(s, p.id, f.gold); p.gold += n; said.push(`+${n} gold`); }
  if (f.honour) { changeHonour(s, p.id, f.honour); said.push(`honour ${f.honour > 0 ? '+' : '−'}${Math.abs(f.honour)}`); }
  if (f.pop && st) {
    const n = Math.max(1, Math.round(st.pop * Math.abs(f.pop)));
    st.pop = Math.max(1, st.pop + (f.pop > 0 ? n : -n));
    said.push(f.pop > 0 ? `${n} families come to ${st.name}` : `${st.name} loses ${n} families`);
  }
  if (f.store && st) { const n = Math.floor(st.treasury * f.store); st.treasury -= n; if (n) said.push(`${n} gold gone from the storehouse`); }
  if (f.join) {
    const type = UNITS[f.join[0]].hero ? HERO_OF_PATH[p.path] : f.join[0], n = f.join[1];
    p.volunteers[type] = (p.volunteers[type] ?? 0) + n;
    said.push(`Waiting in your hall: ${n} ${n === 1 ? UNITS[type].name : UNITS[type].plural}`);
  }
  if (f.treasure && st) {
    const it = hoardTreasure(() => rand(s));
    s.items.push({ ...it, id: newId(s), holder: null, x: st.x, y: st.y });
    said.push(`${it.name} lies in the hall of ${st.name}`);
  }
  if (f.goodwill) { changeAttitude(s, e.rival, p.id, f.goodwill); said.push(f.goodwill > 0 ? `${s.players[e.rival].name} thinks better of you` : `${s.players[e.rival].name} thinks worse of you`); }
  if (f.land) {
    const seat = settlementById(s, s.players[e.rival].capitalId);
    if (seat) { for (const t of disc(s, seat.x, seat.y, 5)) p.explored[idx(s, t.x, t.y)] = 1; said.push(`You now know the land around ${seat.name}`); }
  }
  if (f.daughter) p.daughters = Math.max(0, p.daughters - 1);
  if (f.wakes && st) rouse(s, st);
  if (f.venture && st) p.venture = { turn: s.turn + f.venture.months, gold: rand(s) < f.venture.chance ? eventGold(s, p.id, f.venture.gold) : 0, place: st.name };
  return said;
}
