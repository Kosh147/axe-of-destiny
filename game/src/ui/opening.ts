// The opening film and the painted title screen: Northern paintings of the nineteenth century, all in the
// public domain (docs/paintings/README.md), slowly moving under weather drawn live on a canvas.
// The film is cut to its music, Gjallar: the storm breaks on the first drum, Thor strikes on the swell.

import { moddable } from '../core/mods';

const files = import.meta.glob<string>('../assets/opening/*.webp', { query: '?url', import: 'default', eager: true });
export type Painting = 'aurora' | 'pyre' | 'storm' | 'thor' | 'hunt' | 'helm' | 'valkyrie' | 'cape';
export const paintingUrl = (p: string): string => files[`../assets/opening/${p}.webp`];

/** Named in the Picture credits. */
export const PAINTINGS: Record<string, { title: string; by: string; year: number }> = {
  aurora: { title: 'Aurora Borealis', by: 'Frederic Edwin Church', year: 1865 },
  pyre: { title: 'The Funeral of a Viking', by: 'Frank Dicksee', year: 1893 },
  storm: { title: 'Nattlig marin', by: 'Marcus Larson', year: 0 },
  thor: { title: 'Tor’s Fight with the Giants', by: 'Mårten Eskil Winge', year: 1872 },
  hunt: { title: 'Åsgårdsreien', by: 'Peter Nicolai Arbo', year: 1872 },
  helm: { title: 'Leiv Eiriksson oppdager Amerika', by: 'Christian Krohg', year: 1893 },
  valkyrie: { title: 'Valkyrjen', by: 'Peter Nicolai Arbo', year: 1869 },
  cape: { title: 'From North Cape', by: 'Peder Balke', year: 0 },
  // The Slavic tale.
  bogatyrs: { title: 'Bogatyrs', by: 'Viktor Vasnetsov', year: 1898 },
  gamayun: { title: 'Gamayun, the Prophetic Bird', by: 'Viktor Vasnetsov', year: 1898 },
  igor: { title: 'After Prince Igor’s Battle with the Polovtsy', by: 'Viktor Vasnetsov', year: 1880 },
  wave: { title: 'The Ninth Wave', by: 'Ivan Aivazovsky', year: 1850 },
  zmey: { title: 'Dobrynya Nikitich’s Fight with the Seven-headed Zmey Gorynych', by: 'Viktor Vasnetsov', year: 1918 },
  greywolf: { title: 'Ivan Tsarevich on the Grey Wolf', by: 'Viktor Vasnetsov', year: 1889 },
  sirin: { title: 'Sirin and Alkonost', by: 'Viktor Vasnetsov', year: 1896 },
  carpet: { title: 'The Flying Carpet', by: 'Viktor Vasnetsov', year: 1880 },
  // The Tale of Arna.
  sierra: { title: 'Among the Sierra Nevada, California', by: 'Albert Bierstadt', year: 1868 },
  desolation: { title: 'The Course of Empire: Desolation', by: 'Thomas Cole', year: 1836 },
  rockies: { title: 'A Storm in the Rocky Mountains, Mt. Rosalie', by: 'Albert Bierstadt', year: 1866 },
  vesuvius: { title: 'Vesuvius from Portici', by: 'Joseph Wright of Derby', year: 1776 },
  pandemonium: { title: 'Pandemonium', by: 'John Martin', year: 1841 },
  departure: { title: 'The Departure', by: 'Thomas Cole', year: 1837 },
  bard: { title: 'The Bard', by: 'John Martin', year: 1817 },
  goblet: { title: 'The Titan’s Goblet', by: 'Thomas Cole', year: 1833 },
  // The Matter of Britain.
  highlands: { title: 'Scottish Highlands', by: 'Gustave Doré', year: 1875 },
  avalon: { title: 'The Last Sleep of Arthur in Avalon', by: 'Edward Burne-Jones', year: 1898 },
  tantallon: { title: 'A View of Tantallon Castle', by: 'Alexander Nasmyth', year: 1816 },
  stonehenge: { title: 'Stonehenge', by: 'John Constable', year: 1835 },
  riders: { title: 'The Riders of the Sidhe', by: 'John Duncan', year: 1911 },
  lastbard: { title: 'The Bard', by: 'Thomas Jones', year: 1774 },
  excalibur: { title: 'The Taking of Excalibur', by: 'John Duncan', year: 1897 },
  monarch: { title: 'The Monarch of the Glen', by: 'Edwin Landseer', year: 1851 },
};

