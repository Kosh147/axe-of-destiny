// The tactical battle screen: input, HUD and the AI's turns, on top of BattleView.

import { isPhone, isTouch, isUpright } from '../touch';
import { prefs } from './prefs';
import { pick, sometimes, EPITAPHS, BEHEADED, HERO_FATES } from '../content/humor';
import {
  canBash, act, aiStep, autoResolve, battleResult, canCast, canFlee, canMelee, canRetreat, canShoot, charmsOf, fighters, isAiTurn,
  COVER, inCover, isBound, legalMoves, onHigh, setActive, unitAt, unitById, type Battle, type BattleAction, type BattleEvent, type BattleResult, type BUnit, ground,
} from '../core/battle';
import { describeItem, itemsOf } from '../core/items';
import type { GameState, PathId } from '../core/types';
import { SPELLS } from '../data/spells';
import { TERRAIN } from '../data/terrain';
import { isLady, nameOf, UNITS } from '../data/units';
import { UNIT_ABOUT } from '../data/unitAbout';
import { traitChips } from './traits';
import { BattleView } from '../render/BattleView';
import { icon } from './icons';
import { itemPic } from './itemArt';
import { figureImg } from './figureIcons';
import type { Race } from '../render/figures';
import { tip } from './tooltip';

const $ = (id: string) => document.getElementById(id)!;
const esc = (v: unknown) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

export interface BattleInfo {
  attackerName: string;
  attackerColor: number;
  defenderName: string;
  defenderColor: number;
  attackerRace?: Race;
  defenderRace?: Race;
}

/** A shooter's reach, to shade on the field. */
const rangeOf = (u: BUnit) => (u.st.missile > 0 ? { x: u.x, y: u.y, r: u.range, side: u.side } : null);

/** Said when the last defenders of a place make their stand behind its walls. */
const FOUGHT_IN: Record<NonNullable<Battle['inside']>, string> = {
  plaza: 'The ramparts are behind you. They have drawn up in the market square. The defenders move first.',
  keep: 'The last of them stand between the pillars, before the high seat. The defenders move first.',
  cloister: 'The gate is behind you. They stand together round the garden of the cloister. The defenders move first.',
  den: 'It is dark here, and it smells of old bones. The defenders move first.',
};

export class BattleScreen {
  private view = new BattleView();
  private b!: Battle;
  private s!: GameState;
  private info!: BattleInfo;
  private busy = false;
  private spellItem: number | null = null;
  private hover: { x: number; y: number } | null = null;
  private log: string[] = [];
  private skipping = false;
  /** The player's side, kept while auto mode hands it to the AI. */
  private mySide: 0 | 1 | null = 0;
  private done: (r: BattleResult) => void = () => {};
  private keyHandler = (e: KeyboardEvent) => this.onKey(e);

  constructor() {
    this.view.onCell = (x, y) => void this.onCell(x, y);
    this.view.onHoverCell = (x, y) => {
      this.hover = { x, y };
      this.refresh();
    };
  }

  /** A battle is on the screen (only one at a time). */
  running = false;

