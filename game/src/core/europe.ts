// The Viking-age map: Europe from Ireland to the Volga lands and from the North Cape to
// Africa, around the year 793. Coasts, ranges and rivers are drawn from rough outlines in
// longitude and latitude; towns stand where they stood. The map is the same in every game.

import { RIVER_DIRS } from './mapgen';
import { tileHash } from './rng';
import type { PathId, TerrainId } from './types';
import { moddable } from './mods';

/** The sheet the world is drawn on: its size in tiles, and the degrees at its edges. */
export const EUROPE = moddable('worldSheet', { width: 96, height: 64, west: -12, east: 42, north: 71, south: 35 });
const toX = (lon: number) => ((lon - EUROPE.west) / (EUROPE.east - EUROPE.west)) * EUROPE.width;
const toY = (lat: number) => ((EUROPE.north - lat) / (EUROPE.north - EUROPE.south)) * EUROPE.height;
const toLon = (x: number) => EUROPE.west + (x / EUROPE.width) * (EUROPE.east - EUROPE.west);
const toLat = (y: number) => EUROPE.north - (y / EUROPE.height) * (EUROPE.north - EUROPE.south);

type Poly = [number, number][];

// ─── Land and water, as [lon, lat] outlines ────────────────────────────────

const MAINLAND: Poly = [
  [-5.6, 36.0], [-6.3, 36.5], [-7.4, 37.2], [-8.9, 37.0], [-8.8, 38.7], [-9.5, 39.4], [-8.9, 41.0], [-8.9, 42.5], [-9.3, 43.0],
  [-8.0, 43.7], [-5.8, 43.6], [-3.8, 43.45], [-1.8, 43.4], [-1.3, 44.5], [-1.2, 46.0], [-2.2, 47.1], [-3.0, 47.5], [-4.7, 48.0],
  [-4.6, 48.6], [-3.0, 48.8], [-1.6, 48.6], [-1.4, 49.7], [0.2, 49.4], [1.5, 50.2], [1.6, 50.9], [3.2, 51.3], [4.2, 52.0],
  [4.7, 52.9], [5.5, 53.4], [7.0, 53.6], [8.6, 53.9], [8.6, 55.3], [8.1, 56.5], [8.6, 57.1], [10.6, 57.7], [10.3, 56.9],
  [10.3, 56.2], [9.8, 55.6], [9.9, 54.8], [10.9, 54.4], [12.3, 54.2], [13.9, 54.1], [14.6, 53.9], [16.5, 54.5], [18.6, 54.7],
  [19.8, 54.4], [21.1, 55.3], [21.1, 56.4], [21.6, 57.4], [22.6, 57.7], [23.9, 57.0], [24.4, 58.3], [23.5, 58.9], [23.4, 59.3],
  [25.0, 59.5], [28.0, 59.5], [30.2, 59.9], [29.0, 60.2], [27.0, 60.5], [24.9, 60.2], [22.9, 59.9], [21.4, 60.6], [21.4, 61.5],
  [21.5, 63.0], [23.0, 64.0], [24.6, 65.0], [25.4, 65.0], [24.2, 65.8], [22.0, 65.6], [21.0, 64.5], [19.5, 63.6], [17.6, 62.4],
  [17.3, 61.0], [17.2, 60.7], [18.6, 60.2], [19.0, 59.7], [18.1, 59.3], [16.6, 58.5], [16.6, 57.5], [16.0, 56.2], [14.7, 56.1],
  [12.9, 55.4], [12.6, 56.2], [11.9, 57.7], [11.2, 58.9], [10.6, 59.4], [10.0, 59.0], [8.2, 58.1], [6.6, 58.1], [5.6, 58.9],
  [5.0, 60.4], [5.0, 61.7], [6.0, 62.5], [8.0, 63.4], [10.0, 64.0], [11.0, 64.9], [12.5, 66.0], [13.5, 67.3], [15.5, 68.4],
  [18.0, 69.6], [21.0, 70.2], [25.8, 71.0], [28.5, 70.9], [31.0, 70.3], [33.0, 69.4], [36.0, 69.1], [41.0, 67.8], [42.5, 67.6],
  [42.5, 36.5], [36.0, 36.6], [34.0, 36.2], [32.0, 36.5], [30.5, 36.6], [29.0, 36.6], [27.4, 37.0], [26.3, 38.3], [26.6, 39.5],
  [26.2, 40.1], [26.0, 40.7], [24.0, 40.8], [23.0, 40.3], [22.6, 40.5], [23.0, 39.2], [23.4, 38.3], [24.0, 38.0], [23.1, 37.6],
  [23.0, 36.5], [22.4, 36.4], [21.7, 36.8], [21.3, 37.8], [21.5, 38.3], [20.8, 38.8], [20.2, 39.5], [19.4, 40.4], [19.5, 41.3],
  [19.0, 42.1], [18.1, 42.6], [16.4, 43.5], [15.2, 44.3], [14.0, 45.1], [13.7, 45.6], [12.3, 45.4], [12.3, 44.5], [13.6, 43.6],
  [14.4, 42.4], [16.0, 41.4], [17.8, 40.7], [18.5, 40.1], [17.2, 40.4], [16.6, 39.6], [17.1, 38.9], [16.1, 38.0], [15.6, 38.3],
  [16.0, 39.5], [15.6, 40.1], [14.3, 40.8], [12.5, 41.8], [11.0, 42.5], [10.5, 43.5], [9.0, 44.4], [7.5, 43.8], [6.0, 43.1],
  [4.8, 43.4], [3.1, 43.1], [3.2, 42.0], [2.2, 41.4], [0.9, 41.0], [-0.3, 39.5], [0.2, 38.7], [-0.5, 38.3], [-0.7, 37.6],
  [-2.1, 36.7], [-4.4, 36.7],
];

