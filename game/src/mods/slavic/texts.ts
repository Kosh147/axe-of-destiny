// The Slavic tale in words: lore, sayings, lairs and jokes. The sayings are folk proverbs, freely turned
// into English; the rest was written for this game.

/** Beginnings and endings of place names, in Latin letters and in Cyrillic. */
export const PLACE_BEGINNINGS: Record<string, string> = {
  Belo: 'Бело', Cherno: 'Черно', Novo: 'Ново', Staro: 'Старо', Krasno: 'Красно', Miro: 'Миро', Rado: 'Радо', Dobro: 'Добро', Yaro: 'Яро',
  Svyato: 'Свято', Zlato: 'Злато', Lyubo: 'Любо', Volko: 'Волко', Sokolo: 'Соколо', Zimo: 'Зимо', Medo: 'Медо', Svetlo: 'Светло', Tikho: 'Тихо',
  Velo: 'Вело', Boro: 'Боро', Lugo: 'Луго', Vodo: 'Водо', Berezo: 'Березо', Koro: 'Коро', Ostro: 'Остро', Gosto: 'Госто', Vyshe: 'Выше', Turo: 'Туро',
};
export const PLACE_ENDINGS: Record<string, string> = {
  gorod: 'город', grad: 'град', slavl: 'славль', bor: 'бор', brod: 'брод', dub: 'дуб', les: 'лес', gora: 'гора', polye: 'полье', vets: 'вец',
  yar: 'яр', mysl: 'мысль', stav: 'став',
};

export const LORE = {
  aesir: {
    blurb: 'Perun, Dazhbog and the bogatyrs. Warriors, heroes and wonders',
    motto: 'The dead know no shame.',
    lore: 'The Polyane, the people of the fields, live on the hills above the Dnieper. Kiy and his brothers founded their first town, and on its hill stand the gods: Perun with a silver head, Dazhbog, Stribog and Khors. Their princes feast with their warriors and grudge them nothing, for with warriors gold can be found, and with gold no warriors can be bought. Their gods reward boldness with heroes, werewolves and weapons of legend. “Let us not shame the land, but lay down our bones here,” said Prince Svyatoslav; “the dead know no shame.”',
    music: 'Lyre and the horn of the hall, in the dorian mode, over a steady drum.',
  },
  vanir: {
    blurb: 'Mokosh, Yarilo and the Queen of the Vily. Farmers, hunters and archers',
    motto: 'As you call into the forest, so it answers.',
    lore: 'Where the ploughland ends the Lesoviki begin: the leshy, who is as tall as the pines among pines and as low as the grass in grass; the vily, cloud-gatherers and archers of the high meadows; the rusalki in the birches and the grandfather behind every stove. Above them all stands Mokosh, the moist mother earth. They ask little: greet the forest as you enter, leave the first ear of corn, and do not whistle. Those who remember it live well, and grow many.',
    music: 'Flutes and bells in the bright lydian mode, without drums.',
  },
  jotnar: {
    blurb: 'Koschei, Morana and Baba Yaga. The dead, who burn what they cannot hold',
    motto: 'Every road ends at our gate.',
    lore: 'Beyond the burning river Smorodina lies Nav, the land of the dead. Baba Yaga keeps its border in a hut on hen’s legs, Morana sends it guests each winter, and Koschei the Deathless counts his gold there and withers over it. In a year the monk remembered, the navi rode through the streets of Polotsk at night, and by day only the hoof-prints of their horses were seen; and people died of the wounds. They were buried without honour, or not at all. Now they want houses of their own.',
    music: 'Low horns and throat-singing in the dark phrygian mode, to a great slow drum.',
  },
  dvergar: {
    blurb: 'Svarog, the Stone Maid and the Great Serpent. Gold, craft and walls',
    motto: 'We dug our halls before your birches grew.',
    lore: 'Once the Chud with the pale eyes lived in the forests of the north. When the white birch came, and strangers after it, they went under the ground and took their copper, their gold and their bells with them. Svarog threw them his tongs from the sky; the Stone Maid opens the veins of ore to them; the Great Serpent draws the gold after him like a cloak. Their masters grow strong slowly, through treasure, craft and walls of stone, and what they have dug they do not give back.',
    music: 'Deep voices humming in the aeolian mode, to the ring of hammer on anvil.',
  },
};

