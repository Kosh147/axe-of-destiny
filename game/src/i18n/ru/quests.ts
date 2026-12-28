// The gods and their quests in Russian.

import '../../content/quests';
import type { QuestDef } from '../../content/quests';
import { tableOf } from '../../core/mods';

export const GODS: Record<string, string> = {
  'Sif': 'Сив',
  'Baldr': 'Бальдр',
  'Nerthus': 'Нертус',
  'Ód': 'Од',
  'Gunnlöd': 'Гуннлёд',
  'Vafthrúdnir': 'Вафтруднир',
  'Dáinn': 'Даинн',
  'The Four Dwarves': 'Четыре карлика',
  'Mímir': 'Мимир',
  'Odin': 'Один', 'Thor': 'Тор', 'Frigg': 'Фригг', 'Tyr': 'Тюр', 'Loki': 'Локи', 'Freyr': 'Фрейр', 'Freya': 'Фрейя',
  'Njörd': 'Ньёрд', 'Heimdall': 'Хеймдалль', 'Bragi': 'Браги', 'Forseti': 'Форсети', 'Hermod': 'Хермод', 'Idunn': 'Идунн',
  'Ullr': 'Улль', 'Vidar': 'Видар', 'Váli': 'Вали', 'Magni': 'Магни', 'Nanna': 'Нанна', 'Gróa': 'Гроа', 'Thjalfi': 'Тьяльви',
  'Ratatosk': 'Рататоск', 'Völund': 'Вёлунд', 'Gersemi': 'Герсеми', 'Fjölnir': 'Фьёльнир', 'Kvasir': 'Квасир',
  'Skírnir': 'Скирнир', 'Sjöfn': 'Сьёвн', 'Byggvir': 'Бюггвир', 'Heid': 'Хейд', 'Gullveig': 'Гулльвейг', 'Jörd': 'Йорд',
  'Ægir': 'Эгир', 'Skadi': 'Скади', 'Suttung': 'Суттунг', 'Hrungnir': 'Хрунгнир', 'Angrboda': 'Ангрбода', 'Thrym': 'Трюм',
  'Hyrrokkin': 'Хюрроккин', 'Skrýmir': 'Скрюмир', 'Thiazi': 'Тьяцци', 'Geirröd': 'Гейррёд', 'Hel': 'Хель', 'Fenrir': 'Фенрир',
  'Jörmungand': 'Ёрмунганд', 'Surt': 'Сурт', 'Gerd': 'Герд', 'Fjalar': 'Фьялар', 'Galar': 'Галар', 'Alvíss': 'Альвис',
  'Sindri': 'Синдри', 'Brokkr': 'Брокк', 'Nýi': 'Нюи', 'Dvalin': 'Двалин', 'Eitri': 'Эйтри', 'The Sons of Ivaldi': 'Сыновья Ивальди',
  'Durin': 'Дурин', 'Regin': 'Регин', 'Fáfnir': 'Фафнир', 'Andvari': 'Андвари', 'Mótsognir': 'Мотсогнир', 'Hreidmar': 'Хрейдмар',
  'Höd': 'Хёд', 'Gná': 'Гна', 'Gefjon': 'Гефьон', 'Hnoss': 'Хносс', 'Garm': 'Гарм', 'Útgarda-Loki': 'Утгарда-Локи', 'Gymir': 'Гюмир',
};

const EPITHETS: Record<string, string> = {
  'the Golden-haired': 'Златовласая',
  'the Shining': 'Сияющий',
  'of the Veiled Wagon': 'Из крытой повозки',
  'the Wayfarer': 'Странствующий',
  'Suttung’s Daughter': 'Дочь Суттунга',
  'Thiazi’s Daughter': 'Дочь Тьяцци',
  'Mighty in Riddles': 'Сильный в загадках',
  'Maker of the Battle-boar': 'Творец боевого вепря',
  'Holders of the Sky': 'Держатели неба',
  'the Precious': 'Драгоценная',
  'Maker of Tyrfing': 'Творец Тюрфинга',
  'the Whispering Head': 'Шепчущая голова',
  'the Snow-shoe Huntress': 'Лыжница-охотница', 'Mistress of Seidr': 'Хозяйка сейда', 'Father of Gerd': 'Отец Герд',
  'Keeper of the Well': 'Хранитель источника', 'the Mead-thief': 'Похититель мёда', 'the Wanderer': 'Странник',
  'the Spear-bearer': 'Копьеносец', 'Lady of the Brisingamen': 'Владычица Брисингамена',
  'the Smith': 'Кузнец', 'the Gossip of the Tree': 'Сплетник Древа', 'the Swift Runner': 'Быстроногий', 'the Seeress': 'Провидица',
  'the Faithful': 'Верная', 'Son of Thor': 'Сын Тора', 'the Avenger': 'Мститель', 'the Silent': 'Молчаливый', 'the Bowman': 'Лучник',
  'the Watchman': 'Страж', 'the Skald': 'Скальд', 'the Lawgiver': 'Законник', 'Keeper of Apples': 'Хранительница яблок',
  'the Bold': 'Смелый', 'the Sea-brewer': 'Морской пивовар', 'the Sly One': 'Хитрец', 'the One-handed': 'Однорукий',
  'the Thunderer': 'Громовержец', 'Queen of Asgard': 'Царица Асгарда', 'the All-father': 'Всеотец', 'the Treasure': 'Сокровище',
  'Son of Freyr': 'Сын Фрейра', 'the Wise': 'Мудрый', 'Lady of the Vanir': 'Владычица ванов', 'the Huntress': 'Охотница',
  'the Bright': 'Светлый', 'Lord of Harvests': 'Владыка урожаев', 'the Kindly': 'Добрая', 'of the Barley': 'Ячменный',
  'the Völva': 'Вёльва', 'Gold-thirst': 'Жажда золота', 'the Radiant': 'Сияющая', 'Lord of Ships': 'Владыка кораблей',
  'Keeper of the Mead': 'Хранитель мёда', 'the Blind': 'Слепой', 'Stone-heart': 'Каменное сердце', 'Mother of Wolves': 'Мать волков',
  'Lord of Thursar': 'Владыка турсов', 'the Careful': 'Осторожный', 'Fire-wrinkled': 'Сморщенная огнём', 'the Vast': 'Громадный',
  'the Eagle': 'Орёл', 'the Grasping': 'Алчный', 'Half-dead': 'Полумёртвая', 'the Bound Wolf': 'Скованный волк',
  'the World Serpent': 'Мировой змей', 'the Black': 'Чёрный', 'the Deceiver': 'Обманщик', 'the Singer': 'Певец', 'All-wise': 'Всеведущий',
  'the Spark': 'Искра', 'the Bellows-man': 'Мехоносец', 'Lord of Elves': 'Владыка альвов', 'the Sleeper': 'Спящий',
  'Makers of Treasures': 'Творцы сокровищ', 'the Second': 'Второй', 'the Foster-father': 'Воспитатель', 'the Wyrm': 'Змей',
  'First of the Dwarves': 'Первый из гномов',
};

const TITLES: Record<string, string> = {
  'Brushwood and Tall Grass': 'Кустарник и высокая трава',
  'The Sword That Must Kill': 'Меч, который должен убивать',
  'What the Head Remembers': 'Что помнит голова',
  'An Errand for a Ribbon': 'Поручение за лентой',
  'A Boar with Golden Bristles': 'Вепрь с золотой щетиной',
  'The Mead of Poetry': 'Мёд поэзии',
  'Hair Like Ripe Corn': 'Волосы как спелая рожь',
  'Everything Swore but One': 'Поклялись все, кроме одной',
  'She Remembers the Beginning': 'Она помнит начало',
  'Iron Under Lock': 'Железо под замком',
  'Tears of Red Gold': 'Слёзы красного золота',
  'Half of the Slain': 'Половина павших',
  'Three Nights, Three Draughts': 'Три ночи, три глотка',
  'Nine Nights in the Hills': 'Девять ночей в горах',
  'Heads on the Table': 'Головы на столе',
  'A Pike in the Waterfall': 'Щука в водопаде',
  'Bristles in the Dark': 'Щетина в темноте',
  'North, South, East and West': 'Север, юг, восток и запад',
  'Weregild for Thiazi': 'Вира за Тьяцци', 'The Craft of Seidr': 'Искусство сейда', 'The Bride-price': 'Выкуп за невесту',
  'The Head in the Well': 'Голова в источнике', 'Weregild of Mead': 'Вира мёдом', 'The Wager of Wisdom': 'Спор о мудрости',
  'The Price of Gungnir': 'Цена Гунгнира', 'Four Nights for a Necklace': 'Четыре ночи за ожерелье',
  'A Bride for the Forge': 'Невеста для кузни',
  'Tales from the Branches': 'Вести с ветвей',
  'Fleet of Foot': 'Быстрые ноги',
  'Silver for the Spae-wife': 'Серебро для вещуньи',
  'Hearths to Guard': 'Очаги под защитой',
  'The Strength of Sons': 'Сила сыновей',
  'Born for Vengeance': 'Рождённый для мести',
  'The Silent Hall': 'Безмолвный чертог',
  'Fire on the Snow': 'Огонь на снегу',
  "Eyes Like the Watchman's": 'Глаза как у Стража',
  'A Host Worth Singing Of': 'Войско, достойное песни',
  'The Price of Peace': 'Цена мира',
  'The Sword He Gave Away': 'Отданный меч',
  'The Road to Hel': 'Дорога к Хель',
  'A Feast for the Sea': 'Пир для моря',
  'Pull Down a Rival': 'Сбросить соперника',
  'Oath and Sacrifice': 'Клятва и жертва',
  'Thunder Over Midgard': 'Гром над Мидгардом',
  "The Queen's Foresight": 'Прозорливость царицы',
  'The Last Oath': 'Последняя клятва',
  'A Gift of Silver': 'Дар серебра',
  'New Fields': 'Новые поля',
  'Questions Without End': 'Вопросы без конца',
  'A Present for No Reason': 'Подарок без причины',
  'Tracks in the Snow': 'Следы на снегу',
  'The Hunt on Skis': 'Охота на лыжах',
  'The Wooing': 'Сватовство',
  'The Elf-home': 'Дом альвов',
  'A Change of Heart': 'Перемена в сердце',
  'Barley and Bread': 'Ячмень и хлеб',
  'Orchards Abroad': 'Сады на чужбине',
  'Seidr': 'Сейд',
  'Thrice Burned': 'Трижды сожжённая',
  "The Giant's Bride": 'Невеста великанов',
  'Treasures of Asgard': 'Сокровища Асгарда',
  'Noatun': 'Ноатун',
  'Fire and Ash': 'Огонь и пепел',
  'Blind Strength': 'Слепая сила',
  'A Heart of Stone': 'Каменное сердце',
  'A Brood of Monsters': 'Выводок чудовищ',
  'The Stolen Hammer': 'Украденный молот',
  'The Cursed Hoard': 'Проклятый клад',
  'Launching the Pyre': 'Спуск погребальной ладьи',
  'Troll-halls': 'Чертоги троллей',
  'Wings of Flame': 'Огненные крылья',
  'The Blood-price': 'Вира',
  'Shape-changer': 'Оборотень',
  'Guests for Eljudnir': 'Гости для Эльвиднира',
  'The Ride to Hel': 'Скачка к Хель',
  'The Fetter Breaks': 'Оковы рвутся',
  'The Coils Tighten': 'Кольца сжимаются',
  'Ragnarök': 'Рагнарёк',
  'Gold for the Deep': 'Золото для глубин',
  'Plunder for the Forge': 'Добыча для кузни',
  'Names of Things': 'Имена вещей',
  'Masterwork': 'Шедевр',
  'The Wager': 'Спор',
  'Deep Roots': 'Глубокие корни',
  'Halls under the Mountain': 'Чертоги под горой',
  'A Bow That Never Misses': 'Лук, что не знает промаха',
  'Apples of Youth': 'Яблоки молодости',
  'Golden Hair': 'Золотые волосы',
  'Shaping Men from Earth': 'Люди из земли',
  "The Dragon's Bane": 'Погибель дракона',
  'Gold Under Scales': 'Золото под чешуёй',
  'Gleipnir': 'Глейпнир',
  "The Hammer's Forging": 'Ковка молота',
  'The Hall Above the Hoard': 'Чертог над кладом',
};

