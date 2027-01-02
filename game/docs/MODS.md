# Modifications

**New Extended game** opens a choice of games. The first is the Northern saga, the game as it stands in the source; the others are *modifications*: other peoples, gods, warriors, tales, pictures and voices, played by the same Extended rules unless they change those too. Classic is never modified.

## How it works

Every table of the game that may change is registered by the module that owns it (`src/core/mods.ts`):

```ts
export const UNITS = moddable('units', { hero: … });
```

`useMod(id)` puts all tables back as the source has them, then writes one modification's changes into them, in place. The rules, the screens and the drawings do not need to know that modifications exist, and nothing of one game is left in another (`src/mods/mods.test.ts` checks this). A new game is made with `settings.mod`; loading a save, or returning to a running game from the menus, makes its modification active again. A save made with a modification that the game does not know is refused with a message.

A change is one of these:

- **an object** is merged into the table, at any depth: `units: { hero: { name: 'Bogatyr' } }`;
- **a list or a plain value** takes the place of the old one;
- **a function** is given a copy of the original and returns the whole new table: `quests: (base) => base.map(…)`.

What is worked out from the tables (such as the index of quests) is rebuilt in `onModChange`. Something that cannot be changed yet needs one line: wrap its table in `moddable`.

A modification with `hidden: true` is not offered in the list of games. Classic is one: every new Classic game is played by it (`src/mods/classic`).

## Tables

