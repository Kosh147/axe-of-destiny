// Effects are synthesised with the Web Audio API: short envelopes over oscillators and filtered noise.
// The music is all recorded (see music.ts); when a track cannot be loaded there is silence.

export type Sfx =
  | 'click' | 'march' | 'sail' | 'clash' | 'arrow' | 'hit' | 'death' | 'spell' | 'heal'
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

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

class SoundEngine {
  settings = loadSettings();
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private reverb!: ConvolverNode;
  private noiseBuf!: AudioBuffer;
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
    wet.gain.value = 0.35;
    this.sfxBus.connect(this.master);
    this.sfxBus.connect(wet).connect(this.reverb);
    this.reverb.connect(this.master);
    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.trackBus = ctx.createGain();
    this.duckBus = ctx.createGain();
    this.duckBus.connect(this.trackBus).connect(this.master);
    this.voiceBus = ctx.createGain();
    this.voiceBus.connect(this.master);
    this.player = new MusicPlayer(ctx, this.duckBus);
    this.applyVolumes();
    this.player.setCue(this.cue);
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

  // ─── Building blocks ─────────────────────────────────────────────────────

  private env(g: GainNode, t: number, attack: number, peak: number, decay: number): void {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private tone(type: OscillatorType, freq: number, t: number, attack: number, peak: number, decay: number,
    out: AudioNode = this.sfxBus, glideTo?: number, filter?: number): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + attack + decay);
    const g = ctx.createGain();
    this.env(g, t, attack, peak, decay);
    let node: AudioNode = o;
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filter;
      node.connect(f);
      node = f;
    }
    node.connect(g).connect(out);
    o.start(t);
    o.stop(t + attack + decay + 0.05);
  }

  private noise(t: number, attack: number, peak: number, decay: number, type: BiquadFilterType, freq: number, q = 1,
    sweepTo?: number): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + attack + decay);
    f.Q.value = q;
    const g = ctx.createGain();
    this.env(g, t, attack, peak, decay);
    src.connect(f).connect(g).connect(this.sfxBus);
    src.start(t, Math.random());
    src.stop(t + attack + decay + 0.05);
  }

  // ─── Effects ─────────────────────────────────────────────────────────────

  play(name: Sfx): void {
    if (!this.ctx || this.settings.muted) return;
    const t = this.ctx.currentTime + 0.01;
    const r = Math.random;
    if (DUCK[name]) this.duck(DUCK[name]);
    const event = INTERLUDES[name];
    if (event) this.player?.playInterlude(cueFor(event, this.theme));
    switch (name) {
      case 'click':
        this.tone('triangle', 660, t, 0.003, 0.15, 0.06);
        break;
      case 'turn':
        this.tone('sine', 196, t, 0.01, 0.25, 0.5, this.sfxBus, undefined, 900);
        this.tone('sine', 294, t + 0.08, 0.01, 0.18, 0.6, this.sfxBus, undefined, 900);
        break;
      case 'march':
        for (let k = 0; k < 4; k++) this.noise(t + k * 0.11, 0.005, 0.25, 0.08, 'lowpass', 300 + r() * 120);
        break;
      case 'sail':
        this.noise(t, 0.25, 0.25, 0.9, 'bandpass', 500, 0.7, 1400);
        this.tone('sine', 110, t + 0.1, 0.2, 0.08, 0.6);
        break;
      case 'clash':
        // Metal on metal: inharmonic partials plus a burst of bright noise.
        for (const f of [1210, 1874, 2793, 3517]) this.tone('square', f * (0.97 + r() * 0.06), t, 0.002, 0.05, 0.25 + r() * 0.15, this.sfxBus, undefined, 6000);
        this.noise(t, 0.002, 0.45, 0.12, 'highpass', 2500);
        this.noise(t, 0.003, 0.4, 0.15, 'lowpass', 220);
        break;
      case 'arrow':
        this.noise(t, 0.02, 0.3, 0.22, 'bandpass', 3000, 2, 900);
        break;
      case 'hit':
        this.noise(t, 0.002, 0.6, 0.12, 'lowpass', 500);
        this.tone('sine', 120, t, 0.002, 0.4, 0.15, this.sfxBus, 60);
        break;
      case 'death':
        this.tone('sawtooth', 220, t, 0.02, 0.18, 0.7, this.sfxBus, 70, 700);
        this.noise(t + 0.05, 0.01, 0.3, 0.3, 'lowpass', 300);
        break;
      case 'spell':
        for (let k = 0; k < 6; k++) this.tone('sine', midi(74 + [0, 3, 7, 10, 12, 15][k]), t + k * 0.04, 0.01, 0.12, 0.7);
        this.noise(t, 0.05, 0.25, 0.5, 'bandpass', 4000, 3, 800);
        break;
      case 'heal':
        for (let k = 0; k < 4; k++) this.tone('triangle', midi(72 + [0, 4, 7, 12][k]), t + k * 0.07, 0.02, 0.15, 0.8);
        break;
      case 'coins':
        for (let k = 0; k < 5; k++) this.tone('triangle', 2400 + r() * 1600, t + k * 0.05 + r() * 0.02, 0.001, 0.12, 0.12);
        break;
      case 'build':
        for (let k = 0; k < 3; k++) {
          this.noise(t + k * 0.22, 0.002, 0.5, 0.08, 'bandpass', 900, 2);
          this.tone('sine', 180, t + k * 0.22, 0.002, 0.3, 0.12, this.sfxBus, 120);
        }
        break;
      case 'horn':
        this.horn(t, [50, 50], [0.9, 1.4]);
        break;
      case 'victory':
        // The cheer is the recorded march (see INTERLUDES); the drum only marks the moment.
        this.drum(t, 85, 0.5, this.sfxBus);
        this.drum(t + 0.25, 85, 0.6, this.sfxBus);
        break;
      case 'defeat':
        this.drum(t, 55, 0.6, this.sfxBus, 1);
        break;
      // A fallen hero is fetched (see render/passings.ts).
      case 'valkyrie':
        // Wingbeats, a far horn, and women's voices rising.
        for (let k = 0; k < 9; k++) this.noise(t + k * 0.33, 0.08, 0.22, 0.2, 'lowpass', 420);
        this.horn(t + 0.15, [62, 69], [0.4, 1.2], this.sfxBus, 0.12);
        this.choir([62, 69], t + 0.7, 1.2, 0.13, this.sfxBus, 'ah');
        this.choir([69, 74, 78], t + 1.8, 1.5, 0.14, this.sfxBus, 'ah');
        break;
      case 'freyja':
        // Little bells on the harness, a flute, and a purr.
        for (let k = 0; k < 12; k++) this.bell(midi([79, 83, 86, 91][k % 4]), t + k * 0.24, 0.06, this.sfxBus);
        [74, 76, 79, 78, 83].forEach((n, k) => this.flute(midi(n), t + 0.5 + k * 0.42, 0.42, 0.13, this.sfxBus));
        for (let k = 0; k < 26; k++) this.noise(t + 0.9 + k * 0.045, 0.004, 0.12, 0.03, 'lowpass', 160);
        this.choir([67, 74], t + 1.6, 1.6, 0.09, this.sfxBus, 'oo');
        break;
      case 'hel':
        // The earth splits; a cold wind and a voice from below; the hand closes.
        this.noise(t, 0.01, 0.8, 1.1, 'lowpass', 260, 1, 60);
        this.noise(t + 0.3, 0.9, 0.22, 1.8, 'bandpass', 900, 5, 380);
        this.throat(38, t + 0.4, 2.4, 0.16, this.sfxBus);
        this.drum(t + 1.55, 46, 0.8, this.sfxBus, 1.1);
        break;
      case 'halls':
        // Stone on stone, three blows on the anvil, the fathers humming; the doors slam.
        this.noise(t, 0.2, 0.7, 0.75, 'lowpass', 200, 2, 120);
        for (let k = 0; k < 3; k++) this.anvil(t + 0.95 + k * 0.4, 0.14, this.sfxBus, k === 2 ? 1.12 : 1);
        this.choir([45, 52, 57], t + 1.1, 1.8, 0.16, this.sfxBus, 'mm');
        this.drum(t + 2.65, 60, 0.8, this.sfxBus, 0.7);
        this.noise(t + 2.8, 0.1, 0.55, 0.7, 'lowpass', 180);
        break;
      case 'thunder':
        // The crack, then the long roll across the fjord.
        this.noise(t, 0.003, 0.5, 0.35, 'highpass', 1500);
        this.noise(t + 0.06, 0.25, 0.9, 3.2, 'lowpass', 500, 0.8, 50);
        this.tone('sine', 52, t + 0.05, 0.15, 0.4, 2.6, this.sfxBus, 32);
        break;
      case 'war':
        // War drums gather under the recorded music.
        for (let k = 0; k < 6; k++) this.drum(t + k * 0.28, 70, 0.25 + k * 0.06, this.sfxBus, 0.4);
        break;
      case 'conquest':
        this.drum(t, 85, 0.45, this.sfxBus);
        break;
    }
  }

  /** A lur or cow-horn: sawtooth through a slowly opening low-pass, with a little vibrato. */
  private horn(t: number, notes: number[], durs: number[], out: AudioNode = this.sfxBus, peak = 0.22): void {
    const ctx = this.ctx!;
    let at = t;
    notes.forEach((n, i) => {
      const d = durs[i];
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = midi(n);
      const vib = ctx.createOscillator();
      vib.frequency.value = 5;
      const vg = ctx.createGain();
      vg.gain.value = 3;
      vib.connect(vg).connect(o.frequency);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(300, at);
      f.frequency.linearRampToValueAtTime(1400, at + Math.min(0.25, d / 2));
      f.frequency.linearRampToValueAtTime(600, at + d);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + 0.08);
      g.gain.setValueAtTime(peak, at + d * 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, at + d + 0.15);
      o.connect(f).connect(g).connect(out);
      o.start(at); vib.start(at);
      o.stop(at + d + 0.2); vib.stop(at + d + 0.2);
      at += d * 0.92;
    });
  }

  // ─── Instruments ─────────────────────────────────────────────────────────

  /** A wooden flute: a sine with a touch of octave, vibrato that blooms late, and breath. */
  private flute(freq: number, t: number, dur: number, peak: number, out: AudioNode): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq;
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = freq * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.12;
    const vib = ctx.createOscillator();
    vib.frequency.value = 5.2;
    const vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t);
    vg.gain.linearRampToValueAtTime(freq * 0.007, t + Math.min(0.5, dur * 0.6));
    vib.connect(vg).connect(o.frequency);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.07);
    g.gain.setValueAtTime(peak * 0.85, t + Math.max(0.08, dur - 0.1));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(out);
    for (const x of [o, o2, vib]) { x.start(t); x.stop(t + dur + 0.3); }
    // The chiff of breath at the start of each note.
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq * 2;
    f.Q.value = 6;
    const ng = ctx.createGain();
    this.env(ng, t, 0.02, peak * 0.5, 0.12);
    src.connect(f).connect(ng).connect(out);
    src.start(t, Math.random());
    src.stop(t + 0.2);
  }

  /** Voices: detuned saws through two vowel formants, swelling slowly. 'mm' is a closed-mouth hum. */
  private choir(notes: number[], t: number, dur: number, peak: number, out: AudioNode, vowel: 'ah' | 'oo' | 'mm' = 'ah'): void {
    const ctx = this.ctx!;
    const [f1, f2] = vowel === 'ah' ? [750, 1150] : vowel === 'oo' ? [330, 800] : [260, 520];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.7, dur * 0.4));
    g.gain.setValueAtTime(peak, t + dur * 0.75);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.8);
    const sum = ctx.createGain();
    sum.gain.value = 0.25;
    for (const [fq, q, lvl] of [[f1, 5, 1], [f2, 7, vowel === 'mm' ? 0.15 : 0.45]] as const) {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = fq;
      bp.Q.value = q;
      const lg = ctx.createGain();
      lg.gain.value = lvl * 3;
      sum.connect(bp).connect(lg).connect(g);
    }
    g.connect(out);
    for (const n of notes)
      for (const cents of [-7, 0, 6]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = midi(n) * 2 ** (cents / 1200);
        o.connect(sum);
        o.start(t);
        o.stop(t + dur + 0.9);
      }
  }

  /** A hammer on the anvil: inharmonic partials that ring, with a hard click. */
  private anvil(t: number, peak: number, out: AudioNode, pitch = 1): void {
    for (const [k, p] of [[1, 1], [2.76, 0.6], [5.4, 0.35], [8.93, 0.2]] as const)
      this.tone('sine', 640 * pitch * k, t, 0.001, peak * p, 0.9 / Math.sqrt(k), out);
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 3000;
    const g = ctx.createGain();
    this.env(g, t, 0.001, peak * 0.6, 0.04);
    src.connect(f).connect(g).connect(out);
    src.start(t, Math.random());
    src.stop(t + 0.08);
  }

  /** A glassy bell: a few near-harmonic partials with a long ring. */
  private bell(freq: number, t: number, peak: number, out: AudioNode): void {
    this.tone('sine', freq, t, 0.002, peak, 2.6, out);
    this.tone('sine', freq * 2.01, t, 0.002, peak * 0.4, 1.3, out);
    this.tone('sine', freq * 3.02, t, 0.002, peak * 0.18, 0.6, out);
  }

  /** A skin drum: a falling sine thump and a little noise. */
  private drum(t: number, freq: number, peak: number, out: AudioNode, decay = 0.35): void {
    this.tone('sine', freq, t, 0.003, peak, decay, out, freq * 0.55);
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    const g = ctx.createGain();
    this.env(g, t, 0.002, peak * 0.25, 0.07);
    src.connect(f).connect(g).connect(out);
    src.start(t, Math.random());
    src.stop(t + 0.12);
  }

  /** Overtone singing: a low reedy note with a narrow filter that wanders over its harmonics. */
  private throat(root: number, t: number, dur: number, peak: number, out: AudioNode): void {
    const ctx = this.ctx!;
    const f0 = midi(root);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = f0 * 3;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 22;
    const curve = [6, 8, 9, 8, 10, 12, 10, 8, 6].map((h) => f0 * h);
    bp.frequency.setValueCurveAtTime(new Float32Array(curve), t, dur);
    const bg = ctx.createGain();
    bg.gain.value = 2.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 1.2);
    g.gain.setValueAtTime(peak, t + dur - 1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.5);
    o.connect(lp).connect(g);
    o.connect(bp).connect(bg).connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + dur + 0.6);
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