const TEXTS: Record<string, string> = {
  'Freyr came to Asgard as a hostage after the war of the gods, and stayed as a friend. The farmers of Midgard pour him the first ale of every brewing, and he gave his own sword away for love and has never missed it. Try it yourself: attack nobody for some months, and see how well the beer comes out.': 'Фрейр попал в Асгард заложником после войны богов, а остался другом. Крестьяне Мидгарда льют ему первый эль из каждого котла, а собственный меч он отдал ради любви и ни разу не пожалел. Попробуйте и вы: несколько месяцев ни на кого не нападайте и посмотрите, каким выйдет пиво.',
  'Hnoss is so lovely that every precious thing is named after her. Her mother’s boar has golden bristles and lights her way through the woods after dark. Her name means a jewel, and she thinks that presents should be given for no reason. Send some gold to the other chieftains, watch them worry about what you want, and she will bless your forests.': 'Хносс так хороша, что её именем зовут всё драгоценное. У вепря её матери золотая щетина, и в тёмном лесу он освещает ей дорогу. Имя её значит «сокровище», и она считает, что подарки дарят без причины. Пошлите другим вождям золота, полюбуйтесь, как они гадают, что вам нужно, и она благословит ваши леса.',
  'Vidar’s own land is overgrown with brushwood and tall grass, and the elves who live beside it have never heard him say a word. They call him the best neighbour they ever had. Hold three settlements, and leave a little grass standing.': 'Земля Видара заросла кустарником и высокой травой, и альвы, живущие рядом, ни разу не слышали от него ни слова. Говорят, лучшего соседа у них не бывало. Владейте тремя поселениями и оставьте немного травы нескошенной.',
  'A king caught Dvalin outside his rock and made him forge a sword. Dvalin forged it well, and cursed it: it has to kill each time it is drawn. The giants think it the best joke in the nine worlds. He would like to try it once more on somebody clever. Give him one of your treasures to work on, do not take it back whatever he says, and he will send you three axemen of his own kin, who know what not to touch.': 'Один конунг застал Двалина вне скалы и заставил выковать меч. Двалин выковал его на славу и проклял: стоит меч обнажить, и он должен кого-нибудь убить. Великаны считают это лучшей шуткой девяти миров. Он не прочь повторить её с кем-нибудь поумнее. Отдайте ему одно из своих сокровищ, не берите назад, что бы он ни говорил, и он пришлёт вам трёх топорников из своей родни, которые знают, чего нельзя трогать.',
  'Mímir is of giant blood, and he lost his head among the Vanir. Odin keeps it in herbs and asks it for advice. It gives other advice when Odin is out. Sack seven settlements, and it will whisper one of its secrets to a wizard of your kin.': 'Мимир великанской крови, а голову потерял у ванов. Один хранит её в травах и спрашивает у неё совета. Когда Одина нет дома, она советует другое. Разорите семь поселений, и она нашепчет одну из своих тайн колдуну из вашего рода.',
  'When the wolf had broken every chain, the gods sent Skírnir down to the dwarves to order a ribbon. He found the way, and did not haggle. They have liked him ever since. They owe somebody an answer, and he has only just taken his boots off. Carry it for him.': 'Когда волк порвал все цепи, боги послали Скирнира вниз, к гномам, заказать ленту. Дорогу он нашёл, торговаться не стал, и с тех пор его там любят. Теперь они задолжали кое-кому ответ, а он только что снял сапоги. Отнесите вместо него.',
  'Freyr’s golden boar and his folding ship both came out of the forges of the dwarves, and he has never stopped showing them to people. He has no sword at present, and says that one gets a surprising amount done. Attack nobody for some months, and two archers of Alfheim will come to you with his thanks.': 'И золотой вепрь Фрейра, и его складной корабль вышли из гномьих кузниц, и он до сих пор показывает их всем подряд. Меча у него сейчас нет, и он говорит, что без меча на удивление многое успеваешь. Несколько месяцев ни на кого не нападайте, и с его благодарностью к вам придут два лучника из Альвхейма.',
  'Two dwarves brewed the mead of poetry, and every verse that Bragi makes still tastes of it a little. He owes them a song, and for a song something has to happen first. As a rule it happens at a feast. Hold more than one, since at the first he only tunes the harp, and three berserkers who know all the choruses will stay to guard the forge.': 'Мёд поэзии сварили два гнома, и в каждом стихе Браги до сих пор есть его привкус. Он задолжал им песню, а для песни сперва должно что-нибудь случиться. Обычно оно случается на пиру. Устройте не один: на первом он только настраивает арфу, и три берсерка, которые знают все припевы, останутся охранять кузню.',
  'Loki cut off Sif’s hair for a joke, and the dwarves had to make her new hair out of gold. It grows, and when the wind stirs it the farmers say the corn is ready. Rule 40 families to bring in the harvest, and a jarl will ride to your hall with her thanks.': 'Локи шутки ради остриг Сив, и гномам пришлось выковать ей новые волосы из золота. Они растут, и когда их шевелит ветер, крестьяне говорят, что хлеб поспел. Правьте 40 семьями, чтобы было кому убирать урожай, и с её благодарностью к вам приедет ярл.',
  'Everything in the world swore never to hurt Baldr, and the gods made a game of throwing things at him. Nobody had asked the mistletoe. He would like to see it done again, without the ending. Win battles in which none of yours is lost, keep an eye on the mistletoe, and you shall have the mail in which he was never scratched.': 'Всё на свете поклялось не причинять Бальдру вреда, и боги для забавы кидали в него чем попало. А омелу никто не спросил. Он хотел бы увидеть это ещё раз, только без конца. Побеждайте, не теряя никого из своих, приглядывайте за омелой, и вы получите кольчугу, в которой его ни разу не оцарапали.',
  'Heid remembers when there was neither sand nor sea, and she told Odin how it will all end. She was paid in rings and necklaces, and has an eye for such things. Show her four artefacts, and a lord of the elves will come, who has heard of you from her.': 'Хейд помнит время, когда не было ни песка, ни моря, и это она рассказала Одину, чем всё кончится. Ей платили кольцами и ожерельями, и в таких вещах она знает толк. Покажите ей четыре реликвии, и придёт владыка альвов, который слышал о вас от неё.',
  'When Nerthus drives through the land in her veiled wagon, drawn by cows, nobody goes to war, and everything made of iron is locked away. It is over far too soon. So make it last: attack nobody while her wagon goes round. Everything made of iron is locked away, and people have to eat their soup with their fingers. Then a lord of the elves and an archer will walk behind it to your door.': 'Когда Нертус объезжает землю в крытой повозке, запряжённой коровами, никто не воюет, а всё железное лежит под замком. Жаль, что недолго. Так продлите его: ни на кого не нападайте, пока её повозка объезжает землю. Всё железное под замком, и суп приходится есть руками. А потом за нею до ваших дверей дойдут владыка альвов и лучник.',
  'Freya’s husband went away on long roads, and she wept red gold for him and looked for him under a different name in every country. He stops only where there is good company. He has left things behind in a good many places and would like it explained to people that he is not coming back for them. Carry the word round, and he will sit down at your fire, and forget his sword there.': 'Муж Фрейи ушёл в дальние странствия, и она плакала по нему красным золотом и искала его, в каждой стране под новым именем. Останавливается он только там, где хорошее общество. Во многих местах он что-нибудь да забыл и хотел бы, чтобы людям объяснили: возвращаться он не станет. Обойдите их с этой вестью, и он присядет к вашему костру и забудет у него меч.',
  'Half of those who fall in battle go to Odin. The other half are Freya’s, and she chooses first. Her hall has a great many seats, and she is particular about who sits in them. Gather thirty warriors worth a look, and two lords of the elves and a boar-rider will come down to you.': 'Половина павших в битве достаётся Одину. Другая половина принадлежит Фрейе, и она выбирает первой. Мест в её чертоге много, и ей не всё равно, кто на них сядет. Соберите тридцать воинов, на которых стоит взглянуть, и к вам спустятся два владыки альвов и всадник на вепре.',
  'Gunnlöd guarded the mead of poetry inside the mountain, until a guest stayed for three nights, drank all three vats and left as an eagle. Now she takes payment in advance. Offer 150 gold, and a jotun of her father’s hall will come down to you.': 'Гуннлёд стерегла в горе мёд поэзии, пока один гость не остался на три ночи, не выпил все три чана и не улетел орлом. Теперь она берёт плату вперёд. Пожертвуйте 150 золота, и к вам спустится ётун из палат её отца.',
  'Skadi tried to live by the sea with her husband, but the gulls woke her every morning. So she went back up to the wolves and the snow, from where one can see a very long way. The neighbours up there are quiet, and mostly bears. She likes people who can manage without company: send one hero alone to win a fight, and a jotun of her house will come down and tell you of the rest.': 'Скади пробовала жить с мужем у моря, но по утрам её будили чайки. И она вернулась наверх, к волкам и снегу, откуда видно очень далеко. Соседи там тихие, в основном медведи. Ей нравятся те, кто обходится без компании: пошлите одного героя выиграть бой в одиночку, и ётун из её дома спустится и расскажет вам об остальном.',
  'Vafthrúdnir wagered his head that he could answer anything, and lost it over the one question that only Odin could answer. He has gone off clever guests since then. But he cannot leave a riddle alone, and it has been a very long evening. Answer his, do not ask what Odin whispered in Baldr’s ear, and you may take his war-coat, and the young dragon from the gate.': 'Вафтруднир поставил голову на то, что ответит на что угодно, и проиграл её на том единственном вопросе, на который мог ответить лишь Один. С тех пор умные гости ему не милы. Но без загадок ему скучно, а вечер выдался очень длинный. Отгадайте его загадки, не спрашивайте, что Один шепнул Бальдру на ухо, и забирайте боевой доспех, а с ним и молодого дракона от ворот.',
  'Andvari lived in a waterfall in the shape of a pike, which is a good way to be left alone, until Loki came with a net. Now something with teeth has moved in behind the falls. Clear one lair, and a thane who owes him money will come and serve you instead.': 'Андвари жил в водопаде, обернувшись щукой, и это верный способ остаться в покое, пока не пришёл Локи с сетью. Теперь за водопадом поселилось что-то зубастое. Очистите одно логово, и тан, который должен ему денег, пойдёт отслуживать к вам.',
  'Dáinn and his friend Nabbi made a battle-boar whose bristles shine in the dark, and they have wondered ever since who would be fit to follow it. Show them one group in which hardly any two warriors are of the same kind, so that they can compare. There is a coat of mail in it, and a guardian of stone.': 'Даинн с приятелем Набби сделали боевого вепря, чья щетина светится в темноте, и с тех пор гадают, кто достоин за ним идти. Покажите им один отряд, в котором почти все воины разные, чтобы было что сравнивать. За это полагаются кольчуга и каменный страж.',
  'Nordri, Sudri, Austri and Vestri stand at the corners of the world and hold up the sky. Not one of them can leave to see what the other three are looking at. They would like to send each other a message, and it is a long way to shout. Carry the word from place to place, do not say who is holding up the heaviest corner, and two thanes will come to you from under the edge of it.': 'Нордри, Судри, Аустри и Вестри стоят по углам мира и держат небо. Никому из них нельзя отлучиться и посмотреть, что видят остальные трое. Они хотели бы послать друг другу весточку, а кричать далеко. Носите её с места на место, не говорите, чей угол тяжелее, и из-под самого края к вам придут два тана.',
  'The giantess came down from the mountains in mail to avenge her father, and took a husband of the gods instead. She hunts alone, because everyone else breathes too loudly. Send one hero out with no company at all to win a fight, and two trolls of her hunt and a frost giant of her kin will march with your warriors.':
    'Великанша спустилась с гор в кольчуге, чтобы отомстить за отца, а взяла вместо этого мужа из богов. Охотится она одна, потому что все остальные слишком громко дышат. Пошлите одного героя, без всяких спутников, выиграть бой, и два тролля из её охоты и инеистый великан из её рода пойдут рядом с вашими воинами.',
  'It was Freya of the Vanir who first taught seidr to the Aesir, and Odin himself sat at her feet to learn it. She once paid a price for a necklace that nobody mentions at table, so she knows what treasures are worth. Give her some of yours, without sighing, and she will send you a wizard who walks on the waves, and teach others of your people.':
    'Это Фрейя из ванов первой научила асов сейду, и сам Один сидел у её ног, постигая его. Когда-то она заплатила за ожерелье цену, о которой за столом не говорят, так что в сокровищах она разбирается. Отдайте ей несколько своих, и не вздыхайте, и она пришлёт вам колдуна, что ходит по волнам, и обучит других из вашего народа.',
  'Freyr gave away his own sword to win Gerd, daughter of the sea-giant Gymir, and the giant has respected the Vanir ever since. He likes a house with walls so thick that the neighbours have to shout. Hold castles of your own, and one of his frost-bearded kin will walk behind your banner, with a troll to carry his axe.':
    'Фрейр отдал собственный меч, чтобы добыть Герд, дочь морского великана Гюмира, и с тех пор великан уважает ванов. Он любит дома с такими толстыми стенами, чтобы соседям приходилось кричать. Обзаведитесь собственными замками, и один из его заиндевелых родичей пойдёт за вашим знаменем, а тролль понесёт его топор.',
  "The Vanir cut off Mímir's head when the hostage-peace soured, and Odin kept it alive with herbs and charms. From his well beneath the world-tree the head still whispers wisdom. Know half the world, and he will teach a wizard of your people.":
    'Ваны отрубили Мимиру голову, когда мир заложников расстроился, и Один сохранил её живой травами и заговорами. Из источника под Мировым древом голова всё ещё шепчет мудрость. Познайте больше половины мира, и он обучит чародея вашего народа.',
  'The dwarves Fjalar and Galar drowned the giant Gilling and paid for it with the Mead of Poetry, which Suttung hid in his mountain. Fjalar has never forgiven the giants that bargain. Burn three settlements for him, and he will send you three axemen of his own kin, who can keep a secret.':
    'Гномы Фьялар и Галар утопили великана Гиллинга и заплатили за это мёдом поэзии, который Суттунг спрятал в своей горе. Фьялар так и не простил великанам этой сделки. Сожгите для него три поселения, и он пришлёт трёх секироносцев из своей родни, умеющих хранить тайны.',
  'The All-father of the Aesir comes among giants in a wide hat, calling himself Gagnrad, and stakes his head on riddles. Beat his riddles with deeds: sack five settlements, and he will leave one of his secrets behind with a wizard of your kin.':
    'Всеотец асов приходит к великанам в широкополой шляпе, называя себя Гагнрадом, и ставит голову на загадки. Ответьте на его загадки делами: разорите пять поселений, и он оставит одну из своих тайн чародею вашего рода.',
  "Odin's spear Gungnir came from the forge of the sons of Ivaldi, and his ring Draupnir from Brokkr's. The All-father pays for craft with glory: win six battles under his eye, and he will send three berserkers of his own, to guard the forge.":
    'Копьё Одина Гунгнир вышло из кузни сыновей Ивальди, а кольцо Драупнир из кузни Брокка. Всеотец платит за мастерство славой: выиграйте шесть битв у него на глазах, и он пришлёт трёх своих берсерков стеречь кузню.',
  'Four dwarf smiths forged the Brisingamen, and Freya of the Vanir paid their price to wear it. She has not forgotten the smoke of their forge. She still has the necklace, and there is room beside it. Give her some of your treasures, and do not make jokes about the price, and she will send a wizard who knows the fire-craft.':
    'Четыре гнома-кузнеца выковали Брисингамен, и Фрейя из ванов заплатила их цену, чтобы его носить. Дым их кузни она не забыла. Ожерелье всё ещё при ней, и рядом есть место. Отдайте ей несколько своих сокровищ, не шутите насчёт цены, и она пришлёт чародея, знающего искусство огня.',
  'Völund has hammered alone in his smoke-black forge since the swan-maiden flew from him. Send him a daughter of your house to keep his hearth, and he will send back a blade fit for a chieftain.':
    'Вёлунд стучит молотом один в своей закопчённой кузне с тех пор, как от него улетела дева-лебедь. Пошлите ему дочь вашего дома хранить его очаг, и он пришлёт клинок, достойный вождя.',
  'The squirrel who runs the length of Yggdrasil carries insults between eagle and serpent. He has a really good insult for somebody a long way off and does not fancy the walk. Carry it there, and he will trade you secrets of the world.':
    'Белка, что бегает по стволу Иггдрасиля, носит брань между орлом и змеем. У неё готова отменная дразнилка для одних людей на краю света, но идти туда ей лень. Донесите её, и белка поделится тайнами мира.',
  'Thor’s servant outran thought itself in the hall of Utgard. He respects those who strike quickly and are gone before the alarm is raised. Raid twice, and his kin will run with you.':
    'Слуга Тора обогнал саму мысль в чертоге Утгарда. Он уважает тех, кто бьёт быстро и исчезает до того, как поднимут тревогу. Совершите два набега, и его родня побежит с вами.',
  'Gróa sang charms over Thor’s wounded head. Her songs are not free. Lay silver on her stone, and a champion who has heard her prophecy will seek your hall.':
    'Гроа пела заговоры над раненой головой Тора. Её песни не даются даром. Положите серебро на её камень, и герой, слышавший её пророчество, придёт в ваши палаты.',
  'Nanna followed Baldr onto the pyre rather than live without him. She loves those who keep faith with their people. Rule three settlements, and she will weave you mail.':
    'Нанна взошла за Бальдром на костёр, лишь бы не жить без него. Она любит тех, кто верен своему народу. Владейте тремя поселениями, и она сплетёт вам кольчугу.',
  'At three nights old Magni lifted the giant’s leg from his father’s throat. Show him your own strength: win four battles.':
    'Трёх ночей от роду Магни снял ногу великана с горла своего отца. Покажите ему свою силу: выиграйте четыре битвы.',
  'Váli was born to avenge Baldr and grew to manhood in a single day. The wild places hold monsters that have killed your people. Clear one lair, and a valkyrie who carried their souls will ride for you.':
    'Вали родился, чтобы отомстить за Бальдра, и возмужал за один день. В диких местах живут чудовища, убивавшие ваших людей. Очистите одно логово, и валькирия, что уносила их души, встанет рядом с вами.',
  'Vidar speaks to no one until the day he avenges his father. Found two new colonies on empty land, and the bear-shirted warriors who serve him in silence will answer your call.':
    'Видар ни с кем не говорит до дня, когда отомстит за отца. Основайте два новых поселения на пустой земле, и воины в медвежьих рубахах, молча служащие ему, откликнутся на ваш зов.',
  'Ullr hunts on bone skis and never misses. He asks for smoke on the horizon: burn two settlements to the ground.':
    'Улль охотится на костяных лыжах и никогда не промахивается. Он просит дыма на горизонте: сожгите дотла два поселения.',
  'Heimdall hears the grass grow and sees a hundred leagues by night. Let your ships see a quarter of the world, and two valkyries will ride down the rainbow to your hall.':
    'Хеймдалль слышит, как растёт трава, и видит ночью на сотню лиг. Пусть ваши корабли увидят четверть мира, и две валькирии спустятся по радуге к вашим палатам.',
  'Bragi has runes carved on his tongue. No song is made of small bands. Sit your warriors down to a feast in your own hall, let him sing until the benches give way, and do not ask how long the song is.':
    'У Браги на языке вырезаны руны. О малых отрядах песен не слагают. Усадите своих воинов пировать в собственном чертоге, дайте ему петь, пока не рухнут скамьи, и не спрашивайте, длинная ли песня.',
  'In Glitnir’s silver hall Forseti settles every quarrel. He has settled every one but yours. Make peace with a rival, and try to look as if you mean it.':
    'В серебряном чертоге Глитнир Форсети разрешает любой спор. Остались только ваши. Заключите мир с соперником и постарайтесь сделать вид, что всерьёз.',
  'Idunn came to Asgard from the elves, and her apples keep the gods from growing old. She wants to see the young flourish in Midgard too: rule over 100 families.':
    'Идунн пришла в Асгард от альвов, и её яблоки не дают богам стареть. Она хочет, чтобы и в Мидгарде цвела молодость: правьте сотней семей.',
  'Hermod rode nine nights through darkness to bargain with Hel herself. The monks of the south have a hell of their own, and pay in silver to be kept out of it. Hermod would like to compare: plunder three of their monasteries.':
    'Хермод девять ночей скакал во тьме, чтобы торговаться с самой Хель. У монахов на юге есть собственный ад, и они платят серебром, чтобы туда не попасть. Хермоду хочется сравнить: разграбьте три их монастыря.',
  'Ægir brews ale for the gods in a kettle a mile deep. His guests come by water, and lately the harbour looks empty. Own a proper fleet, and he will lend you a ship that rides the clouds.':
    'Эгир варит пиво для богов в котле глубиной в милю. Гости к нему прибывают по воде, а гавань в последнее время пустует. Обзаведитесь настоящим флотом, и он одолжит вам корабль, что ходит по облакам.',
  'Loki loves nothing like a great one brought low. Take, sack or burn the capital of a rival chieftain, or four of the greater settlements of rivals, where 25 families live or more. Hamlets do not amuse him.':
    'Локи ничто так не любит, как падение великих. Захватите, разорите или сожгите столицу вождя-соперника или четыре больших поселения соперников, где живёт не меньше 25 семей. Хутора его не забавляют.',
  'Tyr gave his hand to the wolf’s jaws to bind Fenrir. He knew the odds, and put it in anyway. Win battles against more warriors than you have brought. Counting them first is allowed.':
    'Тюр отдал руку в волчью пасть, чтобы сковать Фенрира. Он знал, чем рискует, и всё равно сунул. Выигрывайте битвы, в которых врагов больше, чем вас. Пересчитать их заранее разрешается.',
  'Thor guards the world of men against the giants. Raise an army fit to stand beside him: thirty warriors.':
    'Тор охраняет мир людей от великанов. Соберите войско, достойное встать рядом с ним: тридцать воинов.',
  'Frigg knows every fate and speaks none of them. She watches over hearth and kin: rule 300 families.':
    'Фригг знает все судьбы и ни одной не открывает. Она бережёт очаг и род: правьте тремястами семьями.',
  'Odin gave an eye for wisdom and hung nine nights on the windswept tree. Now he seeks one mortal to stand for the gods at the world’s end. Rule two thirds of all settlements where a hearth still burns, or bring down the seat of every living rival, and be that one.':
    'Один отдал глаз за мудрость и девять ночей висел на продуваемом ветрами древе. Теперь он ищет смертного, что встанет за богов в конце мира. Владейте двумя третями всех поселений, где ещё горит очаг, или повергните столицу каждого живого соперника и станьте им.',
  'Freya’s daughter is so lovely that men name their dearest things after her. Lay 80 gold in the grove as a gift.':
    'Дочь Фрейи так прекрасна, что люди называют её именем самые дорогие вещи. Положите в роще 80 золота в дар.',
  'Fjölnir was a king of good harvests. Found a colony on empty land.':
    'Фьёльнир был королём добрых урожаев. Основайте поселение на пустой земле.',
  'Kvasir was made from the spittle of two peoples at a peace-feast, and no question could stump him. He has been saving up a few for you. Answer his riddles, and do not mention the spittle.':
    'Квасира сотворили из слюны двух народов на мирном пиру, и ни один вопрос не мог поставить его в тупик. Несколько вопросов он приберёг для вас. Отгадайте его загадки и не напоминайте про слюну.',
  'Freya rides a boar with golden bristles through the woods. Rule 50 families and she will bless your forests.':
    'Фрейя скачет по лесам на вепре с золотой щетиной. Правьте пятьюдесятью семьями, и она благословит ваши леса.',
  'Ullr hunts on skis and shoots further than any god, and the Vanir pray to him before a long winter. Hold three settlements to shelter his hunters.':
    'Улль охотится на лыжах и стреляет дальше всех богов, и ваны молятся ему перед долгой зимой. Владейте тремя поселениями, чтобы дать приют его охотникам.',
  'Skadi came down from the mountains to avenge her father and married the god of the sea, though she never loved the shore. Hunt down three monster lairs.':
    'Скади спустилась с гор отомстить за отца и вышла замуж за бога моря, хотя так и не полюбила берег. Выследите три логова чудовищ.',
  'Skírnir rode through the flickering fire to win a giant’s daughter for his lord. Send a daughter of your house to marry where it will make peace, and one of his lord’s boar-riders will see her safely there and then serve you.':
    'Скирнир проскакал сквозь мерцающий огонь, чтобы добыть своему господину дочь великана. Отдайте дочь вашего дома замуж туда, где это принесёт мир, и один из наездников на вепрях проводит её в целости, а потом послужит вам.',
  'Freyr was given Alfheim, the home of the light elves, as a tooth-gift. He has never outgrown it, and wonders how large a place can get before people stop greeting each other. Let one of your settlements grow into something worth getting lost in, and the elves will march for you, and Skíðblaðnir, the ship that sails the sky, will carry your army.':
    'Фрейру подарили на первый зуб Альвхейм, дом светлых альвов. Подарок ему до сих пор впору, и теперь ему любопытно, каким большим может стать селение, прежде чем люди перестанут здороваться. Вырастите одно из своих так, чтобы в нём можно было заблудиться, и альвы пойдут за вас, а Скидбладнир, корабль, что плывёт по небу, понесёт ваше войско.',
  'Sjöfn turns hearts toward love and households toward plenty. Yours will not take long, she says, there is so little to turn. Make peace with a rival, and she will see your people want for nothing.':
    'Сьёвн обращает сердца к любви, а дома к достатку. С вашим, говорит она, управится быстро: поворачивать почти нечего. Помиритесь с соперником, и она позаботится, чтобы ваш народ ни в чём не нуждался.',
  'Freyr’s little servant brews and bakes, and boasts of it loudly. At battles he is always found under the table, in the straw. Give a feast big enough to need more than one table, and he will come out.':
    'Маленький слуга Фрейра варит пиво и печёт хлеб и громко этим хвастает. Во время битв его всегда находят под столом, в соломе. Устройте такой пир, чтобы одного стола не хватило, и он вылезет.',
  'Without Idunn’s apples the gods grow grey and old. Plant five new colonies, and she will share her fruit with your champions.':
    'Без яблок Идунн боги седеют и старятся. Основайте пять новых поселений, и она поделится плодами с вашими героями.',
  'The wandering seeress sings spells over the high seat. She will teach your warriors her craft if they first prove they can win: twelve battles.':
    'Странствующая провидица поёт заклинания над высоким престолом. Она научит ваших воинов своему искусству, если сперва они докажут, что умеют побеждать: двенадцать битв.',
  'The Aesir burned Gullveig three times and three times she was reborn. It started the first war in the world. She has heard that monks heap up gold and never spend it, and cannot sleep for thinking of it. Plunder four monasteries.':
    'Асы трижды сжигали Гулльвейг, и трижды она возрождалась. С этого началась первая война в мире. Она прослышала, что монахи копят золото и никогда его не тратят, и лишилась сна. Разграбьте четыре монастыря.',
  'When Gerd raised her arms, light shone over sea and sky, and Freyr gave away his sword to win her from the giants. She asks what the elves would give for a lasting peace: rule 400 families who sleep without fear.':
    'Когда Герд поднимала руки, свет разливался над морем и небом, и Фрейр отдал свой меч, чтобы добыть её у великанов. Она спрашивает, что альвы отдали бы за прочный мир: правьте четырьмястами семьями, что спят без страха.',
  'Mjölnir, Sif’s golden hair, Freyr’s folding ship: the gods keep their treasures close. He has never in his life counted the enemy before starting. Show the Thunderer that you can do the same: win when there are more of them than of you.':
    'Мьёльнир, золотые волосы Сив, складной корабль Фрейра: боги держат свои сокровища при себе. Он ни разу в жизни не пересчитывал врагов, прежде чем начать. Покажите Громовержцу, что и вы так умеете: побеждайте, когда их больше, чем вас.',
  'In the Ship-yard, Njörd stills the sea and fills the nets. Rule two thirds of all settlements in the world, or bring down the seat of every living rival, so that every harbour is a safe one, and the Vanir will sing your saga forever.':
    'В Корабельном дворе Ньёрд усмиряет море и наполняет сети. Владейте двумя третями всех поселений мира или повергните столицу каждого живого соперника, чтобы любая гавань стала безопасной, и ваны будут вечно петь вашу сагу.',
  'The giant Suttung hid the mead of poetry inside a mountain. He hates the halls of men. Burn one to the ground.':
    'Великан Суттунг спрятал мёд поэзии в горе. Он ненавидит чертоги людей. Сожгите один дотла.',
  'Blind Höd threw the mistletoe dart without knowing whom it would kill. Win two battles.':
    'Слепой Хёд бросил стрелу из омелы, не зная, кого она убьёт. Выиграйте две битвы.',
  'Hrungnir’s heart and head were stone, and he raced Odin across the sky for a wager. Then he drank Asgard dry and promised to carry Valhalla home under his arm. Give a feast in your hall that he would have been thrown out of.':
    'Сердце и голова Хрунгнира были каменными, и он на спор скакал наперегонки с Одином по небу. Потом он выпил в Асгарде всё пиво и пообещал унести Вальхаллу под мышкой. Устройте в своём чертоге такой пир, с которого его бы выставили.',
  'Angrboda bore the wolf, the serpent and the queen of the dead. She never could see why children should look alike. Bring together one group in which hardly any two are of the same kind.':
    'Ангрбода родила волка, змея и царицу мёртвых. Ей никогда не было понятно, почему дети должны быть похожи. Соберите один отряд, в котором почти все разные.',
  'Thrym once hid Thor’s hammer eight leagues under the earth and asked for a goddess as ransom. He will not be cheated twice, and wants the ransom first. The houses of monks are full of silver: plunder two of them.':
    'Трюм однажды спрятал молот Тора на восемь лиг под землю и просил в выкуп богиню. Второй раз он себя обмануть не даст и хочет выкуп вперёд. В домах монахов полно серебра: разграбьте два из них.',
  'Loki robbed the dwarf Andvari of his gold and of the ring that curses every owner, and now beasts lie coiled on the scattered hoard. Drive them from two lairs, and Andvari will share the ring’s secret.':
    'Локи отнял у карлика Андвари золото и кольцо, что проклинает каждого владельца, и теперь на рассеянном кладе свернулись звери. Прогоните их из двух логов, и Андвари поделится тайной кольца.',
  'When the gods could not shift Baldr’s burning ship, the giantess rode in on a wolf bridled with vipers and pushed it out with one shove. The gods were so ashamed that nobody said thank you. Get yourself some ships, and call her if one of them sticks.':
    'Когда боги не смогли сдвинуть горящую ладью Бальдра, великанша прискакала на волке с уздой из гадюк и столкнула её одним толчком. Богам было так стыдно, что никто не сказал спасибо. Обзаведитесь кораблями и позовите её, если какой-нибудь застрянет.',
  'Thor once slept in Skrýmir’s glove, thinking it a hall. Sack three settlements, and the trolls of the fells will call you kin.':
    'Тор однажды заночевал в рукавице Скрюмира, приняв её за чертог. Разорите три поселения, и тролли с горных пустошей назовут вас родичем.',
  'Thiazi stole Idunn in the shape of an eagle and died with his feathers alight. It was a good plan apart from the end. Win battles in his memory without losing a single feather of your own.':
    'Тьяцци в обличье орла похитил Идунн и погиб с горящими перьями. План был хорош, если не считать конца. Выигрывайте битвы в его память, не потеряв ни единого пёрышка.',
  'When the gods killed his son Otr, the dwarf-king Hreidmar bound them until they paid an otter-skin filled with gold. Since then he holds that everything has its price and most people are behind with it. Pay the other chieftains some gold, for whatever it was that you did.':
    'Когда боги убили его сына Отра, король-карлик Хрейдмар держал их в путах, пока они не заплатили выдриной шкурой, полной золота. С тех пор он уверен, что у всего есть цена и почти все с уплатой запаздывают. Заплатите другим вождям золотом за то, что вы там натворили.',
  'Loki was born of giants and never forgot it. He walks every road in a hundred shapes. In every one of them he owes money. He would like to see you try it: end some months with next to nothing in your chest. How it gets spent is no concern of his, and he will give you Naglfar, the ship of the dead, which sails the wind.':
    'Локи рождён от великанов и никогда этого не забывал. Он ходит всеми дорогами в сотне обличий. И в каждом кому-нибудь должен. Попробуйте и вы: закончите несколько месяцев почти без гроша в казне. На что уйдут деньги, ему всё равно, и он отдаст вам Нагльфар, корабль мертвецов, что плывёт по ветру.',
  'Hel’s hall is set with Hunger for a plate and Famine for a knife. She is always ready for more guests. Burn six settlements.':
    'В чертоге Хель вместо блюда Голод, а вместо ножа Нужда. Она всегда рада новым гостям. Сожгите шесть поселений.',
  'Hermod rode nine nights down to Hel’s gate to beg for Baldr’s life, and Hel named her price. Everyone in the world was to weep, and messengers went to every door. One old woman said no. Go round again, to a few places far apart, and be more polite this time.':
    'Хермод девять ночей скакал вниз к вратам Хель, чтобы вымолить жизнь Бальдра, и Хель назвала свою цену. Плакать должен был весь мир, и гонцы стучались в каждую дверь. Одна старуха отказалась. Обойдите ещё раз несколько далёких мест и будьте повежливее.',
  'The wolf bit off Tyr’s hand when he realized the ribbon would hold. Gather thirty-five warriors, a pack worthy of him.':
    'Волк откусил руку Тюра, когда понял, что лента его удержит. Соберите тридцать пять воинов, стаю, достойную его.',
  'The serpent rings the world and bites its own tail. Tighten the ring about your rivals: take, sack or burn the capital of one of them, or four of their greater settlements, where 25 families live or more.':
    'Змей опоясывает мир и кусает собственный хвост. Сожмите кольцо вокруг соперников: захватите, разорите или сожгите столицу одного из них или четыре их больших поселения, где живёт не меньше 25 семей.',
  'At the end of days Surt will ride out of Muspelheim with a sword brighter than the sun and set the world alight. Rule two thirds of what is still standing, or bring down the seat of every living rival, and the giants will call your age the end of the gods. He does not mind how little is left standing.':
    'В конце дней Сурт выедет из Муспельхейма с мечом ярче солнца и подожжёт мир. Владейте двумя третями того, что ещё стоит, или повергните столицу каждого живого соперника, и великаны назовут ваш век концом богов. Много ли останется стоять, ему всё равно.',
  'The dwarf Fjalar brewed poet’s mead from a wise man’s blood. Everything he does is for gold: hold 300.':
    'Карлик Фьялар сварил мёд поэзии из крови мудреца. Всё, что он делает, он делает ради золота: имейте 300.',
  'Galar, brother of Fjalar, wants raw silver for his forges. Raid two settlements.':
    'Галару, брату Фьялара, нужно сырое серебро для кузниц. Совершите набеги на два поселения.',
  'Alvíss knew the name of every thing in every world, and talked until the sun rose and turned him to stone. He is a very well-informed stone. Answer his riddles, and be done before breakfast.':
    'Альвис знал имя каждой вещи в каждом мире и говорил, пока не взошло солнце и не обратило его в камень. Камень получился очень осведомлённый. Отгадайте его загадки и управьтесь до завтрака.',
  'Sindri forged the hammer Mjölnir and the boar Gullinbursti. Pay him 200 gold for the bellows.':
    'Синдри выковал молот Мьёльнир и вепря Гуллинбусти. Заплатите ему 200 золота за мехи.',
  'Brokkr bet his head against Loki’s and kept working the bellows though a fly stung his eyelid. Sack two settlements to fill his crucible.':
    'Брокк поставил свою голову против головы Локи и не бросал мехов, хотя муха жалила ему веко. Разорите два поселения, чтобы наполнить его тигель.',
  'Völund, lord of the elves, was the only smith whose work the dwarves ever envied. He forged in exile, far from home. Before he shares his secrets he wants to see you rooted in the land: hold three settlements.':
    'Вёлунд, владыка альвов, был единственным кузнецом, чьей работе завидовали гномы. Он ковал в изгнании, вдали от дома. Прежде чем открыть свои тайны, он хочет видеть, что вы пустили корни: владейте тремя поселениями.',
  'Dvalin taught the dwarves to carve runes. There is no more room on the walls: they have written down every joke since the making of the world. Let one of your settlements grow big enough to need its own graffiti, and his people will leave their halls to serve you.':
    'Двалин научил гномов резать руны. Места на стенах больше нет: записаны все шутки от сотворения мира. Вырастите одно из своих поселений так, чтобы ему понадобились свои надписи на заборах, и его народ покинет свои чертоги, чтобы служить вам.',
  'Eitri laid the pigskin in the forge and pulled out a boar with golden bristles. A fly was biting him the whole time, and he has thought about doors and windows ever since. Hold a couple of castles, with no flies in them, and he will string you a bow.':
    'Эйтри положил в горн свиную шкуру и вынул вепря с золотой щетиной. Всё это время его кусала муха, и с тех пор он много думает о дверях и окнах. Владейте замками, в которых нет мух, и он натянет вам лук.',
  'When the giant Thiazi stole Idunn and her apples, the gods grew grey and old until she was won back. Win five battles, and the dwarves who carved her casket will call her safe.':
    'Когда великан Тьяцци похитил Идунн и её яблоки, боги седели и старились, пока её не вернули. Выиграйте пять битв, и гномы, вырезавшие её ларец, скажут, что она в безопасности.',
  'Ivaldi’s sons made Sif’s golden hair, the ship Skidbladnir and Odin’s spear. The ship folds up and goes into a pocket, and one of them has sat on it twice. Own a fleet that does not, and a ship of their making will fly for you.':
    'Сыновья Ивальди сделали золотые волосы Сив, корабль Скидбладнир и копьё Одина. Корабль складывается и помещается в кармане, и один из братьев дважды на него садился. Обзаведитесь флотом, который не складывается, и корабль их работы полетит для вас.',
  'Durin shaped the dwarves out of earth, as Mótsognir told him. Rule 200 families, and he will shape two guardians for you out of stone, which keeps better.':
    'Дурин вылепил гномов из земли, как велел ему Мотсогнир. Правьте двумястами семьями, и он вытешет вам двух стражей из камня: камень хранится лучше.',
  'Regin forged the sword that slew his own brother, the dragon. Now he hears of houses where men in grey sleep beside chests of silver. Plunder four monasteries to feed his greed.':
    'Регин выковал меч, что сразил его собственного брата, дракона. Теперь ему рассказали о домах, где люди в сером спят рядом с сундуками серебра. Разграбьте четыре монастыря, чтобы накормить его алчность.',
  'Fáfnir killed his own father for the otter-gold and became a dragon to lie on it. Clear four lairs, and learn where such hoards are hidden.':
    'Фафнир убил родного отца ради выдрина золота и стал драконом, чтобы на нём лежать. Очистите четыре логова и узнайте, где прячут такие клады.',
  'The fetter that bound Fenrir was made by dwarves from the roots of a mountain and the breath of a fish, and Tyr paid for it with his hand. Ever since, he has had to fight everyone single-handed, and he has heard that joke before. Win battles against more warriors than you have brought.':
    'Путы, сковавшие Фенрира, гномы сделали из корней горы и дыхания рыбы, а Тюр заплатил за них рукой. С тех пор он любого врага одолевает одной левой, и шутку эту он уже слышал. Выигрывайте битвы, в которых врагов больше, чем вас.',
  'Brokkr and Eitri forged Mjölnir while a fly stung them, and its handle came out short. Thor never complained. Gather thirty warriors to guard the forge.':
    'Брокк и Эйтри ковали Мьёльнир, пока их жалила муха, и рукоять вышла короткой. Тор ни разу не жаловался. Соберите тридцать воинов, чтобы охранять кузню.',
  'Mótsognir was the first and mightiest of the dwarves, woken from the blood and bones of the giant. A hoard is only as safe as the land around it. Rule two thirds of all settlements in the world, or bring down the seat of every living rival, and every forge under the mountains will ring your name.':
    'Мотсогнир был первым и сильнейшим из гномов, пробуждённым из крови и костей великана. Клад цел, пока цела земля вокруг него. Владейте двумя третями всех поселений мира или повергните столицу каждого живого соперника, и каждая кузня под горами будет звенеть вашим именем.',
};

