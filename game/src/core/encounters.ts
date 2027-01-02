// Meetings on the way: spiders in the woods, giants in the mountains, a kraken in the deep, and all kinds of
// travellers (content/meetings.ts). Extended only. Nothing springs out of thin air: they stand on the map, where a
// band that comes near can see them, and can be sought or walked round. They keep to the wild lands (core/regions.ts):
// a band that sets foot in a new one is told of somebody farther in, and nobody waits among ploughed fields. From beasts on land the army may slip away,
// at the price of the rest of its march; from a kraken there is nowhere to go.

import { autoResolve, battleResult, createBattle, type Battle, type BattleResult, type Side } from './battle';
import { idx } from './grid';
import { ranAway } from './glory';
import { report } from './news';
import { dropItemsOfDead, pickUpItems, raiseFallen, unitStats } from './items';
import { hoardTreasure, lairName } from './lairs';
import { extendedRules } from './quests';
import { regionAt, regionsOf, wildness, type Region } from './regions';
import { rand } from './rng';
import { victoryDraws } from './volunteers';
import type { Army, Difficulty, GameState, Sight, TerrainId, Unit, UnitType } from './types';
import { armyById, castleAt, exhaust, healUnits, isOpenWater, lairAt, makeUnit, maxMoves, newId, settlementAt, spendMoves, woundedBy } from './world';
import { ARMY_MAX, HERO_OF_PATH, UNITS, nameOf } from '../data/units';
import { CHAIN_STEPS, tellingOf } from '../content/chains';
import { endTale, tellOn } from './chains';
import { heroesWon, heroName, riseHero, standsOut, stoodOutTale } from './heroes';
import { MEETINGS, type MeetingEffects, type MeetingOption } from '../content/meetings';
import { changeGlory } from './glory';
import { disc } from './grid';
import { moddable } from './mods';

export type EncounterKind = 'spiders' | 'giant' | 'bear' | 'dead' | 'kraken' | 'robbers';

export interface EncounterDef {
  name: string;
  /** What the scouts say. */
  text: string;
  terrain: TerrainId[];
  type: UnitType;
  /** Beasts for a small band (up to 3), a middling one (up to 6) and a large one. */
  count: [number, number, number];
  gold: [number, number];
  /** Chance that a treasure lies there too. */
  treasure: number;
}

export const ENCOUNTERS: Record<EncounterKind, EncounterDef> = {
  spiders: { name: 'Giant spiders', text: 'The trees are hung with grey webs, and something as big as a calf moves among them.', terrain: ['forest'], type: 'spider', count: [1, 3, 5], gold: [50, 115], treasure: 0.25 },
  giant: { name: 'Mountain giant', text: 'What looked like a boulder stands up, and reaches for a pine tree.', terrain: ['mountains', 'hills'], type: 'giant', count: [1, 1, 2], gold: [115, 225], treasure: 0.35 },
  bear: { name: 'Cave bear', text: 'A bear taller than two men blocks the path to its cave, and the cave is full of bones.', terrain: ['forest', 'tundra', 'hills', 'mountains'], type: 'bear', count: [1, 1, 2], gold: [40, 100], treasure: 0.15 },
  dead: { name: 'Wandering dead', text: 'Dead men walk in the mist, still in the mail they were buried in.', terrain: ['tundra', 'hills'], type: 'draugr', count: [1, 2, 4], gold: [65, 150], treasure: 0.3 },
  kraken: { name: 'Kraken', text: 'The sea goes smooth and dark. Then the arms come up on both sides of the ship. There is nowhere to run!', terrain: ['ocean'], type: 'kraken', count: [1, 1, 1], gold: [175, 275], treasure: 0 },
  // They never stand on the map: some meetings end with them.
  robbers: { name: 'Robbers', text: 'They were many more than it seemed at first.', terrain: [], type: 'swordsman', count: [2, 4, 7], gold: [80, 160], treasure: 0.2 },
};

/** Beasts are met less often where life is easy. */
const TEMPER: Record<Difficulty, number> = { easy: 0.3, normal: 0.45, hard: 0.55, mythic: 0.65 };
/** Months that someone waits in one place; then they go their way. */
const STAYS = 9;

const between = (s: GameState, [lo, hi]: [number, number]) => lo + Math.floor(rand(s) * (hi - lo + 1));
const apart = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

export const sightAt = (s: GameState, x: number, y: number): Sight | undefined => s.sights?.find((q) => q.x === x && q.y === y);

