// Connects player input, the core rules and the view.
// UI is plain HTML/CSS: panels and dialogs are rebuilt from the state when it changes.

import { eventScene, godEmblem, icon, worldTreeSvg } from './art';
import {
  applyVictory, attack, buyShip, canColonize, canColonizeHere, colonize, defendersAt, endTurn, moveArmy,
  finishAttack, prepareBattle, recruit, recruitableFor, targetNameAt, VICTORY_INFO, type VictoryChoice,
} from '../core/actions';
import { BattleScreen } from './battleScreen';
import { DIFFICULTIES } from '../data/difficulty';
import type { Difficulty, Rules } from '../core/types';
import { playAiTurn } from '../core/ai';
import { sound } from '../audio/sound';
import {
  BUILDING_ORDER, BUILDINGS, build, buildCastle, buildRoad, CASTLE_COST, cannotBuild, cannotBuildCastle, planRoad, roadCost,
} from '../core/building';
import { LAIRS } from '../core/lairs';
import {
  answerProposal, attackWarning, declareWar, executeHostage, giftDaughter, giftGold, holdsHostage, maxTrade, propose,
  relation, returnHostage, strength, TRADE_MULT, TRADE_NAMES, tradeLevel,
} from '../core/diplomacy';
import { QUEST_BY_ID, type QuestDef } from '../content/quests';
import { artefactCount, describeItem, itemsOf, itemsOnTile } from '../core/items';
import {
  activeQuest, availableQuests, chooseQuest, describeObjective, describeReward, giveDaughter, makeOffering,
  extendedRules, progress, questsForPath, questStatus, victoryPointsFor,
} from '../core/quests';
import { idx, inBounds } from '../core/grid';
import { DEFAULT_NAMES, MAP_SIZES, newGame, PATHS, randomSeed } from '../core/newGame';
import { findPath, type PathStep } from '../core/path';
import { economy, SIZE_NAMES, wallFactor } from '../core/settlement';
import { unitStats } from '../core/items';
import type { Army, BuildingId, GameState, MapSize, Point, Settlement, Unit, UnitType } from '../core/types';
import {
  armiesAt, armyById, castleAt, hostileAt, lairAt, maxMoves, settlementAt, settlementById, stepCost, visibleSet,
} from '../core/world';
import { TERRAIN } from '../data/terrain';
import { SHIP_COST, UNITS } from '../data/units';
import type { MapView } from '../render/MapView';
import {
  AUTOSAVE, deleteSave, exportToFile, importFromFile, listSaves, loadGame, saveGame,
} from '../save/storage';

interface ModalButton {
  label: string;
  cls?: string;
  disabled?: boolean;
  /** Return false to keep the dialog open. */
  onClick?: () => void | boolean | Promise<void | boolean>;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const esc = (v: unknown) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;
const capFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function summarize(units: { type: UnitType }[] | Partial<Record<UnitType, number>>): string {
  const counts: Partial<Record<UnitType, number>> = {};
  if (Array.isArray(units)) for (const u of units) counts[u.type] = (counts[u.type] ?? 0) + 1;
  else Object.assign(counts, units);
  const parts = Object.entries(counts)
    .filter(([, n]) => n)
    .map(([t, n]) => `${n} ${n === 1 ? UNITS[t as UnitType].name : UNITS[t as UnitType].plural}`);
  return parts.length ? parts.join(', ') : 'none';
}

const KEY_DIRS: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
  Home: { x: -1, y: -1 }, PageUp: { x: 1, y: -1 }, End: { x: -1, y: 1 }, PageDown: { x: 1, y: 1 },
  '8': { x: 0, y: -1 }, '2': { x: 0, y: 1 }, '4': { x: -1, y: 0 }, '6': { x: 1, y: 0 },
  '7': { x: -1, y: -1 }, '9': { x: 1, y: -1 }, '1': { x: -1, y: 1 }, '3': { x: 1, y: 1 },
};

export class Controller {
  private s: GameState | null = null;
  private selectedArmyId: number | null = null;
  private pending: { target: Point; path: PathStep[] } | null = null;
  private info: Point | null = null;
  private hover: Point | null = null;
  private modalOpen = false;
  private toastTimer = 0;
  private battleScreen = new BattleScreen();

  constructor(private view: MapView) {
    view.onTile = (x, y, b, shift) => this.onTile(x, y, b, shift);
    view.onHover = (p) => {
      this.hover = p;
      this.updateHint();
      if (this.s) this.refreshView();
    };
    document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((btn) =>
      btn.addEventListener('click', () => this.onAction(btn.dataset.action!)));
    window.addEventListener('keydown', (e) => this.onKey(e));
    $('import-file').addEventListener('change', (e) => this.onImport(e));
  }

  // ─── Accessors ─────────────────────────────────────────────────────────

  private get game(): GameState {
    if (!this.s) throw new Error('No game in progress');
    return this.s;
  }
  private get me() { return this.game.players[this.game.current]; }
  private get selected(): Army | undefined {
    const a = armyById(this.game, this.selectedArmyId);
    return a && a.owner === this.game.current ? a : undefined;
  }

  // ─── Game lifecycle ────────────────────────────────────────────────────

  private startGame(s: GameState, announce = true): void {
    this.s = s;
    sound.setMood('map');
    this.view.setState(s);
    this.selectedArmyId = null;
    this.pending = null;
    this.info = null;
    for (const id of ['topbar', 'panel', 'bottombar']) $(id).classList.remove('hidden');
    this.closeModal();
    this.beginHumanTurn(announce);
  }

  /** Called whenever control passes to a (human) player. */
  private beginHumanTurn(announce: boolean): void {
    const s = this.game;
    this.selectedArmyId = null;
    this.pending = null;
    this.info = null;
    this.selectNextArmy(false);
    const focus = this.selected ?? settlementById(s, this.me.capitalId) ?? s.armies.find((a) => a.owner === s.current);
    if (focus) this.view.centerOn(focus.x, focus.y);
    this.render();
    const humansAlive = s.players.filter((p) => p.kind === 'human' && p.alive).length;
    sound.play(this.me.quest.justCompleted.length ? 'quest' : 'turn');
    if (announce && humansAlive > 1) this.showHandoff();
    else this.showReports();
  }

  private async endTurnClicked(): Promise<void> {
    if (!this.s || this.modalOpen) return;
    const s = this.s;
    endTurn(s);
    let guard = 0;
    while (!s.over && s.players[s.current].kind === 'ai' && guard++ < 16) {
      playAiTurn(s);
      endTurn(s);
    }
    if (!s.players.some((p) => p.kind === 'human' && p.alive)) s.over = true;
    if (s.over) {
      this.render();
      this.showGameOver();
      return;
    }
    try {
      await saveGame(AUTOSAVE, s);
    } catch (err) {
      console.warn('Autosave failed', err);
    }
    this.beginHumanTurn(true);
  }

  // ─── Input ─────────────────────────────────────────────────────────────

  private onAction(action: string): void {
    if (action !== 'menu' && this.modalOpen) return;
    switch (action) {
      case 'recruit': return this.showRecruit();
      case 'gods': return this.showGods();
      case 'diplomacy': return this.showDiplomacy();
      case 'save': return void this.showSaves('save');
      case 'load': return void this.showSaves('load');
      case 'menu': return this.showTitle();
      case 'next': this.selectNextArmy(true); return this.render();
      case 'end': return void this.endTurnClicked();
    }
  }