export const SAYINGS = [
  'The dead know no shame.',
  'As you call into the forest, so it answers.',
  'Measure seven times, cut once.',
  'Do not praise the day before evening, nor the bear’s skin before the bear is dead.',
  'Trust in Perun, but do not lie on your side.',
  'The wolf is fed by his feet.',
  'A drop of honey catches more than a barrel of tar.',
  'The quieter you ride, the further you will be.',
  'He who comes with a sword will find one waiting.',
  'An old friend is better than two new ones.',
  'One man in the field is no army.',
  'For a dear friend seven versts are no detour.',
  'Thunder has not yet struck, so the farmer does not look up.',
  'Prepare the sledge in summer and the cart in winter.',
  'A guest in the house is a god in the house, for three days.',
  'The horse has four legs, and it stumbles too.',
  'You will not hide an awl in a sack.',
  'If you are afraid of wolves, do not go into the forest.',
  'Two bears do not live in one den.',
  'Morning is wiser than evening.',
  'The word is not a sparrow: once it flies out, you will not catch it.',
  'The prince’s mercy is dew on the grass.',
  'Water does not flow under a lying stone.',
  'The tale is quickly told; the deed is not so quickly done.',
];

const NORSE = /\b(jarl|dwarf|giant|Elves|Odin|Valhalla)\b/;

/** The guslar gives the skald's advice, where it holds good among the Slavs, and some of his own. */
export const advice = (base: string[]): string[] => [...base.filter((x) => !NORSE.test(x)),
  'A guslar says: "Never tell Baba Yaga that you are not hungry."',
  'A guslar says: "If the hut turns its back to you, ask again, and more politely."',
  'A guslar says: "A leshy never gets lost. If you meet one, it is you who are lost."',
  'A guslar says: "The straight road is shorter. That is why the robber sits there."',
  'A guslar says: "Count the heads of a zmey before the fight, and again after it."',
];

export const barks = (base: Record<string, string[]>): Record<string, string[]> => {
  const more: Record<string, string[]> = {
    start: ['Perun is watching. Look busy.', 'And I was only asked to hold the horse.', 'For the land and for the pies!'],
    kill: ['Greetings to Koschei!', 'Fly to Iriy, falcon!'],
    hurt: ['Oh, mother of earth!', 'That was my good shirt!'],
    flee: ['Iriy can wait.', 'Morning is wiser than evening!'],
    win: ['Now to the bath-house!'],
    dying: ['Give the horse… to my brother…', 'So that is where the road went…'],
  };
  return Object.fromEntries(Object.entries(base).map(([k, xs]) => [k, [...xs.filter((x) => !NORSE.test(x)), ...(more[k] ?? [])]]));
};

export const BARKS_BY_RACE = {
  dwarf: {
    start: ['Mind the beards!', 'Come down to us. It is only one step.', 'Gold first, questions later.', 'We have buried better men. Under better hills.'],
    kill: ['Timber!', 'Into the seam with him!', 'Check his pockets.'],
    flee: ['Down! Down! Everyone down!'],
  },
  elf: {
    start: ['Who whistled in my forest?', 'You left the path. That was a mistake.', 'Mind the anthill.'],
    kill: ['Mushrooms will grow well here.', 'Now he is quiet.', 'The forest answers.'],
    hurt: ['My moss!', 'I have been bitten by better wolves!'],
    flee: ['I was never here.'],
  },
  giant: {
    start: ['Cold hands, warm welcome.', 'You are expected.', 'It does not hurt. Not for long.'],
    kill: ['One more at the table.', 'Now you are ours.', 'Lie down. Get up.'],
    hurt: ['I have died of worse.', 'That arm was not mine anyway.'],
    flee: ['Cockcrow! Cockcrow!'],
  },
};