  async run(s: GameState, b: Battle, info: BattleInfo): Promise<BattleResult> {
    this.running = true;
    this.s = s;
    this.b = b;
    this.info = info;
    this.log = [];
    this.spellItem = null;
    this.skipping = false;
    this.mySide = b.humanSide;
    this.view.speed = 1;
    $('battle').classList.remove('hidden');
    // Nothing behind the battle keeps the keyboard: Space and Enter must not press a button on the map.
    (document.activeElement as HTMLElement | null)?.blur?.();
    await this.view.init($('battle-field'));
    this.view.show(b, [info.attackerColor, info.defenderColor], [info.attackerRace ?? 'man', info.defenderRace ?? 'man']);
    window.addEventListener('keydown', this.keyHandler);
    const promise = new Promise<BattleResult>((resolve) => (this.done = resolve));
    if (b.inside) this.say(FOUGHT_IN[b.inside]);
    else this.say(`Battle on ${TERRAIN[b.terrain].name.toLowerCase()}${b.wallX !== null ? `, before ${b.wall >= 0.3 ? 'stone walls' : 'a wooden palisade'}` : ''}. The defenders move first.`);
    if (b.planks) this.say(`The two ships lie side by side. Nobody can cross but over the ${b.planks.length} boarding planks.`);
    else if (b.terrain === 'ocean') this.say(b.units.some((u) => u.type === 'kraken')
      ? 'A kraken has the ship in its arms! There is nowhere to run: kill it or drown.'
      : 'A sea serpent rises beside the ship! There is nowhere to run: kill it or drown.');
    if (b.wallX !== null) this.say(b.gated
      ? (b.humanSide === 1
        ? 'Your gates open for you: march out if their archers outshoot yours. Nobody gets in while the gates hold.'
        : 'The gates are shut: batter them down, or let your archers shoot over the wall.')
      : (b.humanSide === 1
        ? 'Hold the gateways with your warriors while your archers shoot over the wall. March out if theirs keep out of reach.'
        : 'Force your way through the open gateways, or shoot the defenders from out of reach. They will not wait to be shot for ever.'));
    const lie = [
      b.water?.length && !b.planks ? (b.terrain === 'tundra' ? 'The ice on the pools will not bear a warrior.' : `A stream cuts the field: cross at the fords${b.bridge !== undefined ? ' or by the bridge' : ''}.`) : '',
      b.cliffs?.length ? 'The battle is in a pass between cliffs.' : '',
      b.high?.length ? 'Whoever holds the high ground strikes and shoots better at those below.' : '',
    ].filter(Boolean);
    for (const l of lie) this.say(l);
    if (isPhone() && isUpright()) this.say('Turn the phone on its side for a bigger battlefield.');
    this.walkFrom = new Map(b.units.map((u) => [u.id, u.x]));
    this.refresh();
    this.busy = true;
    void this.view.enter().then(() => this.continueAI());
    return promise;
  }

  // ─── Flow ──────────────────────────────────────────────────────────────

  private async continueAI(): Promise<void> {
    this.busy = true;
    while (isAiTurn(this.b) || (this.skipping && !this.b.over)) {
      if (this.skipping) {
        autoResolve(this.b, this.s);
        this.view.sync(this.b, this.starred());
        break;
      }
      const before = `${this.b.activeId}:${this.b.round}:${this.b.side}`;
      const ev = aiStep(this.b, this.s);
      await this.animate(ev);
      // Never spin on a turn that goes nowhere: if nothing happened, settle the rest at once.
      if (!ev.length && before === `${this.b.activeId}:${this.b.round}:${this.b.side}` && !this.b.over) {
        autoResolve(this.b, this.s);
        this.view.sync(this.b, this.starred());
        break;
      }
    }
    this.busy = false;
    this.refresh();
    if (this.b.over) await this.finish();
  }

  /** Where each unit stood before the events being narrated (to tell an advance from a retreat). */
  private walkFrom = new Map<number, number>();

  private async animate(ev: BattleEvent[]): Promise<void> {
    this.narrate(ev);
    for (const u of this.b.units) this.walkFrom.set(u.id, u.x);
    this.view.highlight(null);
    await this.view.play(this.b, ev);
    this.view.sync(this.b, this.starred());
    this.refresh();
  }

  private async perform(action: BattleAction): Promise<void> {
    if (this.busy || this.b.over) return;
    const ev = act(this.b, this.s, action);
    if (!ev) return;
    this.spellItem = null;
    // A finger points at nothing once it is lifted.
    if (isTouch()) this.hover = null;
    this.busy = true;
    await this.animate(ev);
    await this.continueAI();
  }

  /** Hand your side to the AI too, and watch it play out at a brisk pace. */
  private async auto(): Promise<void> {
    if (this.b.over || this.b.humanSide === null) return;
    this.b.humanSide = null;
    this.view.speed = 2.5;
    this.say('You let the battle run its course…');
    this.refresh();
    // While something is still playing, the running loop picks up your side too.
    if (!this.busy) await this.continueAI();
  }

