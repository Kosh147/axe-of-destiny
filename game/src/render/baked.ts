// Pictures of what does not change. The land and the old chart are tens of thousands of shapes: drawn anew for every
// frame they would keep the graphics card, and the battery, busy for nothing. Here they are painted once into square
// tiles, only where the view is, as sharp as the zoom asks for; a frame is then a dozen pictures.

import { Container, Graphics, GraphicsContext, GraphicsPath, Matrix, Rectangle, RenderTexture, Sprite, Texture, type Renderer } from 'pixi.js';

/** The side of a tile in map pixels, and how far each reaches over its neighbours, so that no seam shows. */
const SIDE = 400, OVER = 1;
/** Pixels of the picture for one of the map. */
const LEVELS = [0.5, 0.75, 1, 1.5, 2, 3, 4];
/** The rough picture of the whole world that stands in until a sharp one is painted. */
const ROUGH = 0.5;
const CLEAR = [0, 0, 0, 0] as [number, number, number, number];

export const levelFor = (scale: number, most = 4): number => LEVELS.find((l) => l >= scale * 0.98 && l <= most) ?? most;

export interface Box { x0: number; y0: number; x1: number; y1: number }

type Step = GraphicsContext['instructions'][number];
interface Tile { x: number; y: number; w: number; h: number; steps: Step[]; sharp: Sprite | null; blur: Sprite; level: number; used: number; rough: boolean }

type Shape = { path?: GraphicsPath; style?: { width?: number } };
/** Measured and painted on copies of the path: Pixi keeps with a path all that it works out about it, and that is a lot. */
const fresh = (p: GraphicsPath) => new GraphicsPath(p.instructions);

function reach(st: Step): Box | null {
  const d = st.data as Shape;
  if (!d.path) return null;
  const b = fresh(d.path).bounds, m = st.action === 'stroke' ? (d.style?.width ?? 1) * 2 : 0.5;
  return { x0: b.minX - m, y0: b.minY - m, x1: b.maxX + m, y1: b.maxY + m };
}

/** How many numbers of each pen stroke are points. */
const POINTS: Record<string, number> = { moveTo: 2, lineTo: 2, quadraticCurveTo: 4, bezierCurveTo: 6 };

/** A stroke that runs over half the world (a coast, the grid) taken apart into its single lines, each with its reach. */
function lines(st: Step): { box: Box; pen: GraphicsPath['instructions'] }[] | null {
  const d = st.data as Shape, all = d.path?.instructions;
  if (st.action !== 'stroke' || !all || all.length < 3 || all[0].action !== 'moveTo' || all.some((i) => !(i.action in POINTS))) return null;
  const m = (d.style?.width ?? 1) * 2, out: { box: Box; pen: GraphicsPath['instructions'] }[] = [];
  for (const i of all) {
    if (i.action === 'moveTo') out.push({ box: { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }, pen: [] });
    const { box, pen } = out[out.length - 1];
    pen.push(i);
    for (let k = 0; k < POINTS[i.action]; k += 2) {
      const x = i.data[k] as number, y = i.data[k + 1] as number;
      box.x0 = Math.min(box.x0, x - m); box.x1 = Math.max(box.x1, x + m);
      box.y0 = Math.min(box.y0, y - m); box.y1 = Math.max(box.y1, y + m);
    }
  }
  return out;
}

export class Baked extends Container {
  private tiles: Tile[] = [];
  private cols = 0;
  private rows = 0;
  private roughTex: RenderTexture | null = null;
  private easel = new Container();
  private slot = new Container();
  private smooth: RenderTexture | null = null;
  private smoothLevel = 0;
  private clock = 0;

  /** `under` and `over` are painted into the tiles too, below and above the shapes. */
  constructor(private renderer: () => Renderer, private under: Container[] = [], private over: Container[] = []) {
    super();
    this.easel.addChild(...under, this.slot, ...over);
  }