const ISLANDS: Poly[] = [
  // Britain.
  [[-5.7, 50.0], [-4.2, 50.4], [-3.0, 50.7], [-1.0, 50.7], [1.4, 51.2], [1.6, 52.0], [1.7, 52.7], [0.4, 53.0], [0.1, 53.6],
    [-1.2, 54.6], [-1.6, 55.6], [-2.1, 56.0], [-2.6, 56.3], [-1.8, 57.5], [-3.3, 57.7], [-4.0, 57.8], [-3.0, 58.6], [-5.0, 58.6],
    [-5.7, 57.5], [-5.6, 56.4], [-6.0, 55.6], [-4.9, 55.0], [-3.5, 54.9], [-3.4, 54.3], [-3.0, 53.5], [-4.6, 53.3], [-4.2, 52.8],
    [-4.1, 52.2], [-5.3, 51.8], [-4.2, 51.6], [-3.0, 51.5], [-4.5, 51.1]],
  // Ireland.
  [[-6.0, 52.1], [-6.3, 53.4], [-6.0, 54.2], [-5.6, 54.6], [-6.2, 55.2], [-7.3, 55.4], [-8.3, 55.1], [-8.6, 54.3], [-10.1, 54.2],
    [-9.5, 53.2], [-10.0, 52.2], [-9.8, 51.5], [-8.2, 51.8], [-7.0, 52.1]],
  // Orkney and Shetland.
  [[-3.5, 58.75], [-2.4, 58.75], [-2.4, 59.35], [-3.5, 59.35]],
  [[-1.7, 59.85], [-0.8, 59.85], [-0.8, 60.8], [-1.7, 60.8]],
  // The Danish islands.
  [[11.0, 55.0], [12.7, 55.1], [12.6, 56.1], [11.0, 55.9]],
  [[9.65, 55.0], [10.9, 55.0], [10.9, 55.65], [9.65, 55.6]],
  // Gotland.
  [[18.0, 56.85], [19.1, 56.85], [19.1, 57.95], [18.0, 57.95]],
  // Corsica, Sardinia, Sicily, the Balearics, Crete and Cyprus.
  [[8.55, 41.35], [9.5, 41.35], [9.5, 43.05], [8.55, 42.5]],
  [[8.3, 38.85], [9.7, 39.0], [9.85, 41.15], [8.15, 40.95]],
  [[12.3, 38.05], [15.65, 38.35], [15.15, 36.6], [12.5, 37.5]],
  [[2.3, 39.25], [3.55, 39.25], [3.55, 39.95], [2.3, 39.95]],
  [[23.4, 35.05], [26.35, 34.95], [26.35, 35.5], [23.4, 35.65]],
  [[32.25, 34.6], [34.6, 34.95], [34.1, 35.7], [32.25, 35.25]],
  // Africa's shore.
  [[-6.9, 34.0], [-6.3, 35.8], [-5.3, 35.95], [-2.0, 35.15], [0.0, 35.95], [3.0, 36.8], [6.5, 37.05], [9.8, 37.35], [11.1, 37.0],
    [10.5, 36.0], [11.1, 35.0], [11.1, 34.0]],
];

const WATERS: Poly[] = [
  // The Black Sea, the Sea of Azov and the straits.
  [[28.0, 41.6], [27.6, 42.5], [28.6, 43.4], [28.6, 44.2], [29.7, 45.2], [30.6, 46.4], [31.8, 46.6], [32.6, 46.0], [32.5, 45.4],
    [33.5, 44.4], [34.5, 44.5], [35.5, 45.0], [36.5, 45.2], [37.5, 44.7], [38.5, 44.3], [40.0, 43.5], [41.6, 42.0], [41.6, 41.4],
    [40.0, 40.9], [37.5, 41.0], [35.5, 41.9], [33.0, 41.8], [31.2, 41.05], [29.2, 41.15]],
  [[35.0, 45.25], [35.5, 46.3], [37.5, 47.15], [39.3, 47.25], [38.2, 46.4], [37.6, 45.6], [36.4, 45.15]],
  [[26.1, 39.95], [26.6, 40.7], [28.6, 41.15], [29.4, 41.35], [29.3, 40.75], [27.2, 40.3], [26.6, 39.95]],
  // The White Sea.
  [[32.5, 67.15], [34.0, 66.6], [38.0, 66.25], [41.0, 66.45], [42.6, 66.9], [42.6, 65.9], [41.0, 65.2], [40.5, 64.45], [38.0, 64.75],
    [36.5, 63.95], [35.0, 64.3], [34.8, 65.2], [34.4, 66.0]],
  // Ladoga and Onega.
  [[30.0, 60.0], [32.9, 60.0], [32.6, 61.8], [30.5, 61.4]],
  [[34.2, 61.0], [36.4, 61.0], [36.0, 62.9], [34.6, 62.6]],
];

