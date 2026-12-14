// The tactical battle screen: input, HUD and the AI's turns, on top of BattleView.

import {
  act, aiStep, autoResolve, battleResult, canCast, canFlee, canMelee, canShoot, charmsOf, fighters, isAiTurn,
  legalMoves, setActive, unitAt, unitById, type Battle, type BattleAction, type BattleEvent, type BattleResult, type BUnit,
} from '../core/battle';
import { describeItem, itemsOf } from '../core/items';
import type { GameState } from '../core/types';
import { SPELLS } from '../data/spells';
import { TERRAIN } from '../data/terrain';
import { UNITS } from '../data/units';
import { BattleView } from '../render/BattleView';

const $ = (id: string) => document.getElementById(id)!;
const esc = (v: unknown) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

export interface BattleInfo {
  attackerName: string;
  attackerColor: number;
  defenderName: string;
  defenderColor: number;
}

/** A shooter's reach, to shade on the field. */
const rangeOf = (u: BUnit) => (u.st.missile > 0 ? { x: u.x, y: u.y, r: u.range, side: u.side } : null);

export class BattleScreen {
  private view = new BattleView();
  private b!: Battle;
  private s!: GameState;
  private info!: BattleInfo;
  private busy = false;
  private spellItem: number | null = null;
  private hover: { x: number; y: number } | null = null;
  private log: string[] = [];
  private done: (r: BattleResult) => void = () => {};
  private keyHandler = (e: KeyboardEvent) => this.onKey(e);

  constructor() {
    this.view.onCell = (x, y) => void this.onCell(x, y);
    this.view.onHoverCell = (x, y) => {
      this.hover = { x, y };
      this.refresh();
    };
  }

  async run(s: GameState, b: Battle, info: BattleInfo): Promise<BattleResult> {
    this.s = s;
    this.b = b;
    this.info = info;
    this.log = [];
    this.spellItem = null;
    this.view.speed = 1;
    $('battle').classList.remove('hidden');
    await this.view.init($('battle-field'));
    this.view.show(b, [info.attackerColor, info.defenderColor]);
    window.addEventListener('keydown', this.keyHandler);
    const promise = new Promise<BattleResult>((resolve) => (this.done = resolve));
    this.say(`Battle on ${TERRAIN[b.terrain].name.toLowerCase()}${b.wallX !== null ? `, behind ${b.wall >= 0.3 ? 'stone walls' : 'a wooden palisade'}` : ''}. The defenders move first.`);
    this.refresh();
    void this.continueAI();
    return promise;
  }

  // ─── Flow ──────────────────────────────────────────────────────────────

  private async continueAI(): Promise<void> {
    this.busy = true;
    while (isAiTurn(this.b)) {
      const ev = aiStep(this.b, this.s);
      await this.animate(ev);
    }
    this.busy = false;
    this.refresh();
    if (this.b.over) await this.finish();
  }

  private async animate(ev: BattleEvent[]): Promise<void> {
    this.narrate(ev);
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
    this.busy = true;
    await this.animate(ev);
    await this.continueAI();
  }

  private async auto(): Promise<void> {
    if (this.busy || this.b.over) return;
    this.busy = true;
    autoResolve(this.b, this.s);
    this.view.sync(this.b, this.starred());
    this.say('You let the battle run its course…');
    this.busy = false;
    this.refresh();
    await this.finish();
  }

  private async finish(): Promise<void> {
    const won = this.b.winner === 0;
    this.say(won ? 'The field is yours!' : 'The attack has failed.');
    this.refresh();
    await new Promise((r) => setTimeout(r, 900));
    window.removeEventListener('keydown', this.keyHandler);
    $('battle').classList.add('hidden');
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
  }

  private onKey(e: KeyboardEvent): void {
    if (e.key === ' ' || e.key.toLowerCase() === 'w') { e.preventDefault(); void this.perform({ kind: 'wait' }); }
    else if (e.key === 'Escape') { this.spellItem = null; this.refresh(); }
    else if (e.key.toLowerCase() === 'f' && this.active && canFlee(this.active)) void this.perform({ kind: 'flee' });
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
    return `${u.side === 0 ? 'your' : 'their'} ${UNITS[u.type].name.toLowerCase()}`;
  }