type Weather = 'snow' | 'embers' | 'rain';
/** Where the camera looks: x and y from 0 (left, top) to 1, and how close. */
type View = [x: number, y: number, zoom: number];

export interface Shot {
  /** A picture's file name. */
  painting: string;
  at: number;
  from: View;
  to: View;
  weather: Weather;
  /** Seconds to blend in from the shot before; 0 is a hard cut with a flash of lightning. */
  blend: number;
}
/** What a modification may change in the film: the picture and the camera of each shot, and every word. */
export const FILM = moddable('film', {
  shots: {} as Partial<Record<Painting, Partial<Omit<Shot, 'at' | 'blend'>>>>,
  /** Behind the menus, once this game is chosen. */
  backdrop: 'hunt' as string,
  /** What of the backdrop must stay in sight on any screen, as CSS puts it. */
  backdropAt: '60% 40%',
  title: 'the saga begins',
  /** Read to those who cannot see the pictures. */
  aria: 'The saga is told over paintings of the old North',
  year: 'It is the year {year}. The longships are tarred, the oars are new, and the gods are watching.',
  dream: 'In the halls of the North four chieftains drink to the same dream: that skalds will sing of them when the world is burnt and born again.',
  thunder: 'Then thunder rolls over the mountains, and the gods ride out to see who is worthy.',
  oath: '{name} of the {people}, {path}, has sworn an oath at the high seat. “{motto}”',
  quest: 'Raid, trade, build and bargain. Win the favour of the gods, one quest at a time, and you may yet be named the Chosen of the Gods.',
  /** Before the names of the narrator’s recordings. */
  voice: '',
  /** The ring of letters about the axe. */
  letters: 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ',
});

/** What is told: the words to show, and the narrator's recording of them. */
export interface Told { text: string; line: string }
export interface Caption extends Told { at: number; until: number }

/** The moments in the music: the first drum, and the swell. */
const DRUM = 10.5, SWELL = 14.3;
/** An oath takes this long to read aloud. */
const OATH = 13;
/** The black bars above and below, as a part of the height (--bar in style.css). */
const BAR = 0.075;

