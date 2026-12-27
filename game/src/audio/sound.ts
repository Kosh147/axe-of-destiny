// The effects are short recordings in public/sounds, mixed by docs/sounds/mix.py; docs/sounds/README.md names their makers.
// The music is recorded too (see music.ts). What cannot be loaded is not heard.

export type Sfx =
  | 'click' | 'march' | 'sail' | 'clash' | 'arrow' | 'hit' | 'death' | 'beast' | 'spell' | 'heal'
  | 'coins' | 'build' | 'horn' | 'victory' | 'defeat' | 'quest' | 'turn' | 'thunder'
  | 'war' | 'peace' | 'conquest'
  | 'valkyrie' | 'freyja' | 'hel' | 'halls';

import type { PathId } from '../core/types';
import { cueFor, MusicPlayer, type CueId, type Track } from './music';

export type Mood = 'none' | 'map' | 'battle' | 'title';

interface AudioSettings { music: number; sfx: number; voice: number; muted: boolean }

const KEY = 'oathbound.audio';

function loadSettings(): AudioSettings {
  try {
    return { music: 0.5, sfx: 0.7, voice: 0.9, muted: false, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { music: 0.5, sfx: 0.7, voice: 0.9, muted: false };
  }
}

/** Events with music of their own, played once over the map. */
const INTERLUDES: Partial<Record<Sfx, CueId>> = {
  victory: 'victory', defeat: 'defeat', war: 'war', quest: 'quest', peace: 'feast', conquest: 'feast',
};
/** Seconds the music steps back for the longer calls. */
const DUCK: Partial<Record<Sfx, number>> = { horn: 2, valkyrie: 3, freyja: 3, hel: 3, halls: 4 };

/** The recordings of each effect; one of them is chosen at random. */
export const SAMPLES: Partial<Record<Sfx, string[]>> = {
  click: ['click'], turn: ['turn'], march: ['march'], sail: ['sail'],
  clash: ['clash1', 'clash2', 'clash3', 'clash4', 'clash5'], arrow: ['arrow1', 'arrow2'], hit: ['hit1', 'hit2', 'hit3'],
  death: ['death1', 'death2', 'death3', 'death4'], beast: ['beast1', 'beast2'], spell: ['spell1', 'spell2', 'spell3'], heal: ['heal'],
  coins: ['coins1', 'coins2'], build: ['build'], horn: ['horn'], victory: ['victory'], defeat: ['defeat'], war: ['war'], conquest: ['conquest'], thunder: ['thunder'],
  valkyrie: ['valkyrie'], freyja: ['freyja'], hel: ['hel'], halls: ['halls'],
};
/** Whose recordings the effects were mixed from. Two of the licences ask that the makers be named: keep this complete. */
export const SOUND_CREDITS = [
  { title: 'RPG Sound Pack', by: 'artisticdude', url: 'https://opengameart.org/content/rpg-sound-pack', license: 'CC0' },
  { title: '80 CC0 RPG SFX, 80 CC0 creature SFX #2, 100 CC0 SFX #1 and #2', by: 'rubberduck', url: 'https://opengameart.org/content/80-cc0-rpg-sfx', license: 'CC0' },
  { title: '20 Sword Sound Effects', by: 'StarNinjas', url: 'https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes', license: 'CC0' },
  { title: 'Magic Spell SFX', by: 'JaggedStone', url: 'https://opengameart.org/content/magic-spell-sfx', license: 'CC0' },
  { title: 'Sack of Gold', by: 'Amarikah', url: 'https://opengameart.org/content/sack-of-gold', license: 'CC0' },
  { title: 'Horde War Drums', by: 'William Hector', url: 'https://opengameart.org/content/horde-war-drums-loop', license: 'CC0' },
  { title: 'Archers shooting', by: 'copyc4t (from OpenGameArt), with sounds by Anton, qubodup and Benboncan', url: 'https://opengameart.org/content/archers-shooting', license: 'CC BY 3.0' },
  { title: '11 male human pain/death sounds', by: 'Michel Baradari', url: 'https://opengameart.org/content/11-male-human-paindeath-sounds', license: 'CC BY 3.0' },
  { title: 'VSCO 2 Community Edition', by: 'Versilian Studios', url: 'https://github.com/sgossner/VSCO-2-CE', license: 'CC0' },
  { title: 'Versilian Community Sample Library', by: 'Versilian Studios', url: 'https://github.com/sgossner/VCSL', license: 'CC0' },
];
/** Heard so often in a battle that each time is pitched a little differently. */
const VARIED: ReadonlySet<Sfx> = new Set(['clash', 'arrow', 'hit', 'death', 'beast', 'march']);

class SoundEngine {
  settings = loadSettings();
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private reverb!: ConvolverNode;
  private theme: PathId = 'aesir';
  private cue: CueId | null = null;
  private player: MusicPlayer | null = null;
  private trackBus!: GainNode;
  private duckBus!: GainNode;
  private voiceBus!: GainNode;
  private lines = new Map<string, Promise<ArrayBuffer | null>>();
  private speaking: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  /** Counts the calls to the narrator, so that a line still loading gives way to a newer one. */
  private call = 0;
  /** Browsers only allow audio after a user gesture: call from the first click or key. */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.connect(ctx.destination);
    this.sfxBus = ctx.createGain();
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(2.6, 2.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.12;
    this.sfxBus.connect(this.master);
    this.sfxBus.connect(wet).connect(this.reverb);
    this.reverb.connect(this.master);
    this.trackBus = ctx.createGain();
    this.duckBus = ctx.createGain();
    this.duckBus.connect(this.trackBus).connect(this.master);
    this.voiceBus = ctx.createGain();
    this.voiceBus.connect(this.master);
    this.player = new MusicPlayer(ctx, this.duckBus);
    this.applyVolumes();
    this.player.setCue(this.cue);
    this.fetchAhead(['click', 'turn', 'march', 'horn']);
  }

  setVolumes(v: Partial<AudioSettings>): void {
    this.settings = { ...this.settings, ...v };
    localStorage.setItem(KEY, JSON.stringify(this.settings));
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.settings.muted ? 0 : 1, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(this.settings.sfx * 0.9, t, 0.05);
    this.voiceBus.gain.setTargetAtTime(this.settings.voice * 1.3, t, 0.05);
    this.trackBus.gain.setTargetAtTime(this.settings.music * 0.8, t, 0.1);
    this.player?.setSilent(this.settings.muted || this.settings.music === 0);
  }

  private impulse(seconds: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** decay;
    }
    return buf;
  }

  // ─── Effects ─────────────────────────────────────────────────────────────

  private samples = new Map<string, Promise<AudioBuffer | null>>();
  private last = new Map<Sfx, number>();

  private sample(file: string): Promise<AudioBuffer | null> {
    let got = this.samples.get(file);
    if (!got) {
      const ctx = this.ctx!;
      got = fetch(`${import.meta.env.BASE_URL}sounds/${file}.m4a`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((d) => ctx.decodeAudioData(d))
        .catch(() => { this.samples.delete(file); return null; });
      this.samples.set(file, got);
    }
    return got;
  }

  /** What will be heard soon is fetched before it is needed. */
  private fetchAhead(names: Sfx[]): void {
    if (this.ctx) for (const n of names) for (const f of SAMPLES[n] ?? []) void this.sample(f);
  }

  play(name: Sfx): void {
    if (!this.ctx || this.settings.muted) return;
    if (DUCK[name]) this.duck(DUCK[name]);
    const event = INTERLUDES[name];
    if (event) this.player?.playInterlude(cueFor(event, this.theme));
    const all = SAMPLES[name], ctx = this.ctx, asked = performance.now();
    if (!all || !this.settings.sfx) return;
    // Never the same recording twice running.
    let k = Math.floor(Math.random() * all.length);
    if (all.length > 1 && k === this.last.get(name)) k = (k + 1) % all.length;
    this.last.set(name, k);
    void this.sample(all[k]).then((buffer) => {
      // A blow heard long after it fell would only confuse.
      if (!buffer || performance.now() - asked > 600) return;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      if (VARIED.has(name)) src.playbackRate.value = 0.94 + Math.random() * 0.12;
      src.connect(this.sfxBus);
      src.start();
    });
  }

  // ─── Music ───────────────────────────────────────────────────────────────

  /** The recorded track now heard, if any. */
  get nowPlaying(): Track | null { return this.player?.playing ?? null; }

  /** How far the music of an occasion has played, or null if it is not the one heard. */
  musicTime(cue: CueId): number | null { return this.player?.time(cue) ?? null; }

  /** Change the music. The map music follows a Path's theme; `cue` names the music of a particular occasion. */
  setMood(mood: Mood, path?: PathId, cue?: CueId): void {
    const theme = path ?? this.theme;
    this.theme = theme;
    if (mood === 'battle') this.fetchAhead(['clash', 'arrow', 'hit', 'death', 'beast', 'spell', 'heal']);
    const next = cue ?? (mood === 'none' ? null : mood === 'map' ? `map.${theme}` as const : mood === 'battle' ? 'battle.field' : 'title');
    this.cue = next && cueFor(next, theme);
    this.player?.setCue(this.cue); // or started on unlock
  }

  /** Fetch a line of the narrator (public/voice/<language>/<line>.m4a) ahead of its time. */
  loadLine(line: string): Promise<ArrayBuffer | null> {
    let got = this.lines.get(line);
    if (!got) {
      got = fetch(`${import.meta.env.BASE_URL}voice/${line}.m4a`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
      this.lines.set(line, got);
      void got.then((b) => { if (!b) this.lines.delete(line); });
    }
    return got;
  }

  /** Let the narrator read a line, in place of any line being read. `music` is how much of the music stays. */
  async say(line: string, music = 0.45): Promise<void> {
    this.hush();
    if (!this.ctx || this.settings.muted || !this.settings.voice) return;
    const call = this.call, ctx = this.ctx;
    const data = await this.loadLine(line);
    if (!data || call !== this.call) return;
    const buffer = await ctx.decodeAudioData(data.slice(0)).catch(() => null);
    if (!buffer || call !== this.call) return;
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = buffer;
    src.connect(gain).connect(this.voiceBus);
    src.onended = () => { if (this.speaking?.src === src) this.speaking = null; };
    this.speaking = { src, gain };
    src.start();
    this.duck(Math.max(0.5, buffer.duration - 1), music);
  }

  /** The narrator falls silent. */
  hush(): void {
    this.call++;
    if (!this.speaking || !this.ctx) return;
    const { src, gain } = this.speaking, t = this.ctx.currentTime;
    this.speaking = null;
    gain.gain.setTargetAtTime(0, t, 0.06);
    src.stop(t + 0.4);
    this.duck(0);
  }

  /** The recorded music steps back for a moment, so that a call can be heard. */
  private duck(seconds: number, to = 0.25): void {
    const t = this.ctx!.currentTime;
    const g = this.duckBus.gain;
    g.cancelScheduledValues(t);
    if (seconds) g.setTargetAtTime(to, t, 0.08);
    g.setTargetAtTime(1, t + seconds, 0.5);
  }
}

export const sound = new SoundEngine();