// ─── Ranges: [lon, lat] lines with a half-width in degrees ─────────────────

export interface Range { line: Poly; w: number; hillsOnly?: boolean; name?: string }
const RANGES: Range[] = [
  { line: [[7, 58.8], [8, 60.5], [9, 61.8], [12, 63.5], [14, 65.5], [16.5, 67.5], [19, 68.8], [21, 69.4]], w: 1.2, name: 'The Keel' },
  { line: [[5.8, 44.0], [7, 45.8], [9, 46.4], [11, 46.8], [13, 46.8], [15.5, 47.3]], w: 0.9, name: 'The Alps' },
  { line: [[-1.8, 43.0], [0.5, 42.7], [3.0, 42.5]], w: 0.6, name: 'The Pyrenees' },
  { line: [[-7, 43.0], [-4, 43.0]], w: 0.5, hillsOnly: true, name: 'The Cantabrian Hills' },
  { line: [[-4.5, 40.5], [-2, 40.8]], w: 0.5, hillsOnly: true, name: 'The Hills of Castile' },
  { line: [[-4, 37.1], [-2.5, 37.1]], w: 0.4, name: 'The Snowy Range' },
  { line: [[9.0, 44.4], [11, 44], [13, 42.6], [15, 41], [16, 39.3]], w: 0.5, name: 'The Apennines' },
  { line: [[17.5, 48.5], [20, 49.4], [23, 49], [25, 47.8], [26, 46], [24.5, 45.5], [22.5, 45.4]], w: 0.8, name: 'The Carpathians' },
  { line: [[15, 45], [17.5, 43.5], [20, 42], [21, 40.5], [22, 39.5]], w: 0.6, name: 'The Dinaric Mountains' },
  { line: [[22.5, 43.3], [26.5, 42.7]], w: 0.45, name: 'The Haemus' },
  { line: [[37.5, 44.5], [40, 43.6], [42.5, 43]], w: 0.8, name: 'The Caucasus' },
  { line: [[30, 37.2], [33, 37.0], [36, 37.6], [40, 38.2]], w: 0.7, name: 'The Taurus' },
  { line: [[-5.5, 56.5], [-4, 57.3], [-3.5, 58.0]], w: 0.6, hillsOnly: true, name: 'The Highlands' },
  { line: [[-2.2, 53.5], [-2.3, 54.7]], w: 0.35, hillsOnly: true, name: 'The Pennines' },
  { line: [[-3.9, 51.9], [-3.6, 53.0]], w: 0.4, hillsOnly: true, name: 'The Hills of Gwynedd' },
  { line: [[2.5, 45.3], [3.5, 44.6]], w: 0.6, hillsOnly: true, name: 'The Auvergne Hills' },
  { line: [[12.5, 50.3], [16, 50.5]], w: 0.5, hillsOnly: true, name: 'The Ore Hills' },
  { line: [[-5, 34.6], [3, 35.1]], w: 0.5, hillsOnly: true, name: 'The Atlas' },
];

/** Woods that were known by name: a line through them, and how far they reach from it. */
const WOODS: Range[] = [
  { line: [[8.2, 48.0], [8.4, 48.9]], w: 1.1, name: 'The Black Forest' },
  { line: [[10, 51], [13, 51.6]], w: 1.3, name: 'The Hercynian Wood' },
  { line: [[13.2, 57.2], [15.4, 57.4]], w: 1.1, name: 'Tiveden' },
  { line: [[22.6, 53], [25, 53.4]], w: 1.4, name: 'The Old Wood of Bialowieza' },
  { line: [[31, 57.5], [36, 57]], w: 1.6, name: 'Okovsky Forest' },
  { line: [[4.8, 49.9], [6.2, 50.2]], w: 0.9, name: 'The Ardennes' },
];

// ─── Rivers, source to mouth ──────────────────────────────────────────────