/** The film's plan. One oath per human chieftain, so its length depends on how many there are. */
export function storyboard(text: { year: Told; dream: Told; thunder: Told; oaths: Told[]; quest: Told }): { shots: Shot[]; captions: Caption[]; title: number } {
  const helm = 28.6;
  const ride = helm + Math.max(1, text.oaths.length) * OATH + 0.8;
  const title = ride + 11.4;
  const shots: (Omit<Shot, 'painting'> & { painting: Painting })[] = [
      { painting: 'aurora', at: 0, from: [0.35, 0.75, 1.3], to: [0.45, 0.3, 1.08], weather: 'snow', blend: 2.5 },
      { painting: 'pyre', at: 5.2, from: [0.15, 0.5, 1.12], to: [0.75, 0.6, 1.3], weather: 'embers', blend: 1.6 },
      { painting: 'storm', at: DRUM, from: [0.5, 0.75, 1.35], to: [0.4, 0.4, 1.1], weather: 'rain', blend: 0 },
      { painting: 'thor', at: SWELL, from: [0.45, 0, 1.12], to: [0.45, 0.16, 1.0], weather: 'embers', blend: 0 },
      { painting: 'hunt', at: 20.8, from: [0.95, 0.25, 1.35], to: [0.35, 0.4, 1.1], weather: 'embers', blend: 1.4 },
      { painting: 'helm', at: helm, from: [0.2, 0.5, 1.25], to: [0.8, 0.35, 1.1], weather: 'snow', blend: 1.4 },
      { painting: 'valkyrie', at: ride, from: [0.5, 0.08, 1.2], to: [0.5, 0.2, 1.0], weather: 'snow', blend: 1.4 },
      { painting: 'cape', at: title, from: [0.5, 0.9, 1.25], to: [0.5, 0.12, 1.02], weather: 'embers', blend: 2 },
  ];
  return {
    shots: shots.map((s): Shot => ({ ...s, ...FILM.shots[s.painting] })),
    captions: [
      { ...text.year, at: 0.9, until: 9.8 },
      { ...text.dream, at: DRUM + 0.2, until: 21 },
      { ...text.thunder, at: 21.3, until: helm - 0.4 },
      ...text.oaths.map((o, i) => ({ ...o, at: helm + 0.5 + i * OATH, until: helm + 0.3 + (i + 1) * OATH })),
      { ...text.quest, at: ride + 0.6, until: title + 0.2 },
    ],
    title: title + 2.2,
  };
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, t: number) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Snow, sparks and rain over a painting. */
class Sky {
  private ctx: CanvasRenderingContext2D;
  private bits = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), v: 0.4 + Math.random() * 0.9, p: Math.random() * 6.3, s: 0.6 + Math.random() * 1.8 }));
  constructor(private canvas: HTMLCanvasElement) { this.ctx = canvas.getContext('2d')!; }

  /** Clear the canvas, sized to its box; gives the context back for more drawing. */
  begin(): { c: CanvasRenderingContext2D; w: number; h: number } {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.ctx.clearRect(0, 0, w, h);
    return { c: this.ctx, w, h };
  }

  fall(kind: Weather, t: number, a: number, w: number, h: number): void {
    if (a <= 0.01) return;
    const c = this.ctx;
    c.save();
    if (kind === 'rain') {
      c.strokeStyle = `rgba(200,212,230,${0.3 * a})`;
      c.beginPath();
      for (const b of this.bits) {
        const y = ((b.y + t * 1.6 * b.v) % 1.1) * h, x = (((b.x - t * 0.35 * b.v) % 1.2 + 1.2) % 1.2) * w;
        c.moveTo(x, y - 20); c.lineTo(x - 6 * b.v, y + 6 * b.s);
      }
      c.stroke();
    } else if (kind === 'snow') {
      c.fillStyle = `rgba(255,255,255,${0.6 * a})`;
      for (const b of this.bits) {
        const y = ((b.y + t * 0.05 * b.v) % 1) * h, x = (((b.x + t * 0.02 + Math.sin(t * 0.5 + b.p) * 0.012) % 1 + 1) % 1) * w;
        c.beginPath(); c.arc(x, y, b.s, 0, Math.PI * 2); c.fill();
      }
    } else {
      c.globalCompositeOperation = 'lighter';
      for (const b of this.bits.slice(0, 90)) {
        const up = (b.y + t * 0.07 * b.v) % 1, x = (b.x + Math.sin(t * 0.7 + b.p) * 0.015 + up * 0.05) * w, y = (1 - up) * h;
        const glow = a * (1 - up) * (0.55 + 0.45 * Math.sin(t * 5 + b.p));
        c.fillStyle = `rgba(255,${120 + 80 * b.v},60,${Math.max(0, glow)})`;
        c.beginPath(); c.arc(x, y, b.s, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }
}

interface OpeningOptions {
  plan: ReturnType<typeof storyboard>;
  /** How far the film's music has played, or null while it cannot be heard. */
  music: () => number | null;
  onThunder: () => void;
  onTitle?: () => void;
  /** A new caption is up, or none (also when the film is left): the narrator's cue. */
  onCaption: (c: Caption | null) => void;
}

/** Start the film inside `root`. A click or the right arrow goes on to the next thing told. */
export function playOpening(root: HTMLElement, o: OpeningOptions): void {
  const { shots, captions, title } = o.plan;
  const calm = still();
  const stage = root.querySelector<HTMLElement>('.op-shots')!, line = root.querySelector<HTMLElement>('.op-line')!;
  const sky = new Sky(root.querySelector<HTMLCanvasElement>('.op-sky')!);
  const imgs = shots.map((s) => {
    const el = new Image();
    el.src = paintingUrl(s.painting);
    el.alt = '';
    el.style.opacity = '0';
    void el.decode().catch(() => {});
    stage.appendChild(el);
    return el;
  });
  let t = 0, last = 0, waited = 0, skipped = false, shown: Caption | undefined, titled = false;
  const struck = new Set<Shot>();

  // On to the next thing told, so that the narrator is never cut in half by the pictures.
  const next = () => {
    const to = [...captions.map((c) => c.at), title].find((at) => at > t + 0.3);
    if (to === undefined) return;
    skipped = true;
    o.onCaption(null);
    t = to;
  };
  const key = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') next(); };
  root.addEventListener('click', next);
  window.addEventListener('keydown', key);

  const frame = (now: number) => {
    if (!root.isConnected) { window.removeEventListener('keydown', key); o.onCaption(null); return; }
    const dt = Math.min(0.1, last ? (now - last) / 1000 : 0);
    last = now;
    const m = skipped ? null : o.music();
    // Hold the dark for a moment until the first picture and the music are there; then keep step with the music.
    if (t === 0 && !skipped && waited < 2.5 && (m === null || !imgs[0].complete)) waited += dt;
    else t += dt * (m === null || m > 40 ? 1 : m > t + 0.12 ? 1.6 : m < t - 0.12 ? 0.5 : 1);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  function draw(): void {
    const { c, w, h } = sky.begin();
    let flash = 0, shake = 0;
    const i = shots.reduce((k, s, j) => (t >= s.at ? j : k), 0);
    shots.forEach((s, j) => {
      const el = imgs[j], end = shots[j + 1] ? shots[j + 1].at + shots[j + 1].blend : Infinity;
      const a = t < s.at || t > end || !el.complete || !el.naturalWidth ? 0 : s.blend ? smooth(s.at, s.at + s.blend, t) : 1;
      el.style.opacity = String(a);
      if (a <= 0) return;
      const age = t - s.at;
      if (!s.blend) {
        if (!struck.has(s)) { struck.add(s); if (age < 0.6) o.onThunder(); }
        if (!calm && age < 0.7) { flash = Math.max(flash, Math.exp(-age * 6)); shake = Math.sin(age * 80) * 9 * (1 - age / 0.7); }
      }
      const span = Number.isFinite(end) ? end - s.at : 14;
      const raw = clamp(age / span), k = calm ? 0.6 : Number.isFinite(end) ? raw : 1 - (1 - raw) ** 2;
      const [x, y, z] = [0, 1, 2].map((n) => lerp(s.from[n], s.to[n], k));
      const top = h * BAR, high = h - 2 * top;
      const scale = Math.max(w / el.naturalWidth, high / el.naturalHeight) * z;
      el.style.transform = `translate(${-(el.naturalWidth * scale - w) * x}px, ${top - (el.naturalHeight * scale - high) * y + shake}px) scale(${scale})`;
      if (j === i) sky.fall(s.weather, t, Math.min(1, age / 1.5), w, h);
      else sky.fall(s.weather, t, clamp(1 - (t - shots[j + 1].at) / 1.2), w, h);
    });
    if (flash > 0.02) { c.fillStyle = `rgba(236,240,255,${flash * 0.8})`; c.fillRect(0, 0, w, h); }
    const glory = smooth(title - 1.4, title + 1.6, t);
    if (glory > 0) axe(c, w / 2, h * 0.3, Math.min(w, h * 1.4) / 640, calm ? 0 : t, glory);
    if (!titled && t >= title) { titled = true; root.classList.add('titled'); o.onTitle?.(); }

    const cap = captions.find((q) => t >= q.at && t < q.until);
    if (cap !== shown) {
      shown = cap;
      if (cap) o.onCaption(cap);
      line.classList.remove('on');
      if (cap) { line.textContent = cap.text; void line.offsetWidth; line.classList.add('on'); }
    }
  }
}

/** The Axe of Destiny burning in the sky, a ring of runes about it. */
function axe(c: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, a: number): void {
  c.save();
  c.translate(x, y + Math.sin(t * 0.8) * 4 * s);
  c.scale(s, s);
  c.globalCompositeOperation = 'lighter';
  const halo = c.createRadialGradient(0, 0, 4, 0, 0, 190);
  halo.addColorStop(0, `rgba(255,225,150,${0.55 * a})`); halo.addColorStop(0.35, `rgba(255,170,80,${0.2 * a})`); halo.addColorStop(1, 'rgba(255,130,60,0)');
  c.fillStyle = halo;
  c.fillRect(-190, -190, 380, 380);
  c.globalCompositeOperation = 'source-over';
  c.save();
  c.rotate(t * 0.06);
  c.font = '13px serif'; c.textAlign = 'center';
  c.fillStyle = `rgba(255,232,176,${0.75 * a})`;
  const runes = [...FILM.letters];
  for (const letter of runes) { c.fillText(letter, 0, -92); c.rotate((Math.PI * 2) / runes.length); }
  c.restore();
  c.rotate(0.28);
  c.globalAlpha = a;
  c.shadowColor = '#ffb84a'; c.shadowBlur = 26;
  // Haft, bound with leather.
  const hg = c.createLinearGradient(-4, 0, 4, 0);
  hg.addColorStop(0, '#8a5a1e'); hg.addColorStop(0.5, '#ffe0a0'); hg.addColorStop(1, '#8a5a1e');
  c.fillStyle = hg;
  c.beginPath(); c.roundRect(-3.2, -62, 6.4, 138, 3); c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = 'rgba(80,44,10,0.8)'; c.lineWidth = 1.2;
  for (let q = 44; q < 72; q += 4.5) { c.beginPath(); c.moveTo(-3.2, q); c.lineTo(3.2, q + 3); c.stroke(); }
  // Bearded blade, its bright edge, and a rune.
  c.shadowColor = '#ffcf6a'; c.shadowBlur = 30;
  const bg = c.createLinearGradient(0, -60, 54, 12);
  bg.addColorStop(0, '#fff6d8'); bg.addColorStop(0.55, '#ffd27a'); bg.addColorStop(1, '#c97a24');
  c.fillStyle = bg;
  c.beginPath();
  c.moveTo(2, -57); c.lineTo(12, -57); c.quadraticCurveTo(29, -61, 44, -73);
  c.quadraticCurveTo(58, -36, 48, 5); c.quadraticCurveTo(34, -7, 19, -17); c.quadraticCurveTo(12, -22, 12, -34);
  c.lineTo(2, -34); c.closePath(); c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = '#fffbe8'; c.lineWidth = 1.7;
  c.beginPath(); c.moveTo(44, -73); c.quadraticCurveTo(58, -36, 48, 5); c.stroke();
  c.strokeStyle = 'rgba(130,64,10,0.8)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(27, -49); c.lineTo(27, -27); c.moveTo(27, -44); c.lineTo(34, -51); c.moveTo(27, -37); c.lineTo(34, -44); c.stroke();
  c.fillStyle = '#ffe0a0';
  c.beginPath(); c.moveTo(-2, -57); c.lineTo(-12, -49); c.lineTo(-2, -41); c.closePath(); c.fill();
  c.restore();
}

/** The title screen's backdrop: the Wild Hunt rides through the night, sparks rising from below. */
export const titleScene = (): string =>
  `<div class="title-scene" aria-hidden="true"><img src="${paintingUrl(FILM.backdrop)}" alt=""><canvas></canvas></div>`;

/** Let the sparks rise for as long as the backdrop is to be seen. */
export function wakeTitleScene(scene: HTMLElement): void {
  if (scene.dataset.awake || still()) return;
  scene.dataset.awake = '1';
  const sky = new Sky(scene.querySelector('canvas')!);
  const frame = (now: number) => {
    if (!scene.isConnected || !scene.offsetParent) { delete scene.dataset.awake; return; }
    const { w, h } = sky.begin();
    sky.fall('embers', now / 1000, 0.9, w, h);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** The picture behind the menus belongs to the game that is being looked at. */
export function setTitleScene(img: HTMLImageElement): void {
  const url = paintingUrl(FILM.backdrop);
  if (img.getAttribute('src') !== url) img.src = url;
  img.style.objectPosition = FILM.backdropAt;
}
