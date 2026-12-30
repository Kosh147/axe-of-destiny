// Settlements as the old maps drew them: a huddle of houses, a hall, and in bigger places towers and a great building.
// Each people builds in its own way, so a glance tells whose town it is; the plan is the same for all, so a
// glance also tells how big it is. A place that serves nobody has plain houses under thatch.

import type { Graphics } from 'pixi.js';
import { moddable } from '../core/mods';
import { tileHash } from '../core/rng';
import type { Race } from './figures';

/** How a house is built: under a gable, tall and narrow, of boulders, low and square, round, or of logs. */
export type House = 'gable' | 'tall' | 'rock' | 'block' | 'round' | 'log';
/** What crowns a tower: a spire, a slender point, rough stone, battlements, an onion dome, or horns. */
export type Tower = 'spire' | 'slim' | 'stone' | 'keep' | 'onion' | 'horns';
export interface TownStyle {
  house: House;
  tower: Tower;
  wall: number;
  /** Two or three roof colours; the first is the commonest in villages, the last in towns. */
  roofs: number[];
  /** The roof of the long hall of a township. */
  hall: number;
  /** Spires, domes and the great building of a city. */
  crown: number;
  /** Trees grow between the houses. */
  trees?: number;
}

export const TOWNS_OF: Record<Race | 'none', TownStyle> = moddable('townStyles', {
  none: { house: 'gable', tower: 'spire', wall: 0xe0d2b2, roofs: [0xa08648, 0x8a6a3a], hall: 0x8f8a4a, crown: 0x8a5a2e },
  man: { house: 'gable', tower: 'spire', wall: 0xeadfc4, roofs: [0x8a5a2e, 0xb5482e, 0xc2502f], hall: 0x7f8f3f, crown: 0xb5482e },
  elf: { house: 'tall', tower: 'slim', wall: 0xf6f3e8, roofs: [0x5f9a6a, 0x3f8f86], hall: 0x4f9a72, crown: 0x3f8f86, trees: 0x6fae4a },
  giant: { house: 'rock', tower: 'stone', wall: 0x9aa0a2, roofs: [0x6a5a48, 0x59626a], hall: 0x6a5a48, crown: 0xdfe8ec },
  dwarf: { house: 'block', tower: 'keep', wall: 0xb8aa94, roofs: [0x7a7268, 0x8f5a36], hall: 0x8f5a36, crown: 0xe0b440 },
});

const INK = 0x2a2018, DOOR = 0x3a2a1a;
const shade = (color: number, amt: number): number => {
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * (1 + amt))));
  return (f((color >> 16) & 255) << 16) | (f((color >> 8) & 255) << 8) | f(color & 255);
};

