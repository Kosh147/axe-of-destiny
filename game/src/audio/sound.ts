// Effects are synthesised with the Web Audio API: short envelopes over oscillators and filtered noise.
// The music is recorded (see music.ts). When a track cannot be loaded, synthesised music takes its
// place: a composed main theme for the title, and for each people a theme of its own (mode, lead
// instrument, motif and the sound beneath) that wanders on the map and drives its drums in battle.

export type Sfx =
  | 'click' | 'march' | 'sail' | 'clash' | 'arrow' | 'hit' | 'death' | 'spell' | 'heal'
  | 'coins' | 'build' | 'horn' | 'victory' | 'defeat' | 'quest' | 'turn' | 'thunder'
  | 'war' | 'peace' | 'conquest' | 'fanfare' | 'dirge'
  | 'valkyrie' | 'freyja' | 'hel' | 'halls';

import type { PathId } from '../core/types';
import { MusicPlayer, type CueId, type Track } from './music';

export type Mood = 'none' | 'map' | 'battle' | 'title';

interface AudioSettings { music: number; sfx: number; muted: boolean }

const KEY = 'oathbound.audio';

function loadSettings(): AudioSettings {
  try {
    return { music: 0.5, sfx: 0.7, muted: false, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { music: 0.5, sfx: 0.7, muted: false };
  }
}

/** Events with music of their own, played once over the map. */
const INTERLUDES: Partial<Record<Sfx, CueId>> = {
  victory: 'victory', defeat: 'defeat', war: 'war', quest: 'quest', peace: 'feast', conquest: 'feast',
};
/** Seconds the music steps back for the longer calls. */
const DUCK: Partial<Record<Sfx, number>> = {
  horn: 2, victory: 3, defeat: 3, quest: 3, war: 3, peace: 3, conquest: 3, fanfare: 5, dirge: 5,
  valkyrie: 3, freyja: 3, hel: 3, halls: 4,
};

const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

class SoundEngine {
  settings = loadSettings();
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private musicBus!: GainNode;
  private reverb!: ConvolverNode;
  private noiseBuf!: AudioBuffer;
  private mood: Mood = 'none';
  private theme: PathId = 'aesir';
  private cue: CueId | null = null;
  private player: MusicPlayer | null = null;
  private trackBus!: GainNode;
  private duckBus!: GainNode;
  /** Whether the synthesised music is standing in for a track. */
  private synth = false;
  private moodNodes: { stop: () => void } | null = null;
  private melodyTimer: number | null = null;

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
    this.musicBus = ctx.createGain();
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(2.6, 2.2);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    this.sfxBus.connect(this.master);
    this.musicBus.connect(this.master);
    this.musicBus.connect(this.reverb);
    this.sfxBus.connect(wet).connect(this.reverb);
    this.reverb.connect(this.master);
    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.trackBus = ctx.createGain();
    this.duckBus = ctx.createGain();
    this.duckBus.connect(this.trackBus).connect(this.master);
    this.player = new MusicPlayer(ctx, this.duckBus, (on) => this.setSynth(on));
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
    this.musicBus.gain.setTargetAtTime(this.settings.music * 0.35, t, 0.3);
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
    if (INTERLUDES[name]) this.player?.playInterlude(INTERLUDES[name]);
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
        this.horn(t, [50, 57, 62], [0.35, 0.35, 1.3]);
        break;
      case 'defeat':
        this.horn(t, [50, 49, 45], [0.5, 0.5, 1.6]);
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
        // War drums gather, then two low horns answer each other.
        for (let k = 0; k < 6; k++) this.drum(t + k * 0.28, 70, 0.25 + k * 0.06, this.sfxBus, 0.4);
        this.horn(t + 1.5, [38, 45], [0.9, 1.6], this.sfxBus, 0.25);
        break;
      case 'peace':
        for (let k = 0; k < 5; k++) this.lyre(midi([62, 66, 69, 74, 78][k]), t + k * 0.16, 0.18, this.sfxBus);
        this.choir([50, 57, 66], t + 0.3, 2.2, 0.08, this.sfxBus, 'oo');
        break;
      case 'conquest':
        this.drum(t, 85, 0.45, this.sfxBus);
        this.horn(t + 0.05, [57, 62, 66, 69], [0.25, 0.25, 0.25, 1.2], this.sfxBus, 0.2);
        break;
      case 'fanfare':
        // The saga's end in triumph: the main theme's last line, grand, on horns and voices.
        this.horn(t, [62, 65, 64, 60], [0.5, 0.5, 0.5, 0.5], this.sfxBus, 0.2);
        this.horn(t + 1.9, [62, 69, 74], [0.6, 0.6, 2.6], this.sfxBus, 0.24);
        this.choir([50, 57, 62, 66], t + 1.9, 3.4, 0.12, this.sfxBus, 'ah');
        for (const b of [0, 1, 1.9, 2.5, 3.1]) this.drum(t + b, 80, 0.4, this.sfxBus, 0.5);
        break;
      case 'dirge':
        this.choir([50, 57, 62], t, 2.4, 0.1, this.sfxBus, 'oo');
        this.choir([46, 53, 62], t + 2.2, 3.2, 0.1, this.sfxBus, 'oo');
        this.horn(t + 0.3, [57, 58, 57, 53, 50], [0.8, 0.8, 0.8, 0.8, 2.4], this.sfxBus, 0.14);
        this.drum(t, 55, 0.4, this.sfxBus, 1);
        this.drum(t + 2.2, 55, 0.4, this.sfxBus, 1);
        break;
      case 'quest':
        for (let k = 0; k < 4; k++) this.lyre(midi([62, 69, 74, 77][k]), t + k * 0.12, 0.25, this.sfxBus);
        this.horn(t + 0.5, [62], [1.2]);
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

  /** A plucked lyre string: a triangle with a fast decay and a brief bright attack. */
  private lyre(freq: number, t: number, peak: number, out: AudioNode): void {
    this.tone('triangle', freq, t, 0.004, peak, 1.6, out, undefined, 2600);
    this.tone('sine', freq * 2, t, 0.002, peak * 0.3, 0.5, out);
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

  /** One note on a theme's lead instrument. */
  private voice(th: Theme, n: number, t: number, dur: number, peak: number, out: AudioNode): void {
    switch (th.lead) {
      case 'lyre': this.lyre(midi(n), t, peak, out); break;
      case 'flute': this.flute(midi(n), t, dur * 0.95, peak * 0.8, out); break;
      case 'horn': this.horn(t, [n], [dur * 1.05], out, peak * 0.7); break;
      case 'choir': this.choir([n], t, dur * 0.95, peak * 0.9, out, 'oo'); break;
    }
  }

  // ─── Music ───────────────────────────────────────────────────────────────

  /** The recorded track now heard, if any. */
  get nowPlaying(): Track | null { return this.player?.playing ?? null; }

  /** Change the music. The map music follows a Path's theme; `cue` names the music of a particular occasion. */
  setMood(mood: Mood, path?: PathId, cue?: CueId): void {
    const theme = path ?? this.theme;
    const changed = mood !== this.mood || theme !== this.theme;
    this.mood = mood;
    this.theme = theme;
    this.cue = cue ?? (mood === 'none' ? null : mood === 'map' ? `map.${theme}` : mood === 'battle' ? 'battle.field' : 'title');
    this.player?.setCue(this.cue); // or started on unlock
    if (changed && this.synth) this.startSynth();
  }

  /** The recorded music steps back for a moment, so that a call can be heard. */
  private duck(seconds: number): void {
    const t = this.ctx!.currentTime;
    const g = this.duckBus.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0.25, t, 0.08);
    g.setTargetAtTime(1, t + seconds, 0.5);
  }

  private setSynth(on: boolean): void {
    if (on === this.synth) return;
    this.synth = on;
    if (on) this.startSynth();
    else this.stopSynth();
  }

  private stopSynth(): void {
    this.moodNodes?.stop();
    this.moodNodes = null;
    if (this.melodyTimer !== null) clearTimeout(this.melodyTimer);
    this.melodyTimer = null;
  }

  private startSynth(): void {
    this.stopSynth();
    const { mood, theme } = this;
    if (mood === 'none') return;
    const th = THEMES[theme];
    if (mood === 'title') this.moodNodes = this.drone(50, 0.22, 380);
    else this.moodNodes = this.drone(th.root - (mood === 'battle' ? 12 : 0), th.drone * (mood === 'battle' ? 1.3 : 1), th.cutoff);
    if (mood === 'title') this.scheduleTitle();
    else if (mood === 'battle') this.scheduleBattle(theme);
    else this.scheduleMap(theme);
  }

  /** A Path's motif, short: heard as a chieftain's turn begins. */
  motif(path: PathId): void {
    if (!this.ctx || this.settings.muted) return;
    const th = THEMES[path];
    let t = this.ctx.currentTime + 0.05;
    const beat = 60 / th.bpm * 0.6;
    for (const [n, b] of th.motif) {
      this.voice(th, n, t, b * beat, 0.3, this.sfxBus);
      t += b * beat;
    }
    this.duck(t - this.ctx.currentTime);
    if (path === 'dvergar') this.anvil(this.ctx.currentTime + 0.05, 0.12, this.sfxBus);
    if (path === 'jotnar') this.drum(this.ctx.currentTime + 0.05, 55, 0.45, this.sfxBus, 0.8);
    if (path === 'vanir') this.bell(midi(th.motif[th.motif.length - 1][0] + 12), t, 0.1, this.sfxBus);
  }

  /** Two detuned saws and a fifth, low-passed, breathing slowly. */
  private drone(root: number, level: number, cutoff = 420): { stop: () => void } {
    const ctx = this.ctx!;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.exponentialRampToValueAtTime(level, ctx.currentTime + 4);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoG = ctx.createGain();
    lfoG.gain.value = cutoff * 0.4;
    lfo.connect(lfoG).connect(f.frequency);
    f.connect(out).connect(this.musicBus);
    const oscs = [root, root + 0.08, root + 7, root - 12].map((n) => {
      const o = ctx.createOscillator();
      o.type = n === root - 12 ? 'sine' : 'sawtooth';
      o.frequency.value = midi(n);
      const g = ctx.createGain();
      g.gain.value = n === root - 12 ? 0.5 : 0.18;
      o.connect(g).connect(f);
      o.start();
      return o;
    });
    lfo.start();
    return {
      stop: () => {
        const t = ctx.currentTime;
        out.gain.cancelScheduledValues(t);
        out.gain.setValueAtTime(out.gain.value, t);
        out.gain.exponentialRampToValueAtTime(0.0001, t + 2);
        for (const o of [...oscs, lfo]) o.stop(t + 2.1);
      },
    };
  }

  /** The main theme, the same every time: lyre first, then horn and voices, over drum and drone. */
  private scheduleTitle(): void {
    const ctx = this.ctx!;
    const beat = 60 / 70;
    let pass = 0;
    const play = () => {
      if (this.mood !== 'title' || !this.ctx) return;
      const t0 = ctx.currentTime + 0.2;
      let t = t0;
      const grand = pass % 2 === 1;
      TITLE_THEME.forEach(([n, b], i) => {
        if (grand) {
          this.horn(t, [n], [b * beat * 1.02], this.musicBus, 0.13);
          this.lyre(midi(n), t, 0.08, this.musicBus);
        } else this.lyre(midi(n), t, 0.17, this.musicBus);
        if (i === 0 || (i > 0 && b >= 2)) this.lyre(midi(n - 12), t, 0.08, this.musicBus);
        t += b * beat;
      });
      // Chords under the tune, one per four-beat bar.
      TITLE_CHORDS.forEach((ch, bar) => {
        const tb = t0 + bar * 4 * beat;
        if (grand) this.choir(ch, tb, 4 * beat, 0.09, this.musicBus, 'ah');
        else this.choir(ch, tb, 4 * beat, 0.05, this.musicBus, 'mm');
        this.drum(tb, 80, grand ? 0.35 : 0.22, this.musicBus, 0.5);
        if (grand) this.drum(tb + 2.5 * beat, 80, 0.15, this.musicBus, 0.3);
      });
      pass++;
      this.melodyTimer = window.setTimeout(play, (t - t0 + 4) * 1000);
    };
    this.melodyTimer = window.setTimeout(play, 1200);
  }

  /** A Path's map music: its motif now and then, wandering phrases in its mode, its own colour beneath. */
  private scheduleMap(path: PathId): void {
    const ctx = this.ctx!;
    const th = THEMES[path];
    const beat = 60 / th.bpm;
    let pos = Math.floor(th.scale.length / 2);
    let count = 0;
    const phrase = () => {
      if (this.mood !== 'map' || this.theme !== path || !this.ctx) return;
      const t0 = ctx.currentTime + 0.1;
      let t = t0;
      if (count % 3 === 0) {
        for (const [n, b] of th.motif) { this.voice(th, n, t, b * beat, 0.16, this.musicBus); t += b * beat; }
        t += beat;
      }
      const notes = 4 + Math.floor(Math.random() * 5);
      for (let k = 0; k < notes; k++) {
        pos = Math.max(0, Math.min(th.scale.length - 1, pos + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)]));
        const n = th.scale[pos];
        const b = [1, 1, 1.5, 2, 3][Math.floor(Math.random() * 5)];
        this.voice(th, n, t, b * beat, 0.14, this.musicBus);
        t += b * beat;
      }
      this.voice(th, th.root + 12 + th.home, t, 3 * beat, 0.12, this.musicBus);
      t += 3 * beat;
      this.colour(path, t0, t, beat, count);
      count++;
      this.melodyTimer = window.setTimeout(phrase, (t - t0 + 3 + Math.random() * 6) * 1000);
    };
    this.melodyTimer = window.setTimeout(phrase, 2500);
  }

  /** What sounds beneath a Path's melody. */
  private colour(path: PathId, t0: number, t1: number, beat: number, count: number): void {
    const out = this.musicBus;
    const th = THEMES[path];
    switch (path) {
      case 'aesir':
        // A heartbeat on the frame drum, and a far horn every other phrase.
        this.drum(t0, 85, 0.22, out);
        this.drum(t0 + beat * 0.75, 85, 0.12, out);
        if (count % 2) this.horn(t1 - beat * 2, [th.root + 12, th.root + 19], [beat * 1.5, beat * 2.5], out, 0.06);
        break;
      case 'vanir':
        // Bells like light on water; no drums in Vanaheim.
        for (let k = 0; k < 4; k++) {
          const n = th.scale[Math.floor(Math.random() * th.scale.length)] + 12;
          this.bell(midi(n), t0 + Math.random() * (t1 - t0), 0.05, out);
        }
        this.choir([th.root + 12, th.root + 19], t0, t1 - t0, 0.035, out, 'oo');
        break;
      case 'jotnar':
        // The great drum, slow as a glacier, and a giant singing in his throat.
        for (let tb = t0; tb < t1; tb += beat * 4) this.drum(tb, 50, 0.4, out, 0.9);
        if (count % 2 === 0) this.throat(th.root, t0, Math.max(4, t1 - t0), 0.07, out);
        break;
      case 'dvergar':
        // The forge: hammer, hammer-hammer, under a low hum of voices.
        for (let tb = t0, k = 0; tb < t1; tb += beat, k++)
          if (k % 4 !== 3) this.anvil(tb, k % 4 === 0 ? 0.07 : 0.035, out, k % 4 === 0 ? 1 : 1.06);
        this.choir([th.root, th.root + 7], t0, t1 - t0, 0.06, out, 'mm');
        break;
    }
  }

  /** Battle: each people fights to its own drums. */
  private scheduleBattle(path: PathId): void {
    const ctx = this.ctx!;
    const th = THEMES[path];
    let count = 0;
    const phrase = () => {
      if (this.mood !== 'battle' || this.theme !== path || !this.ctx) return;
      const t0 = ctx.currentTime + 0.1;
      const out = this.musicBus;
      let len = 6;
      switch (path) {
        case 'aesir':
          for (let bar = 0; bar < 2; bar++)
            for (const [beat, amp] of [[0, 0.5], [0.75, 0.25], [1.5, 0.35], [2.25, 0.2]] as const)
              this.drum(t0 + bar * 3 + beat, 90, amp, out);
          if (count % 2) this.horn(t0 + 1, [50, 57, 62], [0.6, 0.6, 1.4], out, 0.12);
          break;
        case 'vanir':
          // Quick and light, like hooves: a lilting six.
          for (let k = 0; k < 24; k++) if (k % 6 !== 4) this.drum(t0 + k * 0.22, 140, k % 6 === 0 ? 0.42 : 0.18, out, 0.18);
          len = 24 * 0.22;
          if (count % 2) th.motif.forEach(([n], i) => this.flute(midi(n + 12), t0 + 1 + i * 0.22, 0.24, 0.16, out));
          break;
        case 'jotnar':
          for (const [b, amp] of [[0, 0.5], [1.6, 0.35], [3.2, 0.5], [4, 0.3], [4.8, 0.35]] as const) this.drum(t0 + b, 48, amp, out, 1);
          len = 6.4;
          if (count % 2) this.horn(t0 + 0.4, [40, 41, 40], [1.2, 0.8, 2.6], out, 0.14);
          else this.throat(th.root, t0, 5.5, 0.08, out);
          break;
        case 'dvergar':
          for (let k = 0; k < 16; k++) {
            if (k % 4 === 0) this.drum(t0 + k * 0.375, 75, 0.45, out);
            if (k % 2 === 1) this.anvil(t0 + k * 0.375, 0.06, out, k % 4 === 1 ? 1 : 1.12);
          }
          if (count % 2) this.choir([57, 64], t0, 3, 0.1, out, 'ah');
          else this.choir([55, 62], t0 + 3, 3, 0.1, out, 'ah');
          break;
      }
      count++;
      this.melodyTimer = window.setTimeout(phrase, len * 1000);
    };
    this.melodyTimer = window.setTimeout(phrase, 600);
  }
}