const RIVERS: Poly[] = [
  [[9.5, 46.6], [9.5, 47.5], [7.6, 47.6], [8.4, 49.0], [8.3, 50.0], [7.6, 50.4], [6.96, 50.94], [6.2, 51.8], [5.3, 51.97], [4.0, 52.0]], // Rhine
  [[9.7, 48.1], [10.6, 48.4], [12.1, 49.0], [13.5, 48.5], [16.4, 48.2], [18.9, 47.8], [19.0, 46.0], [20.3, 45.2], [22.5, 44.6],
    [24.5, 43.7], [26.5, 44.1], [28.0, 44.5], [28.3, 45.3], [29.9, 45.2]], // Danube
  [[15.6, 50.7], [15.2, 50.0], [14.3, 50.4], [13.8, 51.0], [12.2, 51.9], [11.6, 52.1], [11.0, 53.0], [10.0, 53.55], [8.6, 53.95]], // Elbe
  [[17.6, 49.7], [17.0, 51.1], [15.5, 51.9], [14.6, 52.6], [14.3, 53.5], [14.5, 54.0]], // Oder
  [[19.0, 49.6], [19.9, 50.05], [21.6, 50.6], [21.0, 52.2], [19.5, 52.6], [18.6, 53.4], [18.9, 54.5]], // Vistula
  [[32.0, 56.2], [30.2, 55.6], [28.8, 55.5], [26.5, 55.9], [24.1, 56.9], [23.9, 57.1]], // Dvina
  [[33.0, 55.7], [32.0, 54.8], [30.5, 53.0], [30.5, 50.45], [32.0, 49.4], [35.0, 48.4], [35.2, 47.5], [33.5, 46.8], [32.0, 46.5]], // Dnieper
  [[38.3, 53.8], [39.2, 51.5], [40.8, 50.2], [41.0, 48.5], [40.0, 47.5], [39.3, 47.2]], // Don
  [[31.3, 58.3], [32.3, 60.0]], // Volkhov
  [[42.3, 61.5], [41.5, 63.5], [40.5, 64.5]], // Northern Dvina
  [[4.7, 47.6], [4.0, 48.4], [2.35, 48.85], [1.1, 49.44], [0.0, 49.5]], // Seine
  [[4.2, 44.9], [4.0, 46.4], [3.1, 47.0], [1.9, 47.9], [0.69, 47.39], [-0.6, 47.3], [-1.55, 47.22], [-2.4, 47.25]], // Loire
  [[0.6, 42.8], [1.44, 43.6], [0.2, 44.3], [-0.58, 44.84], [-1.3, 45.6]], // Garonne
  [[8.0, 46.5], [6.5, 46.4], [5.5, 46.0], [4.83, 45.76], [4.8, 44.9], [4.63, 43.68], [4.7, 43.2]], // Rhône
  [[7.1, 44.7], [7.7, 45.07], [9.7, 45.1], [11.0, 45.0], [12.6, 44.95]], // Po
  [[-4.0, 43.0], [-2.4, 42.5], [-0.88, 41.65], [0.5, 40.9], [1.0, 40.7]], // Ebro
  [[-1.8, 40.4], [-4.02, 39.86], [-6.0, 39.7], [-8.0, 39.4], [-9.3, 38.7]], // Tagus
  [[-2.8, 37.9], [-4.78, 37.88], [-5.98, 37.39], [-6.5, 36.7]], // Guadalquivir
  [[-2.8, 41.9], [-4.7, 41.6], [-6.8, 41.1], [-8.9, 41.14]], // Douro
  [[-2.0, 51.7], [-1.2, 51.7], [-0.12, 51.5], [1.0, 51.5]], // Thames
  [[-3.7, 52.5], [-2.7, 52.6], [-2.2, 51.9], [-3.0, 51.4]], // Severn
  [[-7.9, 54.2], [-8.0, 53.4], [-8.4, 52.8], [-9.7, 52.6]], // Shannon
  [[12.0, 43.5], [12.4, 42.7], [12.48, 41.89], [12.1, 41.7]], // Tiber
  [[11.5, 62.6], [11.7, 61.0], [11.2, 59.6], [10.95, 59.1]], // Glomma
  [[13.0, 62.0], [15.0, 60.8], [17.3, 60.65]], // Dalälven
  [[27.0, 67.5], [25.0, 66.2], [24.4, 65.8]], // Kemi
  [[26.0, 53.8], [24.0, 54.0], [23.9, 54.9], [22.0, 55.1], [21.0, 55.3]], // Neman
  [[37.0, 39.8], [34.5, 40.8], [35.9, 41.9]], // Halys
];

/** What the rivers above are called, in the same order. */
const RIVER_NAMES = ['The Rhine', 'The Danube', 'The Elbe', 'The Oder', 'The Vistula', 'The Western Dvina', 'The Dnieper', 'The Don', 'The Volkhov', 'The Northern Dvina', 'The Seine', 'The Loire', 'The Garonne',
  'The Rhone', 'The Po', 'The Ebro', 'The Tagus', 'The Guadalquivir', 'The Douro', 'The Thames', 'The Severn', 'The Shannon', 'The Tiber', 'The Glomma', 'The Dalalven', 'The Kemi', 'The Neman', 'The Halys'];