const ITEMS: Record<string, string> = {
  'Baldr’s Shining Mail': 'Сияющая кольчуга Бальдра',
  'Sword of the Long Road': 'Меч дальней дороги',
  'Vafthrúdnir’s War-coat': 'Боевой доспех Вафтруднира',
  'Boar-crest Mail': 'Кольчуга с вепрем',
  'Smith-wrought Sword': 'Кузнечный меч',
  'Nanna’s Mail': 'Кольчуга Нанны',
  'Avenger’s Spear': 'Копьё мстителя',
  'Yew Bow of Ullr': 'Тисовый лук Улля',
  'Rainbow-gate Sword': 'Меч Радужных врат',
  'Herdsman’s Blessing': 'Благословение пастуха',
  'Woodcutter’s Blessing': 'Благословение лесоруба',
  'Spear of the Hel-ride': 'Копьё скачки к Хель',
  'Trickster’s Knife': 'Нож обманщика',
  'Tyr’s Oathblade': 'Клинок клятвы Тюра',
  'Girdle of Might': 'Пояс силы',
  'Thunder-stone': 'Громовой камень',
  'Shepherd’s Blessing': 'Благословение овчара',
  'Hunter’s Blessing': 'Благословение охотника',
  'Skadi’s Hunting Bow': 'Охотничий лук Скади',
  'Skírnir’s Sword': 'Меч Скирнира',
  'Sjöfn’s Plenty': 'Изобилие Сьёвн',
  'Barley Blessing': 'Ячменное благословение',
  'Staff of the Völva': 'Посох вёльвы',
  'Seidr-song of Dread': 'Песнь сейда об ужасе',
  'Gullveig’s Spear': 'Копьё Гулльвейг',
  'Gefjon’s Furrow': 'Борозда Гефьон', 'Gymir’s Upland Acres': 'Нагорные пашни Гюмира',
  'Brisingamen': 'Брисингамен', 'Belt of Strength': 'Пояс силы',
  'Whetstone Shield': 'Щит-точило',
  'Iron-wood Club': 'Дубина из Железного леса',
  'Witch-bone of Dread': 'Ведьмина кость ужаса',
  'Iron Gauntlet': 'Железная рукавица',
  'Hel’s Shroud': 'Саван Хель',
  'Corpse-gate': 'Врата мертвецов',
  'Frost-giant’s Bounty': 'Щедрость инеистого великана', 'Bread of Asgard': 'Хлеб Асгарда',
  'Fang of Fenrir': 'Клык Фенрира',
  'Serpent-scale Mail': 'Кольчуга из змеиной чешуи',
  'Rune-etched Axe': 'Секира с рунами',
  'Sindri’s Hauberk': 'Кольчуга Синдри',
  'Forge-spark': 'Искра горна',
  'Miner’s Blessing': 'Благословение рудокопа',
  'Bellows-iron Helm': 'Шлем из мехового железа',
  'Moon-miner’s Blessing': 'Благословение лунного рудокопа', 'Elf-smith’s Blessing': 'Благословение альва-кузнеца',
  'Eitri’s Bow': 'Лук Эйтри',
  'Charcoal Blessing': 'Благословение углежога',
  'Gram': 'Грам',
  'Helm of Terror': 'Шлем ужаса',
  'Andvaranaut': 'Андваранаут', 'Tyr’s Oath-ring': 'Кольцо клятвы Тюра',
  'Ring-gold': 'Кольцевое золото', 'Peace of the Thing': 'Мир тинга',
  'Apple of Idunn': 'Яблоко Идунн',
  'Basket of Golden Apples': 'Корзина золотых яблок',
  'Eagle-feather Torch': 'Факел из орлиных перьев',
  'Gróa’s Healing Charm': 'Целебный заговор Гроа',
  'Horn of Dread': 'Рог ужаса',
  'Skidbladnir’s Lantern': 'Фонарь Скидбладнира',
  'Wyrm-bane Spear': 'Копьё змееборца',
  'Falcon-feather Whistle': 'Свисток из соколиного пера',
  'Breath of Winter': 'Дыхание зимы',
  'Wind-knots': 'Узлы ветров',
  'Bridle of the Flame-leaper': 'Узда скачущего сквозь пламя',
  'Mistletoe Dart': 'Дротик из омелы',
  'Hel’s Cauldron': 'Котёл Хель',
  'Sleipnir’s Horseshoe': 'Подкова Слейпнира',
  'Shred of Gleipnir': 'Обрывок Глейпнира',
  'Drop of Serpent’s Venom': 'Капля змеиного яда',
  'Sack of Small Hands': 'Мешок маленьких рук',
  'The Auger Rati': 'Бурав Рати',
  'Honest Scales': 'Честные весы',
};