  private onTile(x: number, y: number, button: number, shift = false): void {
    if (!this.s || this.modalOpen) return;
    const s = this.s;
    const mine = armiesAt(s, x, y).filter((a) => a.owner === s.current);
    const sel = this.selected;

    // Right-click: make an own army active, otherwise show information.
    if (button === 2) {
      if (mine.length) this.selectAt(mine);
      else { this.info = { x, y }; this.pending = null; }
      return this.render();
    }

    if (sel && sel.x === x && sel.y === y) {
      if (mine.length > 1) this.selectAt(mine);
      this.pending = null;
      return this.render();
    }

    if (sel && sel.moves > 0 && (!mine.length || shift)) {
      if (this.pending && this.pending.target.x === x && this.pending.target.y === y) return this.execute(this.pending.path);
      const path = findPath(s, sel, x, y);
      if (!path) {
        this.toast(s.players[s.current].explored[idx(s, x, y)] ? 'Your army cannot get there.' : 'Unknown lands: no route found.');
        this.info = { x, y };
        return this.render();
      }
      // A single step within reach happens immediately, like the original.
      if (path.length === 1 && path[0].cost <= sel.moves) return this.execute(path);
      this.pending = { target: { x, y }, path };
      this.info = null;
      return this.render();
    }

    if (mine.length) this.selectAt(mine);
    else { this.info = { x, y }; this.pending = null; }
    this.render();
  }