/** Seas, bays and straits: a line through the water, and how far from it the name may count tiles as its own. */
const SEAS: Range[] = [
  { line: [[1.5, 57.5], [4.5, 54.6]], w: 1.6, name: 'The North Sea' },
  { line: [[-4.5, 49.4], [0.3, 50.3]], w: 0.8, name: 'The Channel' },
  { line: [[-5.5, 44.7], [-2.5, 46.0]], w: 1.4, name: 'The Bay of Biscay' },
  { line: [[-5.2, 54.2], [-5.4, 52.4]], w: 0.8, name: 'The Irish Sea' },
  { line: [[8.0, 57.8], [10.6, 58.3]], w: 0.7, name: 'The Skagerrak' },
  { line: [[11.3, 57.4], [11.8, 56.3]], w: 0.6, name: 'The Kattegat' },
  { line: [[16.6, 55.4], [19.6, 57.0], [20.2, 58.8]], w: 1.1, name: 'The Baltic Sea' },
  { line: [[18.4, 61.0], [20.2, 63.2], [23.0, 65.2]], w: 1.2, name: 'The Gulf of Bothnia' },
  { line: [[23.8, 59.8], [28.6, 60.0]], w: 0.5, name: 'The Gulf of Finland' },
  { line: [[35.6, 65.4], [40.5, 65.8]], w: 0.9, name: 'The White Sea' },
  { line: [[29.8, 43.2], [38.5, 43.0]], w: 1.3, name: 'The Black Sea' },
  { line: [[13.2, 44.6], [18.3, 41.4]], w: 0.8, name: 'The Adriatic' },
  { line: [[24.6, 39.6], [25.4, 36.8]], w: 1.0, name: 'The Aegean' },
  { line: [[10.6, 40.8], [13.6, 39.4]], w: 1.3, name: 'The Tyrrhenian Sea' },
  { line: [[-6.4, 35.9], [-4.4, 36.1]], w: 0.5, name: 'The Pillars of Hercules' },
  { line: [[26.6, 40.3], [29.4, 41.1]], w: 0.5, name: 'The Hellespont' },
  { line: [[30.6, 60.8], [32.3, 60.9]], w: 0.8, name: 'Ladoga' },
  { line: [[34.9, 61.3], [35.6, 62.4]], w: 0.8, name: 'Onega' },
];

// ─── Towns of the age ─────────────────────────────────────────────────────

export interface EuropeTown {
  name: string;
  lon: number;
  lat: number;
  /** 1: a hamlet or village, 2: a market town, 3: a great city. */
  size: 1 | 2 | 3;
  monastery?: boolean;
  /** The seat of a Path's chieftain. */
  capital?: PathId;
}

const T = (name: string, lon: number, lat: number, size: 1 | 2 | 3 = 1, extra: Partial<EuropeTown> = {}): EuropeTown => ({ name, lon, lat, size, ...extra });

