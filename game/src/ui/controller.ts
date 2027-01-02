// Connects player input, the core rules and the view.
// UI is plain HTML/CSS: panels and dialogs are rebuilt from the state when it changes.

import { prefs, savePrefs } from './prefs';
import { WorldMap } from './worldMap';
import { lang, LANGS, setLang, t, translate, type Lang } from '../i18n/i18n';
import { pick, sometimes, VICTORY_QUIPS, DEFEAT_QUIPS, RAID_QUIPS, SACK_QUIPS, BURN_QUIPS, SETTLE_QUIPS, SAYINGS, NO_ROUTE, NO_MOVES } from '../content/humor';
import { godEmblem, shieldSvg, worldTreeSvg, shipPic } from './art';
import { icon, type IconName } from './icons';
import { itemPic } from './itemArt';
import { eventScene, newsScene, PEACE_NEWS, WAR_NEWS, type SceneKind } from './scenes';
import { figureImg } from './figureIcons';
import { logoSvg } from './logo';
import { PATH_LORE } from '../content/lore';
import { allMods, BASE, CLASSIC_ID, modById, modOf, tableOf, useMod } from '../core/mods';
import { RACE_OF_PATH, type Race } from '../render/figures';

/** Independent folk in battle: homespun ochre, so they read as people and not as ghosts. */
const INDEPENDENT_COLOR = 0xb08a52;
import { named, newsHtml, peopleOf } from './newsView';
import { readReport } from '../core/news';
import { applyTheme, dividerSvg } from './ornaments';
import { portrait } from './portraits';
import { breath, isPhone, isTouch, isUpright } from '../touch';
import { tip } from './tooltip';
import { sayingFor } from '../content/sayings';
import { GOSSIP } from '../content/tasks';
import { answerRiddle, cannotFeast, FEAST_COST, giveTreasure, riddleNow, throwFeast, treasuresOf } from '../core/tasks';
import { FILM, PAINTINGS, paintingUrl, playOpening, storyboard, setTitleScene, titleScene, wakeTitleScene } from './opening';
import {
  applyVictory, attack, backAboard, buyShip, joinInto, canColonize, canColonizeHere, colonize, defendersAt, endTurn, endingTurn, moveArmy,
  finishAttack, STANDS, type Stand, gloryDraw, incomeOf, joinAll, prepareBattle, recruit, recruitableFor, splitAll, splitArmy, targetNameAt, VICTORY_INFO, victoryChoices, type VictoryChoice,
} from '../core/actions';
import { BattleScreen } from './battleScreen';
import { DIFFICULTIES, TUNABLE, type Tuning } from '../data/difficulty';
import type { Lair, HeroTrait } from '../core/types';
import { RULES, SPECIAL_ABOUT, type SpecialRule } from '../data/rules';
import { IDLE_THREATS } from '../content/threats';
import type { Difficulty, Rules } from '../core/types';
import { aiTurn, warMood, type AiBeat } from '../core/ai';
import { autoResolve, battleResult, type BattleResult } from '../core/battle';
import { gloryFor, SHAME, shameOf, standingOf } from '../core/glory';
import { RIVAL_WORDS, TEMPERS } from '../content/rivals';
import { prepareSally, type SallyBeat } from '../core/castles';
import { sound, SOUND_CREDITS } from '../audio/sound';
import { LICENSE_URL, TRACKS } from '../audio/music';
import {
  BUILDING_ORDER, BUILDINGS, build, buildCastle, buildRoad, CASTLE_LEVELS, castleName, nextCastleStep, cannotBuild, cannotBuildCastle, planRoad, roadCost,
  garrisonOf,
} from '../core/building';
import { beachedAt, leaveShip, shipWorth, takeShip } from '../core/ships';
import { cannotRestore, FORT_COST, inShadow, isShadowLord, onRiver, owesTribute, restoreFort, ruinAt, tributeDue } from '../core/special';
import { isWinter, riversOpen, specialOf } from '../core/season';
import { dateOf, monthOf } from '../core/calendar';
import { tellingOf } from '../content/chains';
import { growing, heroName, learn, stoodOutTale } from '../core/heroes';
import { HERO_TRAITS } from '../content/heroes';
import { beginGuide, guideNow } from '../core/guide';
import { stillOwing } from '../core/special';
import { LAND_QUIET, LAND_RUMOURS } from '../content/lands';
import { regionAt, wildness, type Region } from '../core/regions';
import { waterAt } from '../core/waters';
import { answerRelic, OFFERED, ofSet, relicsOf, SOLD, type RelicChoice } from '../core/relics';
import { RELIC_SETS, RELICS } from '../content/relics';
import { museum, show as toMuseum } from '../save/museum';
import { museumHtml, museumLink, relicCard, relicNote, relicPic, shelves, wholeSet } from './relicView';
import { bookHtml, chapters, landHead } from './bookView';
import { answerMeeting, barred, canSlipAway, sightAt, encounterFoes, type Found, ENCOUNTERS, finishEncounter, prepareEncounter, settleEncounter, slipAway, type EncounterKind, type EncounterOutcome } from '../core/encounters';
import { finishSerpentBattle, prepareSerpentBattle, serpentsFor } from '../core/sea';
import { directionFrom, LAIRS, lairName, lairWoe } from '../core/lairs';
import { answerRoom, answerTale, barredHere, chart, closedDen, danger, denAt, enterDen, finishRoom, foesIn, isDen, leaveDen, openRooms, prepareRoom, roomTale, sendIn, signOf, sleeps, takeHoard, taleHere, visiting, type DenStory, type RoomFought, type RoomTold } from '../core/dens';
import { DEN_MASTERS, WYRM_GOLD } from '../content/dens';
import { denMap } from './denView';
import { CHAIN_STEPS } from '../content/chains';
import { answerEvent, eventGold, eventText } from '../core/events';
import { FIRE_MOUNTAIN } from '../core/fireMountain';
import { ROAMING } from '../core/roaming';
import { EVENTS } from '../content/events';
import {
  aiAccepts, answerProposal, attackWarning, declareWar, executeHostage, giftDaughter, giftGold, holdsHostage, maxTrade, propose,
  lowerTrade, relation, returnHostage, strength, TRADE_MULT, TRADE_NAMES, tradeLevel,
} from '../core/diplomacy';
import { answerDeal, dealProblem, dealScore, itemsOwned, MAP_PARTS, newLand, sendDeal, sendLetter, threatenIdly, threatProblem } from '../core/deals';
import { QUESTS, QUEST_BY_ID, type QuestDef } from '../content/quests';
import { godHome, PEOPLE } from '../content/gods';
import { artefactCount, describeItem, equipItem, itemsOf, itemsOnTile, unequipItem } from '../core/items';
import { secondWay,
  activeQuest, availableQuests, chooseQuest, raisedTask, taskOf, describeReward, giveDaughter, makeOffering,
  extendedRules, missingFor, optionalQuest, progress, questInPlay, questsForPath, questStatus, activeTask, objectiveOf, seeks, taleOf } from '../core/quests';
import { idx, inBounds, neighbors } from '../core/grid';
import { DEFAULT_NAMES, MAP_SIZES, newGame, PATHS, randomSeed } from '../core/newGame';
import { findPath, type PathStep } from '../core/path';
import { economy, FREE_WARRIORS, sharePaid, SIZE_NAMES, wallFactor, wayHome } from '../core/settlement';
import { UNIT_ABOUT } from '../data/unitAbout';
import { traitLines } from './traits';
import { bearers, unitStats } from '../core/items';
import { castOnMap, mapCharms, spellTargets } from '../core/magic';
import { castleTrophies, HIRE_MOST, hiredNow, priceOf } from '../core/actions';
import { allWaiting, drawOf, familiesOf, hallRoom } from '../core/volunteers';
import { linkedTowns } from '../core/links';
import { POWERS } from '../data/powers';
import { SPELLS } from '../data/spells';
import type { Army, BuildingId, Deal, GameState, Item, ItemSlot, MapSize, MapSpell, PathId, Point, SailMode, Settlement, ShipMagic, Term, Unit, UnitType } from '../core/types';
import {
  shipToBoard,
  armiesAt, armyById, besieged, awaitsOrders, canStillMove, exhaust, castleAt, unitMoves, hostileAt, isGreatRiver, lairAt, maxMoves, settlementAt, settlementById, stepCost, visibleSet,
} from '../core/world';
import { TERRAIN } from '../data/terrain';
import { isHero, isLady, ARMY_MAX, nameOf, SHIP_COST, UNITS } from '../data/units';
import { cloud } from '../cloud/cloud';
import type { Choice } from '../cloud/sync';
import { scoreOf } from '../core/score';
import { entriesOf, hall, placeOf, record, tableId, type HallEntry } from '../save/hall';
import type { MapView, ViewState } from '../render/MapView';
import {
  autosave, deleteSave, exportToFile, importFromFile, isAuto, keepStorage, latestAuto, listSaves, loadGame, saveGame,
} from '../save/storage';

interface ModalButton {
  label: string;
  cls?: string;
  disabled?: boolean;
  /** Escape presses it, as it does Cancel and Close. */
  cancel?: boolean;
  /** Return false to keep the dialog open. */
  onClick?: () => void | boolean | Promise<void | boolean>;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const esc = (v: unknown) =>
  String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;
const capFirst = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const newId = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(36)).join('');

/** What a game is called in the menus, the top bar and the list of saves. */
const gameName = (rules: string | undefined, mod?: string): string =>
  rules === 'core' ? 'Classic' : !mod || mod === BASE ? 'Extended' : modById(mod)?.name ?? mod;

/** What the maker of a random world may choose, in hundredths. */
const LAND_SLIDERS = [
  { key: 'ocean', name: 'Sea', min: 30, max: 75, usual: 52 },
  { key: 'forest', name: 'Woods', min: 5, max: 80, usual: 40 },
  { key: 'hills', name: 'Hills and mountains', min: 5, max: 50, usual: 22 },
] as const;

/** How long a saga lasted, in the game's own time and at the table. */
const sagaLength = (turn: number): string => {
  const y = Math.floor(turn / 12), m = turn % 12, years = `${y} year${y === 1 ? '' : 's'}`, months = `${m} month${m === 1 ? '' : 's'}`;
  return !y ? months : m ? `${years}, ${months}` : years;
};
const playedText = (sec: number): string => {
  const h = Math.floor(sec / 3600), m = Math.max(1, Math.round((sec % 3600) / 60));
  return h ? `${h} h ${m} min of play` : `${m} min of play`;
};
const saveYear = (m: { year: number }) => `year ${m.year}`;
const when = (at: number) => new Date(at).toLocaleString(lang === 'ru' ? 'ru-RU' : undefined);

/** Icons for the common dialog buttons. */
/** Which picture goes with a deed. */
const CHOICE_SCENE: Record<VictoryChoice, SceneKind> = { raid: 'raid', sack: 'sack', burn: 'burn', settle: 'settle', plunder: 'sack' };
const CHOICE_ICON: Record<VictoryChoice, IconName> = { raid: 'gold', sack: 'chest', burn: 'flame', settle: 'settle', plunder: 'chest' };

const BUTTON_ICONS: Record<string, IconName> = {
  'Cancel': 'cross', 'Close': 'cross', 'Auto-resolve': 'auto', 'Fight!': 'sword', 'Enter the settlement': 'hut',
  'Accept': 'done', 'Refuse': 'cross', 'Begin the saga': 'ship', 'Raise the sail': 'ship', 'Take my turn': 'next',
  'Send them in': 'auto', 'Go in': 'flame', 'Come out': 'retreat', 'Back': 'cancel', 'Settle here': 'settle', 'Not now': 'cross', 'Main menu': 'menu', 'Import file…': 'load', 'Hall of fame': 'glory',
};

/** A small icon-and-value chip with a hover tip. */
function chip(name: IconName, value: string, tipText: string, cls = ''): string {
  return `<span class="chip ${cls}" ${tip(tipText)}>${icon(name, 'mi')}<b>${esc(value)}</b></span>`;
}

/** An icon button for the side panel. */
function ibtn(action: string, name: IconName, tipText: string, disabled = false): string {
  return `<button class="ibtn" data-panel="${action}" ${disabled ? 'disabled' : ''} ${tip(tipText)}>${icon(name)}</button>`;
}

function summarize(units: { type: UnitType }[] | Partial<Record<UnitType, number>>, path?: PathId): string {
  const counts: Partial<Record<UnitType, number>> = {};
  if (Array.isArray(units)) for (const u of units) counts[u.type] = (counts[u.type] ?? 0) + 1;
  else Object.assign(counts, units);
  const parts = Object.entries(counts)
    .filter(([, n]) => n)
    .map(([t, n]) => translate(`${n} ${nameOf(t as UnitType, path, n)}`));
  return parts.length ? parts.join(', ') : 'none';
}

const KEY_DIRS: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
  Home: { x: -1, y: -1 }, PageUp: { x: 1, y: -1 }, End: { x: -1, y: 1 }, PageDown: { x: 1, y: 1 },
  '8': { x: 0, y: -1 }, '2': { x: 0, y: 1 }, '4': { x: -1, y: 0 }, '6': { x: 1, y: 0 },
  '7': { x: -1, y: -1 }, '9': { x: 1, y: -1 }, '1': { x: -1, y: 1 }, '3': { x: 1, y: 1 },
};

type RealmTab = 'map' | 'towns' | 'armies' | 'items' | 'news' | 'book';
/** How many months of news are kept to be read again. */
const NEWS_MONTHS = 12;

/** An item's tooltip: what it adds, what its magic does, and whether the gods count it. */
const itemTip = (it: Item): string => `${it.name}|${describeItem(it)}${it.power ? `|${POWERS[it.power].text}` : ''}${it.spell ? `|${SPELLS[it.spell].text}` : ''}${it.artefact ? '|An artefact of the gods' : ''}`;

const shipWord = (x: { sky?: boolean; magic?: ShipMagic }) => (x.sky ? 'flying ship' : x.magic === 'storm' ? 'storm ship' : x.magic === 'river' ? 'river ship' : 'longship');
const SHIP_TIP = (x: { magic?: ShipMagic }) => (x.magic === 'storm' ? 'Storm ship|No storm can harm it' : x.magic === 'river' ? 'River ship|Sails up any stream' : 'Longship');

/** How many more there are behind the line that is being fought. */
const waitingText = (n: number) => (n === 1 ? 'One more waits behind them.' : `${n} more wait behind them.`);
const ourWaiting = (n: number) => (n === 1 ? 'One more of ours stands ready further in.' : `${n} more of ours stand ready further in.`);

/** The same stands, told by those who hold them. */
const OUR_STAND: Record<Stand, string> = {
  ramparts: 'We are back on the ramparts.', outskirts: 'We hold the outer houses again.', plaza: 'The ramparts are lost. We make our stand in the market square!',
  hall: 'The doors of the great hall are barred. There is nowhere further to go!', keep: 'The ramparts are lost. We hold the inner keep!',
  gate: '', cloister: '', mouth: '', den: '', line: 'Our first line is broken. The next steps forward!',
};
const LOST_STAND: Record<Stand, string> = {
  ramparts: 'The ramparts are lost', outskirts: 'The outer houses are lost', plaza: 'The market square is lost', hall: 'The doors of the great hall are broken', keep: 'The stairs of the keep are lost',
  gate: '', cloister: '', mouth: '', den: '', line: 'Our first line is broken',
};