| Kind | Tables |
|---|---|
| Rules | `units`, `recruitable`, `heroOfPath`, `shipCost`, `armyMax`, `spells`, `powers` (what lasting magic does), `buildings`, `difficulties`, `terrain`, `victoryChoices`, `encounterChance`, `unitHome` (whose gods send a warrior), `kinNames` (what one people calls a common warrior), `unitAbout` (a line about each warrior), `fireMountain` (a burning mountain on the map, as a landmark), `rules` (what Classic and Extended do differently, and `special`, the one rule each world has for itself) |
| World | `paths`, `chieftains`, `startYear`, `months`, `monthNotes`, `mapSizes`, `monasteries`, `placeBeginnings`, `placeEndings`, `europeTowns`, `worldMap` (lands, waters, ranges, rivers and climate of the world that is the same in every game), `worldSheet` (its size in tiles, and the degrees it spans), `lairs`, `lairLore`, `denMasters` (name, sign and trick of the one at the bottom of a den), `hoard`, `wyrmHoard`, `encounters`, `roaming`, `events`, `meetings`, `chains` and `chainSteps` (tales in parts) |
| Gods and tales | `quests`, `finalWays` (the other way to do the last task), `heroNames`, `heroWomen`, `heroTraits`, `guide`, `idleThreats`, `homes`, `people`, `pathLore`, `sayings`, `tempers` (how each computer chieftain behaves), `rivalWords` (what they say), `score` and `titles` (what a saga is worth) |
| Jokes | `barks`, `barksByRace`, `barksByType`, `epitaphs`, `heroFates`, `beheaded`, `victoryQuips`, `defeatQuips`, `raidQuips`, `sackQuips`, `burnQuips`, `settleQuips`, `advice`, `noRoute`, `noMoves`, `riddles`, `errandNews`, `nags`, `gossip` |
| Wording | `wording`: whole phrases of the screens, and words replaced everywhere, in each language |
| Figures | `figures` (a painter for each kind of warrior), `helmets`, `looks`, `races`, `horses`, `ship`, `townStyles` (how each people builds), `devices` (the sign on its heroes' banners), `passings`, `passingSounds`, `endings` |
| Gods' stones | `portraits`, `headgearArt`, `beastArt`, `letters`, `godRealms`, `pathRealms`, `portraitRaces`, `emblems`, `godEmblems`, `pathSigns` |
| Look and sound | `themes`, `scenes`, `film`, `chart`, `music` |

`chart` holds every word on the map of unexplored lands. With `runes: true` the great names are carved in runes, with the reading beneath; with `runes: false` they are written as `old` spells them, or plainly where it is silent.

## Making one

1. Make a folder in `src/mods/` with an `index.ts` that exports a `Mod`: an id, a name, a line for the chooser, and its tables. Add it in `src/mods/index.ts`. Rules and texts must not touch the page, so that the tests can play them.
2. Put drawings and the film in a `looks.ts`, added in `src/mods/looks.ts`.
3. Put its Russian in a dictionary, added to `MOD_RU` in `src/i18n/ru/index.ts`. It holds only what differs. `unitEntries` makes the grammar of the warriors from four forms each; they must be masculine.
4. Give the film's lines and the gods to the narrator (`docs/voice`), with the modification's `film.voice` before the names of its film lines.
5. `npm test` tells of unknown tables, missing recordings and paintings. The checks of the Slavic tale (same tasks and gifts, a face and a home for each god, everything in Russian) are a good beginning for another.

The ids of the four Paths (`aesir`, `vanir`, `jotnar`, `dvergar`) and of the warriors are only slots: they stay the same whatever they are called.

## The Matter of Britain

`src/mods/britain`, set in the British Isles in the year 600. The tasks and their gifts are those of the Northern saga, place for place.

| Path | People | Their gods and heroes | Final quest | Hero |
|---|---|---|---|---|
| The Red Dragon | Britons | Lleu, Rhiannon, Merlin, Gwyn ap Nudd, Boudica | Arthur | Knight, fetched to Avalon by the three queens |
| The Harp | Gaels | the Dagda, the Morrígan, Manannán, Cú Chulainn, Danu | Lugh | Sídhe Lord, for whom the hill opens |
| The Painted Stone | Picts | Scáthach, Broichan, the Stoor Worm, the Nuckelavee, Bride | the Cailleach | Mormaer, who becomes a carved stone |
| The White Horse | Anglo-Saxons | Thunor, Tiw, Frige, Weland, Beowulf | Woden | Thegn, given to the sea in a ship |

- The Angles and the Saxons had the same gods, so they are one people here, and the Gaels of Ireland have the fourth place.
- The world is `map.ts`: 64 tiles by 96, from the Channel to Shetland, with a corner of Gaul. The seats are Caerleon, Tara, Craig Phadrig (Inverness) and Cantwaraburh (Canterbury). Towns bear the names of the time as far as they are known.
- The months are those that Bede gives for the English. The names round the gods' stones are in ogham, a loose transliteration.

**How old is it?** The tale mixes layers on purpose:

- *Early:* the gods of the days of the week, the poems of Widsith, Beowulf and the Gododdin, the Irish cycles, the Welsh tales of the Mabinogion, all written down centuries after 600 by Christian hands. The names of Pictish kings come from their king lists; Calgacus and Boudica are in Tacitus.
- *Later:* what the Picts believed is not known. Their tree is filled from the folklore of the Highlands and Orkney (the Cailleach, the Blue Men, the Nuckelavee), written down in the last three hundred years. The Lady of the Lake and the sword come from the romances.
- *Barely attested:* Eostre is known from one sentence of Bede. The wicker giant is Caesar's report about Gaul.

## The Tale of Arna

`src/mods/arda`, set in the Midrealm, a world of high fantasy, in the year 2950 of the Long Age: a contest of four realms. The names are this game's own, and so are the wording, the pictures and the voices; no text, picture or music from any book, film or game is used. The ids of the mod and its quests (`arda`, and those that name the voice files) are older than the present names and stay as they are, so that saved games go on working.

| Path | People | Their powers | Final quest | Hero |
|---|---|---|---|---|
| The White Tree | Erdain: Gandor, Rohar, the Rangers | Vaelar who pitied Men, heroes of the three houses, Thorandor | Menvë | Captain, fetched by an eagle |
| The Stars | Eldrin: Lóriven, Ravendell, Murkwood | Vaerda's friends among the Vaelar, Lúvien, Faënor, Mossbeard | Vaerda | Elven-lord, who sails into the West |
| The Eye | Shadow: Orcs, trolls, wraiths | Saurvan, Varrogs, dragons, Skelob, orc chieftains | Morhoth | Black Númendorean |
| The Stone | Kharzûd: Erevor and the Iron Hills | Durvin, Telvar, Thorvin and other kings and smiths | Auvë | Dwarf-lord |

- The world is `map.ts`: Midrealm from the Pale Havens to Rhûl. The seats are Minar Tareth, Caras Galdan, Barath-gûr and Erevor.
- The table `fireMountain` (`src/core/fireMountain.ts`, off in every other game) sets Orodrun on the map. It is a landmark: the land about it is drawn burnt, and nothing else depends on it.
- The raiders' "monasteries" are temples of the dark cults.

## The Slavic tale

`src/mods/slavic`. The numbers, the tasks and their gifts are those of the Northern saga, place for place, so both are equally hard.

| Path | People | Their gods | Hero |
|---|---|---|---|
| Men | Polyane | Perun, Dazhbog, Khors, Stribog, the bogatyrs | Bogatyr, carried to Iriy by the Firebird |
| The Forest | Lesoviki | Mokosh, Zhiva, Yarilo, Ravijojla, the Domovoi | Leshy, who takes root as an oak |
| The Dead | Navi | Koschei, Morana, Baba Yaga, Viy, Zmey Gorynych | Deathless Knight, taken back by Nav |
| The Mountain | Chud | Svarog, Svarozhich, the Stone Maid, Poloz | Chud Master, for whom the hill opens |

**How old is it?** Little was written down about the gods of the Slavs, and much was made up later. The tale mixes three layers on purpose:

- *Named in old sources* (chronicles, sermons, the Lay of Igor's Host, Helmold, Saxo, Thietmar): Perun, Veles, Mokosh, Svarog, Svarozhich, Dazhbog, Stribog, Khors, Rod and the Rozhanitsy, Svetovit, Rugievit, Yarovit, Prove, Zhiva, Chernobog, Boyan.
- *From epic songs, fairy tales and village belief*, written down much later: the bogatyrs, Baba Yaga, Koschei, the Zmey, the Domovoi, the Vodyanoy, the rusalki, the vily, Likho, Kupala, Yarilo, Morana, the Chud under the ground.
- *Late or doubtful*: Dzevana is first named by Długosz in the fifteenth century; Viy is known from Gogol; Belun, the Polevik's looks and Shubin come from nineteenth-century collectors and miners' tales. The four peoples as enemies, their halls and their wars are this game's own.

The month names are those of old Russian calendars. The tale begins in 862, the year under which the Primary Chronicle tells of the calling of Rurik. The names round the gods' stones are in Glagolitic letters, a loose transliteration like the runes of the saga. The paintings are listed in `docs/paintings/README.md` and `docs/scenes/README.md`.

## Wild lands

`lands` holds names with their tales for each kind of land (`mountains`, `forest`, `hills`, `moor`); a modification replaces the lists (see `mods/*/lands.ts`, where the Russian stands beside the English). `landTales`, `landOpenings`, `landRumours` and `landQuiet` are texts for any land. A world map gives names by `name` on its `ranges`, and by `woods`. `waters` names the rivers, bays, straits and lakes of random worlds; a world map has `riverNames` (in the order of `rivers`) and `seas`. A new treasure needs a picture under its name in `itemArt` (`ui/itemArt.ts`); without one it gets the plain picture of its kind.