/** Can someone be waiting here? On land only in the wild: in the mountains, in woods, among hills and on the moors. */
function wildAt(s: GameState, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= s.width || y >= s.height) return false;
  const here = { x, y }, t = s.terrain[idx(s, x, y)];
  return t !== 'grass' && !lairAt(s, x, y) && !castleAt(s, x, y) && !s.armies.some((a) => apart(a, here) < 2)
    && !(s.sights ?? []).some((q) => apart(q, here) < 4) && !(s.fireMountain && apart(s.fireMountain, here) < 2)
    && (t === 'ocean' ? isOpenWater(s, x, y) && !s.settlements.some((o) => apart(o, here) < 2) : wildness(s, x, y) > 0);
}

function appear(s: GameState, x: number, y: number): Sight | null {
  const t = s.terrain[idx(s, x, y)], sea = t === 'ocean';
  const beasts = (Object.keys(ENCOUNTERS) as EncounterKind[]).filter((k) => ENCOUNTERS[k].terrain.includes(t));
  const tales = Object.keys(MEETINGS).filter((k) => MEETINGS[k].terrain.includes(t) && !(s.sights ?? []).some((q) => q.meeting === k));
  // Beasts keep off the roads.
  const beast = beasts.length > 0 && (sea || !tales.length || (!s.roads[idx(s, x, y)] && rand(s) < TEMPER[s.settings.difficulty ?? 'normal']));
  const pick = <T>(l: T[]) => l[Math.floor(rand(s) * l.length)];
  if (!beast && !tales.length) return null;
  const q: Sight = { id: newId(s), x, y, until: s.turn + STAYS, ...(beast ? { beast: pick(beasts) } : { meeting: pick(tales) }) };
  (s.sights ??= []).push(q);
  return q;
}

/** Once a month: those who waited long enough go on, and others turn up, most of them where someone is travelling. */
export function travellersMove(s: GameState): void {
  // The original game had no such meetings, so Classic has none.
  if (!extendedRules(s)) return;
  // Where people have come to live, they do not stay.
  s.sights = (s.sights ?? []).filter((q) => q.until > s.turn && (q.for !== undefined || s.terrain[idx(s, q.x, q.y)] === 'ocean' || wildness(s, q.x, q.y) > 0));
  for (const p of s.players) {
    if (!p.alive) continue;
    const out = s.armies.filter((a) => a.owner === p.id && !a.sky && a.units.length > 1 && !settlementAt(s, a.x, a.y));
    for (const a of out) {
      const sea = s.terrain[idx(s, a.x, a.y)] === 'ocean';
      if (rand(s) >= (sea ? 0.05 : regionAt(s, a.x, a.y) ? 0.35 : 0.2) || s.sights.some((q) => apart(q, a) <= 5)) continue;
      // Ahead of them, if it is known where they are going.
      const d = a.dest ? { x: Math.sign(a.dest.x - a.x) * 2, y: Math.sign(a.dest.y - a.y) * 2 } : { x: 0, y: 0 };
      for (let k = 0; k < 12; k++) {
        const x = a.x + d.x + between(s, [-3, 3]), y = a.y + d.y + between(s, [-3, 3]);
        if (!wildAt(s, x, y) || (s.terrain[idx(s, x, y)] === 'ocean') !== sea) continue;
        const q = appear(s, x, y);
        if (q && p.kind === 'human') report(s, p.id, `Your warriors have seen something on their way: ${q.beast ? ENCOUNTERS[q.beast].name : tellingOf(q.meeting!)!.sign}.`, q);
        break;
      }
    }
  }
  // Others are about their own business, somewhere in the named lands.
  const lands = regionsOf(s);
  if (lands.length && s.sights.length < lands.length * 0.6) for (let k = 0; k < 6; k++) {
    const r = lands[Math.floor(rand(s) * lands.length)], i = r.tiles[Math.floor(rand(s) * r.tiles.length)], x = i % s.width, y = Math.floor(i / s.width);
    if (wildAt(s, x, y)) { appear(s, x, y); break; }
  }
}

// ─── New lands ─────────────────────────────────────────────────────────────

/** A named land that a band has just set foot in for the first time, and who is said to wait there. */
export interface Found { region: Region; sight?: Sight }

/** Is there someone deeper in when a new land is found? */
const WAITS = 0.7;