  private narrate(ev: BattleEvent[]): void {
    for (const e of ev) {
      switch (e.t) {
        case 'melee': this.say(`${cap(this.name(e.id))} attacks ${this.name(e.target)}.`); break;
        case 'shoot': this.say(`${cap(this.name(e.id))} shoots at ${this.name(e.target)}.`); break;
        case 'spell': this.say(`${cap(this.name(e.id))} calls on ${SPELLS[e.spell].name}!`); break;
        case 'die': this.say(`${cap(this.name(e.id))} falls.`); break;
        case 'flee': this.say(`${cap(this.name(e.id))} flees the field.`); break;
        case 'round': this.say(`— Round ${e.round} —`); break;
      }
    }
  }

  private unitInfo(u: BUnit): string {
    const d = UNITS[u.type];
    const items = itemsOf(this.s, { id: u.id, type: u.type, hp: u.hp });
    return `<div><span class="banner" style="background:${hex(u.side === 0 ? this.info.attackerColor : this.info.defenderColor)}"></span>
      <b>${d.name}</b> <span class="muted small">${u.side === 0 ? esc(this.info.attackerName) : esc(this.info.defenderName)}</span></div>
      <div class="small">Melee ${u.st.melee} · Missile ${u.st.missile || '–'}${u.st.missile ? ` (range ${u.range})` : ''} · HP ${u.hp}/${u.st.hp}${u.st.strikes ? ` · +${u.st.strikes} strike` : ''}</div>
      ${items.map((it) => `<div class="small"><span class="gold">★</span> ${esc(it.name)} <span class="muted">(${describeItem(it)})</span></div>`).join('')}`;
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
          range: rangeOf(hovered ?? u),
        }, this.hover);
    } else if (hovered) {
      this.view.highlight({ moves: [], melee: [], shoot: [], spell: [], range: rangeOf(hovered) }, this.hover);
    }

    const count = (side: 0 | 1) => fighters(b, side).length;
    $('battle-top').innerHTML = `
      <span><span class="banner" style="background:${hex(this.info.attackerColor)}"></span>${esc(this.info.attackerName)} <b>${count(0)}</b></span>
      <span class="gold">⚔ Round ${b.round}</span>
      <span><b>${count(1)}</b> ${esc(this.info.defenderName)}<span class="banner" style="background:${hex(this.info.defenderColor)};margin:0 0 0 4px"></span></span>`;

    const showing = hovered ?? u;
    $('b-unit').innerHTML = showing ? this.unitInfo(showing) : `<span class="muted">${b.over ? '' : 'The enemy is moving…'}</span>`;
    $('b-log').innerHTML = this.log.map((l) => `<div>${esc(l)}</div>`).join('');

    const btns = $('b-buttons');
    if (!u || b.over) {
      btns.innerHTML = b.over ? '' : '<button data-b="fast">Faster</button>';
    } else {
      const charms = charmsOf(this.s, u);
      btns.innerHTML = `
        <div class="muted small" style="width:100%">${this.spellItem !== null ? 'Choose a target for the spell (Esc to cancel).' : 'Click a green square to move, a red ring to strike, a gold ring to shoot. Click another of your warriors to command it instead.'}</div>
        <button data-b="wait" title="Space">Wait</button>
        ${canFlee(u) ? '<button data-b="flee" title="F">Flee</button>' : ''}
        ${charms.map((c) => `<button data-b="spell" data-item="${c.id}" class="${this.spellItem === c.id ? 'primary' : ''}" title="${esc(SPELLS[c.spell!].text)}">${esc(SPELLS[c.spell!].name)} (${c.charges})</button>`).join('')}
        <button data-b="auto" title="Let the battle resolve itself">Auto</button>`;
    }
    btns.querySelectorAll<HTMLButtonElement>('[data-b]').forEach((el) => el.addEventListener('click', () => {
      switch (el.dataset.b) {
        case 'wait': return void this.perform({ kind: 'wait' });
        case 'flee': return void this.perform({ kind: 'flee' });
        case 'auto': return void this.auto();
        case 'fast': this.view.speed = 3; return;
        case 'spell': this.spellItem = Number(el.dataset.item); return this.refresh();
      }
    }));
  }
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