  /** Take over the shapes of a drawing, sorted by the tiles that they touch. The drawing itself is emptied. */
  take(g: Graphics, width: number, height: number, over: Container[] = this.over): void {
    this.drop();
    this.easel.removeChildren();
    this.over = over;
    this.easel.addChild(...this.under, this.slot, ...over);
    this.cols = Math.ceil(width / SIDE);
    this.rows = Math.ceil(height / SIDE);
    this.roughTex = RenderTexture.create({ width, height, resolution: ROUGH });
    this.roughTex.source.scaleMode = 'linear';
    this.renderer().render({ container: new Container(), target: this.roughTex, clear: true, clearColor: CLEAR });
    for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
      const at = { x: x * SIDE, y: y * SIDE, w: Math.min(SIDE, width - x * SIDE), h: Math.min(SIDE, height - y * SIDE) };
      const blur = new Sprite(new Texture({ source: this.roughTex.source, frame: new Rectangle(at.x, at.y, at.w, at.h) }));
      blur.position.set(at.x, at.y);
      blur.visible = false;
      this.addChild(blur);
      this.tiles.push({ ...at, steps: [], sharp: null, blur, level: 0, used: 0, rough: false });
    }
    const col = (v: number) => Math.max(0, Math.min(this.cols - 1, Math.floor(v / SIDE))), row = (v: number) => Math.max(0, Math.min(this.rows - 1, Math.floor(v / SIDE)));
    const each = (b: Box, put: (t: Tile) => void) => {
      if (b.x1 < 0 || b.y1 < 0 || b.x0 > width || b.y0 > height) return;
      for (let y = row(b.y0 - OVER), y1 = row(b.y1 + OVER); y <= y1; y++) for (let x = col(b.x0 - OVER), x1 = col(b.x1 + OVER); x <= x1; x++) put(this.tiles[y * this.cols + x]);
    };
    for (const st of g.context.instructions) {
      const parts = lines(st);
      if (!parts) { each(reach(st) ?? { x0: 0, y0: 0, x1: width, y1: height }, (t) => t.steps.push(st)); continue; }
      const pens = new Map<Tile, GraphicsPath['instructions']>();
      for (const { box, pen } of parts) each(box, (t) => { const had = pens.get(t); if (had) had.push(...pen); else pens.set(t, [...pen]); });
      for (const [t, pen] of pens) t.steps.push({ ...st, data: { ...st.data, path: new GraphicsPath(pen) } } as Step);
    }
    g.clear();
  }

  /**
   * Before a frame: paint what is in view and not yet painted. `level` is the sharpness wanted; while the zoom is
   * still moving (`settled` false) old tiles will do. `needed` tells whether anything of a tile will be seen at all.
   */
  prepare(view: Box, level: number, settled: boolean, needed?: (b: Box) => boolean): void {
    if (!this.roughTex) return;
    this.clock++;
    const wanted: Tile[] = [], soon: Tile[] = [];
    let shown = 0;
    for (const t of this.tiles) {
      const inView = t.x < view.x1 && t.y < view.y1 && t.x + t.w > view.x0 && t.y + t.h > view.y0;
      const use = inView && (!needed || needed({ x0: t.x, y0: t.y, x1: t.x + t.w, y1: t.y + t.h }));
      if (t.sharp) t.sharp.visible = use;
      t.blur.visible = use && !t.sharp;
      if (use) {
        t.used = this.clock;
        shown++;
        if (!t.sharp || (t.level !== level && settled)) wanted.push(t);
      } else if (!t.rough) soon.push(t);
    }
    // Bare spots first and all at once; sharper ones, and those out of view, one a frame.
    const bare = wanted.filter((t) => !t.sharp && !t.rough), t = wanted[0] ?? (settled ? soon[0] : undefined);
    if (bare.length) for (const b of bare) this.paint(b, level);
    else if (t && (settled || !t.sharp)) this.paint(t, wanted.length ? level : 0);
    // Keep about as much again as is seen; the longest unseen goes first.
    const kept = this.tiles.filter((o) => o.sharp).sort((a, b) => a.used - b.used);
    for (let k = 0, n = kept.length - Math.ceil(shown * 1.5) - 4; k < n && kept[k].used !== this.clock; k++) this.wipe(kept[k]);
  }

  /** Is anything still to be painted for this view? Then the next frame should come soon. */
  get busy(): boolean { return this.tiles.some((t) => !t.rough); }

  /** Paint one tile: sharp (level 0: not at all), and into the rough picture if it is not there yet. */
  private paint(t: Tile, level: number): void {
    const r = this.renderer(), ctx = new GraphicsContext(), g = new Graphics(ctx);
    ctx.batchMode = 'no-batch';
    ctx.instructions = t.steps.map((st) => { const d = st.data as Shape; return d.path ? { ...st, data: { ...d, path: fresh(d.path) } } as Step : st; });
    this.slot.addChild(g);
    const l = level || ROUGH, side = SIDE + OVER * 2;
    if (!this.smooth || this.smoothLevel !== l) {
      this.smooth?.destroy(true);
      // One smoothed canvas serves all tiles; what is kept of them is plain and small.
      this.smooth = RenderTexture.create({ width: side, height: side, resolution: l, antialias: true });
      this.smoothLevel = l;
    }
    r.render({ container: this.easel, target: this.smooth, clear: true, clearColor: CLEAR, transform: new Matrix(1, 0, 0, 1, OVER - t.x, OVER - t.y) });
    const copy = new Sprite(this.smooth);
    copy.blendMode = 'none';
    if (level) {
      const w = t.w + OVER * 2, h = t.h + OVER * 2;
      const tex = RenderTexture.create({ width: w, height: h, resolution: level });
      tex.source.scaleMode = 'linear';
      r.render({ container: copy, target: tex, clear: true, clearColor: CLEAR });
      this.wipe(t);
      // Shown without its margin: tiles meet edge to edge, and what is half transparent is not laid on twice.
      t.sharp = new Sprite(new Texture({ source: tex.source, frame: new Rectangle(OVER, OVER, t.w, t.h) }));
      t.sharp.position.set(t.x, t.y);
      t.blur.visible = false;
      t.level = level;
      t.used = this.clock;
      this.addChild(t.sharp);
    }
    if (!t.rough) {
      r.render({ container: copy, target: this.roughTex!, clear: false, transform: new Matrix(1, 0, 0, 1, t.x - OVER, t.y - OVER) });
      t.rough = true;
    }
    copy.destroy();
    g.destroy();
    ctx.destroy();
  }

  private wipe(t: Tile): void {
    t.sharp?.destroy({ texture: true, textureSource: true });
    t.sharp = null;
    t.level = 0;
  }

  /** The graphics card has forgotten everything: paint it again. */
  forget(): void {
    for (const t of this.tiles) { this.wipe(t); t.rough = false; }
    this.smooth?.destroy(true);
    this.smooth = null;
  }

  private drop(): void {
    for (const t of this.tiles) { this.wipe(t); t.blur.destroy({ texture: true }); }
    this.tiles = [];
    this.roughTex?.destroy(true);
    this.roughTex = null;
    this.smooth?.destroy(true);
    this.smooth = null;
  }
}

