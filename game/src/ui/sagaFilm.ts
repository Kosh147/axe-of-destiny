// The saga's opening film: a short cinematic drawn live on a canvas, no video files.
// Night and the northern lights over a fjord; dawn, and the four chieftains' longships row out;
// Thor's storm breaks over them; the clouds part and the Axe of Destiny burns in the sky.
// The timeline runs about 21 seconds and then holds on the last scene, still alive.

import { translate as tr } from '../i18n/i18n';

const W = 640, H = 300, SEA = 206;
/** The sun and the axe stand right of centre; the title fills the sky on the left. */
const SUN_X = W * 0.74, TITLE_X = W * 0.31;

type RGB = [number, number, number];
const rgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, t: number) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Seeded noise so every showing of the film is the same film. */
function seeded(seed: number) {
  let x = seed >>> 0 || 1;
  return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; };
}

// Sky keyframes: [time, top, middle, horizon]
const SKY: [number, string, string, string][] = [
  [0, '#03050f', '#0d1430', '#1f2442'],
  [4.5, '#03050f', '#0f1834', '#262a4a'],
  [8, '#1a1d44', '#7a3450', '#f39a52'],
  [10, '#2a3060', '#b8564a', '#ffc072'],
  [11.5, '#11141c', '#262c38', '#3c4350'],
  [14.8, '#11141c', '#262c38', '#3c4350'],
  [17, '#1c2a58', '#b55a3c', '#ffd27a'],
  [30, '#1c2a58', '#b55a3c', '#ffd27a'],
];

function skyAt(t: number): [RGB, RGB, RGB] {
  let i = 0;
  while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++;
  const [t0, ...a] = SKY[i], [t1, ...b] = SKY[i + 1];
  const k = smooth(t0, t1, t);
  return [0, 1, 2].map((j) => mix(rgb(a[j]), rgb(b[j]), k)) as [RGB, RGB, RGB];
}

function ridge(base: number, amp: number, seed: number, step: number): [number, number][] {
  const rr = seeded(seed);
  const pts: [number, number][] = [];
  let y = base;
  for (let x = -60; x <= W + 60; x += step) {
    y = clamp(y + (rr() - 0.5) * amp, base - amp * 1.6, base + amp * 0.4);
    pts.push([x, y - (rr() < 0.18 ? amp * 0.9 * rr() : 0)]);
  }
  return pts;
}
const RIDGES = [ridge(150, 34, 7, 26), ridge(170, 26, 11, 22), ridge(190, 20, 19, 18)];

interface FilmOptions {
  /** Sail colours of the chieftains, the player's first. */
  colors: number[];
  /** Called once per thunderclap, for sound. */
  onThunder?: () => void;
}