  private onKey(e: KeyboardEvent): void {
    if (!this.s) return;
    if (this.modalOpen) {
      if (e.key === 'Escape') {
        const cancel = document.querySelector<HTMLButtonElement>('#modal [data-cancel]');
        cancel?.click();
      }
      return;
    }
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    const dir = KEY_DIRS[e.key];
    if (dir) {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) return this.view.pan(-dir.x * 120, -dir.y * 120);
      return this.stepSelected(dir);
    }
    switch (e.key.toLowerCase()) {
      case 'enter': return void this.endTurnClicked();
      case 'n': this.selectNextArmy(true); return this.render();
      case 'c': {
        const a = this.selected;
        if (a) this.view.centerOn(a.x, a.y);
        return;
      }
      case 'r': return this.showRecruit();
      case 'g': return this.showGods();
      case 'd': return this.showDiplomacy();
      case 'm':
        sound.setVolumes({ muted: !sound.settings.muted });
        return this.toast(sound.settings.muted ? 'Sound off' : 'Sound on');
      case 'escape': this.selectedArmyId = null; this.pending = null; this.info = null; return this.render();
    }
  }

  private stepSelected(d: Point): void {
    const s = this.game;
    const a = this.selected;
    if (!a) return this.toast('Select an army first (right-click it).');
    const x = a.x + d.x, y = a.y + d.y;
    if (!inBounds(s, x, y)) return;
    if (a.moves <= 0) return this.toast('This army has no movement left.');
    if (hostileAt(s, a.owner, x, y)) return this.confirmAttack(a.id, x, y);
    const cost = stepCost(s, a, x, y);
    if (!isFinite(cost)) return this.toast(s.terrain[idx(s, x, y)] === 'ocean' ? 'You need a longship to cross the sea.' : 'Impassable.');
    if (cost > a.moves) return this.toast(`Not enough movement (${TERRAIN[s.terrain[idx(s, x, y)]].name} costs ${cost}).`);
    this.execute([{ x, y, cost }]);
  }

  private execute(path: PathStep[]): void {
    const s = this.game;
    const a = this.selected;
    if (!a) return;
    const r = moveArmy(s, a.id, path);
    this.selectedArmyId = r.armyId;
    this.pending = null;
    if (r.steps > 0) {
      const moved = armyById(s, r.armyId);
      sound.play(moved && s.terrain[idx(s, moved.x, moved.y)] === 'ocean' ? 'sail' : 'march');
    }
    if (r.kind === 'attack') {
      this.render();
      return this.confirmAttack(r.armyId, r.x, r.y);
    }
    if (r.steps === 0) this.toast('Not enough movement left this turn.');
    this.previewDest();
    this.render();
  }

  private selectAt(mine: Army[]): void {
    const i = mine.findIndex((a) => a.id === this.selectedArmyId);
    this.selectedArmyId = mine[(i + 1) % mine.length].id;
    this.info = null;
    this.previewDest();
  }

  /** Show the remaining route of a multi-turn order; clicking its end continues the march. */
  private previewDest(): void {
    const a = this.selected;
    this.pending = null;
    if (!a?.dest) return;
    const path = findPath(this.game, a, a.dest.x, a.dest.y);
    if (path) this.pending = { target: a.dest, path };
    else a.dest = undefined;
  }

  private selectNextArmy(wrap: boolean): void {
    const s = this.game;
    const mine = s.armies.filter((a) => a.owner === s.current && a.moves > 0);
    if (!mine.length) {
      if (wrap) this.toast('All armies have moved. End the turn when ready.');
      return;
    }
    const i = mine.findIndex((a) => a.id === this.selectedArmyId);
    const next = mine[(i + 1) % mine.length];
    this.selectedArmyId = next.id;
    this.info = null;
    this.previewDest();
    if (wrap) this.view.centerOn(next.x, next.y);
  }

  // ─── Rendering ─────────────────────────────────────────────────────────

  private render(): void {
    if (!this.s) return;
    this.renderTopbar();
    this.renderPanel();
    this.updateHint();
    this.refreshView();
  }

  private refreshView(): void {
    const s = this.game;
    const a = this.selected;
    let budget = a?.moves ?? 0;
    const path = this.pending?.path.map((p, i, arr) => {
      const stepCostHere = p.cost - (i ? arr[i - 1].cost : 0);
      const reach = budget >= stepCostHere && budget > 0;
      if (reach) budget -= stepCostHere; else budget = -1;
      return { x: p.x, y: p.y, reach };
    }) ?? null;
    this.view.refresh(s, { viewer: s.current, selectedArmyId: a?.id ?? null, path, hover: this.hover });
  }

  private renderTopbar(): void {
    const s = this.game, p = this.me;
    const path = PATHS.find((x) => x.id === p.path)!;
    $('turn-info').innerHTML = `
      <span><span class="banner" style="background:${hex(p.color)}"></span><b>${esc(p.name)}</b>
        <span class="muted small">· ${path.name}</span></span>
      <span>Year <b>${s.year}</b></span>
      <span class="gold">⛁ ${p.gold}</span>
      <span class="muted small" title="Victory points">✦ ${p.victoryPoints}</span>
      ${this.questChip()}`;
    $('turn-info').querySelector('[data-quest]')?.addEventListener('click', () => this.showGods());
  }

  private questChip(): string {
    const s = this.game, p = this.me;
    const q = activeQuest(p);
    if (!q) {
      return availableQuests(p, this.game).length
        ? '<button data-quest class="primary" title="Choose a quest (G)">Choose a quest</button>'
        : '';
    }
    const pr = progress(s, p.id, q.objective);
    return `<button data-quest title="${esc(describeObjective(q.objective))} (G)">${esc(q.god)}: ${Math.min(pr.value, pr.target)}/${pr.target}</button>`;
  }

  private renderPanel(): void {
    const el = $('panel');
    const a = this.selected;
    let html = '';
    if (a) html = this.armyPanel(a);
    else if (this.info) html = this.tilePanel(this.info);
    else html = this.overviewPanel();
    el.innerHTML = html;
    el.querySelectorAll<HTMLButtonElement>('[data-panel]').forEach((b) =>
      b.addEventListener('click', () => this.onPanelAction(b.dataset.panel!)));
  }

  private unitTable(units: Unit[]): string {
    const s = this.game;
    const rows = units.map((u) => {
      const d = UNITS[u.type];
      const st = unitStats(s, u);
      const items = itemsOf(s, u);
      const boosted = (base: number, v: number) => (v > base ? `<span class="gold">${v}</span>` : String(v || '–'));
      return `<tr><td>${items.length ? '<span class="gold" title="Carries magic">★</span> ' : ''}${d.name}</td>
        <td>${boosted(d.melee, st.melee)}</td><td>${boosted(d.missile, st.missile)}</td><td>${boosted(d.hp, st.hp)}</td><td>${d.move || '–'}</td></tr>
        ${items.map((it) => `<tr><td colspan="5" class="small muted">&nbsp;&nbsp;↳ ${esc(it.name)} (${describeItem(it)})</td></tr>`).join('')}`;
    }).join('');
    return `<table class="units"><tr><th>Unit</th><th>Melee</th><th>Missile</th><th>HP</th><th>Move</th></tr>${rows}</table>`;
  }

  private groundItems(x: number, y: number): string {
    const items = itemsOnTile(this.game, x, y);
    if (!items.length) return '';
    return `<h4>Magic items here</h4>${items.map((it) => `<div><span class="gold">★</span> ${esc(it.name)} <span class="muted small">(${describeItem(it)})</span></div>`).join('')}
      <div class="muted small">A hero with a free hand (weapon, bow or armour) picks these up on arrival or at the start of your turn.</div>`;
  }

  private armyPanel(a: Army): string {
    const s = this.game;
    const t = s.terrain[idx(s, a.x, a.y)];
    const st = settlementAt(s, a.x, a.y);
    const isCap = st && st.id === this.me.capitalId;
    return `
      <h3><span class="banner" style="background:${hex(this.me.color)}"></span>Army of ${esc(this.me.name)}</h3>
      <div class="kv">
        <span>Movement</span><span>${a.moves} / ${maxMoves(a)}</span>
        <span>Longship</span><span>${a.ship ? (t === 'ocean' ? 'Sailing' : 'Carried overland (+1 per tile)') : 'None'}</span>
        <span>Location</span><span>${TERRAIN[t].name}${st ? ` · ${esc(st.name)}` : ''}</span>
        ${a.dest ? `<span>Orders</span><span>March to ${a.dest.x},${a.dest.y}</span>` : ''}
      </div>
      <h4>Warriors (${a.units.length}/8)</h4>
      ${this.unitTable(a.units)}
      ${this.groundItems(a.x, a.y)}
      <div class="actions">
        ${canColonizeHere(s, a) ? `<button data-panel="colonize" title="Turn a swordsman or archer into 3 families">Colonise</button>` : ''}
        ${a.dest ? `<button data-panel="clear">Cancel orders</button>` : ''}
        ${isCap ? `<button data-panel="recruit">Recruit</button>` : ''}
        ${st ? `<button data-panel="site">About ${esc(st.name)}</button>` : ''}
        ${(() => {
          const why = cannotBuildCastle(s, a);
          if (why && /settlement|ocean|land|castle already|Core/i.test(why)) return '';
          return `<button data-panel="castle" ${why ? `disabled title="${esc(why)}"` : `title="Raise a stone keep here. The army spends the rest of the year building it."`}>${icon('castle')}Build castle (${CASTLE_COST})</button>`;
        })()}
      </div>
      <p class="muted small">Left-click a tile to plan a route, then click it again to march.
        Arrow keys or the numpad move one step. Right-click your armies to select them.</p>`;
  }

  private tilePanel(p: Point): string {
    const s = this.game;
    const i = idx(s, p.x, p.y);
    if (!this.me.explored[i]) return `<h3>Unknown lands</h3><p class="muted">No one in your hall has been there.</p>`;
    const t = TERRAIN[s.terrain[i]];
    const st = settlementAt(s, p.x, p.y);
    const visible = visibleSet(s, s.current)[i];
    const foreign = visible ? armiesAt(s, p.x, p.y).filter((a) => a.owner !== s.current) : [];
    let html = '';
    if (st) {
      const e = economy(s, st);
      const owner = st.owner == null ? 'Independent' : s.players[st.owner].name;
      const mine = st.owner === s.current;
      const wall = wallFactor(st);
      html += `
        <h3>${esc(st.name)}</h3>
        <div class="kv">
          <span>Size</span><span>${SIZE_NAMES[e.size]}</span>
          <span>Ruler</span><span>${st.owner != null ? `<span class="banner" style="background:${hex(s.players[st.owner].color)}"></span>` : ''}${esc(owner)}</span>
          <span>Families</span><span>${st.pop} <span class="muted small">(room for ${e.popCap})</span></span>
          <span>Land</span><span><span class="gold">${e.food} food</span> · <span style="color:#e09a7a">${e.goods} goods</span></span>
          <span>Storehouse</span><span>${st.treasury} / ${e.storeCap}</span>
          ${mine ? `<span>Taxes</span><span class="gold">+${e.income} / year</span>` : ''}
          <span>Walls</span><span>${wall ? `${wall >= 0.3 ? 'Stone' : 'Wooden'} (−${wall * 100}% to hit)` : 'None'}</span>
        </div>
        <h4>Militia</h4>
        <div>${visible || mine ? summarize(st.militia) : '<span class="muted">Not in sight</span>'}
          ${st.sacked ? `<div class="muted small">Scattered after a sack (${st.sacked} more years)</div>` : ''}</div>`;
      if (e.size === 0) html += `<p class="muted small">An empty rune-stone site. Bring a swordsman or archer here to colonise it.</p>`;
      if (st.built.length) html += `<h4>Buildings</h4><div>${st.built.map((b) => BUILDINGS[b].name).join(', ')}</div>`;
      if (mine && e.size > 0 && extendedRules(s)) html += this.buildPanel(st);
    } else {
      const c = castleAt(s, p.x, p.y);
      const lair = lairAt(s, p.x, p.y);
      if (c) html += `<h3><span class="banner" style="background:${hex(s.players[c.owner].color)}"></span>Castle of ${esc(s.players[c.owner].name)}</h3>
        <p class="small">Armies inside fight behind stone walls (−30% to hit). Its tower sees far. Walk into an empty castle to take it.</p>`;
      else if (lair) html += `<h3>${esc(LAIRS[lair.kind].name)}</h3>
        <div class="kv"><span>Guards</span><span>${visible ? summarize(lair.units) : '<span class="muted">Not in sight</span>'}</span>
        <span>Hoard</span><span>Gold${lair.treasure ? ' and something that glitters' : ''}</span></div>
        <p class="muted small">Monsters never leave their lairs. Defeat them to take the hoard.</p>`;
      else html += `<h3>${t.name}</h3>`;
    }
    const river = !!s.rivers[i], road = !!s.roads[i];
    const moveText = s.terrain[i] === 'ocean' ? '1 by longship'
      : road ? '1 (road)' : river ? `${t.cost} + 1 to ford, or 1 by longship` : String(t.cost);
    html += `<h4>Terrain</h4><div class="kv"><span>Type</span><span>${t.name}${river ? ' · river' : ''}${road ? ' · road' : ''}</span>
      <span>Yields</span><span>${t.food + (river ? 1 : 0)} food · ${t.goods} goods</span><span>Move cost</span><span>${moveText}</span></div>`;
    html += this.groundItems(p.x, p.y);
    for (const a of foreign) {
      html += `<h4><span class="banner" style="background:${hex(s.players[a.owner].color)}"></span>${esc(s.players[a.owner].name)}'s army</h4>
        <div>${summarize(a.units)}${a.ship ? ' + longship' : ''}</div>`;
    }
    return html;
  }

  /** Buildings and roads for one of your settlements. */
  private buildPanel(st: Settlement): string {
    const s = this.game, me = this.me;
    const rows = BUILDING_ORDER.filter((id) => !st.built.includes(id)).map((id) => {
      const def = BUILDINGS[id];
      const why = cannotBuild(s, me.id, st, id);
      return `<div class="build-row"><button data-panel="build:${id}:${st.id}" ${why ? `disabled title="${esc(why)}"` : ''}>${def.name} · ${def.cost}</button>
        <span class="small muted">${esc(def.text)}</span></div>`;
    }).join('');
    const others = s.settlements.filter((t) => t.owner === me.id && t.id !== st.id);
    const roads = others.map((t) => {
      const path = planRoad(s, me.id, st.id, t.id);
      if (!path) return '';
      const cost = roadCost(s, path);
      return cost ? `<option value="${t.id}">${esc(t.name)}: ${path.length - 1} leagues, ${cost} gold</option>` : '';
    }).join('');
    return `<h4>Build</h4>${rows || '<div class="muted small">Everything has been built.</div>'}
      ${roads ? `<h4>Roads</h4><div class="build-row"><select id="road-to">${roads}</select><button data-panel="road:${st.id}">Build road</button></div>
        <div class="small muted">Roads cost 1 to move along on any land, and bridge rivers.</div>` : ''}`;
  }

  private overviewPanel(): string {
    const s = this.game, p = this.me;
    const path = PATHS.find((x) => x.id === p.path)!;
    const owned = s.settlements.filter((t) => t.owner === p.id);
    const income = owned.reduce((sum, t) => sum + economy(s, t).income, 0);
    const armies = s.armies.filter((a) => a.owner === p.id);
    return `
      <h3><span class="banner" style="background:${hex(p.color)}"></span>${esc(p.name)}</h3>
      <div class="muted">${path.name} · ${path.title}</div>
      <div class="kv" style="margin-top:8px">
        <span>Gold</span><span class="gold">${p.gold} <span class="small">(+${income}/year)</span></span>
        <span>Settlements</span><span>${owned.length}</span>
        <span>Armies</span><span>${armies.length} (${armies.reduce((n, a) => n + a.units.length, 0)} warriors)</span>
        <span>Volunteers</span><span>${summarize(p.volunteers)}</span>
        <span>Family</span><span>${p.sons} son${p.sons === 1 ? '' : 's'}, ${p.daughters} daughter${p.daughters === 1 ? '' : 's'}</span>
        <span>Honour</span><span>${p.honour} / 100</span>
        <span>Artefacts</span><span>${artefactCount(s, p.id)}</span>
        <span>Quests done</span><span>${p.quest.completed.length}${s.settings.goal === 'short' ? ` / ${s.settings.shortGoal}` : ''} · ✦ ${p.victoryPoints}</span>
      </div>
      ${this.questSummary()}
      ${p.blessings.length ? `<h4>Blessings</h4>${p.blessings.map((b) => `<div class="small">${esc(b.name)}: +1 ${b.yield} on ${b.terrain === 'grass' ? 'grassland' : b.terrain}</div>`).join('')}` : ''}
      <h4>How to play</h4>
      <p class="small">Raid coastal villages from your longship and get away before they recover.
        Burning or sacking may draw volunteers to your capital. Settle empty sites with swordsmen or archers to grow your realm.</p>
      <p class="small muted">Drag to pan, scroll to zoom. <b>N</b> next army · <b>C</b> centre · <b>R</b> recruit · <b>G</b> gods · <b>D</b> diplomacy · <b>Enter</b> end turn.</p>`;
  }

  private questSummary(): string {
    const s = this.game, p = this.me;
    const q = activeQuest(p);
    if (!q) return `<h4>Quest</h4><div class="muted">None. ${availableQuests(p, this.game).length ? 'Open the gods\u2019 tree (G) to choose one.' : ''}</div>`;
    const pr = progress(s, p.id, q.objective);
    const pct = Math.min(100, Math.round((pr.value / Math.max(1, pr.target)) * 100));
    return `<h4>Quest · ${esc(q.god)} ${esc(q.epithet)}</h4>
      <div><b>${esc(q.title)}</b></div>
      <div class="small">${esc(describeObjective(q.objective))}</div>
      <div class="bar"><div style="width:${pct}%"></div></div>
      <div class="small muted">${Math.min(pr.value, pr.target)} / ${pr.target}</div>`;
  }

  private onPanelAction(action: string): void {
    const s = this.game;
    const a = this.selected;
    switch (action) {
      case 'colonize': {
        if (!a) return;
        const msg = colonize(s, a.id);
        if (msg) this.toast(msg);
        if (!armyById(s, a.id)) this.selectedArmyId = null;
        break;
      }
      case 'clear':
        if (a) a.dest = undefined;
        this.pending = null;
        break;
      case 'recruit':
        return this.showRecruit();
      case 'site':
        if (a) { this.info = { x: a.x, y: a.y }; this.selectedArmyId = null; this.pending = null; }
        break;
      case 'castle': {
        if (!a) return;
        const msg = buildCastle(s, a.id);
        if (!msg) sound.play('build');
        this.toast(msg ?? 'Your warriors raise a stone keep.');
        break;
      }
      default: {
        const [kind, x, y] = action.split(':');
        if (kind === 'build') {
          const msg = build(s, s.current, Number(y), x as BuildingId);
          if (!msg) sound.play('build');
          this.toast(msg ?? `The ${BUILDINGS[x as BuildingId].name.toLowerCase()} is built.`);
        } else if (kind === 'road') {
          const to = Number(($('road-to') as HTMLSelectElement | null)?.value ?? 0);
          const msg = buildRoad(s, s.current, Number(x), to);
          if (!msg) sound.play('build');
          this.toast(msg ?? 'The road is laid.');
        }
      }
    }
    this.render();
  }

  private updateHint(): void {
    const el = $('hint');
    if (!this.s || !this.hover) { el.textContent = ''; return; }
    const s = this.s, { x, y } = this.hover;
    const i = idx(s, x, y);
    if (!this.me.explored[i]) { el.textContent = `(${x}, ${y}) Unexplored`; return; }
    const t = s.terrain[i];
    const st = settlementAt(s, x, y);
    const a = this.selected;
    const cost = a ? stepCost(s, a, x, y) : TERRAIN[t].cost;
    el.textContent = `(${x}, ${y}) ${TERRAIN[t].name}${st ? ` · ${st.name}` : ''}${a && isFinite(cost) ? ` · move cost ${cost}` : ''}`;
  }

  // ─── Dialogs ───────────────────────────────────────────────────────────

  private modal(html: string, buttons: ModalButton[], opts: { opaque?: boolean } = {}): HTMLElement {
    const backdrop = $('modal-backdrop');
    const box = $('modal');
    backdrop.classList.remove('hidden');
    backdrop.style.background = opts.opaque ? '#0a0f15' : '';
    box.innerHTML = `${html}<div class="buttons"></div>`;
    const bar = box.querySelector('.buttons')!;
    for (const b of buttons) {
      const btn = document.createElement('button');
      btn.textContent = b.label;
      if (b.cls) btn.className = b.cls;
      if (b.disabled) btn.disabled = true;
      if (b.label === 'Cancel' || b.label === 'Close') btn.dataset.cancel = '1';
      btn.addEventListener('click', async () => {
        const keep = (await b.onClick?.()) === false;
        if (!keep && box.contains(btn)) this.closeModal();
      });
      bar.appendChild(btn);
    }
    this.modalOpen = true;
    return box;
  }

  private closeModal(): void {
    $('modal-backdrop').classList.add('hidden');
    $('modal').innerHTML = '';
    this.modalOpen = false;
  }

  private toast(msg: string): void {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => el.classList.remove('show'), 3200);
  }

  showTitle(): void {
    const inGame = !!this.s && !this.s.over;
    if (!this.s) for (const id of ['topbar', 'panel', 'bottombar']) $(id).classList.add('hidden');
    const box = this.modal(`
      <div class="title-screen">
        <div class="rune">ᚱ</div>
        <h1>OATHBOUND</h1>
        <div class="muted">A saga of chieftains and gods</div>
        <div class="menu">
          ${inGame ? `<button data-t="resume" class="primary">${icon('next')}Resume</button>` : ''}
          <button data-t="new" ${inGame ? '' : 'class="primary"'}>${icon('ship')}New game</button>
          <button data-t="continue">${icon('scroll')}Continue (autosave)</button>
          <button data-t="load">${icon('load')}Load game</button>
          <button data-t="import">${icon('save')}Import save file…</button>
          <button data-t="sound">${icon('sound')}Sound…</button>
        </div>
        <div class="disclaimer">Inspired by <i>Hammer of the Gods</i> (1994) · Not affiliated with it or its makers</div>
      </div>`, [], { opaque: !inGame });
    const on = (t: string, fn: () => void) => box.querySelector(`[data-t="${t}"]`)?.addEventListener('click', fn);
    on('resume', () => this.closeModal());
    on('new', () => this.showNewGame());
    on('continue', async () => {
      try {
        const s = await loadGame(AUTOSAVE);
        if (s) this.startGame(s, false);
        else this.toast('No autosave yet.');
      } catch (err) {
        this.toast(String((err as Error).message ?? err));
      }
    });
    on('load', () => void this.showSaves('load'));
    on('import', () => $<HTMLInputElement>('import-file').click());
    on('sound', () => this.showSoundSettings());
    if (!inGame) sound.setMood('title');
  }

  private showSoundSettings(): void {
    const st = sound.settings;
    const box = this.modal(`
      <h2>Sound</h2>
      <div class="form">
        <label>Music</label><input id="vol-music" type="range" min="0" max="1" step="0.05" value="${st.music}" />
        <label>Effects</label><input id="vol-sfx" type="range" min="0" max="1" step="0.05" value="${st.sfx}" />
        <label>Mute all</label><input id="vol-mute" type="checkbox" ${st.muted ? 'checked' : ''} />
      </div>
      <p class="muted small">All music and sound are made live by your browser. Press <b>M</b> at any time to mute or unmute.</p>`,
    [{ label: 'Close', cls: 'primary', onClick: () => { this.showTitle(); return false; } }]);
    const read = () => sound.setVolumes({
      music: Number(box.querySelector<HTMLInputElement>('#vol-music')!.value),
      sfx: Number(box.querySelector<HTMLInputElement>('#vol-sfx')!.value),
      muted: box.querySelector<HTMLInputElement>('#vol-mute')!.checked,
    });
    box.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { read(); sound.play('clash'); }));
  }

  /** The saga intro, told once when a new game begins. */
  private showIntro(s: GameState): void {
    const humans = s.players.filter((p) => p.kind === 'human');
    const lines = [
      `It is the year ${s.year}. The longships are tarred, the oars are new, and the gods are watching.`,
      'In the halls of the North four chieftains drink to the same dream: that skalds will sing of them when the world is burnt and born again.',
      ...humans.map((p) => {
        const path = PATHS.find((x) => x.id === p.path)!;
        return `${p.name} of the ${path.name}, ${path.title.toLowerCase()}, has sworn an oath at the high seat.`;
      }),
      'Raid, trade, build and bargain. Win the favour of the gods, one quest at a time, and you may yet be named the Chosen of the Gods.',
    ];
    this.modal(`
      <div class="saga-intro">
        <div class="rune-row">ᛟ ᚨ ᚦ ᛒ ᛟ ᚢ ᚾ ᛞ</div>
        <h1>The Saga Begins</h1>
        ${lines.map((l, i) => `<p style="animation-delay:${0.4 + i * 1.1}s">${esc(l)}</p>`).join('')}
      </div>`,
    [{ label: 'Raise the sail', cls: 'primary', onClick: () => { this.startGame(s); return false; } }],
    { opaque: true });
    sound.setMood('title');
    sound.play('horn');
  }

  private showNewGame(): void {
    const box = this.modal(`
      <h2>New game</h2>
      <div class="form">
        <label>World</label>
        <select id="ng-size">${(Object.keys(MAP_SIZES) as MapSize[]).map((k) =>
          `<option value="${k}" ${k === 'normal' ? 'selected' : ''}>${k[0].toUpperCase() + k.slice(1)} (${MAP_SIZES[k].width}×${MAP_SIZES[k].height})</option>`).join('')}
        </select>
        <label>Human players</label>
        <select id="ng-humans">${[1, 2, 3, 4].map((n) => `<option value="${n}">${n}${n > 1 ? ' (hot-seat)' : ''}</option>`).join('')}</select>
        ${PATHS.map((p, i) => `
          <label><span class="banner" style="background:${hex(p.color)}"></span>${p.name}</label>
          <input id="ng-name-${i}" maxlength="16" value="${DEFAULT_NAMES[i]}" />`).join('')}
        <label>Victory</label>
        <select id="ng-goal">
          <option value="saga">Saga: complete your Path\u2019s final quest</option>
          <option value="short">Short: complete any 10 quests</option>
        </select>
        <label>Difficulty</label>
        <select id="ng-diff">${(Object.keys(DIFFICULTIES) as Difficulty[]).map((k) =>
          `<option value="${k}" ${k === 'normal' ? 'selected' : ''} title="${DIFFICULTIES[k].blurb}">${DIFFICULTIES[k].name}: ${DIFFICULTIES[k].blurb}</option>`).join('')}
        </select>
        <label>Rules</label>
        <select id="ng-rules">
          <option value="extended" selected>Extended: settlement buildings, roads, castles, monster lairs</option>
          <option value="core">Core: the lean game of raiding, settling and quests</option>
        </select>
        <label>Seed</label>
        <input id="ng-seed" value="${randomSeed()}" title="The same seed always creates the same world" />
      </div>
      <p class="muted small">Players beyond the human count are computer chieftains.</p>`,
    [
      { label: 'Cancel', onClick: () => this.showTitle() },
      {
        label: 'Begin the saga', cls: 'primary',
        onClick: () => {
          const val = (id: string) => box.querySelector<HTMLInputElement>(`#${id}`)!.value;
          const seed = Number.parseInt(val('ng-seed'), 10);
          this.showIntro(newGame({
            mapSize: val('ng-size') as MapSize,
            humans: Number(val('ng-humans')),
            seed: Number.isFinite(seed) ? seed : randomSeed(),
            names: PATHS.map((_, i) => val(`ng-name-${i}`)),
            goal: val('ng-goal') as 'saga' | 'short',
            shortGoal: 10,
            difficulty: val('ng-diff') as Difficulty,
            rules: val('ng-rules') as Rules,
          }));
        },
      },
    ]);
  }

  private showHandoff(): void {
    const s = this.game, p = this.me;
    this.modal(`
      <div class="title-screen">
        <div class="rune" style="color:${hex(p.color)}">ᚱ</div>
        <h2>${esc(p.name)}, the year ${s.year} begins</h2>
        <p class="muted">Pass the keyboard to ${esc(p.name)}.</p>
      </div>`,
    [{ label: 'Take my turn', cls: 'primary', onClick: () => { this.showReports(); return false; } }],
    { opaque: true });
  }

  private showReports(): void {
    const s = this.game;
    const msgs = s.reports[s.current] ?? [];
    s.reports[s.current] = [];
    const next = () => {
      // Messengers waiting for an answer come first.
      if (s.diplomacy.proposals.some((x) => x.to === s.current)) { this.showProposal(); return false; }
      // Phase 2 of a turn: pick a quest if none is active.
      const p = this.me;
      if (!activeQuest(p) && availableQuests(p, this.game).length) { this.showGods(); return false; }
      return true;
    };
    if (!msgs.length) { if (next()) this.closeModal(); return; }
    const questDone = this.me.quest.justCompleted.length > 0;
    this.modal(`${questDone ? eventScene('quest', hex(this.me.color)) : ''}<h2>News from the year ${s.year}</h2><ul>${msgs.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`,
      [{ label: 'Close', cls: 'primary', onClick: next }]);
  }

  private confirmAttack(armyId: number, x: number, y: number): void {
    const s = this.game;
    const a = armyById(s, armyId);
    if (!a) return;
    const d = defendersAt(s, a.owner, x, y);
    const target = targetNameAt(s, a.owner, x, y);
    const wall = d.wall;
    sound.play('horn');
    this.modal(`
      <h2>Attack ${esc(target)}?</h2>
      <div class="kv">
        <span>Your warriors</span><span>${summarize(a.units)}</span>
        <span>Defenders</span><span>${summarize(d.units)}</span>
        ${wall ? `<span>Walls</span><span>${wall >= 0.3 ? 'Stone' : 'Wooden'}: your arrows hit ${wall * 100}% less often</span>` : ''}
      </div>
      ${d.settlement?.owner != null ? `<p class="muted small">This settlement belongs to ${esc(s.players[d.settlement.owner].name)}.</p>` : ''}
      ${[...new Set([d.settlement?.owner ?? null, ...d.armies.map((o) => o.owner)])]
        .map((o) => attackWarning(s, a.owner, o, o === d.settlement?.owner ? 'settlement' : 'army'))
        .filter(Boolean).map((w) => `<p class="warn">⚠ ${esc(w)}</p>`).join('')}`,
    [
      { label: 'Cancel', onClick: () => { a.dest = undefined; this.render(); } },
      { label: 'Auto-resolve', onClick: () => { this.resolveAttack(armyId, x, y); return false; } },
      { label: 'Fight!', cls: 'primary', onClick: () => { void this.fight(armyId, x, y); return false; } },
    ]);
  }

  /** Fight the battle on the tactical screen. */
  private async fight(armyId: number, x: number, y: number): Promise<void> {
    const s = this.game;
    const a = armyById(s, armyId);
    if (!a) return;
    const d = defendersAt(s, a.owner, x, y);
    const defOwner = d.armies[0]?.owner ?? d.settlement?.owner ?? null;
    const b = prepareBattle(s, armyId, x, y, 0);
    this.closeModal();
    this.modalOpen = true; // block map input while the battle screen is up
    sound.setMood('battle');
    const result = await this.battleScreen.run(s, b, {
      attackerName: this.me.name,
      attackerColor: this.me.color,
      defenderName: targetNameAt(s, a.owner, x, y),
      defenderColor: d.lair ? 0x7a2a22 : defOwner != null ? s.players[defOwner].color : 0xd8d2c4,
    });
    this.modalOpen = false;
    sound.setMood('map');
    this.showBattleOutcome(armyId, finishAttack(s, armyId, x, y, result));
  }

  private resolveAttack(armyId: number, x: number, y: number): void {
    this.showBattleOutcome(armyId, attack(this.game, armyId, x, y));
  }

  private showBattleOutcome(armyId: number, out: ReturnType<typeof attack>): void {
    const s = this.game;
    this.render();
    const b = out.battle;
    sound.play(out.won ? 'victory' : 'defeat');
    const html = `
      ${eventScene(out.won ? (out.lairCleared ? 'lair' : 'victory') : 'defeat', hex(this.me.color))}
      <h2>${out.won ? 'Victory!' : 'Defeat'}</h2>
      <p>${out.won ? `${esc(capFirst(out.targetName))} has fallen after ${b.rounds} round${b.rounds === 1 ? '' : 's'} of slaughter.` : `Your warriors could not overcome ${esc(out.targetName)}.`}</p>
      <div class="kv">
        <span>You lost</span><span>${summarize(b.attackerLosses)}</span>
        <span>They lost</span><span>${summarize(b.defenderLosses)}</span>
      </div>
      ${!out.won && armyById(s, armyId) ? '<p class="muted small">The survivors fall back to where they attacked from.</p>' : ''}
      ${!armyById(s, armyId) ? '<p class="muted small">None of your warriors survived. May the Valkyries find them.</p>' : ''}`;
    if (out.won && out.settlementId != null) {
      const sid = out.settlementId;
      this.modal(html, [{ label: 'Enter the settlement', cls: 'primary', onClick: () => { this.showVictoryChoice(armyId, sid); return false; } }]);
    } else {
      if (!armyById(s, armyId)) this.selectedArmyId = null;
      this.modal(html, [{ label: 'Close', cls: 'primary', onClick: () => this.render() }]);
    }
  }

  private showVictoryChoice(armyId: number, settlementId: number): void {
    const s = this.game;
    const a = armyById(s, armyId)!;
    const st = settlementById(s, settlementId)!;
    const box = this.modal(`
      <h2>${esc(st.name)} is at your mercy</h2>
      <p class="muted">${st.pop} families · storehouse holds ${st.treasury} gold</p>
      <div class="choices">
        ${(Object.keys(VICTORY_INFO) as VictoryChoice[]).map((c) => {
          const info = VICTORY_INFO[c];
          const disabled = c === 'settle' && !canColonize(a);
          return `<button class="choice" data-choice="${c}" ${disabled ? 'disabled' : ''}>
            <b>${info.label}</b> · ~${Math.floor(st.treasury * info.loot)} gold<br>
            <span class="small">${info.text}${disabled ? ' (Needs a swordsman or archer.)' : ''}</span></button>`;
        }).join('')}
      </div>`, []);
    box.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const msg = applyVictory(s, armyId, settlementId, btn.dataset.choice as VictoryChoice);
        sound.play(btn.dataset.choice === 'settle' ? 'build' : 'coins');
        if (!armyById(s, armyId)) this.selectedArmyId = null;
        this.render();
        this.modal(`${eventScene(btn.dataset.choice as VictoryChoice, hex(this.me.color))}<h2>${esc(st.name)}</h2><p>${esc(msg)}</p>`, [{ label: 'Close', cls: 'primary' }]);
      }));
  }

  private showRecruit(): void {
    if (!this.s || (this.modalOpen && !$('modal').querySelector('[data-recruit]'))) return;
    const s = this.s, p = this.me;
    const cap = settlementById(s, p.capitalId);
    if (!cap) return this.toast('You have no capital to recruit in.');
    const rows = recruitableFor(s, p.id).map((t) => {
      const d = UNITS[t];
      const avail = p.volunteers[t] ?? 0;
      return `<div class="recruit-row">
        <div><b>${d.name}</b> <span class="muted small">melee ${d.melee} · missile ${d.missile || '–'} · hp ${d.hp} · move ${d.move}</span><br>
          <span class="small">${avail} waiting</span></div>
        <span class="gold">${d.cost} ⛁</span>
        <button data-recruit="${t}" ${avail <= 0 || p.gold < d.cost ? 'disabled' : ''}>Hire</button></div>`;
    }).join('');
    const crewWithoutShip = armiesAt(s, cap.x, cap.y).some((a) => a.owner === p.id && !a.ship);
    const box = this.modal(`
      <h2>Recruit in ${esc(cap.name)}</h2>
      <p class="muted small">Volunteers gather in your capital each year; raids and glory draw more.
        New warriors make the army they join wait until next year.</p>
      ${rows}
      <div class="recruit-row">
        <div><b>Longship</b><br><span class="small muted">${crewWithoutShip ? 'For an army without a ship in the capital' : 'Needs an army without a ship in the capital'}</span></div>
        <span class="gold">${SHIP_COST} ⛁</span>
        <button data-recruit="ship" ${!crewWithoutShip || p.gold < SHIP_COST ? 'disabled' : ''}>Build</button></div>
      <p>Treasury: <span class="gold">${p.gold} ⛁</span></p>`,
    [{ label: 'Close', cls: 'primary' }]);
    box.querySelectorAll<HTMLButtonElement>('[data-recruit]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const t = btn.dataset.recruit!;
        const err = t === 'ship' ? buyShip(s, p.id) : recruit(s, p.id, t as UnitType);
        if (!err) sound.play(t === 'ship' ? 'build' : 'coins');
        if (err) this.toast(err);
        this.render();
        this.closeModal();
        this.showRecruit();
      }));
  }

  private async showSaves(mode: 'save' | 'load'): Promise<void> {
    let saves: Awaited<ReturnType<typeof listSaves>> = [];
    try {
      saves = await listSaves();
    } catch (err) {
      this.toast('Saves are unavailable in this browser (private mode?).');
    }
    const canSave = mode === 'save' && !!this.s;
    const defName = this.s ? `${this.me.name} ${this.s.year}` : '';
    const box = this.modal(`
      <h2>${mode === 'save' ? 'Save game' : 'Load game'}</h2>
      ${canSave ? `<div style="display:flex;gap:8px"><input id="save-name" style="flex:1" maxlength="40" value="${esc(defName)}" />
        <button id="save-go" class="primary">Save</button></div>` : ''}
      <table class="saves">
        ${saves.length ? saves.map((m) => `<tr>
          <td><b>${esc(m.name)}</b><br><span class="muted small">${esc(m.player)} · year ${m.year} · ${new Date(m.savedAt).toLocaleString()}</span></td>
          <td><button data-load="${esc(m.name)}">Load</button>
            <button data-export="${esc(m.name)}" title="Download as a file">Export</button>
            <button data-del="${esc(m.name)}" class="danger">Delete</button></td></tr>`).join('')
        : '<tr><td class="muted">No saved games yet.</td></tr>'}
      </table>`,
    [
      { label: 'Import file…', onClick: () => { $<HTMLInputElement>('import-file').click(); } },
      { label: 'Close', cls: 'primary', onClick: () => { if (!this.s) this.showTitle(); } },
    ]);
    box.querySelector('#save-go')?.addEventListener('click', async () => {
      const name = box.querySelector<HTMLInputElement>('#save-name')!.value.trim() || defName;
      try {
        await saveGame(name, this.game);
        this.toast(`Saved “${name}”.`);
        this.closeModal();
      } catch (err) {
        this.toast(`Save failed: ${(err as Error).message}`);
      }
    });
    box.querySelectorAll<HTMLButtonElement>('[data-load]').forEach((b) => b.addEventListener('click', async () => {
      try {
        const s = await loadGame(b.dataset.load!);
        if (s) this.startGame(s, false);
      } catch (err) {
        this.toast((err as Error).message);
      }
    }));
    box.querySelectorAll<HTMLButtonElement>('[data-export]').forEach((b) => b.addEventListener('click', async () => {
      const s = await loadGame(b.dataset.export!);
      if (s) exportToFile(b.dataset.export!, s);
    }));
    box.querySelectorAll<HTMLButtonElement>('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      if (b.textContent !== 'Sure?') { b.textContent = 'Sure?'; return; }
      await deleteSave(b.dataset.del!);
      this.closeModal();
      void this.showSaves(mode);
    }));
  }

  private async onImport(e: Event): Promise<void> {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      this.startGame(await importFromFile(file), false);
      this.toast(`Imported ${file.name}.`);
    } catch (err) {
      this.toast(`Import failed: ${(err as Error).message}`);
    }
  }

  /** The gods' tree: Odin at the crown, the minor gods at the roots. */
  private showGods(selectedId?: string): void {
    if (!this.s) return;
    const s = this.s, p = this.me;
    const quests = questsForPath(p, this.game);
    if (!quests.length) return this.toast('No god of your Path will speak with you yet.');
    const active = activeQuest(p);
    const sel: QuestDef = QUEST_BY_ID.get(selectedId ?? '') ?? active ?? availableQuests(p, this.game)[0] ?? quests[0];
    const tiers = [...new Set(quests.map((q) => q.tier))].sort((a, b) => b - a);
    const node = (q: QuestDef) => {
      const st = questStatus(p, q);
      return `<button class="god ${st} ${q.id === sel.id ? 'sel' : ''} ${q.final ? 'final' : ''}" data-god="${q.id}" title="${esc(q.god)} ${esc(q.epithet)}">
        ${godEmblem(q.god)}<span class="gname">${esc(q.god)}</span><span class="gmark">${st === 'completed' ? '✓' : st === 'active' ? '◆' : ''}</span></button>`;
    };
    const status = questStatus(p, sel);
    const pr = progress(s, p.id, sel.objective);
    const needs = sel.requires.map((id) => QUEST_BY_ID.get(id)!.god).join(sel.requireAll ? ' and ' : ' or ');
    const pathInfo = PATHS.find((x) => x.id === p.path)!;
    let action = '';
    if (status === 'available' && !active) action = '<button data-q="choose" class="primary">Accept this quest</button>';
    if (status === 'active' && sel.objective.type === 'stat' && sel.objective.stat === 'daughtersGiven')
      action = `<button data-q="daughter" class="primary" ${p.daughters ? '' : 'disabled'}>Send a daughter (${p.daughters} at home)</button>`;
    if (status === 'active' && sel.objective.type === 'stat' && sel.objective.stat === 'offerings')
      action = `<button data-q="offer" class="primary" ${p.gold && pr.value < pr.target ? '' : 'disabled'}>Offer ${Math.min(p.gold, Math.max(0, pr.target - pr.value))} gold</button>`;

    const box = this.modal(`
      <h2 class="gods-title">The gods of the ${pathInfo.name} <span class="muted small">· ${pathInfo.title}</span></h2>
      <div class="tree" style="--path:${hex(pathInfo.color)}">${worldTreeSvg()}${tiers.map((t) => `<div class="tier">${quests.filter((q) => q.tier === t).map(node).join('')}</div>`).join('')}</div>
      <div class="quest-detail">
        <div class="god-seal ${status}">${godEmblem(sel.god, 'emblem big')}</div>
        <h3>${esc(sel.god)} <span class="muted">${esc(sel.epithet)}</span> · <i>${esc(sel.title)}</i></h3>
        <p>${esc(sel.text)}</p>
        <div class="kv">
          <span>Task</span><span>${esc(describeObjective(sel.objective))}</span>
          ${status === 'active' ? `<span>Progress</span><span>${Math.min(pr.value, pr.target)} / ${pr.target}</span>` : ''}
          <span>Gifts</span><span>${sel.final ? 'Victory: you are named the Chosen of the Gods' : esc(sel.rewards.map(describeReward).join('; '))}</span>
          <span>Glory</span><span>✦ ${victoryPointsFor(sel)}</span>
          ${status === 'locked' ? `<span>Requires</span><span>${esc(needs)}</span>` : ''}
          ${status === 'completed' ? '<span>Status</span><span class="good">Completed</span>' : ''}
        </div>
        ${status === 'available' && active ? `<p class="muted small">Finish your quest for ${esc(active.god)} first.</p>` : ''}
        <p class="muted small">Quests are judged at the end of your turn. Only one quest may be undertaken at a time.</p>
        <div class="buttons" style="justify-content:flex-start">${action}</div>
      </div>`,
    [{ label: 'Close', cls: active ? 'primary' : '' }]);
    box.querySelectorAll<HTMLButtonElement>('[data-god]').forEach((b) =>
      b.addEventListener('click', () => this.showGods(b.dataset.god)));
    box.querySelector('[data-q="choose"]')?.addEventListener('click', () => {
      const err = chooseQuest(s, p.id, sel.id);
      if (err) this.toast(err);
      else this.toast(`You swear an oath to ${sel.god}.`);
      this.render();
      this.showGods(sel.id);
    });
    box.querySelector('[data-q="daughter"]')?.addEventListener('click', () => {
      const err = giveDaughter(s, p.id);
      this.toast(err ?? `Your daughter sails to ${sel.god}\u2019s hall. The bargain will be judged at the end of the turn.`);
      this.render();
      this.showGods(sel.id);
    });
    box.querySelector('[data-q="offer"]')?.addEventListener('click', () => {
      const err = makeOffering(s, p.id);
      this.toast(err ?? 'The silver is laid on the altar stone.');
      this.render();
      this.showGods(sel.id);
    });
  }

  private showProposal(): void {
    const s = this.game;
    const p = s.diplomacy.proposals.find((x) => x.to === s.current);
    if (!p) return this.showReports();
    const from = s.players[p.from];
    const what = p.kind === 'peace'
      ? `offers <b>peace</b>${p.hostage ? ', and sends a son as hostage to guarantee it' : ''}.`
      : `proposes <b>${TRADE_NAMES[tradeLevel(s, p.from, p.to) + 1].toLowerCase()} trade</b> between your peoples.`;
    this.modal(`
      <h2>A messenger from ${esc(from.name)}</h2>
      <p><span class="banner" style="background:${hex(from.color)}"></span>${esc(from.name)} ${what}</p>
      <p class="muted small">Their honour: ${from.honour} / 100.</p>`,
    [
      { label: 'Refuse', onClick: () => { answerProposal(s, p.id, false); this.render(); this.showReports(); return false; } },
      { label: 'Accept', cls: 'primary', onClick: () => { answerProposal(s, p.id, true); this.render(); this.showReports(); return false; } },
    ]);
  }

  /** Relations with every other chieftain, and the actions of diplomacy. */
  private showDiplomacy(focus?: number): void {
    if (!this.s) return;
    const s = this.s, me = this.me;
    const others = s.players.filter((o) => o.id !== me.id && o.alive);
    if (!others.length) return this.toast('There is no one left to talk to.');
    const sel = s.players[focus ?? others[0].id];
    const rel = relation(s, me.id, sel.id);
    const lvl = tradeLevel(s, me.id, sel.id);
    const att = s.diplomacy.attitude[sel.id][me.id];
    const all = s.players.filter((o) => o.alive);
    const bar = (v: number, max: number, color: string) =>
      `<div class="bar"><div style="width:${Math.round((100 * v) / Math.max(1, max))}%;background:${color}"></div></div>`;
    const stat = (f: (id: number) => number, label: string) => {
      const max = Math.max(...all.map((o) => f(o.id)));
      return `<tr><td class="muted small">${label}</td>${all.map((o) => `<td>${bar(f(o.id), max, hex(o.color))}</td>`).join('')}</tr>`;
    };
    const relLabel = { war: '<span class="bad">War</span>', neutral: 'Neutral', peace: '<span class="good">Peace</span>' };
    const box = this.modal(`
      <h2>Diplomacy</h2>
      <table class="dip-table">
        <tr><th></th>${all.map((o) => `<th><span class="banner" style="background:${hex(o.color)}"></span>${esc(o.name)}</th>`).join('')}</tr>
        ${stat((id) => s.players[id].gold, 'Gold')}
        ${stat((id) => s.players[id].victoryPoints, 'Glory')}
        ${stat((id) => s.settlements.filter((t) => t.owner === id).length, 'Settlements')}
        ${stat((id) => strength(s, id), 'Army')}
        ${stat((id) => s.players[id].honour, 'Honour')}
      </table>
      <div class="tabs">${others.map((o) => `<button data-who="${o.id}" class="${o.id === sel.id ? 'primary' : ''}">
        <span class="banner" style="background:${hex(o.color)}"></span>${esc(o.name)}</button>`).join('')}</div>
      <div class="kv">
        <span>Relation</span><span>${relLabel[rel]}</span>
        <span>Trade</span><span>${TRADE_NAMES[lvl]}${lvl ? ` (+${Math.round(TRADE_MULT[lvl] * 100)}% of joint taxes each year)` : ''}</span>
        <span>Their honour</span><span>${sel.honour} / 100</span>
        ${sel.kind === 'ai' ? `<span>They feel</span><span>${att > 40 ? 'friendly' : att > 10 ? 'warm' : att > -10 ? 'indifferent' : att > -40 ? 'hostile' : 'hateful'} towards you</span>` : ''}
        <span>Hostages</span><span>${[
          holdsHostage(s, me.id, sel.id) ? `you hold a son of ${esc(sel.name)}` : '',
          holdsHostage(s, sel.id, me.id) ? `${esc(sel.name)} holds your son` : '',
        ].filter(Boolean).join('; ') || 'none'}</span>
        <span>Your family</span><span>${me.sons} son${me.sons === 1 ? '' : 's'}, ${me.daughters} daughter${me.daughters === 1 ? '' : 's'} at home</span>
      </div>
      <div class="dip-actions">
        ${rel !== 'peace' ? `<button data-d="peace">Offer peace</button>` : ''}
        ${rel !== 'peace' && me.sons > 0 ? `<button data-d="peace-hostage" title="Your son lives in their hall as a guarantee">Offer peace + son as hostage</button>` : ''}
        ${lvl < maxTrade(s, me.id, sel.id) ? `<button data-d="trade">Propose ${TRADE_NAMES[lvl + 1].toLowerCase()} trade</button>` : ''}
        <span class="gift"><input id="gift-gold" type="number" min="1" max="${me.gold}" value="${Math.min(50, me.gold)}" /><button data-d="gold">Send gold</button></span>
        ${me.daughters > 0 ? `<button data-d="daughter" title="Brings them a dowry of 10% of your gold, paid by her mother's kin">Give a daughter in marriage</button>` : ''}
        ${holdsHostage(s, me.id, sel.id) ? `<button data-d="return">Send their son home</button><button data-d="execute" class="danger">Execute their son</button>` : ''}
        ${rel !== 'war' ? `<button data-d="war" class="danger">Declare war${rel === 'peace' ? ' (breaks the peace: honour −15)' : ''}</button>` : ''}
      </div>
      <p class="muted small">Attacking a chieftain's settlement means war. Without declaring it first, that is treachery and costs honour.
        Honour grows each year with every treaty you keep, and draws volunteers to your hall.</p>`,
    [{ label: 'Close', cls: 'primary' }]);

    box.querySelectorAll<HTMLButtonElement>('[data-who]').forEach((b) => b.addEventListener('click', () => this.showDiplomacy(Number(b.dataset.who))));
    const run = (msg: string | null, ok: string) => {
      this.toast(msg ?? ok);
      this.render();
      this.showDiplomacy(sel.id);
    };
    box.querySelectorAll<HTMLButtonElement>('[data-d]').forEach((b) => b.addEventListener('click', () => {
      switch (b.dataset.d) {
        case 'peace': return run(propose(s, me.id, sel.id, 'peace'), '');
        case 'peace-hostage': return run(propose(s, me.id, sel.id, 'peace', true), '');
        case 'trade': return run(propose(s, me.id, sel.id, 'trade'), '');
        case 'gold': return run(giftGold(s, me.id, sel.id, Number(box.querySelector<HTMLInputElement>('#gift-gold')!.value)), 'Your gift is on its way.');
        case 'daughter': return run(giftDaughter(s, me.id, sel.id), `Your daughter sails to ${sel.name}\u2019s hall.`);
        case 'return': return run(returnHostage(s, me.id, sel.id), 'The boy is sent home.');
        case 'execute':
          if (b.textContent !== 'Are you sure?') { b.textContent = 'Are you sure?'; return; }
          return run(executeHostage(s, me.id, sel.id), 'It is done.');
        case 'war':
          if (!b.textContent?.startsWith('Are you sure')) { b.textContent = 'Are you sure? Click again'; return; }
          return run(declareWar(s, me.id, sel.id), `You are at war with ${sel.name}.`);
      }
    }));
  }

  private showGameOver(): void {
    const s = this.game;
    const w = s.winner != null ? s.players[s.winner] : null;
    this.modal(`
      <div class="title-screen">
        ${eventScene(w ? 'victory' : 'defeat', w ? hex(w.color) : '#888')}
        <h2>${w ? `${esc(w.name)} is victorious` : 'The saga ends'}</h2>
        <p>${esc(s.winReason ?? (w ? `The skalds will sing of ${w.name}.` : 'No human chieftain remains.'))}</p>
      </div>`,
    [{ label: 'Main menu', cls: 'primary', onClick: () => { this.s = null; this.showTitle(); } }], { opaque: true });
  }
}
