import { describe, expect, it } from 'vitest';
import { attack, endTurn } from './actions';
import { playAiTurn } from './ai';
import { answerEvent, eventGold, rollEvent } from './events';
import { idx } from './grid';
import { makeLair } from './lairs';
import { newGame } from './newGame';
import { monstersRoam, roamers } from './roaming';
import type { GameState, Rules } from './types';
import { makeUnit, newId } from './world';
import { EVENTS } from '../content/events';

const game = (rules: Rules = 'extended', humans = 1, seed = 5): GameState =>
  newGame({ mapSize: 'small', seed, humans, names: [], goal: 'saga', shortGoal: 10, difficulty: 'normal', rules });
/** A den three steps from the player's capital, over open grass, and nothing else in the wild. */
function threatened(units = 4, militia = 0) {
  const s = game(), st = s.settlements.find((t) => t.id === s.players[0].capitalId)!;
  s.armies = []; s.castles = [];
  const dx = st.x > s.width / 2 ? -1 : 1;
  for (let y = st.y - 1; y <= st.y + 1; y++) for (let k = 0; k <= 8; k++) s.terrain[idx(s, st.x + dx * k, y)] = 'grass';
  s.settlements = s.settlements.filter((t) => t === st || Math.hypot(t.x - st.x, t.y - st.y) > 9);
  const l = makeLair(s, () => 0, 'wolves', st.x + dx * 7, st.y);
  l.units = Array.from({ length: units }, () => makeUnit(s, 'troll'));
  l.gold = 100; l.treasure = null;
  l.roams = { home: { x: l.x, y: l.y }, goal: st.id, since: s.turn };
  s.lairs = [l];
  st.militia = Array.from({ length: militia }, () => makeUnit(s, 'berserker'));
  st.treasury = 80; st.pop = 40; st.built = [];
  return { s, st, l };
}

describe('roaming monsters', () => {
  it('walk to a settlement, plunder it, and carry the loot home', () => {
    const { s, st, l } = threatened();
    const home = { ...l.roams!.home };
    monstersRoam(s);
    expect(Math.abs(l.x - st.x)).toBe(4);
    for (let k = 0; k < 2; k++) monstersRoam(s);
    expect([st.pop, st.treasury, l.gold]).toEqual([35, 40, 140]);
    expect(s.reports[0].some((m) => /broke into/.test(m))).toBe(true);
    for (let k = 0; k < 4; k++) monstersRoam(s);
    expect(l.roams).toBeUndefined();
    expect({ x: l.x, y: l.y }).toEqual(home);
  });

  it('die on strong defenders, who keep their hoard', () => {
    const { s } = threatened(1, 8);
    const gold = s.players[0].gold;
    for (let k = 0; k < 4 && s.lairs.length; k++) monstersRoam(s);
    expect(s.lairs).toEqual([]);
    expect(s.players[0].gold).toBe(gold + 100);
  });

  it('fall upon a weak army in the way, and can be hunted down like a den', () => {
    const { s, l } = threatened();
    const a = { id: newId(s), owner: 0, x: l.x + Math.sign(s.settlements.find((t) => t.id === s.players[0].capitalId)!.x - l.x), y: l.y, units: [makeUnit(s, 'farmer')], ship: false, moves: 10 };
    s.armies = [a];
    monstersRoam(s);
    expect(s.armies).toEqual([]);
    const band = { ...a, id: newId(s), x: l.x, y: l.y + 1, units: Array.from({ length: 8 }, () => makeUnit(s, 'fireGiant')) };
    s.armies = [band];
    s.terrain[idx(s, band.x, band.y)] = 'grass';
    const honour = s.players[0].honour, cleared = s.players[0].stats.lairsCleared;
    expect(attack(s, band.id, l.x, l.y).won).toBe(true);
    expect([s.lairs.length, s.players[0].honour, s.players[0].stats.lairsCleared]).toEqual([0, honour + 2, cleared + 1]);
  });

  it('are abroad in Extended only, and not too many at once', () => {
    for (const rules of ['core', 'extended'] as const) {
      const s = game(rules);
      let seen = 0, most = 0;
      for (let k = 0; k < 120; k++) { s.turn = 20 + k; monstersRoam(s); const n = roamers(s).length; seen += n; most = Math.max(most, n); }
      if (rules === 'core') expect(seen).toBe(0); else expect(seen).toBeGreaterThan(0);
      expect(most).toBeLessThanOrEqual(4);
    }
  });
});

describe('events', () => {
  it('wait for a human, and every choice can be carried out', () => {
    for (const [id, def] of Object.entries(EVENTS)) def.options.forEach((o, k) => {
      for (let n = 0; n < 4; n++) {
        const s = game('extended', 1, 5 + n), p = s.players[0];
        p.gold = 1000; p.daughters = 1;
        p.event = { id, place: p.capitalId!, rival: 1 };
        const out = answerEvent(s, 0, k)!;
        expect(out.text, id).not.toMatch(/[{}]/);
        expect(p.event).toBeUndefined();
        expect(p.gold).toBeGreaterThanOrEqual(1000 - eventGold(s, 0, o.cost ?? 0));
        expect(answerEvent(s, 0, k)).toBeNull();
      }
    });
  });

  it('cannot be paid for with silver one has not, but always leave a way out', () => {
    for (const [id, def] of Object.entries(EVENTS)) {
      expect(def.options.some((o) => !o.cost), id).toBe(true);
      const s = game(), p = s.players[0], dear = def.options.findIndex((o) => o.cost);
      p.gold = 0;
      p.event = { id, place: p.capitalId!, rival: 1 };
      if (dear >= 0) { expect(answerEvent(s, 0, dear)).toBeNull(); expect(p.event).toBeTruthy(); }
    }
  });

  it('come now and then, do not repeat themselves, and never in Classic', () => {
    for (const rules of ['core', 'extended'] as const) {
      const s = game(rules), seen: string[] = [];
      for (s.turn = 1; s.turn < 100; s.turn++) { rollEvent(s, 0); const e = s.players[0].event; if (e) { seen.push(e.id); delete s.players[0].event; } }
      if (rules === 'core') { expect(seen).toEqual([]); continue; }
      expect(seen.length).toBeGreaterThan(6);
      expect(seen.length).toBeLessThan(20);
      seen.forEach((id, i) => expect(seen.slice(Math.max(0, i - 8), i)).not.toContain(id));
    }
  });

  it('are settled at once by computer chieftains', () => {
    const s = game('extended', 0);
    for (let k = 0; k < 160; k++) { playAiTurn(s); endTurn(s); expect(s.players.some((p) => p.event)).toBe(false); }
    expect(s.players.some((p) => p.eventsSeen?.length)).toBe(true);
  });
});