// The tales of Classic (content/classicQuests.ts).
const CLASSIC: Record<string, string> = {
  'At three nights old Magni lifted the giant’s leg from his father’s throat. Show him your own strength: bring low two villages of ten families or more each.':
    'В три ночи от роду Магни поднял ногу великана с горла отца. Покажите ему и вашу силу: покорите два селения, в каждом не меньше десяти семей.',
  'Ægir brews ale for the gods in a kettle a mile deep. His feasts are for great lords, and hamlets do not impress him: bring low two townships of 25 families or more, and he will lend you a ship that rides the clouds.':
    'Эгир варит богам эль в котле глубиной в милю. Его пиры для великих владык, и хутора его не впечатляют: покорите два больших села, в каждом не меньше 25 семей, и он одолжит вам корабль, что ходит по облакам.',
  'Tyr gave his hand to the wolf’s jaws to bind Fenrir. War is his worship, and he counts only what was hard: bring low two towns of fifty families or more.':
    'Тюр отдал руку в пасть волка, чтобы связать Фенрира. Война — его молитва, и считает он только трудное: покорите два города, в каждом не меньше пятидесяти семей.',
  'Thor guards the world of men against the giants, and he likes a wall that is worth hitting. Bring low a great city of a hundred families or more. One warband will not be enough.':
    'Тор хранит мир людей от великанов и любит стены, по которым не жаль ударить. Покорите большой город, где живёт не меньше ста семей. Одного отряда не хватит.',
  'Vidar’s own land is overgrown with brushwood and tall grass, and the elves who live beside it have never heard him say a word. Two villages have begun to mow it. Bring low two places of ten families or more, and leave the grass standing.':
    'Земля Видара заросла кустами и высокой травой, и альвы, что живут рядом, ни разу не слышали от него ни слова. А два села взялись её косить. Покорите два селения, в каждом не меньше десяти семей, а траву не трогайте.',
  'The wandering seeress sings spells over the high seat. Three rich townships have shut their doors on her. Bring low three places of 25 families or more, and she will teach your warriors her craft.':
    'Странствующая вёльва поёт заклятья над высоким сиденьем. Три богатых села захлопнули перед ней двери. Покорите три места, в каждом не меньше 25 семей, и она научит ваших воинов своему искусству.',
  'Half of those who fall in battle go to Odin. The other half are Freya’s, and she chooses first. Farmers with forks do not interest her: bring low two towns of fifty families or more, and two lords of the elves and a boar-rider will come down to you.':
    'Половина павших в битве достаётся Одину, другая Фрейе, и выбирает она первой. Крестьяне с вилами ей неинтересны: покорите два города, в каждом не меньше пятидесяти семей, и к вам спустятся два владыки альвов и всадник на вепре.',
  'When the gods could not shift Baldr’s burning ship, the giantess rode in on a wolf bridled with vipers and pushed it out with one shove. Now give two villages such a shove: ten families or more in each.':
    'Когда боги не смогли сдвинуть горящий корабль Бальдра, великанша приехала на волке, взнузданном гадюками, и столкнула его одним толчком. Толкните так же два селения, в каждом не меньше десяти семей.',
  'When the gods killed his son Otr, the dwarf-king Hreidmar bound them until they paid an otter-skin filled with gold. He respects only those who take what they are owed: bring low two townships of 25 families or more.':
    'Когда боги убили его сына Отра, король гномов Хрейдмар держал их в путах, пока не наполнили золотом шкуру выдры. Уважает он лишь тех, кто берёт причитающееся: покорите два больших села, в каждом не меньше 25 семей.',
  'The wolf bit off Tyr’s hand when he realized the ribbon would hold. He has been hungry since. Bring low two towns of fifty families or more.':
    'Волк откусил Тюру руку, когда понял, что лента выдержит. С тех пор он голоден. Покорите два города, в каждом не меньше пятидесяти семей.',
  'Mímir is of giant blood, and he lost his head among the Vanir. Odin keeps it in herbs and asks it for advice. It gives other advice when Odin is out. Bring low a great city of a hundred families or more, and it will whisper one of its secrets to a wizard of your kin.':
    'Мимир великаньей крови, а голову он потерял у ванов. Один хранит её в травах и спрашивает у неё совета. Когда Одина нет дома, советы другие. Покорите большой город, где живёт не меньше ста семей, и она шепнёт одну из тайн колдуну вашего рода.',
  'Brokkr bet his head against Loki’s and kept working the bellows though a fly stung his eyelid. His crucible is empty: bring low two villages of ten families or more, and bring him the kettles.':
    'Брокк поставил свою голову против головы Локи и качал мехи, хотя муха жалила его в веко. Тигель у него пуст: покорите два селения, в каждом не меньше десяти семей, и принесите котлы.',
  'Freyr’s golden boar and his folding ship both came out of the forges of the dwarves, and he has never stopped showing them to people. He would like to have something new to tell as well. Bring low two townships of 25 families or more, and two archers of Alfheim will come to you with his thanks.':
    'И золотой вепрь Фрейра, и складной корабль вышли из кузниц гномов, и он до сих пор показывает их всем подряд. Хорошо бы и рассказать что-нибудь новое. Покорите два больших села, в каждом не меньше 25 семей, и с его благодарностью к вам придут два лучника из Альвхейма.',
  'Brokkr and Eitri forged Mjölnir while a fly stung them, and its handle came out short. Thor never complained, but he would like to see what dwarves can do to a gate. Bring low two towns of fifty families or more.':
    'Брокк и Эйтри ковали Мьёльнир, пока их жалила муха, и рукоять вышла короткой. Тор ни разу не жаловался, но хотел бы взглянуть, что гномы делают с воротами. Покорите два города, в каждом не меньше пятидесяти семей.',
  'The squirrel who runs the length of Yggdrasil carries insults between eagle and serpent. He will trade you secrets of the world, if first you show him you know something of it yourself.':
    'Белка, что бегает по стволу Иггдрасиля, носит брань между орлом и змеем. Она поделится тайнами мира, если сперва вы покажете, что и сами кое-что о нём знаете.',
  'Bragi has runes carved on his tongue. No song is made of small bands. Gather sixteen warriors under your banner.':
    'У Браги на языке вырезаны руны. О малых отрядах песен не слагают. Соберите под своим знаменем шестнадцать воинов.',
  'In Glitnir’s silver hall Forseti settles every quarrel. Peace needs a full treasury: hold 600 gold at once.':
    'В серебряном чертоге Глитнир Форсети разрешает любой спор. Миру нужна полная казна: имейте сразу 600 золота.',
  'Many Mouths to Feed': 'Много ртов',
  'Freyr came to Asgard as a hostage after the war of the gods, and stayed as a friend. The farmers of Midgard pour him the first ale of every brewing, and he likes to know that somebody is there to drink the rest: rule over 100 families.':
    'Фрейр попал в Асгард заложником после войны богов, а остался другом. Крестьяне Мидгарда льют ему первый эль из каждого котла, и ему приятно знать, что есть кому допить остальное: правьте сотней семей.',
  'Everything in the world swore never to hurt Baldr, and the gods made a game of throwing things at him. Nobody had asked the mistletoe. He would like to stand among heroes again. Lead four of them, and you shall have the mail in which he was never scratched.':
    'Всё на свете поклялось не причинять Бальдру вреда, и боги для забавы кидали в него чем попало. А омелу никто не спросил. Он хотел бы снова постоять среди героев. Ведите за собой четверых, и вы получите кольчугу, в которой его ни разу не оцарапали.',
  'The giantess came down from the mountains in mail to avenge her father, and took a husband of the gods instead. She still loves the hunt more than the hall: clear three monster lairs, and two trolls of her hunt and a frost giant of her kin will march with your warriors.':
    'Великанша спустилась с гор в кольчуге, чтобы отомстить за отца, а взяла вместо этого мужа из богов. Охоту она по-прежнему любит больше чертога: очистите три логова чудовищ, и два тролля из её охоты и инеистый великан из её рода пойдут рядом с вашими воинами.',
  'It was Freya of the Vanir who first taught seidr to the Aesir, and Odin himself sat at her feet to learn it. She teaches only those whose halls are rich: hold 2,000 gold, and she will send you a wizard who walks on the waves, and teach others of your people.':
    'Это Фрейя из ванов первой научила асов сейду, и сам Один сидел у её ног, постигая его. Учит она лишь тех, чьи чертоги богаты: соберите 2000 золота, и она пришлёт вам колдуна, что ходит по волнам, и обучит других из вашего народа.',
  'Kvasir was made from the spittle of two peoples at a peace-feast, and no question could stump him. Learn the shape of the world around you.':
    'Квасира сотворили из слюны двух народов на мирном пиру, и ни один вопрос не мог поставить его в тупик. Узнайте, каков мир вокруг вас.',
  'Fruitful Forests': 'Плодородные леса',
  'Hnoss is so lovely that every precious thing is named after her. Her mother’s boar has golden bristles and lights her way through the woods after dark. Rule 50 families, and she will bless your forests.':
    'Хносс так хороша, что её именем зовут всё драгоценное. У вепря её матери золотая щетина, и в тёмном лесу он освещает ей дорогу. Правьте 50 семьями, и она благословит ваши леса.',
  'When Nerthus drives through the land in her veiled wagon, drawn by cows, nobody goes to war, and everything made of iron is locked away. It is over far too soon. Lay 200 gold in the wagon, and a lord of the elves and an archer will walk behind it to your door.':
    'Когда Нертус объезжает землю в крытой повозке, запряжённой коровами, никто не воюет, а всё железное лежит под замком. Жаль, что недолго. Положите в повозку 200 золота, и за нею до ваших дверей дойдут владыка альвов и лучник.',
  'Freyr was given Alfheim, the home of the light elves, as a tooth-gift. Rule seven settlements, and the elves will march for you, and Skíðblaðnir, the ship that sails the sky, will carry your army.':
    'Фрейру подарили на первый зуб Альвхейм, дом светлых альвов. Владейте семью поселениями, и альвы пойдут за вас, а Скидбладнир, корабль, что плывёт по небу, понесёт ваше войско.',
  'A Full Storehouse': 'Полная кладовая',
  'Sjöfn turns hearts toward love and households toward plenty. Gather 800 gold, and she will see your people want for nothing.':
    'Сьёвн обращает сердца к любви, а дома к достатку. Соберите 800 золота, и она позаботится, чтобы ваш народ ни в чём не нуждался.',
  'Freyr’s little servant brews and bakes, and boasts of it loudly. Rule 160 families to eat his bread.':
    'Маленький слуга Фрейра варит пиво и печёт хлеб и громко этим хвастает. Правьте 160 семьями, чтобы было кому есть его хлеб.',
  'Freya’s husband went away on long roads, and she wept red gold for him and looked for him under a different name in every country. He stops only where there is good company. Lead four heroes, and he will sit down at your fire, and forget his sword there.':
    'Муж Фрейи ушёл в дальние странствия, и она плакала по нему красным золотом и искала его, в каждой стране под новым именем. Останавливается он только там, где хорошее общество. Ведите за собой четырёх героев, и он присядет к вашему костру и забудет у него меч.',
  'Mjölnir, Sif’s golden hair, Freyr’s folding ship: the gods keep their treasures close. Show the Thunderer you can do the same. Keep five artefacts.':
    'Мьёльнир, золотые волосы Сив, складной корабль Фрейра: боги держат свои сокровища при себе. Покажите Громовержцу, что и вы так умеете. Храните пять артефактов.',
  'Freyr gave away his own sword to win Gerd, daughter of the sea-giant Gymir, and the giant has respected the Vanir ever since. He respects strength above all: win eight battles, and one of his frost-bearded kin will walk behind your banner, with a troll to carry his axe.':
    'Фрейр отдал собственный меч, чтобы добыть Герд, дочь морского великана Гюмира, и с тех пор великан уважает ванов. Превыше всего он чтит силу: выиграйте восемь битв, и один из его заиндевелых родичей пойдёт за вашим знаменем, а тролль понесёт его топор.',
  'Hrungnir’s heart and head were stone, and he raced Odin across the sky for a wager. Gather eight warriors under your banner.':
    'Сердце и голова Хрунгнира были каменными, и он на спор скакал наперегонки с Одином по небу. Соберите под знаменем восемь воинов.',
  'Angrboda bore the wolf, the serpent and the queen of the dead. She asks for a horde: twelve warriors.':
    'Ангрбода родила волка, змея и царицу мёртвых. Она просит орду: двенадцать воинов.',
  'Thiazi stole Idunn in the shape of an eagle and died with his feathers alight. Burn three settlements in his memory.':
    'Тьяцци в обличье орла похитил Идунн и погиб с горящими перьями. Сожгите три поселения в его память.',
  'Skadi tried to live by the sea with her husband, but the gulls woke her every morning. So she went back up to the wolves and the snow, from where one can see a very long way. See nearly a third of the world, and a jotun of her house will come down and tell you of the rest.':
    'Скади пробовала жить с мужем у моря, но по утрам её будили чайки. И она вернулась наверх, к волкам и снегу, откуда видно очень далеко. Осмотрите почти треть мира, и ётун из её дома спустится и расскажет вам об остальном.',
  'Loki was born of giants and never forgot it. He walks every road in a hundred shapes. Follow him: explore nearly half of the world, and he will give you Naglfar, the ship of the dead, which sails the wind.':
    'Локи рождён от великанов и никогда этого не забывал. Он ходит всеми дорогами в сотне обличий. Следуйте за ним: исследуйте почти половину мира, и он отдаст вам Нагльфар, корабль мертвецов, что плывёт по ветру.',
  'Vafthrúdnir wagered his head that he could answer anything, and lost it over the one question that only Odin could answer. He has gone off clever guests since then. Lead four heroes into his hall, and you may take his war-coat, and the young dragon from the gate.':
    'Вафтруднир поставил голову на то, что ответит на что угодно, и проиграл её на том единственном вопросе, на который мог ответить лишь Один. С тех пор умные гости ему не милы. Приведите в его чертог четырёх героев и забирайте боевой доспех, а с ним и молодого дракона от ворот.',
  'Hermod rode nine nights down to Hel’s gate to beg for Baldr’s life, and Hel named her price. The Jotnar respect a hard bargain: rule 200 families.':
    'Хермод девять ночей скакал вниз к вратам Хель, чтобы вымолить жизнь Бальдра, и Хель назвала свою цену. Ётуны уважают жёсткий торг: правьте двумя сотнями семей.',
  'A king caught Dvalin outside his rock and made him forge a sword. Dvalin forged it well, and cursed it: it has to kill each time it is drawn. The giants think it the best joke in the nine worlds. Burn four settlements, and he will send you three axemen of his own kin, who know what not to touch.':
    'Один конунг застал Двалина вне скалы и заставил выковать меч. Двалин выковал его на славу и проклял: стоит меч обнажить, и он должен кого-нибудь убить. Великаны считают это лучшей шуткой девяти миров. Сожгите четыре поселения, и он пришлёт вам трёх топорников из своей родни, которые знают, чего нельзя трогать.',
  'Alvíss knew the name of every thing in every world, and talked until the sun rose and turned him to stone. Learn the lie of the land.':
    'Альвис знал имя каждой вещи в каждом мире и говорил, пока не взошло солнце и не обратило его в камень. Разведайте местность.',
  'When the wolf had broken every chain, the gods sent Skírnir down to the dwarves to order a ribbon. He found the way, and did not haggle. They have liked him ever since. He likes to find somebody at home when he calls: hold three settlements.':
    'Когда волк порвал все цепи, боги послали Скирнира вниз, к гномам, заказать ленту. Дорогу он нашёл, торговаться не стал, и с тех пор его там любят. А он любит заставать хозяев дома: владейте тремя поселениями.',
  'Dvalin taught the dwarves to carve runes. Rule five settlements, and his people will leave their halls to serve you.':
    'Двалин научил гномов резать руны. Владейте пятью поселениями, и его народ покинет свои чертоги, чтобы служить вам.',
  'Eitri laid the pigskin in the forge and pulled out a boar with golden bristles. Hold 700 gold and he will string you a bow.':
    'Эйтри положил в горн свиную шкуру и вынул вепря с золотой щетиной. Имейте 700 золота, и он натянет вам лук.',
  'Ivaldi’s sons made Sif’s golden hair, the ship Skidbladnir and Odin’s spear. Keep four artefacts to show them you value fine work, and a ship of their making will fly for you.':
    'Сыновья Ивальди сделали золотые волосы Сив, корабль Скидбладнир и копьё Одина. Храните четыре артефакта, чтобы показать, что цените тонкую работу, и корабль их работы полетит для вас.',
  'Nordri, Sudri, Austri and Vestri stand at the corners of the world and hold up the sky. Not one of them can leave to see what the other three are looking at. See more than half of the world, and tell them, and two thanes will come to you from under the edge of it.':
    'Нордри, Судри, Аустри и Вестри стоят по углам мира и держат небо. Никому из них нельзя отлучиться и посмотреть, что видят остальные трое. Осмотрите больше половины мира и расскажите им, и из-под самого края к вам придут два тана.',
  'Dáinn and his friend Nabbi made a battle-boar whose bristles shine in the dark, and they have wondered ever since who would be fit to follow it. Lead four heroes, so that they can compare. There is a coat of mail in it, and a guardian of stone.':
    'Даинн с приятелем Набби сделали боевого вепря, чья щетина светится в темноте, и с тех пор гадают, кто достоин за ним идти. Ведите за собой четырёх героев, чтобы им было с кем сравнить. За это полагаются кольчуга и каменный страж.',
  'The fetter that bound Fenrir was made by dwarves from the roots of a mountain and the breath of a fish, and Tyr paid for it with his hand. Offer 1500 gold to the forge that made it.':
    'Путы, сковавшие Фенрира, гномы сделали из корней горы и дыхания рыбы, а Тюр заплатил за них рукой. Пожертвуйте 1500 золота кузне, что их сделала.',
  'Two dwarves brewed the mead of poetry, and every verse that Bragi makes still tastes of it a little. He owes them a song, and for a song something has to happen first. Win eight battles, and three berserkers who know all the choruses will stay to guard the forge.':
    'Мёд поэзии сварили два гнома, и в каждом стихе Браги до сих пор есть его привкус. Он задолжал им песню, а для песни сперва должно что-нибудь случиться. Выиграйте восемь битв, и три берсерка, которые знают все припевы, останутся охранять кузню.',
  'Four dwarf smiths forged the Brisingamen, and Freya of the Vanir paid their price to wear it. She has not forgotten the smoke of their forge. Hold six artefacts of dwarf-craft, and she will send a wizard who knows the fire-craft.':
    'Четыре гнома-кузнеца выковали Брисингамен, и Фрейя из ванов заплатила их цену, чтобы его носить. Дым их кузни она не забыла. Владейте шестью артефактами гномьей работы, и она пришлёт чародея, знающего искусство огня.',
};

export function questEntries(): Record<string, string> {
  const d: Record<string, string> = { ...GODS, ...EPITHETS, ...TITLES, ...TEXTS, ...CLASSIC, ...ITEMS };
  // "Völund the Smith": a god with an epithet, as the reports and tips write them.
  for (const q of tableOf<QuestDef[]>('quests')) {
    const god = GODS[q.god] ?? q.god, ep = EPITHETS[q.epithet] ?? q.epithet;
    d[`${q.god} ${q.epithet}`] = `${god} ${ep}`;
  }
  return d;
}