export const EUROPE_TOWNS: EuropeTown[] = [
  // The four seats: Men at Birka, the Elves in Ireland, the Dwarves under the Norwegian
  // mountains, the Giants in Bjarmaland by the White Sea.
  T('Birka', 17.5, 59.33, 2, { capital: 'aesir' }),
  T('Áth Cliath', -6.26, 53.35, 2, { capital: 'vanir' }),
  T('Útgard', 40.5, 64.55, 2, { capital: 'jotnar' }),
  T('Nidavellir', 5.6, 61.1, 2, { capital: 'dvergar' }),
  // The houses of monks.
  T('Lindisfarne', -1.8, 55.67, 1, { monastery: true }),
  T('Iona', -6.4, 56.33, 1, { monastery: true }),
  T('Jarrow', -1.48, 54.98, 1, { monastery: true }),
  T('Clonmacnoise', -7.99, 53.33, 1, { monastery: true }),
  T('Skellig', -10.2, 51.8, 1, { monastery: true }),
  T('Mont-Saint-Michel', -1.5, 48.62, 1, { monastery: true }),
  T('Noirmoutier', -2.25, 47.0, 1, { monastery: true }),
  T('Saint Gall', 9.4, 47.42, 1, { monastery: true }),
  T('Monte Cassino', 13.8, 41.49, 1, { monastery: true }),
  // The North.
  T('Hedeby', 9.57, 54.49, 2), T('Ribe', 8.76, 55.33), T('Lejre', 11.97, 55.6, 2), T('Kaupang', 10.1, 59.0),
  T('Lade', 10.4, 63.43), T('Avaldsnes', 5.3, 59.35), T('Lund', 13.2, 55.7), T('Visby', 18.3, 57.64), T('Borg', 13.8, 68.2),
  T('Truso', 19.4, 54.1), T('Wolin', 14.6, 53.85, 2), T('Aldeigjuborg', 32.3, 60.0, 2), T('Holmgard', 31.3, 58.5, 2),
  T('Grobin', 21.2, 56.5), T('Åbo', 22.3, 60.45), T('Kainuu', 25.5, 65.0), T('Hålogaland', 18.9, 69.6), T('Uppsala', 17.6, 60.6),
  T('Gautaland', 12.0, 58.3), T('Hlaðir', 14.6, 64.9), T('Kola', 33.1, 68.9), T('Beloozero', 37.7, 60.0), T('Pskov', 28.33, 57.82),
  // Britain and Ireland.
  T('Jorvik', -1.08, 53.96, 2), T('Lundenwic', -0.12, 51.5, 2), T('Wintanceaster', -1.3, 51.06, 2), T('Cantwaraburh', 1.08, 51.28),
  T('Tamworth', -1.7, 52.6, 2), T('Dunadd', -5.48, 56.1), T('Alt Clut', -4.56, 55.94), T('Chester', -2.9, 53.19),
  T('Exeter', -3.53, 50.72), T('Gipeswic', 1.15, 52.06), T('Birsay', -3.3, 59.1), T('Scone', -3.4, 56.9),
  T('Armagh', -6.65, 54.35), T('Cashel', -7.89, 52.52), T('Corcach', -8.47, 51.9), T('Luimneach', -8.63, 52.66),
  // The Franks and the Saxons.
  T('Paris', 2.35, 48.85, 2), T('Aachen', 6.08, 50.78, 3), T('Rouen', 1.1, 49.44, 2), T('Quentovic', 1.75, 50.5, 2),
  T('Dorestad', 5.33, 51.97, 2), T('Cologne', 6.96, 50.94, 2), T('Mainz', 8.27, 50.0, 2), T('Reims', 4.03, 49.26),
  T('Orléans', 1.9, 47.9, 2), T('Tours', 0.69, 47.39), T('Nantes', -1.55, 47.22, 2), T('Bordeaux', -0.58, 44.84, 2),
  T('Toulouse', 1.44, 43.6, 2), T('Narbonne', 3.0, 43.18), T('Arles', 4.63, 43.68), T('Marseille', 5.37, 43.3, 2),
  T('Lyon', 4.83, 45.76, 2), T('Strasbourg', 7.75, 48.58), T('Regensburg', 12.1, 49.0, 2), T('Salzburg', 13.05, 47.8),
  T('Magdeburg', 11.6, 52.1), T('Hammaburg', 10.0, 53.55), T('Bremen', 8.8, 53.08), T('Paderborn', 8.75, 51.72),
  // Al-Andalus and Asturias.
  T('Córdoba', -4.78, 37.88, 3), T('Toledo', -4.02, 39.86, 2), T('Ishbiliya', -5.98, 37.39, 2), T('Al-Ushbuna', -9.14, 38.72),
  T('Saraqusta', -0.88, 41.65, 2), T('Valencia', -0.38, 39.47), T('Oviedo', -5.84, 43.36), T('Barcelona', 2.17, 41.39, 2),
  T('Mérida', -6.34, 38.92), T('Pamplona', -1.64, 42.81), T('Santiago', -8.54, 42.88), T('Mayurqa', 2.9, 39.6),
  // Italy and the islands.
  T('Rome', 12.48, 41.89, 3), T('Pavia', 9.16, 45.19, 2), T('Venice', 12.33, 45.44, 2), T('Ravenna', 12.2, 44.42),
  T('Naples', 14.27, 40.85, 2), T('Spoleto', 12.74, 42.74), T('Bari', 16.87, 41.12), T('Palermo', 13.36, 38.12, 2),
  T('Syracuse', 15.29, 37.08), T('Cagliari', 9.11, 39.22), T('Genoa', 8.93, 44.4), T('Aléria', 9.4, 42.1),
  // The Greeks, the Bulgars and Anatolia.
  T('Miklagard', 28.97, 41.01, 3), T('Thessaloniki', 22.94, 40.64, 2), T('Athens', 23.73, 37.98), T('Dyrrachium', 19.45, 41.32),
  T('Spalato', 16.44, 43.51), T('Pliska', 27.12, 43.38, 2), T('Serdica', 23.32, 42.7), T('Nicaea', 29.72, 40.43),
  T('Smyrna', 27.14, 38.42, 2), T('Ancyra', 32.86, 39.93), T('Trebizond', 39.72, 40.95, 2), T('Sinope', 35.15, 42.0),
  T('Chersonesos', 33.49, 44.61), T('Attaleia', 30.7, 36.88), T('Iconium', 32.49, 37.87), T('Caesarea', 35.48, 38.73),
  T('Gortyn', 24.95, 35.1), T('Constantia', 33.9, 35.18),
  // The lands of the Slavs and the river-roads east.
  T('Praha', 14.42, 50.09), T('Kraków', 19.94, 50.06), T('Gniezno', 17.6, 52.53), T('Kænugard', 30.52, 50.45, 2),
  T('Smolensk', 32.04, 54.78), T('Polotsk', 28.79, 55.49), T('Rostov', 39.41, 57.18), T('Chernigov', 31.29, 51.49),
  T('Vindobona', 16.37, 48.2), T('The Avar Ring', 19.0, 47.0, 2), T('Sirmium', 19.6, 45.0), T('Tmutarakan', 36.7, 45.2),
  T('Sarkel', 41.3, 47.6), T('Murom', 41.9, 55.6),
  // Africa.
  T('Kairouan', 10.1, 35.68, 2), T('Sebta', -5.31, 35.89), T('Tahert', 1.3, 35.4), T('Tunis', 10.2, 36.8),
];

