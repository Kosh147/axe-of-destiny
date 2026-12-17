// Unit figures as small images for the HTML panels, rendered once by Pixi and cached.

import { Graphics, Rectangle, type Renderer } from 'pixi.js';
import { drawFigure, type Race } from '../render/figures';
import type { UnitType } from '../core/types';

let renderer: Renderer | null = null;
const cache = new Map<string, string>();

export function setFigureRenderer(r: Renderer): void { renderer = r; }

/** A data URL of the unit's figure in the given colour (48×48 px at 2× resolution). */
export function figureUrl(type: UnitType, color: number, race: Race = 'man'): string {
  const key = `${type}:${color}:${race}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (!renderer) return '';
  const g = new Graphics();
  drawFigure(g, type, color, 17, 1, 24, 27, race);
  const canvas = renderer.extract.canvas({ target: g, frame: new Rectangle(0, 0, 48, 48), resolution: 2 }) as HTMLCanvasElement;
  const url = canvas.toDataURL();
  g.destroy();
  cache.set(key, url);
  return url;
}

export const figureImg = (type: UnitType, color: number, cls = 'fig', race: Race = 'man') =>
  `<img class="${cls}" src="${figureUrl(type, color, race)}" alt="" draggable="false">`;
