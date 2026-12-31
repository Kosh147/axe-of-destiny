// Unit figures as small images for the HTML panels, rendered once by Pixi and cached.

import { Graphics, Rectangle, type Renderer } from 'pixi.js';
import { drawFigure, type Race } from '../render/figures';
import type { UnitType } from '../core/types';
import { onModChange } from '../core/mods';

let renderer: Renderer | null = null;
const cache = new Map<string, string>();
onModChange(() => cache.clear());

export function setFigureRenderer(r: Renderer): void { renderer = r; }

/** A data URL of the unit's figure in the given colour (48×48 px at 2× resolution). */
export function figureUrl(type: UnitType, color: number, race: Race = 'man', lady = false): string {
  const key = `${type}:${color}:${race}:${lady}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (!renderer) return '';
  const g = new Graphics();
  // The great beasts spread wider than a warrior: draw them smaller, so wings and tails fit.
  drawFigure(g, type, color, ['wyrm', 'serpent', 'spider', 'bear', 'giant', 'kraken'].includes(type) ? 13.4 : 17, 1, type === 'wyrm' ? 23 : 24, 27, race, lady);
  const canvas = renderer.extract.canvas({ target: g, frame: new Rectangle(0, 0, 48, 48), resolution: 2 }) as HTMLCanvasElement;
  const url = canvas.toDataURL();
  g.destroy();
  cache.set(key, url);
  return url;
}

export const figureImg = (type: UnitType, color: number, cls = 'fig', race: Race = 'man', lady = false) =>
  `<img class="${cls}" src="${figureUrl(type, color, race, lady)}" alt="" draggable="false">`;