// ─── Building the map ─────────────────────────────────────────────────────

function inside(p: Poly, lon: number, lat: number): boolean {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function distToLine(line: Poly, lon: number, lat: number): number {
  let best = Infinity;
  for (let k = 0; k < line.length - 1; k++) {
    const [ax, ay] = line[k], [bx, by] = line[k + 1];
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((lon - ax) * dx + (lat - ay) * dy) / L));
    best = Math.min(best, Math.hypot(lon - (ax + t * dx), lat - (ay + t * dy)));
  }
  return best;
}

/** Smooth noise from the tile hash on a lattice of `cell` tiles: the same in every game. */
function noise(x: number, y: number, cell: number, salt: number): number {
  const gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
  const s = (t: number) => t * t * (3 - 2 * t);
  const h = (a: number, b: number) => tileHash(a, b, salt);
  const top = h(x0, y0) + (h(x0 + 1, y0) - h(x0, y0)) * s(fx);
  const bot = h(x0, y0 + 1) + (h(x0 + 1, y0 + 1) - h(x0, y0 + 1)) * s(fx);
  return top + (bot - top) * s(fy);
}

/** How much of the land is under trees, by region. */
function forestBias(lon: number, lat: number): number {
  if (lat < 37.5 && lon < 12) return 0.02; // Africa
  if (lat > 55 && lon > 20) return 0.62;
  if (lat > 57 && lon <= 20) return 0.58;
  if (lat > 44 && lat < 50.5 && lon > 30) return 0.06; // the steppe
  if (lat < 41.5 && lon > 26) return 0.1; // Anatolia
  if (lon < -2 && lat > 50 && lat < 60) return lon < -5.8 ? 0.18 : 0.26;
  if (lat < 44 && lon < 4) return 0.14; // Iberia
  if (lat < 46 && lon > 7 && lon < 19) return 0.22; // Italy
  if (lat > 47 && lat <= 55 && lon > 6 && lon <= 30) return 0.48;
  if (lat < 46 && lon >= 19) return 0.34; // the Balkans
  return 0.3;
}

/** Cold or barren ground. */
const frozen = (lat: number, _lon: number, chance: number) => lat >= 68.5 || (lat >= 66 && chance < 0.6);

/** The land itself, for a modification with a world of its own. */
const WORLD = moddable('worldMap', { mainland: MAINLAND, islands: ISLANDS, waters: WATERS, ranges: RANGES, woods: WOODS, rivers: RIVERS, riverNames: RIVER_NAMES, seas: SEAS, forest: forestBias, frozen });

/** The ranges and woods with a name that a tile of this world lies in, the nearest first. */
export function namedLandsAt(x: number, y: number): { name: string; wood: boolean; hills: boolean }[] {
  const lat = toLat(y + 0.5), lon = toLon(x + 0.5);
  const near = (list: Range[], wood: boolean) => list.filter((r) => r.name).map((r) => ({ name: r.name!, wood, hills: !!r.hillsOnly, d: distToLine(r.line, lon, lat) / r.w })).filter((r) => r.d < 1);
  return [...near(WORLD.ranges, false), ...near(WORLD.woods, true)].sort((a, b) => a.d - b.d);
}
/** The sea, bay or strait of the atlas that a tile belongs to. */
export function namedSeaAt(x: number, y: number): string | null {
  const lat = toLat(y + 0.5), lon = toLon(x + 0.5);
  let best: string | null = null, least = 1;
  for (const r of WORLD.seas) { const d = distToLine(r.line, lon, lat) / r.w; if (d < least) { least = d; best = r.name!; } }
  return best;
}
/** Which of the atlas's rivers these tiles are the bed of, if any: its place in the list. */
export function namedRiver(tiles: { x: number; y: number }[], taken: Set<number>): string | null {
  const reach = 1.3 * (EUROPE.east - EUROPE.west) / EUROPE.width;
  let best = -1, most = 0.6;
  WORLD.rivers.forEach((line, k) => {
    if (taken.has(k)) return;
    const share = tiles.filter((q) => distToLine(line, toLon(q.x + 0.5), toLat(q.y + 0.5)) < reach).length / tiles.length;
    if (share > most) { most = share; best = k; }
  });
  if (best < 0 || !WORLD.riverNames[best]) return null;
  taken.add(best);
  return WORLD.riverNames[best];
}
/** Every such name, for checking translations. */
export const namedLands = (): string[] => [...WORLD.ranges, ...WORLD.woods, ...WORLD.seas].flatMap((r) => (r.name ? [r.name] : [])).concat(WORLD.riverNames);

