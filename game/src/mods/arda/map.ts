// The north-west of the Midrealm late in the Long Age, drawn in tiles (x to the east, y to the south, 96 by 64)
// and turned into the degrees the map maker reads. Eridor and the Greenshire in the west, the Cloud Mountains and
// Murkwood down the middle, the Lone Mountain in the north-east, Rohar and Gandor in the south, Mardur behind its walls.

import type { EuropeTown } from '../../core/europe';
import type { PathId } from '../../core/types';

type P = [number, number];
const lon = (x: number) => -12 + (x / 96) * 54, lat = (y: number) => 71 - (y / 64) * 36;
const at = (pts: P[]): P[] => pts.map(([x, y]) => [lon(x), lat(y)]);
const wide = (tiles: number) => tiles * (54 / 96);
const tileX = (l: number) => ((l + 12) / 54) * 96, tileY = (l: number) => ((71 - l) / 36) * 64;
const within = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

/** Orodrun, Mount Dread. */
export const MOUNTAIN = { x: 75, y: 43 };

export const WORLD = {
  mainland: at([
    [5, 9], [9, 5], [15, 6], [18, 9], [23, 8], [26, 4], [33, 5], [40, 2.5], [52, 3], [66, 2], [80, 3], [98, 2], [98, 66], [57, 66], [55, 63.5], [51, 62.5], [53, 60.5], [57, 60],
    [56, 57.5], [51, 56], [47, 57], [44, 54], [40, 53], [34, 55], [27, 57], [25, 53], [29, 49], [28, 45], [25, 41], [24, 37], [20, 34], [15, 35], [10, 34], [6, 30], [6, 24.5],
    [10, 22.5], [10.5, 20.5], [6, 20], [3, 15],
  ]),
  islands: [
    at([[1, 10], [3, 9], [3.5, 12], [1.5, 12.5]]), // Himring Isle
    at([[46, 60], [49, 59.5], [48.5, 62], [46, 61.5]]), // Tolvalas
  ],
  waters: [
    at([[81, 27], [87, 25], [92, 27], [91, 31], [85, 33], [82, 30.5]]), // The Sea of Rhûl
    at([[17.5, 11.5], [21, 11], [21.5, 13.6], [18.5, 14]]), // Lake Evenmere
    at([[67.5, 15.4], [69.6, 15.4], [69.6, 18.6], [67.5, 18.6]]), // The Long Lake
    at([[78, 50], [84, 49], [87, 51], [84, 53.4], [79, 53]]), // Núrlen
  ],
  ranges: [
    { line: at([[42, 6], [43, 14], [42.5, 22], [42, 29], [41, 36]]), w: wide(2.4), name: 'The Cloud Mountains' },
    { line: at([[37, 5], [42, 5]]), w: wide(1.6), name: 'The Witch’s Range' },
    { line: at([[48, 5], [56, 6], [64, 5]]), w: wide(1.8), name: 'The Drake Mountains' },
    { line: at([[76, 10], [83, 11]]), w: wide(1.6), name: 'The Hills of Iron' },
    { line: at([[7, 9], [9, 17]]), w: wide(1.8), name: 'The Blue Peaks' }, { line: at([[8, 26], [8, 31]]), w: wide(1.8), name: 'The Lower Blue Peaks' },
    { line: at([[33, 48], [40, 47], [48, 47], [57, 47.5]]), w: wide(2), name: 'The White Horns' },
    { line: at([[70, 38.5], [78, 38], [89, 38.5]]), w: wide(1.7), name: 'The Ash Mountains' },
    { line: at([[68, 40], [68.4, 44.4]]), w: wide(1.6), name: 'The Shadow Wall' }, { line: at([[68.6, 47.6], [70, 53], [76, 56], [86, 57]]), w: wide(1.7), name: 'The Black Wall' },
    { line: at([[25, 16], [31, 15]]), w: wide(1.6), hillsOnly: true, name: 'The Northern Downs' },
    { line: at([[33, 17], [33, 20]]), w: wide(1.3), hillsOnly: true, name: 'The Windy Hills' },
    { line: at([[60, 38], [64, 36]]), w: wide(2), hillsOnly: true, name: 'The Maze of Stone' },
    { line: at([[36, 34], [38, 38]]), w: wide(1.8), hillsOnly: true, name: 'The Hill-men’s Country' },
    { line: at([[56, 18], [60, 18]]), w: wide(1.3), hillsOnly: true, name: 'The Dark Hills' },
  ],
  woods: [
    { line: at([[58, 11], [58, 29]]), w: wide(5.5), name: 'Murkwood' },
    { line: at([[45, 34], [46, 37]]), w: wide(3), name: 'The Wood of the Tree-herds' },
    { line: at([[46.5, 27], [47.5, 30.5]]), w: wide(2.2), name: 'The Golden Wood' },
    { line: at([[66, 44], [66.5, 53]]), w: wide(2.4), name: 'The Moonlit Woods' },
    { line: at([[26, 20.5], [26.4, 23]]), w: wide(1.8), name: 'The Wood That Walks' },
    { line: at([[35, 18], [39.5, 18]]), w: wide(2.3), name: 'The Trolls’ Wood' },
  ],
  riverNames: ['The Andurin', 'The Barleywine', 'The Greywater', 'The Iron River', 'The Eldwash', 'The Swift River', 'The Red Stream', 'The Moon River', 'The Silverbell', 'The South River'],
  seas: [
    { line: at([[83, 29], [90, 29]]), w: wide(3), name: 'The Sea of Rhûl' },
    { line: at([[18, 12.5], [21, 12.5]]), w: wide(1.8), name: 'Lake Evenmere' },
    { line: at([[68.5, 15.5], [68.5, 18.5]]), w: wide(1.5), name: 'The Long Water' },
    { line: at([[80, 51.5], [85, 51.5]]), w: wide(2.2), name: 'Núrlen' },
    { line: at([[37, 57], [46, 60]]), w: wide(3), name: 'The Bay of Swans' },
    { line: at([[4, 21.2], [9.5, 21.2]]), w: wide(1.6), name: 'The Moon Gulf' },
    { line: at([[22, 4], [29, 2]]), w: wide(2.4), name: 'The Frozen Bay' },
    { line: at([[4, 40], [16, 50]]), w: wide(4), name: 'The Sundering Water' },
  ],
  rivers: [
    at([[48, 7], [49, 14], [49.5, 22], [50, 29], [55, 34], [61, 38], [64, 43], [64, 48], [61, 53], [57, 57]]), // Andurin
    at([[21, 14], [24, 18], [23, 24], [21, 30], [20, 34]]), // Brandywine
    at([[41, 15], [37, 21], [33, 29], [28, 35], [24.5, 38]]), // Greyflood
    at([[41, 38], [37, 41], [32, 43], [28, 45]]), // Isen
    at([[44, 37], [50, 41], [57, 41], [62, 41]]), // Eldwash
    at([[67, 13], [68, 19], [74, 23], [81, 28]]), // The Running
    at([[79, 13], [77, 19], [74, 23]]), // The Redwater
    at([[13, 7], [12, 13], [10.5, 21]]), // Lune
    at([[45, 48], [47, 52], [50, 56]]), // Ringló
    at([[74, 58], [66, 59], [57, 60]]), // Harnen
  ],
  forest: (o: number, a: number): number => {
    const x = tileX(o), y = tileY(a);
    if (within(x, y, 53, 10, 63, 30)) return 0.86; // Murkwood
    if (within(x, y, 43, 32, 48, 38)) return 0.85; // Vangorn
    if (within(x, y, 45, 26, 49, 31)) return 0.7; // Lóriven
    if (within(x, y, 65, 43, 68, 53)) return 0.5; // Ithalien
    if (within(x, y, 25, 20, 27, 23)) return 0.8; // The Old Forest
    if (within(x, y, 34, 16, 40, 20)) return 0.42; // The Trollwoods
    if (x < 13) return 0.4;
    if (x > 68 && y > 37 && y < 58) return 0.02;
    if (within(x, y, 41, 39, 61, 46)) return 0.05; // Rohar
    if (y > 57 || x > 70) return 0.1;
    return 0.2;
  },
  /** Barren ground: ash in Mardur, snow in Forothel. */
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
  [T('Minar Tareth', 62, 45, 2, { capital: 'aesir' }), 'Минар Тарет'],
  [T('Caras Galdan', 48, 28, 2, { capital: 'vanir' }), 'Карас Галдан'],
  [T('Barath-gûr', 82, 42, 2, { capital: 'jotnar' }), 'Барат-Гур'],
  [T('Erevor', 66, 11, 2, { capital: 'dvergar' }), 'Эревор'],
  // Temples of the dark cult, which the Black Númendoreans carried ashore.
  [T('Temple of Umvar', 60, 62, 1, M), 'Храм Умвара'], [T('Temple of Rhûl', 89, 22, 1, M), 'Храм Рул'], [T('Temple of Angmor', 34, 7, 1, M), 'Храм Ангмора'],
  [T('Temple of the Eclipse', 72, 31, 1, M), 'Храм Затмения'], [T('Temple of Smoke', 31, 38, 1, M), 'Храм Дыма'], [T('Temple of Far Harrad', 80, 61, 1, M), 'Храм Дальнего Харрада'],
  [T('Temple of the Silent Flame', 15, 30, 1, M), 'Храм Безмолвного Пламени'], [T('Temple of Khant', 93, 53, 1, M), 'Храм Кханта'], [T('Temple of the Sunken Star', 30, 52, 1, M), 'Храм Канувшей Звезды'],
  // Eridor and the Greenshire.
  [T('Holbiton', 20, 20, 2), 'Холбитон'], [T('Great Delving', 16, 21), 'Большой Делвинг'], [T('Tockborough', 19, 23), 'Токборо'], [T('Brockland', 24, 21), 'Брокленд'],
  [T('Bray', 29, 19, 2), 'Брей'], [T('Arket', 31, 17), 'Аркет'], [T('Fornast', 28, 13, 2), 'Форнаст'], [T('Annúvinas', 20, 9), 'Аннувинас'],
  [T('Mithland', 11, 23, 2), 'Митланд'], [T('Harland', 12, 26), 'Харланд'], [T('Forland', 6, 18), 'Форланд'], [T('Balagost', 7, 12), 'Балагост'],
  [T('Thorvin’s Halls', 10, 29), 'Чертоги Торвина'], [T('Tharvad', 32, 31, 2), 'Тарвад'], [T('Lond Dair', 26, 39), 'Лонд Дайр'], [T('Ost-in-Eldil', 38, 26, 2), 'Ост-ин-Эльдиль'],
  [T('Ravendell', 38, 17, 2), 'Равенделл'], [T('Amon Súr', 34, 21), 'Амон Сур'], [T('Carn Dûn', 39, 8), 'Карн Дун'], [T('Sarn Ford', 22, 26), 'Сарнский Брод'],
  // The Cloud Mountains and the Vales of Andurin.
  [T('Kharzud-dûn', 45, 24, 2), 'Кхарзуд-Дун'], [T('Goblinburg', 45, 17), 'Гоблинбург'], [T('Carrack', 51, 16), 'Каррак'],
  [T('Framsborg', 47, 9), 'Фрамсборг'], [T('Mount Gundarad', 45, 7), 'Гора Гундарад'], [T('Glaiden', 51, 23), 'Ирисная Низина'], [T('Rhosgavel', 53, 20), 'Росгавел'],
  // Rhovalion.
  [T('Elf-king’s Halls', 61, 12, 2), 'Чертоги Лесного Короля'], [T('Dale', 68, 13, 2), 'Дейл'], [T('Esgarath', 71, 17, 2), 'Эсгарат'], [T('Dol Gurthul', 55, 28, 2), 'Дол Гуртул'],
  [T('Woodfolk’s Hall', 54, 24), 'Дом Лесовиков'], [T('East Bight', 65, 25), 'Восточная Прогалина'], [T('Iron Hills', 79, 13, 2), 'Железные Холмы'], [T('Dorvinion', 80, 25, 2), 'Дорвиньон'],
  [T('Scorched Heath', 62, 7), 'Иссохшая Пустошь'],
  // Rohar.
  [T('Edovas', 47, 43, 3), 'Эдовас'], [T('Aldborg', 51, 44), 'Алдборг'], [T('Hornborg', 41, 42, 2), 'Хорнборг'], [T('Isenward', 40, 39, 2), 'Изенвард'], [T('Grimslate', 43, 44), 'Гримслейт'],
  [T('Eastemmet', 54, 39), 'Истеммет'], [T('Dunbarrow', 45, 45), 'Дунбарроу'],
  // Gandor.
  [T('Osgaliath', 65, 47, 2), 'Осгалиат'], [T('Pelarvir', 59, 53, 3), 'Пеларвир'], [T('Dol Amrath', 45, 55, 2), 'Дол Амрат'], [T('Lossarvach', 57, 50), 'Лоссарвах'],
  [T('Linvir', 53, 54), 'Линвир'], [T('Eldelland', 48, 54), 'Эльделланд'], [T('Erach', 43, 50), 'Эрах'], [T('Calenbel', 47, 50), 'Каленбел'], [T('Androst', 30, 55), 'Андрост'],
  [T('Hennath Annûr', 66, 41), 'Хеннат Аннур'], [T('Anórion', 56, 43), 'Анорион'],
  // Mardur, Rhûl and the South.
  [T('Minar Morhul', 70, 45, 2), 'Минар Морхул'], [T('Morandon', 70, 36, 2), 'Морандон'], [T('Cireth Ungar', 71, 48), 'Кирет Унгар'], [T('Durthrang', 72, 41), 'Дуртранг'],
  [T('Gorvoroth', 78, 45), 'Горворот'], [T('Núrl', 80, 48, 2), 'Нурл'], [T('Seragost', 88, 46), 'Серагост'], [T('Thaurvand', 86, 54), 'Таурванд'],
  [T('Umvar', 57, 63, 2), 'Умвар'], [T('Harrondor', 64, 57), 'Харрондор'], [T('Harrad Road', 69, 61), 'Харрадский Тракт'], [T('Khant', 90, 50), 'Кхант'],
  [T('Easterling Camp', 84, 35, 2), 'Стан Восточников'], [T('Rhûl', 93, 33), 'Рул'],
];
export const TOWNS: EuropeTown[] = LIST.map(([t]) => t);
export const TOWNS_RU: Record<string, string> = Object.fromEntries(LIST.map(([t, ru]) => [t.name, ru]));