  /** Take command again: the AI stops at your next warrior's turn. */
  private manual(): void {
    if (this.b.over || this.mySide === null || this.b.humanSide !== null) return;
    this.b.humanSide = this.mySide;
    this.view.speed = 1;
    this.say('You take command again.');
    this.refresh();
  }

  /** Sound the retreat while the AI is fighting for you: it takes effect at once. */
  private retreatNow(): void {
    if (this.mySide === null || !canRetreat(this.b, this.mySide)) return;
    (this.b.retreat ??= [false, false])[this.mySide] = true;
    this.say('You sound the retreat! Your warriors make for the edge of the field.');
    this.refresh();
  }

  private async finish(): Promise<void> {
    const me = this.mySide ?? 0;
    const won = this.b.winner === me;
    const fledHome = !!this.b.retreat?.[me] && !won;
    this.say(won ? 'The field is yours!' : fledHome ? 'Your warriors get away from the field.' : me === 0 ? 'The attack has failed.' : 'The defence has failed.');
    this.refresh();
    await this.view.celebrate(this.b.winner, won ? 'Victory!' : fledHome ? 'Retreat' : 'Defeat');
    await new Promise((r) => setTimeout(r, 500));
    window.removeEventListener('keydown', this.keyHandler);
    $('battle').classList.add('hidden');
    this.view.rest();
    this.running = false;
    this.done(battleResult(this.b));
  }

  // ─── Input ─────────────────────────────────────────────────────────────

  private get active(): BUnit | undefined {
    return isAiTurn(this.b) ? undefined : unitById(this.b, this.b.activeId);
  }

  private async onCell(x: number, y: number): Promise<void> {
    const u = this.active;
    if (!u || this.busy) return;
    const t = unitAt(this.b, x, y);
    if (this.spellItem !== null) {
      if (t && canCast(this.b, this.s, u, this.spellItem, t)) return this.perform({ kind: 'spell', itemId: this.spellItem, target: t.id });
      this.spellItem = null;
      return this.refresh();
    }
    if (t && t.side === u.side) {
      if (setActive(this.b, t.id)) { this.view.sync(this.b, this.starred()); this.refresh(); }
      return;
    }
    if (t && canMelee(u, t)) return this.perform({ kind: 'melee', target: t.id });
    if (t && canShoot(this.b, u, t)) return this.perform({ kind: 'shoot', target: t.id });
    if (!t && legalMoves(this.b, u).some((m) => m.x === x && m.y === y)) return this.perform({ kind: 'move', x, y });
    if (!t && x === this.b.wallX && canBash(this.b, u, y)) return this.perform({ kind: 'bash', y });
  }

  private onKey(e: KeyboardEvent): void {
    if (e.key === ' ' || e.key.toLowerCase() === 'w') { e.preventDefault(); void this.perform({ kind: 'wait' }); }
    else if (e.key === 'Escape') { this.spellItem = null; this.refresh(); }
    else if (e.key.toLowerCase() === 'f' && this.active && canFlee(this.b, this.active)) void this.perform({ kind: 'flee' });
    else if (e.key.toLowerCase() === 'a') { if (this.b.humanSide === null) this.manual(); else void this.auto(); }
  }

  // ─── HUD ───────────────────────────────────────────────────────────────

  private starred(): Set<number> {
    return new Set(this.s.items.map((i) => i.holder).filter((h): h is number => h !== null));
  }

  private say(line: string): void {
    this.log.push(line);
    this.log = this.log.slice(-5);
  }

  private name(id: number): string {
    const u = unitById(this.b, id);
    if (!u) return '?';
    return `${u.side === (this.mySide ?? 0) ? 'your' : 'their'} ${nameOf(u.type, this.pathOf(u)).toLowerCase()}`;
  }

  private pathOf(u: BUnit): PathId | null {
    return (u.side === 0 ? this.info.attackerRace : this.info.defenderRace) === 'dwarf' ? 'dvergar' : null;
  }