/** A player's band has taken a step: has it come into a land of which nothing has been written yet? */
export function enterLand(s: GameState, a: Army): Found | null {
  const p = s.players[a.owner];
  if (!extendedRules(s) || p.kind !== 'human') return null;
  const region = regionAt(s, a.x, a.y);
  if (!region || p.lands?.includes(region.id) || wildness(s, a.x, a.y) <= 0) return null;
  (p.lands ??= []).push(region.id);
  (p.book ??= []).push({ turn: s.turn, k: 'land', id: region.id });
  // From the first height one sees the country around.
  for (const t of disc(s, a.x, a.y, 3)) p.explored[idx(s, t.x, t.y)] = 1;
  const found: Found = { region };
  // Someone is there already, or turns up: a few steps farther in, the wilder the better.
  const near = (q: { x: number; y: number }) => apart(q, a) >= 2 && apart(q, a) <= 7;
  const tiles = region.tiles.map((i) => ({ x: i % s.width, y: Math.floor(i / s.width) })).filter(near);
  found.sight = s.sights?.find((q) => near(q) && regionAt(s, q.x, q.y) === region);
  if (!found.sight && rand(s) < WAITS) {
    const at = tiles.filter((q) => wildAt(s, q.x, q.y)).map((q) => ({ ...q, w: Math.min(4, wildness(s, q.x, q.y)) + rand(s) * 2 })).sort((m, n) => n.w - m.w)[0];
    if (at) found.sight = appear(s, at.x, at.y) ?? undefined;
  }
  if (found.sight) for (const t of disc(s, found.sight.x, found.sight.y, 1)) p.explored[idx(s, t.x, t.y)] = 1;
  return found;
}

/** Something for the player's book. */
const write = (s: GameState, a: Army, page: { k: 'meeting'; id: string; option: number; outcome: number } | { k: 'beast'; id: string; won: boolean }): void => {
  const p = s.players[a.owner], land = regionAt(s, a.x, a.y)?.id;
  if (p.kind === 'human') (p.book ??= []).push({ turn: s.turn, ...page, ...(land === undefined ? {} : { land }) });
};

/** The army has just stepped onto its tile: is someone waiting there? They will not be there a second time. */
export function meetAt(s: GameState, a: Army): Sight | null {
  const q = sightAt(s, a.x, a.y);
  if (!q || a.sky || (q.for !== undefined && q.for !== a.owner) || (!a.ship && a.units.every((u) => UNITS[u.type].flies))) return null;
  s.sights = s.sights!.filter((o) => o !== q);
  return q;
}

/** As many beasts as the size of the band calls out. */
export function encounterFoes(s: GameState, a: Army, kind: EncounterKind): Unit[] {
  const def = ENCOUNTERS[kind];
  const n = def.count[a.units.length <= 3 ? 0 : a.units.length <= 6 ? 1 : 2];
  return Array.from({ length: n }, () => makeUnit(s, def.type));
}

export const canSlipAway = (kind: EncounterKind) => kind !== 'kraken';

/** Back the way they came: the army is safe, and done marching for the month. */
export function slipAway(s: GameState, armyId: number): void {
  const a = armyById(s, armyId);
  if (a) exhaust(a);
}

export function prepareEncounter(s: GameState, armyId: number, foes: Unit[], humanSide: Side | null): Battle {
  const a = armyById(s, armyId)!;
  const terrain = s.terrain[idx(s, a.x, a.y)];
  return createBattle(s, a.units, foes, { terrain, wall: 0, humanSide, gates: extendedRules(s), mobile: terrain === 'ocean' ? [] : a.units.map((u) => u.id) });
}

export interface EncounterOutcome { won: boolean; gold: number; treasure: string | null; /** Somebody in the band has shown what is in him: the meeting 'stoodOut' follows. */ stoodOut?: true }