/** How each people's music is made. MIDI note numbers; motif notes are [note, beats]. */
interface Theme {
  root: number;
  drone: number;
  cutoff: number;
  bpm: number;
  lead: 'lyre' | 'flute' | 'horn' | 'choir';
  scale: number[];
  /** Where phrases come home to, in semitones above the root's octave. */
  home: number;
  motif: [number, number][];
}

const THEMES: Record<PathId, Theme> = {
  // Men of Asgard: D dorian on the lyre, the horn of the hall, a steady heart.
  aesir: { root: 50, drone: 0.3, cutoff: 420, bpm: 84, lead: 'lyre', home: 0,
    scale: [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79],
    motif: [[62, 1], [69, 1], [67, 0.5], [69, 0.5], [74, 2]] },
  // Elves of Vanaheim: G lydian, flutes and bells, sea and summer fields.
  vanir: { root: 55, drone: 0.16, cutoff: 300, bpm: 96, lead: 'flute', home: 12,
    scale: [67, 69, 71, 73, 74, 76, 78, 79, 81, 83, 86],
    motif: [[74, 0.5], [76, 0.5], [79, 1], [78, 0.5], [76, 0.5], [74, 2]] },
  // Giants of frost and fire: E phrygian in the depths, slow, with a tritone's chill.
  jotnar: { root: 40, drone: 0.3, cutoff: 260, bpm: 54, lead: 'horn', home: 0,
    scale: [52, 53, 55, 57, 58, 59, 60, 62, 64],
    motif: [[52, 1], [53, 1], [52, 1], [58, 2], [52, 2]] },
  // Dwarves under the mountain: A aeolian in close voices, to the rhythm of the forge.
  dvergar: { root: 45, drone: 0.3, cutoff: 340, bpm: 72, lead: 'choir', home: 0,
    scale: [57, 59, 60, 62, 64, 65, 67, 69, 72],
    motif: [[57, 1], [60, 1], [59, 0.5], [57, 0.5], [64, 2]] },
};

/** "The Axe of Destiny": the main theme, D minor, 32 beats. */
const TITLE_THEME: [number, number][] = [
  [57, 1], [62, 1], [64, 1], [65, 1],   [64, 1.5], [62, 0.5], [60, 2],
  [65, 1], [67, 1], [69, 1], [72, 1],   [69, 3], [67, 1],
  [74, 1.5], [72, 0.5], [69, 1], [67, 1], [65, 1], [67, 1], [64, 2],
  [62, 1], [65, 1], [64, 1], [60, 1],   [62, 4],
];
const TITLE_CHORDS: number[][] = [[50, 57, 62], [48, 55, 64], [53, 60, 65], [45, 57, 64], [50, 57, 65], [48, 55, 64], [46, 53, 62], [50, 57, 62]];

export const sound = new SoundEngine();