export class Controller {
  private s: GameState | null = null;
  private selectedArmyId: number | null = null;
  private pending: { target: Point; path: PathStep[] } | null = null;
  private routes: Point[][] = [];
  /** Warriors chosen in the selected army (by clicking their cards), to split off or move apart. */
  private picked = new Set<number>();
  /** Whether the ship on land goes with those who march; null until its card is clicked. */
  private shipChoice: boolean | null = null;
  /** Armies told to stand down for the rest of this turn (Space). */
  private skipped = new Set<number>();
  /** Armies told to wait: they come round again after the others (W). */
  private waited: number[] = [];
  private pickedFor: number | null = null;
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
      if (this.s) this.view.mark(this.s, this.viewState());
    };
    // Under a window the map stands still; behind the title or a battle nothing of it is drawn.
    const backdrop = $('modal-backdrop'), battle = $('battle');
    view.pace = () => (!this.s || !battle.classList.contains('hidden') || (!backdrop.classList.contains('hidden') && backdrop.classList.contains('opaque')) ? 'off' : backdrop.classList.contains('hidden') ? 'live' : 'still');
    document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach((btn) =>
      btn.addEventListener('click', () => this.onAction(btn.dataset.action!)));
    window.addEventListener('keydown', (e) => this.onKey(e));
    $('modal-backdrop').addEventListener('click', (e) => { if (this.wayOut && e.target === e.currentTarget) $('modal').querySelector<HTMLElement>('.shut')?.click(); });
    $('import-file').addEventListener('change', (e) => this.onImport(e));
    if (isTouch()) this.bindPhone();
    // How long a saga takes at the table, for the hall of fame.
    window.setInterval(() => { if (this.s && !this.s.over && !document.hidden) this.s.played = (this.s.played ?? 0) + 10; }, 10000);
    this.bindCorner();
    cloud.onChange = () => this.cloudChanged();
    cloud.start();
  }

  // ─── Phones ────────────────────────────────────────────────────────────

  /** Which kinds of panel are folded down to their heading. */
  private folded = { army: true, info: false, overview: true };

  private bindPhone(): void {
    // Phones close pages they do not show, without a word: keep the month's work.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'hidden' || !this.s || this.s.over || (this.modalOpen && !visiting(this.s, this.s.current)) || this.marching || this.battleScreen.running) return;
      autosave(this.s).then(() => cloud.changed(true)).catch((err) => console.warn('Autosave failed', err));
    });
    // Turned round: what was being looked at stays in view.
    this.view.app.renderer.on('resize', () => {
      const at = this.s && (this.selected ?? this.info ?? settlementById(this.s, this.me.capitalId));
      if (at) this.focusOn(at.x, at.y);
    });
  }

  /** Center the map on a tile, in the part of it that a phone's bars and panel leave free. */
  private focusOn(x: number, y: number): void {
    this.view.centerOn(x, y);
    // The panel may be about to change: look again once this step is done.
    if (isPhone()) queueMicrotask(() => { this.measureCover(); this.view.centerOn(x, y); });
  }

  private measureCover(): void {
    const none = { top: 0, right: 0, bottom: 0, left: 0 };
    if (!isPhone()) { this.view.covered = none; return; }
    this.view.lee = 0;
    const top = $('topbar').getBoundingClientRect().bottom, panel = $('panel').getBoundingClientRect();
    this.view.covered = isUpright() ? { ...none, top, bottom: window.innerHeight - panel.top } : { ...none, top, right: window.innerWidth - panel.left };
  }

  /** The handle that folds the panel away, and its heading too. */
  private foldPanel(el: HTMLElement): void {
    const kind = this.selected ? 'army' : this.info ? 'info' : 'overview';
    const set = () => {
      el.classList.toggle('folded', this.folded[kind]);
      el.querySelector('.fold')!.textContent = this.folded[kind] ? '▲' : '▼';
      this.measureCover();
    };
    el.insertAdjacentHTML('afterbegin', `<button class="fold" aria-label="${translate('Details')}"></button>`);
    const flip = () => { this.folded[kind] = !this.folded[kind]; el.scrollTop = 0; set(); };
    el.querySelector('.fold')!.addEventListener('click', flip);
    el.querySelector('.ph h3')?.addEventListener('click', flip);
    set();
  }

  // ─── Accessors ─────────────────────────────────────────────────────────

  private get game(): GameState {
    if (!this.s) throw new Error('No game in progress');
    return this.s;
  }
  /** Whose eyes the game is seen through while the computer plays: a lone player, or whoever is under attack. */
  private seat: number | null = null;
  private get eyes(): number { return this.seat ?? this.game.current; }
  private get me() { return this.game.players[this.eyes]; }
  /** The computer chieftains are taking their turns; `hurry` when the player would rather not watch. */
  private rivals = false;
  private hurry = false;
  /** While an army walks to a fight, the map takes no orders. */
  private marching = false;

  private get selected(): Army | undefined {
    const a = armyById(this.game, this.selectedArmyId);
    return a && a.owner === this.game.current ? a : undefined;
  }

  // ─── Game lifecycle ────────────────────────────────────────────────────

  private startGame(s: GameState, announce = true): void {
    useMod(modOf(s.settings));
    this.s = s;
    s.gameId ??= newId();
    void keepStorage();
    sound.setMood('map', (s.players.find((p) => p.kind === 'human') ?? this.me).path, this.seasonCue());
    this.view.setState(s);
    this.selectedArmyId = null;
    this.pending = null;
    this.info = null;
    for (const id of ['topbar', 'panel', 'bottombar']) $(id).classList.remove('hidden');
    this.closeModal();
    // If the computer leads the first Path, let it move before the first human.
    if (s.players[s.current].kind === 'ai') void this.finishTurn();
    else this.beginHumanTurn(announce);
  }

  /** Winter has music of its own; the rest of the year belongs to the chieftain. */
  private seasonCue(): 'winter' | undefined {
    return [11, 0, 1].includes(monthOf(this.game.turn)) ? 'winter' : undefined;
  }

  /** Called whenever control passes to a (human) player. */
  private beginHumanTurn(announce: boolean): void {
    const s = this.game;
    this.selectedArmyId = null;
    this.pending = null;
    this.info = null;
    this.skipped.clear();
    this.waited = [];
    this.checkOrders();
    this.selectNextArmy(false);
    const focus = this.selected ?? settlementById(s, this.me.capitalId) ?? s.armies.find((a) => a.owner === s.current);
    if (focus) this.focusOn(focus.x, focus.y);
    this.render();
    const humansAlive = s.players.filter((p) => p.kind === 'human' && p.alive).length;
    sound.setMood('map', this.me.path, this.seasonCue());
    if (this.me.quest.justCompleted.length) sound.play('quest');
    else sound.play('turn');
    const den = visiting(s, s.current);
    if (announce && humansAlive > 1) this.showHandoff();
    else if (den) this.showDenInside(den); // saved with a band still under the ground
    else this.showReports();
    // Now and then a skald has a word of advice for the new year.
    if (sometimes(0.35)) window.setTimeout(() => { if (!this.modalOpen) this.toast(pick(SAYINGS)); }, 900);
  }

  /** At the start of a turn: orders that lead nowhere are dropped, and armies on watch wake if foes come near.
   * Armies with orders do not march by themselves: select one and press Go. */
  private checkOrders(): void {
    const s = this.game;
    const msgs = (s.reports[s.current] ??= []);
    for (const a of s.armies.filter((o) => o.owner === s.current)) {
      if (a.dest) {
        if (!findPath(s, a, a.dest.x, a.dest.y)) {
          msgs.push(`An army bound for ${this.placeName(a.dest)} finds no way on; its orders are cancelled.`);
          a.dest = undefined;
        }
      }
      if (a.hold && [...neighbors(s, a.x, a.y)].some((n) => armiesAt(s, n.x, n.y).some((o) => o.owner !== a.owner) || !!lairAt(s, n.x, n.y))) {
        a.hold = false;
        msgs.push(`An army on watch sights foes near ${this.placeName(a)} and awaits your command.`);
      }
    }
  }

  private placeName(p: Point): string {
    const st = settlementAt(this.game, p.x, p.y);
    return st && this.me.explored[idx(this.game, p.x, p.y)] ? st.name : `the ${TERRAIN[this.game.terrain[idx(this.game, p.x, p.y)]].name.toLowerCase()} it was sent to`;
  }

  private async endTurnClicked(): Promise<void> {
    if (!this.s || this.modalOpen || this.marching || this.settleLater()) return;
    await this.closeTurn(this.s);
    await this.finishTurn();
  }

  /** End the turn. If a castle's garrison rides out against the player, they may command the defence themselves. */
  private async closeTurn(s: GameState): Promise<void> {
    const me = s.current, steps = endingTurn(s);
    let answer: BattleResult | undefined;
    this.marching = true;
    this.seat = me;
    this.selectedArmyId = this.pending = this.info = null;
    try {
      for (;;) {
        const step = steps.next(answer);
        answer = undefined;
        if (step.done) break;
        const b = step.value;
        if (b.t === 'ride') answer = await this.meetSally(s, b);
        else await this.showSally(s, b);
      }
    } finally {
      this.marching = false;
      this.seat = null;
    }
  }

  private async meetSally(s: GameState, { castle, at }: Extract<SallyBeat, { t: 'ride' }>): Promise<BattleResult | undefined> {
    const me = this.me, name = castleName(s, castle), st = settlementById(s, at.settlementId), wall = st ? wallFactor(st) : 0;
    const lord = castle.owner === null ? null : s.players[castle.owner], color = lord?.color ?? INDEPENDENT_COLOR;
    this.focusOn(at.x, at.y);
    this.refreshView();
    sound.play('horn');
    const fight = await new Promise<boolean>((done) => {
      this.modal(`
        <h2>${st ? `${esc(st.name)} is under attack!` : 'Your warriors are under attack!'}</h2>
        <p>The garrison of ${esc(name)} rides out.</p>
        ${dividerSvg()}
        <div class="versus">
          <div class="side">${shieldSvg(hex(color), lord?.path ?? '')}${lord ? `<div>${named(lord)}</div>` : ''}${this.figureRow(castle.garrison, color)}</div>
          <div class="vs">${icon('sword', 'ico big')}${wall ? chip('wall', `−${wall * 100}%`, 'Your walls|Their arrows hit less often, and they must break the gate to get in') : ''}</div>
          <div class="side">${shieldSvg(hex(me.color), me.path)}<div>${named(me)}</div>${this.figureRow(at.units, me.color)}</div>
        </div>`,
      [
        { label: 'Auto-resolve', onClick: () => done(false) },
        { label: 'Defend!', cls: 'primary', onClick: () => done(true) },
      ]);
    });
    if (!fight) return undefined;
    this.modalOpen = true;
    sound.setMood('battle', me.path, st ? 'battle.siege' : 'battle.field');
    const result = await this.battleScreen.run(s, prepareSally(s, castle, at, me.id), {
      attackerName: capFirst(name), attackerColor: color, attackerRace: lord ? RACE_OF_PATH[lord.path] : 'man',
      defenderName: st?.name ?? me.name, defenderColor: me.color, defenderRace: RACE_OF_PATH[me.path],
    });
    this.modalOpen = false;
    sound.setMood('map', me.path, this.seasonCue());
    return result;
  }

  private async showSally(s: GameState, { castle, battle, place, loot }: Extract<SallyBeat, { t: 'fought' }>): Promise<void> {
    const held = !battle.attackerWon;
    this.refreshView();
    sound.play(held ? 'victory' : 'defeat');
    await new Promise<void>((done) => {
      this.modal(`
        ${eventScene(held ? 'victory' : 'defeat', hex(this.me.color))}
        <h2>${held ? 'We held!' : 'We were defeated'}</h2>
        <p>The garrison of ${esc(castleName(s, castle))} ${held ? 'was beaten back.' : place ? `raided ${esc(place)} and carried off ${loot} gold.` : 'is back behind its walls.'}</p>
        <div class="kv">
          <span>You lost</span><span>${summarize(battle.defenderLosses)}</span>
          <span>They lost</span><span>${summarize(battle.attackerLosses)}</span>
        </div>
        ${battle.retreated?.[1] ? `<p class="muted small">Your warriors ran from the field, and it is talked of: glory −${SHAME.retreat}.</p>` : ''}`,
      [{ label: 'Close', cls: 'primary', onClick: () => done() }]);
    });
  }

  /** Let the computer chieftains play until a human's turn comes round. */
  private async finishTurn(): Promise<void> {
    const s = this.game;
    let guard = 0;
    const humans = s.players.filter((p) => p.kind === 'human' && p.alive);
    this.selectedArmyId = this.pending = this.info = null;
    this.routes = [];
    // One who plays alone sees what the others do in the lands their people watch over.
    this.seat = humans.length === 1 ? humans[0].id : null;
    this.hurry = !prefs.watch || this.seat === null;
    this.rivals = this.marching = true;
    $('bottombar').classList.add('busy');
    try {
      if (!this.hurry) this.lookOn();
      while (!s.over && s.players[s.current].kind === 'ai' && guard++ < 16) {
        // A phone thinks slowly: let it draw between one chieftain and the next.
        await breath();
        await this.rivalTurn(s);
        endTurn(s);
      }
    } finally {
      this.rivals = this.marching = false;
      this.seat = null;
      $('bottombar').classList.remove('busy');
    }
    if (!s.players.some((p) => p.kind === 'human' && p.alive)) s.over = true;
    if (s.over) {
      this.render();
      this.showGameOver();
      return;
    }
    try {
      await autosave(s);
      cloud.changed();
    } catch (err) {
      console.warn('Autosave failed', err);
    }
    this.beginHumanTurn(true);
  }

  /** A computer chieftain's turn, watched where it can be seen, and fought where it strikes a player. */
  private async rivalTurn(s: GameState): Promise<void> {
    const turn = aiTurn(s), watcher = this.seat;
    let answer: BattleResult | undefined, struck: number | null = null;
    for (;;) {
      const step = turn.next(answer);
      answer = undefined;
      if (step.done) break;
      const b = step.value;
      if (b.t === 'move') { if (!this.hurry && watcher !== null) await this.watchMove(s, b, watcher); }
      else if (b.t === 'attack') {
        const d = defendersAt(s, s.current, b.x, b.y);
        struck = [d.settlement?.owner, d.castle?.owner, ...d.armies.map((a) => a.owner)].find((o) => o != null && s.players[o].kind === 'human') ?? null;
        if (struck === null || !d.units.length) { struck = null; continue; }
        this.seat = struck;
        answer = await this.defend(s, b.army, b.x, b.y);
      } else if (struck !== null) {
        await this.showDefence(s, b, struck);
        this.seat = watcher;
        struck = null;
      }
    }
  }

  /** The map as the watching player sees it, while others move. */
  private lookOn(): void {
    this.refreshView();
    $('hint').textContent = 'The others are on the move. Click the map to skip ahead.';
  }

  /** Follow a band over the tiles of its march that the watcher's people can see. */
  private async watchMove(s: GameState, b: Extract<AiBeat, { t: 'move' }>, watcher: number): Promise<void> {
    const vis = visibleSet(s, watcher), seen = (p: Point) => !!vis[idx(s, p.x, p.y)];
    const first = b.route.findIndex(seen);
    if (first < 0) return;
    let last = b.route.length - 1;
    while (!seen(b.route[last])) last--;
    const route = b.route.slice(first, last + 1), end = route[route.length - 1];
    const g = this.view.glass(), inside = (p: Point) => p.x >= g.x + 1.5 && p.y >= g.y + 1.5 && p.x <= g.x + g.w - 2.5 && p.y <= g.y + g.h - 2.5;
    if (![route[0], end].every(inside)) await this.view.glideTo((route[0].x + end.x) / 2, (route[0].y + end.y) / 2);
    if (this.hurry) return;
    this.view.hintMove(b.army, route, true);
    this.lookOn();
    sound.play(s.terrain[idx(s, end.x, end.y)] === 'ocean' ? 'sail' : 'march');
    await this.view.arrived(b.army, () => this.hurry);
  }

  /** Someone falls upon the player's people: they may command the defence themselves. */
  private async defend(s: GameState, armyId: number, x: number, y: number): Promise<BattleResult | undefined> {
    const a = armyById(s, armyId)!, foe = s.players[a.owner], d = defendersAt(s, a.owner, x, y), me = this.me;
    const place = d.settlement?.name ?? (d.castle ? castleName(s, d.castle) : null);
    this.focusOn(x, y);
    this.refreshView();
    sound.play('horn');
    const fight = await new Promise<boolean>((done) => {
      this.modal(`
        <h2>${place ? `${esc(place)} is under attack!` : 'Your warriors are under attack!'}</h2>
        ${d.stage ? `<p>${OUR_STAND[d.stand]}</p>` : ''}
        ${d.waiting.length ? `<p class="small">${ourWaiting(d.waiting.length)}</p>` : ''}
        ${dividerSvg()}
        <div class="versus">
          <div class="side">${shieldSvg(hex(foe.color), foe.path)}<div>${named(foe)}</div>${this.figureRow(a.units, foe.color)}</div>
          <div class="vs">${icon('sword', 'ico big')}${d.wall ? chip('wall', `−${d.wall * 100}%`, 'Your walls|Their arrows hit less often, and they must break the gate to get in') : ''}</div>
          <div class="side">${shieldSvg(hex(me.color), me.path)}<div>${named(me)}</div>${this.figureRow(d.units, me.color)}</div>
        </div>`,
      [
        { label: 'Auto-resolve', onClick: () => done(false) },
        { label: 'Defend!', cls: 'primary', onClick: () => done(true) },
      ]);
    });
    if (!fight) return undefined;
    const b = prepareBattle(s, armyId, x, y, 1);
    this.modalOpen = true;
    sound.setMood('battle', me.path, d.settlement ? 'battle.siege' : 'battle.field');
    const result = await this.battleScreen.run(s, b, {
      attackerName: foe.name, attackerColor: foe.color, attackerRace: RACE_OF_PATH[foe.path],
      defenderName: place ?? me.name, defenderColor: me.color, defenderRace: RACE_OF_PATH[me.path],
    });
    this.modalOpen = false;
    sound.setMood('map', me.path, this.seasonCue());
    return result;
  }

  private async showDefence(s: GameState, b: Extract<AiBeat, { t: 'fought' }>, owner: number): Promise<void> {
    const { out } = b, foe = s.players[s.current], held = !out.won && !out.broken;
    this.refreshView();
    sound.play(held ? 'victory' : 'defeat');
    await new Promise<void>((done) => {
      this.modal(`
        ${eventScene(held ? 'victory' : 'defeat', hex(s.players[owner].color))}
        <h2>${out.broken ? LOST_STAND[out.broken.stand] : held ? 'We held!' : 'We were defeated'}</h2>
        <p>${named(foe)}</p>
        ${out.broken ? `<p>${out.broken.left === 1 ? 'One of our warriors still fights on.' : `${out.broken.left} of our warriors still fight on.`}</p>` : ''}
        <div class="kv">
          <span>You lost</span><span>${summarize(out.battle.defenderLosses)}</span>
          <span>They lost</span><span>${summarize(out.battle.attackerLosses)}</span>
        </div>
        ${out.battle.retreated?.[0] ? '<p class="muted small">They sounded the retreat and fled the field.</p>' : ''}
        ${out.battle.retreated?.[1] ? `<p class="muted small">Your warriors ran from the field, and it is talked of: glory −${SHAME.retreat}.</p>` : ''}`,
      [{ label: 'Close', cls: 'primary', onClick: () => done() }]);
    });
  }

  /** What still waits for an answer after the player went from the news to look at a place. */
  private later: (() => boolean) | null = null;
  /** True if something has now been put before the player. */
  private settleLater(): boolean {
    const f = this.later;
    this.later = null;
    return !!f && !f();
  }

  // ─── Input ─────────────────────────────────────────────────────────────

  private onAction(action: string): void {
    if (this.rivals) { this.hurry = true; return; }
    if (action !== 'menu' && (this.modalOpen || this.marching)) return;
    switch (action) {
      case 'recruit': return this.showRecruit();
      case 'gods': return this.showGods();
      case 'diplomacy': return this.showDiplomacy();
      case 'realm': return this.showRealm();
      case 'save': return void this.showSaves('save');
      case 'load': return void this.showSaves('load');
      case 'menu': return this.showTitle();
      case 'next': this.selectNextArmy(true); return this.render();
      case 'moveall': return this.moveAll();
      case 'news': return this.showLatest();
      case 'end': return void this.endTurnClicked();
    }
  }

  private onTile(x: number, y: number, button: number, shift = false): void {
    if (this.rivals) { this.hurry = true; return; }
    if (!this.s || this.modalOpen || this.marching) return;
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

    // With an army selected, a click elsewhere plans a march (merging if friends stand there).
    // An army that can march no more still takes orders for next month, but a click on another army selects that one.
    if (sel && (!mine.length || canStillMove(s, sel) || shift)) {
      if (this.pending && this.pending.target.x === x && this.pending.target.y === y) return this.execute(this.pending.path);
      const path = this.wayTo(sel, x, y);
      if (!path) {
        const full = this.shipFull(this.moverOf(sel), x, y);
        this.toast(full ?? (s.players[s.current].explored[idx(s, x, y)] ? pick(NO_ROUTE) : 'Unknown lands: no route found.'));
        this.info = { x, y };
        return this.render();
      }
      // A single step within reach happens immediately, like the original.
      if (path.length === 1 && path[0].cost <= this.moverOf(sel).moves) return this.execute(path);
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
    if (this.rivals && ['Enter', ' ', 'Escape'].includes(e.key)) { this.hurry = true; return; }
    if ((e.target as HTMLElement).tagName === 'INPUT' || this.marching) return;
    const dir = KEY_DIRS[e.key];
    if (dir) {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) return this.view.pan(-dir.x * 120, -dir.y * 120);
      return this.stepSelected(dir);
    }
    switch (e.key.toLowerCase()) {
      case 'enter': return void this.endTurnClicked();
      case 'n': this.selectNextArmy(true); return this.render();
      case 'a': return this.moveAll();
      case ' ': e.preventDefault(); return this.skipArmy();
      case 'w': return this.waitArmy();
      case 'h': return this.holdArmy();
      case 'o': return this.goArmy();
      case 'c': {
        const a = this.selected;
        if (a) this.focusOn(a.x, a.y);
        return;
      }
      case 'r': return this.showRecruit();
      case 'g': return this.showGods();
      case 'd': return this.showDiplomacy();
      case 'l': return this.showRealm();
      case 'b': if (extendedRules(this.game)) { this.leaf = Infinity; this.showRealm('book'); } return;
      case 'e': return this.showLatest();
      case 'x': if (this.selected) this.showMagic(this.selected.id); return;
      case 'm':
        sound.setVolumes({ muted: !sound.settings.muted });
        return this.toast(sound.settings.muted ? 'Sound off' : 'Sound on');
      case 'escape': return this.deselect();
    }
  }

  private stepSelected(d: Point): void {
    const s = this.game;
    const a = this.selected;
    if (!a) return this.toast('Select an army first (right-click it).');
    const x = a.x + d.x, y = a.y + d.y;
    if (!inBounds(s, x, y)) return;
    if (this.moverOf(a).moves <= 0) return this.toast(pick(NO_MOVES));
    if (hostileAt(s, a.owner, x, y) && this.moverOf(a) === a) return this.confirmAttack(a.id, x, y);
    const cost = Math.min(...this.moversOf(a).map((m) => stepCost(s, m, x, y)));
    if (!isFinite(cost)) return this.toast(this.shipFull(this.moverOf(a), x, y) ?? (s.terrain[idx(s, x, y)] === 'ocean' ? 'You need a longship to cross the sea.' : 'Impassable.'));
    if (cost > this.moverOf(a).moves) return this.toast(`Not enough movement (${TERRAIN[s.terrain[idx(s, x, y)]].name} costs ${cost}).`);
    this.execute([{ x, y, cost }]);
  }

  private execute(path: PathStep[]): void {
    const s = this.game;
    const a = this.selected;
    if (!a) return;
    const mover = this.detachPicked(path);
    if (!mover) return;
    a.hold = mover.hold = false;
    this.skipped.delete(mover.id);
    const start = { x: mover.x, y: mover.y }, id = mover.id;
    const r = moveArmy(s, mover.id, path);
    if (r.steps > 0) this.view.hintMove(id, [start, ...path.slice(0, r.steps)]);
    this.selectedArmyId = r.armyId;
    this.pending = null;
    if (r.steps > 0) {
      const moved = armyById(s, r.armyId);
      sound.play(moved && s.terrain[idx(s, moved.x, moved.y)] === 'ocean' ? 'sail' : 'march');
    }
    // Whatever waits at the end of the march waits until it has been walked, and new lands have been read about.
    const then = (what: () => void) => void this.afterMarch(r.armyId, () => this.readLands(r.found, what));
    if (r.kind === 'attack') return then(() => this.confirmAttack(r.armyId, r.x, r.y));
    if (r.kind === 'serpent') return then(() => void this.fightSerpent(r.armyId));
    if (r.kind === 'encounter') return then(() => this.showEncounter(r.armyId, r.foe));
    if (r.kind === 'meeting') return then(() => this.showMeeting(r.armyId, r.meeting));
    if (r.steps > 0 && this.atSite(r.armyId)) return then(() => this.askColony(r.armyId));
    if (r.found) return then(() => { this.previewDest(); this.letGo(); this.render(); });
    if (r.steps === 0 && this.reboard()) this.toast('Not enough movement left this turn.');
    else if (r.steps === 0) {
      const after = armyById(s, r.armyId);
      this.toast(after?.dest ? 'Orders given: the march goes on next month.' : 'Not enough movement left this turn.');
    } else if (r.armyId !== id) this.toast('The armies join.');
    this.previewDest();
    this.letGo();
    this.render();
  }

  /** Own groups with marching orders that can take at least one more step along them. */
  private marchable(): Army[] {
    const s = this.game, sel = this.selected;
    return s.armies.filter((a) => {
      if (a.owner !== s.current || a.hold || a.moves <= 0) return false;
      // A route drawn for the selected group counts as an order too.
      const to = a.dest ?? (a === sel && !this.picked.size ? this.pending?.target : undefined);
      const step = to && findPath(s, a, to.x, to.y)?.[0];
      return !!step && step.cost <= a.moves;
    });
  }

  /** Every group with marching orders goes on. Whoever meets something on the way stops the rest until it is settled. */
  private moveAll(): void {
    const s = this.game, tried = new Set<number>();
    let gone = 0, sea = false, walker = 0;
    const found: Found[] = [];
    const sel = this.selected;
    if (sel && !sel.dest && this.pending && !this.picked.size) sel.dest = { ...this.pending.target };
    this.unpick();
    for (;;) {
      const a = this.marchable().find((o) => !tried.has(o.id));
      if (!a) break;
      tried.add(a.id);
      const path = findPath(s, a, a.dest!.x, a.dest!.y)!, start = { x: a.x, y: a.y };
      this.skipped.delete(a.id);
      const r = moveArmy(s, a.id, path);
      if (r.found) { found.push(...r.found); walker = r.armyId; }
      if (r.steps > 0) {
        gone++;
        this.view.hintMove(a.id, [start, ...path.slice(0, r.steps)]);
        const at = armyById(s, r.armyId);
        sea ||= !!at && s.terrain[idx(s, at.x, at.y)] === 'ocean';
      }
      const site = r.kind === 'moved' && r.steps > 0 && this.atSite(r.armyId);
      if (r.kind === 'moved' && !site) continue;
      // Something waits at the end of this march.
      this.selectedArmyId = r.armyId;
      this.info = this.pending = null;
      if (gone) sound.play(sea ? 'sail' : 'march');
      const at = armyById(s, r.armyId);
      if (at) this.focusOn(at.x, at.y);
      if (this.marchable().some((o) => !tried.has(o.id))) this.toast('The others wait for this to be settled: then press Move all again.');
      return void this.afterMarch(r.armyId, () => this.readLands(found, () => {
        if (r.kind === 'attack') this.confirmAttack(r.armyId, r.x, r.y);
        else if (r.kind === 'serpent') void this.fightSerpent(r.armyId);
        else if (r.kind === 'encounter') this.showEncounter(r.armyId, r.foe);
        else if (r.kind === 'meeting') this.showMeeting(r.armyId, r.meeting);
        else this.askColony(r.armyId);
      }));
    }
    if (gone) sound.play(sea ? 'sail' : 'march');
    this.toast(!gone ? 'No group has marching orders it can follow this month.' : gone === 1 ? 'One group marches on.' : `${gone} groups march on.`);
    this.previewDest();
    this.letGo();
    this.render();
    if (found.length) void this.afterMarch(walker, () => this.readLands(found, () => this.render()));
  }

  /** Does the group stand on an empty site that it could settle? */
  private atSite(armyId: number): boolean {
    const a = armyById(this.game, armyId);
    return !!a && settlementAt(this.game, a.x, a.y)?.pop === 0 && canColonizeHere(this.game, a);
  }

  /** The group has come to a rune stone on an empty site: found a colony there? */
  private askColony(armyId: number): void {
    const s = this.game, a = armyById(s, armyId), st = a && settlementAt(s, a.x, a.y);
    if (!a || !st) return;
    const e = economy(s, { ...st, pop: 3 });
    const later = () => { this.previewDest(); this.letGo(); this.render(); };
    this.modal(`${eventScene('settle', hex(this.me.color))}
      <h2>Settle at ${esc(st.name)}?</h2>
      <p>A rune stone stands here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.</p>
      <div class="chips">${chip('food', String(e.food), 'Food|From the land around')}${chip('goods', String(e.goods), 'Goods|From the land around')}${chip('family', `≤ ${e.popCap}`, 'Families|As many as this land can feed')}</div>`,
    [
      { label: 'Not now', cancel: true, onClick: later },
      { label: 'Settle here', cls: 'primary', onClick: () => { this.closeModal(); this.colonizeWith(a, later); return false; } },
    ]);
  }

  private colonizeWith(a: Army, onCancel?: () => void): void {
    this.chooseColonist(a, (unitId) => {
      const msg = colonize(this.game, a.id, unitId);
      if (msg) this.toast(msg);
      if (!armyById(this.game, a.id)) this.selectedArmyId = null;
      this.render();
    }, onCancel && (() => { this.closeModal(); onCancel(); }));
  }

  /** An army with nothing left to do this month is let go, so that the next click picks another. */
  private letGo(): void {
    const a = this.selected;
    if (!a || canStillMove(this.game, a)) return;
    // On an empty site it may still found a colony.
    if (settlementAt(this.game, a.x, a.y)?.pop === 0 && canColonizeHere(this.game, a)) return;
    this.selectedArmyId = null;
    this.pending = null;
    this.unpick();
    // Several groups in one place stay in the panel, to be looked over and joined.
    if (this.groupsAt(a).length > 1) this.info = { x: a.x, y: a.y };
  }

  /** Show the march to its end, taking no other orders meanwhile, and then go on. */
  private async afterMarch(armyId: number, then: () => void): Promise<void> {
    const s = this.game;
    this.marching = true;
    this.render();
    try { await this.view.arrived(armyId); } finally { this.marching = false; }
    if (this.s === s && !this.modalOpen) then();
  }

  /** Ask which warrior should put down his weapons and farm, unless there is no real choice. */
  private chooseColonist(a: Army, done: (unitId?: number) => void, onCancel?: () => void): void {
    const able = a.units.filter((u) => UNITS[u.type].colonist);
    const picked = this.pickedUnits(a).filter((u) => UNITS[u.type].colonist);
    if (picked.length === 1) return done(picked[0].id);
    if (new Set(able.map((u) => u.type)).size <= 1 && !able.some((u) => itemsOf(this.game, u).length)) return done(able[0]?.id);
    const box = this.modal(`<h2>Who will settle?</h2><p class="muted">The colonist becomes 3 families and leaves the army.</p>
      <div class="ucards pickable">${able.map((u) => `<button class="ucard" data-col="${u.id}" ${tip(`${nameOf(u.type, this.me.path)}${itemsOf(this.game, u).map((it) => `|★ ${it.name}`).join('')}`)}>${figureImg(u.type, this.me.color, 'fig', this.raceOf(this.me.color), isLady(u))}<b class="small">${nameOf(u.type, this.me.path)}</b></button>`).join('')}</div>`,
    [{ label: 'Cancel', onClick: () => { if (onCancel) { onCancel(); return false; } } }]);
    box.querySelectorAll<HTMLButtonElement>('[data-col]').forEach((b) => b.addEventListener('click', () => { this.closeModal(); done(Number(b.dataset.col)); }));
  }

  private groupsAt(p: Point): Army[] {
    return armiesAt(this.game, p.x, p.y).filter((a) => a.owner === this.game.current);
  }

  /** Those who did not get ashore are back in their ship, which is selected in their place. */
  private reboard(): boolean {
    const moved = backAboard(this.game, this.game.current), to = moved.get(this.selectedArmyId ?? -1);
    if (to != null) { this.selectedArmyId = to; this.pending = null; }
    return moved.size > 0;
  }

  private selectAt(mine: Army[]): void {
    const i = mine.findIndex((a) => a.id === this.selectedArmyId);
    const a = mine[(i + 1) % mine.length];
    this.selectedArmyId = a.id;
    if (a.hold) { a.hold = false; this.toast('The army leaves its watch.'); }
    this.skipped.delete(a.id);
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

  /** Own armies that still want orders this turn: those that can move, are not on watch and not skipped.
   * Armies told to wait come last, in the order they were told. */
  private readyArmies(): Army[] {
    const s = this.game;
    const ready = s.armies.filter((a) => a.owner === s.current && awaitsOrders(s, a) && !a.hold && !this.skipped.has(a.id));
    const w = (a: Army) => this.waited.indexOf(a.id);
    return [...ready.filter((a) => w(a) < 0), ...ready.filter((a) => w(a) >= 0).sort((a, b) => w(a) - w(b))];
  }

  private selectNextArmy(wrap: boolean): void {
    const mine = this.readyArmies();
    const others = mine.filter((a) => a.id !== this.selectedArmyId);
    if (!others.length) {
      if (wrap) this.toast(mine.length ? 'No other army awaits orders.' : 'All armies have their orders. End the turn when ready.');
      if (!mine.length && wrap) { this.selectedArmyId = null; this.pending = null; }
      return;
    }
    const i = mine.findIndex((a) => a.id === this.selectedArmyId);
    const next = i < 0 ? mine[0] : mine[(i + 1) % mine.length];
    this.selectedArmyId = next.id;
    this.info = null;
    this.unpick();
    this.previewDest();
    if (wrap) this.focusOn(next.x, next.y);
  }

  /** Space: this army does nothing more this turn. */
  private skipArmy(): void {
    const a = this.selected;
    if (!a) return this.toast('Select an army first.');
    this.skipped.add(a.id);
    this.waited = this.waited.filter((id) => id !== a.id);
    this.selectNextArmy(true);
    if (this.selectedArmyId === a.id) { this.selectedArmyId = null; this.pending = null; }
    this.render();
  }

  /** W: come back to this army after the others. */
  private waitArmy(): void {
    const a = this.selected;
    if (!a) return this.toast('Select an army first.');
    this.waited = [...this.waited.filter((id) => id !== a.id), a.id];
    this.selectNextArmy(true);
    this.render();
  }

  /** H: on watch until selected again, or until foes come near. */
  private holdArmy(): void {
    const a = this.selected;
    if (!a) return this.toast('Select an army first.');
    a.hold = !a.hold;
    if (!a.hold) { this.toast('The army stands ready.'); return this.render(); }
    this.toast('The army keeps watch until you call it.');
    this.selectNextArmy(true);
    if (this.selectedArmyId === a.id) { this.selectedArmyId = null; this.pending = null; }
    this.render();
  }

  /** Go: march along the planned route, or carry on with standing orders. */
  private goArmy(): void {
    const a = this.selected;
    if (!a) return this.toast('Select an army first.');
    if (!this.pending) this.previewDest();
    if (!this.pending) return this.toast('No route planned. Click a tile to plan one.');
    if (a.moves <= 0) return this.toast('No movement left this turn; the march goes on next month.');
    this.execute(this.pending.path);
  }

  private deselect(): void {
    this.selectedArmyId = null;
    this.pending = null;
    this.info = null;
    this.unpick();
    this.render();
  }

  // ─── Rendering ─────────────────────────────────────────────────────────

  private render(): void {
    if (!this.s) return;
    if (!isPhone()) this.view.lee = $('panel').offsetWidth + 60;
    if (!this.modalOpen && !this.marching) this.reboard();
    applyTheme(this.me.path);
    this.renderTopbar();
    this.renderPanel();
    this.renderGuide();
    this.updateHint();
    this.drawCorner();
    this.routes = this.standingRoutes();
    const ready = this.readyArmies().length, idle = !ready;
    const nextBtn = document.querySelector<HTMLElement>('[data-action="next"]');
    if (nextBtn) nextBtn.dataset.count = String(ready);
    const allBtn = document.querySelector<HTMLButtonElement>('[data-action="moveall"]');
    if (allBtn) {
      const n = this.marchable().length;
      allBtn.dataset.count = String(n);
      allBtn.disabled = !n;
    }
    document.querySelector('[data-action="end"]')?.classList.toggle('ready', idle);
    this.refreshView();
  }

  /** The guided start: a small card with the next step, until it is put away or finished. */
  private renderGuide(): void {
    const el = $('guide'), g = this.me.kind === 'human' && !this.game.over ? guideNow(this.game, this.me.id) : undefined;
    el.classList.toggle('hidden', !g);
    if (!g) return;
    el.style.top = `${Math.round($('topbar').getBoundingClientRect().bottom + 2)}px`;
    el.innerHTML = `<b><span class="muted">${g.at}/${g.of}</span> <span>${g.step.title}</span></b><button class="ph-close" ${tip('Put the guide away')}>×</button><p>${g.step.text}</p>`;
    el.querySelector('button')!.addEventListener('click', () => { delete this.me.guide; this.renderGuide(); });
  }

  /** Routes of the other armies that have a multi-year order, drawn faintly on the map. */
  private standingRoutes(): Point[][] {
    const s = this.game;
    return s.armies
      .filter((a) => a.owner === s.current && a.dest && a.id !== this.selectedArmyId)
      .map((a) => [{ x: a.x, y: a.y }, ...(findPath(s, a, a.dest!.x, a.dest!.y) ?? [])])
      .filter((r) => r.length > 1);
  }

  private refreshView(): void { this.view.refresh(this.game, this.viewState()); }

  private viewState(): ViewState {
    const a = this.selected;
    let budget = a?.moves ?? 0;
    const path = this.pending?.path.map((p, i, arr) => {
      const stepCostHere = p.cost - (i ? arr[i - 1].cost : 0);
      const reach = budget >= stepCostHere && budget > 0;
      if (reach) budget -= stepCostHere; else budget = -1;
      return { x: p.x, y: p.y, reach };
    }) ?? null;
    return { viewer: this.eyes, selectedArmyId: a?.id ?? null, path, routes: this.routes, hover: this.hover };
  }

  /** Today's date in the saga: a turn is a month. */
  private dateText(turn = this.game.turn): string {
    const d = dateOf({ turn });
    return `${translate(d.month)} ${d.year}`;
  }

  private renderTopbar(): void {
    const s = this.game, p = this.me;
    const path = PATHS.find((x) => x.id === p.path)!;
    $('turn-info').innerHTML = `
      <span class="tb-who" ${tip(`${p.name}|${path.name} · ${path.title}`)}>${shieldSvg(hex(p.color), p.path, 'shield tb')}<b>${esc(p.name)}</b></span>
      ${chip('hourglass', this.dateText(), `${dateOf(s).month}|${dateOf(s).note}|Each turn is one month${specialOf(s) ? `|${SPECIAL_ABOUT[specialOf(s) as SpecialRule].name}: ${SPECIAL_ABOUT[specialOf(s) as SpecialRule].text}` : ''}`)}
      ${chip('gold', String(p.gold), this.incomeTip(), 'gold')}
      ${chip('glory', String(p.glory), this.gloryTip())}
      ${this.hallChip()}
      ${this.questChip()}
      <span class="rules-tag ${s.settings.rules}" ${tip(extendedRules(s) ? 'Extended rules|Settlement buildings, and gates that shut' : 'Classic rules|Kept close to the original game')}>${esc(gameName(s.settings.rules, s.settings.mod))}</span>`;
    $('turn-info').querySelector('[data-quest]')?.addEventListener('click', () => this.showGods());
  }

  /** Where the gold comes from: the richest settlements by name, the rest together, and each trading partner. */
  private incomeTip(): string {
    const { taxes, trade, total, roads, joined, keep, left } = incomeOf(this.game, this.me.id);
    const top = taxes.slice(0, taxes.length > 9 ? 8 : 9), rest = taxes.slice(top.length);
    return ['Treasury', `Next month: ${total < 0 ? '−' : '+'}${Math.abs(total)} gold`,
      ...top.map((x) => `${x.name}: +${x.amount}`),
      ...(rest.length ? [`${rest.length} more settlements: +${rest.reduce((n, x) => n + x.amount, 0)}`] : []),
      ...trade.map((x) => `Trade with ${x.name}: +${x.amount}`),
      ...(keep ? [`The keep of your warriors beyond the first ${FREE_WARRIORS}: −${keep}`] : []),
      ...(left ? [`Lost on the long way from your farther settlements: ${left}`] : []),
      ...(joined ? [`Of the taxes, roads and rivers bring: +${roads}`] : []),
      'Bigger settlements, markets and trade treaties bring more; raids bring gold at once'].join('|');
  }

  /** Families in all your lands, and the volunteers they send to your hall. */
  private hallChip(): string {
    const s = this.game, me = this.me, families = familiesOf(s, me.id), here = allWaiting(s, me.id);
    const per = drawOf(s, me.id).toFixed(1);
    return `<span class="chip folk" ${tip(`Families and volunteers|${families} families live in your settlements|${here} volunteers wait in your capital to be hired (R)|About ${per} more come each month, while fewer than ${hallRoom(s, me.id)} are waiting|More families, glory and victories bring more|A hero comes when one has fallen, or rarely when you have none`)}>${icon('family', 'mi')}<span>${families}</span>${icon('recruit', 'mi')}<span>${here}</span></span>`;
  }

  private gloryTip(): string {
    const more = Math.round((gloryDraw(this.me) - 1) * 100);
    return `Glory|Quests, great deeds and kept treaties raise it|Broken oaths, attacks without a declared war and running from battle lower it|Volunteers in your capital each month: ${more < 0 ? '−' : '+'}${Math.abs(more)}%|The others drive an easier bargain with a chieftain of good name|At the end of the saga it ranks the chieftains`;
  }

  private questChip(): string {
    const s = this.game, p = this.me;
    const q = activeQuest(p);
    if (!q) {
      return availableQuests(p, this.game).length
        ? `<button data-quest class="primary quest-chip" ${tip('Choose a quest|The gods are waiting (G)')}>${icon('quest')}<span class="ql">Choose a quest</span></button>`
        : '';
    }
    const pr = progress(s, p.id, objectiveOf(this.game, p, q));
    const pct = Math.min(100, Math.round((pr.value / Math.max(1, pr.target)) * 100));
    return `<button data-quest class="quest-chip" ${tip(`${q.god}: ${taleOf(s, q).title}|${taskOf(s, p.id, q)}|${Math.min(pr.value, pr.target)} of ${pr.target} (G)`)}>
      ${portrait(q.god, q.path, 'portrait mini')}<span class="qbar"><span style="width:${pct}%"></span></span></button>`;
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
    el.querySelectorAll<HTMLElement>('.ucard[data-uid]').forEach((c) =>
      c.addEventListener('click', () => {
        const id = Number(c.dataset.uid);
        if (this.picked.has(id)) this.picked.delete(id); else this.picked.add(id);
        this.replan();
      }));
    el.querySelector<HTMLElement>('[data-shipcard]')?.addEventListener('click', () => {
      const sel = this.selected;
      if (!sel) return;
      this.shipChoice = !this.shipGoes(sel);
      this.replan();
    });
    el.querySelectorAll<HTMLElement>('[data-group]').forEach((c) => c.addEventListener('click', () => {
      const other = armyById(this.game, Number(c.dataset.group));
      if (other) { this.unpick(); this.selectedArmyId = null; this.selectAt([other]); }
      this.render();
    }));
    el.querySelectorAll<HTMLElement>('[data-join]').forEach((c) => c.addEventListener('click', () => {
      const sel = this.selected, other = Number(c.dataset.join);
      if (!sel) return;
      // The chosen go over to the other group; with none chosen, the other group comes to this one.
      const chosen = this.pickedUnits(sel);
      const into = armyById(this.game, other), withShip = chosen.length > 0 && chosen.length < sel.units.length && this.shipGoes(sel) && (sel.ship || sel.sky);
      let err: string | null;
      if (withShip && into && into.units.length + chosen.length <= ARMY_MAX) {
        // The ship goes over with them.
        const r = splitArmy(this.game, sel.id, chosen.map((u) => u.id), false, true);
        err = typeof r === 'string' ? r : joinInto(this.game, r, other);
      } else err = chosen.length ? joinInto(this.game, sel.id, other, chosen.map((u) => u.id)) : joinInto(this.game, other, sel.id);
      if (!err) { this.unpick(); if (!armyById(this.game, sel.id)) this.selectedArmyId = other; }
      this.toast(err ?? 'The armies join.');
      this.render();
    }));
    if (isPhone()) this.foldPanel(el);
    else el.classList.remove('folded');
  }

  /** The chosen warriors of the selected army, kept only while that army stays selected. */
  private pickedUnits(a: Army): Unit[] {
    if (this.pickedFor !== a.id) { this.unpick(); this.pickedFor = a.id; }
    return a.units.filter((u) => this.picked.has(u.id));
  }

  /** The planned way may be another for those who now go. */
  private replan(): void {
    const sel = this.selected;
    if (sel && this.pending) {
      const { target } = this.pending, path = this.wayTo(sel, target.x, target.y);
      this.pending = path && { target, path };
    }
    this.render();
  }

  private unpick(): void {
    this.picked.clear();
    this.shipChoice = null;
  }

  /** The ship these warriors could take along on land: their own, or the best of yours that lies here. */
  private shipHere(a: Army): { sky?: boolean; magic?: ShipMagic } | null {
    if (this.game.terrain[idx(this.game, a.x, a.y)] === 'ocean') return null;
    if (a.ship || a.sky) return a;
    return beachedAt(this.game, a.x, a.y, a.owner).sort((p, q) => shipWorth(q) - shipWorth(p))[0] ?? null;
  }

  /** Unless its card says otherwise, a whole group carries its own ship, and warriors chosen one by one go on foot. */
  private shipGoes(a: Army): boolean {
    const chosen = this.pickedUnits(a).length;
    return !!this.shipHere(a) && (this.shipChoice ?? (!chosen && !!(a.ship || a.sky)));
  }

  /** The group that would actually march: the chosen warriors or all of them, with the ship or without it. */
  private moverOf(a: Army): Army {
    const chosen = this.pickedUnits(a), part = chosen.length > 0 && chosen.length < a.units.length;
    const ship = this.shipHere(a), own = !!(a.ship || a.sky), goes = this.shipGoes(a);
    if (!part && (!ship || goes === own)) return a;
    const men = part ? { units: chosen, moves: Math.min(...chosen.map((u) => unitMoves(u, a))) } : {};
    return ship && goes ? { ...a, ...men, ship: true, sky: ship.sky, magic: ship.magic, sail: a.sail } : { ...a, ...men, ship: false, sky: false, magic: undefined };
  }

  /** Those who march, first as chosen and then with the ship that is here, should the way need one. */
  private moversOf(a: Army): Army[] {
    const m = this.moverOf(a), ship = this.shipHere(a);
    return m.ship || m.sky || !ship ? [m] : [m, { ...m, ship: true, sky: ship.sky, magic: ship.magic, sail: a.sail }];
  }

  /** The way there: as chosen if there is one, or else by ship, which is then chosen too. */
  private wayTo(a: Army, x: number, y: number): PathStep[] | null {
    const [m, sailing] = this.moversOf(a), path = findPath(this.game, m, x, y);
    if (path || !sailing) return path;
    const bySea = findPath(this.game, sailing, x, y);
    if (bySea) { this.shipChoice = true; this.toast('There is no way on foot, so the ship goes with them.'); }
    return bySea;
  }

  /** Warriors on foot trying to board a ship of theirs at sea that is too full for them all. */
  private shipFull(a: Army, x: number, y: number): string | null {
    const s = this.game;
    if (a.ship || a.sky || s.terrain[idx(s, x, y)] !== 'ocean') return null;
    const ship = s.armies.find((o) => o.owner === a.owner && o.x === x && o.y === y && (o.ship || o.sky));
    if (!ship) return null;
    const room = ARMY_MAX - ship.units.length;
    return room <= 0 ? 'That ship is full.' : `That ship has room for ${room} more: choose who boards (click their cards).`;
  }

  private detachPicked(path?: PathStep[]): Army | null {
    const a = this.selected;
    if (!a) return null;
    const chosen = this.pickedUnits(a);
    const s = this.game, step = path?.[0];
    // The ship goes if its card says so, or if the way leads where they cannot go on foot.
    const [foot, sailing] = this.moversOf(a), own = !!(a.ship || a.sky), here = this.shipHere(a);
    const goes = !!here && (this.shipGoes(a) || (!!sailing && !!path?.some((p) => s.terrain[idx(s, p.x, p.y)] === 'ocean' && !isFinite(stepCost(s, foot, p.x, p.y)))));
    if (!chosen.length || chosen.length === a.units.length) {
      if (here && goes && !own && !takeShip(s, a.id)) this.toast('The ship is launched; your warriors take their places.');
      if (here && !goes && own && !leaveShip(s, a.id)) this.toast('The ship is drawn up on the shore.');
      this.unpick();
      return a;
    }
    const r = splitArmy(s, a.id, chosen.map((u) => u.id), !!step && (s.terrain[idx(s, step.x, step.y)] !== 'ocean' || !!shipToBoard(s, this.moverOf(a), step.x, step.y)), goes && own);
    if (typeof r === 'number' && goes && !own) takeShip(s, r);
    if (typeof r === 'string') { this.toast(r); return null; }
    this.unpick();
    this.selectedArmyId = r;
    this.pickedFor = r;
    return armyById(this.game, r) ?? null;
  }

  /** The people whose warriors wear this colour: a player's Path decides it; independents are Men. */
  private pathOf(color: number): PathId | null {
    return this.game?.players.find((q) => q.color === color)?.path ?? null;
  }

  /** Everything about a kind of warrior for a tooltip: name, what they are good for, numbers, and what they do better or worse. */
  private unitTip(t: UnitType, numbers: string, path: PathId | null = this.me.path): string {
    return [nameOf(t, path), UNIT_ABOUT[t], numbers, ...(extendedRules(this.game) ? traitLines(t) : [])].join('|');
  }

  private raceOf(color: number): Race {
    const p = this.game?.players.find((q) => q.color === color);
    return p ? RACE_OF_PATH[p.path] : 'man';
  }

  /** Your groups on one tile, when there are several: click one to command it, or join them. */
  private groupsHere(p: Point): string {
    const all = this.groupsAt(p), sel = this.selected;
    if (all.length < 2) return '';
    const chosen = sel ? this.pickedUnits(sel).length : 0;
    return `<div class="groups"><div class="sect">${icon('army')}<span>${all.length} groups here</span></div>${all.map((g) => `
      <div class="group${g === sel ? ' on' : ''}"><button class="grow" data-group="${g.id}" ${tip(`${g.units.length} / 8 warriors|Movement left: ${g.moves}|Click to command this group`)}>
        ${g.ship || g.sky ? shipPic(hex(this.me.color), g, 'xs') : ''}${this.figureRow(g.units, this.me.color)}<span class="gmoves">${icon('boot', 'mi')}${g.moves}</span></button>
        ${sel && g !== sel ? `<button class="gjoin" data-join="${g.id}" ${tip(chosen ? 'Send the chosen here|They go over to this group' : 'Join|This group comes to the one you command (up to 8 warriors)')}>${chosen ? 'Send' : 'Join'}</button>` : ''}</div>`).join('')}
      ${all.length > 2 || !sel ? `<button data-panel="joinall">${icon('join')}Group all here</button>` : ''}</div>`;
  }

  /** Warriors as little figure cards; details on hover. */
  private unitCards(units: Unit[], color: number, pickable = false, army?: Army): string {
    const s = this.game;
    return `<div class="ucards${pickable ? ' pickable' : ''}">${army ? this.shipCard(army) : ''}${units.map((u) => {
      const d = UNITS[u.type];
      const st = unitStats(s, u);
      const items = itemsOf(s, u);
      const up = (base: number, v: number) => (v > base ? ' up' : '');
      const left = army ? unitMoves(u, army) : null;
      const deeds = extendedRules(s) && isHero(u.type) ? `|${heroName(u)}${u.wins ? ` · battles won: ${u.wins}` : ''}${(u.traits ?? []).map((k) => `|${HERO_TRAITS[k].name}: ${HERO_TRAITS[k].text}`).join('')}${s.players.some((p) => p.sworn?.unit === u.id) ? isLady(u) ? '|She has sworn to find whoever left her for dead' : '|He has sworn to find whoever left him for dead' : ''}` : '';
      const tipText = `${this.unitTip(u.type, `Melee ${st.melee} · Missile ${st.missile || '–'} · HP ${st.hp} · Move ${d.move || '–'}`, this.pathOf(color))}${deeds}${left !== null ? `|Movement left this month: ${left} of ${d.move}` : ''}${u.wounds ? `|Wounded: ${Math.max(1, st.hp - u.wounds)} of ${st.hp} HP; heals at the start of your next turn` : ''}${items.map((it) => `|★ ${it.name}: ${describeItem(it)}`).join('')}`;
      return `<div class="ucard${items.length ? ' magic' : ''}${pickable && this.picked.has(u.id) ? ' picked' : ''}" ${pickable ? `data-uid="${u.id}"` : ''} ${tip(pickable ? `${tipText}|Click to choose; chosen warriors move or split off as a group` : tipText)}>${figureImg(u.type, color, 'fig', this.raceOf(color), isLady(u))}
        <div class="ustats"><span class="${up(d.melee, st.melee)}">${icon('sword', 'mi')}${st.melee}</span>${st.missile ? `<span class="${up(d.missile, st.missile)}">${icon('bow', 'mi')}${st.missile}</span>` : ''}${u.wounds ? `<span class="hurt">${icon('heart', 'mi')}${Math.max(1, st.hp - u.wounds)}/${st.hp}</span>` : `<span class="${up(d.hp, st.hp)}">${icon('heart', 'mi')}${st.hp}</span>`}</div>
        ${left !== null ? `<div class="umoves${left <= 0 ? ' spent' : ''}">${icon('boot', 'mi')}${left}/${d.move}</div>` : ''}
        ${u.traits?.length || u.grows ? `<span class="deeds${u.grows ? ' new' : ''}">${'★'.repeat(u.traits?.length ?? 0)}${u.grows ? '!' : ''}</span>` : ''}
        ${items.length ? `<span class="held">${items.map((it) => itemPic(it)).join('')}</span>` : ''}</div>`;
    }).join('')}</div>`;
  }

  /** A row of figures with counts, for militia, volunteers and foreign armies. */
  private figureRow(units: { type: UnitType }[] | Partial<Record<UnitType, number>>, color: number): string {
    const counts: Partial<Record<UnitType, number>> = {};
    if (Array.isArray(units)) for (const u of units) counts[u.type] = (counts[u.type] ?? 0) + 1;
    else Object.assign(counts, units);
    const entries = Object.entries(counts).filter(([, n]) => n) as [UnitType, number][];
    if (!entries.length) return '<span class="muted small">none</span>';
    return `<div class="frow">${entries.map(([t, n]) =>
      `<span class="fcount" ${tip(`${n} ${nameOf(t, this.pathOf(color), n)}|${UNIT_ABOUT[t]}`)}>${figureImg(t, color, 'fig sm', this.raceOf(color))}<b>${n}</b></span>`).join('')}</div>`;
  }

  private groundItems(x: number, y: number): string {
    const items = itemsOnTile(this.game, x, y);
    if (!items.length) return '';
    const st = settlementAt(this.game, x, y);
    const hall = st && st.owner === this.game.current;
    return `<div class="sect">${icon('chest')}<span>${hall ? `In the hall of ${esc(st.name)}` : 'Treasure here'}</span></div><div class="chips">${items.map((it) =>
      `<span class="chip gold" ${tip(`${itemTip(it)}|${hall ? 'Kept here until a hero takes it up: open his gear' : 'A hero with a free hand picks it up'}`)}>${itemPic(it)}<span>${esc(it.name)}</span></span>`).join('')}</div>`;
  }

  /** Treasures kept in the halls of your settlements, for the chieftain's panel. */
  private hallTreasures(): string {
    const s = this.game;
    const rows = s.settlements.filter((st) => st.owner === s.current).map((st) => [st, itemsOnTile(s, st.x, st.y)] as const).filter(([, its]) => its.length);
    if (!rows.length) return '';
    return `<div class="sect">${icon('chest')}<span>Treasures in your halls</span></div><div class="chips">${rows.flatMap(([st, its]) => its.map((it) =>
      `<span class="chip gold" data-panel="goto:${st.x}:${st.y}" ${tip(`${itemTip(it)}|Kept at ${st.name}|Bring a hero there and open his gear to take it up`)}>${itemPic(it)}<span>${esc(it.name)}</span> <span class="muted">· ${esc(st.name)}</span></span>`)).join('')}</div>`;
  }

  /** The gear of the heroes in an army: what each carries, and what lies here to be taken up. */
  private showGear(armyId: number): void {
    const s = this.game;
    const a = armyById(s, armyId);
    if (!a) return;
    const heroes = bearers(a);
    const st = settlementAt(s, a.x, a.y);
    const hall = st && st.owner === a.owner;
    const here = itemsOnTile(s, a.x, a.y);
    const SLOTS: [ItemSlot, IconName, string][] = [['weapon', 'sword', 'Weapon'], ['bow', 'bow', 'Bow'], ['armour', 'shield', 'Armour'], ['charm', 'charm', 'Charm']];
    const others = (uid: number) => heroes.filter((h) => h.id !== uid);
    // Heroes of the same kind are told apart by number.
    const heroLabel = (h: Unit) => {
      const same = heroes.filter((o) => o.type === h.type);
      return `<span>${nameOf(h.type, this.me.path)}</span>${same.length > 1 ? ` ${same.indexOf(h) + 1}` : ''}`;
    };
    const heroRow = (h: Unit) => `
      <div class="gear-hero">
        <div class="gh-fig">${figureImg(h.type, this.me.color, 'fig', this.raceOf(this.me.color), isLady(h))}<b>${nameOf(h.type, this.me.path)}${heroes.filter((o) => o.type === h.type).length > 1 ? ` ${heroes.filter((o) => o.type === h.type).indexOf(h) + 1}` : ''}</b>
          <span class="small muted">${icon('sword', 'mi')}${unitStats(s, h).melee} ${unitStats(s, h).missile ? `${icon('bow', 'mi')}${unitStats(s, h).missile} ` : ''}${icon('heart', 'mi')}${unitStats(s, h).hp}</span></div>
        <div class="slots">${SLOTS.map(([slot, ic, label]) => {
          const it = itemsOf(s, h).find((o) => o.slot === slot);
          if (!it) return `<div class="slot empty">${icon(ic)}<span class="small muted">${label}</span></div>`;
          return `<div class="slot full" ${tip(itemTip(it))}>${itemPic(it, 'ipic big')}<b class="small">${esc(it.name)}</b><span class="small muted">${esc(describeItem(it))}</span>
            <div class="slot-acts"><button data-drop="${it.id}" ${tip(hall ? `Keep in the hall|Lay it in the hall of ${st!.name}` : 'Lay down|Leave it on this tile')}>${hall ? 'To hall' : 'Lay down'}</button>
            ${others(h.id).map((o) => `<button data-give="${it.id}:${o.id}" ${tip(`Give to the ${nameOf(o.type, this.me.path)}|Swaps if he already holds one`)}>→ ${heroLabel(o)}</button>`).join('')}</div></div>`;
        }).join('')}</div>
      </div>`;
    const box = this.modal(`
      <h2>${icon('chest')} Heroes’ gear</h2>
      ${heroes.length ? heroes.map(heroRow).join('') : '<p class="muted">No hero or wizard marches in this army. Only they can bear the treasures of the gods.</p>'}
      ${dividerSvg()}
      <div class="sect">${icon('chest')}<span>${hall ? `In the hall of ${esc(st!.name)}` : 'Lying here'}</span></div>
      ${here.length ? `<div class="gear-here">${here.map((it) => `
        <div class="slot full" ${tip(itemTip(it))}>${itemPic(it, 'ipic big')}<b class="small">${esc(it.name)}</b><span class="small muted">${esc(describeItem(it))}</span>
          <div class="slot-acts">${heroes.map((h) => `<button class="primary" data-take="${it.id}:${h.id}" ${tip(`The ${nameOf(h.type, this.me.path)} takes it up|Swaps with what he holds in that hand`)}><span>Take</span> · ${heroLabel(h)}</button>`).join('') || '<span class="small muted">No hero here</span>'}</div></div>`).join('')}</div>`
        : '<p class="small muted">Nothing here.</p>'}`,
    [{ label: 'Close', cls: 'primary' }]);
    const again = (msg: string | null) => {
      if (msg) this.toast(msg);
      else sound.play('coins');
      this.render();
      this.showGear(armyId);
    };
    box.querySelectorAll<HTMLButtonElement>('[data-take]').forEach((b) => b.addEventListener('click', () => {
      const [it, u] = b.dataset.take!.split(':').map(Number);
      again(equipItem(s, u, it));
    }));
    box.querySelectorAll<HTMLButtonElement>('[data-give]').forEach((b) => b.addEventListener('click', () => {
      const [it, u] = b.dataset.give!.split(':').map(Number);
      again(equipItem(s, u, it));
    }));
    box.querySelectorAll<HTMLButtonElement>('[data-drop]').forEach((b) => b.addEventListener('click', () => again(unequipItem(s, Number(b.dataset.drop)))));
  }

  /** The spells this group carries, and everything next to it that they could strike. */
  private showMagic(armyId: number): void {
    const s = this.game, a = armyById(s, armyId);
    if (!a) return;
    const charms = mapCharms(s, a);
    if (!charms.length) return;
    const row = (it: Item) => {
      const sp = SPELLS[it.spell!], spell = it.spell as MapSpell;
      const targets = spellTargets(s, a, spell);
      return `<div class="spell"><div class="spell-h">${itemPic(it, 'ipic mid')}<b>${esc(sp.name)}</b><span class="small muted">${esc(it.name)} · ${it.charges} charge${it.charges === 1 ? '' : 's'}</span></div>
        <p class="small">${esc(sp.text)}${sp.chance < 1 ? ` <span class="muted">Works ${Math.round(sp.chance * 100)} times in 100.</span>` : ''}</p>
        ${targets.map((t) => {
          const warn = attackWarning(s, a.owner, t.owner, t.kind);
          return `<button class="primary" data-cast="${it.id}:${t.x}:${t.y}">${esc(capFirst(translate(t.name)))}</button>${warn ? `<p class="warn">⚠ <span>${esc(warn)}</span></p>` : ''}`;
        }).join('') || '<p class="small muted">Nothing next to this group that it could strike.</p>'}</div>`;
    };
    const box = this.modal(`<h2>${icon('cast')} Magic</h2>${dividerSvg()}${charms.map(row).join('')}`, [{ label: 'Close' }]);
    box.querySelectorAll<HTMLButtonElement>('[data-cast]').forEach((b) => b.addEventListener('click', () => {
      const [item, x, y] = b.dataset.cast!.split(':').map(Number);
      const out = castOnMap(s, armyId, item, x, y);
      this.closeModal();
      if (!out) return;
      sound.play(out.ok ? 'spell' : 'click');
      // Whatever it struck may have been in the way of a planned march.
      this.pending = null;
      this.toast(out.text);
      this.render();
    }));
  }

  private armyPanel(a: Army): string {
    const s = this.game;
    const t = s.terrain[idx(s, a.x, a.y)];
    const st = settlementAt(s, a.x, a.y);
    const isCap = st && st.id === this.me.capitalId;
    const castleWhy = cannotBuildCastle(s, a);
    const picked = this.pickedUnits(a);
    const friends = armiesAt(s, a.x, a.y).filter((o) => o.owner === a.owner && o !== a);
    const atSea = t === 'ocean';
    const step = nextCastleStep(s, a);
    const stepInfo = step ? CASTLE_LEVELS[step.level] : null;
    const castleBtn = !step || !stepInfo || (castleWhy && /settlement|ocean|land|not yours|already stands/i.test(castleWhy)) ? ''
      : ibtn('castle', 'castle', `${step.upgrade ? `Raise a ${stepInfo.name.toLowerCase()}` : 'Build road and small castle'} (${step.cost} gold)|${castleWhy ?? `Garrison of ${stepInfo.garrison} · rides out ${stepInfo.radius} tiles|${stepInfo.wall >= 0.4 ? 'High walls' : stepInfo.wall >= 0.3 ? 'Stone walls' : 'Wooden walls'} (−${stepInfo.wall * 100}% to hit)|Takes the rest of the month; one step a turn`}`, !!castleWhy);
    return `
      <div class="ph">${shieldSvg(hex(this.me.color), this.me.path)}<div class="ph-t"><h3>Army of ${esc(this.me.name)}</h3>
        <div class="chips">
          ${chip('boot', `${a.moves}/${maxMoves(a)}`, 'Movement|Left this month')}
          ${!a.ship && !a.sky && t === 'ocean' ? chip('river', 'over the sea', 'Without a ship|Everyone in this group can cross the sea by themselves|Those who join them on land must be able to do so too') : ''}
          ${a.swift ? chip('moveall', 'double march', `Double march|${POWERS.swift.text}`, 'gold') : ''}
          ${chip('terrain', TERRAIN[t].name, `Here|${TERRAIN[t].name}${st ? ` · ${st.name}` : ''}`)}
          ${a.hold ? chip('eye', 'on watch', 'On watch|Passed over until you select it or foes come near') : ''}
          ${this.skipped.has(a.id) ? chip('done', 'done', 'Done this turn|Skipped with Space') : ''}
        </div></div>
        <span class="help" ${tip('Orders|Click a tile to plan a route, then Go (O) or click it again|Armies keep their route between months: press Go to march on|Click your own army to march there and join it|Click warriors to choose a group|Right-click an army to select it')}>${icon('help')}</span>
        <button class="ph-close" data-panel="deselect" ${tip('Deselect (Esc)')}>×</button></div>
      ${dividerSvg()}
      ${this.shipStrip(a)}
      ${this.groupsHere(a)}
      ${this.unitCards(a.units, this.me.color, true, a)}
      <div class="small muted cnt">${a.units.length} / 8 warriors${picked.length ? ` · <b>${picked.length} chosen</b>` : ''}</div>
      ${this.groundItems(a.x, a.y)}
      <div class="iconbar orders">
        ${ibtn('go', 'go', this.pending ? `Go (O)|March along the route${a.dest && !this.pending.path.every((p) => p.cost <= a.moves) ? '|It goes on next month if the way is long' : ''}` : 'Go (O)|Plan a route first: click a tile', !this.pending || a.moves <= 0)}
        ${ibtn('wait', 'wait', 'Wait (W)|Jump to the next army; this one comes round again later')}
        ${ibtn('skip', 'skip', 'Skip (Space)|Nothing more for this army this turn')}
        ${ibtn('hold', a.hold ? 'eye' : 'shield', a.hold ? 'Wake|Stand ready again' : 'Hold (H)|Keep watch: passed over until you select it or foes come near')}
        ${friends.length ? ibtn('joinall', 'join', `Group all here|Join the ${friends.length + 1} armies on this tile (up to 8 warriors each)`) : ''}
      </div>
      <div class="iconbar">
        ${a.units.some((u) => UNITS[u.type].carriesMagic) || itemsOnTile(s, a.x, a.y).length ? ibtn('gear', 'chest', `Heroes’ gear|What each hero carries, and treasures here to take up${itemsOnTile(s, a.x, a.y).length ? '|★ Treasure lies here' : ''}`) : ''}
        ${mapCharms(s, a).length ? ibtn('cast', 'cast', `Magic (X)|Cast a spell at something next to this group|${mapCharms(s, a).map((it) => `${SPELLS[it.spell!].name}: ${it.charges}`).join('|')}`) : ''}
        ${a.units.some((u) => u.grows?.length) ? ibtn('growth', 'crown', 'A hero has learnt something|Choose what') : ''}
        ${canColonizeHere(s, a) ? ibtn('colonize', 'settle', 'Colonise|Turn a swordsman or archer into 3 families|Choose who settles') : ''}
        ${a.units.length > 1 ? ibtn('split', 'split', picked.length && picked.length < a.units.length
          ? `Split off ${picked.length} chosen|They form a new army here`
          : atSea ? 'Leave the ship|Choose warriors, then click the shore or another ship of yours beside this one: they cross over, and the rest stay aboard' : 'Split off chosen|Click warriors in the list to choose them first', atSea || !picked.length || picked.length === a.units.length) : ''}
        ${a.units.length > 1 ? ibtn('splitall', 'scatter', atSea ? 'Ungroup all|Not at sea' : 'Ungroup all|Every warrior becomes an army of one', atSea) : ''}
        ${a.dest ? ibtn('clear', 'cancel', 'Cancel orders') : ''}
        ${isCap ? ibtn('recruit', 'recruit', 'Recruit (R)') : ''}
        ${st ? ibtn('site', 'info', `About ${st.name}`) : ''}
        ${ruinAt(s, a.x, a.y) ? '' : castleBtn}
        ${ruinAt(s, a.x, a.y) ? ibtn('restore', 'castle', `Restore the old fort (${FORT_COST} gold)|${cannotRestore(s, a) ?? `Garrison of ${CASTLE_LEVELS[2].garrison} · rides out ${CASTLE_LEVELS[2].radius} tiles|Its old road to the nearest places is cleared as well|Takes the rest of the month`}`, !!cannotRestore(s, a)) : ''}
      </div>${a.ship && !a.sky ? this.sailPicker(a) : ''}`;
  }

  /** At sea the ship is under everybody's feet, and there is nothing to choose. On land it is a card among the warriors. */
  private shipStrip(a: Army): string {
    const s = this.game;
    if (s.terrain[idx(s, a.x, a.y)] !== 'ocean' || (!a.ship && !a.sky)) return '';
    const [cls, state, text] = a.sky ? ['sky', 'flying', 'Flying ship|Sails over land and sea alike, fast as a ship at sea|No storm can reach it']
      : ['sea', 'at sea', `${SHIP_TIP(a)}|Sailing`];
    return `<div class="shipbar ${cls}" ${tip(text)}>${shipPic(hex(this.me.color), a)}<div><b>${capFirst(shipWord(a))}</b><span>${state}</span></div></div>`;
  }

  /** The ship on land, chosen like a warrior: ticked, it goes with those who march; otherwise it stays where it is. */
  private shipCard(a: Army): string {
    const s = this.game, ship = this.shipHere(a);
    if (!ship) return '';
    const own = a.ship || a.sky, goes = this.shipGoes(a), some = this.pickedUnits(a).length, part = some > 0 && some < a.units.length;
    const river = !ship.sky && (isGreatRiver(s, idx(s, a.x, a.y)) || (ship.magic === 'river' && s.rivers[idx(s, a.x, a.y)]));
    const state = goes ? (part ? 'goes with the chosen' : 'goes with the group') : own && part ? 'stays with the others' : 'stays here';
    const how = ship.sky ? 'Sails over land and sea alike, fast as a ship at sea' : river ? 'Rowing up the river, as fast as at sea' : 'Carried overland: +2 per step';
    return `<div class="ucard shipcard${goes ? ' picked' : ''}" data-shipcard ${tip(`${SHIP_TIP(ship)}|${how}|Click to take it along or leave it|A ship left alone can be taken up again by any group of yours, or by a foe`)}>
      ${shipPic(hex(this.me.color), ship)}<div class="sc"><b>${capFirst(shipWord(ship))}</b><span>${state}</span></div></div>`;
  }

  /** How boldly the longship sails: three ways, as on the old move-mode dial. */
  private sailPicker(a: Army): string {
    const cur = a.sail ?? 'mid';
    const ways: [SailMode, string, string][] = [
      ['coast', 'Coast', 'Hug the coast|Never more than a tile from land|Slow round headlands, but safe'],
      ['mid', 'Near land', 'Within sight of land|Up to two tiles out|Safe from storms and serpents'],
      ['open', 'Open sea', 'Across the open sea|The shortest way between shores|Storms may wash warriors overboard, and sea serpents rise: they must be fought, with nowhere to run'],
    ];
    return `<div class="sail">${icon('ship', 'mi')}${ways.map(([m, label, t]) =>
      `<button class="${m === cur ? 'on' : ''}${m === 'open' ? ' risky' : ''}" data-panel="sail-${m}" ${tip(t)}>${esc(translate(label))}</button>`).join('')}</div>`;
  }

  private tilePanel(p: Point): string {
    const s = this.game;
    const i = idx(s, p.x, p.y);
    if (!this.me.explored[i]) return `<div class="ph"><div class="ph-t"><h3>Unknown land</h3><div class="muted small">Here the chart is only rumour.</div></div></div>`;
    const t = TERRAIN[s.terrain[i]];
    const st = settlementAt(s, p.x, p.y);
    const visible = visibleSet(s, s.current)[i];
    const foreign = visible ? armiesAt(s, p.x, p.y).filter((a) => a.owner !== s.current) : [];
    let html = '';
    if (st) {
      const e = economy(s, st), paid = st.owner === s.current ? incomeOf(s, s.current).taxes.find((t) => t.id === st.id) ?? { amount: 0, full: 0 } : null;
      const owner = st.owner == null ? null : s.players[st.owner];
      const mine = st.owner === s.current;
      const wall = wallFactor(st), siege = besieged(s, st);
      const huts = Array.from({ length: Math.max(1, e.size) }, () => icon('hut', 'mi')).join('');
      html += `
        <div class="ph">${owner ? shieldSvg(hex(owner.color), owner.path) : shieldSvg('#9a9286')}<div class="ph-t"><h3>${esc(st.name)}</h3>
          <div class="chips">${st.monastery
            ? `<span class="chip" ${tip('Monastery|A house of monks: rich, and better guarded with every year of peace|It can be plundered, but never ruled')}>${icon('monastery', 'mi')} Monastery</span>`
            : `<span class="chip" ${tip(`${SIZE_NAMES[e.size]}|${owner ? `Ruled by ${owner.name}` : 'Independent'}`)}>${e.size ? huts : icon('flag', 'mi')} ${SIZE_NAMES[e.size]}</span>`}</div></div></div>
        ${st.monastery ? '<p class="lore">Monks keep silver altar plate, gilded books and the gifts of kings here, and their storehouse fills again year after year. The longer nobody comes to plunder it, the better it is guarded: first by a few monks, then by knights, at last by a wizard.</p>' : ''}
        ${dividerSvg()}
        <div class="chips">
          ${chip('family', `${st.pop}/${e.popCap}`, 'Families|People living here, and room for more')}
          ${chip('food', String(e.food), 'Food|From the land around; feeds growth')}
          ${chip('goods', String(e.goods), 'Goods|Crafts and trade; become taxes')}
          ${chip('chest', `${st.treasury}/${e.storeCap}`, 'Storehouse|What raiders can carry off', 'gold')}
          ${mine ? chip('gold', `+${paid!.amount}`, `Taxes|Paid to you each month|Tiles to your capital: ${wayHome(s, st)}${!RULES.wayTax ? '|The fuller its storehouse, the more it pays; a raid empties it' : `|Of its tax, ${Math.round(sharePaid(wayHome(s, st), linkedTowns(s, st.owner!).has(st.id)) * 100)}% reaches you: the nearer, the more${linkedTowns(s, st.owner!).has(st.id) ? '|Joined to your capital by road or river: a quarter more, and a third shorter on the way' : ''}`}`, 'gold') : ''}
          ${mine && st.id !== this.me.capitalId && owesTribute(s, st) ? chip('gold', 'tribute', `Winter tribute|A band that comes here before March collects ${tributeDue(s, st, false)} gold, or ${tributeDue(s, st, true)} if a hero leads it`, 'gold') : ''}
          ${mine && riversOpen(s) && onRiver(s, st) ? chip('river', '+25%', 'Boats on the river|From April to October places beside a river pay a quarter more') : ''}
          ${owner && inShadow(s, st) ? chip('flame', 'shadow', isShadowLord(s, owner.id) ? 'Under the shadow|It serves its own: this place pays more' : 'Under the shadow|This place pays a quarter less, and nobody is born here|Clear dens and take settlements from the servants of the mountain to drive it back', isShadowLord(s, owner.id) ? '' : 'bad') : ''}
          ${siege ? chip('sword', 'under siege', 'Under siege|Its defenders do not heal, nobody joins them, and broken gates stay open while the attackers camp beside it', 'bad') : ''}
          ${chip('wall', wall ? `−${wall * 100}%` : '–', wall ? `${wall >= 0.4 ? 'High walls' : wall >= 0.3 ? 'Stone walls' : 'Wooden walls'}|Enemy arrows hit defenders ${wall * 100}% less often|The wall has ${wall >= 0.3 ? 'two gates' : 'one gate'}` : st.breached ? 'No walls|Magic brought them down; the people are raising them again' : 'No walls')}
        </div>
        <div class="sect">${icon('shield')}<span>Militia</span>${st.fire !== undefined ? `<span class="chip bad" ${tip('Burning|It was struck this month|Its defenders come back a few at a time, month by month')}>${icon('flame', 'mi')}</span>` : ''}${st.monastery && st.peace ? `<span class="chip" ${tip(`Left in peace for ${st.peace} month${st.peace === 1 ? '' : 's'}|The longer the peace, the more men guard the silver`)}>${icon('hourglass', 'mi')}${st.peace}</span>` : ''}</div>
        ${visible || mine ? this.figureRow(st.militia, owner ? owner.color : INDEPENDENT_COLOR) : '<span class="muted small">Not in sight</span>'}`;
      if (e.size === 0) html += `<div class="chips"><span class="chip" ${tip('Empty site|Bring a swordsman or archer here to colonise it')}>${icon('flag', 'mi')} Rune-stone site</span></div>`;
      if (st.built.length || (mine && e.size > 0)) html += this.buildPanel(st, mine && e.size > 0 && extendedRules(s), mine && e.size > 0);
    } else {
      const c = castleAt(s, p.x, p.y);
      const den = lairAt(s, p.x, p.y), lair = den?.roams && !visible ? undefined : den;
      if (c) {
        const lv = CASTLE_LEVELS[c.level];
        const lord = c.owner === null ? null : s.players[c.owner];
        html += `<div class="ph">${shieldSvg(hex(lord?.color ?? INDEPENDENT_COLOR), lord?.path ?? '')}<div class="ph-t"><h3>${lv.name}</h3>
        <div class="chips">${chip('castle', lord?.name ?? capFirst(castleName(s, c)), `${lv.name}|Its garrison rides out against foes within ${lv.radius} tiles and is back the same day|It leaves lone warriors alone|Its tower sees far|Beat its defenders, or walk into it empty, to take it`)}
          ${c.breached ? chip('wall', '–', 'No walls|Magic brought them down; the garrison is raising them again') : chip('wall', `−${lv.wall * 100}%`, `${lv.wall >= 0.4 ? 'High walls' : lv.wall >= 0.3 ? 'Stone walls' : 'Wooden walls'}|Enemy arrows hit defenders ${lv.wall * 100}% less often`)}
          ${chip('army', `${c.garrison.length}/${garrisonOf(s, c)}`, 'Garrison|One more warrior each month, up to the castle’s strength')}</div></div></div>
        ${visible || c.owner === this.me.id ? this.figureRow(c.garrison, lord?.color ?? INDEPENDENT_COLOR) : '<span class="muted small">Not in sight</span>'}`;
      }
      else if (lair) html += `<div class="ph"><div class="ph-t"><h3>${esc(lairName(lair).replace(/^the /, 'The '))}</h3>
        <div class="muted small">${esc(lair.roams ? ROAMING[lair.kind].name : LAIRS[lair.kind].name)}</div>
        <p class="lore">${esc(lairWoe(lair))}</p>
        <div class="chips">${chip('chest', lair.treasure ? 'gold & more' : 'gold', `Hoard|Defeat the monsters to take it|${lair.roams ? 'They are abroad, and take what they find. Stopping them brings glory' : extendedRules(s) ? 'Now and then hunger drives them out of their lair' : 'Monsters never leave their lairs'}`, 'gold')}</div></div></div>
        ${isDen(s, lair) && lair.seen !== undefined ? `<p class="small muted">${closedDen(s, lair) ? 'Everything in there is awake this month.' : lair.rooms ? 'Some of its chambers have been emptied.' : 'Somebody has been in there before.'}</p>` : ''}
        ${visible ? this.figureRow(lair.units, 0x7a2a22) : '<span class="muted small">Not in sight</span>'}`;
      else if (ruinAt(s, p.x, p.y)) html += `<div class="ph"><div class="ph-t"><h3>Old fort</h3>
        <p class="lore">The legions built it in a month and held it for three hundred years. The roof has gone, but the ditch is still straight.</p>
        <p class="small">A group standing here can restore it for ${FORT_COST} gold: a stone castle, and the old road with it.</p></div></div>`;
      else if (s.fireMountain?.x !== p.x || s.fireMountain.y !== p.y) html += `<div class="ph"><div class="ph-t"><h3>${t.name}</h3></div></div>`;
      if (s.fireMountain?.x === p.x && s.fireMountain.y === p.y) html += `<div class="ph"><div class="ph-t"><h3>${esc(FIRE_MOUNTAIN.name)}</h3>
        <p class="lore">${esc(FIRE_MOUNTAIN.text)}</p></div></div>`;
    }
    const sight = visible ? sightAt(s, p.x, p.y) : undefined;
    if (sight?.beast) html += `<div class="sect">${icon('sword')}<span>${esc(ENCOUNTERS[sight.beast].name)}</span></div><p class="small">It has not gone unnoticed. Whoever steps here will have to deal with it, but it can be walked round.</p>`;
    else if (sight?.meeting && tellingOf(sight.meeting) && (sight.for === undefined || sight.for === this.me.id)) html += `<div class="sect">${icon('quest')}<span>${esc(tellingOf(sight.meeting)!.sign)}</span></div><p class="small">Go there to find out more.</p>`;
    const river = !!s.rivers[i], road = !!s.roads[i], great = river && isGreatRiver(s, i);
    const snow = isWinter(s), byStream = river && !great && extendedRules(s);
    const moveText = s.terrain[i] === 'ocean' ? '1 by ship' : road || byStream ? '1' : snow ? `${t.cost}+1` : river ? `${t.cost}+1` : String(t.cost);
    html += `<div class="sect">${icon('terrain')}<span>${t.name}</span></div><div class="chips">
      ${chip('food', String(t.food + (river ? 1 : 0)), 'Food|What a settlement gets from this land')}
      ${chip('goods', String(t.goods), 'Goods|Crafts from this land')}
      ${chip('boot', moveText, `Move cost|${s.terrain[i] === 'ocean' ? 'Only by longship' : road ? 'Road: 1 on any land' : byStream ? 'Along the stream: 1, as on a road' : snow ? 'Deep snow: +1 off the roads, and the rivers are frozen' : great ? 'Ford the river: +1, or sail it by longship' : river ? 'Ford the stream: +1|Too shallow to sail: longships are carried' : 'Movement points to enter'}`)}
      ${great ? chip('river', 'great river', 'Great river|+1 food · longships sail it as fast as the sea') : river ? chip('river', 'stream', `Stream|+1 food · too shallow for longships, which must be carried${extendedRules(s) ? '|Its bank is as good as a road' : ''}`) : ''}
      ${road ? chip('road', 'road', 'Road|Moving along it costs 1') : ''}</div>`;
    html += this.groupsHere(p) + this.groundItems(p.x, p.y);
    for (const a of foreign) {
      const o = s.players[a.owner];
      html += `<div class="sect">${shieldSvg(hex(o.color), o.path, 'shield xs')}<span>${esc(o.name)}'s army${a.ship ? ' · longship' : ''}</span></div>${this.figureRow(a.units, o.color)}`;
    }
    return html;
  }

  /** Buildings of a settlement as tiles; yours can be built from here. */
  private buildPanel(st: Settlement, canBuild: boolean, canRoad = canBuild): string {
    const s = this.game, me = this.me;
    const BICON: Record<BuildingId, IconName> = { palisade: 'palisade', stoneWalls: 'wall', market: 'market', meadHall: 'hall', musterYard: 'muster', highWalls: 'highwall' };
    const tiles = BUILDING_ORDER.map((id) => {
      const def = BUILDINGS[id];
      if (st.built.includes(id)) return `<span class="btile built" ${tip(`${def.name}|${def.text}`)}>${icon(BICON[id])}<span>${def.name}</span></span>`;
      if (!canBuild) return '';
      const why = cannotBuild(s, me.id, st, id);
      return `<button class="btile" data-panel="build:${id}:${st.id}" ${why ? 'disabled' : ''} ${tip(`${def.name} · ${def.cost} gold|${def.text}${why ? `|${why}` : ''}`)}>${icon(BICON[id])}<span>${def.cost}</span></button>`;
    }).join('');
    const others = canRoad ? s.settlements.filter((t) => t.owner === me.id && t.id !== st.id) : [];
    const roads = others.map((t) => {
      const path = planRoad(s, me.id, st.id, t.id);
      if (!path) return '';
      const cost = roadCost(s, path);
      return cost ? `<option value="${t.id}">${esc(t.name)} · ${path.length - 1} · ${cost}⛁</option>` : '';
    }).join('');
    if (!tiles && !roads) return '';
    return `${tiles ? `<div class="sect">${icon('build')}<span>Buildings</span></div><div class="btiles">${tiles}</div>` : `<div class="sect">${icon('road')}<span>Roads</span></div>`}
      ${roads ? `<div class="road-row" ${tip('Road|Moving along it costs 1 on any land, and it bridges rivers|A settlement joined to your capital by road or river pays a quarter more tax, and the capital gains too')}>${icon('road')}<select id="road-to">${roads}</select>${ibtn(`road:${st.id}`, 'build', 'Build this road')}</div>` : ''}`;
  }

  private overviewPanel(): string {
    const s = this.game, p = this.me;
    const path = PATHS.find((x) => x.id === p.path)!;
    const owned = s.settlements.filter((t) => t.owner === p.id);
    const armies = s.armies.filter((a) => a.owner === p.id);
    return `
      <div class="ph">${shieldSvg(hex(p.color), p.path)}<div class="ph-t"><h3>${esc(p.name)}</h3><div class="muted small">${path.name} · ${path.title}</div></div>
        <span class="help" ${tip('Controls|Drag to pan, scroll to zoom|N next army · C centre · R recruit|G gods · D diplomacy · L realm · X magic · M mute|Enter end turn')}>${icon('help')}</span></div>
      ${dividerSvg()}
      <div class="chips">
        ${chip('gold', `${p.gold}`, this.incomeTip(), 'gold')}
        ${chip('glory', String(p.glory), this.gloryTip())}
        ${chip('hut', String(owned.length), 'Settlements')}
        ${chip('army', `${armies.length}·${armies.reduce((n, a) => n + a.units.length, 0)}`, 'Armies · warriors')}
        ${chip('artefact', String(artefactCount(s, p.id)), 'Artefacts|God-given treasures your heroes carry')}
        ${chip('quest', `${p.quest.completed.length}${s.settings.goal === 'short' ? `/${s.settings.shortGoal}` : ''}`, 'Quests completed')}
        ${chip('son', String(p.sons), 'Sons|Can be sent as hostages')}
        ${chip('daughter', String(p.daughters), 'Daughters|Can be married to gods or allies')}
      </div>
      <div class="sect">${icon('recruit')}<span>Volunteers in your capital</span></div>
      ${this.figureRow(p.volunteers, p.color)}
      ${this.hallTreasures()}
      ${this.questSummary()}
      ${this.taleSummary()}
      ${p.blessings.length ? `<div class="sect">${icon('blessing')}<span>Blessings</span></div><div class="chips">${p.blessings.map((b) =>
        `<span class="chip" ${tip(`${b.name}|+1 ${b.yield} on ${b.terrain === 'grass' ? 'grassland' : b.terrain}`)}>${icon('blessing', 'mi')}${esc(b.name)}</span>`).join('')}</div>` : ''}`;
  }

  /** What else is going on: a tale that waits somewhere, a sworn enemy, the winter round. */
  private taleSummary(): string {
    const s = this.game, p = this.me, tale = p.tale && tellingOf(p.tale.step), foe = p.sworn?.unit !== undefined && p.sworn.owner >= 0 ? s.players[p.sworn.owner] : null;
    const owing = stillOwing(s, p.id);
    const link = (at: Point, name: string) => `<button type="button" class="link place" data-panel="goto:${at.x}:${at.y}">${esc(name)}</button>`;
    return `${tale ? `<div class="sect">${icon('book')}<span>A tale</span></div><p class="small">${link(p.tale!, tale.sign)}</p>` : ''}
      ${foe ? `<div class="sect">${icon('sword')}<span>A sworn enemy</span></div><p class="small"><b>${esc(p.sworn!.name)}</b> · ${esc(foe.name)}</p>` : ''}
      ${owing.length ? `<div class="sect">${icon('gold')}<span>Winter tribute</span></div><p class="small">${owing.slice(0, 6).map((x) => link(x, x.name)).join(', ')}${owing.length > 6 ? ' …' : ''}</p>` : ''}`;
  }

  private questSummary(): string {
    const s = this.game, p = this.me;
    const q = activeQuest(p);
    if (!q) return availableQuests(p, this.game).length
      ? `<div class="sect">${icon('quest')}<span>No quest</span></div><button class="primary" data-panel="gods" ${tip('Open the gods (G)')}>${icon('gods')}Choose a quest</button>` : '';
    const pr = progress(s, p.id, objectiveOf(this.game, p, q)), way = q.final ? secondWay(s, p.id) : null;
    const pct = Math.min(100, Math.round((pr.value / Math.max(1, pr.target)) * 100));
    return `<div class="sect">${icon('quest')}<span>Quest</span></div>
      <div class="qsum" data-panel="gods" ${tip(`${q.god} ${q.epithet}|${taleOf(s, q).title}|${taskOf(s, p.id, q)}`)}>${portrait(q.god, q.path, 'portrait small')}
        <div><b>${esc(q.god)}</b><div class="small">${esc(taskOf(s, p.id, q))}</div>
        <div class="bar"><div style="width:${pct}%"></div></div><div class="small muted">${Math.min(pr.value, pr.target)} / ${pr.target}</div>${way ? `<div class="small"><span>Or</span>: <span>${esc(way.task)}</span></div><div class="small muted">${Math.min(way.value, way.target)} / ${way.target}${way.held ? ` · <span>Months held: ${way.held}</span>` : ''}</div>` : ''}</div></div>`;
  }

  private onPanelAction(action: string): void {
    const s = this.game;
    const a = this.selected;
    switch (action) {
      case 'colonize': {
        if (!a) return;
        return this.colonizeWith(a);
      }
      case 'split': {
        if (this.detachPicked()) this.toast('The chosen warriors form a new army.');
        break;
      }
      case 'splitall': {
        if (!a) return;
        const err = splitAll(s, a.id);
        this.toast(err ?? 'Every warrior now marches alone.');
        this.unpick();
        break;
      }
      case 'joinall': {
        const at = a ?? this.info;
        if (!at) return;
        const id = joinAll(s, s.current, at.x, at.y);
        if (id != null) this.selectedArmyId = id;
        this.unpick();
        this.toast('The warriors gather under one banner.');
        break;
      }
      case 'gods': return this.showGods();
      case 'clear':
        if (a) a.dest = undefined;
        this.pending = null;
        break;
      case 'deselect': return this.deselect();
      case 'gear': if (a) this.showGear(a.id); return;
      case 'growth': if (a) this.showGrowth(a.units.find((u) => u.grows?.length)?.id); return;
      case 'cast': if (a) this.showMagic(a.id); return;
      case 'go': return this.goArmy();
      case 'wait': return this.waitArmy();
      case 'skip': return this.skipArmy();
      case 'hold': return this.holdArmy();
      case 'recruit':
        return this.showRecruit();
      case 'site':
        if (a) { this.info = { x: a.x, y: a.y }; this.selectedArmyId = null; this.pending = null; }
        break;
      case 'sail-coast':
      case 'sail-mid':
      case 'sail-open': {
        if (!a) return;
        a.sail = action.slice(5) as SailMode;
        a.dest = undefined;
        if (a.sail === 'open') this.toast('Out into the open sea: beware storms and serpents.');
        break;
      }
      case 'restore': {
        if (!a) return;
        const why = restoreFort(s, a);
        if (!why) sound.play('build');
        this.toast(why ?? 'Smoke rises from the old fort again.');
        break;
      }
      case 'castle': {
        if (!a) return;
        const msg = buildCastle(s, a.id);
        if (!msg) sound.play('build');
        this.toast(msg ?? 'Your warriors raise the castle and man its walls.');
        break;
      }
      default: {
        const [kind, x, y] = action.split(':');
        if (kind === 'build') {
          const msg = build(s, s.current, Number(y), x as BuildingId);
          if (!msg) sound.play('build');
          this.toast(msg ?? `The ${BUILDINGS[x as BuildingId].name.toLowerCase()} ${/walls$/.test(BUILDINGS[x as BuildingId].name) ? 'are' : 'is'} built.`);
        } else if (kind === 'road') {
          const to = Number(($('road-to') as HTMLSelectElement | null)?.value ?? 0);
          const msg = buildRoad(s, s.current, Number(x), to);
          if (!msg) sound.play('build');
          this.toast(msg ?? 'The road is laid.');
        } else if (kind === 'goto') {
          this.focusOn(Number(x), Number(y));
          this.info = { x: Number(x), y: Number(y) };
          this.selectedArmyId = null;
          this.pending = null;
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
    const st = settlementAt(s, x, y), land = st ? null : waterAt(s, x, y) ?? regionAt(s, x, y);
    const a = this.selected;
    const cost = a ? stepCost(s, a, x, y) : TERRAIN[t].cost;
    const river = s.rivers[i] && t !== 'ocean' ? (isGreatRiver(s, i) ? ' · great river (longships)' : ' · stream') : '';
    el.textContent = `(${x}, ${y}) ${TERRAIN[t].name}${river}${st ? ` · ${st.name}` : ''}${land ? ` · ${land.name}` : ''}${a && isFinite(cost) ? ` · move cost ${cost}` : ''}`;
  }

  // ─── Dialogs ───────────────────────────────────────────────────────────

  private modal(html: string, buttons: ModalButton[], opts: { opaque?: boolean; look?: 'start' | 'cinema' } = {}): HTMLElement {
    const backdrop = $('modal-backdrop');
    const box = $('modal');
    this.savesOpen = null;
    this.cloudOpen = null;
    backdrop.classList.remove('hidden');
    if (!backdrop.querySelector('.title-scene')) backdrop.insertAdjacentHTML('afterbegin', titleScene());
    backdrop.classList.toggle('opaque', !!opts.opaque);
    backdrop.classList.toggle('start', opts.look === 'start');
    backdrop.classList.toggle('cinema', opts.look === 'cinema');
    setTitleScene(backdrop.querySelector<HTMLImageElement>('.title-scene img')!);
    if (opts.opaque && opts.look !== 'cinema') wakeTitleScene(backdrop.querySelector<HTMLElement>('.title-scene')!);
    box.innerHTML = `${html}<div class="buttons"></div>`;
    if (isPhone()) box.scrollTop = 0;
    const bar = box.querySelector('.buttons')!;
    // The way out is always in the same corner. Only a dialog that asks something also has it among the answers.
    const out = buttons.find((b) => b.label === 'Close') ?? buttons.find((b) => b.label === 'Cancel');
    this.wayOut = !!out && buttons.length === 1;
    if (out) {
      box.insertAdjacentHTML('afterbegin', `<div class="corner"><button type="button" class="shut" data-cancel="1" aria-label="${translate(out.label)}">${icon('cross')}</button></div>`);
      box.querySelector('.shut')!.addEventListener('click', async () => {
        const page = box.firstElementChild, keep = (await out.onClick?.()) === false;
        if (!keep && box.firstElementChild === page) this.closeModal();
      });
    }
    for (const b of buttons) {
      if (b.label === 'Close' || this.wayOut) continue;
      const btn = document.createElement('button');
      const ic = BUTTON_ICONS[b.label];
      btn.innerHTML = `${ic ? icon(ic) : ''}${esc(b.label)}`;
      if (b.cls) btn.className = b.cls;
      if (b.disabled) btn.disabled = true;
      if (b.cancel || b.label === 'Cancel' || b.label === 'Close') btn.dataset.cancel = '1';
      btn.addEventListener('click', async () => {
        const keep = (await b.onClick?.()) === false;
        if (!keep && box.contains(btn)) this.closeModal();
      });
      bar.appendChild(btn);
    }
    this.modalOpen = true;
    return box;
  }

  /** The dialog open now only tells something: a click beside it closes it too. */
  private wayOut = false;

  private closeModal(): void {
    // Back to the game under the menus, whichever was being looked at.
    if (this.s) useMod(modOf(this.s.settings));
    $('modal-backdrop').classList.add('hidden');
    $('modal').innerHTML = '';
    this.modalOpen = false;
    this.savesOpen = null;
    this.cloudOpen = null;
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
    useMod(this.s ? modOf(this.s.settings) : BASE);
    if (!this.s) for (const id of ['topbar', 'panel', 'bottombar', 'guide']) $(id).classList.add('hidden');
    if (!inGame && cloud.on && !prefs.saves && !cloud.user && !cloud.known) {
      sound.setMood('title');
      applyTheme('neutral');
      return this.showCloud(true);
    }
    const box = this.modal(`
      <div class="title-screen">
        <h1 class="logo-h">${logoSvg('title')}<span class="sr">Axe of Destiny</span></h1>
        <div class="muted tagline">A saga of chieftains and gods</div>
        <div class="menu">
          ${inGame ? `<button data-t="resume" class="primary">${icon('next')}Resume</button>` : ''}
          <div class="mode-pair">
            <button data-t="new-core" class="mode ${inGame ? '' : 'primary'}" ${tip('Classic|The rules of the original saga: open gateways in the walls, castles, roads and monster dens')}>${icon('ship')}<span><b>New Classic game</b><small>As in the old saga</small></span></button>
            <button data-t="new-extended" class="mode ${inGame ? '' : 'primary'}" ${tip('Extended|Everything in Classic, plus settlement buildings, and gates that shut|Choose which game to play by these rules')}>${icon('castle')}<span><b>New Extended game</b><small>More rules, and more than one world</small></span></button>
          </div>
          <button data-t="continue">${icon('hourglass')}Continue (autosave)</button>
          <button data-t="load">${icon('load')}Load game</button>
          <button data-t="import">${icon('scroll')}Import save file…</button>
          <div class="pair">
            <button data-t="hall">${icon('glory')}Hall of fame</button>
            <button data-t="museum">${icon('artefact')}Museum</button>
          </div>
          ${cloud.on ? `<button data-t="cloud">${icon('cloud')}<span>Cloud saves</span><small class="${cloud.user ? '' : 'hidden'}">on</small></button>` : ''}
          <div class="pair">
            <button data-t="help">${icon('help')}How to play</button>
            <button data-t="sound">${icon('sound')}Sound &amp; battle…</button>
          </div>
        </div>
        <div class="langs" data-raw>${LANGS.map((l) => `<button type="button" data-lang="${l.id}" class="${l.id === lang ? 'on' : ''}">${l.name}</button>`).join('')}</div>
        <div class="disclaimer">Inspired by <i>Hammer of the Gods</i> (1994) · Not affiliated with it or its makers</div>
        <div class="disclaimer copyright"><span data-raw>© 2026 Kosh147</span> · All rights reserved. Credits: see Sound &amp; battle</div>
        <div class="version muted" data-raw>${__APP_VERSION__}</div>
      </div>`, [], { opaque: !inGame, look: inGame ? undefined : 'start' });
    const on = (t: string, fn: () => void) => box.querySelector(`[data-t="${t}"]`)?.addEventListener('click', fn);
    on('resume', () => this.closeModal());
    on('new-core', () => this.showNewGame('core'));
    on('new-extended', () => this.showGames());
    box.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => b.addEventListener('click', async () => {
      await setLang(b.dataset.lang as Lang);
      if (this.s) this.render();
      this.showTitle();
    }));
    on('continue', async () => {
      try {
        await cloud.settled();
        const name = await latestAuto();
        // It went on in two places: let the player see both.
        if (cloud.conflicts.some((k) => k.name === name)) return void this.showSaves('load');
        const s = name ? await loadGame(name) : null;
        if (s) this.startGame(s, false);
        else this.toast('No autosave yet.');
      } catch (err) {
        this.toast(String((err as Error).message ?? err));
      }
    });
    on('load', () => void this.showSaves('load'));
    on('import', () => $<HTMLInputElement>('import-file').click());
    on('hall', () => this.showHall());
    on('museum', () => this.showMuseum());
    on('cloud', () => this.showCloud());
    on('help', () => this.showHelp());
    on('sound', () => this.showSoundSettings());
    if (!inGame) { sound.setMood('title'); applyTheme('neutral'); }
  }

  /** The game in one page, for those who have never seen it. */
  private showHelp(): void {
    const part = (sign: IconName, title: string, text: string) => `<div class="help-row">${icon(sign)}<div><b>${title}</b><p>${text}</p></div></div>`;
    this.modal(`
      <h2>How to play</h2>
      <div class="howto">
        ${part('quest', 'The goal', 'Serve your gods. Each quest fulfilled opens the next tier of the tree, and whoever fulfils the last quest first wins the saga.')}
        ${part('go', 'March', isTouch() ? 'Tap an army, then tap a tile to see the way, and tap it again to go. Press and hold anything to read about it.' : 'Click an army, then click a tile to see the way, and click it again to go. Arrow keys take single steps. Point at anything to read about it.')}
        ${part('sword', 'Fight', 'Walk into an enemy to attack. Move your warriors yourself, or let the battle resolve itself. No more than eight fight in a group, and strong places are held line behind line.')}
        ${part('gold', 'Gold', 'Settlements pay taxes every month; raids and monster dens pay at once. Roads and trade treaties bring more. From your fifth settlement on, and with more than twenty warriors, a part of it stays on the way.')}
        ${this.s && extendedRules(this.s) ? part('flame', 'Dens', 'One group at a time goes into a den, chamber by chamber, and that takes the rest of its month. Its wounds stay with it, and what it finds is yours only when it comes out. The master sits at the bottom with the best of the hoard; you may turn back before you reach him. If nobody comes out, their gear lies there for your next group.') : ''}
        ${part('recruit', 'Warriors', 'Volunteers gather in your capital. More families and more glory bring more of them.')}
        ${part('settle', 'Land', 'A swordsman or an archer can settle at an empty rune stone, or in a place you have taken.')}
        ${part('ship', 'Ships', 'Buy a longship in the capital. Keep near the shore: far out there are storms, and worse.')}
      </div>
      ${isTouch() ? '' : '<p class="muted small"><b>N</b> next army · <b>A</b> move all · <b>G</b> gods · <b>R</b> recruit · <b>D</b> diplomacy · <b>E</b> news · <b>Enter</b> end turn</p>'}`,
    [{ label: 'Close', cls: 'primary', onClick: () => { this.showTitle(); return false; } }]);
  }

  private showSoundSettings(): void {
    const st = sound.settings;
    const now = sound.nowPlaying;
    const box = this.modal(`
      <h2>Sound &amp; battle</h2>
      <div class="form">
        <label>Music</label><input id="vol-music" type="range" min="0" max="1" step="0.05" value="${st.music}" />
        <label>Effects</label><input id="vol-sfx" type="range" min="0" max="1" step="0.05" value="${st.sfx}" />
        <label>Narrator</label><input id="vol-voice" type="range" min="0" max="1" step="0.05" value="${st.voice}" />
        <label for="vol-mute">Mute all</label><input id="vol-mute" type="checkbox" ${st.muted ? 'checked' : ''} />
        <label>Blood and gore</label><select id="pref-gore"><option value="full" ${prefs.gore === 'full' ? 'selected' : ''}>Full saga: heads may roll</option><option value="mild" ${prefs.gore === 'mild' ? 'selected' : ''}>Mild: a little red</option></select>
        <label for="pref-watch">Watch the others move</label><input id="pref-watch" type="checkbox" ${prefs.watch ? 'checked' : ''} />
        <label for="pref-barks">Warriors talk</label><input id="pref-barks" type="checkbox" ${prefs.barks ? 'checked' : ''} />
      </div>
      ${isTouch() ? '' : '<p class="muted small">Press <b>M</b> at any time to mute or unmute.</p>'}
      ${now ? `<p class="muted small"><span>Now playing</span>: <b data-raw>${esc(now.title)} — ${esc(now.by)}</b></p>` : ''}
      <details class="small music-credits"><summary>Music and sound credits</summary>
        <p class="muted">The tracks were compressed and levelled for the game.</p>
        <ul data-raw>${Object.values(TRACKS).map((t) => `<li>“${esc(t.title)}” — <a href="${t.url}" target="_blank" rel="noopener">${esc(t.by)}</a>, <a href="${LICENSE_URL[t.license]}" target="_blank" rel="noopener">${t.license}</a></li>`).join('')}</ul>
        <p class="muted">The sounds were mixed for the game from these recordings:</p>
        <ul data-raw>${SOUND_CREDITS.map((c) => `<li>“${esc(c.title)}” — <a href="${c.url}" target="_blank" rel="noopener">${esc(c.by)}</a>, ${c.license}</li>`).join('')}</ul>
      </details>
      <p class="muted small">The narrator’s voice is computer-made, with the free Kokoro and Piper voices.</p>
      <details class="small music-credits"><summary>Picture credits</summary>
        <p class="muted">The event pictures were drawn for the 1899 Norwegian edition of Snorri’s Sagas of the Kings. They are in the public domain, and were cropped and tinted for the game.</p>
        <p class="muted">The title screens and the opening films show old paintings, also in the public domain.</p>
        <ul data-raw>${Object.values(PAINTINGS).map((q) => `<li><i>${esc(q.title)}</i>${q.year ? `, ${q.year}` : ''} — ${esc(q.by)}</li>`).join('')}</ul>
        <p class="muted">The event pictures of the Slavic tale were engraved for the game from paintings by Vasnetsov and Aivazovsky.</p>
        <p class="muted">The pictures of ladies were engraved for the game from paintings by Leighton, Waterhouse, Collier, Vasnetsov and Vrubel.</p>
        <p class="muted">The relics were redrawn for the game from photographs of the Cleveland Museum of Art (CC0).</p>
        <p class="muted">The event pictures of the Tale of Arna were engraved for the game from paintings by Cole, Martin, Friedrich and Wright of Derby.</p>
        <p data-raw>Halfdan Egedius · Christian Krohg · Gerhard Munthe · Erik Werenskiold · Wilhelm Wetlesen</p>
      </details>`,
    [{ label: 'Close', cls: 'primary', onClick: () => { this.showTitle(); return false; } }]);
    const read = () => sound.setVolumes({
      music: Number(box.querySelector<HTMLInputElement>('#vol-music')!.value),
      sfx: Number(box.querySelector<HTMLInputElement>('#vol-sfx')!.value),
      voice: Number(box.querySelector<HTMLInputElement>('#vol-voice')!.value),
      muted: box.querySelector<HTMLInputElement>('#vol-mute')!.checked,
    });
    box.querySelectorAll('input[id^="vol-"]').forEach((i) => i.addEventListener('input', () => { read(); if (i.id !== 'vol-voice') sound.play('clash'); }));
    box.querySelector('#vol-voice')!.addEventListener('change', () => void sound.say(`${lang}/god/${QUESTS.find((q) => q.path === 'aesir' && q.final)!.id}`));
    box.querySelector<HTMLSelectElement>('#pref-gore')!.addEventListener('change', (e) => { prefs.gore = (e.target as HTMLSelectElement).value as 'full' | 'mild'; savePrefs(); });
    box.querySelector<HTMLInputElement>('#pref-watch')!.addEventListener('change', (e) => { prefs.watch = (e.target as HTMLInputElement).checked; savePrefs(); });
    box.querySelector<HTMLInputElement>('#pref-barks')!.addEventListener('change', (e) => { prefs.barks = (e.target as HTMLInputElement).checked; savePrefs(); });
  }

  /** The opening film, shown once when a new game begins. */
  private showIntro(s: GameState): void {
    const humans = s.players.filter((p) => p.kind === 'human');
    const names = [DEFAULT_NAMES, DEFAULT_NAMES.map((n) => translate(n))];
    const oaths = humans.map((p) => {
      const path = PATHS.find((x) => x.id === p.path)!;
      return {
        text: FILM.oath.replace(/\{(\w+)\}/g, (_, k: string) => ({ name: p.name, people: path.name, path: path.title.toLowerCase(), motto: PATH_LORE[p.path].motto })[k] ?? ''),
        // The narrator knows the four chieftains' own names; anyone else is “a chieftain”.
        line: `oath-${names.some((own) => p.name === own[PATHS.indexOf(path)]) ? '' : 'any-'}${p.path}`,
      };
    });
    const box = this.modal(`
      <div class="opening" aria-label="${FILM.aria}">
        <div class="op-shots"></div>
        <canvas class="op-sky"></canvas>
        <div class="op-title"><b>AXE OF DESTINY</b><i>${FILM.title}</i></div>
        <p class="op-line" aria-live="polite"></p>
        <div class="op-hint">Click for the next picture</div>
      </div>`,
    [{ label: 'Raise the sail', cls: 'primary', onClick: () => { this.startGame(s); return false; } }],
    { opaque: true, look: 'cinema' });
    sound.setMood('title', undefined, 'intro');
    sound.play('horn');
    const spoken = (line: string) => `${lang}/film/${FILM.voice}${line}`;
    const plan = storyboard({
      year: { text: FILM.year.replace('{year}', String(s.year)), line: 'year' },
      dream: { text: FILM.dream, line: 'dream' }, thunder: { text: FILM.thunder, line: 'thunder' },
      oaths, quest: { text: FILM.quest, line: 'quest' },
    });
    plan.captions.forEach((c) => void sound.loadLine(spoken(c.line)));
    playOpening(box.querySelector<HTMLElement>('.opening')!, {
      plan,
      music: () => sound.musicTime('intro'),
      onThunder: () => sound.play('thunder'),
      onCaption: (c) => { if (c) void sound.say(spoken(c.line), 0.6); else sound.hush(); },
    });
  }

  /** The games that are played by the Extended rules. */
  private showGames(): void {
    useMod(BASE);
    const games = [
      { id: BASE, name: 'Northern saga', blurb: 'Odin and Thor, Freya, Loki and Surt: the gods and giants of the Vikings.' },
      ...allMods(),
    ];
    const box = this.modal(`
      <h2>Choose a game</h2>
      <p class="muted small mode-blurb">Every one is played by the Extended rules, with peoples, gods, tales and pictures of its own. Classic always stays as it is.</p>
      <div class="game-cards">${games.map((g) => `
        <button type="button" class="game-card" data-game="${esc(g.id)}">
          <img src="${paintingUrl(tableOf<typeof FILM>('film', g.id).backdrop)}" alt="">
          <span class="game-text"><b>${esc(g.name)}</b><small>${esc(g.blurb)}</small></span>
        </button>`).join('')}
      </div>
      ${allMods().filter((g) => g.notice).map((g) => `<p class="muted small game-notice">${esc(g.notice!)}</p>`).join('')}`,
    [{ label: 'Cancel', onClick: () => { this.showTitle(); return false; } }], { opaque: !this.s || this.s.over });
    box.querySelectorAll<HTMLButtonElement>('[data-game]').forEach((b) =>
      b.addEventListener('click', () => this.showNewGame('extended', b.dataset.game)));
  }

  private showNewGame(rules: Rules, mod = rules === 'core' ? CLASSIC_ID : BASE): void {
    useMod(mod);
    // A game that draws a world of its own offers that first.
    const ownWorld = rules !== 'core' && !!modById(mod)?.tables.worldMap;
    const box = this.modal(`
      <h2>${rules === 'core' ? 'New Classic game' : mod === BASE ? 'New Extended game' : esc(modById(mod)!.name)}</h2>
      ${rules !== 'core' && RULES.special ? `<p class="small ng-rule" ${tip('Extended: everything in Classic, plus settlement buildings (walls, markets, mead-halls), and shut gates that must be battered down.')}><b>${SPECIAL_ABOUT[RULES.special].name}</b> · <span>${SPECIAL_ABOUT[RULES.special].text}</span></p>`
        : `<p class="muted small mode-blurb">${rules === 'core' ? 'Classic: kept close to the original game. Castles, roads and monster dens with their hoards; walls have open gateways, and settlements cannot be built up.'
        : 'Extended: everything in Classic, plus settlement buildings (walls, markets, mead-halls), and shut gates that must be battered down.'}</p>`}
      ${dividerSvg()}
      <div class="path-cards">${PATHS.map((p, i) => `
        <div class="path-card" data-path="${p.id}" ${tip(`${p.name} · ${p.title}|${PATH_LORE[p.id].blurb}`)}>
          ${shieldSvg(hex(p.color), p.id, 'shield lg')}
          <b>${p.name}</b><span class="small muted">${p.title}</span>
          <span class="motto">“${esc(PATH_LORE[p.id].motto)}”</span>
          <input id="ng-name-${i}" maxlength="16" value="${esc(translate(DEFAULT_NAMES[i]))}" />
          <div class="who" data-i="${i}">
            <button type="button" data-k="human" class="${i === 0 ? 'on' : ''}" ${tip('Human|Played at this computer, in turn (hot-seat)')}>${icon('son', 'mi')}Human</button>
            <button type="button" data-k="ai" class="${i === 0 ? '' : 'on'}" ${tip('Computer|Led by the computer, with its Path\'s temperament')}>${icon('computer', 'mi')}AI</button>
          </div></div>`).join('')}
      </div>
      <div class="path-lore" aria-live="polite"></div>
      <div class="form">
        <label>World</label>
        <select id="ng-size">${(Object.keys(MAP_SIZES) as MapSize[]).map((k) =>
          `<option value="${k}" ${k === 'normal' && !ownWorld ? 'selected' : ''}>${k[0].toUpperCase() + k.slice(1)} (${MAP_SIZES[k].width}×${MAP_SIZES[k].height})</option>`).join('')}
          <option value="europe" ${ownWorld ? 'selected' : ''}>Europe in 793: the same map every game</option>
        </select>

        <label>Victory</label>
        <select id="ng-goal">
          <option value="saga">Saga: complete your Path\u2019s final quest</option>
          <option value="short">Short: complete any 10 quests</option>
        </select>
        <label>Difficulty</label>
        <select id="ng-diff">${(Object.keys(DIFFICULTIES) as Difficulty[]).map((k) =>
          `<option value="${k}" ${k === 'normal' ? 'selected' : ''} title="${DIFFICULTIES[k].blurb}">${DIFFICULTIES[k].name}: ${DIFFICULTIES[k].blurb}</option>`).join('')}
        </select>
        <label>Seed</label>
        <input id="ng-seed" value="${randomSeed()}" title="The same seed always creates the same world" />
      </div>
      <details class="ng-more"><summary>A world and a challenge to your own measure</summary>
        <div class="form">
          ${LAND_SLIDERS.map((x) => `<label data-land-row>${x.name}</label><span class="slide" data-land-row><input type="range" data-land="${x.key}" min="${x.min}" max="${x.max}" step="1" value="${x.usual}" /><output>${x.usual}%</output></span>`).join('')}
          ${(Object.keys(TUNABLE) as (keyof typeof TUNABLE)[]).map((k) => `<label>${TUNABLE[k].name}</label><span class="slide"><input type="range" data-tune="${k}" min="${TUNABLE[k].min}" max="${TUNABLE[k].max}" step="${TUNABLE[k].step}" value="${DIFFICULTIES.normal[k]}" /><output></output></span>`).join('')}
        </div>
        <p class="muted small">Land and sea can be chosen only for a new random world. A saga with a challenge of your own scores as Normal at the most.</p>
      </details>
      <label class="ng-guide"><input type="checkbox" id="ng-guide" ${localStorage.getItem('axe.guided') ? '' : 'checked'} /> <span>Guide me through the first months</span></label>`,
    [
      { label: 'Cancel', onClick: () => { if (rules === 'core') this.showTitle(); else this.showGames(); return false; } },
      {
        label: 'Begin the saga', cls: 'primary',
        onClick: () => {
          const val = (id: string) => box.querySelector<HTMLInputElement>(`#${id}`)!.value;
          const seed = Number.parseInt(val('ng-seed'), 10);
          const kinds = PATHS.map((_, i) => (box.querySelector(`.who[data-i="${i}"] .on`) as HTMLElement | null)?.dataset.k === 'human' ? 'human' as const : 'ai' as const);
          if (!kinds.includes('human')) { this.toast('At least one Path must be led by a human.'); return false; }
          const guided = box.querySelector<HTMLInputElement>('#ng-guide')!.checked;
          localStorage.setItem('axe.guided', '1');
          const made = newGame({
            mapSize: (val('ng-size') === 'europe' ? 'normal' : val('ng-size')) as MapSize,
            world: val('ng-size') === 'europe' ? 'europe' : 'random',
            humans: kinds.filter((k) => k === 'human').length,
            kinds,
            seed: Number.isFinite(seed) ? seed : randomSeed(),
            names: PATHS.map((_, i) => val(`ng-name-${i}`)),
            goal: val('ng-goal') as 'saga' | 'short',
            shortGoal: 10,
            difficulty: val('ng-diff') as Difficulty,
            ...(Object.keys(tuning()).length && { tuning: tuning() }),
            ...(Object.keys(land()).length && val('ng-size') !== 'europe' && { land: land() }),
            rules,
            ...(rules === 'extended' && { special: true as const }),
            ...(mod !== BASE && { mod }),
          });
          if (guided) for (const p of made.players) if (p.kind === 'human') beginGuide(made, p.id);
          this.showIntro(made);
        },
      },
    ], { opaque: !this.s || this.s.over });
    box.querySelectorAll<HTMLElement>('.who').forEach((w) => w.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('button');
      if (!b) return;
      w.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      w.closest('.path-card')!.classList.toggle('cpu', b.dataset.k === 'ai');
    }));
    box.querySelectorAll<HTMLElement>('.path-card').forEach((c, i) => c.classList.toggle('cpu', i !== 0));
    // One's own measure. Only what has been moved counts; another level of difficulty puts its own numbers there.
    const tunes = [...box.querySelectorAll<HTMLInputElement>('[data-tune]')], lands = [...box.querySelectorAll<HTMLInputElement>('[data-land]')];
    const level = () => DIFFICULTIES[box.querySelector<HTMLSelectElement>('#ng-diff')!.value as Difficulty];
    const tuning = (): Tuning => Object.fromEntries(tunes.filter((el) => el.dataset.moved).map((el) => [el.dataset.tune!, Number(el.value)]));
    const land = () => Object.fromEntries(lands.filter((el) => el.dataset.moved).map((el) => [el.dataset.land!, Number(el.value) / 100]));
    const tell = (el: HTMLInputElement) => {
      const k = el.dataset.tune, v = Number(el.value);
      el.nextElementSibling!.textContent = k === 'aiIncome' ? `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v * 100))}%` : k ? (k === 'storm' ? `${Math.round(v * 100)}%` : `×${v.toFixed(1)}`) : `${v}%`;
    };
    const reset = () => { for (const el of tunes) { el.value = String(level()[el.dataset.tune as keyof typeof TUNABLE]); delete el.dataset.moved; tell(el); } };
    for (const el of [...tunes, ...lands]) el.addEventListener('input', () => { el.dataset.moved = '1'; tell(el); });
    const sizes = box.querySelector<HTMLSelectElement>('#ng-size')!, drawn = () => box.querySelectorAll<HTMLElement>('[data-land-row]').forEach((el) => el.classList.toggle('off', sizes.value === 'europe'));
    box.querySelector('#ng-diff')!.addEventListener('change', reset);
    sizes.addEventListener('change', drawn);
    reset();
    drawn();
    // The lore of the Path under the pointer; a click on its shield plays its theme.
    const lore = box.querySelector<HTMLElement>('.path-lore')!;
    const showLore = (id: PathId) => {
      const p = PATHS.find((x) => x.id === id)!;
      lore.style.setProperty('--path', hex(p.color));
      lore.innerHTML = `<b>${p.name} · ${p.title}</b> ${esc(PATH_LORE[id].lore)} <span class="muted">${icon('sound', 'mi')}${esc(PATH_LORE[id].music)}</span>`;
    };
    showLore('aesir');
    box.querySelectorAll<HTMLElement>('.path-card').forEach((c) => {
      const id = c.dataset.path as PathId;
      c.addEventListener('mouseenter', () => showLore(id));
      c.addEventListener('focusin', () => showLore(id));
      c.querySelector('svg.shield')?.addEventListener('click', () => { showLore(id); sound.setMood('title', undefined, `map.${id}`); });
    });
  }

  private showHandoff(): void {
    const s = this.game, p = this.me;
    this.modal(`
      <div class="title-screen">
        ${shieldSvg(hex(p.color), p.path, 'shield xl')}
        <h2>${esc(p.name)}, ${esc(this.dateText())} begins</h2>
        <p class="muted">${isTouch() ? `Pass the device to ${esc(p.name)}.` : `Pass the keyboard to ${esc(p.name)}.`}</p>
        ${dividerSvg()}<p class="saying">${esc(sayingFor(s.year + p.id))}</p>
      </div>`,
    [{ label: 'Take my turn', cls: 'primary', onClick: () => { this.showReports(); return false; } }],
    { opaque: true });
  }

  private showReports(): void {
    const s = this.game;
    const msgs = s.reports[s.current] ?? [];
    s.reports[s.current] = [];
    if (msgs.length) this.me.news = [{ turn: s.turn, lines: msgs }, ...(this.me.news ?? [])].slice(0, NEWS_MONTHS);
    this.later = null;
    for (const id of this.me.relics ?? []) toMuseum(id);
    const next = () => {
      // Messengers waiting for an answer come first.
      if (s.diplomacy.proposals.some((x) => x.to === s.current)) { this.showProposal(); return false; }
      const p = this.me;
      if (p.finds?.length) { this.showRelic(next); return false; }
      if (p.event && EVENTS[p.event.id]) { this.showEvent(); return false; }
      if (growing(s, p.id).length) { this.showGrowth(undefined, next); return false; }
      // Phase 2 of a turn: pick a quest if none is active.
      if (!activeQuest(p) && availableQuests(p, this.game).length) { this.showGods(); return false; }
      return true;
    };
    if (!msgs.length) { if (next()) this.closeModal(); return; }
    const questDone = this.me.quest.justCompleted.length > 0;
    if (msgs.some((m) => WAR_NEWS.test(m))) sound.play('war');
    else if (!questDone && msgs.some((m) => PEACE_NEWS.test(m))) sound.play('peace');
    const scene = questDone ? 'quest' : newsScene(msgs.map((m) => readReport(m).text));
    const box = this.modal(`${scene ? eventScene(scene, hex(this.me.color)) : ''}<h2>News of ${esc(this.dateText())}</h2>${newsHtml(s, s.current, msgs)}${this.gossip()}${dividerSvg()}<p class="saying">${esc(sayingFor(s.year * 7 + s.current))}</p>`,
      [{ label: 'Close', cls: 'primary', onClick: next }]);
    this.bindPlaces(box, () => { this.later = next; });
  }

  /** Now and then the road brings word of something that does not matter at all. */
  private gossip(): string {
    const s = this.game, known = s.settlements.filter((t) => t.pop > 0 && !t.monastery && this.me.explored[idx(s, t.x, t.y)]);
    if (s.turn < 2 || !known.length || !sometimes(0.45)) return '';
    return `<div class="gossip"><b>Heard on the road</b><p>${esc(pick(GOSSIP).replaceAll('{place}', pick(known).name))}</p></div>`;
  }

  /** The names of places in a dialog lead there. */
  private bindPlaces(box: HTMLElement, before?: () => void): void {
    box.querySelectorAll<HTMLElement>('[data-at]').forEach((r) => r.addEventListener('click', () => {
      const [x, y, army] = r.dataset.at!.split(':').map(Number);
      before?.();
      this.closeModal();
      this.goTo(x, y, army);
    }));
  }

  /** The news of this month again: what happened while the others took their turns. */
  private showLatest(): void {
    if (!this.s || this.modalOpen) return;
    const last = this.me.news?.[0], now = last?.turn === this.s.turn ? last.lines : null;
    const next = this.later;
    const box = this.modal(`<h2>News of ${esc(this.dateText())}</h2>${now ? newsHtml(this.s, this.eyes, now) : '<p class="muted">Nothing worth telling happened while the others moved.</p>'}`, [
      { label: 'Older news', onClick: () => { this.showRealm('news'); return false; } },
      { label: 'Close', cls: 'primary', onClick: () => { this.later = null; return next ? next() : true; } },
    ]);
    this.bindPlaces(box);
  }

  private confirmAttack(armyId: number, x: number, y: number): void {
    const s = this.game;
    const a = armyById(s, armyId);
    if (!a) return;
    const den = denAt(s, x, y);
    if (den) return this.showDen(armyId, den);
    const d = defendersAt(s, a.owner, x, y);
    const target = targetNameAt(s, a.owner, x, y);
    const wall = d.wall;
    const defOwner = d.armies[0]?.owner ?? d.settlement?.owner ?? d.castle?.owner ?? null;
    const defenderColor = defOwner != null ? s.players[defOwner].color : INDEPENDENT_COLOR;
    const defenderHex = hex(defenderColor);
    const defenderPath = defOwner != null ? s.players[defOwner].path : '';
    // What earlier assaults have done to them, and what a castle is worth.
    const hurt = d.units.filter((u) => u.wounds).length, gates = (d.castle ?? d.settlement)?.assault?.gateHp?.filter((h) => h <= 0).length ?? 0;
    const others = s.armies.filter((o) => o.owner === a.owner && o !== a && o.moves > 0 && Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) === 1).length;
    const worn = [
      hurt ? chip('heart', `${hurt} wounded`, 'Wounded|They have not healed since the last fight') : '',
      wall && gates ? chip('wall', 'gate broken', 'The gate is broken|It stays open while your warriors camp beside the walls') : '',
      others ? chip('army', `${others} more beside`, 'Other groups|Attack with them one after another: the defenders do not heal while your warriors camp here') : '',
      d.castle && d.castle.garrison.length ? chip('gold', `+${castleTrophies(d.castle)}`, 'Trophies|Gold for the arms and stores of the castle, if you win', 'gold') : '',
    ].filter(Boolean);
    sound.play('horn');
    this.modal(`
      <h2>Attack ${esc(target)}?</h2>
      ${dividerSvg()}
      <div class="versus">
        <div class="side">${shieldSvg(hex(this.me.color), this.me.path)}${this.figureRow(a.units, this.me.color)}</div>
        <div class="vs">${icon('sword', 'ico big')}${wall ? `<span class="chip" ${tip(`${wall >= 0.3 ? 'Stone walls' : 'Wooden walls'}|Your arrows hit ${wall * 100}% less often|${extendedRules(s) ? `Batter ${wall >= 0.3 ? 'its two gates' : 'its gate'}: there is no other way in` : `Pass only through ${wall >= 0.3 ? 'its two gateways' : 'its gateway'}`}`)}>${icon('wall', 'mi')}<b>−${wall * 100}%</b></span>` : ''}</div>
        <div class="side">${d.lair ? '' : shieldSvg(defenderHex, defenderPath)}${this.figureRow(d.units, d.lair ? 0x7a2a22 : defenderColor)}</div>
      </div>
      ${d.stage ? `<p class="small">${STANDS[d.stand].next}</p>` : ''}
      ${d.waiting.length ? `<p class="small">${waitingText(d.waiting.length)}</p>` : ''}
      ${worn.length ? `<div class="chips">${worn.join('')}</div>` : ''}
      ${d.settlement?.owner != null ? `<p class="small">${named(s.players[d.settlement.owner])}</p>` : ''}
      ${[...new Set([d.settlement?.owner ?? null, ...d.armies.map((o) => o.owner)])]
        .map((o) => attackWarning(s, a.owner, o, o === d.settlement?.owner ? 'settlement' : 'army'))
        .filter(Boolean).map((w) => `<p class="warn">⚠ <span>${esc(w)}</span></p>`).join('')}`,
    [
      { label: 'Cancel', onClick: () => { a.dest = undefined; this.reboard(); this.render(); } },
      { label: 'Auto-resolve', onClick: () => { this.resolveAttack(armyId, x, y); return false; } },
      { label: 'Fight!', cls: 'primary', onClick: () => { void this.fight(armyId, x, y); return false; } },
    ]);
  }

  // ─── Dens (core/dens.ts) ───

  private denTitle = (l: Lair) => esc(capFirst(lairName(l)));

  /** Before the mouth of a den: who goes in, and how? */
  private showDen(armyId: number, l: Lair): void {
    const s = this.game, a = armyById(s, armyId)!, shut = closedDen(s, l);
    const back = () => { a.dest = undefined; this.reboard(); this.render(); };
    if (shut) { this.modal(`<h2>${this.denTitle(l)}</h2><p>${esc(shut)}</p>`, [{ label: 'Close', cls: 'primary', onClick: back }]); return; }
    chart(s, l, a.owner);
    const LOOKS = ['Your warriors should manage.', 'It will cost blood.', 'Few would come back from the bottom of it. But nobody has to go to the bottom.'];
    const sent = activeQuest(this.me), quest = l.rooms!.some((r) => r.k === 'quest'), lost = l.rooms!.some((r) => r.purse || r.gear?.length);
    sound.play('horn');
    this.modal(`${eventScene('den', hex(this.me.color))}<div class="chapter">${esc(LAIRS[l.kind].name)}</div><h2>${this.denTitle(l)}</h2>
      <p class="tale">${esc(lairWoe(l))}</p>
      ${this.figureRow(a.units, this.me.color)}
      <p class="small"><b>${LOOKS[danger(s, l, a)]}</b></p>
      ${quest && sent ? `<p class="small">${icon('quest', 'mi')} <span>What ${esc(sent.god)} asked for lies in here.</span></p>` : ''}
      ${this.me.tale?.den && this.me.tale.x === l.x && this.me.tale.y === l.y ? `<p class="small">${icon('book', 'mi')} <span>A tale goes on in here.</span></p>` : ''}
      ${lost ? `<p class="small">${icon('chest', 'mi')} <span>Things lie in here that belonged to others.</span></p>` : ''}
      <p class="muted small">Only this group goes in, and it takes the rest of the month. After every chamber it may come out with what it carries.</p>`,
    [
      { label: 'Cancel', onClick: back },
      { label: 'Send them in', onClick: () => { const story = sendIn(s, armyId, l); if (story) this.denStory(armyId, l, story); return false; } },
      { label: 'Go in', cls: 'primary', onClick: () => { if (enterDen(s, armyId, l)) { this.render(); this.showDenInside(l); } return false; } },
    ]);
  }

  /** The chart of the den, and where one can go from here. */
  private showDenInside(l: Lair): void {
    const s = this.game, v = l.visit, a = v && armyById(s, v.army);
    if (!v || !a) return this.closeModal();
    const rooms = l.rooms!, open = openRooms(rooms), hurt = a.units.reduce((n, u) => n + (u.wounds ?? 0), 0);
    const box = this.modal(`<h2>${this.denTitle(l)}</h2>${denMap(l)}
      <div class="den-state">${this.figureRow(a.units, this.me.color)}<div class="chips">
        ${chip('gold', `${v.gold}`, 'Carried|It is yours when they come out. If nobody does, it lies here for whoever goes in next', 'gold')}
        ${hurt ? chip('heart', `${hurt}`, 'Wounds|Nothing heals down here, unless something heals it', 'bad') : ''}
        ${v.bless ? chip(v.bless === 'strong' ? 'sword' : 'shield', '+1', v.bless === 'strong' ? 'Until they come out, every blow is harder (+1 melee)' : 'Until they come out, every warrior is tougher (+1 hp)') : ''}
        ${l.kind === 'wyrm' ? chip(sleeps(l) ? 'sound' : 'flame', sleeps(l) ? 'asleep' : 'awake', sleeps(l) ? 'It sleeps|Fights, falling stones and much gold taken at once will wake it' : 'It is awake|Something has woken it', sleeps(l) ? '' : 'bad') : ''}
      </div></div>
      <div class="choices event den-ways">${open.map((i, n) => `<button class="choice ${rooms[i].k === 'master' ? 'deep' : ''}" data-go="${i}"><i data-raw>${n + 1}</i><b>${esc(signOf(l, i))}</b>${rooms[i].k === 'master' ? `<span class="muted small">Its master. When he falls, the others run with what is left in the other chambers</span>` : ''}</button>`).join('')}</div>`,
    [{ label: 'Come out', onClick: () => { this.cameOut(l); return false; } }]);
    const go = (i: number) => { sound.play('march'); this.enterChamber(l, i); };
    box.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));
    box.querySelectorAll<SVGElement>('[data-room]').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.room))));
  }

  private cameOut(l: Lair, driven = false): void {
    const s = this.game, name = this.denTitle(l), armyId = l.visit?.army, gold = leaveDen(s, l);
    this.denDone(armyId);
    if (gold) sound.play('coins');
    this.modal(`<h2>${name}</h2><p>${driven ? 'Your warriors were driven out.' : 'They are out again, and blink in the daylight.'} ${gold ? `<span>They bring ${gold} gold.</span>` : ''}</p>
      <p class="muted small">The chambers they have emptied stay empty for half a year.</p>`, [{ label: 'Close', cls: 'primary' }]);
  }

  private denDone(armyId?: number): void {
    this.selectedArmyId = armyId !== undefined && armyById(this.game, armyId) ? armyId : null;
    this.previewDest();
    this.letGo();
    this.render();
  }

  private enterChamber(l: Lair, i: number): void {
    const s = this.game, r = l.rooms![i], a = armyById(s, l.visit!.army)!, back = { label: 'Back', onClick: () => { this.showDenInside(l); return false as const; } };
    if (r.foes) {
      const chief = r.k === 'master' ? DEN_MASTERS[l.kind] : null;
      this.modal(`<h2>${esc(chief ? chief.name : signOf(l, i))}</h2>${dividerSvg()}
        ${chief ? `<p class="tale">${esc(l.kind === 'wyrm' && !sleeps(l) ? 'It is awake, and it is looking at you.' : chief.trick)}</p>` : ''}
        <div class="versus">
          <div class="side">${shieldSvg(hex(this.me.color), this.me.path)}${this.figureRow(a.units, this.me.color)}</div>
          <div class="vs">${icon('sword', 'ico big')}</div>
          <div class="side">${this.figureRow(foesIn(l, r), 0x7a2a22)}</div>
        </div>`,
      [back,
        { label: 'Auto-resolve', onClick: () => { const b = prepareRoom(s, l, i, null); autoResolve(b, s); this.chamberFought(l, finishRoom(s, l, i, battleResult(b))); return false; } },
        { label: 'Fight!', cls: 'primary', onClick: () => { void this.fightChamber(l, i); return false; } }]);
      return;
    }
    const title = esc(signOf(l, i));
    if (r.tale && CHAIN_STEPS[r.tale] && !taleHere(s, l, r)) { r.done = true; return this.chamberTold(l, { title: '', text: 'The chamber is empty.', changes: [] }, title); }
    const ask = (html: string, options: { label: string; hint: string; cost?: number; why?: string | null }[], pickOne: (k: number) => RoomTold | null) => {
      const box = this.modal(`${html}${this.figureRow(a.units, this.me.color)}<div class="choices event den-room">${options.map((o, k) => `<button class="choice" data-option="${k}" ${o.why ? 'disabled' : ''}><b>${esc(o.label)}</b>${o.cost ? `<span class="gold">${icon('gold', 'mi')}<span>−${o.cost}</span></span>` : ''}<span class="muted small">${esc(o.why ?? o.hint)}</span></button>`).join('')}</div>`, [back]);
      box.querySelectorAll<HTMLButtonElement>('[data-option]').forEach((b) => b.addEventListener('click', () => { const out = pickOne(Number(b.dataset.option)); if (out) this.chamberTold(l, out); }));
    };
    if (r.k === 'hoard' || r.k === 'quest') {
      if (l.kind !== 'wyrm' || r.k === 'quest') return this.chamberTold(l, takeHoard(s, l, i), title);
      return ask(`<h2>${esc(WYRM_GOLD.title)}</h2><p class="tale">${esc(WYRM_GOLD.text)}</p>`, [WYRM_GOLD.all, WYRM_GOLD.some], (k) => takeHoard(s, l, i, k === 0));
    }
    const step = CHAIN_STEPS[r.tale!], def = step ?? roomTale(r)!;
    ask(`${eventScene(step ? step.scene : r.k === 'captive' ? 'captive' : r.k === 'spring' ? 'spring' : 'den', hex(this.me.color))}<h2>${esc(def.title)}</h2><p class="tale">${esc(def.text)}</p>`,
      def.options.map((o) => ({ label: o.label, hint: o.hint, cost: o.cost, why: step ? barred(s, a, o as never) : barredHere(s, a, o as never) })), (k) => (step ? answerTale(s, l, i, k) : answerRoom(s, l, i, k)));
  }

  /** What came of it, and on. */
  private chamberTold(l: Lair, out: RoomTold, title = ''): void {
    sound.play(out.changes.some((c) => /^[+★]/.test(c)) ? 'coins' : 'turn');
    this.render();
    this.modal(`<h2>${out.title ? esc(out.title) : title}</h2>${out.text ? `<p class="tale">${esc(out.text)}</p>` : ''}${this.changeList(out.changes)}`,
      [{ label: 'Onward', cls: 'primary', cancel: true, onClick: () => { this.showDenInside(l); return false; } }]);
  }

  private changeList = (list: string[]) => (list.length ? `<ul class="changes">${list.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : '');

  private async fightChamber(l: Lair, i: number): Promise<void> {
    const s = this.game;
    if (this.battleScreen.running) return;
    const b = prepareRoom(s, l, i, 0);
    this.closeModal();
    this.modalOpen = true;
    sound.setMood('battle', this.me.path, 'battle.monster');
    const result = await this.battleScreen.run(s, b, { attackerName: this.me.name, attackerColor: this.me.color, defenderName: translate(l.rooms![i].k === 'master' ? DEN_MASTERS[l.kind].name : lairName(l)), defenderColor: 0x7a2a22, attackerRace: RACE_OF_PATH[this.me.path] });
    this.modalOpen = false;
    sound.setMood('map', this.me.path, this.seasonCue());
    this.chamberFought(l, finishRoom(s, l, i, result));
  }

  private chamberFought(l: Lair, out: RoomFought): void {
    const s = this.game, armyId = l.visit?.army ?? armiesAt(s, l.x, l.y).find((a) => a.owner === s.current)?.id, losses = `<div class="kv"><span>You lost</span><span>${summarize(out.battle.attackerLosses)}</span><span>They lost</span><span>${summarize(out.battle.defenderLosses)}</span></div>`;
    sound.play(out.won ? 'victory' : 'defeat');
    if (!out.alive) {
      this.denDone();
      this.modal(`${eventScene('slain', hex(this.me.color))}<h2>Defeat</h2><p>None of them came out again.</p>${losses}<p class="muted small">What they carried lies there still. Another group can fetch it, if it gets so far.</p>`, [{ label: 'Close', cls: 'primary' }]);
    } else if (out.cleared) this.denCleared(armyId!, l, losses, out.changes, out.cleared);
    else if (!out.won) this.cameOut(l, true);
    else {
      this.render();
      this.modal(`<h2>The chamber is clear</h2>${losses}${this.changeList(out.changes)}`, [{ label: 'Onward', cls: 'primary', cancel: true, onClick: () => { this.showDenInside(l); return false; } }]);
    }
  }

  private denCleared(armyId: number, l: Lair, html: string, changes: string[], c: { gold: number; relic?: boolean; tale?: string }): void {
    this.denDone(armyId);
    this.modal(`${eventScene('lair', hex(this.me.color))}<div class="chapter">${this.denTitle(l)}</div><h2>${esc(DEN_MASTERS[l.kind].name)}: slain</h2>${html}
      ${this.changeList([...new Set([`+${c.gold} gold`, ...changes.filter((x) => !/^\+\d+ gold$/.test(x)), ...(c.relic ? ['Something old lies among it: you will look at it at home'] : [])])])}
      <p class="muted small quip">${esc(pick(VICTORY_QUIPS))}</p>`,
    [{ label: 'Close', cls: 'primary', onClick: () => { if (!c.tale || !armyById(this.game, armyId)) return; this.showMeeting(armyId, c.tale); return false; } }]);
  }

  /** How it went, told by those who were sent in alone. */
  private denStory(armyId: number, l: Lair, story: DenStory): void {
    const log = `<ol class="den-log">${story.steps.map((x) => `<li><b>${esc(x.title)}</b>${x.changes.length ? ` <span class="small">${x.changes.map((c) => `<span>${esc(c)}</span>`).join(' · ')}</span>` : ''}</li>`).join('')}</ol>`;
    sound.play(story.end === 'dead' ? 'defeat' : story.end === 'cleared' ? 'victory' : 'coins');
    if (story.end === 'cleared') return this.denCleared(armyId, l, log, [], story);
    this.denDone(armyId);
    const dead = story.end === 'dead';
    this.modal(`<h2>${this.denTitle(l)}</h2>${log}<p>${dead ? 'None of them came out again.' : story.steps.length ? `They did not go to the bottom of it, and came back with ${story.gold} gold.` : 'They looked in, and thought better of it.'}</p>
      ${dead ? '<p class="muted small">What they carried lies there still. Another group can fetch it, if it gets so far.</p>' : ''}`, [{ label: 'Close', cls: 'primary' }]);
  }

  /** A sea serpent rises beside the ship: fight it on the tactical screen, with nowhere to run. */
  private async fightSerpent(armyId: number): Promise<void> {
    const s = this.game;
    if (!armyById(s, armyId) || this.battleScreen.running) return;
    const b = prepareSerpentBattle(s, armyId, serpentsFor(s), 0);
    this.closeModal();
    this.modalOpen = true;
    sound.setMood('battle', this.me.path, 'battle.monster');
    const result = await this.battleScreen.run(s, b, {
      attackerName: this.me.name,
      attackerColor: this.me.color,
      defenderName: translate('Sea serpent'),
      defenderColor: 0x2f6b4f,
      attackerRace: RACE_OF_PATH[this.me.path],
    });
    this.modalOpen = false;
    sound.setMood('map', this.me.path, this.seasonCue());
    const out = finishSerpentBattle(s, armyId, result);
    this.selectedArmyId = out.won ? armyId : null;
    this.render();
    sound.play(out.won ? 'victory' : 'defeat');
    this.modal(`${eventScene(out.won ? 'serpent' : 'drowned', hex(this.me.color))}
      <h2>${out.won ? 'The serpent is slain!' : 'Lost at sea'}</h2>
      <p>${out.won ? `Your warriors slew a sea serpent in the open sea: +${out.gold} gold, and great glory.` : 'A sea serpent dragged your longship and all its crew into the deep.'}</p>`,
    [{ label: 'Close', cls: 'primary' }]);
  }

  /** Something in the wild bars the way: fight, let the skalds tell of it, or slip away. */
  private showEncounter(armyId: number, kind: EncounterKind, cornered = false): void {
    const s = this.game, a = armyById(s, armyId);
    if (!a) return;
    const def = ENCOUNTERS[kind], foes = encounterFoes(s, a, kind);
    const auto = () => { this.closeModal(); this.encounterOver(armyId, kind, settleEncounter(s, armyId, kind, foes, true)!); return false; };
    sound.play('horn');
    this.modal(`
      ${this.landLine(a)}<h2>${def.name}!</h2>
      ${dividerSvg()}
      <p>${esc(def.text)}</p>
      <div class="versus">
        <div class="side">${shieldSvg(hex(this.me.color), this.me.path)}${this.figureRow(a.units, this.me.color)}</div>
        <div class="vs">${icon('sword', 'ico big')}</div>
        <div class="side">${this.figureRow(foes, 0x7a2a22)}</div>
      </div>
      <p class="muted small">${def.treasure ? `Prize: ${def.gold[0]} to ${def.gold[1]} gold, and perhaps a treasure.` : `Prize: ${def.gold[0]} to ${def.gold[1]} gold.`}${canSlipAway(kind) && !cornered ? ' Slipping away costs the rest of this month’s march.' : ''}</p>`,
    [
      ...(canSlipAway(kind) && !cornered ? [{ label: 'Slip away', cancel: true, onClick: () => { slipAway(s, armyId); this.previewDest(); this.letGo(); this.render(); } }] : []),
      { label: 'Auto-resolve', onClick: auto },
      { label: 'Fight!', cls: 'primary', onClick: () => { void this.fightEncounter(armyId, kind, foes); return false; } },
    ]);
  }

  /** A page of the book for every land that was set foot in for the first time; then on with what is in hand. */
  private readLands(found: Found[] | undefined, then: () => void): void {
    const next = found?.[0], s = this.game;
    if (!next) return then();
    const p = this.me, r: Region = next.region, q = next.sight;
    // Lands found on the same march have had their pages written already.
    const chapter = chapters(p).findIndex((c) => c[0]?.k === 'land' && c[0].id === r.id);
    const words = q ? LAND_RUMOURS : LAND_QUIET;
    sound.play('quest');
    this.modal(`<div class="book page">${landHead(s, r, chapter)}
      <p class="rumour"><span>${esc(words[r.id % words.length])}</span>${q ? ` <button type="button" class="link place" data-look="${q.x}:${q.y}">${esc(q.beast ? ENCOUNTERS[q.beast].name : tellingOf(q.meeting!)!.sign)}</button>` : ''}</p></div>`,
    [{ label: 'Onward', cls: 'primary', cancel: true, onClick: () => { this.closeModal(); this.readLands(found!.slice(1), then); return false; } }])
      .querySelector<HTMLElement>('[data-look]')?.addEventListener('click', () => { this.closeModal(); this.readLands(found!.slice(1), then); if (!this.modalOpen) this.focusOn(q!.x, q!.y); });
  }

  /** The named land a place lies in, if it is out in the wild and known. */
  private landOf(p: Point): Region | null {
    return this.me.explored[idx(this.game, p.x, p.y)] ? regionAt(this.game, p.x, p.y) : null;
  }
  private landLine(p: Point): string {
    const r = this.landOf(p);
    return r ? `<div class="chapter">${esc(r.name)}</div>` : '';
  }

  /** Someone waits on the way with a story: what will the band do? */
  private showMeeting(armyId: number, id: string): void {
    const s = this.game, a = armyById(s, armyId), def = tellingOf(id);
    if (!a || !def) return;
    const picture = eventScene(def.scene, hex(this.me.color));
    sound.play('horn');
    const land = this.landLine(a);
    const box = this.modal(`${picture}${land}
      <h2>${esc(def.title)}</h2>
      <p class="tale">${esc(def.text)}</p>
      ${this.figureRow(a.units, this.me.color)}
      <div class="choices event">${def.options.map((o, i) => {
        const why = barred(s, a, o);
        return `<button class="choice" data-option="${i}" ${why ? 'disabled' : ''}><b>${esc(o.label)}</b>${o.cost ? `<span class="gold">${icon('gold', 'mi')}<span>−${o.cost}</span></span>` : ''}<span class="muted small">${esc(why ?? o.hint)}</span></button>`;
      }).join('')}</div>`, []);
    box.querySelectorAll<HTMLButtonElement>('[data-option]').forEach((btn) => btn.addEventListener('click', () => {
      const out = answerMeeting(s, armyId, id, Number(btn.dataset.option));
      if (!out) return;
      sound.play(out.fight ? 'horn' : out.changes.some((c) => /^[+★]/.test(c)) ? 'coins' : 'turn');
      this.previewDest();
      this.letGo();
      this.render();
      const kind = out.fight;
      this.modal(`${picture}${land}<h2>${esc(def.title)}</h2><p class="tale">${esc(out.text)}</p>
        ${out.changes.length ? `<ul class="changes">${out.changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}`,
      [{ label: kind ? 'To arms!' : 'Close', cls: 'primary', onClick: () => { if (!kind) return; this.showEncounter(armyId, kind, true); return false; } }]);
    }));
  }

  private async fightEncounter(armyId: number, kind: EncounterKind, foes: Unit[]): Promise<void> {
    const s = this.game;
    if (!armyById(s, armyId) || this.battleScreen.running) return;
    const b = prepareEncounter(s, armyId, foes, 0);
    this.closeModal();
    this.modalOpen = true;
    sound.setMood('battle', this.me.path, 'battle.monster');
    const result = await this.battleScreen.run(s, b, {
      attackerName: this.me.name,
      attackerColor: this.me.color,
      defenderName: translate(ENCOUNTERS[kind].name),
      defenderColor: 0x7a2a22,
      attackerRace: RACE_OF_PATH[this.me.path],
    });
    this.modalOpen = false;
    sound.setMood('map', this.me.path, this.seasonCue());
    this.encounterOver(armyId, kind, finishEncounter(s, armyId, kind, result));
  }

  private encounterOver(armyId: number, kind: EncounterKind, out: EncounterOutcome): void {
    const s = this.game, left = !!armyById(s, armyId), sea = kind === 'kraken';
    this.selectedArmyId = left ? armyId : null;
    this.previewDest();
    this.letGo();
    this.render();
    sound.play(out.won ? 'victory' : 'defeat');
    this.modal(`${eventScene(out.won ? (sea ? 'serpent' : 'lair') : sea ? 'drowned' : left ? 'defeat' : 'slain', hex(this.me.color))}
      <h2>${out.won ? 'Victory!' : 'Defeat'}</h2>
      <p>${out.won ? `The way is clear, and your warriors carry off ${out.gold} gold.` : left ? 'Your warriors were driven back.' : 'None of them came home.'}</p>
      ${out.treasure ? `<p class="treasure mid">${itemPic({ name: out.treasure, slot: 'charm' }, 'ipic big')}<b>${esc(out.treasure)}</b></p>` : ''}`,
    [{ label: 'Close', cls: 'primary', onClick: () => { if (!out.stoodOut || !armyById(s, armyId)) return; this.showMeeting(armyId, stoodOutTale(armyById(s, armyId)!)); return false; } }]);
  }

  /** A hero has learnt something: what? */
  private showGrowth(unitId?: number, then?: () => boolean): void {
    const s = this.game, all = growing(s, s.current), now = all.find((g) => g.unit.id === unitId) ?? all[0];
    if (!now) { if (!then || then()) this.closeModal(); return; }
    const u = now.unit;
    sound.play('quest');
    const box = this.modal(`<div class="growth">${figureImg(u.type, this.me.color, 'fig xl', RACE_OF_PATH[this.me.path], isLady(u))}</div>
      <h2>${esc(heroName(u))}</h2>
      <p class="muted">${esc(nameOf(u.type, this.me.path))} · ${`Battles won: ${u.wins ?? 0}`}</p>
      <p class="tale">${isLady(u) ? 'Whoever has come through so much is no longer the one who set out. What has she brought back?' : 'Whoever has come through so much is no longer the one who set out. What has he brought back?'}</p>
      <div class="choices event">${u.grows!.map((k) => `<button class="choice" data-trait="${k}"><b>${HERO_TRAITS[k].name}</b><span class="muted small">${HERO_TRAITS[k].text}</span></button>`).join('')}</div>`, []);
    box.querySelectorAll<HTMLButtonElement>('[data-trait]').forEach((b) => b.addEventListener('click', () => {
      learn(s, u, b.dataset.trait as HeroTrait);
      this.render();
      if (then) return this.showGrowth(undefined, then);
      this.closeModal();
      this.toast(isLady(u) ? `From now on they call her ${heroName(u)}.` : `From now on they call him ${heroName(u)}.`);
    }));
  }

  /** Fight the battle on the tactical screen. */
  private async fight(armyId: number, x: number, y: number): Promise<void> {
    const s = this.game;
    const a = armyById(s, armyId);
    if (!a || this.battleScreen.running) return;
    const d = defendersAt(s, a.owner, x, y);
    const defOwner = d.armies[0]?.owner ?? d.settlement?.owner ?? d.castle?.owner ?? null;
    const b = prepareBattle(s, armyId, x, y, 0);
    this.closeModal();
    this.modalOpen = true; // block map input while the battle screen is up
    sound.setMood('battle', this.me.path, d.lair ? 'battle.monster' : d.settlement ? 'battle.siege' : 'battle.field');
    const result = await this.battleScreen.run(s, b, {
      attackerName: this.me.name,
      attackerColor: this.me.color,
      defenderName: targetNameAt(s, a.owner, x, y),
      defenderColor: d.lair ? 0x7a2a22 : defOwner != null ? s.players[defOwner].color : INDEPENDENT_COLOR,
      attackerRace: RACE_OF_PATH[this.me.path],
      defenderRace: defOwner != null ? RACE_OF_PATH[s.players[defOwner].path] : 'man',
    });
    this.modalOpen = false;
    sound.setMood('map', this.me.path, this.seasonCue());
    void this.showBattleOutcome(armyId, finishAttack(s, armyId, x, y, result), x, y);
  }

  private resolveAttack(armyId: number, x: number, y: number): void {
    if (this.battleScreen.running) return;
    this.closeModal();
    void this.showBattleOutcome(armyId, attack(this.game, armyId, x, y), x, y);
  }

  private async showBattleOutcome(armyId: number, out: ReturnType<typeof attack>, x: number, y: number): Promise<void> {
    const s = this.game;
    // The victors are seen to march in before the news covers the map.
    await new Promise<void>((done) => void this.afterMarch(armyId, done));
    const b = out.battle;
    if (out.broken) return this.showBroken(armyId, out, out.broken, x, y);
    sound.play(out.won ? 'victory' : 'defeat');
    const html = `
      ${eventScene(out.won ? (out.lairCleared ? 'lair' : 'victory') : armyById(s, armyId) ? 'defeat' : 'slain', hex(this.me.color))}
      <h2>${out.won ? 'Victory!' : 'Defeat'}</h2>
      <p>${out.won ? `${esc(capFirst(out.targetName))} has fallen after ${b.rounds} round${b.rounds === 1 ? '' : 's'} of slaughter.` : `Your warriors could not overcome ${esc(out.targetName)}.`}</p>
      <div class="kv">
        <span>You lost</span><span>${summarize(b.attackerLosses)}</span>
        <span>They lost</span><span>${summarize(b.defenderLosses)}</span>
      </div>
      ${out.trophies ? `<p class="gold">${icon('gold', 'mi')} <span>Trophies from the castle: +${out.trophies} gold.</span></p>` : ''}
      ${out.glory ? `<p class="small">${icon('glory', 'mi')} <span>Glory ${out.glory > 0 ? '+' : '−'}${Math.abs(out.glory)}</span></p>` : ''}
      ${out.relics?.length ? `<p class="gold">${out.relics.map((n) => itemPic(s.items.find((i) => i.name === n) ?? { name: n, slot: 'charm' })).join('')} <span>Left lying where the bearer fell, for another hero to take up:</span> ${out.relics.map((n) => { const it = s.items.find((i) => i.name === n && i.holder === null); return it ? `<button type="button" class="link place" data-at="${it.x}:${it.y}">${esc(n)}</button>` : `<b>${esc(n)}</b>`; }).join(', ')}</p>` : ''}
      ${!out.won && armyById(s, armyId) ? '<p class="muted small">The survivors fall back to where they attacked from.</p>' : ''}
      ${!armyById(s, armyId) ? '<p class="muted small">None of your warriors survived. May the Valkyries find them.</p>' : ''}
      <p class="muted small quip">${esc(pick(out.won ? VICTORY_QUIPS : DEFEAT_QUIPS))}</p>`;
    if (out.won && out.settlementId != null) {
      const sid = out.settlementId, house = settlementById(s, sid);
      // Monks have nothing but their silver: no choice to be made.
      this.modal(html + (house?.monastery ? `<p class="muted">${house.pop} families · storehouse holds ${house.treasury} gold</p>` : ''), [house?.monastery
        ? { label: 'Plunder', cls: 'primary', onClick: () => { this.takePlace(armyId, sid, 'plunder'); return false; } }
        : { label: 'Enter the settlement', cls: 'primary', onClick: () => { this.showVictoryChoice(armyId, sid); return false; } }]);
    } else {
      if (!armyById(s, armyId)) this.selectedArmyId = null;
      // A strong place falls to one group after another: the next can go in at once.
      const next = !out.won && s.armies.filter((o) => o.owner === s.current && o.id !== armyId && o.moves > 0 && Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) === 1
        && isFinite(stepCost(s, o, x, y))).sort((p, q) => q.units.length - p.units.length)[0];
      const foes = defendersAt(s, s.current, x, y), left = next ? [...foes.units, ...foes.waiting] : [];
      this.bindPlaces(this.modal(html + (next && left.length ? `<p class="small"><span>${left.length === 1 ? 'One defender is left.' : `${left.length} defenders are left.`}</span> <span>Their wounds stay open and their gates broken while your warriors camp beside them.</span></p>` : ''), [
        { label: 'Close', cls: next && left.length ? undefined : 'primary', onClick: () => this.render() },
        ...(next && left.length ? [{ label: `Send in the next group (${next.units.length})`, cls: 'primary', onClick: () => { this.selectedArmyId = next.id; this.render(); this.confirmAttack(next.id, x, y); return false as const; } }] : []),
      ]));
    }
  }

  /** Those who stood in front are beaten, and the rest have fallen back: go on, send in others, or hold what is taken. */
  private showBroken(armyId: number, out: ReturnType<typeof attack>, broken: NonNullable<ReturnType<typeof attack>['broken']>, x: number, y: number): void {
    const s = this.game, a = armyById(s, armyId), foes = defendersAt(s, s.current, x, y);
    sound.play('horn');
    const next = s.armies.filter((o) => o.owner === s.current && o.id !== armyId && o.moves > 0 && Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) <= 1
      && isFinite(stepCost(s, o, x, y))).sort((p, q) => q.units.length - p.units.length)[0];
    const on = (id: number) => () => { this.selectedArmyId = id; this.render(); this.confirmAttack(id, x, y); return false as const; };
    const fresher = !!next && next.units.length >= (a?.units.length ?? 0);
    this.bindPlaces(this.modal(`
      ${eventScene('raid', hex(this.me.color))}
      <h2>${STANDS[broken.stand].taken}</h2>
      <p>${STANDS[broken.next].next} <span>${broken.left === 1 ? 'One defender is left.' : `${broken.left} defenders are left.`}</span></p>
      <div class="versus">
        <div class="side">${shieldSvg(hex(this.me.color), this.me.path)}${a ? this.figureRow(a.units, this.me.color) : ''}</div>
        <div class="vs">${icon('sword', 'ico big')}</div>
        <div class="side">${this.figureRow([...foes.units, ...foes.waiting], foes.lair ? 0x7a2a22 : this.colorOf(foes))}</div>
      </div>
      <div class="kv">
        <span>You lost</span><span>${summarize(out.battle.attackerLosses)}</span>
        <span>They lost</span><span>${summarize(out.battle.defenderLosses)}</span>
      </div>
      <p class="muted small">What you have taken stays yours while your warriors camp beside it.</p>`,
    [
      // To hold what is taken is a month's work.
      { label: 'Hold here', onClick: () => { if (a) exhaust(a); this.letGo(); this.render(); } },
      ...(next ? [{ label: `Send in the next group (${next.units.length})`, cls: fresher ? 'primary' : undefined, onClick: on(next.id) }] : []),
      ...(a && a.moves > 0 ? [{ label: `Press on (${a.units.length})`, cls: fresher ? undefined : 'primary', onClick: on(armyId) }] : []),
    ]));
  }

  private colorOf(d: ReturnType<typeof defendersAt>): number {
    const o = d.armies[0]?.owner ?? d.settlement?.owner ?? d.castle?.owner ?? null;
    return o === null ? INDEPENDENT_COLOR : this.game.players[o].color;
  }

  /** Do to a beaten place what was chosen, and tell what came of it. */
  private takePlace(armyId: number, settlementId: number, choice: VictoryChoice, colonistId?: number): void {
    const s = this.game, st = settlementById(s, settlementId)!;
    const msg = applyVictory(s, armyId, settlementId, choice, colonistId);
    sound.play(choice === 'settle' ? 'conquest' : choice === 'burn' ? 'thunder' : 'coins');
    if (!armyById(s, armyId)) this.selectedArmyId = null;
    this.letGo();
    this.render();
    const quips = { raid: RAID_QUIPS, sack: SACK_QUIPS, plunder: SACK_QUIPS, burn: BURN_QUIPS, settle: SETTLE_QUIPS }[choice];
    this.modal(`${eventScene(CHOICE_SCENE[choice], hex(this.me.color))}<h2>${esc(st.name)}</h2><p>${esc(msg)}</p><p class="muted small quip">${esc(pick(quips))}</p>`, [{ label: 'Close', cls: 'primary' }]);
  }

  private showVictoryChoice(armyId: number, settlementId: number): void {
    const s = this.game;
    const a = armyById(s, armyId)!;
    const st = settlementById(s, settlementId)!;
    const box = this.modal(`
      <h2>${esc(st.name)} is at your mercy</h2>
      <p class="muted">${st.pop} families · storehouse holds ${st.treasury} gold</p>
      <div class="choices">
        ${victoryChoices(st).map((c) => {
          const info = VICTORY_INFO[c];
          const disabled = c === 'settle' && !canColonize(a);
          return `<button class="choice card" data-choice="${c}" ${disabled ? 'disabled' : ''} ${tip(`${info.label}|${info.text}${disabled ? '|Needs a swordsman or archer' : ''}`)}>
            ${eventScene(CHOICE_SCENE[c], hex(this.me.color))}
            <span class="clabel">${icon(CHOICE_ICON[c])}<b>${info.label}</b><span class="gold">${icon('gold', 'mi')}~${Math.floor(st.treasury * info.loot)}</span></span></button>`;
        }).join('')}
      </div>`, []);
    const finish = (choice: VictoryChoice, colonistId?: number) => this.takePlace(armyId, settlementId, choice, colonistId);
    box.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const choice = btn.dataset.choice as VictoryChoice;
        if (choice !== 'settle') return finish(choice);
        // Who stays behind to hold the place? Asked again if the choice is cancelled.
        this.chooseColonist(a, (uid) => finish('settle', uid), () => this.showVictoryChoice(armyId, settlementId));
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
      const { cost, hired } = priceOf(s, p.id, t), left = HIRE_MOST - hiredNow(s, p.id), can = hired ? left > 0 : avail > 0;
      return `<div class="rcard${can ? '' : ' none'}" ${tip(`${this.unitTip(t, `Melee ${d.melee} · Missile ${d.missile || '–'} · HP ${d.hp} · Move ${d.move}`)}|${avail} waiting in ${cap.name}${hired ? `|A hired sword: ready at once, at double the price|Swords for hire left this month: ${left}` : ''}`)}>
        <span class="waiting">${avail}</span>${figureImg(t, p.color, 'fig lg', this.raceOf(p.color))}<b>${nameOf(t, p.path)}</b>
        <div class="ustats">${icon('sword', 'mi')}${d.melee}${d.missile ? ` ${icon('bow', 'mi')}${d.missile}` : ''} ${icon('heart', 'mi')}${d.hp}${extendedRules(s) && d.armour ? ` ${icon('shield', 'mi')}${d.armour}` : ''}</div>
        <button data-recruit="${t}" ${!can || p.gold < cost ? 'disabled' : ''}>${icon('gold')}${cost}</button>${hired ? '<span class="hireword">for hire</span>' : ''}</div>`;
    }).join('');
    // The Path's own warriors, not yet won: show which quest brings them.
    const open = recruitableFor(s, p.id);
    const locked = QUESTS.filter((q) => q.path === p.path && questInPlay(s, q)).flatMap((q) =>
      q.rewards.filter((r): r is Extract<typeof r, { type: 'unlock' }> => r.type === 'unlock' && !open.includes(r.unit)).map((r) => ({ q, t: r.unit })));
    const lockedRows = locked.map(({ q, t }) => {
      const d = UNITS[t];
      const done = p.quest.completed.includes(q.id), active = p.quest.active === q.id;
      return `<div class="rcard locked" ${tip(`${this.unitTip(t, `Melee ${d.melee} · Missile ${d.missile || '–'} · HP ${d.hp} · Move ${d.move}`)}|Will serve you after ${q.god}’s quest “${taleOf(this.game, q).title}” (tier ${q.tier})${active ? '|You are on this quest now' : done ? '' : '|Choose it on the Gods screen when it opens'}`)}>
        <span class="waiting">${icon('quest', 'mi')}</span>${figureImg(t, p.color, 'fig lg', this.raceOf(p.color))}<b>${nameOf(t, p.path)}</b>
        <div class="ustats">${icon('sword', 'mi')}${d.melee}${d.missile ? ` ${icon('bow', 'mi')}${d.missile}` : ''} ${icon('heart', 'mi')}${d.hp}</div>
        <button data-quest-id="${q.id}" class="unlock">${portrait(q.god, p.path, 'portrait mini')}${esc(q.god)}</button></div>`;
    }).join('');
    const crewWithoutShip = armiesAt(s, cap.x, cap.y).some((a) => a.owner === p.id && !a.ship);
    const box = this.modal(`
      <h2>Recruit in ${esc(cap.name)} <span class="help" ${tip(`Volunteers|They gather in your capital each month; families in all your settlements, glory and victories draw more|A hero comes when one has fallen, or rarely when you have none${RULES.hire ? '|When none are left, up to four swords a month can be hired at double the price' : ''}|New warriors can march next month`)}>${icon('help')}</span></h2>
      ${dividerSvg()}
      <div class="rcards">${rows}${lockedRows}
      <div class="rcard ship" ${tip(`Longship|${crewWithoutShip ? 'For an army without a ship in the capital' : 'Needs an army without a ship in the capital'}`)}>
        ${icon('ship', 'ico big')}<b>Longship</b>
        <button data-recruit="ship" ${!crewWithoutShip || p.gold < SHIP_COST ? 'disabled' : ''}>${icon('gold')}${SHIP_COST}</button></div>
      </div>
      <div class="chips">${chip('gold', String(p.gold), 'Your treasury', 'gold')}</div>`,
    [{ label: 'Close', cls: 'primary' }]);
    box.querySelectorAll<HTMLButtonElement>('.rcard.locked button').forEach((btn) =>
      btn.addEventListener('click', () => { this.closeModal(); this.showGods(btn.dataset.questId); }));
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
      ${cloud.conflicts.map((k, i) => `<div class="conflict"><p><b>${isAuto(k.name) ? 'Autosave' : esc(k.name)}</b> <span>went on in two places. Which one will you keep?</span></p>
        <p class="small muted"><span>Here</span>: ${esc(k.here.player)} · ${saveYear(k.here)} · ${when(k.here.savedAt)}<br><span>In the cloud</span>: ${esc(k.cloud.player)} · ${saveYear(k.cloud)} · ${when(k.cloud.savedAt)}</p>
        <div class="row"><button data-k="${i}:here">This device’s</button><button data-k="${i}:cloud">The cloud’s</button><button data-k="${i}:both" class="primary">Keep both</button></div></div>`).join('')}
      ${!cloud.on ? '' : cloud.user ? `<p class="small muted">${this.cloudLine()}</p>`
        : '<p class="small muted"><span>Saves are kept only in this browser and can be lost with its data. Export those you want to be sure of.</span> <button data-cloud>Keep them in the cloud</button></p>'}
      <table class="saves">
        ${saves.length ? saves.map((m) => `<tr>
          <td><b>${m.auto ? 'Autosave' : esc(m.name)}</b><br><span class="muted small"><span class="rules-tag ${m.rules}">${esc(gameName(m.rules, m.mod))}</span> ${esc(m.player)} · ${saveYear(m)} · ${when(m.savedAt)}</span></td>
          <td><button data-load="${esc(m.name)}">Load</button>
            ${cloud.user ? '' : `<button data-export="${esc(m.name)}" title="Download as a file">Export</button>`}
            <button data-del="${esc(m.name)}" class="danger">Delete</button></td></tr>`).join('')
        : '<tr><td class="muted">No saved games yet.</td></tr>'}
      </table>`,
    [
      { label: 'Import file…', onClick: () => { $<HTMLInputElement>('import-file').click(); } },
      { label: 'Close', cls: 'primary', onClick: () => { if (this.s && !this.s.over) return; this.showTitle(); return false; } },
    ], { opaque: !this.s || this.s.over });
    this.savesOpen = mode;
    box.querySelector('[data-cloud]')?.addEventListener('click', () => this.showCloud());
    box.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((b) => b.addEventListener('click', async () => {
      const [i, choice] = b.dataset.k!.split(':');
      const k = cloud.conflicts[Number(i)];
      box.querySelectorAll<HTMLButtonElement>('[data-k]').forEach((x) => { x.disabled = true; });
      try { if (k) await cloud.choose(k, choice as Choice); } catch (err) { this.toast((err as Error).message); }
      if (this.savesOpen) void this.showSaves(mode);
    }));
    box.querySelector('#save-go')?.addEventListener('click', async () => {
      const name = box.querySelector<HTMLInputElement>('#save-name')!.value.trim() || defName;
      try {
        if (isAuto(name)) { this.toast('Choose another name.'); return; }
        await saveGame(name, this.game);
        cloud.changed(true);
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
      if (s) exportToFile(isAuto(b.dataset.export!) ? 'autosave' : b.dataset.export!, s);
    }));
    box.querySelectorAll<HTMLButtonElement>('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Sure?'; return; }
      await deleteSave(b.dataset.del!);
      cloud.changed(true);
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

  /** Phones show one god at a time, or the whole tree. */
  private wholeTree = false;

  /** The gods' tree: Odin at the crown, the minor gods at the roots. */
  private showGods(selectedId?: string, wholeTree = false): void {
    if (!this.s) return;
    this.wholeTree = wholeTree;
    const s = this.s, p = this.me;
    const quests = questsForPath(p, this.game);
    if (!quests.length) return this.toast('No god of your Path will speak with you yet.');
    const active = activeQuest(p);
    const sel: QuestDef = QUEST_BY_ID.get(selectedId ?? '') ?? active ?? availableQuests(p, this.game)[0] ?? quests[0];
    const tiers = [...new Set(quests.map((q) => q.tier))].sort((a, b) => b - a);
    // The Path's own gods grow up the middle of the tree; gods of two neighbouring peoples stand at its sides.
    const home = (q: QuestDef) => godHome(q.god, q.path);
    const others = PATHS.map((x) => x.id).filter((id) => id !== p.path && quests.some((q) => home(q) === id));
    const [left, right] = [others[0], others[1]];
    const peopleColor = (id: PathId) => hex(PATHS.find((x) => x.id === id)!.color);
    const node = (q: QuestDef) => {
      const st = questStatus(p, q);
      const h = home(q);
      return `<button class="god ${st} ${q.id === sel.id ? 'sel' : ''} ${q.final ? 'final' : ''} ${h !== p.path ? 'kin' : ''}" style="--kin:${peopleColor(h)}" data-god="${q.id}" title="${esc(q.god)} ${esc(q.epithet)} · of the ${PEOPLE[h].plural}">
        ${portrait(q.god, q.path, 'portrait node')}<span class="gname">${esc(q.god)}</span><span class="gmark">${st === 'completed' ? '✓' : st === 'active' ? '◆' : ''}</span></button>`;
    };
    const status = questStatus(p, sel);
    const pr = progress(s, p.id, objectiveOf(this.game, p, sel));
    const missing = missingFor(p, sel), way = sel.final ? secondWay(s, p.id) : null;
    const needs = missing.length > 5 ? `Your own gods of the tiers below: ${missing.length} still to be satisfied` : missing.map((q) => translate(q.god)).join(', ');
    const pathInfo = PATHS.find((x) => x.id === p.path)!;
    let action = '';
    if (status === 'available' && !active) action = '<button data-q="choose" class="primary">Accept this quest</button>';
    if (status === 'active' && seeks(this.game, p, 'daughtersGiven'))
      action = `<button data-q="daughter" class="primary" ${p.daughters ? '' : 'disabled'}>Send a daughter (${p.daughters} at home)</button>`;
    if (status === 'active' && seeks(this.game, p, 'offerings'))
      action = `<button data-q="offer" class="primary" ${p.gold && pr.value < pr.target ? '' : 'disabled'}>Offer ${Math.min(p.gold, Math.max(0, pr.target - pr.value))} gold</button>`;

    if (status === 'active' && seeks(this.game, p, 'feasts')) {
      const why = cannotFeast(s, p.id);
      action = `<button data-q="feast" class="primary" ${why ? 'disabled' : ''}>Throw a feast (${FEAST_COST} gold)</button>${why ? `<span class="muted small">${esc(why)}</span>` : ''}`;
    }
    if (status === 'active' && seeks(this.game, p, 'treasures'))
      action = treasuresOf(s, p.id).map((it) => `<button data-give="${it.id}" title="${esc(describeItem(it))}">Give away: ${esc(it.name)}</button>`).join('')
        || '<span class="muted small">You have no artefact to give. The skalds say that monsters hoard them.</span>';

    const box = this.modal(`
      <h2 class="gods-title">The gods of the ${pathInfo.name} <span class="muted small">· ${pathInfo.title}</span>
        <span class="help" ${tip('Quests|Click a god to hear their task|Quests are judged at the end of your turn|One quest at a time|Only the gods of your own people have to be satisfied. The gods of other peoples, at the sides, are optional')}>${icon('help')}</span></h2>
      <details class="path-lore gods-lore" style="--path:${hex(pathInfo.color)}"><summary><i>“${esc(PATH_LORE[p.path].motto)}”</i></summary>${esc(PATH_LORE[p.path].lore)}</details>
      ${isPhone() ? `<button class="gods-flip">${this.wholeTree ? 'Back to the god' : 'All the gods'}</button>` : ''}
      <div class="gods-layout${this.wholeTree ? ' whole' : ''}"><div class="tree" style="--path:${hex(pathInfo.color)}">${worldTreeSvg()}
        <div class="tier peoples">
          <div class="side l">${left ? `<span style="color:${peopleColor(left)}">${PEOPLE[left].plural}</span><i>optional</i>` : ''}</div>
          <div class="mid"><span style="color:${hex(pathInfo.color)}">${/^(the |Men$)/.test(PEOPLE[p.path].plural) ? `Gods of ${PEOPLE[p.path].plural}` : `Gods of the ${PEOPLE[p.path].plural}`}</span></div>
          <div class="side r">${right ? `<span style="color:${peopleColor(right)}">${PEOPLE[right].plural}</span><i>optional</i>` : ''}</div></div>
        ${tiers.map((t) => {
          const row = quests.filter((q) => q.tier === t);
          const at = (id?: PathId) => (id ? row.filter((q) => home(q) === id).map(node).join('') : '');
          // A god from a third people (none at present) would stand with the Path's own.
          const mid = row.filter((q) => home(q) !== left && home(q) !== right).map(node).join('');
          return `<div class="tier"><div class="side l">${at(left)}</div><div class="mid">${mid}</div><div class="side r">${at(right)}</div></div>`;
        }).join('')}</div>
      <div class="quest-detail">
        <div class="god-portrait ${status}">${portrait(sel.god, sel.path, 'portrait big')}<div class="emblem-badge">${godEmblem(sel.god)}</div></div>
        <h3>${esc(sel.god)} <span class="muted">${esc(sel.epithet)}</span> · <i>${esc(taleOf(s, sel).title)}</i></h3>
        <p>${esc(taleOf(s, sel).text)}</p>
        ${this.huntingGrounds(sel)}${status === 'active' ? this.errandOrRiddle() : ''}
        <div class="kv">
          <span>Task</span><span>${esc(taskOf(s, p.id, sel))}</span>
          ${status !== 'completed' && raisedTask(s, p.id, sel) ? `<span></span><span class="muted small">${pr.value >= pr.target ? '' : 'You have much of it already, so more is asked of you'}</span>` : ''}
          ${way ? `<span>Or</span><span><span>${esc(way.task)}</span> · <span>held for ${way.hold} months</span></span>${status === 'active' ? `<span></span><span>${Math.min(way.value, way.target)} / ${way.target}${way.held ? ` · <b class="good">Months held: ${way.held}</b>` : ''}</span>` : ''}` : ''}
          ${status === 'active' ? `<span>Progress</span><span>${Math.min(pr.value, pr.target)} / ${pr.target}</span>` : ''}
          <span>Gifts</span><span>${sel.final ? 'Victory: you are named the Chosen of the Gods' : sel.rewards.map((r) => `${r.type === 'item' ? `${itemPic(r.item, 'ipic mid')} ` : ''}<span>${esc(describeReward(r, home(sel)))}</span>`).join('; ')}</span>
          <span>Glory</span><span>✦ ${gloryFor(sel)}</span>
          ${status === 'locked' ? `<span>Requires</span><span>${esc(needs)}</span>` : ''}
          ${status === 'completed' ? '<span>Status</span><span class="good">Completed</span>' : ''}
        </div>
        ${optionalQuest(sel) && status !== 'completed' ? '<p class="optional small">A god of another people: serve them for their gifts, or leave them be. Your path to the last quest does not lead past them.</p>' : ''}
        ${status === 'available' && active ? `<p class="muted small">Finish your quest for ${esc(active.god)} first.</p>` : ''}

        <div class="buttons" style="justify-content:flex-start">${action}</div>
      </div></div>`,
    [{ label: 'Close', cls: active ? 'primary' : '' }]);
    box.querySelector('.gods-flip')?.addEventListener('click', () => this.showGods(sel.id, !this.wholeTree));
    box.querySelectorAll<HTMLButtonElement>('[data-god]').forEach((b) =>
      b.addEventListener('click', () => { this.showGods(b.dataset.god); void sound.say(`${lang}/god/${b.dataset.god}`); }));
    box.querySelector('[data-q="choose"]')?.addEventListener('click', () => {
      const err = chooseQuest(s, p.id, sel.id);
      if (err) this.toast(err);
      else this.toast(`You swear an oath to ${sel.god}.`);
      this.render();
      this.showGods(sel.id);
    });
    const again = (msg: string) => { this.toast(msg); this.render(); this.showGods(sel.id); };
    box.querySelector('[data-q="feast"]')?.addEventListener('click', () => again(throwFeast(s, p.id) ?? 'The feast goes on for three days. Nobody remembers the second.'));
    box.querySelectorAll<HTMLElement>('[data-give]').forEach((b) => b.addEventListener('click', () => {
      const it = treasuresOf(s, p.id).find((x) => x.id === Number(b.dataset.give));
      if (it) again(giveTreasure(s, p.id, it.id) ?? `${it.name} is gone. The god turns it over, looks underneath, and is content.`);
    }));
    box.querySelectorAll<HTMLElement>('[data-answer]').forEach((b) => b.addEventListener('click', () =>
      again(answerRiddle(s, p.id, Number(b.dataset.answer)) ? 'Right. The god looks a little hurt.' : 'Wrong. The god laughs for some time. Try another next month.')));
    this.bindPlaces(box);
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

  /** Where the god sends you, what the god asks you, or how the quiet month goes. */
  private errandOrRiddle(): string {
    const s = this.game, p = this.me, m = p.quest.mark;
    if (seeks(this.game, p, 'errands') && m) {
      const home = settlementById(s, p.capitalId);
      return `<div class="whither"><span class="muted">Where to</span>: <button class="link place" data-at="${m.x}:${m.y}:0">${icon('flag')}<span>${home ? `${esc(m.name)}, ${esc(directionFrom(home, m))}` : esc(m.name)}</span></button></div>`;
    }
    if (seeks(this.game, p, 'quietMonths')) return `<p class="muted small">${p.quest.fought ? 'You have attacked this month: the count will begin again' : 'Quiet so far this month'}</p>`;
    if (!seeks(this.game, p, 'riddles')) return '';
    const { value, target } = progress(s, p.id, activeTask(this.game, p)!);
    if (value >= target) return '';
    const r = riddleNow(s, p.id);
    if (!r) return '<p class="muted small">The god is thinking of another riddle. Come back next month.</p>';
    return `<div class="riddle"><b>Riddle</b><em>${esc(r.text)}</em><div>${r.answers.map((a, i) => `<button data-answer="${i}">${esc(a)}</button>`).join('')}</div></div>`;
  }

  /** For a quest to clear lairs: the nearest ones, what they are called, where, and what is wrong there. */
  private huntingGrounds(q: QuestDef): string {
    const o = objectiveOf(this.game, this.me, q);
    if (o.type !== 'stat' || o.stat !== 'lairsCleared') return '';
    const s = this.game, p = this.me;
    const home = settlementById(s, p.capitalId) ?? s.settlements.find((t) => t.owner === p.id);
    if (!home || !s.lairs.length) return '<p class="muted small">No lairs remain in the world.</p>';
    const near = s.lairs.filter((l) => !l.roams).sort((a, b) => Math.hypot(a.x - home.x, a.y - home.y) - Math.hypot(b.x - home.x, b.y - home.y)).slice(0, 2);
    return `<div class="hunt"><b>Where the skalds say to hunt:</b><ul>${near.map((l) => {
      const seen = p.explored[idx(s, l.x, l.y)];
      const land = TERRAIN[s.terrain[idx(s, l.x, l.y)]].name.toLowerCase();
      return `<li><b>${esc(lairName(l).replace(/^the /, 'The '))}</b> <span class="muted">(${esc(LAIRS[l.kind].name.toLowerCase())})</span>: ${esc(directionFrom(home, l))}, in the ${esc(land)}${seen ? '' : ', beyond your maps'}. <i>${esc(lairWoe(l))}</i></li>`;
    }).join('')}</ul></div>`;
  }

  /** An old thing has been brought home: what is to become of it? */
  private showRelic(next: () => boolean): void {
    const s = this.game, p = this.me, id = p.finds![0], r = RELICS[id];
    const go = () => { if (next()) this.closeModal(); };
    if (!r) { answerRelic(s, p.id, 'sell'); return go(); }
    toMuseum(id);
    sound.play('coins');
    const choice = (c: RelicChoice, name: string, hint: string) => `<button class="choice" data-relic-do="${c}"><b>${name}</b><span class="muted small">${hint}</span></button>`;
    const box = this.modal(`<div class="chapter">An old thing has come to light</div>${relicCard(id)}<p>${esc(r.text)}</p>${relicNote(id)}
      <div class="choices event">
        ${choice('keep', 'Keep it in your hall', `<span>${esc(RELIC_SETS[r.set].name)}</span>: <span>it stands with its kind: ${ofSet(relicsOf(s, p.id), r.set) + 1} of 4</span>`)}
        ${choice('offer', 'Offer it to the gods', `+${OFFERED} glory`)}
        ${choice('sell', 'Sell it to a merchant', `+${SOLD} gold`)}</div>`, []);
    box.querySelectorAll<HTMLButtonElement>('[data-relic-do]').forEach((b) => b.addEventListener('click', () => {
      const set = answerRelic(s, p.id, b.dataset.relicDo as RelicChoice);
      sound.play(b.dataset.relicDo === 'sell' ? 'coins' : 'turn');
      this.render();
      if (!set) return go();
      this.modal(`<div class="chapter">The set is complete</div><h2>${esc(RELIC_SETS[set].name)}</h2>${wholeSet(set)}`,
        [{ label: 'Close', cls: 'primary', onClick: () => { go(); return false; } }]);
    }));
  }

  /** Every relic ever found in this browser. */
  private showMuseum(id?: string): void {
    const found = museum(), back = { opaque: !this.s || this.s.over };
    if (id) {
      this.modal(`${relicCard(id)}<p>${esc(RELICS[id].text)}</p>${relicNote(id)}<p class="small"><a href="${museumLink(id)}" target="_blank" rel="noopener">See it at the museum</a></p>`,
        [{ label: 'Close', cls: 'primary', onClick: () => { this.showMuseum(); return false; } }], back);
      return;
    }
    const box = this.modal(`<h2>Museum</h2><p class="small"><span>Found: ${found.length} of ${Object.keys(RELICS).length}</span></p>${museumHtml(found)}
      <p class="small muted">All of these are real. They stand in the Cleveland Museum of Art, which gives its pictures to everybody, and they were redrawn for the game. Find them in Extended games, in monster dens and monasteries, and they will be shown here.</p>`,
    [{ label: 'Close', cls: 'primary', onClick: () => { this.showTitle(); return false; } }], back);
    box.querySelectorAll<HTMLElement>('[data-relic]').forEach((b) => b.addEventListener('click', () => this.showMuseum(b.dataset.relic)));
  }

  /** Something has happened in your lands: what is to be done? */
  private showEvent(): void {
    const s = this.game, p = this.me, e = p.event;
    if (!e) return this.showReports();
    const def = EVENTS[e.id], picture = eventScene(def.scene, hex(p.color));
    const box = this.modal(`${picture}
      <h2>${esc(def.title)}</h2>
      <p>${esc(eventText(s, e, def.text))}</p>
      <div class="choices event">${def.options.map((o, i) => {
        const cost = eventGold(s, p.id, o.cost ?? 0);
        return `<button class="choice" data-option="${i}" ${cost > p.gold ? 'disabled' : ''}><b>${esc(eventText(s, e, o.label))}</b>${cost ? `<span class="gold">${icon('gold', 'mi')}<span>−${cost}</span></span>` : ''}<span class="muted small">${esc(eventText(s, e, o.hint))}</span></button>`;
      }).join('')}</div>`, []);
    box.querySelectorAll<HTMLButtonElement>('[data-option]').forEach((btn) => btn.addEventListener('click', () => {
      const out = answerEvent(s, p.id, Number(btn.dataset.option));
      if (!out) return;
      sound.play(out.changes.some((c) => /^\+/.test(c)) ? 'coins' : 'turn');
      this.render();
      this.modal(`${picture}<h2>${esc(def.title)}</h2><p>${esc(out.text)}</p>
        ${out.changes.length ? `<ul class="changes">${out.changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}`,
      [{ label: 'Close', cls: 'primary', onClick: () => { this.showReports(); return false; } }]);
    }));
  }

  private showProposal(): void {
    const s = this.game;
    const p = s.diplomacy.proposals.find((x) => x.to === s.current);
    if (!p) return this.showReports();
    const from = s.players[p.from];
    if (p.kind === 'tribute') return this.showTribute(p.id, from, p.amount ?? 0);
    if (p.deal) return this.showDealOffer(p.id, from, p.deal);
    const what = p.kind === 'peace'
      ? `offers <b>peace</b>${p.hostage ? ', and sends a son as hostage to guarantee it' : ''}.`
      : `proposes <b>${TRADE_NAMES[tradeLevel(s, p.from, p.to) + 1].toLowerCase()} trade</b> between your peoples.`;
    this.modal(`
      ${eventScene('envoy', hex(from.color))}
      <h2>A messenger from ${esc(from.name)}</h2>
      <p>${named(from)} <span>${what}</span></p>
      ${this.wordOf(from)}`,
    [
      { label: 'Refuse', onClick: () => { answerProposal(s, p.id, false); this.render(); this.showReports(); return false; } },
      { label: 'Accept', cls: 'primary', onClick: () => { answerProposal(s, p.id, true); this.render(); this.showReports(); return false; } },
    ]);
  }

  /** One line for each thing a deal gives; every line is a text of its own, so that it can be translated. */
  private termLines(terms: Term[]): string {
    const s = this.game;
    return `<ul class="terms">${terms.map((t) => {
      if (t.t === 'item') { const it = s.items.find((x) => x.id === t.id); return it ? `<li><span>${esc(it.name)}</span> <span class="small muted">${esc(describeItem(it))}</span></li>` : ''; }
      if (t.t === 'relic') return `<li class="treasure">${relicPic(t.id, 'tiny')}<span><span>${esc(RELICS[t.id].name)}</span><br><span class="small muted">${esc(RELIC_SETS[RELICS[t.id].set].name)}</span></span></li>`;
      return `<li>${t.t === 'gold' ? `${t.n} gold` : t.t === 'anyItem' ? 'a treasure of the gods, of the giver’s choosing' : t.t === 'map' ? (t.part === undefined ? 'maps of the known lands' : `a map of ${MAP_PARTS[t.part]}`)
        : t.t === 'daughter' ? 'a daughter in marriage' : `war against ${esc(s.players[t.on].name)}`}</li>`;
    }).join('')}</ul>`;
  }

  /** A messenger brings a barter or an ultimatum. */
  private showDealOffer(id: number, from: GameState['players'][number], d: Deal): void {
    const s = this.game;
    const problem = dealProblem(s, from.id, s.current, { ...d, threat: undefined });
    const answer = (yes: boolean) => () => {
      const failed = answerDeal(s, id, yes);
      if (failed) this.toast(failed);
      this.render();
      this.showReports();
      return false;
    };
    this.modal(`
      ${eventScene('envoy', hex(from.color))}
      <h2>${d.threat ? `An ultimatum from ${esc(from.name)}` : `A messenger from ${esc(from.name)}`}</h2>
      <p>${named(from)}</p>
      ${d.give.length ? `<p><b>They give</b></p>${this.termLines(d.give)}` : ''}
      ${d.want.length ? `<p><b>You give</b></p>${this.termLines(d.want)}` : ''}
      ${d.both.length ? `<p><b>Between you both</b></p><ul class="terms">${d.both.map((b) => `<li>${b === 'peace' ? 'peace' : 'one step more trade'}</li>`).join('')}</ul>` : ''}
      ${d.threat ? `<p class="warn">${{ war: 'Refuse, and it is war.', trade: 'Refuse, and they cut down the trade with you.', hostage: 'Refuse, and your son in their hall dies.' }[d.threat]}</p>` : ''}
      ${problem ? `<p class="muted">${esc(problem)}</p>` : ''}
      ${this.wordOf(from)}`,
    [
      { label: 'Refuse', onClick: answer(false) },
      { label: 'Accept', cls: 'primary', disabled: !!problem, onClick: answer(true) },
    ]);
  }

  /** The bargaining table: gifts and barter, or what is asked under threat. The answer is foretold as the terms change. */
  private showBarter(to: number, ultimatum: boolean): void {
    const s = this.game, me = this.me, sel = s.players[to];
    const rel = relation(s, me.id, to), lvl = tradeLevel(s, me.id, to);
    const others = s.players.filter((o) => o.alive && o.id !== me.id && o.id !== to);
    const side = (k: 'give' | 'want', giver: GameState['players'][number], taker: GameState['players'][number]) => {
      const land = newLand(s, giver.id, taker.id), items = itemsOwned(s, giver.id), old = relicsOf(s, giver.id);
      const row = (key: string, label: string, off = false) => `<label class="${off ? 'off' : ''}"><input type="checkbox" data-${k}="${key}" ${off ? 'disabled' : ''}/><span>${label}</span></label>`;
      return `<label><span>Gold</span><input type="number" data-${k}="gold" min="0" max="${giver.gold}" value="0" /></label>
        ${k === 'give' && items.length ? `<label><span>Treasure</span><select data-give="item"><option value="">—</option>${items.map((it) => `<option value="${it.id}">${esc(it.name)}</option>`).join('')}</select></label>` : ''}
        ${k === 'want' ? row('anyItem', 'A treasure of their choosing', !items.length) : ''}
        ${old.length ? `<label><span>Relic</span><select data-${k}="relic"><option value="">—</option>${old.map((id) => `<option value="${id}">${esc(RELICS[id].name)}</option>`).join('')}</select></label>` : ''}
        ${land ? `<label><span>Maps</span><select data-${k}="map"><option value="">—</option><option value="all">all the known lands</option>${MAP_PARTS.map((w, i) => (newLand(s, giver.id, taker.id, i) ? `<option value="${i}">${w}</option>` : '')).join('')}</select></label>` : row('map', 'Maps of the known lands', true)}
        ${row('daughter', 'A daughter in marriage', !giver.daughters)}
        ${others.filter((o) => relation(s, giver.id, o.id) !== 'war').map((o) => row(`war:${o.id}`, `War against ${esc(o.name)}`)).join('')}`;
    };
    const both = `<div class="both"><b>Between you both</b>
      ${rel !== 'peace' ? '<label><input type="checkbox" data-both="peace" /><span>Peace</span></label>' : ''}
      ${lvl < 3 ? '<label><input type="checkbox" data-both="trade" /><span>One step more trade</span></label>' : ''}</div>`;
    const threats = (['trade', 'war', 'hostage'] as const).filter((t) => !threatProblem(s, me.id, to, t));
    const box = this.modal(`
      <h2>${ultimatum ? `An ultimatum to ${esc(sel.name)}` : `Barter with ${esc(sel.name)}`}</h2>
      <p class="verdict" aria-live="polite"></p>
      <div class="barter">
        ${ultimatum ? '' : `<div><b>You give</b>${side('give', me, sel)}</div>`}
        <div><b>${ultimatum ? 'You demand' : 'They give'}</b>${side('want', sel, me)}</div>
        ${ultimatum ? `<div><b>Or else</b>${threats.map((t, i) => `<label><input type="radio" name="threat" value="${t}" ${i ? '' : 'checked'} /><span>${{ trade: 'you cut down the trade with them', war: 'you declare war', hostage: 'their son dies' }[t]}</span></label>`).join('')}</div>` : ''}
        ${rel !== 'peace' || lvl < 3 ? both : ''}
      </div>
      <p class="muted small">${ultimatum ? 'If they refuse, the threat is carried out at once. They will not love you for asking either way.' : 'Ask for nothing, and it is a gift.'}</p>`,
    [
      { label: 'Back', cancel: true, onClick: () => { this.showDiplomacy(to); return false; } },
      { label: 'Send', cls: 'primary', onClick: () => {
        const war = read().threat === 'war';
        const r = sendDeal(s, me.id, to, read());
        this.toast(r.msg);
        if (r.ok) { if (war && relation(s, me.id, to) === 'war') sound.play('war'); this.render(); this.showDiplomacy(to); }
        return false;
      } },
    ]);
    const read = (): Deal => {
      const d: Deal = { give: [], want: [], both: [] };
      for (const k of ['give', 'want'] as const) box.querySelectorAll<HTMLInputElement | HTMLSelectElement>(`[data-${k}]`).forEach((el) => {
        const key = el.dataset[k]!;
        if (key === 'gold') { const n = Math.floor(Number(el.value)); if (n > 0) d[k].push({ t: 'gold', n }); return; }
        if (key === 'map') { if (el.value && el.value !== 'on') d[k].push(el.value === 'all' ? { t: 'map' } : { t: 'map', part: Number(el.value) }); return; }
        if (key === 'item') { if (el.value) d[k].push({ t: 'item', id: Number(el.value) }); return; }
        if (key === 'relic') { if (el.value) d[k].push({ t: 'relic', id: el.value }); return; }
        if (!(el as HTMLInputElement).checked) return;
        if (key.startsWith('war:')) d[k].push({ t: 'war', on: Number(key.slice(4)) });
        else d[k].push({ t: key as 'anyItem' | 'daughter' });
      });
      box.querySelectorAll<HTMLInputElement>('[data-both]').forEach((el) => { if (el.checked) d.both.push(el.dataset.both as 'peace' | 'trade'); });
      if (ultimatum) d.threat = box.querySelector<HTMLInputElement>('[name="threat"]:checked')?.value as Deal['threat'];
      return d;
    };
    const send = box.querySelector<HTMLButtonElement>('.buttons .primary')!;
    const judge = () => {
      const d = read(), problem = dealProblem(s, me.id, to, d), v = box.querySelector('.verdict')!;
      const empty = !d.give.length && !d.want.length && !d.both.length;
      send.disabled = !!problem;
      const gift = !d.want.length && !d.both.length && !ultimatum;
      const score = problem || gift || sel.kind !== 'ai' ? 0 : dealScore(s, to, me.id, d);
      v.className = `verdict ${problem ? 'muted' : score < 0 ? 'bad' : 'good'}`;
      v.textContent = empty ? 'Choose the terms.' : problem ?? (gift ? 'A gift. It will be remembered.' : sel.kind !== 'ai' ? 'They will answer when their month begins.'
        : ultimatum ? (score >= 0 ? 'They will yield.' : score > -60 ? 'They are afraid, but not enough.' : 'They will laugh at this.')
          : score >= 0 ? 'They will agree.' : score > -40 ? 'They hesitate. A little more would do it.' : score > -150 ? 'They want a good deal more.' : 'They will not hear of it.');
    };
    for (const e of ['input', 'change']) box.querySelector('.barter')!.addEventListener(e, judge);
    judge();
  }

  /** Rude words from a prepared list, as in the original. */
  private showThreats(to: number): void {
    const s = this.game, me = this.me, sel = s.players[to];
    const box = this.modal(`
      <h2>Idle threats for ${esc(sel.name)}</h2>
      <p class="muted small">Nothing is asked, and nothing will be done. That is what makes them idle.</p>
      <div class="choices">${IDLE_THREATS.map((w, i) => `<button class="choice" data-w="${i}"><i>\u201c${esc(w)}\u201d</i></button>`).join('')}</div>`,
    [{ label: 'Back', cancel: true, onClick: () => { this.showDiplomacy(to); return false; } }]);
    box.querySelectorAll<HTMLButtonElement>('[data-w]').forEach((b) => b.addEventListener('click', () => {
      this.toast(threatenIdly(s, me.id, to, IDLE_THREATS[Number(b.dataset.w)]));
      this.render();
      this.showDiplomacy(to);
    }));
  }

  /** A letter to someone who plays at the same screen. */
  private showLetter(to: number): void {
    const s = this.game, me = this.me, sel = s.players[to];
    const box = this.modal(`
      <h2>A letter to ${esc(sel.name)}</h2>
      <textarea class="letter" maxlength="240" rows="4" aria-label="The letter"></textarea>
      <label class="letter-gold"><span>Gold to go with it</span> <input type="number" min="0" max="${me.gold}" value="0" /></label>`,
    [
      { label: 'Back', cancel: true, onClick: () => { this.showDiplomacy(to); return false; } },
      { label: 'Send', cls: 'primary', onClick: () => {
        const why = sendLetter(s, me.id, to, box.querySelector('textarea')!.value, Math.max(0, Math.floor(Number(box.querySelector('input')!.value) || 0)));
        this.toast(why ?? 'Your letter is on its way.');
        if (!why) { this.render(); this.showDiplomacy(to); }
        return false;
      } },
    ]);
    box.querySelector('textarea')!.focus();
  }

  /** A chieftain who thinks himself stronger asks for gold. */
  private showTribute(id: number, from: GameState['players'][number], amount: number): void {
    const s = this.game, me = this.me;
    const answer = (yes: boolean) => () => { answerProposal(s, id, yes); this.render(); this.showReports(); return false; };
    this.modal(`
      ${eventScene('envoy', hex(from.color))}
      <h2>${esc(from.name)} demands tribute</h2>
      <p>${named(from)} <i>\u201c${esc(RIVAL_WORDS[from.path].tribute)}\u201d</i></p>
      <p>They ask for <b>${amount} gold</b>. You have ${me.gold}.</p>
      <p class="muted small">Paying buys a year without war from them. Refusing earns a little glory, and perhaps a war.</p>`,
    [
      { label: 'Refuse', onClick: answer(false) },
      ...(me.gold >= amount ? [{ label: `Pay ${amount} gold`, cls: 'primary', onClick: answer(true) }] : []),
    ]);
  }

  // ─── The realm: world map, lists and past news ─────────────────────────

  private corner: WorldMap | null = null;
  private bigMap: WorldMap | null = null;

  /** The small map in the corner. Phones have it in the realm window only. */
  private bindCorner(): void {
    const box = $('minimap');
    this.corner = new WorldMap(box.querySelector('canvas')!, (x, y) => {
      if (this.s && !this.modalOpen && !this.marching) this.view.centerOn(x, y);
    });
    const fold = $('minimap-fold');
    const set = () => { box.classList.toggle('folded', !prefs.minimap); fold.textContent = prefs.minimap ? '▼' : '▲'; };
    fold.addEventListener('click', () => { prefs.minimap = !prefs.minimap; savePrefs(); set(); this.drawCorner(); });
    set();
    this.view.app.ticker.add(() => {
      if (!this.s) return;
      if (prefs.minimap && !isPhone()) this.corner!.frame(this.view.glass());
      if (this.modalOpen) this.bigMap?.frame(this.view.glass());
    });
  }

  private drawCorner(): void {
    $('minimap').classList.toggle('hidden', !this.s);
    if (this.s && prefs.minimap && !isPhone()) this.corner!.update(this.s, this.s.current, 200);
  }

  private realmTab: RealmTab = 'map';
  /** The page the book lies open at; past the end is the last one. */
  private leaf = Infinity;

  private showRealm(tab: RealmTab = this.realmTab): void {
    if (!this.s) return;
    this.realmTab = tab;
    const TABS: [RealmTab, IconName, string][] = [['map', 'map', 'World'], ['towns', 'hut', 'Settlements'], ['armies', 'army', 'Armies'], ['items', 'artefact', 'Treasures'], ['news', 'news', 'News'],
      ...(extendedRules(this.s) ? [['book', 'book', 'Book'] as [RealmTab, IconName, string]] : [])];
    if (!TABS.some(([id]) => id === tab)) return this.showRealm('map');
    const body = { map: () => '<canvas id="world-map"></canvas><p class="small muted">Squares are settlements, rings are armies and black marks are lairs. Click the map to go there.</p>',
      towns: () => this.townList(), armies: () => this.armyList(), items: () => this.itemList(), news: () => this.newsList(),
      book: () => bookHtml(this.game, this.me, this.leaf, (turn) => this.dateText(turn), hex(this.me.color)) }[tab]();
    const box = this.modal(`<h2>The realm of ${esc(this.me.name)}</h2>
      <div class="tabs realm-tabs">${TABS.map(([id, ic, name]) => `<button data-realm="${id}" class="${id === tab ? 'primary' : ''}">${icon(ic)}${name}</button>`).join('')}</div>
      <div class="realm">${body}</div>`, [{ label: 'Close', cls: 'primary' }]);
    box.querySelectorAll<HTMLElement>('[data-realm]').forEach((b) => b.addEventListener('click', () => { this.leaf = Infinity; this.showRealm(b.dataset.realm as RealmTab); }));
    box.querySelectorAll<HTMLElement>('[data-leaf]').forEach((b) => b.addEventListener('click', () => { this.leaf = Number(b.dataset.leaf); sound.play('click'); this.showRealm('book'); box.scrollTop = 0; }));
    this.bindPlaces(box);
    const canvas = box.querySelector<HTMLCanvasElement>('#world-map');
    this.bigMap = canvas && new WorldMap(canvas, (x, y, done) => { this.view.centerOn(x, y); if (done) { this.closeModal(); this.render(); this.focusOn(x, y); } });
    this.bigMap?.update(this.s, this.s.current, 640);
  }

  /** Show a place, or make an army active. */
  private goTo(x: number, y: number, army?: number): void {
    this.pending = null;
    this.selectedArmyId = army || null;
    this.info = army ? null : { x, y };
    this.focusOn(x, y);
    this.render();
  }

  /** The settlement at a spot, or the nearest one that the chieftain knows. */
  private whereIs(p: Point): string {
    const s = this.game, known = s.settlements.filter((t) => this.me.explored[idx(s, t.x, t.y)]);
    const d = (t: Settlement) => Math.hypot(t.x - p.x, t.y - p.y);
    const t = known.sort((a, b) => d(a) - d(b))[0], land = wildness(s, p.x, p.y) > 0 && this.landOf(p);
    if (land) return esc(translate(land.name));
    return esc(!t ? translate('In the wild') : t.x === p.x && t.y === p.y ? translate(t.name) : translate(`Near ${t.name}`));
  }

  private townList(): string {
    const s = this.game, p = this.me;
    const towns = s.settlements.filter((t) => t.owner === p.id).sort((a, b) => Number(b.id === p.capitalId) - Number(a.id === p.capitalId) || b.pop - a.pop);
    if (!towns.length) return '<p class="muted">You rule no settlements.</p>';
    const due = new Map(incomeOf(s, p.id).taxes.map((t) => [t.id, t.amount]));
    return `<table class="realm-list"><thead><tr><th>Settlement</th><th>Families</th><th>Defenders</th><th>Tax</th></tr></thead><tbody>${towns.map((t) => {
      const e = economy(s, t), men = t.militia.length + armiesAt(s, t.x, t.y).filter((a) => a.owner === p.id).reduce((n, a) => n + a.units.length, 0);
      return `<tr data-at="${t.x}:${t.y}"><td><button class="link">${t.id === p.capitalId ? icon('crown', 'mi') : ''}${esc(t.name)}</button><div class="small muted">${SIZE_NAMES[e.size]}</div></td>
        <td>${t.pop} / ${e.popCap}</td><td>${men}</td><td class="gold">+${due.get(t.id) ?? 0}</td></tr>`;
    }).join('')}</tbody></table>`;
  }

  private armyList(): string {
    const s = this.game;
    const bands = s.armies.filter((a) => a.owner === s.current).sort((a, b) => b.units.length - a.units.length);
    if (!bands.length) return '<p class="muted">You have no armies.</p>';
    return `<table class="realm-list"><thead><tr><th>Army</th><th>Movement</th><th>Orders</th></tr></thead><tbody>${bands.map((a) =>
      `<tr data-at="${a.x}:${a.y}:${a.id}"><td><button class="link">${icon(a.ship ? 'ship' : 'army', 'mi')}<span>${this.whereIs(a)}</span></button><div class="small muted">${summarize(a.units, this.me.path)}</div></td>
        <td>${Math.max(0, Math.floor(a.moves))}</td><td class="small">${a.dest ? `<span>On the march</span><div class="muted">${this.whereIs(a.dest)}</div>` : a.hold ? 'On watch' : a.moves > 0 ? 'Awaits orders' : 'Rests'}</td></tr>`).join('')}</tbody></table>`;
  }

  private itemList(): string {
    const s = this.game;
    const rows: [number, string][] = [];
    const row = (it: Item, at: string, where: string) => rows.push([it.artefact ? 0 : 1,
      `<tr data-at="${at}"><td><div class="treasure">${itemPic(it, 'ipic mid')}<div><button class="link">${it.artefact ? '★ ' : ''}<span>${esc(it.name)}</span></button><div class="small muted">${describeItem(it)}</div></div></div></td><td>${where}</td></tr>`]);
    for (const a of s.armies) if (a.owner === s.current) for (const u of a.units) for (const it of s.items) if (it.holder === u.id)
      row(it, `${a.x}:${a.y}:${a.id}`, `<span>${nameOf(u.type, this.me.path)}</span><div class="small muted">${this.whereIs(a)}</div>`);
    for (const t of s.settlements) if (t.owner === s.current) for (const it of itemsOnTile(s, t.x, t.y)) row(it, `${t.x}:${t.y}`, `<span>In your hall</span><div class="small muted">${esc(t.name)}</div>`);
    for (const it of s.items) if (it.holder === null && this.me.explored[idx(s, it.x, it.y)] && settlementAt(s, it.x, it.y)?.owner !== s.current)
      row(it, `${it.x}:${it.y}`, `<span>Lies on the ground</span><div class="small muted">${this.whereIs(it)}</div>`);
    const old = extendedRules(s) ? shelves(relicsOf(s, s.current)) : '';
    if (!rows.length) return `<p class="muted">You own no treasures yet. The gods give them, and lairs hide them.</p>${old}`;
    return `<table class="realm-list"><thead><tr><th>Treasure</th><th>Kept by</th></tr></thead><tbody>${rows.sort((a, b) => a[0] - b[0]).map((r) => r[1]).join('')}</tbody></table>${old}`;
  }

  private newsList(): string {
    const months = this.me.news ?? [];
    if (!months.length) return '<p class="muted">There is no news to read again.</p>';
    return months.map((m, i) => `<details ${i ? '' : 'open'}><summary>News of ${esc(this.dateText(m.turn))}</summary>${newsHtml(this.game, this.eyes, m.lines)}</details>`).join('');
  }

  /** What a chieftain's promises are worth, by what they have done. */
  private trustOf(p: GameState['players'][number]): string {
    const st = standingOf(p);
    return st > 20 ? 'Their word is as good as gold.' : st > -10 ? 'Their word is as good as another’s.' : st > -30 ? 'They have broken faith before.' : 'Nobody trusts them.';
  }
  private wordOf(p: GameState['players'][number]): string {
    return `<p class="muted small"><span>Their glory: ${p.glory}.</span> <span>${this.trustOf(p)}</span></p>`;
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
    const att = s.diplomacy.attitude[sel.id][me.id], ai = sel.kind === 'ai';
    const towns = (id: number) => s.settlements.filter((t) => t.owner === id).length;
    /** Yours and theirs, side by side. Numbers only for what everybody can see. */
    const row = (label: string, f: (id: number) => number, open: boolean) => {
      const a = f(me.id), b = f(sel.id), max = Math.max(1, a, b);
      const cell = (v: number, p: GameState['players'][number]) => `<td><div class="bar"><div style="width:${Math.round((100 * v) / max)}%;background:${hex(p.color)}"></div></div></td><td class="num">${open ? v : ''}</td>`;
      return `<tr><td class="muted small">${label}</td>${cell(a, me)}${cell(b, sel)}</tr>`;
    };
    const REL = { war: '<span class="rel war">War</span>', neutral: '<span class="rel">Neutral</span>', peace: '<span class="rel peace">Peace</span>' };
    // What the computer will say to an offer is no secret: the messengers know their hosts.
    const says = (yes: boolean) => (ai ? `<small class="${yes ? 'good' : 'bad'}">${yes ? 'They would agree' : 'They would refuse'}</small>` : '');
    const offer = (id: string, label: string, kind: 'peace' | 'trade', hostage = false, cls = '') =>
      `<button data-d="${id}" class="${cls}"><span>${label}</span>${says(ai && aiAccepts(s, sel.id, me.id, kind, hostage))}</button>`;
    const feel = att > 40 ? 'friendly' : att > 10 ? 'warm' : att > -10 ? 'indifferent' : att > -40 ? 'hostile' : 'hateful';
    const box = this.modal(`
      <h2>Diplomacy</h2>
      <div class="tabs dip-cards">${others.map((o) => `<button data-who="${o.id}" class="${o.id === sel.id ? 'primary' : ''}">
        ${shieldSvg(hex(o.color), o.path, 'shield tb')}<span class="dc"><b data-raw>${esc(o.name)}</b><span class="fac">${peopleOf(o)}</span>${REL[relation(s, me.id, o.id)]}</span></button>`).join('')}</div>
      <table class="dip-table">
        <tr><th></th><th colspan="2">You</th><th colspan="2">${named(sel)}</th></tr>
        ${row('Glory', (id) => s.players[id].glory, true)}
        ${row('Settlements', towns, true)}
        ${row('Army', (id) => strength(s, id), false)}
        ${row('Gold', (id) => s.players[id].gold, false)}
      </table>
      <div class="kv">
        <span>Trade</span><span>${TRADE_NAMES[lvl]}${lvl ? ` (+${Math.round(TRADE_MULT[lvl] * 100)}% of joint taxes each month)` : ''}</span>
        ${ai ? `<span>They feel</span><span>${feel} towards you</span>` : ''}
        <span>Their word</span><span>${this.trustOf(sel)}</span>
        ${ai ? `<span>Temper</span><span><b ${isPhone() ? tip(TEMPERS[sel.path].blurb) : ''}>${TEMPERS[sel.path].name}</b><br><span class="muted small">${TEMPERS[sel.path].blurb}</span></span>
        <span>Travellers say</span><span>${{ war: 'Their warriors are on your roads.', truce: 'They have sworn to leave you in peace for a while.', calm: 'Their axes hang on the wall.', restless: 'Their smiths work late, and they ask about your walls.', gathering: 'Their war bands are gathering. A gift or a treaty might still turn them.' }[warMood(s, sel.id, me.id)]}</span>` : ''}
        <span>Hostages</span><span>${[
          holdsHostage(s, me.id, sel.id) ? `you hold a son of ${esc(sel.name)}` : '',
          holdsHostage(s, sel.id, me.id) ? `${esc(sel.name)} holds your son` : '',
        ].filter(Boolean).join('; ') || 'none'}</span>
        <span>Your family</span><span>${me.sons} son${me.sons === 1 ? '' : 's'}, ${me.daughters} daughter${me.daughters === 1 ? '' : 's'} at home</span>
      </div>
      <div class="dip-actions">
        <h4>Treaties</h4>
        ${rel !== 'peace' ? `<p class="small muted">A peace treaty ends the war, opens the way to closer trade, and brings 1 glory each month it is kept.</p>
        ${offer('peace', 'Offer a peace treaty', 'peace', false, 'primary')}${me.sons > 0 ? offer('peace-hostage', 'Peace, with a son as hostage', 'peace', true) : ''}`
          : `<p class="small good">A peace treaty binds you both. While you keep it, it brings you glory each month.</p>`}
        ${lvl < maxTrade(s, me.id, sel.id) ? offer('trade', `Propose ${TRADE_NAMES[lvl + 1].toLowerCase()} trade`, 'trade') : ''}
        <h4>Gifts and bargains</h4>
        <button data-d="barter" title="Trade gold, treasures, maps, daughters and wars. Ask for nothing, and it is a gift">Barter and gifts…</button>
        ${me.daughters > 0 ? `<button data-d="daughter" title="Brings them a dowry of 10% of your gold, paid by her mother's kin">Give a daughter in marriage</button>` : ''}
        <span class="gift"><input id="gift-gold" type="number" min="1" max="${me.gold}" value="${Math.min(50, me.gold)}" /><button data-d="gold">Send gold</button></span>
        ${!ai ? '<button data-d="letter" title="They will read it when their month begins">Write a letter…</button>' : ''}
        ${holdsHostage(s, me.id, sel.id) ? `<button data-d="return">Send their son home</button>` : ''}
        <h4>Threats</h4>
        <button data-d="boast" title="Ask for nothing, promise nothing, and be rude. Those weaker than you may keep quiet for a while; the others will laugh">Idle threats…</button>
        <button data-d="ultimatum" title="Demand something, or else">Ultimatum…</button>
        ${lvl > 0 ? `<button data-d="less" title="${RULES.tradeFine ? 'One step less trade. Next month’s taxes will be a tenth lower for one step, half for two, and gone for three' : 'One step less trade. It costs a little glory and their goodwill'}">Lower trade</button>` : ''}
        ${holdsHostage(s, me.id, sel.id) ? `<button data-d="execute" class="danger">Execute their son</button>` : ''}
        ${rel !== 'war' ? `<button data-d="war" class="danger"><span>Declare war</span>${rel === 'peace' ? `<small>Breaks the peace: glory −${shameOf(me, SHAME.endPeace)}</small>` : ''}</button>` : ''}
        ${rel !== 'war' ? '<p class="muted small">To attack without declaring war first is treachery, and costs much more glory than a declared war.</p>' : ''}
      </div>`,
    [{ label: 'Close', cls: 'primary' }]);

    box.querySelectorAll<HTMLButtonElement>('[data-who]').forEach((b) => b.addEventListener('click', () => this.showDiplomacy(Number(b.dataset.who))));
    const run = (msg: string | null, ok: string) => {
      if (/accepts peace/.test(msg ?? '')) sound.play('peace');
      if (!msg && ok.startsWith('You are at war')) sound.play('war');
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
        case 'less': return run(lowerTrade(s, me.id, sel.id), 'The trade is cut down.');
        case 'barter': return this.showBarter(sel.id, false);
        case 'ultimatum': return this.showBarter(sel.id, true);
        case 'boast': return this.showThreats(sel.id);
        case 'letter': return this.showLetter(sel.id);
        case 'daughter': return run(giftDaughter(s, me.id, sel.id), `Your daughter sails to ${sel.name}\u2019s hall.`);
        case 'return': return run(returnHostage(s, me.id, sel.id), 'The boy is sent home.');
        case 'execute':
          if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Are you sure?'; return; }
          return run(executeHostage(s, me.id, sel.id), 'It is done.');
        case 'war':
          if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Are you sure? Click again'; return; }
          return run(declareWar(s, me.id, sel.id), `You are at war with ${sel.name}.`);
      }
    }));
  }

  private showGameOver(): void {
    const s = this.game;
    const w = s.winner != null ? s.players[s.winner] : null;
    sound.setMood('none', undefined, w && w.kind === 'human' ? 'triumph' : 'lament');
    record(s);
    const mine = entriesOf(s, 0);
    const table = tableId(mine[0] ?? { rules: s.settings.rules, mod: modOf(s.settings) });
    this.modal(`
      <div class="title-screen">
        ${eventScene(w && w.kind === 'human' ? 'triumph' : 'lament', w ? hex(w.color) : '#888')}
        <h2>${w ? `${esc(w.name)} is victorious` : 'The saga ends'}</h2>
        <p>${esc(s.winReason ?? (w ? `The skalds will sing of ${w.name}.` : 'No human chieftain remains.'))}</p>
      </div>
      ${mine.map((e) => this.scoreCard(s, e)).join('')}`,
    [
      { label: 'Hall of fame', onClick: () => { this.s = null; this.showHall(table); return false; } },
      { label: 'Main menu', cls: 'primary', onClick: () => { this.s = null; this.showTitle(); return false; } },
    ], { opaque: true });
  }

  /** What a chieftain's saga was worth, and how it adds up. */
  private scoreCard(s: GameState, e: HallEntry): string {
    const p = s.players[Number(e.id.split(':').pop())], sc = scoreOf(s, p.id), place = placeOf(e.id);
    const LABEL = { glory: 'Glory', settlement: 'Settlements', lair: 'Lairs cleared', victory: 'Victory', haste: 'Months to spare' };
    return `<div class="score-card">
      <div class="score-head">${shieldSvg(hex(p.color), p.path)}<div><b>${esc(p.name)}</b><div class="score-title">${esc(sc.title)}</div></div><b class="score-total">${sc.total}</b></div>
      <table class="score-parts">${sc.parts.map((x) => `<tr><td>${LABEL[x.key]}</td><td>${x.key === 'victory' ? '' : x.count}</td><td>${x.points}</td></tr>`).join('')}
        <tr><td>Length of the saga</td><td colspan="2">${sagaLength(e.turn)}</td></tr>
        ${sc.factor !== 1 ? `<tr><td>${DIFFICULTIES[e.difficulty].name}</td><td></td><td>× ${sc.factor}</td></tr>` : ''}</table>
      ${place ? `<p class="small muted">Place in the hall of fame: ${place}</p>` : ''}</div>`;
  }

  // ─── The hall of fame and the cloud ────────────────────────────────────

  /** Which dialog that follows the cloud is open. */
  private savesOpen: 'save' | 'load' | null = null;
  private cloudOpen: 'account' | 'ask' | 'first' | null = null;

  private showHall(table?: string): void {
    const all = hall();
    const tables = [{ id: 'core', name: 'Classic' }, { id: BASE, name: 'Northern saga' }, ...allMods().map((m) => ({ id: m.id, name: m.name }))];
    const at = table ?? (all.length ? tableId([...all].sort((a, b) => b.at - a.at)[0]) : 'core');
    const rows = all.filter((e) => tableId(e) === at);
    const box = this.modal(`
      <h2>Hall of fame</h2>
      <div class="tabs">${tables.map((x) => `<button data-table="${esc(x.id)}" class="${x.id === at ? 'primary' : ''}">${esc(x.name)}</button>`).join('')}</div>
      ${rows.length ? `<table class="hall">${rows.map((e, i) => `<tr class="${e.won ? 'won' : ''}">
        <td class="rank">${i + 1}</td><td>${shieldSvg(hex(e.color), e.path, 'shield tb')}</td>
        <td><b>${esc(e.name)}</b><br><span class="small muted">${esc(e.title)}</span></td>
        <td class="small muted">${DIFFICULTIES[e.difficulty].name}</td>
        <td class="small"><span>${sagaLength(e.turn)}</span>${e.played ? `<br><span class="muted">${playedText(e.played)}</span>` : ''}<br><span class="muted" data-raw>${esc(new Date(e.at).toLocaleDateString(lang === 'ru' ? 'ru-RU' : undefined))}</span></td>
        <td class="points"><b>${e.score}</b></td></tr>`).join('')}</table>`
        : '<p class="muted">No saga of this kind has been told to its end yet.</p>'}
      <p class="small muted">The best sagas finished in this browser. Glory, land, lairs and a swift victory count, and more so on a harder game.</p>`,
    [{ label: 'Close', cls: 'primary', onClick: () => { this.showTitle(); return false; } }], { opaque: !this.s || this.s.over });
    box.querySelectorAll<HTMLButtonElement>('[data-table]').forEach((b) => b.addEventListener('click', () => this.showHall(b.dataset.table)));
  }

  /** Signed in: how the cloud fares. Otherwise the question where to keep the games, which is also asked
   * once at the very start (`first`). */
  private showCloud(first = false): void {
    // The sign-in window opens only straight after a click: have everything ready by then.
    const ready = cloud.ready();
    const u = cloud.user;
    const back = { opaque: !this.s || this.s.over };
    const close: ModalButton = { label: 'Close', cls: 'primary', onClick: () => { this.showTitle(); return false; } };
    const privacy = '<p class="muted small">Kept in the cloud: your games, your e-mail address and your Google account number. Other players cannot see them, and you can delete them here at any time.</p>';
    const box = u ? this.modal(`
      <h2>Cloud saves</h2>
      <p><span>Signed in as</span> <b data-raw>${esc(u.email)}</b></p>
      <p>${this.cloudLine()}</p>
      ${cloud.conflicts.length ? '<p class="warn">A game went on in two places. Open the list of saves to choose.</p>' : ''}
      <div class="row"><button data-c="out">Sign out</button><button data-c="forget" class="danger">Delete my cloud data</button></div>
      ${privacy}`, [close], back)
      : this.modal(`
      <h2>Where shall your games be kept?</h2>
      <div class="where">
        <button data-c="in" class="primary" disabled><b>In the cloud</b><span>Sign in with Google once. From then on every game saves itself there, and you can go on with it on any device.</span></button>
        <button data-c="here"><b>Only in this browser</b><span>No sign-in. Saves can be lost when the browser is closed or its data is cleared. To keep a game for certain, export it to a file from the list of saves.</span></button>
      </div>
      ${privacy}
      ${first ? `<div class="langs" data-raw>${LANGS.map((l) => `<button type="button" data-lang="${l.id}" class="${l.id === lang ? 'on' : ''}">${l.name}</button>`).join('')}</div>` : ''}`,
      first ? [] : [close], back);
    this.cloudOpen = u ? 'account' : first ? 'first' : 'ask';
    const go = (key: string, fn: () => Promise<void>) => box.querySelector(`[data-c="${key}"]`)?.addEventListener('click', () => {
      fn().catch((err: { code?: string }) => {
        if (/popup-closed|cancelled-popup/.test(err.code ?? '')) return;
        console.warn(err);
        this.toast(/popup-blocked/.test(err.code ?? '') ? 'The browser blocked the sign-in window. Allow pop-ups for this page.' : 'That did not work. Try again later.');
      });
    });
    const signIn = box.querySelector<HTMLButtonElement>('[data-c="in"]');
    ready.then(() => { if (signIn) signIn.disabled = false; }, () => this.toast('The cloud cannot be reached.'));
    const keep = (where: 'cloud' | 'browser') => { prefs.saves = where; savePrefs(); };
    go('in', async () => (await ready).signIn());
    go('here', async () => { keep('browser'); this.showTitle(); });
    box.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => b.addEventListener('click', async () => {
      await setLang(b.dataset.lang as Lang);
      this.showCloud(true);
    }));
    go('out', async () => { keep('browser'); await cloud.signOut(); });
    const forget = box.querySelector<HTMLButtonElement>('[data-c="forget"]');
    forget?.addEventListener('click', (e) => {
      if (forget.dataset.armed) return;
      e.stopImmediatePropagation();
      forget.dataset.armed = '1';
      forget.textContent = 'Are you sure? Click again';
    });
    go('forget', async () => {
      keep('browser');
      try { await cloud.forget(); } catch (err) { if (cloud.user) keep('cloud'); throw err; }
      this.toast('Your cloud data is deleted. The saves in this browser remain.');
    });
  }

  private cloudLine(): string {
    return cloud.state === 'failed' ? 'The cloud cannot be reached just now. Your saves wait in this browser and will be sent by themselves.'
      : 'Your games save themselves to the cloud. Sign in on another device to go on there.';
  }

  /** News of the cloud: dialogs that show it are drawn anew. */
  private cloudChanged(): void {
    if (cloud.user && prefs.saves !== 'cloud') { prefs.saves = 'cloud'; savePrefs(); }
    // Signed out from elsewhere: say so, rather than quietly save here only.
    if (!cloud.user && cloud.state !== 'failed' && prefs.saves === 'cloud') {
      prefs.saves = undefined;
      savePrefs();
      this.toast('You are signed out of the cloud. Games are saved only in this browser until you sign in again.');
    }
    document.querySelector('#modal [data-t="cloud"] small')?.classList.toggle('hidden', !cloud.user);
    if (this.cloudOpen === 'account' || (this.cloudOpen && cloud.user)) {
      if (cloud.user && this.cloudOpen !== 'account') {
        this.showTitle();
        this.toast('Done. From now on your games save themselves to the cloud.');
      } else this.showCloud();
    } else if (this.savesOpen && cloud.state !== 'busy' && !(document.activeElement instanceof HTMLInputElement)) void this.showSaves(this.savesOpen);
  }
}