export function finishEncounter(s: GameState, armyId: number, kind: EncounterKind, r: BattleResult): EncounterOutcome {
  const lost: EncounterOutcome = { won: false, gold: 0, treasure: null };
  const a = armyById(s, armyId);
  if (!a) return lost;
  const def = ENCOUNTERS[kind], p = s.players[a.owner];
  write(s, a, { k: 'beast', id: kind, won: r.attackerWon });
  const say = (msg: string) => report(s, a.owner, msg, a);
  dropItemsOfDead(s, new Set(a.units.map((u) => u.id).filter((id) => !r.survivors.has(id))), a.x, a.y);
  const fallen = a.units.filter((u) => !r.survivors.has(u.id));
  a.units = a.units.filter((u) => r.survivors.has(u.id)).map((u) => woundedBy(u, r));
  if (!r.attackerWon || !a.units.length) {
    if (a.units.length) { exhaust(a); if (r.retreated?.[0]) say(`Your warriors ran from the field, and it is talked of: glory −${ranAway(s, a.owner)}.`); }
    else s.armies = s.armies.filter((o) => o !== a);
    say(`${def.name}: your warriors were beaten in the wild.`);
    return lost;
  }
  spendMoves(a, Math.ceil(maxMoves(a) * 0.25));
  p.stats.battlesWon++;
  victoryDraws(s, a.owner, 2);
  if (kind !== 'kraken') raiseFallen(s, a, fallen);
  const gold = between(s, def.gold);
  p.gold += gold;
  heroesWon(s, a.owner, a.units, a);
  const treasure = rand(s) < def.treasure ? hoardTreasure(() => rand(s)) : null;
  if (treasure) {
    s.items.push({ ...treasure, id: newId(s), holder: null, x: a.x, y: a.y });
    pickUpItems(s, a);
  }
  say(`${def.name}: your warriors won, and took ${gold} gold${treasure ? ` and ${treasure.name}` : ''}.`);
  const hard = fallen.length > 0 || a.units.filter((u) => u.wounds).length * 2 >= a.units.length;
  return { won: true, gold, treasure: treasure?.name ?? null, ...(kind !== 'kraken' && standsOut(s, a, hard) && { stoodOut: true as const }) };
}

/** The meeting settled without a screen. Computer chieftains fight only where they expect to win. */
export function settleEncounter(s: GameState, armyId: number, kind: EncounterKind, foes = encounterFoes(s, armyById(s, armyId)!, kind), force = false): EncounterOutcome | null {
  const a = armyById(s, armyId)!;
  const might = (units: Unit[]) => units.reduce((n, u) => { const st = unitStats(s, u); return n + (st.melee + st.missile) * st.hp; }, 0);
  if (!force && canSlipAway(kind) && might(a.units) < might(foes) * 1.2) { slipAway(s, armyId); return null; }
  const b = prepareEncounter(s, armyId, foes, null);
  autoResolve(b, s);
  const out = finishEncounter(s, armyId, kind, battleResult(b));
  if (out.stoodOut && s.players[a.owner].kind === 'ai') settleMeeting(s, armyId, stoodOutTale(a));
  return out;
}

// ─── Travellers and other tales ────────────────────────────────────────────

export const led = (a: Army) => a.units.some((u) => UNITS[u.type].hero);

/** Why this cannot be chosen, if it cannot. */
export const barred = (s: GameState, a: Army, o: MeetingOption): string | null =>
  o.hero && !led(a) ? 'Only a hero can do this' : (o.cost ?? 0) > s.players[a.owner].gold ? 'You have not enough gold' : null;

export interface MeetingOutcomeTold { text: string; changes: string[]; fight?: EncounterKind }

/** Carry out the choice. Null if it is not open to them. */
export function answerMeeting(s: GameState, armyId: number, meeting: string, option: number): MeetingOutcomeTold | null {
  const a = armyById(s, armyId), def = tellingOf(meeting), o = def?.options[option];
  if (!a || !def || !o || barred(s, a, o)) return null;
  const p = s.players[a.owner], cost = o.cost ?? 0;
  p.gold -= cost;
  let roll = rand(s) * o.outcomes.reduce((n, r) => n + (r.weight ?? 1), 0);
  const out = o.outcomes.find((r) => (roll -= r.weight ?? 1) < 0) ?? o.outcomes[o.outcomes.length - 1];
  const f = out.effects ?? {};
  write(s, a, { k: 'meeting', id: meeting, option, outcome: o.outcomes.indexOf(out) });
  const changes = [...(cost ? [`−${cost} gold`] : []), ...befall(s, a, f)];
  if (CHAIN_STEPS[meeting]) {
    if (out.next && tellOn(s, a.owner, out.next, a)) changes.push('The tale goes on: the place is marked on your map');
    else { endTale(s, a.owner); changes.push('Here the tale ends'); }
  }
  report(s, a.owner, `On the way: ${def.title}${changes.length ? ` (${changes.join('; ')})` : ''}.`, a);
  return { text: out.text, changes, fight: f.fight };
}

