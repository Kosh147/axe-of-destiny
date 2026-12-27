// The north-west of Middle-earth late in the Third Age, drawn in tiles (x to the east, y to the south, 96 by 64)
// and turned into the degrees the map maker reads. Eriador and the Shire in the west, the Misty Mountains and
// Mirkwood down the middle, the Lonely Mountain in the north-east, Rohan and Gondor in the south, Mordor behind its walls.

import type { EuropeTown } from '../../core/europe';
import type { PathId } from '../../core/types';

type P = [number, number];
const lon = (x: number) => -12 + (x / 96) * 54, lat = (y: number) => 71 - (y / 64) * 36;
const at = (pts: P[]): P[] => pts.map(([x, y]) => [lon(x), lat(y)]);
const wide = (tiles: number) => tiles * (54 / 96);
const tileX = (l: number) => ((l + 12) / 54) * 96, tileY = (l: number) => ((71 - l) / 36) * 64;
const within = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

/** Orodruin, Mount Doom. */
export const MOUNTAIN = { x: 75, y: 43 };

export const WORLD = {
  mainland: at([
    [5, 9], [9, 5], [15, 6], [18, 9], [23, 8], [26, 4], [33, 5], [40, 2.5], [52, 3], [66, 2], [80, 3], [98, 2], [98, 66], [57, 66], [55, 63.5], [51, 62.5], [53, 60.5], [57, 60],
    [56, 57.5], [51, 56], [47, 57], [44, 54], [40, 53], [34, 55], [27, 57], [25, 53], [29, 49], [28, 45], [25, 41], [24, 37], [20, 34], [15, 35], [10, 34], [6, 30], [6, 24.5],
    [10, 22.5], [10.5, 20.5], [6, 20], [3, 15],
  ]),
  islands: [
    at([[1, 10], [3, 9], [3.5, 12], [1.5, 12.5]]), // Himling
    at([[46, 60], [49, 59.5], [48.5, 62], [46, 61.5]]), // Tolfalas
  ],
  waters: [
    at([[81, 27], [87, 25], [92, 27], [91, 31], [85, 33], [82, 30.5]]), // The Sea of Rhûn
    at([[17.5, 11.5], [21, 11], [21.5, 13.6], [18.5, 14]]), // Lake Evendim
    at([[67.5, 15.4], [69.6, 15.4], [69.6, 18.6], [67.5, 18.6]]), // The Long Lake
    at([[78, 50], [84, 49], [87, 51], [84, 53.4], [79, 53]]), // Núrnen
  ],
  ranges: [
    { line: at([[42, 6], [43, 14], [42.5, 22], [42, 29], [41, 36]]), w: wide(2.4) }, // The Misty Mountains
    { line: at([[37, 5], [42, 5]]), w: wide(1.6) }, // Angmar
    { line: at([[48, 5], [56, 6], [64, 5]]), w: wide(1.8) }, // The Grey Mountains
    { line: at([[76, 10], [83, 11]]), w: wide(1.6) }, // The Iron Hills
    { line: at([[7, 9], [9, 17]]), w: wide(1.8) }, { line: at([[8, 26], [8, 31]]), w: wide(1.8) }, // The Blue Mountains, and the gulf between
    { line: at([[33, 48], [40, 47], [48, 47], [57, 47.5]]), w: wide(2) }, // The White Mountains
    { line: at([[70, 38.5], [78, 38], [89, 38.5]]), w: wide(1.7) }, // Ered Lithui
    { line: at([[68, 40], [68.4, 44.4]]), w: wide(1.6) }, { line: at([[68.6, 47.6], [70, 53], [76, 56], [86, 57]]), w: wide(1.7) }, // Ephel Dúath, with the pass of Morgul
    { line: at([[25, 16], [31, 15]]), w: wide(1.6), hillsOnly: true }, // The North Downs
    { line: at([[33, 17], [33, 20]]), w: wide(1.3), hillsOnly: true }, // The Weather Hills
    { line: at([[60, 38], [64, 36]]), w: wide(2), hillsOnly: true }, // The Emyn Muil
    { line: at([[36, 34], [38, 38]]), w: wide(1.8), hillsOnly: true }, // Dunland
    { line: at([[56, 18], [60, 18]]), w: wide(1.3), hillsOnly: true }, // The Mountains of Mirkwood
  ],
  rivers: [
    at([[48, 7], [49, 14], [49.5, 22], [50, 29], [55, 34], [61, 38], [64, 43], [64, 48], [61, 53], [57, 57]]), // Anduin
    at([[21, 14], [24, 18], [23, 24], [21, 30], [20, 34]]), // Brandywine
    at([[41, 15], [37, 21], [33, 29], [28, 35], [24.5, 38]]), // Greyflood
    at([[41, 38], [37, 41], [32, 43], [28, 45]]), // Isen
    at([[44, 37], [50, 41], [57, 41], [62, 41]]), // Entwash
    at([[67, 13], [68, 19], [74, 23], [81, 28]]), // The Running
    at([[79, 13], [77, 19], [74, 23]]), // The Redwater
    at([[13, 7], [12, 13], [10.5, 21]]), // Lune
    at([[45, 48], [47, 52], [50, 56]]), // Ringló
    at([[74, 58], [66, 59], [57, 60]]), // Harnen
  ],
  forest: (o: number, a: number): number => {
    const x = tileX(o), y = tileY(a);
    if (within(x, y, 53, 10, 63, 30)) return 0.86; // Mirkwood
    if (within(x, y, 43, 32, 48, 38)) return 0.85; // Fangorn
    if (within(x, y, 45, 26, 49, 31)) return 0.7; // Lórien
    if (within(x, y, 65, 43, 68, 53)) return 0.5; // Ithilien
    if (within(x, y, 25, 20, 27, 23)) return 0.8; // The Old Forest
    if (within(x, y, 34, 16, 40, 20)) return 0.42; // The Trollshaws
    if (x < 13) return 0.4;
    if (x > 68 && y > 37 && y < 58) return 0.02;
    if (within(x, y, 41, 39, 61, 46)) return 0.05; // Rohan
    if (y > 57 || x > 70) return 0.1;
    return 0.2;
  },
  /** Barren ground: ash in Mordor, snow in Forochel. */
  frozen: (a: number, o: number, chance: number): boolean => {
    const x = tileX(o), y = tileY(a);
    return (x > 69 && y > 39 && y < 49 && chance < 0.86) || (y < 6.5 && chance < 0.65);
  },
};