/** Draw a settlement of `size` 1 to 5 about (cx, cy). */
export function drawTown(g: Graphics, cx: number, cy: number, size: number, seed: number, st: TownStyle): void {
  const line = { width: 0.8, color: INK }, dark = shade(st.wall, -0.18);
  const h = (k: number) => tileHash(seed, k, 913);
  const roof = (k: number) => st.roofs[Math.min(st.roofs.length - 1, Math.floor(h(k) * (size >= 2 ? st.roofs.length : 1.5)))];
  const box = (x: number, y: number, w: number, ht: number, side = 0.3) => {
    g.rect(x - w / 2, y - ht, w, ht).fill(st.wall).stroke(line);
    g.rect(x + w / 2 - w * side, y - ht, w * side, ht).fill(dark);
  };
  const door = (x: number, y: number, ht: number, lit = false) => g.rect(x - 0.8, y - ht * 0.55, 1.6, ht * 0.55).fill(lit ? 0xffb347 : DOOR);

  const house = (x: number, y: number, w: number, ht: number, k: number) => {
    const c = roof(k);
    switch (st.house) {
      case 'tall': {
        // Narrow and white, under a roof that sweeps up to a point.
        const v = w * 0.74, t = ht * 1.15;
        box(x, y, v, t);
        g.moveTo(x - v / 2 - 1.4, y - t + 0.6).quadraticCurveTo(x - v * 0.12, y - t - w * 0.25, x, y - t - w * 0.95).quadraticCurveTo(x + v * 0.12, y - t - w * 0.25, x + v / 2 + 1.4, y - t + 0.6).closePath().fill(c).stroke(line);
        g.beginPath();
        door(x, y, t);
        break;
      }
      case 'rock': {
        // Boulders heaped together, hides over the top.
        const v = w * 1.12;
        g.poly([x - v / 2, y, x - v * 0.46, y - ht * 0.8, x - v * 0.2, y - ht * 1.15, x + v * 0.24, y - ht * 1.1, x + v * 0.48, y - ht * 0.7, x + v / 2, y]).fill(st.wall).stroke(line);
        g.poly([x + v * 0.14, y, x + v * 0.24, y - ht * 1.1, x + v * 0.48, y - ht * 0.7, x + v / 2, y]).fill(dark);
        g.poly([x - v * 0.5, y - ht * 0.75, x - v * 0.18, y - ht * 1.65, x + v * 0.2, y - ht * 1.6, x + v * 0.52, y - ht * 0.7, x + v * 0.1, y - ht * 0.92]).fill(c).stroke(line);
        g.poly([x - 1.4, y, x - 0.9, y - ht * 0.62, x + 1, y - ht * 0.6, x + 1.4, y]).fill(0x15110d);
        break;
      }
      case 'block': {
        // Low, square and heavy, a flat roof in two steps, and a forge that glows in the door.
        const v = w * 1.06, t = ht * 0.86;
        box(x, y, v, t);
        g.rect(x - v / 2 - 0.8, y - t - 1.6, v + 1.6, 2).fill(c).stroke(line);
        g.rect(x - v * 0.28, y - t - 3.6, v * 0.56, 2).fill(shade(c, 0.15)).stroke(line);
        door(x, y, t * 1.15, true);
        break;
      }
      case 'round': {
        // A ring of wattle under a tall cone of thatch.
        g.ellipse(x, y - ht * 0.2, w / 2, 1.6).fill(dark);
        g.rect(x - w / 2, y - ht * 0.75, w, ht * 0.65).fill(st.wall).stroke(line);
        g.poly([x - w / 2 - 1.8, y - ht * 0.6, x, y - ht - w * 0.62, x + w / 2 + 1.8, y - ht * 0.6]).fill(c).stroke(line);
        g.moveTo(x - w * 0.3, y - ht * 0.85).lineTo(x, y - ht - w * 0.45).lineTo(x + w * 0.3, y - ht * 0.85).stroke({ width: 0.5, color: shade(c, -0.35) });
        door(x, y, ht);
        break;
      }
      case 'log': {
        // Logs laid across, a steep roof, and a carved horse on the ridge.
        box(x, y, w, ht, 0.24);
        for (let q = 1; q < 3; q++) g.moveTo(x - w / 2, y - (ht * q) / 3).lineTo(x + w / 2, y - (ht * q) / 3);
        g.stroke({ width: 0.5, color: shade(st.wall, -0.45) });
        g.poly([x - w / 2 - 1.2, y - ht, x, y - ht - w * 0.68, x + w / 2 + 1.2, y - ht]).fill(c).stroke(line);
        g.moveTo(x - 1.4, y - ht - w * 0.82).lineTo(x, y - ht - w * 0.6).lineTo(x + 1.4, y - ht - w * 0.82).stroke({ width: 0.8, color: INK });
        door(x, y, ht);
        break;
      }
      default:
        box(x, y, w, ht);
        g.poly([x - w / 2 - 1, y - ht, x, y - ht - w * 0.55, x + w / 2 + 1, y - ht]).fill(c).stroke(line);
        door(x, y, ht);
    }
  };

  const merlons = (x: number, y: number, w: number) => { for (let k = 0; k < 3; k++) g.rect(x - w / 2 + k * (w / 2.5), y - 2, w / 5, 2).fill(st.wall).stroke({ width: 0.6, color: INK }); };
  const onion = (x: number, y: number, r: number, c: number) => {
    g.moveTo(x - r * 0.55, y).bezierCurveTo(x - r * 1.7, y - r * 0.9, x - r * 0.5, y - r * 1.5, x, y - r * 2.7).bezierCurveTo(x + r * 0.5, y - r * 1.5, x + r * 1.7, y - r * 0.9, x + r * 0.55, y).closePath().fill(c).stroke(line);
    g.beginPath();
    g.ellipse(x - r * 0.35, y - r * 0.85, r * 0.2, r * 0.45).fill({ color: 0xffffff, alpha: 0.45 });
  };
  /** The top of a tower: `main` for the one by the hall, plain for the watch-towers. */
  const tower = (x: number, y: number, w: number, ht: number, main: boolean) => {
    if (st.tower === 'stone') {
      // A pillar of rough stone, snow on its head.
      g.poly([x - w * 0.62, y, x - w * 0.5, y - ht * 0.8, x - w * 0.2, y - ht * (main ? 1.35 : 1.1), x + w * 0.3, y - ht * (main ? 1.25 : 1), x + w * 0.56, y - ht * 0.7, x + w * 0.66, y]).fill(st.wall).stroke(line);
      g.poly([x + w * 0.1, y, x + w * 0.3, y - ht * (main ? 1.25 : 1), x + w * 0.56, y - ht * 0.7, x + w * 0.66, y]).fill(dark);
      g.poly([x - w * 0.42, y - ht * 0.93, x - w * 0.2, y - ht * (main ? 1.35 : 1.1), x + w * 0.3, y - ht * (main ? 1.25 : 1), x + w * 0.36, y - ht * 0.94, x, y - ht * 0.86]).fill(st.crown);
      return;
    }
    const v = st.tower === 'slim' ? w * 0.72 : st.tower === 'keep' ? w * 1.15 : w, t = st.tower === 'slim' ? ht * 1.12 : st.tower === 'keep' ? ht * 0.9 : ht;
    box(x, y, v, t, 0.35);
    if (st.tower === 'slim') {
      const u = main ? 2.2 : 1.5;
      g.moveTo(x - v / 2 - 1, y - t).quadraticCurveTo(x - v * 0.1, y - t - w * 0.5, x, y - t - w * u).quadraticCurveTo(x + v * 0.1, y - t - w * 0.5, x + v / 2 + 1, y - t).closePath().fill(st.crown).stroke(line);
      g.beginPath();
    } else if (st.tower === 'onion') {
      if (main) onion(x, y - t, w * 0.52, st.crown);
      else g.poly([x - v / 2 - 1, y - t, x, y - t - w * 0.9, x + v / 2 + 1, y - t]).fill(st.hall).stroke(line);
    } else if (st.tower === 'horns') {
      merlons(x, y - t, v);
      for (const d of [-1, 1]) g.poly([x + d * v * 0.2, y - t - 1, x + d * v * 0.62, y - t - 1, x + d * v * 0.75, y - t - w * (main ? 1.5 : 0.95)]).fill(st.crown).stroke(line);
    } else if (st.tower === 'keep') {
      merlons(x, y - t, v);
      if (main) g.poly([x - v * 0.36, y - t - 1.4, x, y - t - w * 0.8, x + v * 0.36, y - t - 1.4]).fill(st.crown).stroke(line);
    } else if (main) g.poly([x - w / 2 - 0.5, y - t, x, y - t - w * 1.6, x + w / 2 + 0.5, y - t]).fill(st.crown).stroke(line);
    else merlons(x, y - t, v);
    g.rect(x - 0.7, y - t * 0.7, 1.4, 2.2).fill(st.tower === 'horns' ? 0xffa040 : DOOR);
  };

  /** The long hall of a township. */
  const hall = (x: number, y: number) => {
    if (st.house === 'rock') { house(x + 1, y, 15, 7, 9); return; }
    box(x, y, 15, 6, 0.2);
    if (st.house === 'block') {
      g.rect(x - 8.5, y - 8, 17, 2.4).fill(st.hall).stroke(line).rect(x - 5, y - 10.4, 10, 2.4).fill(shade(st.hall, 0.15)).stroke(line);
      for (const d of [-4.5, 0, 4.5]) g.rect(x + d - 0.8, y - 4, 1.6, 4).fill(d ? st.crown : 0xffb347);
      return;
    }
    if (st.house === 'tall') g.moveTo(x - 9, y - 5.5).quadraticCurveTo(x - 3, y - 7.5, x - 3, y - 14).lineTo(x + 3, y - 14).quadraticCurveTo(x + 3, y - 7.5, x + 9, y - 5.5).closePath().fill(st.hall).stroke(line).beginPath();
    else g.poly([x - 9.5, y - 6, x - 5.5, y - 12, x + 5.5, y - 12, x + 9.5, y - 6]).fill(st.hall).stroke(line);
    g.rect(x - 1.2, y - 4, 2.4, 4).fill(DOOR);
  };

  /** The great building in the middle of a city. */
  const great = (x: number, y: number) => {
    if (st.tower === 'stone') {
      // Three standing stones and a lintel over a fire that never goes out.
      for (const d of [-7, 7]) g.poly([x + d - 3, y, x + d - 2.4, y - 15, x + d + 2.4, y - 15.6, x + d + 3, y]).fill(st.wall).stroke(line);
      g.poly([x - 11, y - 15, x - 10, y - 20, x + 10.500, y - 20.500, x + 11, y - 15]).fill(st.wall).stroke(line);
      g.poly([x - 10, y - 20, x - 6, y - 22, x + 7, y - 22, x + 10.500, y - 20.500]).fill(st.crown);
      g.poly([x - 3, y - 4, x - 1.600, y - 9, x, y - 7, x + 1.5, y - 11, x + 3, y - 4]).fill(0xf28a2a);
      return;
    }
    box(x, y, 14, 11, 0.25);
    if (st.tower === 'onion') { onion(x, y - 11, 4.2, 0xe0b440); onion(x - 5, y - 10.500, 2.1, st.crown); onion(x + 5, y - 10.500, 2.1, st.crown); return; }
    if (st.tower === 'keep') {
      for (const [w, t] of [[15, 11], [11, 14.5], [7, 18]]) g.rect(x - w / 2, y - t - 2.5, w, 3.5).fill(w === 7 ? st.crown : st.hall).stroke(line);
      g.rect(x - 2, y - 6, 4, 6).fill(0xffb347).stroke(line);
      return;
    }
    if (st.tower === 'slim') {
      g.moveTo(x - 8.5, y - 10.500).quadraticCurveTo(x - 1.5, y - 14, x, y - 29).quadraticCurveTo(x + 1.5, y - 14, x + 8.5, y - 10.500).closePath().fill(st.crown).stroke(line).beginPath();
      g.circle(x, y - 28.500, 1.5).fill(0xffe9a0);
      return;
    }
    if (st.tower === 'horns') {
      merlons(x, y - 11, 14);
      g.poly([x - 3, y - 11, x - 2, y - 24, x, y - 20, x + 2, y - 24, x + 3, y - 11]).fill(st.crown).stroke(line);
      g.circle(x, y - 16.500, 1.7).fill(0xff8a30);
      return;
    }
    g.circle(x, y - 12, 5).fill(0xe0b440).stroke({ width: 0.9, color: INK });
    g.moveTo(x, y - 21).lineTo(x, y - 17).stroke({ width: 1.2, color: 0xffe08a }).circle(x, y - 21.500, 1.2).fill(0xffe08a);
  };

  const tree = (x: number, y: number) => {
    if (st.trees === undefined) return;
    g.rect(x - 0.6, y - 3, 1.2, 3).fill(0x5a4028);
    g.circle(x, y - 5.5, 3.2).fill(st.trees).stroke({ width: 0.7, color: INK }).circle(x - 0.9, y - 6.4, 1.3).fill({ color: 0xffffff, alpha: 0.25 });
  };

  const parts: [number, () => void][] = [];
  const add = (y: number, f: () => void) => parts.push([y, f]);
  const homes = (all: [number, number, number, number, number][]) => { for (const [x, y, w, ht, k] of all) add(cy + y, () => house(cx + x, cy + y, w, ht, k)); };
  const towers = (all: [number, number, number, number, boolean][]) => { for (const [x, y, w, ht, main] of all) add(cy + y, () => tower(cx + x, cy + y, w, ht, main)); };
  if (size <= 1) {
    homes([[-4, 2, 8, 5, 1], [4, 0, 7, 5, 2]]);
    add(cy + 4, () => tree(cx + 3.5, cy + 6));
  } else if (size === 2) {
    towers([[2, -1, 5, 11, true]]);
    homes([[-6, 2, 8, 5, 1], [6, 3, 7, 5, 3], [0, 6, 9, 5, 4]]);
    add(cy, () => tree(cx - 7, cy - 1));
  } else if (size === 3) {
    // A township: a long hall among its houses, and a market stall. No towers yet.
    homes([[-7, -3, 7, 5, 6], [-8, 5, 8, 5, 1], [8, 6, 8, 5, 2]]);
    add(cy - 1, () => hall(cx + 4.5, cy - 1));
    add(cy + 8, () => {
      g.rect(cx - 2.5, cy + 4, 5, 4).fill(0x8a5a2e).stroke({ width: 0.7, color: INK });
      for (let k = 0; k < 4; k++) g.rect(cx - 4 + k * 2, cy + 1, 2, 3).fill(k % 2 ? 0xf4efe2 : 0xc23a2a);
      g.rect(cx - 4, cy + 1, 8, 3).stroke({ width: 0.7, color: INK });
    });
    add(cy + 2, () => tree(cx - 1, cy + 0.5));
  } else if (size === 4) {
    // A town: a tall tower between two watch-towers, and streets of houses.
    towers([[-10, -1, 5, 11, false], [10, -1, 5, 11, false], [0, -2, 6, 14, true]]);
    homes([[-5, 2, 8, 6, 1], [6, 3, 8, 5, 2], [-9, 7, 7, 5, 3], [1, 8, 9, 5, 4], [10, 8, 6, 4, 5]]);
    add(cy + 4, () => tree(cx + 0.5, cy + 4));
  } else {
    // A city: a great building between two spires, four towers, and roofs from wall to wall.
    towers([[-14, -3, 6, 13, false], [14, -3, 6, 13, false], [-7, -2.500, 5, 16, true], [7, -2.500, 5, 16, true], [-13, 11, 5, 8, false], [13, 11, 5, 8, false]]);
    add(cy - 3, () => great(cx, cy - 3));
    homes([[-13, 3, 7, 6, 6], [13, 3, 7, 6, 7], [-5, 3, 8, 6, 1], [5, 3, 8, 6, 2], [-7, 9, 7, 5, 3], [0, 11, 8, 5, 4], [7, 9, 7, 5, 5]]);
    add(cy + 5, () => { tree(cx - 1, cy + 5.5); tree(cx + 10.500, cy + 6); });
  }
  parts.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
}