export function playSagaFilm(canvas: HTMLCanvasElement, opts: FilmOptions): () => void {
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const r = seeded(793);
  const stars = Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * SEA * 0.9, s: r() * 1.3 + 0.3, p: r() * 6 }));
  const rain = Array.from({ length: 160 }, () => ({ x: r() * W * 1.4, y: r() * H, v: 0.7 + r() * 0.6 }));
  const embers = Array.from({ length: 50 }, () => ({ x: r() * W, y: r() * H, v: 0.3 + r() * 0.7, p: r() * 6 }));
  const clouds = Array.from({ length: 16 }, (_, i) => ({ x: (i / 16) * W * 1.3 - 60, y: 10 + r() * 70, w: 90 + r() * 120, h: 26 + r() * 22, v: 4 + r() * 8 }));
  const bolts = [12.1, 13.5, 14.3].map((at, i) => ({ at, path: boltPath(seeded(40 + i), 160 + i * 170, 40) }));
  const sails = opts.colors.map((c) => `#${c.toString(16).padStart(6, '0')}`);
  const fired = new Set<number>();
  let raf = 0, start = 0;

  const frame = (now: number) => {
    if (!canvas.isConnected) return;
    if (!start) start = now;
    const t = (now - start) / 1000;
    draw(t);
    for (const b of bolts) if (t >= b.at && !fired.has(b.at)) { fired.add(b.at); opts.onThunder?.(); }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);

  function draw(t: number): void {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const [top, mid, hor] = skyAt(t);
    const night = 1 - smooth(5, 8.5, t);
    const storm = smooth(10, 11.5, t) * (1 - smooth(14.8, 16.8, t));
    const glory = smooth(15.5, 18, t);
    const light = clamp(smooth(5, 10, t) * (1 - storm * 0.75) + glory * 0.3);
    // Slow push-in, like a camera on a crane.
    const zoom = 1 + smooth(0, 21, t) * 0.08;
    ctx.save();
    ctx.translate(W / 2, H * 0.6);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H * 0.6 + shakeAt(t));

    // Sky
    const g = ctx.createLinearGradient(0, 0, 0, SEA);
    g.addColorStop(0, css(top)); g.addColorStop(0.62, css(mid)); g.addColorStop(1, css(hor));
    ctx.fillStyle = g;
    ctx.fillRect(-40, -40, W + 80, SEA + 40);

    // Stars and the northern lights, fading with the dawn
    if (night > 0.01) {
      for (const s of stars) {
        ctx.fillStyle = `rgba(255,255,255,${night * (0.45 + 0.4 * Math.sin(t * 2 + s.p))})`;
        ctx.fillRect(s.x, s.y, s.s, s.s);
      }
      aurora(t, night);
      moon(night);
    }

    // The sun: rises at dawn, hides in the storm, returns blazing
    const sunY = lerp(SEA + 30, 132, smooth(5.5, 10.5, t)) - glory * 18;
    const sunA = smooth(5.5, 7.5, t) * (1 - storm * 0.85);
    if (sunA > 0.01) sun(SUN_X, sunY, sunA, t, glory);

    mountains(t, light, night);
    sea(t, light, sunA, night);

    // Storm clouds roll in and part again
    if (storm > 0.01 || t < 17.5) stormClouds(t, storm);

    // Ravens: Huginn and Muninn cross the sky at dawn
    ravens(t);

    // The fleet
    fleet(t, light);

    // Lightning and rain
    for (const b of bolts) {
      const age = t - b.at;
      if (age >= 0 && age < 0.45) bolt(b.path, age);
    }
    if (storm > 0.05) rainfall(t, storm);

    // The Axe of Destiny burns in the parted clouds
    if (glory > 0.01) axeInSky(t, glory);

    ctx.restore();

    // Flash of the lightning over everything
    let flash = 0;
    for (const b of bolts) { const age = t - b.at; if (age >= 0 && age < 0.6) flash = Math.max(flash, (age < 0.08 ? 1 : Math.exp(-(age - 0.08) * 9)) * (age > 0.12 && age < 0.18 ? 0.4 : 1)); }
    if (flash > 0) { ctx.fillStyle = `rgba(235,240,255,${flash * 0.55})`; ctx.fillRect(0, 0, W, H); }

    // Embers drift up in the final scene
    if (glory > 0.01) for (const e of embers) {
      const y = (e.y - t * 18 * e.v) % H; const yy = y < 0 ? y + H : y;
      ctx.fillStyle = `rgba(255,${170 + 60 * Math.sin(t * 3 + e.p)},90,${glory * 0.6 * (yy / H)})`;
      ctx.fillRect(e.x + Math.sin(t + e.p) * 6, yy, 1.6, 1.6);
    }

    title(t);
    cinema(t);
  }

  function shakeAt(t: number): number {
    let s = 0;
    for (const b of bolts) { const age = t - b.at; if (age > 0 && age < 0.5) s += Math.sin(age * 90) * 3 * (1 - age / 0.5); }
    return s;
  }

  function aurora(t: number, a: number): void {
    const bands: [string, string, number, number][] = [['#4dff9a', '#7a5cff', 40, 0], ['#3de0c0', '#c45cff', 66, 2], ['#9cff6a', '#4d8bff', 92, 4]];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [c1, c2, base, ph] of bands) {
      for (let x = -10; x < W + 10; x += 3) {
        const y = base + Math.sin(x * 0.012 + t * 0.6 + ph) * 16 + Math.sin(x * 0.031 - t * 0.9 + ph) * 7;
        const len = 40 + 30 * Math.sin(x * 0.02 + t * 0.4 + ph);
        const k = 0.5 + 0.5 * Math.sin(x * 0.008 + t * 0.3 + ph);
        const gr = ctx.createLinearGradient(0, y - len, 0, y + 8);
        gr.addColorStop(0, 'rgba(0,0,0,0)');
        gr.addColorStop(0.7, k > 0.5 ? c1 : c2);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = a * 0.09 * (0.6 + 0.4 * Math.sin(x * 0.05 + t * 1.7 + ph));
        ctx.fillStyle = gr;
        ctx.fillRect(x, y - len, 3, len + 8);
      }
    }
    ctx.restore();
  }

  function moon(a: number): void {
    ctx.save();
    ctx.globalAlpha = a;
    // A crescent: the full disc, clipped by everything outside the shadowing disc.
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(127, 47, 13, 0, Math.PI * 2);
    ctx.clip('evenodd');
    ctx.shadowColor = '#fff6d0'; ctx.shadowBlur = 24;
    ctx.fillStyle = '#f4ecd0';
    ctx.beginPath(); ctx.arc(120, 52, 15, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function sun(x: number, y: number, a: number, t: number, glory: number): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(x, y, 4, x, y, 150 + glory * 90);
    halo.addColorStop(0, `rgba(255,230,160,${0.8 * a})`);
    halo.addColorStop(0.25, `rgba(255,160,80,${0.35 * a})`);
    halo.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - 260, y - 260, 520, 520);
    // God rays
    if (glory > 0.01) {
      ctx.translate(x, y);
      ctx.rotate(t * 0.04);
      for (let i = 0; i < 14; i++) {
        ctx.rotate((Math.PI * 2) / 14);
        ctx.fillStyle = `rgba(255,220,150,${0.06 * glory * (0.6 + 0.4 * Math.sin(t * 1.3 + i))})`;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -330); ctx.lineTo(14, -330); ctx.closePath(); ctx.fill();
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff1c4';
    ctx.shadowColor = '#ffcf7a'; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function mountains(t: number, light: number, night: number): void {
    const cols: [string, string][] = [['#1a2034', '#6a7090'], ['#121726', '#4a5068'], ['#0b0e18', '#2c3040']];
    RIDGES.forEach((pts, i) => {
      const drift = Math.min(t, 24) * (1.2 + i * 1.4);
      ctx.save();
      ctx.translate(-drift * 0.4, 0);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], SEA);
      for (const [x, y] of pts) ctx.lineTo(x, y);
      ctx.lineTo(pts[pts.length - 1][0] + 200, SEA);
      ctx.closePath();
      const c = mix(rgb(cols[i][0]), rgb(cols[i][1]), light * 0.8);
      ctx.fillStyle = css(c);
      ctx.fill();
      // Snow on the far peaks, lit warm at dawn
      if (i < 2) {
        ctx.fillStyle = css(mix(rgb('#7c86a8'), rgb('#ffe2c0'), light), 0.55 - i * 0.2 + night * 0.1);
        for (let k = 1; k < pts.length - 1; k++) {
          const [x, y] = pts[k];
          if (y < pts[k - 1][1] && y < pts[k + 1][1]) {
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 10); ctx.lineTo(x - 3, y + 8); ctx.lineTo(x + 2, y + 11); ctx.lineTo(x + 9, y + 9); ctx.closePath(); ctx.fill();
          }
        }
      }
      ctx.restore();
    });
    // Mist over the water at the foot of the fjord
    const m = ctx.createLinearGradient(0, SEA - 24, 0, SEA + 6);
    m.addColorStop(0, 'rgba(200,210,230,0)');
    m.addColorStop(1, `rgba(200,210,230,${0.15 + 0.1 * light})`);
    ctx.fillStyle = m;
    ctx.fillRect(-40, SEA - 24, W + 80, 30);
  }

  function sea(t: number, light: number, sunA: number, night: number): void {
    const g = ctx.createLinearGradient(0, SEA, 0, H + 20);
    g.addColorStop(0, css(mix(rgb('#1a2848'), rgb('#4a6a8a'), light)));
    g.addColorStop(1, css(mix(rgb('#050912'), rgb('#14283e'), light)));
    ctx.fillStyle = g;
    ctx.fillRect(-40, SEA, W + 80, H - SEA + 40);
    // Glitter road of the sun (or moon) on the water
    const gx = sunA > 0.2 ? SUN_X : 120;
    const ga = Math.max(sunA * 0.8, night * 0.35);
    for (let y = SEA + 2; y < H + 20; y += 4) {
      const d = (y - SEA) / (H - SEA);
      const w = 6 + d * 60;
      const off = Math.sin(y * 0.7 + t * 4) * w * 0.4;
      ctx.fillStyle = sunA > 0.2 ? `rgba(255,${200 - d * 60},${120 - d * 50},${ga * (1 - d * 0.6) * 0.5})` : `rgba(230,235,255,${ga * (1 - d) * 0.5})`;
      ctx.fillRect(gx - w / 2 + off, y, w * (0.4 + 0.6 * Math.abs(Math.sin(y * 1.3 + t * 3))), 1.4);
    }
    // Swell lines
    ctx.strokeStyle = css(mix(rgb('#4a6a9a'), rgb('#cfe4f4'), light), 0.25);
    ctx.lineWidth = 1;
    for (let row = 0; row < 14; row++) {
      const y = SEA + 6 + row * row * 0.5 + row * 3;
      const sp = 30 + row * 8;
      ctx.beginPath();
      for (let x = -sp + ((t * (10 + row * 3)) % sp); x < W + sp; x += sp) {
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + sp * 0.25, y - 1.5 - row * 0.15, x + sp * 0.5, y);
      }
      ctx.stroke();
    }
  }

  function stormClouds(t: number, storm: number): void {
    // Clouds slide in from both sides, then are torn apart and swept away.
    const part = smooth(15, 18, t);
    for (const c of clouds) {
      const side = c.x < W / 2 ? -1 : 1;
      const inX = (1 - smooth(9.5, 11.5, t)) * side * 380 + part * side * 420;
      const x = c.x + inX + Math.sin(t * 0.3 + c.y) * 10 + t * c.v * 0.3;
      const a = Math.max(storm, (1 - part) * smooth(9.5, 11.5, t)) * 0.95;
      if (a < 0.01) continue;
      const gr = ctx.createRadialGradient(x, c.y, 4, x, c.y, c.w * 0.6);
      gr.addColorStop(0, `rgba(48,52,64,${a})`);
      gr.addColorStop(0.6, `rgba(30,33,42,${a * 0.85})`);
      gr.addColorStop(1, 'rgba(20,22,30,0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.ellipse(x, c.y, c.w * 0.6, c.h, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function boltPath(rr: () => number, x: number, y: number): [number, number][] {
    const pts: [number, number][] = [[x, y]];
    while (y < SEA) { x += (rr() - 0.5) * 34; y += 10 + rr() * 16; pts.push([x, Math.min(y, SEA)]); }
    return pts;
  }

  function bolt(pts: [number, number][], age: number): void {
    const a = age < 0.1 ? 1 : Math.max(0, 1 - (age - 0.1) / 0.35);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [w, c] of [[9, `rgba(140,170,255,${0.25 * a})`], [4, `rgba(200,215,255,${0.6 * a})`], [1.6, `rgba(255,255,255,${a})`]] as [number, string][]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round';
      ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    }
    // A fork
    const k = Math.floor(pts.length / 2);
    ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(220,230,255,${a * 0.8})`;
    ctx.beginPath(); ctx.moveTo(pts[k][0], pts[k][1]); ctx.lineTo(pts[k][0] + 26, pts[k][1] + 22); ctx.lineTo(pts[k][0] + 34, pts[k][1] + 44); ctx.stroke();
    ctx.restore();
  }

  function rainfall(t: number, storm: number): void {
    ctx.strokeStyle = `rgba(190,205,225,${0.35 * storm})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const d of rain) {
      const y = (d.y + t * 420 * d.v) % (H + 20) - 10;
      const x = (d.x - t * 130 * d.v) % (W * 1.4);
      const xx = x < 0 ? x + W * 1.4 : x;
      ctx.moveTo(xx - 100, y); ctx.lineTo(xx - 106, y + 12);
    }
    ctx.stroke();
  }

  function ravens(t: number): void {
    for (const [t0, y0, s] of [[3.2, 70, 1], [3.9, 86, 0.8]] as [number, number, number][]) {
      const k = (t - t0) / 7.5;
      if (k < 0 || k > 1) continue;
      const x = lerp(-30, W + 30, k), y = y0 + Math.sin(k * 7) * 12 - k * 20;
      const flap = Math.sin(t * 9 + t0 * 3);
      ctx.save();
      ctx.translate(x, y); ctx.scale(s * 1.2, s * 1.2);
      ctx.fillStyle = '#07080c';
      ctx.beginPath();
      ctx.moveTo(-10, -flap * 7); ctx.quadraticCurveTo(-4, -2, 0, 0); ctx.quadraticCurveTo(4, -2, 10, -flap * 7);
      ctx.quadraticCurveTo(4, 1, 0, 3); ctx.quadraticCurveTo(-4, 1, -10, -flap * 7);
      ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 1.5, 4.5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(4, 0.5); ctx.lineTo(8, 1.5); ctx.lineTo(4, 2.5); ctx.fill();
      ctx.restore();
    }
  }

  function fleet(t: number, light: number): void {
    // Far ships first. [delay, y on water, scale, colour index]
    const ships: [number, number, number, number][] = [[0.9, 216, 0.42, 3], [0.5, 222, 0.52, 2], [0.2, 232, 0.66, 1], [0, 254, 1.1, 0]];
    for (const [delay, y, sc, ci] of ships) {
      const go = smooth(5 + delay * 3, 19 + delay, t);
      const x = lerp(-180 * sc - 60, 150 + (3 - ci) * 95, go) + Math.sin(t * 0.5 + ci) * 4;
      if (x < -200) continue;
      const roll = Math.sin(t * 1.6 + ci * 1.7) * (0.04 + 0.05 * clamp(1 - light)) * (1 + 1.2 * stormNow(t));
      const bob = Math.sin(t * 1.9 + ci) * 2.5 * sc * (1 + stormNow(t));
      longship(x, y + bob, sc, roll, sails[ci % sails.length] ?? '#c03a2a', t + ci, light, sc > 1);
    }
  }

  function stormNow(t: number): number { return smooth(10, 11.5, t) * (1 - smooth(14.8, 16.8, t)); }

  function longship(x: number, y: number, s: number, roll: number, sail: string, t: number, light: number, hero: boolean): void {
    const shade = (c: RGB) => css(mix(mix(c, rgb('#0a0c14'), 0.55), c, light));
    ctx.save();
    ctx.translate(x, y); ctx.rotate(roll); ctx.scale(s, s);

    // Wake
    ctx.strokeStyle = `rgba(220,235,250,${0.25 + 0.2 * light})`; ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-70 - i * 22 - (t * 30) % 22, 4 + i * 1.5); ctx.quadraticCurveTo(-90 - i * 22, 7 + i * 2, -110 - i * 22, 5 + i * 2.5); ctx.stroke();
    }

    // Oars sweep in unison
    const stroke = Math.sin(t * 3.2);
    ctx.strokeStyle = shade(rgb('#8a6a40')); ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) {
      const ox = -46 + i * 12;
      ctx.beginPath(); ctx.moveTo(ox, -6); ctx.lineTo(ox - 10 + stroke * 7, 13 - Math.max(0, -stroke) * 4); ctx.stroke();
    }

    // Hull with dragon prow and curled stern
    ctx.fillStyle = shade(rgb('#5a3a1e'));
    ctx.beginPath();
    ctx.moveTo(-64, -12);
    ctx.quadraticCurveTo(-74, -30, -66, -42); // stern curl up
    ctx.quadraticCurveTo(-60, -46, -58, -38);
    ctx.quadraticCurveTo(-62, -28, -54, -10);
    ctx.lineTo(54, -10);
    ctx.quadraticCurveTo(64, -26, 62, -40); // prow neck
    ctx.quadraticCurveTo(70, -50, 78, -44); // dragon head
    ctx.lineTo(72, -40); ctx.lineTo(76, -37); ctx.lineTo(68, -36);
    ctx.quadraticCurveTo(70, -22, 64, -12);
    ctx.quadraticCurveTo(50, 8, 0, 8);
    ctx.quadraticCurveTo(-50, 8, -64, -12);
    ctx.closePath();
    ctx.fill();
    // Strakes
    ctx.strokeStyle = shade(rgb('#2e1d0e')); ctx.lineWidth = 0.8;
    for (const k of [0, 5]) { ctx.beginPath(); ctx.moveTo(-58, -8 + k); ctx.quadraticCurveTo(0, 10 + k * 0.4, 60, -8 + k); ctx.stroke(); }
    // Dragon eye
    ctx.fillStyle = light > 0.3 ? '#ffd34d' : '#ff6a3a';
    ctx.beginPath(); ctx.arc(72, -43, 1.3, 0, Math.PI * 2); ctx.fill();

    // Shields along the rail
    const shieldCols = [sail, '#e8dcc0', sail, '#3a2a18'];
    for (let i = 0; i < 9; i++) {
      const sx = -48 + i * 12;
      ctx.fillStyle = shade(rgb(shieldCols[i % 4]));
      ctx.beginPath(); ctx.arc(sx, -11, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shade(rgb('#c9b07a'));
      ctx.beginPath(); ctx.arc(sx, -11, 1.2, 0, Math.PI * 2); ctx.fill();
    }

    // Mast and billowing sail with stripes
    ctx.strokeStyle = shade(rgb('#3a2814')); ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, -84); ctx.stroke();
    ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-34, -78); ctx.lineTo(34, -78); ctx.stroke();
    const billow = 6 + Math.sin(t * 1.3) * 2.5;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-33, -77); ctx.lineTo(33, -77);
    ctx.quadraticCurveTo(36 + billow, -50, 30, -24);
    ctx.lineTo(-30, -24);
    ctx.quadraticCurveTo(-36 + billow * 0.6, -50, -33, -77);
    ctx.closePath();
    ctx.fillStyle = shade(rgb('#efe4c8'));
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = shade(rgb(sail));
    for (let i = -2; i < 4; i++) ctx.fillRect(-40 + i * 22, -80, 11, 60);
    // Light falling across the sail
    const sg = ctx.createLinearGradient(-30, 0, 34, 0);
    sg.addColorStop(0, 'rgba(0,0,0,0.25)'); sg.addColorStop(0.6, 'rgba(255,255,255,0.05)'); sg.addColorStop(1, `rgba(255,220,160,${0.25 * light})`);
    ctx.fillStyle = sg; ctx.fillRect(-40, -80, 80, 60);
    ctx.restore();
    // Rigging
    ctx.strokeStyle = shade(rgb('#2a1e10')); ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(0, -84); ctx.lineTo(60, -14); ctx.moveTo(0, -84); ctx.lineTo(-56, -14); ctx.stroke();

    if (hero) {
      // The chieftain at the prow, cloak streaming
      ctx.fillStyle = shade(rgb('#1c1410'));
      ctx.beginPath(); ctx.arc(44, -24, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(41.5, -21, 5, 10);
      ctx.fillStyle = shade(rgb(sail));
      ctx.beginPath(); ctx.moveTo(42, -20); ctx.quadraticCurveTo(34, -18 + Math.sin(t * 4) * 2, 28, -14 + Math.sin(t * 4 + 1) * 3); ctx.lineTo(42, -12); ctx.closePath(); ctx.fill();
      // A raised axe catching the light
      ctx.strokeStyle = shade(rgb('#3a2814')); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(47, -20); ctx.lineTo(53, -36); ctx.stroke();
      ctx.fillStyle = light > 0.5 ? '#f4e8c8' : '#9aa4b8';
      ctx.beginPath(); ctx.moveTo(52, -36); ctx.quadraticCurveTo(60, -40, 59, -31); ctx.lineTo(54, -32); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function axeInSky(t: number, glory: number): void {
    const a = smooth(16.2, 19, t);
    if (a <= 0) return;
    const cx = SUN_X, cy = 108 - glory * 4 + Math.sin(t * 0.8) * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.28);
    ctx.scale(0.78, 0.78);
    ctx.globalAlpha = a * (0.85 + 0.15 * Math.sin(t * 2.2));
    ctx.shadowColor = '#ffb84a'; ctx.shadowBlur = 26;
    // Haft, bound with leather
    const hg = ctx.createLinearGradient(-3, 0, 3, 0);
    hg.addColorStop(0, '#a8742a'); hg.addColorStop(0.5, '#ffe0a0'); hg.addColorStop(1, '#a8742a');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.roundRect(-2.6, -50, 5.2, 116, 2.4); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(90,50,10,0.7)'; ctx.lineWidth = 1;
    for (let y = 40; y < 62; y += 4) { ctx.beginPath(); ctx.moveTo(-2.6, y); ctx.lineTo(2.6, y + 2.5); ctx.stroke(); }
    // Bearded blade: a long lower horn swept back to the haft
    ctx.shadowColor = '#ffcf6a'; ctx.shadowBlur = 30;
    const bg = ctx.createLinearGradient(0, -50, 44, 10);
    bg.addColorStop(0, '#fff6d8'); bg.addColorStop(0.55, '#ffd27a'); bg.addColorStop(1, '#d98a2a');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(2, -46);
    ctx.lineTo(10, -46);
    ctx.quadraticCurveTo(24, -50, 36, -60);   // upper horn
    ctx.quadraticCurveTo(48, -30, 40, 4);      // cutting edge
    ctx.quadraticCurveTo(28, -6, 16, -14);     // the beard sweeps back
    ctx.quadraticCurveTo(10, -18, 10, -28);
    ctx.lineTo(2, -28);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    // Bright edge and a knotwork rune on the blade
    ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(36, -60); ctx.quadraticCurveTo(48, -30, 40, 4); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,70,10,0.75)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(22, -40); ctx.lineTo(22, -22); ctx.moveTo(22, -36); ctx.lineTo(28, -42); ctx.moveTo(22, -30); ctx.lineTo(28, -36); ctx.stroke();
    // Butt spike
    ctx.fillStyle = '#ffe0a0';
    ctx.beginPath(); ctx.moveTo(-2, -46); ctx.lineTo(-9, -40); ctx.lineTo(-2, -34); ctx.closePath(); ctx.fill();
    ctx.restore();
    // A ring of runes slowly turning around it
    ctx.save();
    ctx.translate(cx + 6, cy - 4);
    ctx.rotate(t * 0.08);
    ctx.font = '10px serif'; ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(255,226,160,${0.55 * a})`;
    const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
    for (let i = 0; i < runes.length; i++) {
      ctx.save(); ctx.rotate((i / runes.length) * Math.PI * 2); ctx.fillText(runes[i], 0, -64); ctx.restore();
    }
    ctx.restore();
  }

  function title(t: number): void {
    const a = smooth(17.8, 20, t);
    if (a <= 0) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px "Cinzel", "Trajan Pro", Georgia, serif';
    ctx.letterSpacing = `${lerp(14, 6, a)}px`;
    ctx.globalAlpha = a;
    ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffe2a0';
    ctx.fillText(tr('AXE OF DESTINY'), TITLE_X, 64);
    ctx.font = 'italic 12px Georgia, serif';
    ctx.letterSpacing = '2px';
    ctx.globalAlpha = smooth(19, 21, t);
    ctx.fillStyle = '#f0dcc0';
    ctx.fillText(tr('the saga begins'), TITLE_X, 82);
    ctx.restore();
  }

  function cinema(t: number): void {
    // Vignette
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    // Letterbox bars
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, 14); ctx.fillRect(0, H - 14, W, 14);
    // Fade in from black
    const fade = 1 - smooth(0, 2.2, t);
    if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
    // Film grain
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    const gr = seeded(Math.floor(t * 24) + 1);
    for (let i = 0; i < 120; i++) ctx.fillRect(gr() * W, gr() * H, 1, 1);
  }
}