const T = (name: string, x: number, y: number, size: 1 | 2 | 3 = 1, extra: { monastery?: boolean; capital?: PathId } = {}): EuropeTown => ({ name, lon: lon(x + 0.5), lat: lat(y + 0.5), size, ...extra });
const M = { monastery: true };

/** Each town with its Russian name. */
const LIST: [EuropeTown, string][] = [
  // The four seats.
  [T('Minas Tirith', 62, 45, 2, { capital: 'aesir' }), 'Минас Тирит'],
  [T('Caras Galadhon', 48, 28, 2, { capital: 'vanir' }), 'Карас Галадон'],
  [T('Barad-dûr', 82, 42, 2, { capital: 'jotnar' }), 'Барад-Дур'],
  [T('Erebor', 66, 11, 2, { capital: 'dvergar' }), 'Эребор'],
  // Temples of the dark cult, which the Black Númenóreans carried ashore.
  [T('Temple of Umbar', 60, 62, 1, M), 'Храм Умбара'], [T('Temple of Rhûn', 89, 22, 1, M), 'Храм Рун'], [T('Temple of Angmar', 34, 7, 1, M), 'Храм Ангмара'],
  [T('Temple of the Eclipse', 72, 31, 1, M), 'Храм Затмения'], [T('Temple of Smoke', 31, 38, 1, M), 'Храм Дыма'], [T('Temple of Far Harad', 80, 61, 1, M), 'Храм Дальнего Харада'],
  [T('Temple of the Silent Flame', 15, 30, 1, M), 'Храм Безмолвного Пламени'], [T('Temple of Khand', 93, 53, 1, M), 'Храм Кханда'], [T('Temple of the Sunken Star', 30, 52, 1, M), 'Храм Канувшей Звезды'],
  // Eriador and the Shire.
  [T('Hobbiton', 20, 20, 2), 'Хоббитон'], [T('Michel Delving', 16, 21), 'Мичел Делвинг'], [T('Tuckborough', 19, 23), 'Такборо'], [T('Buckland', 24, 21), 'Бакленд'],
  [T('Bree', 29, 19, 2), 'Бри'], [T('Archet', 31, 17), 'Арчет'], [T('Fornost', 28, 13, 2), 'Форност'], [T('Annúminas', 20, 9), 'Аннуминас'],
  [T('Mithlond', 11, 23, 2), 'Митлонд'], [T('Harlond', 12, 26), 'Харлонд'], [T('Forlond', 6, 18), 'Форлонд'], [T('Belegost', 7, 12), 'Белегост'],
  [T('Thorin’s Halls', 10, 29), 'Чертоги Торина'], [T('Tharbad', 32, 31, 2), 'Тарбад'], [T('Lond Daer', 26, 39), 'Лонд Даэр'], [T('Ost-in-Edhil', 38, 26, 2), 'Ост-ин-Эдиль'],
  [T('Rivendell', 38, 17, 2), 'Ривенделл'], [T('Amon Sûl', 34, 21), 'Амон Сул'], [T('Carn Dûm', 39, 8), 'Карн Дум'], [T('Sarn Ford', 22, 26), 'Сарнский Брод'],
  // The Misty Mountains and the Vales of Anduin.
  [T('Khazad-dûm', 45, 24, 2), 'Кхазад-Дум'], [T('Goblin-town', 45, 17), 'Гоблинтаун'], [T('Carrock', 51, 16), 'Каррок'],
  [T('Framsburg', 47, 9), 'Фрамсбург'], [T('Mount Gundabad', 45, 7), 'Гора Гундабад'], [T('Gladden', 51, 23), 'Ирисная Низина'], [T('Rhosgobel', 53, 20), 'Росгобел'],
  // Rhovanion.
  [T('Elvenking’s Halls', 61, 12, 2), 'Чертоги Лесного Короля'], [T('Dale', 68, 13, 2), 'Дейл'], [T('Esgaroth', 71, 17, 2), 'Эсгарот'], [T('Dol Guldur', 55, 28, 2), 'Дол Гулдур'],
  [T('Woodmen’s Hall', 54, 24), 'Дом Лесовиков'], [T('East Bight', 65, 25), 'Восточная Прогалина'], [T('Iron Hills', 79, 13, 2), 'Железные Холмы'], [T('Dorwinion', 80, 25, 2), 'Дорвинион'],
  [T('Withered Heath', 62, 7), 'Иссохшая Пустошь'],
  // Rohan.
  [T('Edoras', 47, 43, 3), 'Эдорас'], [T('Aldburg', 51, 44), 'Алдбург'], [T('Hornburg', 41, 42, 2), 'Хорнбург'], [T('Isengard', 40, 39, 2), 'Изенгард'], [T('Grimslade', 43, 44), 'Гримслейд'],
  [T('Eastemnet', 54, 39), 'Истемнет'], [T('Dunharrow', 45, 45), 'Дунхарроу'],
  // Gondor.
  [T('Osgiliath', 65, 47, 2), 'Осгилиат'], [T('Pelargir', 59, 53, 3), 'Пеларгир'], [T('Dol Amroth', 45, 55, 2), 'Дол Амрот'], [T('Lossarnach', 57, 50), 'Лоссарнах'],
  [T('Linhir', 53, 54), 'Линхир'], [T('Edhellond', 48, 54), 'Эделлонд'], [T('Erech', 43, 50), 'Эрех'], [T('Calembel', 47, 50), 'Калембел'], [T('Andrast', 30, 55), 'Андраст'],
  [T('Henneth Annûn', 66, 41), 'Хеннет Аннун'], [T('Anórien', 56, 43), 'Анориэн'],
  // Mordor, Rhûn and the South.
  [T('Minas Morgul', 70, 45, 2), 'Минас Моргул'], [T('Morannon', 70, 36, 2), 'Мораннон'], [T('Cirith Ungol', 71, 48), 'Кирит Унгол'], [T('Durthang', 72, 41), 'Дуртанг'],
  [T('Gorgoroth', 78, 45), 'Горгорот'], [T('Núrn', 80, 48, 2), 'Нурн'], [T('Seregost', 88, 46), 'Серегост'], [T('Thaurband', 86, 54), 'Таурбанд'],
  [T('Umbar', 57, 63, 2), 'Умбар'], [T('Harondor', 64, 57), 'Харондор'], [T('Harad Road', 69, 61), 'Харадский Тракт'], [T('Khand', 90, 50), 'Кханд'],
  [T('Easterling Camp', 84, 35, 2), 'Стан Вастаков'], [T('Rhûn', 93, 33), 'Рун'],
];
export const TOWNS: EuropeTown[] = LIST.map(([t]) => t);
export const TOWNS_RU: Record<string, string> = Object.fromEntries(LIST.map(([t, ru]) => [t.name, ru]));
