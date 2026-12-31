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
const WOMEN: typeof NAMES = {
  norse: {
    aesir: 'Hervor Хервёр Sigrun Сигрун Thyra Тюра Gudrun Гудрун Alfhild Альвхильд Ragna Рагна Lagertha Лагерта Astrid Астрид',
    vanir: 'Ljosa Льоса Alfdis Альвдис Eira Эйра Silfa Сильва Liljan Лильян Sunniva Суннива Alvild Альвильд Freydis Фрейдис',
    jotnar: 'Gridr Грид Jarnsaxa Ярнсакса Hyndla Хюндла Bestla Бестла Gjalp Гьяльп Mardoll Мардёлль Fenja Фенья Menja Менья',
    dvergar: 'Dalla Далла Steinunn Стейнунн Gulla Гулла Bergdis Бергдис Hamra Хамра Oddny Оддню Dagmar Дагмар Tofa Това',
  },
  slavic: {
    aesir: 'Nastasya Настасья Marya Марья Olga Ольга Predslava Предслава Zlata Злата Miroslava Мирослава Vseslava Всеслава Yarina Ярина',
    vanir: 'Berezka Берёзка Verba Верба Kalina Калина Lesya Леся Ivitsa Ивица Rosa Роса Malina Малина Osinka Осинка',
    jotnar: 'Vyuga Вьюга Nochka Ночка Polynya Полынья Zima Зима Marena Марена Tuga Туга Yaga Яга Mgla Мгла',
    dvergar: 'Yashma Яшма Biryuza Бирюза Iskra Искра Slyuda Слюда Agata Агата Yantarka Янтарка Medyanka Медянка Izumruda Изумруда',
  },
  arda: {
    aesir: 'Eldwyn Эльдвин Morgwen Моргвен Theodis Теодис Halwyn Хальвин Ioreva Иорева Berewyn Беревин Aldith Альдит Gilwen Гильвен',
    vanir: 'Aerlinn Аэрлинн Nimlis Нимлис Celevien Келевьен Ithilwen Итильвен Laurelas Лаурелас Merilin Мерилин Talariel Талариэль Silwen Сильвен',
    jotnar: 'Morwath Морват Zirphel Зирфель Azruna Азруна Uldis Ульдис Nazra Назра Shareth Шарет Vashna Вашна Gimzara Гимзара',
    dvergar: 'Frais Фраис Hildrun Хильдрун Dorla Дорла Brynja Брюнья Kolla Колла Nyrna Нюрна Thrais Траис Gerda Герда',
  },
  britain: {
    aesir: 'Enid Энид Gwenllian Гвенллиан Branwen Бранвен Nest Нест Angharad Ангхарад Lunete Лунета Morfydd Морвит Isolde Изольда',
    vanir: 'Aoife Ифа Deirdre Дейрдре Grainne Грайне Niamh Ниав Liadan Лиадан Emer Эмер Fidelma Фидельма Saoirse Сирша',
    jotnar: 'Drusticc Друстик Eithni Этни Derile Дериле Bethoc Бетох Muirgel Муиргел Uoret Уорет Finella Финелла Brigh Бриг',
    dvergar: 'Edith Эдит Hild Хильд Cyneburg Кинебург Wulfrun Вульврун Godgifu Годгиву Mildred Милдред Aethelflaed Этельфлед Osthryth Острит',
  },
};
/** The names of one game, by people. */
const listed = (names: Names): Record<PathId, string[]> =>
  Object.fromEntries(Object.entries(names).map(([p, l]) => [p, l.split(' ').filter((_, i) => i % 2 === 0)])) as Record<PathId, string[]>;
export const heroNamesOf = (game: keyof typeof NAMES): Record<PathId, string[]> => listed(NAMES[game]);
export const heroWomenOf = (game: keyof typeof NAMES): Record<PathId, string[]> => listed(WOMEN[game]);
/** English to Russian, for all the games. */
export const heroNamesRussian = (): Record<string, string> =>
  Object.fromEntries([...Object.values(NAMES), ...Object.values(WOMEN)].flatMap((g) => Object.values(g)).flatMap((l) => { const w = l.split(' '); return w.flatMap((x, i) => (i % 2 ? [] : [[x, w[i + 1]]])); }));