  private narrate(ev: BattleEvent[]): void {
    let blade = false;
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i];
      // A walk of several squares is one line in the log: forward (towards the foe) or back.
      if (e.t === 'move') {
        const u = unitById(this.b, e.id);
        let last = e;
        while (ev[i + 1]?.t === 'move' && (ev[i + 1] as typeof e).id === e.id) last = ev[++i] as typeof e;
        const fwd = u ? (u.side === 0 ? 1 : -1) : 1;
        const from = this.walkFrom.get(e.id);
        const dx = from === undefined ? 0 : (last.x - from) * fwd;
        this.say(dx > 0 ? `${cap(this.name(e.id))} advances.` : dx < 0 ? `${cap(this.name(e.id))} falls back.` : `${cap(this.name(e.id))} moves.`);
        continue;
      }
      if (e.t === 'melee') blade = true;
      if (e.t === 'shoot' || e.t === 'spell') blade = false;
      switch (e.t) {
        case 'melee': this.say(e.back ? `${cap(this.name(e.id))} strikes back at ${this.name(e.target)}.` : `${cap(this.name(e.id))} attacks ${this.name(e.target)}.`); break;
        case 'shoot': {
          const caster = unitById(this.b, e.id);
          this.say(`${cap(this.name(e.id))} ${caster && UNITS[caster.type].magic ? 'hurls witch-fire at' : 'shoots at'} ${this.name(e.target)}.`);
          break;
        }
        case 'spell': this.say(`${cap(this.name(e.id))} calls on ${SPELLS[e.spell].name}!`); break;
        case 'bound': this.say(`${cap(this.name(e.id))} is rooted to the spot.`); break;
        case 'arrive': this.say(e.dark ? `${cap(this.name(e.id))} comes out of the dark.` : `${cap(this.name(e.id))} comes down out of the sky.`); break;
        case 'die': {
          // A killing blow with a blade may take the head (full gore only; never for beasts).
          const u = unitById(this.b, e.id);
          const headed = u && !UNITS[u.type].magic && !['wolf', 'wyrm', 'troll', 'draugr', 'knight', 'spider', 'bear', 'giant', 'kraken', 'drake', 'skeleton', 'ogre', 'fireGiant', 'frostGiant'].includes(u.type);
          const off = blade && headed && prefs.gore === 'full' && sometimes(0.3);
          if (off) this.view.beheaded.add(e.id);
          const fate = u && HERO_FATES[u.type];
          if (off || !fate) this.say(cap(pick(off ? BEHEADED : EPITAPHS).replace('{who}', this.name(e.id))));
          if (fate) this.say(fate.replace('{who}', this.name(e.id)));
          break;
        }
        case 'flee': this.say(`${cap(this.name(e.id))} flees the field.`); break;
        case 'round': this.say(`— Round ${e.round} —`); break;
        case 'bash': this.say(`${cap(this.name(e.id))} batters the gate.`); break;
        case 'breach': this.say('The gate gives way!'); break;
        case 'ladder': this.say('A defender climbs over the wall. The ladder stays: now either side can cross there.'); break;
        case 'retreat': this.say(e.side === (this.mySide ?? 0) ? 'You sound the retreat! Your warriors make for the edge of the field.' : 'They sound the retreat and run for the edge of the field!'); break;
        case 'sally': this.say(this.b.gated ? 'The defenders throw open their gates and march out!' : 'The defenders leave their walls and charge out through the gateways!'); break;
      }
    }
  }

  private unitInfo(u: BUnit): string {
    const items = itemsOf(this.s, { id: u.id, type: u.type, hp: u.hp });
    const color = u.side === 0 ? this.info.attackerColor : this.info.defenderColor;
    const hpPct = Math.round((u.hp / u.st.hp) * 100);
    return `<div class="bunit">${figureImg(u.type, color, 'fig lg', (u.side === 0 ? this.info.attackerRace : this.info.defenderRace) ?? 'man', isLady(u))}<div>
      <div ${tip(`${nameOf(u.type, this.pathOf(u))}|${UNIT_ABOUT[u.type]}`)}><b>${nameOf(u.type, this.pathOf(u))}</b> <span class="muted small">${u.side === 0 ? esc(this.info.attackerName) : esc(this.info.defenderName)}</span></div>
      <div class="chips">
        <span class="chip" ${tip('Melee|Strength in close combat')}>${icon('sword', 'mi')}<b>${u.st.melee}</b></span>
        ${u.st.missile ? `<span class="chip" ${tip(`Missile|Shoots up to ${u.range} squares`)}>${icon('bow', 'mi')}<b>${u.st.missile} · ${u.range}</b></span>` : ''}
        <span class="chip" ${tip('Health')}>${icon('heart', 'mi')}<b>${u.hp}/${u.st.hp}</b></span>
        ${this.b.classic ? '' : traitChips(u.type)}
        ${ground(this.b, u) ? `<span class="chip good" ${tip('On their own ground|+1 melee here')}>${icon('sword', 'mi')}<b>+1</b></span>` : ''}
        ${onHigh(this.b, u) ? `<span class="chip good" ${tip('High ground|+1 to blows and shots against those who stand below')}>${icon('terrain', 'mi')}<b>+1</b></span>` : ''}
        ${inCover(this.b, u) ? `<span class="chip good" ${tip(`In cover|Arrows from afar hit ${COVER * 100}% less often; witch-fire does not care`)}>${icon('shield', 'mi')}<b>−${COVER * 100}%</b></span>` : ''}
        ${isBound(this.b, u) ? `<span class="chip bad" ${tip('Rooted to the spot|It can neither act nor strike back until it is hurt or the magic fades')}>${icon('hourglass', 'mi')}</span>` : ''}
        ${u.st.strikes ? `<span class="chip gold" ${tip('Extra strikes in melee')}>+${u.st.strikes}</span>` : ''}
        ${items.map((it) => `<span class="chip gold" ${tip(`${it.name}|${describeItem(it)}`)}>${itemPic(it)}</span>`).join('')}
      </div>
      <div class="hpbar"><span style="width:${hpPct}%"></span></div></div></div>`;
  }

  private refresh(): void {
    const b = this.b;
    if (!b) return;
    const u = this.active;
    const hovered = this.hover ? unitAt(b, this.hover.x, this.hover.y) : undefined;

    // Highlights for the unit you are commanding.
    if (u && !this.busy) {
      const foes = fighters(b, u.side === 0 ? 1 : 0);
      this.view.highlight(this.spellItem !== null
        ? { moves: [], melee: [], shoot: [], spell: fighters(b).filter((t) => canCast(b, this.s, u, this.spellItem!, t)).map((t) => t.id) }
        : {
          moves: legalMoves(b, u),
          melee: foes.filter((t) => canMelee(u, t)).map((t) => t.id),
          shoot: foes.filter((t) => canShoot(b, u, t)).map((t) => t.id),
          spell: [],
          bash: b.gates.filter((y) => canBash(b, u, y)),
          range: rangeOf(hovered ?? u),
        }, this.hover);
    } else if (hovered) {
      this.view.highlight({ moves: [], melee: [], shoot: [], spell: [], range: rangeOf(hovered) }, this.hover);
    }

    const count = (side: 0 | 1) => fighters(b, side).length;
    $('battle-top').innerHTML = `
      <span><span class="banner" style="background:${hex(this.info.attackerColor)}"></span>${esc(this.info.attackerName)} <b class="standing" ${tip('Warriors still on the field')}>${icon('army', 'mi')}${count(0)}</b></span>
      <span class="gold">⚔ Round ${b.round}</span>
      <span><b class="standing" ${tip('Warriors still on the field')}>${icon('army', 'mi')}${count(1)}</b> ${esc(this.info.defenderName)}<span class="banner" style="background:${hex(this.info.defenderColor)};margin:0 0 0 4px"></span></span>`;

    const showing = hovered ?? u;
    $('b-unit').innerHTML = showing ? this.unitInfo(showing) : `<span class="muted">${b.over ? '' : 'The enemy is moving…'}</span>`;
    $('b-log').innerHTML = this.log.map((l) => `<div>${esc(l)}</div>`).join('');

    const btns = $('b-buttons');
    if (!u || b.over) {
      btns.innerHTML = b.over ? '' : `${b.humanSide === null && this.mySide !== null ? `<button class="ibtn primary" data-b="manual" ${tip('Auto is on (A)|Click to take command again at your next warrior')}>${icon('auto')}</button>` : ''}
        ${this.mySide !== null && b.humanSide !== null && canRetreat(b, this.mySide) ? `<button class="ibtn" data-b="retreat" ${tip('Retreat|Your army’s warriors make for your edge of the field and leave it alive|They are kept for the next battle')}>${icon('retreat')}</button>` : ''}
        <button class="ibtn" data-b="fast" ${tip('Faster|Speed up the fighting')}>${icon('next')}</button>
        <button class="ibtn" data-b="skip" ${tip('Skip|Settle the battle at once')}>${icon('skip')}</button>`;
    } else {
      const charms = charmsOf(this.s, u);
      btns.innerHTML = `
        ${this.spellItem !== null ? `<span class="chip gold">Choose a target · ${isTouch() ? 'tap elsewhere to cancel' : 'Esc to cancel'}</span>` : ''}
        <span class="help" ${tip('Orders|Green square: move|Red ring: strike|Gold ring: shoot|Orange: batter the gate|Archers shoot over walls|Click another warrior to command it')}>${icon('help')}</span>
        <button class="ibtn" data-b="wait" ${tip('Wait (Space)')}>${icon('wait')}</button>
        ${canFlee(b, u) ? `<button class="ibtn" data-b="flee" ${tip('Flee (F)|This warrior leaves the field and survives')}>${icon('flee')}</button>` : ''}
        ${canRetreat(b, u.side) ? `<button class="ibtn" data-b="retreat" ${tip('Retreat|Your army’s warriors make for your edge of the field and leave it alive|They are kept for the next battle|Townsfolk stay to fight')}>${icon('retreat')}</button>` : ''}
        ${charms.map((c) => `<button data-b="spell" data-item="${c.id}" class="${this.spellItem === c.id ? 'primary' : ''}" ${tip(`${SPELLS[c.spell!].name}|${SPELLS[c.spell!].text}|${c.charges} charges left`)}>${itemPic(c)}${c.charges}</button>`).join('')}
        <button class="ibtn" data-b="auto" ${tip('Auto (A)|Let the AI command your side|Click again to take command back')}>${icon('auto')}</button>`;
    }
    btns.querySelectorAll<HTMLButtonElement>('[data-b]').forEach((el) => el.addEventListener('click', () => {
      switch (el.dataset.b) {
        case 'wait': return void this.perform({ kind: 'wait' });
        case 'flee': return void this.perform({ kind: 'flee' });
        case 'auto': return void this.auto();
        case 'manual': return this.manual();
        case 'retreat': return void (this.busy ? this.retreatNow() : this.perform({ kind: 'retreat' }));
        case 'fast': this.view.speed = Math.min(6, this.view.speed * 2); return;
        case 'skip': this.skipping = true; if (!this.busy) void this.continueAI(); return;
        case 'spell': {
          const itemId = Number(el.dataset.item), me = this.active, it = me && charmsOf(this.s, me).find((c) => c.id === itemId);
          // Nobody to aim at: it happens at once.
          if (me && it && SPELLS[it.spell!].target === 'self') {
            if (canCast(this.b, this.s, me, itemId, me)) return void this.perform({ kind: 'spell', itemId, target: me.id });
            this.say('There is no room on the field.');
            return this.refresh();
          }
          this.spellItem = itemId;
          return this.refresh();
        }
      }
    }));
  }
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