export interface EuropeMap {
  terrain: TerrainId[];
  rivers: number[];
  /** Towns placed on their tiles, in EUROPE_TOWNS order (towns that would crowd another are left out). */
  towns: (EuropeTown & { x: number; y: number })[];
}

export function europeMap(): EuropeMap {
  const { width: w, height: h } = EUROPE;
  const terrain: TerrainId[] = new Array(w * h).fill('ocean');
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      // Sample a little off the centre so coasts are ragged rather than stepped.
      const lon = toLon(x + 0.5 + (noise(x, y, 2, 11) - 0.5) * 0.7), lat = toLat(y + 0.5 + (noise(x, y, 2, 12) - 0.5) * 0.7);
      const land = (inside(WORLD.mainland, lon, lat) || WORLD.islands.some((p) => inside(p, lon, lat))) && !WORLD.waters.some((p) => inside(p, lon, lat));
      if (!land) continue;
      const clat = toLat(y + 0.5), clon = toLon(x + 0.5);
      let t: TerrainId = 'grass';
      for (const r of WORLD.ranges) {
        const d = distToLine(r.line, clon, clat);
        if (d < r.w * 0.55 && !r.hillsOnly && noise(x, y, 2, 13) > 0.25) { t = 'mountains'; break; }
        if (d < r.w) t = 'hills';
      }
      if (t === 'grass') {
        if (WORLD.frozen(clat, clon, noise(x, y, 3, 14))) t = 'tundra';
        else if (noise(x, y, 3, 15) < WORLD.forest(clon, clat)) t = 'forest';
        else if (noise(x, y, 2, 16) > 0.88) t = 'hills';
      }
      terrain[y * w + x] = t;
    }

  // Rivers, traced tile by tile in straight steps until they reach the sea or another river.
  const rivers: number[] = new Array(w * h).fill(0);
  for (const line of WORLD.rivers) {
    const tiles: number[] = [];
    const push = (x: number, y: number) => {
      const i = y * w + x;
      // A river that doubles back on a tile it already crossed cuts the loop out.
      const seen = tiles.indexOf(i);
      if (seen >= 0) tiles.length = seen + 1;
      else tiles.push(i);
    };
    let cx = Math.floor(toX(line[0][0])), cy = Math.floor(toY(line[0][1]));
    push(cx, cy);
    for (const [lon, lat] of line.slice(1)) {
      const tx = Math.floor(toX(lon)), ty = Math.floor(toY(lat));
      while (cx !== tx || cy !== ty) {
        // Step along whichever axis is further from the target.
        if (Math.abs(tx - cx) >= Math.abs(ty - cy)) cx += Math.sign(tx - cx);
        else cy += Math.sign(ty - cy);
        push(cx, cy);
      }
    }
    for (let k = 0; k < tiles.length - 1; k++) {
      const i = tiles[k], n = tiles[k + 1];
      if (terrain[i] === 'ocean') break;
      if (terrain[i] === 'mountains') terrain[i] = 'hills';
      if (rivers[i]) break; // joined a river already drawn
      const dx = (n % w) - (i % w), dy = Math.floor(n / w) - Math.floor(i / w);
      rivers[i] = 1 + RIVER_DIRS.findIndex(([ax, ay]) => ax === dx && ay === dy);
      if (terrain[n] === 'ocean') break;
    }
  }

  // Towns: on their own tile, or the nearest dry tile that is not a mountain peak.
  const towns: EuropeMap['towns'] = [];
  for (const t of EUROPE_TOWNS) {
    let bx = -1, by = -1, bd = Infinity;
    const x0 = toX(t.lon), y0 = toY(t.lat);
    for (let dy = -3; dy <= 3; dy++)
      for (let dx = -3; dx <= 3; dx++) {
        const x = Math.floor(x0) + dx, y = Math.floor(y0) + dy;
        if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue;
        const tt = terrain[y * w + x];
        if (tt === 'ocean' || tt === 'mountains') continue;
        const d = Math.hypot(x + 0.5 - x0, y + 0.5 - y0);
        if (d < bd) { bd = d; bx = x; by = y; }
      }
    if (bx < 0) continue;
    // Two towns may not share a tile or stand side by side.
    if (towns.some((o) => Math.max(Math.abs(o.x - bx), Math.abs(o.y - by)) < 2)) continue;
    towns.push({ ...t, x: bx, y: by });
  }
  return { terrain, rivers, towns };
}

// What a modification may change (see core/mods.ts).
moddable('europeTowns', EUROPE_TOWNS);
