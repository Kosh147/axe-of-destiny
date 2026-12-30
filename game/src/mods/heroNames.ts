// What the heroes of each people are called in each game, with the Russian beside it: English, Russian, English, Russian…

import type { PathId } from '../core/types';

type Names = Record<PathId, string>;
const NAMES: Record<'norse' | 'slavic' | 'arda' | 'britain', Names> = {
  norse: {
    aesir: 'Ulf Ульв Hrolf Хрольв Ketil Кетиль Sigurd Сигурд Orm Орм Gunnar Гуннар Torstein Торстейн Egil Эгиль Hakon Хакон Skuli Скули',
    vanir: 'Alfarin Альварин Eldrid Эльдрид Solvi Сёльви Finnalf Финнальв Ljosvin Льосвин Hvitvid Хвитвид Gudalf Гудальв Lindar Линдар Alvis Альвис Dagfinn Дагфинн',
    jotnar: 'Thrivald Тривальд Hrimnir Хримнир Geirrod Гейррёд Vafnir Вафнир Skrymir Скрюмир Bergelm Бергельм Starkad Старкад Hyndir Хюндир Grimkel Гримкель Utgeir Утгейр',
    dvergar: 'Dorgrim Доргрим Nyrad Нюрад Fjalar Фьялар Galar Галар Lofar Ловар Nabbi Набби Hornbori Хорнбори Virfir Вирвир Skafid Скавид Althjof Альтьов',
  },
  slavic: {
    aesir: 'Dobromir Добромир Vsevolod Всеволод Yaropolk Ярополк Gostomysl Гостомысл Mstislav Мстислав Boyan Боян Lyutobor Лютобор Tverdislav Твердислав Zhdan Ждан Borislav Борислав',
    vanir: 'Dubrovnik Дубровник Mokhovik Моховик Berezun Березун Listvyan Листвян Khmelnik Хмельник Yasen Ясень Zelenets Зеленец Bereginich Берегинич Orekh Орех Travnik Травник',
    jotnar: 'Morozko Морозко Chernobor Чернобор Kostyr Костырь Likhomir Лихомир Zimobor Зимобор Mrakovit Мраковит Volkodir Волкодир Vecherko Вечерко Temnyak Темняк Kudeyar Кудеяр',
    dvergar: 'Kamnegor Камнегор Rudomir Рудомир Molotilo Молотило Gorynya Горыня Kovalets Ковалец Zlatogor Златогор Kremen Кремень Tolstolob Толстолоб Samotsvet Самоцвет Chudin Чудин',
  },
  arda: {
    aesir: 'Berevald Беревальд Halcar Халкар Torvald Торвальд Edreth Эдрет Garmund Гармунд Ulreth Ульрет Haldan Халдан Folcrim Фолькрим Dervan Дерван Estmar Эстмар',
    vanir: 'Silevar Силевар Aelindor Аэлиндор Nerithil Неритиль Calevorn Калеворн Orliss Орлисс Ithvar Итвар Faelun Фаэлун Miravel Миравель Tharion Тарион Lorsil Лорсиль',
    jotnar: 'Azgrul Азгруль Morghast Моргаст Uldrak Ульдрак Sharbag Шарбаг Varkul Варкул Druzgar Друзгар Nazhur Нажур Skarn Скарн Ghorlag Горлаг Khazmor Хазмор',
    dvergar: 'Brundin Брундин Kharin Кхарин Dromli Дромли Fargrim Фаргрим Thokk Токк Barundi Барунди Gildrek Гильдрек Nordrim Нордрим Umbrek Умбрек Stokkur Стоккур',
  },
  britain: {
    aesir: 'Cadfael Кадваэль Geraint Герайнт Owen Оуэн Rhydderch Ридерх Peredur Передур Bedwyr Бедуир Cynan Кинан Tristan Тристан Urien Уриен Madoc Мадок',
    vanir: 'Fionn Финн Conall Коналл Diarmuid Диармайд Oisin Ойсин Cormac Кормак Fergus Фергус Niall Ниалл Ronan Ронан Lorcan Лоркан Cathal Катал',
    jotnar: 'Bridei Бриде Drust Друст Talorc Талорк Gartnait Гартнайт Uurad Уурад Onuist Онуист Kenneth Кеннет Alpin Альпин Brude Бруде Ciniod Киниод',
    dvergar: 'Edwin Эдвин Oswald Освальд Wulfric Вульфрик Beorn Беорн Leofric Леофрик Penda Пенда Cerdic Кердик Offa Оффа Godric Годрик Hengist Хенгист',
  },
};
/** The names of one game, by people. */
export const heroNamesOf = (game: keyof typeof NAMES): Record<PathId, string[]> =>
  Object.fromEntries(Object.entries(NAMES[game]).map(([p, l]) => [p, l.split(' ').filter((_, i) => i % 2 === 0)])) as Record<PathId, string[]>;
/** English to Russian, for all the games. */
export const heroNamesRussian = (): Record<string, string> =>
  Object.fromEntries(Object.values(NAMES).flatMap((g) => Object.values(g)).flatMap((l) => { const w = l.split(' '); return w.flatMap((x, i) => (i % 2 ? [] : [[x, w[i + 1]]])); }));