/** Small drawings that many sprites share (a sheep, a puff of smoke), packed on common sheets. */
export class Stamps {
  private level = 0;
  private sheets: RenderTexture[] = [];
  private known = new Map<string, Texture>();
  private x = 0;
  private y = 0;
  private row = 0;
  /** Counts up whenever all stamps have been cut anew. */
  edition = 0;

  constructor(private renderer: () => Renderer) {}

  sharpness(level: number): void {
    if (level === this.level) return;
    this.level = level;
    this.forget();
  }

  forget(): void {
    for (const t of this.known.values()) t.destroy();
    for (const s of this.sheets) s.destroy(true);
    this.known.clear();
    this.sheets = [];
    this.edition++;
  }

  /** The stamp of a drawing; its anchor stands where the drawing has its origin. */
  get(key: string, art: () => GraphicsContext): Texture {
    const had = this.known.get(key);
    if (had) return had;
    const ctx = art(), b = ctx.bounds, size = 1024 / Math.max(1, this.level);
    const px = (v: number, f: (n: number) => number) => f(v * this.level) / this.level;
    const x0 = px(b.minX, Math.floor) - 1, y0 = px(b.minY, Math.floor) - 1, w = Math.ceil(b.maxX - x0) + 2, h = Math.ceil(b.maxY - y0) + 2;
    if (this.x + w > size) { this.x = 0; this.y += this.row; this.row = 0; }
    if (!this.sheets.length || this.y + h > size) {
      this.sheets.push(RenderTexture.create({ width: size, height: size, resolution: this.level, antialias: true }));
      this.sheets[this.sheets.length - 1].source.scaleMode = 'linear';
      this.renderer().render({ container: new Container(), target: this.sheets[this.sheets.length - 1], clear: true, clearColor: CLEAR });
      this.x = this.y = this.row = 0;
    }
    const sheet = this.sheets[this.sheets.length - 1], g = new Graphics(ctx);
    this.renderer().render({ container: g, target: sheet, clear: false, transform: new Matrix(1, 0, 0, 1, this.x - x0, this.y - y0) });
    g.destroy();
    const t = new Texture({ source: sheet.source, frame: new Rectangle(this.x, this.y, w, h), defaultAnchor: { x: -x0 / w, y: -y0 / h } });
    this.x += w;
    this.row = Math.max(this.row, h);
    this.known.set(key, t);
    return t;
  }
}
