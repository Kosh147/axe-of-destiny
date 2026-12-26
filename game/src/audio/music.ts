// The recorded music: which track plays on which event, and a small player that fades between them.
// Files live in public/music and are streamed one at a time, only when their moment comes.
import type { PathId } from '../core/types';
import { moddable } from '../core/mods';

const NAKARADA = { by: 'Alexander Nakarada', url: 'https://creatorchords.com', license: 'CC BY 4.0' } as const;
const MACLEOD = { by: 'Kevin MacLeod', url: 'https://incompetech.com', license: 'CC BY 4.0' } as const;
const NIGHTM4RE = { by: 'nightm4re', url: 'https://opengameart.org/content/viking-march', license: 'CC0' } as const;

export const LICENSE_URL = { 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', CC0: 'https://creativecommons.org/publicdomain/zero/1.0/' } as const;

export interface Track { title: string; by: string; url: string; license: keyof typeof LICENSE_URL }

/** Every track, by file name (public/music/<id>.m4a). The licence asks that the artists be named: keep this complete. */
export const TRACKS = {
  'viking-intro-loop': { title: 'Viking Intro (Loop)', ...NAKARADA },
  'the-vikings': { title: 'The Vikings', ...NAKARADA },
  gjallar: { title: 'Gjallar', ...NAKARADA },
  'battle-of-the-creek': { title: 'Battle of the Creek', ...NAKARADA },
  'village-ambiance': { title: 'Village Ambiance', ...NAKARADA },
  'vetur-frosti': { title: 'Vetur Frosti', ...NAKARADA },
  frost: { title: 'Frost', ...NAKARADA },
  'cold-journey': { title: 'Cold Journey', ...NAKARADA },
  folkvangr: { title: 'Fólkvangr', ...NAKARADA },
  'the-great-battle': { title: 'The Great Battle', ...NAKARADA },
  'wild-west-vikings': { title: 'Wild West Vikings', ...NAKARADA },
  'the-pyre': { title: 'The Pyre', ...MACLEOD },
  'master-of-the-feast': { title: 'Master of the Feast', ...MACLEOD },
  'skye-cuillin': { title: 'Skye Cuillin', ...MACLEOD },
  'folk-round': { title: 'Folk Round', ...MACLEOD },
  'temple-of-the-manes': { title: 'Temple of the Manes', ...MACLEOD },
  'crowd-hammer': { title: 'Crowd Hammer', ...MACLEOD },
  'lord-of-the-land': { title: 'Lord of the Land', ...MACLEOD },
  'ancient-rite': { title: 'Ancient Rite', ...MACLEOD },
  'strength-of-the-titans': { title: 'Strength of the Titans', ...MACLEOD },
  'achaidh-cheide': { title: 'Achaidh Cheide', ...MACLEOD },
  'celtic-impulse': { title: 'Celtic Impulse', ...MACLEOD },
  errigal: { title: 'Errigal', ...MACLEOD },
  'hidden-past': { title: 'Hidden Past', ...MACLEOD },
  'village-consort': { title: 'Village Consort', ...MACLEOD },
  angevin: { title: 'Angevin', ...MACLEOD },
  rites: { title: 'Rites', ...MACLEOD },
  arcane: { title: 'Arcane', ...MACLEOD },
  'new-hero-in-town': { title: 'New Hero in Town', ...MACLEOD },
  'crunk-knight': { title: 'Crunk Knight', ...MACLEOD },
  'heavy-interlude': { title: 'Heavy Interlude', ...MACLEOD },
  'pippin-the-hunchback': { title: 'Pippin the Hunchback', ...MACLEOD },
  'angevin-b': { title: 'Angevin B', ...MACLEOD },
  'old-road': { title: 'Old Road', ...MACLEOD },
  'viking-march': { title: 'Viking March', ...NIGHTM4RE },
} satisfies Record<string, Track>;

export type TrackId = keyof typeof TRACKS;

/** Events and battles, which each people may hear in its own voice. */
type EventCue = 'battle.field' | 'battle.siege' | 'battle.monster' | 'victory' | 'defeat' | 'war' | 'quest' | 'feast';
type PlainCue =
  | 'title' | 'intro' | `map.${PathId}` | 'winter'
  | 'battle.field' | 'battle.siege' | 'battle.monster'
  | 'victory' | 'defeat' | 'war' | 'quest' | 'feast' | 'triumph' | 'lament';
type PeopleCue = `${EventCue}.${PathId}`;
export type CueId = PlainCue | PeopleCue;

/** What plays when. Tracks of a cue take turns. */
export const CUES: Record<PlainCue, TrackId[]> & Partial<Record<PeopleCue, TrackId[]>> = {
  title: ['viking-intro-loop', 'the-vikings'],
  // The opening film is cut to this track (src/ui/opening.ts).
  intro: ['gjallar'],
  // The map follows the chieftain whose turn it is; from December to February winter has its own music.
  'map.aesir': ['battle-of-the-creek', 'gjallar'],
  'map.vanir': ['skye-cuillin', 'village-ambiance', 'folk-round'],
  'map.jotnar': ['vetur-frosti', 'cold-journey'],
  'map.dvergar': ['crowd-hammer', 'lord-of-the-land'],
  winter: ['frost', 'cold-journey'],
  'battle.field': ['folkvangr', 'achaidh-cheide'],
  'battle.siege': ['the-great-battle', 'the-pyre'],
  'battle.monster': ['wild-west-vikings'],
  // Interludes: played once over the map, which then takes up where it left off.
  victory: ['viking-march'],
  defeat: ['ancient-rite'],
  war: ['strength-of-the-titans'],
  quest: ['temple-of-the-manes'],
  feast: ['master-of-the-feast'],
  // The end of the saga.
  triumph: ['the-vikings', 'master-of-the-feast'],
  lament: ['ancient-rite'],

  // Each people has its own music for these. The Aesir hear the Norse tracks above.
  // Vanir: harp, whistle and pipes.
  'battle.field.vanir': ['achaidh-cheide', 'celtic-impulse'],
  'battle.siege.vanir': ['celtic-impulse', 'the-pyre'],
  'battle.monster.vanir': ['old-road'],
  'victory.vanir': ['errigal'],
  'defeat.vanir': ['hidden-past'],
  'war.vanir': ['celtic-impulse'],
  'quest.vanir': ['angevin'],
  'feast.vanir': ['village-consort', 'folk-round'],
  // Jotnar: drums and deep voices.
  'battle.field.jotnar': ['arcane', 'wild-west-vikings'],
  'battle.siege.jotnar': ['arcane', 'the-great-battle'],
  'battle.monster.jotnar': ['arcane'],
  'victory.jotnar': ['strength-of-the-titans'],
  'defeat.jotnar': ['vetur-frosti'],
  'war.jotnar': ['arcane'],
  'quest.jotnar': ['rites'],
  'feast.jotnar': ['crunk-knight'],
  // Dvergar: hammered strings, lute and a steady beat.
  'battle.field.dvergar': ['crowd-hammer', 'folkvangr'],
  'battle.siege.dvergar': ['crowd-hammer', 'the-great-battle'],
  'battle.monster.dvergar': ['old-road', 'wild-west-vikings'],
  'victory.dvergar': ['heavy-interlude'],
  'defeat.dvergar': ['the-pyre'],
  'war.dvergar': ['new-hero-in-town'],
  'quest.dvergar': ['angevin-b'],
  'feast.dvergar': ['pippin-the-hunchback'],
};

/** The cue of an occasion in the voice of a people, where it has one. */
export const cueFor = (cue: CueId, path: PathId): CueId => {
  const own = `${cue}.${path}` as CueId;
  return CUES[own]?.length ? own : cue;
};

moddable('music', CUES);

/** Map music is taken up again where it stopped; everything else starts from the top. */
const resumes = (cue: CueId) => cue.startsWith('map.') || cue === 'winter';

const FADE_IN = 1.5;
const FADE_OUT = 1.8;
/** An interlude follows close on its event, and gives way to the map after this long. */
const INTERLUDE_DELAY = 0.4;
const INTERLUDE_MAX = 90;
const RETRY_MS = 60_000;

interface Deck { cue: CueId; index: number; track: TrackId; from: number; el: HTMLAudioElement; gain: GainNode; timers: number[]; heard: boolean }

export class MusicPlayer {
  private base: CueId | null = null;
  private interlude: CueId | null = null;
  private deck: Deck | null = null;
  private silent = false;
  private pending: number | null = null;
  private places = new Map<CueId, { index: number; time: number }>();
  /** Tracks that would not load, and when to try them again. */
  private bad = new Map<TrackId, number>();

  constructor(private ctx: AudioContext, private out: AudioNode) {}

  get playing(): Track | null { return this.deck?.heard && !this.deck.el.paused ? TRACKS[this.deck.track] : null; }

  /** Seconds into the track of `cue`, or null while it is not the one heard. */
  time(cue: CueId): number | null {
    const d = this.deck;
    return d?.cue === cue && d.heard && !d.el.paused ? d.el.currentTime : null;
  }

  /** The lasting music. On the map a passing interlude is allowed to finish. */
  setCue(cue: CueId | null): void {
    this.base = cue;
    if (!cue || !resumes(cue)) this.interlude = null;
    this.request();
  }

  /** Music for one event, played once over the map. */
  playInterlude(cue: CueId): void {
    if (!this.base || !resumes(this.base)) return;
    this.interlude = cue;
    this.request();
  }

  /** With the music turned off nothing is played, and nothing is downloaded. */
  setSilent(silent: boolean): void {
    if (silent === this.silent) return;
    this.silent = silent;
    this.request();
  }

  /** Several changes in one moment (battle over, map, victory) become one change of music. */
  private request(): void {
    if (this.pending !== null) clearTimeout(this.pending);
    this.pending = window.setTimeout(() => { this.pending = null; this.sync(); }, 60);
  }

  private sync(): void {
    if (this.silent) { this.deck?.el.pause(); return; }
    const want = this.interlude ?? this.base;
    if (this.deck?.cue === want) {
      if (this.deck.el.paused) this.play(this.deck);
      return;
    }
    this.retire();
    if (want) this.start(want);
  }

  private start(cue: CueId): void {
    const list = CUES[cue] ?? [];
    const place = this.places.get(cue) ?? { index: 0, time: 0 };
    const now = Date.now();
    const step = list.findIndex((_, k) => (this.bad.get(list[(place.index + k) % list.length]) ?? 0) <= now);
    if (step < 0) {
      if (cue === this.interlude) { this.interlude = null; this.sync(); }
      // Nothing of this cue will load (offline, perhaps): silence, and another try in a while.
      else window.setTimeout(() => { if (!this.deck && this.base === cue) this.request(); }, RETRY_MS + 500);
      return;
    }
    const index = (place.index + step) % list.length;
    const track = list[index];
    const once = cue === this.interlude;
    const el = new Audio(`${import.meta.env.BASE_URL}music/${track}.m4a`);
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    this.ctx.createMediaElementSource(el).connect(gain).connect(this.out);
    const d: Deck = { cue, index, track, from: step === 0 ? place.time : 0, el, gain, timers: [], heard: false };
    this.deck = d;
    const later = (ms: number, fn: () => void) => d.timers.push(window.setTimeout(() => { if (this.deck === d) fn(); }, ms));

    if (d.from > 0) el.addEventListener('loadedmetadata', () => { el.currentTime = d.from; }, { once: true });
    el.addEventListener('playing', () => {
      if (this.deck !== d || d.heard) return;
      d.heard = true;
      const t = this.ctx.currentTime;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(1, t + FADE_IN);
      if (once) later(INTERLUDE_MAX * 1000, () => this.finish(d));
    });
    el.addEventListener('ended', () => { if (this.deck === d) this.finish(d); });
    el.addEventListener('error', () => {
      if (this.deck !== d) return;
      this.bad.set(track, Date.now() + RETRY_MS);
      this.retire();
      this.start(cue);
    });
    if (once) later(INTERLUDE_DELAY * 1000, () => { if (!this.silent) this.play(d); });
    else this.play(d);
  }

  private play(d: Deck): void {
    // Load failures arrive as 'error' events; a refusal to autoplay is tried again on the next change.
    d.el.play().catch(() => {});
  }

  /** A track has run its course: on to the next of its cue, or back to the map. */
  private finish(d: Deck): void {
    if (d.cue === this.interlude) this.interlude = null;
    this.retire(true);
    this.sync();
  }

  private retire(done = false): void {
    const d = this.deck;
    if (!d) return;
    this.deck = null;
    d.timers.forEach(clearTimeout);
    if (done || (d.heard && !resumes(d.cue))) this.places.set(d.cue, { index: d.index + 1, time: 0 });
    else if (d.heard) this.places.set(d.cue, { index: d.index, time: d.el.currentTime });
    const t = this.ctx.currentTime;
    d.gain.gain.cancelScheduledValues(t);
    d.gain.gain.setTargetAtTime(0, t, FADE_OUT / 4);
    window.setTimeout(() => {
      d.el.pause();
      d.el.removeAttribute('src');
      d.el.load();
      d.gain.disconnect();
    }, FADE_OUT * 1000);
  }
}