export function befall(s: GameState, a: Army, f: MeetingEffects): string[] {
  const p = s.players[a.owner], said: string[] = [];
  if (f.gold) { const n = Math.max(f.gold, -p.gold); p.gold += n; said.push(n < 0 ? `−${-n} gold` : `+${n} gold`); }
  if (f.glory) { const d = changeGlory(s, p.id, f.glory); if (d) said.push(`glory ${d > 0 ? '+' : '−'}${Math.abs(d)}`); }
  if (f.heal && a.units.some((u) => u.wounds)) { healUnits(a.units); said.push('All wounds are healed'); }
  if (f.hurt) {
    const u = a.units.find((x) => UNITS[x.type].hero) ?? a.units[0], most = unitStats(s, u).hp - 1 - (u.wounds ?? 0), n = Math.min(f.hurt, most);
    if (n > 0) { u.wounds = (u.wounds ?? 0) + n; said.push(`${nameOf(u.type, p.path)}: ${n} wounds`); }
  }
  if (f.join) {
    const type = UNITS[f.join[0]].hero ? HERO_OF_PATH[p.path] : f.join[0];
    const n = f.join[1], room = Math.min(n, ARMY_MAX - a.units.length), who = `${n} ${nameOf(type, p.path, n)}`;
    for (let k = 0; k < room; k++) { const u = makeUnit(s, type); u.moves = a.moves; a.units.push(u); }
    if (n > room) p.volunteers[type] = (p.volunteers[type] ?? 0) + n - room;
    said.push(room === n ? `They march with you now: ${who}` : `Waiting in your hall: ${who}`);
  }
  if (f.rise) { const u = riseHero(s, a); said.push(u ? `A new hero leads your warriors: ${heroName(u)}` : 'There is no common warrior here who could rise'); }
  if (f.treasure) {
    const it = hoardTreasure(() => rand(s));
    s.items.push({ ...it, id: newId(s), holder: null, x: a.x, y: a.y });
    pickUpItems(s, a);
    said.push(`★ ${it.name}`);
  }
  if (f.land) { for (const t of disc(s, a.x, a.y, f.land)) p.explored[idx(s, t.x, t.y)] = 1; said.push('You now know the land around'); }
  if (f.den) {
    const l = s.lairs.filter((q) => !q.roams && !p.explored[idx(s, q.x, q.y)]).sort((q, r) => apart(q, a) - apart(r, a))[0];
    if (l) for (const t of disc(s, l.x, l.y, 1)) p.explored[idx(s, t.x, t.y)] = 1;
    said.push(l ? `You now know the way to a den: ${lairName(l)}` : 'There is no den here that you do not know');
  }
  if (f.slow === 'all') exhaust(a);
  else if (f.slow) spendMoves(a, Math.ceil(a.moves / 2));
  if (f.slow) said.push(f.slow === 'all' ? 'The rest of this month’s march is lost' : 'Half of the march is lost');
  return said;
}

/** What a computer chieftain thinks of a turn of events, in gold. */
export const worth = (a: Army, f: MeetingEffects = {}): number => (f.gold ?? 0) + (f.glory ?? 0) * 9 + (f.treasure ? 130 : 0) + (f.rise ? 90 : 0) + (f.join ? f.join[1] * 50 : 0)
  + (f.heal ? a.units.reduce((n, u) => n + (u.wounds ?? 0), 0) * 8 : 0) - (f.hurt ?? 0) * 12 + (f.land ?? 0) * 3 + (f.den ? 20 : 0)
  - (f.slow ? 20 : 0) - (f.fight ? 60 : 0);

/** A computer chieftain's band makes up its mind. Returns whether it can go on. */
export function settleMeeting(s: GameState, armyId: number, meeting: string): boolean {
  const a = armyById(s, armyId)!, p = s.players[a.owner];
  const scores = tellingOf(meeting)!.options.map((o) => (barred(s, a, o) || (o.cost ?? 0) > p.gold * 0.4 ? -Infinity
    : o.outcomes.reduce((n, r) => n + worth(a, r.effects) * (r.weight ?? 1), 0) / o.outcomes.reduce((n, r) => n + (r.weight ?? 1), 0) - (o.cost ?? 0)));
  const out = answerMeeting(s, armyId, meeting, scores.indexOf(Math.max(...scores)));
  if (out?.fight) settleEncounter(s, armyId, out.fight);
  return (armyById(s, armyId)?.moves ?? 0) > 0;
}

/** Every text here, for checking translations. */
export const encounterTexts = (): string[] => Object.values(ENCOUNTERS).flatMap((e) => [e.name, e.text]);

// What a modification may change (see core/mods.ts).
moddable('encounters', ENCOUNTERS);