export const BARKS_BY_TYPE = {
  berserker: { start: ['AWOOO!', 'Is it full moon yet?', 'Hold my shirt. I shall want it back.'], kill: ['MORE!', 'Chewy.'], hurt: ['GRRR! TICKLES!'] },
  troll: { start: ['Good evening.', 'You will not mind if I bite?'], kill: ['Just a sip.', 'A little salt would not hurt.'], hurt: ['Not the aspen!'] },
  drake: { start: ['*three small heads squeak*'], kill: ['*squabbles over it*'], hurt: ['*squeak!*'] },
  skeleton: { start: ['*rattle*', 'Who has my other foot?'], kill: ['Welcome.'], hurt: ['*clack*'] },
  ogre: { start: ['From the top of the tree I saw you!', 'Hoo!'], kill: ['Thump.'], hurt: ['Hrrr!'] },
  fireGiant: { start: ['Who let the fire go out? Not I.'], kill: ['Well done.'], hurt: ['Pssst!'] },
  frostGiant: { start: ['Are you warm, my dear?', 'Shut the door.'], kill: ['Frozen stiff.'], hurt: ['A crack!'] },
  necromancer: { start: ['Up you get, friends.'], kill: ['You start on Monday.'], hurt: ['I have died of worse.'] },
  draugr: { start: ['Join… us…', 'Ssso cold…'], kill: ['One more under the mound…'] },
  wyrm: { start: ['*three heads hiss*', 'I take the left one! No, I do!'], kill: ['*burp* *burp* *burp*'] },
  giant: { start: ['Foo, foo! I smell living men!', 'Who has been ploughing on my back?'], kill: ['Hm. Crunchy.'], hurt: ['Was that a gnat?'] },
  valkyrie: { start: ['One feather on the sill, and here I am.', 'Look up.'], kill: ['He never saw me.', 'Back to the clouds.'], hurt: ['My feathers!'] },
  boarRider: { start: ['He only looks sleepy.', 'Do not run. He likes it when they run.'], kill: ['Good bear!', 'No honey for you.'], hurt: ['Now he is awake.'] },
  stoneGuard: { start: ['*stone grinds on stone*'], kill: ['*crunch*'], hurt: ['*a pebble falls*'] },
  kraken: { start: ['*a whiskered mouth opens*'], kill: ['*gulp*'], hurt: ['*the water boils*'] },
};

export const EPITAPHS = [
  '{who} falls.',
  '{who} falls.',
  '{who} falls. Swan-geese take note.',
  '{who} has gone over the Kalinov Bridge. There is no toll in that direction.',
  '{who} goes to Iriy. The birds make room.',
  '{who} will not be needing that shield any more.',
  '{who} collapses with a look of mild surprise.',
  '{who} is now a cautionary tale.',
  '{who} dies as they lived: briefly.',
  '{who} lies down on moist mother earth.',
  '{who} has made a guslar very happy.',
];

export const HERO_FATES = {
  hero: 'The Firebird comes for {who}. In Iriy it is always spring.',
  elfLord: '{who} takes root. In a hundred years it will be a fine oak.',
  jotun: 'Nav takes {who} back. It was only a loan.',
  thane: 'The hill opens for {who}, and closes. The bells are ringing below.',
};

export const RAID_QUIPS = [
  'The villagers hid their best goat. You found it anyway.',
  'Someone took the church bell. Nobody admits to it.',
  'The domovoi threw a boot after you, and hit.',
  'One of your men comes back wearing three hats.',
];
export const BURN_QUIPS = [
  'The smoke can be seen from Buyan. Perun raises an eyebrow.',
  'Nothing left but ash and a very confused cat.',
  'Your warriors bake turnips in the embers.',
];

export const LAIRS = {
  wolves: {
    names: ['the pack of the White Wolf', 'the Smorodina wolves', 'the wolves of the Dark Wood', 'the Moon-eaters', 'the pack of Old Lame-leg', 'the Hungry Forty', 'the Red-tongues', 'the werewolf’s brood', 'the wolves of Volchy Yar', 'the grey guests', 'Morana’s hounds', 'the Winter-runners'],
    woes: [
      'They have learned to take children from the summer pastures.',
      'Their leader walks on two legs when the moon is full, and there are those who recognise the walk.',
      'No herd is safe within a day’s walk of their den, and the shepherds no longer go out alone.',
      'They howl under the walls at night, and the dogs whine and will not answer.',
    ],
  },
  barrow: {
    names: ['the kurgan of Prince Cherny', 'the Black Grave', 'the kurgan of the Seven Brothers', 'the mound of the Drowned Bride', 'Igor’s mound', 'the Silent Kurgan', 'the kurgan of the Nameless Khan', 'the Sorcerer’s grave', 'the mound at the crossroads', 'Askold’s grave', 'the kurgan of the Stone Woman', 'the grave without a name'],
    woes: [
      'The dead prince rides out at night, and in the morning there are hoof-prints on the roofs.',
      'Lights burn on the mound at midwinter; those who go to look are found frozen in the morning.',
      'He was buried with his gold and his horse, and he will give up neither.',
      'No feast was held for the dead, and now they come to hold it themselves.',
    ],
  },
  trollDen: {
    names: ['the graveyard at Deaf Hollow', 'the Aspen Wood', 'the old plague-pit', 'the Potter’s Field', 'the burnt village', 'the Miller’s cellar', 'the Crooked Barn', 'the graves by the bog', 'the Hanged Man’s copse', 'the Empty Farm', 'the Red Ravine', 'the house of the Widow Mila'],
    woes: [
      'Something knocks at the shutters and calls people by name. It is best to answer at the third knock, not before.',
      'The cows give blood, and the young men of the village have grown very pale.',
      'Three times the gravedigger drove in the aspen stake, and three times he found the grave open.',
      'The upyrs come to weddings. They sit quietly at the end of the table, and nobody knows whose guests they are.',
    ],
  },
  wyrm: {
    names: ['Zmey Gorynych’s cousin', 'the Zmey of the Sorochin Hill', 'Tugarin’s nest', 'the Six-headed One', 'the Fiery Zmey', 'the Old Zmey of the Ramparts'],
    woes: [
      'It asks for a maiden each year, and is offended by the substitutes.',
      'Its breath has blackened the high pastures for three winters.',
      'It flies to the widows at night as a ball of fire and comes down the chimney as their husband.',
    ],
  },
};

/** In the order of the hoards of the Northern saga. */
export const HOARD = ['Kurgan Sword', 'Grave-gold Temple-ring', 'Wolfskin Coat', 'Bow of the Old Princes', 'Navi’s Helm', 'Dead Man’s Hand', 'Ember-stone', 'Tear-grass',
  'Volot-feller', 'Sadko’s Coin', 'Karachun’s Icicle', 'Wind in a Knot', 'Thief’s Candle'];
export const ZMEY_HOARD = ['Zmey-scale Mail', 'Zmey-tooth Sword', 'Koschei’s Gold Ring'];

export const ENCOUNTERS = {
  giant: { name: 'Volot', text: 'What looked like a mound with a pine on it sits up, and scratches the pine.' },
  bear: { text: 'A bear taller than two men stands across the path. Behind him is his cave, and the cave is full of bones.' },
  dead: { name: 'Wandering navi', text: 'Horses can be heard in the mist, but there are only riders, and they have been dead a long time.' },
  kraken: { name: 'The Vodyanoy’s catfish', text: 'The water goes smooth and dark. Then a mouth opens under the ship, as wide as a barn door, with whiskers like ropes. There is nowhere to run!' },
};

export const ROAMING = {
  barrow: { name: 'Navi on the road', omen: 'The kurgan stands open ({name}). The dead are riding towards {place}, and their horses leave no tracks.' },
  trollDen: { name: 'Upyrs on the prowl', omen: 'The graveyard is empty ({name}). The upyrs are making for {place}, and they walk only by night.' },
  wyrm: { name: 'A zmey abroad', omen: 'The zmey has woken ({name}). Smoke drifts over the steppe towards {place}.' },
};

/** Texts of the screens and the rules, said in the words of the tale. The Russian of each is in ru.ts. */
export const WORDING = {
  phrases: {
    'None of your warriors survived. May the Valkyries find them.': 'None of your warriors survived. May the birds of Iriy find them.',
    'Europe in 793: the same map every game': 'Europe in 862: the same map every game',
    'Rune-stone site': 'Site of an old idol',
    'A rune stone stands here, and nobody lives beside it. One swordsman or archer would put down his weapons and found a hamlet of 3 families.': 'An old idol stands here, and nobody lives beside it. One warrior or archer would put down his weapons and found a hamlet of 3 families.',
  },
  words: {
    en: [
      ['\\bskald', 'guslar'], ['\\bSkald', 'Guslar'], ['\\blongship', 'strug'], ['\\bLongship', 'Strug'],
      ['\\bsaga', 'tale'], ['\\bSaga', 'Tale'], ['\\bmead-hall', 'gridnitsa'],
    ],
    ru: [
      ['медовые залы', 'гридницы'],
      ['(?<!\\p{L})скальд', 'гусляр'], ['(?<!\\p{L})Скальд', 'Гусляр'], ['(?<!\\p{L})драккар', 'струг'], ['(?<!\\p{L})Драккар', 'Струг'],
      ['(?<!\\p{L})саги(?!\\p{L})', 'былины'], ['(?<!\\p{L})Саги(?!\\p{L})', 'Былины'], ['(?<!\\p{L})саг', 'былин'], ['(?<!\\p{L})Саг', 'Былин'],
    ],
  },
};
