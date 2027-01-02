# Axe of Destiny — Game Design Document

> Working title. A browser turn-based strategy game about Viking chieftains competing for the favour of the Norse gods.
> **Inspiration:** *Hammer of the Gods* (New World Computing / Holistic Design, 1994), a game we loved as kids. Axe of Destiny is **not affiliated** with it or its makers, and uses none of its files, art or text.
> We keep its **mechanics and feel**. All **names, art, text, maps, music and quest content are our own**.
> Norse mythology (gods, realms, runes, sagas) is public domain and is used freely.
> Nothing is extracted from the original game files.

---

## 1. Pillars

1. **The gods are the win condition, not the empire.** You win by completing quests for the gods. Conquest is only one tool.
2. **Raid, don't hold.** Early on you hit coastal villages from a longship and leave before the militia recovers. Holding land comes later.
3. **Four paths to glory.** Each player follows a *Path* (family of gods) with its own quests, rewards, special troops and final goal.
4. **Glory matters.** Treaties, hostages, daughters given in marriage and oaths broken all shape diplomacy and quest difficulty.
5. **Easy to start, rich over time.** Version 0.1 is small. All content is data-driven so that lore, quests and features can be added without touching the core rules.

## 2. Core loop

```
Start of turn ─► reports/messages ─► pick a quest (if none active)
      ▲                                     │
      │                                     ▼
  next player ◄── quest check ◄── move armies · fight · raid · build · recruit · diplomacy
```

- A turn is a **month** (since 0.21), starting in **793 AD** (our choice: the Lindisfarne raid).
- Up to **4 players**, one per Path. Each seat is hot-seat human or AI.
- The game ends when someone completes **their Path's final quest** (Saga mode), when someone completes **N quests** (Short mode, default 20), or when only one player is left.
- **Elimination:** a player who owns no settlement at the end of their turn is out. If the capital is lost, the largest remaining settlement becomes the new capital.

## 3. The four Paths

Everyone starts with the same human Viking troops. The Path only decides which quests, rewards and final goal you get.

| Path | Theme | Quest focus | Special recruit (unlocked by quest) | Final goal |
|---|---|---|---|---|
| **Aesir** (Path of Men) | Glory & war-gear | Mix of all; collecting magic weapons | Berserkers | Own the great artefacts |
| **Vanir** (Path of Elves) | Fertility & growth | Founding colonies, population | Elf archers (fast in forest) | Control X% of world population |
| **Jotnar** (Path of Trolls) | Ruin & might | Destruction, war, surviving the tundra | Trolls (regenerate in battle) | Command a huge army |
| **Dvergar** (Path of Dwarves) | Wealth & craft | Gold, rich settlements, mountains | Dwarf axemen (fast in hills/mountains) | Hoard a mountain of gold |

## 4. The world map

- **Grid:** square tiles with **8-way movement**, as in the original. This keeps the "board game" look and works for both the world map and the battle map.
- **Sizes:** small 48×32, normal 64×40, large 96×64.
- **Generation:** seeded random terrain (height, moisture and latitude noise) with controls for ocean %, terrain mix, scatter, and whether north or south is cold. The same seed always produces the same map, which matters for multiplayer.
- **Rivers:** they spring in the hills and run downhill to the sea, joining where they meet. On foot, fording one costs +1, unless a road bridges it. Each river tile near a settlement gives +1 food, up to +3.
  - **Streams and great rivers:** a river is *great* once seven or more river tiles drain through it, the tile itself included (`riverFlow` in `src/core/world.ts`). Upper reaches are streams; lower reaches are great rivers.
  - **Longships:** they row along a great river at cost 1, as at sea, but must be carried across a stream (+2, as on land). This is the same in both rulesets.
  - **Look:** streams are thin threads. Great rivers are broad and darker, with pale sandy banks and an inked edge, and both open into estuaries where they meet the sea (see section on map art). The hover hint and the panels name the kind of river.
- **Monster lairs:** they are scattered in the wild, at least 7 tiles from any capital.
  - **They come back (0.27):** when fewer than two fifths of the first lairs are left, a new one may appear each month (one chance in two), away from settlements and armies. Chieftains within 9 tiles hear of it. Taking a hunting quest makes sure that more lairs than it asks for exist, wyrms not counted.
  - **Wolf packs** in forest and tundra.
  - **Barrows of draugar**, which regenerate.
  - **Troll dens.**
  - A rare **wyrm** on the mountains (9 melee, 5 fire, 14 HP).
  - Monsters never move and do not heal. Clearing a lair pays its gold, sometimes a treasure, and counts toward *lairs cleared* quests.
  - **Stronger dens (0.35):** 7–9 wolves, 4–6 draugar, 3 trolls with 1–3 wolves, or a wyrm with 1–2 drakes, scaled by difficulty. A den left alone gains a warrior and 15 gold in about one month of twenty, up to 14, 12, 9 or 5 in all. When a band goes roaming (5 wolves, 4 draugar, 3 trolls or the wyrm), the rest stay with the hoard.
- **Historical map (later):** a hand-made map of Northern Europe.
- **Fog of war:** each player has their own set of explored tiles. Later, unexplored areas could be drawn in sepia, as on an old map.

### Terrain

| Terrain | Food | Goods | Move cost | Notes |
|---|---|---|---|---|
| Grassland | 3 | 1 | 2 | |
| Tundra | 2 | 1 | 3 | |
| Forest | 1 | 2 | 4 | Elves move as if on grassland |
| Hills | 1 | 2 | 4 | Dwarves move faster |
| Mountains | 0 | 3 | 6 | Dwarves move faster |
| Ocean | 2 | 1 | 1 (ship) | Storms and sea serpents in open water |
| River (feature, later) | +1/+2 | +1 | ships can sail upriver | Big rivers give more |

- Moving through unexplored tiles is assumed to cost 5 when planning a path.
- An army may **carry its longship overland** (portage), which costs +2 per tile (+1 before 0.38), on roads and in unknown country too. Mooring the ship and leaving it behind comes later.

## 5. Settlements

| Size | Name | Families |
|---|---|---|
| 1 | Hamlet | 1–9 |
| 2 | Village | 10–24 |
| 3 | Township | 25–49 |
| 4 | Town | 50–99 |
| 5 | City | 100+ |

- **Production** = sum of the 3×3 terrain yields around the settlement × size.
- **Growth:** population grows with food, up to a cap.
- **Storehouse (treasury):** goods fill it each turn up to a cap. The owner takes 62.5% of the production (`RULES.taxShare`, half before 0.32; 42% in Classic since 0.45) in proportion to **how full the storehouse is**, so raiding a city hurts its owner's income for several turns.
- **Militia:** defenders grow by **1 unit per turn** up to a cap that depends on size. Hamlets raise farmers and a shooter; villages add warriors (swordsmen) and a bowman. From townships up there are **no farmers** (0.21), but swordsmen, housecarls, many archers and **Knights** (mounted, melee 5, 5 hp, militia only) and sometimes a **Wizard**: every city, about a third of towns and a few townships. About 40% of places are **archer towns**: they keep still more bowmen. Which towns have bows or a wizard is fixed by their position on the map.
- An **empty settlement** (population 0) is a rune-stone site that anyone can colonise.

### Victory at a settlement
After winning a battle at a settlement, the attacker chooses:

| Option | Loot | Damage | Movement used |
|---|---|---|---|
| **Raid** | 35% | light | 10% of max |
| **Sack** | 75% | medium; militia wiped | 50% of remaining |
| **Burn** | everything | settlement emptied | all |
| **Settle** | — | old population removed, your colonists move in | all |

A **monastery** offers no choice, only **Plunder** (0.35): 75% of the silver, for half the remaining movement. At least four families stay, so the house always begins again.

**Afterwards (0.35, both rulesets):** the place burns on the map for one turn, until the turn of whoever struck it comes round again (0.36, `fire`); a razed one is then a bare rune stone. How long it takes to pick itself up is counted apart (`sacked`: 2 to 4 months; computer chieftains leave it alone so long). From its next turn on it has a few defenders again, a quarter of the full muster a month and never fewer than two at a time.

Burning and sacking sometimes impresses local warriors, who then travel to your capital as **volunteers**.

### Colonising
Only Viking **swordsmen** and **archers** can become colonists. Each one becomes a family. Colonists can:
- settle an empty settlement,
- add population to a settlement you own,
- take over a neutral settlement peacefully if your colonists outnumber its families.

### Gold in a great realm (0.36, both rulesets, `src/core/settlement.ts`)

**By the way it has to travel (0.40, `sharePaid`, `wayHome`):** a settlement within 5 tiles of the capital pays 115% of its tax; each tile farther costs 6.5% of it, down to 15%. Joined to the capital by road or river, the way counts a third shorter. (0.36 to 0.39: the four richest paid all, each one after them a tenth less.) Trade is reckoned from what is paid. The first 20 warriors cost nothing; each one beyond them costs 2 gold a month (`keepOf`), never more than the chest holds, and nobody deserts. Winning one more settlement never lowers the income. In simulated games of 160 months the richest chieftain ended with 45,000 gold before and 12,000 after, most of the others with a few hundred to 4,000, and small realms were not touched.

### Growth, monasteries and the independent lands
- **Growth:** settlements grow every year, fast while they have room and slowly near the limit their land can feed. Most become townships or towns; only rich land and a market make a city. You hear when one of yours grows a size.
- **Independent towns:** some have raised a palisade or stone walls and a mead-hall, and old roads join the larger ones. Walls now show on the map.
- **Monasteries** (from the year 793, of course): a few quiet places, mostly on the shore, are houses of monks. They hold much silver and refill every year. They can only be plundered, never ruled. **Guard (0.35, `monasteryGuard`):** four monks and two knights behind a low wall with one gate; every 4 months without plunder one more joins them (knights, archers, a monk, a wizard), up to fourteen. In a new world the houses have had up to 7 months of peace.
- **World sizes:** small 64×44, normal 96×64, large 136×88.
- **Peace and war on the map:** foreign armies and settlements carry a dot, red at war with you, green at peace, amber otherwise.
- **River mouths:** a river widens into an estuary over its last reach, its water fades into the colour of the shallows, and it runs a few strokes past the shore before vanishing into the sea. Its banks use the coast's own sand and dark edge, so the river and coast borders meet in one line. Reeds grow along the lower reaches.
- **Coasts:** mountains, hills, trees, fields and landmarks are checked against the drawn coastline, not just the tile. A coastal peak shrinks towards the tile's heart until it stands wholly on land, or is left out. Trees keep clear of the widened mouths.
- **Detail:** trees have shadows, inked outlines and a lit side. Open grassland has bushes and boulders, and towns of some size have a boat drawn up on the nearest beach.
- **Lairs** each have their own name and trouble (Glám's howe, where the dead jarl rides the roofs). A quest to clear lairs names the nearest ones, gives their direction in days' march from your capital, and reveals them on your map when you accept it.

### Warriors and the look of battle
- **Figures:** every warrior is a small inked figure, lit from the front. The armoured wear mail, shields are painted boards with an iron rim and boss, and weapons have a glint.
- **Each unit its own silhouette (0.19):** no two units may look alike, in any army. Archer: hood and leather jerkin, short bow. Elf Archer: loose pale hair, feathers, leaf mantle, tall white bow drawn to the cheek. Elf-lord: antler crown. Berserker: two axes. Dwarf Axeman: great axe, breastplate, no shield. Thane: rune-hammer. Jotun: ice-blue, with a frozen boulder for a maul.
- **Peoples:** a player's Path decides how their warriors look. Men have halved shields and spangenhelms. Elves are slim, fair and long-haired, with leaf helms and a leaf on the shield. Giant-kin are big and grey-green, with tusks, hide caps and a jagged band on the shield. Dwarves are short and broad, with beards to the belt, horned helms and quartered shields. Independents wear homespun ochre.
- **Specials:** berserkers fight bare-chested and painted with woad under a bear's head. Archers carry quivers and an arrow on the string.
- **On the field:**
  - The armies march in from their own edges.
  - Archers loose a small volley, and the spare arrows stick in the ground.
  - Blows spray blood in the direction they were struck and leave spatters behind. A parried blow strikes sparks instead.
  - Heavy hitters shake the field.
  - The fallen stay where they fell.
  - The winners leap under a *Victory!* banner.

## 6. Units and armies

- An **army** holds 1–8 warriors and optionally one **longship**. Several armies can share a tile.
- **Movement, warrior by warrior:** each warrior has his own movement points a month (hero 12, elf lord 13, jotun 10, thane 11, elf archer 12, troll 9, most others 10). The unit cards show each one's points left. A group moves as far as its slowest warrior can, and every warrior in it pays each step. Warriors who split off or join keep their own count.
- **Side by side (0.35):** groups that together count 8 or fewer become one when they meet; larger ones stand side by side on the same tile, on any land or sea (before, only in one's own town). They defend it together.
- **Line behind line (0.35, both rulesets, `WAVE`, `STANDS`):** no more than 8 defenders fight at once, as many as an attacking group can have. Garrison and militia stand in front, armies behind. When a line falls and others remain, the place has not fallen: they make their stand further in (ramparts, market square, great hall; castle: inner keep; monastery: cloister; den: deeper in), without the wall and on a field of its own (`layInside`). The same group can press on, or the next go in; what is taken is held while someone camps beside it. An army that flees is out of it altogether.
- **Under the ground (0.36, `drawDen` in `src/render/insideArt.ts`):** a den is fought inside from the first line on, each kind with its own look: an earth-hole with beds of grass, a slabbed burial chamber, a troll cave with pools, a dragon’s hoard. A band that roams is met in the open.
- **The ship is a card (0.40, `shipCard`, `shipGoes`):** on land it lies among the warriors and is chosen as they are: ticked, it goes with those who march; otherwise it stays. A whole group carries its ship unless told not to, and chosen warriors walk unless told to carry it. If the only way is by sea, the ship is ticked for them, with a word about it.
- **From ship to ship (0.35):** chosen warriors can cross from their ship to another ship of yours on a neighbouring tile, if it has room.
- **Into a settlement (0.35):** stepping onto a tile where people live costs the same as a road, whatever the land.
- **Ship against ship (0.35, `layShips` in `src/core/field.ts`):** when two crews meet at sea, their ships lie side by side, each a deck five squares broad, with two or three boarding planks across the gap. The planks are the only way over, one warrior wide, and nobody steps on or off them sideways. Bowmen shoot across. Serpents and krakens still come to one ship alone.
- **Boarding at sea:** warriors without a ship can step from the shore onto an adjacent sea tile where a ship of theirs waits with room. That ends their march.
- **Standing orders:** a route longer than one month's march is kept, but the army does not march on by itself. At the start of each month the news says how many armies have routes. Select one and press **Go (O)** to march on. Orders end if the way is shut. The routes of other armies show on the map as gold dashes.
- **Army controls** (in the army panel, and as keys):

  | Control | Key | What it does |
  |---|---|---|
  | Go | O | Marches along the planned route, or continues the standing route |
  | Wait | W | Jumps to the next army; this one comes round again after the others |
  | Skip | Space | Nothing more for this army this turn |
  | Hold | H | Keeps watch: passed over by Next army in later turns until you select it again, or until foes come next to it |
  | × (deselect) | Esc | Deselects the army |

  Next army (N) visits armies that can still move and are neither skipped nor on watch, with waiting armies last.
- **End turn** glows when no army is still waiting for orders (skipped and watching armies count as done).
- **Wounds (0.17):** hit points lost in battle stay lost for the rest of the turn: a warrior who fights again that turn starts wounded (the unit card shows it in red). Wounds heal at the start of the owner's next turn; independent towns and lairs heal at the turn of the month.

- **Forming armies:** click warriors' cards to choose them. Chosen warriors march off as a group of their own, or split off where they stand. *Ungroup all* makes every warrior an army of one, and *Group all here* joins the armies on a tile. Clicking a tile with your own army on it marches there and merges, as do the arrow keys. Warriors cannot leave the ship at sea.
- **Orders with no movement left:** a route can be planned even when an army has no movement left this year; it sets out next year.
- **Colonists:** when there is a real choice, you pick which warrior settles.
- **Sight** is round, not square.

### Base roster (our stats, tuned in `src/data/units.ts`)

| Unit | Melee | Missile (range) | HP | Move | Cost | Notes |
|---|---|---|---|---|---|---|
| Hero | 6 | – | 6 | 12 | 150 | Carries magic items. Rare in the recruit pool |
| Swordsman | 4 | – | 3 | 10 | 60 | Can colonise |
| Archer | 2 | 4 (4) | 2 | 10 | 80 | Can colonise |
| Longship | – | – | – | 18 at sea | 300 | Transport |
| *Berserker* | 7 | – | 4 | 10 | 95 | Aesir special |
| *Elf archer* | 2 | 5 (4) | 2 | 12 | 130 | Vanir special, forest-walk, few volunteers |
| *Troll* | 6 | – | 5 | 9 | 100 | Jotnar special, regenerates 1 HP per round |
| *Dwarf axeman* | 5 | – | 4 | 10 | 95 | Dvergar special, fast in hills and mountains |
| Farmer / Slinger / Housecarl | 2 / 1 / 4 | – / 2 (2) / – | 1 / 1 / 3 | – | – | Militia |
| Knight | 5 | – | 5 | – | – | Militia of townships and greater places, mounted |

**Creatures the gods give (0.28, both rulesets).** They cannot be hired:

| Unit | Melee | Missile (range) | HP | Move | Notes |
|---|---|---|---|---|---|
| Drake | 7 | – | 6 | 16 | Flies over land and sea |
| Bone warrior | 4 | – | 3 | 10 | Walks under the sea (3 a tile) |
| Ogre | 7 | – | 6 | 11 | Giant-kind |
| Fire giant / Frost giant | 8 | – | 8 | 11 | At home in hills and mountains / tundra and mountains |
| Sea / wind / fire wizard, necromancer | 2 | 6–7 (5) | 4 | 11–15 | Carry magic items. The sea wizard walks on water (1), the necromancer under it (3) |

A group crosses the sea without a ship only if everyone in it can. Krakens and storms trouble only ships.

### Recruiting
- Volunteers gather in your **capital** (0.32, `src/core/volunteers.ts`, both rulesets, as the original's manual has it: "heroes are scarce"). At most 3 + families/25 wait, wizards and heroes apart (/40 before 0.40). Each month 0.35 + families/120 come (/200 before; at most 5), times glory (0.6 for the shamed to 1.8). A battle won against two foes or more brings one more half of the time; raids and burnings as before.
- **Swords for hire (0.40, `priceOf`, both rulesets):** when nobody of a kind is waiting, up to four a month in all can be hired at double the price. Never heroes or wizards.
- **Heroes:** one comes the month after a hero of yours has fallen, 35% a month when there is none, and 20% / (1 + heroes alive) otherwise (0.34; 15% and 6% before). Never more than one waits.
- The top bar shows families in all settlements and volunteers waiting; the Next army button counts the groups that can still move, and **Move all** (A) those with marching orders. It sends them on one after another, and stops where one meets a foe, a wild encounter or an empty site.
- **News (0.33, `src/core/news.ts`, `src/ui/newsView.ts`):** a line may carry its place. Names of known places and of treasures on the ground can be clicked; other chieftains show colour and people. The News button (E) shows the month's news again.
- **Rivals' turns (0.33):** `aiTurn` is a generator of moves and attacks. The map follows bands in sight (a setting; a click skips), and an attacked player may defend on the battlefield.
- **Captured ships (0.33):** a ship whose crew falls, or that lies unguarded, goes to the winner.
- **The last quest (0.33):** for every Path, two thirds of all settlements that can be ruled, or the capital of every living rival. "Bring down a rival" asks for a capital or 4 settlements of 25 families or more. Four quests ask for monasteries, each house counted once; new ones are founded if too few stand. Quests give fewer items and more warriors: Valkyrie, Boar-rider and Stone Guardian come only from the gods.
- **Relics (0.32):** what the fallen carried lies where they died: on the tile they attacked from if they were beaten off. The report and the outcome window name it, and a chest marks it on the map.
- **Music of the peoples (0.32):** `CUES` in `src/audio/music.ts` may hold `<event>.<path>`, such as `victory.vanir`; `cueFor` falls back on the common cue.
- You pay gold to hire them. New troops gather in the capital in a group of their own with no movement until next month (0.21), so warriors already waiting there are not held back.
- **Glory** (points for completed quests) draws +0.5% volunteers a point, up to +50%, and ranks the chieftains at the end.

## 7. Battles
Battles are fought on a tactical screen (`src/core/battle.ts` for the rules, `src/ui/battleScreen.ts` for the screen). The attack dialog also offers **Auto-resolve**, which runs the same engine with the AI commanding both sides.

- **Battlefield:** a 12×8 grid whose backdrop matches the terrain. Forests have trees and hills and mountains have rocks; both block movement.
- **Deployment:** attackers start on the left, with melee units in the front line and shooters behind. Defenders start on the right and are drawn up the same way.
- **Turn order:** defenders act first. Each round, every unit does one thing: moves one square (8 ways), strikes an adjacent enemy, shoots, uses a charm, waits, or flees.
- **Melee:** the attacker strikes 3 times and the defender twice, alternating until one falls. Magic weapons can add strikes.
- **Classic walls (open gateways):** in Classic the wall has the same gateways (one in a palisade, two in stone walls), but they are open gaps: there are no gates to batter. The defenders' warriors hold the gateways and their archers shoot over the wall. Defenders never sit still to be shot: after a few volleys from archers they cannot match, or about eight volleys of any kind, they **march out and charge** if they are strong enough to close (both rulesets).
- **No ladders for the attackers (0.34):** until 0.33 they could scale the wall in Extended, which looked like walking through it. Now a wall is entered only by a broken gate. (Defenders who march out in Classic may still leave a ladder of their own behind.)
- **Walls and gates (Extended):** a settlement's wall stands between columns 8 and 9. It can only be crossed straight through a **gate**: a palisade has one gate (the middle row), stone walls have two. Warriors can still strike across the wall, and shooters fire over it. The battle AI finds its way to the gates.
- **Battlefields (0.29, `src/core/field.ts`, drawn in `src/render/fieldArt.ts`):** the land decides the field. Meadow: open, with a few bushes and a patch of tall grass. Forest: many trees and undergrowth. Hills: ridges. Mountains: a pass between cliffs. Tundra: pools of thin ice and snowdrifts. Where a river runs, a stream crosses the field with three fords, one of them a bridge if a road is there; not before walls. Nobody enters trees, rocks or water, but arrows fly over them. Every field can be crossed.
  - **Footing (Extended only):** from high ground +1 to blows and shots against those below; in cover, arrows from afar hit 25% less often (sorcery does not care).
- **Sieges (0.29, both rulesets):** a strong place can be taken by one group after another. After an assault that is beaten off, the defenders' wounds stay open, nobody joins them and broken gates stay broken for as long as any army of the attacker stands beside the place (`besieged` in `world.ts`). Once they are gone, it mends as usual. After a lost assault the game offers to send in the next group at once.
- **Armour and traits (0.40, Extended only, `UNITS`, `TRAITS`):** armour 0 to 3: each point turns one arrow in ten, and counts half a point against blows. A warrior has at most two traits out of five: *hard to shoot* (arrows hurt a quarter less often), *open field* (+1 melee away from walls), *stormer* (+1 at walls and inside a place), *bowman* (two blows hand to hand, not three), *knows magic* (witch-fire and spells fail half the time). Shown in tooltips and in battle.
- **Names by people (0.40, `KIN_NAMES`, `nameOf`):** the dwarves' swordsman carries an axe, and is now an Axeman. Every warrior has a line about what they are good for (`src/data/unitAbout.ts`).
- **Castle trophies (0.29):** whoever beats a manned castle carries off 75 gold for each level and 12 for each man (60 and 10 before 0.32) of its garrison.
- **Walls are crossed straight (0.29, both rulesets):** no diagonal step leads into, out of or along the wall, so nobody cuts the corner beside a gateway. A retreating warrior looks for the way out through the gateways.
- **Range display:** selecting or hovering a shooter shades the squares it can reach.
- **Ranged:** range comes from the unit type. A shot needs line of sight, and any unit standing in between blocks it. **Wooden walls** reduce the chance to hit defenders by 15% and **stone walls** by 30%.
- **Flee:** attacking units standing on the left edge can flee and survive. Defenders cannot flee.
- **Treasures of the gods and the hall:**
  - **Where gifts go:** an item won from a quest is laid in the hall of your capital (or your largest settlement, or with an army if you hold none), and the news says so. A chest marks the hall on the map, and the chieftain's panel lists the treasures in your halls; click one to go there.
  - **No automatic pickup at home:** treasures kept in your own settlements are not picked up by passing heroes. Loot lying anywhere else still is, by any hero with a free hand.
- **Heroes' gear:** the chest button in the army panel opens the gear of every hero in the army. Each hero has four slots (weapon, bow, armour, charm). Items lying on the tile or in the hall can be taken up by any hero there; an item already held can be given to another hero in the army, or laid down (into the hall, in your own settlement). Taking an item into a full slot swaps the two. Computer heroes take what they have a free hand for from their own halls.
- **Charms:** items with charges. *Thunderbolt* does 2 damage, *Healing* restores an ally, and *Dread* makes an enemy flee. A charm crumbles when its charges run out.
- **AI:** defenders behind walls hold position until the enemy comes close. Shooters keep their distance, and charms are used on the most dangerous enemies.
- **End:** a side loses when no units remain on the field. After 60 rounds the attackers withdraw.

## 8. Building
Implemented in `src/core/building.ts`.

- **Settlement buildings:** built from the settlement panel, and they take effect at once.

  | Building | Cost | Effect |
  |---|---|---|
  | Palisade | 100 | Wooden walls (−15% to hit), even in a hamlet |
  | Stone walls | 300 | Needs a palisade. Stone walls (−30% to hit) |
  | Market | 200 | Village or larger. +30% taxes |
  | Mead-hall | 150 | +3 militia |

  Burning a settlement destroys all its buildings. Seizing one keeps them.
- **Ways of trade (0.32, `src/core/links.ts`, Extended only):** a settlement joined to the capital by an unbroken way of roads and rivers pays a quarter more tax (2 gold at least), and the capital 5% more for each such settlement, up to 30%. The bank of a stream is walked at the cost of a road; great rivers are still forded.
- **Ships and groups (0.32):** chosen warriors go on foot where they can; if only the sea leads there, they take the group's ship, or one lying on the shore, and the rest stay behind.
- **Roads:** built from a settlement panel to another of your settlements, at 20 gold per new tile, over explored land. Moving along a road costs 1 on any land, and roads bridge rivers.
- **Meetings on the way (0.35, Extended only, `src/core/encounters.ts`, `src/content/meetings.ts`):** nothing springs out of thin air. Beasts (red !) and travellers (blue ?) stand on the map for up to 9 months, where a band that comes near can see them, seek them out or walk round them; of two equally long ways the route takes the empty one. Each month a band in the field has a 30% chance (5% at sea) that someone turns up within a few tiles, ahead of it if it has orders. The twelve tales offer three choices each; some only a hero can take, some end in a fight. Beasts on land can be slipped away from at the price of the month's march; a kraken cannot. Their number follows the size of the band. Computer chieftains choose by what the outcomes are worth.
- **Castles:** an army builds one where it stands, a step each month (road and small castle, medium, large: 150, 200 and 300 gold). A castle cannot be within 3 tiles of another.
  - Its garrison fights behind stone walls.
  - Its tower sees 5 tiles.
  - An enemy who walks into an empty castle takes it. Attacking a castle counts like attacking a settlement for diplomacy.
- **Computer chieftains** lay roads from their capital, then build markets, palisades, mead-halls and walls with spare gold. They save gold when their quest calls for a hoard.
- **Castle garrisons (0.40, both rulesets, `GARRISON`, `garrisonOf`):** 5, 8 and 12 men for 200, 300 and 500 gold: every other one a bowman, the rest swordsmen, housecarls and, from the medium castle up, knights. Walls stop 20%, 30% and 40% of arrows. No more than 8 ride out; the rest keep the gate. Independent castles have fewer on Easy and Normal and more on Hard and Mythic.
- **What it takes (0.40):** independent places have 0.75 of the full militia on Normal (1 before), 0.6 on Easy (0.7), 1.3 on Hard and 1.6 on Mythic (as before). Average number of full bands with a hero, Extended, one after another, 24 tries each:

  | | Township | Town | City | Small castle | Medium | Large |
  |---|---|---|---|---|---|---|
  | Normal, 0.39 | 1.6 | 3.0 | 4.0 | 1 | 1 | 1 |
  | Easy | 1.0 | 2.0 | 2.6 | 1.0 | 1.0 | 1.9 |
  | **Normal** | 1.3 | 2.1 | 3.0 | 1.0 | 1.5 | 2.5 |
  | Hard | 1.9 | 3.1 | 4.2 | 1.0 | 2.1 | 3.4 |
  | Mythic | 2.5 | 3.7 | 4.7 | 1.0 | 2.1 | 3.4 |

- **Independent castles (0.21):** 40% of independent townships, 70% of towns and every city keep a castle beside them (small, medium, large), except within reach of a chieftain's capital. The garrison rides out against groups that come near, as a chieftain's does (radius 2, 4 or 6), and is made good month by month.

## 9. Gods and quests (the heart of the game)

### The quest tree
- Each Path has its own **tree of gods**, shaped like Yggdrasil. Minor gods form the roots, greater gods the trunk, and the Path's high god sits at the crown. The crown quest wins a Saga game:

| Path | Crown god | Final quest |
|---|---|---|
| Aesir | Odin | Keep 6 artefacts |
| Vanir | Njörd | Rule 12 settlements |
| Jotnar | Surt | Burn 10 settlements (Ragnarök) |
| Dvergar | Mótsognir | Hold 4,000 gold |
- A tier opens only when **every god of the Path's own people on the tiers below** is satisfied (0.34; every god from 0.21 to 0.33). The gods of other peoples at the sides are optional: they give gifts and glory, and nothing waits for them (`optionalQuest`). Where a kind of task comes back higher up the tree it always asks for more; a test checks this. Each quest is worth **victory points** according to its tier.
- You have **one active quest at a time**. You pick it at the start of a turn, and it is checked at the end of the turn.
- Some gods appear in several Paths (e.g. Tyr, Thor, Frigg, Hermod) but give Path-specific rewards.
- **Rewards follow the original's table:** a god gives the Path's own warriors (berserkers for Men, elf archers for Elves, trolls for Giants, dwarves for Dwarves) and heroes, never common troops.
- **Wizards are rare:** only a tier-5 quest from a neighbouring people's god unlocks them, as Saga did in the original (Men: Freya, who taught seidr to the Aesir; Elves: Mímir; Giants: Odin the Wanderer; Dwarves: Freya of the Brisingamen).
- **One god, one tier (0.34):** a god stands on the same tier in every tree, and the god of a last quest appears in no other. A test checks all three games. Quests whose god stood too high or too low passed to another of the same people (Odin's for the Dwarves to Bragi, for the Giants to Mímir), and old saves are renamed (`QUESTS_PASSED_ON`).
- **25 quests for Men, 21 for the others (0.34; 22 and 18 before):** the new ones ask among other things for three heroes to lead, and seven of the twelve send heroes. Every tree now gives at least five.
- Each tree has three or four gods from each of its two neighbouring peoples (0.16 added Skadi to the Men's, Gymir to the Elves', Fjalar to the Giants' and Odin to the Dwarves').

### Quest data model
Quests are **data, not code**: typed entries in `src/content/quests.ts`, which `src/core/quests.ts` evaluates.
**Great places brought low (0.40, Classic, `CLASSIC_TASKS`):** fourteen gods of Classic ask people to sack, burn or settle places of at least 10, 25, 50 or 100 families, whoever rules them, the larger the higher the god. Each place counts once and a raid does not count. When such a quest is taken the nearest are shown, and if the world has too few, some independent places have grown (`showGreat`). Computer chieftains keep the plainer tasks.

**Neighbours (0.40):** at least five gods of other peoples stand in every tree of every game (a test checks it); before, Britain had as few as two.

The odder tasks (0.39) are counted in `src/core/tasks.ts`: some when the deed is done, some at the end of the month (`countMonth`). A quest whose task a computer chieftain could not plan for has a second one, `plain`; `objectiveOf` tells which applies.
**Effort after the oath (0.35, `goalOf`):** what one can have beforehand is asked for *on top* of what is there when the quest is taken, and more on the higher tiers: settlements +1 and half the tier, families +15% to +35%, gold +150 a tier, warriors +2 a tier, heroes +1 or +2, artefacts +1 to +3, exploration +7% to +15%. The number in the tale is the least. It is settled at the oath (`quest.goal`). Computer chieftains are asked for the tale's number, or one more than they have. A god who asks for artefacts sees to it that enough dens hold them, and shows them.

Objectives are either **counters** measured from the moment the quest is accepted (raids, burns, sacks, battles won, colonies, rival capitals taken, daughters given, gold offered) or **current values** (settlements, families, gold, warriors, heroes, artefacts, % of the world explored). The sketch below shows the shape of an entry:

```yaml
id: aesir.volund.bride
path: aesir
god: volund
tier: 1
title: "The Smith's Bride"
text: >
  Völund the smith grows lonely in his forge. Send him a daughter of your house…
objective:
  type: giveDaughter             # objective types: raidCount, burnSettlement, ownSettlements,
  target: god                    #   populationShare, goldHoard, killMonster, reachTile,
                                 #   holdItem, armySize, foundColony, payTribute …
reward:
  - item: { kind: weapon, melee: +1 }
  - fame: 5
```

### Reward types
- **Items:** weapons (+melee, +missile, +strikes), armour (+HP), tactical spells (charges), strategic spells (adjacent to target: storm, assassinate, steal, curse, tunnel), global items (income, fertility, trade).
- **Blessings:** permanent +1 food or +1 goods on one terrain type, e.g. *Hunter's blessing* gives +1 food in forests.
- **Troops:** heroes, special units, monsters.
- **Magic ships (0.28):** river ship (rows up any stream at sea speed), storm ship (no storm can harm it), flying ship (sails over land). A magic ship stays itself when it is left on the shore and taken again.
- **Magic on the map (0.28, `src/core/magic.ts`):** a hero or wizard casts at something next to the group (button or X): *Storm* (a third of a ship's crew), *Unseen Blade* (kills the strongest warrior in a camp), *Pilfering* (the storehouse), *Withering* (half the families), *Undermining* (no walls for two months). It counts as an attack, with the same warning. Computer chieftains cast too.
- **Battle magic (0.28):** *Binding* roots a foe to the spot for three rounds or until it is hurt; *Drake-call* brings a drake for that battle only.
- **Lasting magic (0.28, `src/data/powers.ts`):** works for as long as the thing is held. For the realm, also from a hall: taxes +20%, trade +50%, faster growth. For the bearer's group: double march, healing every other round, the cauldron that raises some of the fallen, a calm sea. For the bearer: a weapon against dragon-kind or giant-kind.
- **Knowledge:** reveals part of the world map.
- **A settlement** of your Path's race, which unlocks the special recruit.

### Events and triggers (for lore and side quests)
One event system drives quests, story beats and random events:
```
on: turnStart | battleWon | settlementBurned | tileEntered | itemFound | yearReached …
if: <conditions over game state>
do: showSaga(text) | grant(reward) | spawn(units, at) | setFlag | startQuest
```
Future lore campaigns (sagas) are bundles of events plus dialogue. **They are content packs that need no engine changes.**

## 10. Diplomacy and glory
Implemented in `src/core/diplomacy.ts`; open the screen with **D** or the Diplomacy button.

- **Relations:** each pair of chieftains is at *war*, *neutral* (the default) or *peace*.
- **Attacks:**
  - Attacking a neutral chieftain's **settlement** starts a war. Without a declaration first, it is treachery: glory −15.
  - Attacking only their **armies** does not start a war, but makes them angry.
  - Breaking a **peace** treaty costs glory −25, and every other chieftain thinks less of you.
  - The attack dialog warns you before any of these.
- **Peace:** must be offered and accepted. You can offer one of your sons as a **hostage** to guarantee it.
- **Trade:** None, Limited, Partial or Full. Each level earns both partners 5%, 10% or 20% of their combined taxes every year. Trade without a peace treaty stops at Partial, and war ends it.
- **Gifts:** gold, or a daughter in marriage (her dowry is 10% of your gold, and you gain glory +2).
- **Barter and gifts (0.30, `src/core/deals.ts`, both rulesets, as in the original):** gold, a treasure, maps of the known lands, a daughter, a declaration of war on a third chieftain, peace and a step more trade, in any mixture on either side. If nothing is asked, it is a gift. The window foretells how a computer chieftain will answer (`dealScore`, in gold). Whoever is asked for magic chooses which piece to part with. Nobody can be paid to attack someone far stronger or to break a sworn truce.
- **Ultimatums (0.30):** the same demands under threat of less trade, war, or a hostage's death. A refusal carries the threat out at once. One a year to each rival.
- **Events (0.31, `src/content/events.ts`, `src/core/events.ts`, Extended only):** from the fifth month on, and never sooner than four months after the last, something may happen in a settlement of yours (one chance in five each month) and ask for a decision: a thin harvest, a wreck, a wandering smith, a suitor. Each choice names its price and what may come of it; at least one costs nothing. Sums grow with the realm. None of the last nine returns. Computer chieftains get the same events and choose at once.
- **Roaming monsters (0.31, `src/core/roaming.ts`, Extended only):** now and then a den empties (5–20% a month by difficulty; one band at a time, more in a world with many dens). The band walks to a settlement within reach, whose chieftain is warned, falls upon weak armies on its way, plunders, and carries the loot home, where it can be won back. It is seen only where you have eyes. It counts as a lair when it is beaten in the field, which brings 2 glory besides. Wolves roam from month 10, the dead from 16, trolls from 24, wyrms from 60.
- **Lowering trade (0.30):** a step at a time, by one side's will: glory −2 and some goodwill.
- **Offers from the computer (0.30):** now and then a neighbour who is not hostile offers a human gold to join a war, or an exchange of maps.
- **Hostages:** a held son can be sent home (they like you more) or executed. An execution is shameful (glory −20) unless his father started a war against you.
- **Glory (0.33, `src/core/glory.ts`)** is the one measure of a chieftain's name; glory and quest glory were merged. It starts at 50 and has no upper end.
  - Up: quests (tier × 10, the last 100), a monster band or sea serpent slain, a battle won against as many warriors or more (+2), a daughter given, and 1 a month while a peace treaty is kept.
  - Down (`SHAME`): broken peace −25, an undeclared attack on a settlement −15 or on an army −10, peace ended by declaration −15, running from battle −5, a hostage killed −20. The first weigh as many hundredths of a great name.
  - It draws volunteers (`gloryDraw`), weighs in every offer (`standingOf`, which counts good faith above deeds) and ranks the chieftains.
- **Answers:** computer chieftains answer at once, based on how they feel about you, your glory and the balance of strength. Human players get a messenger at the start of their next turn.

### Score (0.24, `src/core/score.ts`)

(glory × 10 + settlements × 20 + lairs cleared × 30 + 1000 for victory + 10 for each month it came before the 150th) × difficulty (0.75, 1, 1.5, 2). In simulated Normal games the winner gets about 8000 and the others 800 to 5000; the titles are set by that. The best 20 sagas of each game are kept in the browser; one saga counts once.


### Phones (0.23, `src/touch.ts`, `src/mobile.css`)

The game is designed for a laptop first. All phone styles sit in `mobile.css`, inside queries for touch screens; code asks `isPhone()` (a small touch screen) or `isTouch()` (tablets too), and both say no on a laptop.

- **Map:** tap to order, press and hold for what a right-click does, one finger drags, two zoom. The map centres on what the bars and the panel leave free.
- **Tips:** press and hold a button to read its tip without pressing it; tap a chip. Words about clicks and keys are turned into words about fingers (`fingerWords`).
- **Panel:** folds to its heading and orders; at the bottom of an upright phone, at the right of one on its side.
- **Battle:** the square under the finger lights up, and the order is given when the finger is lifted.
- **Between turns** the screen is drawn after each computer chieftain, and the month is autosaved when the page is hidden.
- `app.webmanifest` lets the game be added to the home screen and run without the browser's bars.


### Computer chieftains (`src/core/ai.ts`)
They see only what they have explored and play by the same rules.

- **Each turn:**
  - Answer messengers, then handle diplomacy: offer trade, sue for peace when outmatched, declare war out of grudges, or out of greed after year 5 (one war at a time).
  - Pick the god quest nearest to completion, give daughters and make offerings for it.
  - Recruit the best warriors they can afford and buy ships.
  - Move armies.
- **Armies:**
  - Attack a known target only when 1.6× stronger, counting walls.
  - Otherwise settle empty sites, explore, or go home to refill.
- **After a victory:** they choose by temperament and quest. The Jotnar burn, the Vanir settle, the Aesir and Dvergar plunder.

## 10b. Rulesets
- **Classic** (`'core'` in saves): kept as close as we can to the 1994 game's features, as its manual describes them. That means exploring, raiding, settling, diplomacy, quests to Odin, a hero for each people, wizards, flying ships and the map of Europe; roads, castles, and monster dens with their hoards (the original's dragons lie on their gold); walls by settlement size (wooden around villages, stone around larger places). Walls have open gateways: no gates to batter and no attackers' ladders. Defenders who have marched out may climb over their own wall anywhere, but each such climb leaves a ladder standing, and from then on either side may cross the wall there; so they use the gateways when those are as near. Settlements cannot be built up (no palisades, markets or mead-halls), and independent towns have no extra walls.
- **Classic by the manual (0.45, `src/mods/classic`, `src/data/rules.ts`):** new Classic games are played by a hidden modification, `classic`; Classic games begun earlier keep their old numbers. It has the manual's table of warriors and movement, trade up to a quarter, forests and mountains by people, and blessings for every land and for rivers. It leaves out what we had added: tax by distance, keep, hired swords, and shame for attacking the warriors of a neutral lord. A warrior beside a foe may not step up to another one (`pinned`), and defenders cannot run. Whoever cuts trade down loses a tenth, half or all of the next month's tax (`TRADE_FINE`). Map parts can be traded, idle threats sent to computer chieftains and letters to people. Bows and taxes have no measure in the manual; ours were tuned over eight simulated games.
- **A game to measure (0.45, both rulesets):** sea, woods and high land of a random world, and five parts of the difficulty (`TUNABLE`). Such a game scores as Normal at the most.
- **The rule of each world (0.46, Extended, `src/core/special.ts`, `season.ts`):** only in games begun since (`settings.special`).
  - *Long winters* (Northern saga): December to February rivers freeze, a step off the roads costs 1 more except for those at home in the tundra, nothing grows.
  - *The winter round* (Slavic): November to February a band collects tribute in each of its lord's settlements once, 8 + 0.8 × production, half as much again with a hero; computer chieftains get half of it in January. April to October places beside a river pay 25% more.
  - *The creeping shadow* (Arna): a circle round the fire mountain, 5 tiles at the start and 0.22 more each month, up to 0.3 of the map's diagonal. Free places under it pay 25% less and do not grow; the Shadow's pay 15% more, and its bands march 2 farther. A den cleared takes 0.6 off, a settlement taken from the Shadow 1.2.
  - *What the legions left* (Britain): one old fort for seven settlements, restored for 120 gold into a medium castle with its road. Raiders (`LairKind` 'raiders') land three or four tiles from a coastal place, plunder and sail away.
- **Two ways to the end (0.47, both rulesets, `FINAL_WAYS`, `secondWay`):** the last task may also be done as in the original, by holding for three months 14 artefacts (Men), 400 families and two in five of all (Elves), 70 warriors (Trolls) or 6000 gold on top of what is there (Dwarves). The numbers grow with what one has when the task is taken, and are softer on easier levels. Rivals are told when somebody begins to hold it.
- **Heroes who grow (0.47, Extended, `src/core/heroes.ts`, `content/heroes.ts`):** each has a name; after 3 and 8 victories the chieftain chooses one of three things they have learnt. After a fight in the wild a common warrior may stand out and become the people's hero (12% or 40% after a hard one, 15% more with no hero in the band, not within eight months of the last). A rival's hero slain by a person comes back in three cases of five, a few months later and stronger; whoever ends the feud wins 150 gold and 8 glory.
- **Tales in parts (0.47, Extended, `src/core/chains.ts`, `content/chains.ts`):** three tales of two or three meetings each, marked on the map for one person; what is chosen decides where the tale goes on.
- **Women of the sagas (0.48, Extended, `LADIES`, `isLady`, `content/ladies.ts`):** two warriors anyone may hire: the shieldmaiden (as strong as a swordsman, faster, better in the open) and the healer, who after every round of a battle gives a hit point back to the worst hurt comrade within two steps. Two in five heroes, archers and wizards are women (`Unit.lady`, set when they are made); women heroes have names of their own (`heroWomen`). One painter draws both: `drawFigure(…, lady)` changes the kit in `herKit`. Goddesses who are not old have finer faces (`fair` in `ui/portraits.ts`), in Classic too, since the look is shared.
- **Relics (0.49, Extended, `core/relics.ts`, `content/relics.ts`):** dens, wyrms' hoards and monasteries plundered for the first time may hold one of 24 old things, each in the world once. Its finder decides next month: keep it, offer it (+6 glory) or sell it (+120 gold). Four of a set, kept together, give a small lasting help. Every other find belongs to a set already begun. They stand in the capital and go to whoever takes it, and they can be bartered (`Term` `relic`); computer chieftains offer single pieces to those who have their like. Every relic found is remembered by the browser (`save/museum.ts`) and shown in the Museum. Pictures: `docs/relics`.
- **Dens from within (0.50, Extended, `core/dens.ts`, `content/dens.ts`, `ui/denView.ts`):** one group goes in, one visit a month, and it costs the rest of its moves. The chart (3 to 6 chambers deep, drawn when somebody first goes in) shows only a sign of what waits in the next ones: guards, a hoard, a riddle or trap, a captive who joins, a spring or altar, the thing a quest asks for, and at the bottom the master with half of the gold (a wyrm with 65%). Wounds stay, the blessing of a visit ends with it, loot is carried and paid on leaving. If nobody comes out, purse and gear lie where they fell for the next group. Emptied chambers stay empty for 6 months. The den is cleared, and counts for quests, when its master falls. Masters have a trick (`BUnit.calls`): the leader of the pack howls for others, the lord of the mound raises one of his fallen, the troll mother heals those near her, the wyrm sleeps two rounds if nothing has woken it. "Send them in" plays a visit by rehearsed fights. Computer chieftains settle a den in one fight as before; so does Classic. By simulation (40 visits each) a mixed group of eight clears wolves 100%, a barrow 93%, trolls 20%, a wyrm 50%; eight strong ones trolls 72%, a wyrm 65%; the gold is about what it was.
- **The guided start (0.47, both rulesets, `src/core/guide.ts`):** a card with eight steps, each checked against the state of the game. Offered in the form of a new game, ticked only the first time.
- **Extended** (default): everything in Classic, plus our own additions: settlement buildings, shut gates in walls, extra walls and mead-halls in independent towns.
- **Castles (both rulesets, from the original):** built in steps, one a turn: road and small castle (wooden walls, garrison 3, rides out 2 tiles), medium (stone, 5, 4 tiles), large (stone, 8, 6 tiles). After a chieftain moves, other chieftains' garrisons strike that chieftain's groups within reach over land unless at peace, and at war also their villages; they leave lone warriors alone and attack only foes they can beat. A garrison regains one warrior a turn. Beating a manned castle pays 40 gold a level; an empty one is taken by walking in. Computer chieftains do not build castles yet.
- **Classic melee:** the attacker swings three times, then a surviving defender strikes back once, with two blows (the manual's 3 and 2). Extended keeps alternating blows.
- **After a sack (Classic):** the town is never left empty: a quarter of its defenders (a third after a raid) take up arms again at once. In both rulesets a quarter of the full muster (two at least) comes back each month from the next turn on; until 0.35 Extended left a sacked town without defenders for two.
- **Ships left on land (both rulesets):** a group can draw its longship or flying ship up on land and walk on without the +2 per land step of carrying it; any group of the same owner can take it up again. A foe (not at peace) who walks onto an unguarded ship burns it. Two groups with ships joining on land keep one and leave the other on the shore.
- **Defenders leave their walls** at once when out-bowed but able to win hand to hand, and as soon as arrows fall on them with no bowmen of their own left to answer.
- **Shield line (AI, 0.18):** a side with more bowmen than the foe walks its warriors ahead of the bowmen, each before one of them. Once the foe is in bowshot they stand and let the arrows work, fighting only those who come to them or break through to the bowmen. With equal bows or fewer the warriors charge (otherwise both sides would wait). Either way no bowman steps level with or past the foremost warrior. From round 10 everyone goes in.
- **Retreat:** a side whose warriors come from a chieftain's army (player or computer) can sound the retreat; they make for their edge and leave the field alive, kept for the next battle. Beaten defenders who got away fall back to a free neighbouring tile. Townsfolk, castle garrisons and monsters cannot retreat. The AI retreats when half its warriors are dead and it has under a third of the foe's might.
- **Auto in battle** can be switched on and off (button or A).
- **Version** (package version, commit, build date) is shown on the title screen.
- **The map stays in view:** panning and zooming keep it on screen.
- **Two games (0.12):** the main menu starts each ruleset from its own button, *New Classic game* and *New Extended game*, because they will keep growing apart. The ruleset is shown as a tag in the top bar and in the list of saved games.
- **New features:** anything new that the original did not have goes into Extended only. Interface and look (grouping armies, peace and war dots, figures and battle effects) are the same in both.

### Computer chieftains (0.22, `src/core/ai.ts`)

They play by the player's rules and act only on lands they have explored. Easy gives them 25% less income, Hard 20% more and Mythic 40% more.

- **Tempers** (`src/content/rivals.ts`): the Path of Men hunts whoever stands highest with the gods, the Elves settle and build castles, the Giants fall on the weakest, the Dwarves ask for silver first. The diplomacy screen shows the temper and what travellers say of their plans.
- **War:** a chieftain weighs greed, grudges, envy of a leader and the wishes of the gods against distance, friendship, trade and treaties (`warDesire`). Below Mythic, one war at a time, and none before turn 30, 18, 12 or 8 by difficulty. They do not all fall on one victim, unless that one is close to winning. Wars end when a side is beaten or weary.
- **Tribute:** a stronger chieftain may demand a fifth of the treasury. Paying buys twelve months without war; refusing is remembered for six.
- **War bands** muster in the capital and go for what is worth most for the way: towns, lairs, castles, enemy bands, empty sites, unknown lands. The odds come from some nine hundred measured battles, and from Normal up they think a doubtful fight through first. Strongholds too big for one band are besieged by several.
- **The last task** of a Path is announced to everyone, so that a leader can still be stopped.


### From the original (both rulesets)
- **The map of Europe in 793:** chosen as a world in the new-game form, the same in every game.
  - It covers Ireland to the Volga lands and the North Cape to Africa, on 96×64 tiles.
  - Coasts, ranges and some 28 rivers follow the real ones, and about 120 towns stand where they stood: Hedeby, Jorvik, Paris, Aachen, Córdoba, Rome, Miklagard, Kænugard and others.
  - Monasteries are the real ones: Lindisfarne, Iona, Clonmacnoise, Mont-Saint-Michel, Monte Cassino and others.
  - The seats are Birka for Men, Áth Cliath for the Elves, Útgard in Bjarmaland for the Giants and Nidavellir in the Norwegian mountains for the Dwarves.
  - The old chart over unexplored land is truer here, because Europe was known in outline.
- **A hero for each people** (stats are ours):

  | Hero | People | Melee | Missile | HP | Move | Notes |
  |---|---|---|---|---|---|---|
  | Jarl | Men | 6 | – | 6 | 12 | |
  | Elf-lord | Elves | 5 | 4 (range 4) | 5 | 13 | Swift in forest |
  | Jotun | Giants | 8 | – | 8 | 10 | |
  | Dwarf Thane | Dwarves | 7 | – | 7 | 11 | Swift in hills and mountains |

  Quests, recruiting and the starting army give your own people's hero. Old saves convert their heroes.
- **Wizards:** melee 1, missile 5 at range 5, HP 3, cost 140.
  - Their bolts are not stopped by anyone in the way, and walls give no cover against them.
  - They are unlocked by Gróa the Seeress (Aesir), Heid the Völva (Vanir), Angrboda (Jotnar) and Völund (Dvergar).
  - Volunteers are rare: a 10% chance a year, at most two waiting.
- **Flying ships:** the reward of Ægir (Aesir), Freyr and Skíðblaðnir (Vanir), Loki and Naglfar (Jotnar), and the Sons of Ivaldi (Dvergar).
  - The biggest army at the capital takes to the air.
  - It crosses land, sea and mountain alike at the speed of a ship at sea, and storms cannot reach it.
- **Not done:** play over a network, by e-mail or by modem. The game runs in one browser; several humans can share a screen, and a save file can be passed on by hand.

These are our own rules. Axe of Destiny does not try to reproduce another game's exact rules or statistics.

### The wild lands and the book (0.42)

- `core/regions.ts` divides the world into named lands (mountains with their foothills, woods, hills, moors), worked out from terrain and seed; nothing of it is saved. Random worlds take names and tales from `content/lands.ts`; the atlas worlds have the names of `worldMap.ranges` and `woods`.
- **Nobody waits among fields.** Beasts and travellers appear only where `wildness` is above 0: beyond the reach of settlements and castles, never on the plains. If people settle near, they leave.
- **A new land is a chapter** (Extended). The first step into one opens a page with its tale, shows the country around, and in seven cases of ten tells of somebody farther in, who is then marked on the map.
- **The book** (World window, or B) tells the game again by chapters: lands, meetings with the choice made, beasts, quests. `Player.book` keeps only ids.
- **Rivals fetch treasures** that lie on the ground when a band has someone with a free hand (goal `fetch` in `core/ai.ts`). In test games some 30 are taken up instead of 4, and 16% lie about instead of half.

## 11. Hazards and difficulty
Difficulty is chosen in the new-game form (`src/data/difficulty.ts`).

| | Easy | Normal | Hard | Mythic |
|---|---|---|---|---|
| Militia | ×0.7 | ×1 | ×1.3 | ×1.6 |
| Computer chieftains' income | — | — | +20% | +40% |
| Computer chieftains attack when this much stronger | 2× | 1.6× | 1.35× | 1.2× |
| Chance each year of a storm in open sea | 0 | 4% | 7% | 10% (and sea serpents) |

- **Open sea** means no land within 2 tiles (3 or more tiles out). As the old manual has it, storms and serpents come only there.
- **Ways of sailing** (0.15), set in the army panel of a ship: *Coast* (never more than 1 tile from land), *Near land* (up to 2 tiles, the default; safe), and *Open sea* (any water: the shortest way between far shores, but risky). A ship may always sail nearer to land.
- **Perils of the open sea:** each step into open water has a chance of a storm (a quarter of the crew, at least one warrior, washed overboard) and of a **sea serpent** (two on Mythic). The serpent is fought on the battle screen, on the sea beside the ship, with no retreat and no fleeing. Beaten, the ship and its crew are lost; victorious, the crew gets gold and honour and rests for the year. The chances scale with the storm chance in the table: none on Easy. A ship that waits out the winter in open water may also meet a storm.
- Computer chieftains sail near land, and cross the open sea only when there is no other way.

## 12. Look and feel
- **Style:** a top-down "living board game" map. It should read as clearly as a 90s strategy game, but painted: soft lighting, animated water, swaying trees, and banner-coloured shields for armies.
- **Palette:** cold northern blues, greys and greens. Each player has a strong banner colour.
- **UI:** carved wood and runic frames in HTML/CSS. The god screen is drawn as Yggdrasil.
- **World map (0.8, `src/render/terrainArt.ts`):** colours blend softly between tiles, with noise patches and varied trees, peaks and flowers. Coastlines are traced with marching squares over a noisy land field, with sand, shallows and skerries. Fjords are carved into high cold coasts at map generation. Rivers meander and widen downstream. Fish leap and, rarely, a sea serpent surfaces.
- **Map detail after the old charts (0.10):** the sea is drawn as the portolan charts and the *Carta Marina* drew it.
  - **Sea:** smooth colour from the shallows to the deep, compass roses with rhumb lines for the 32 winds (black for the eight winds, green for the half-winds, red for the quarter-winds), two lines following each shore, and inked wave crests.
  - **Towns:** small vignettes. Villages are two houses; towns have a church spire; cities have towers and a crowd of red roofs.
  - **Towns by people (0.41, `townArt.ts`, `townStyles`):** the plan of a town tells its size, the way of building tells its lord: gables and red roofs (men), slender white houses and points among trees (elves), boulders, hides and standing stones (giants), low square stone with glowing doors (dwarves). Independent places have plain thatch. Every modification has its own four.
  - **Heroes' banner (0.41, `heroBanner`, `devices`):** the one thing all heroes share, on the map, in battle and on cards.
  - **What the picture costs (0.41, `baked.ts`):** nothing that stands still is drawn as shapes in every frame. The land and the chart of the unexplored are sorted into tiles of 10×10 squares and painted into textures at the sharpness the zoom asks for; creatures are stamps on a common sheet. The map draws 60 frames a second while something moves under the eye, 30 at rest, none under a window unless something changes, and none behind the title or a battle. The battle canvas stops when the battle ends.
  - **Names on the land (0.42, `landNames.ts`):** ranges, woods, hills and moors carry their names in pale letters bent along the land, once a third of it is known. Each name is painted once and avoids towns and other names; it fades as one zooms in. In Classic too.
  - **Names on the water (0.43, `core/waters.ts`):** rivers, bays, straits and lakes too, smaller and paler, in a washed blue. Random worlds: straits are tight water with open sea at both ends, bays have land on most sides; the atlas worlds have their real names (`seas`, `riverNames`). A river's name follows its bed on whichever bank has room.
  - **Orders (0.43):** every group's way is drawn alike: dots and a cross. Green and red for the selected group, small and yellow for the others.
  - **Icons (0.44):** `ui/icons.ts` holds the signs of the interface: one plain thing each, readable at 13 pixels, and no two meanings share one. `ui/itemArt.ts` holds a coloured picture for every treasure of every game (by its English name), built from a small kit of blades, mails, bows, rings and emblems. Shown on heroes' cards, in the gear window, halls, news, battles, the gods' gifts and the realm's list.
  - **Land:** strip fields and farmsteads around settlements, sheep, burial mounds, standing stones, cairns, reindeer on the tundra and woodcutters' clearings. Hills are inked molehills with hatching, and mountains have ink outlines and hatched shadows.
  - **Out of sight:** the veil over explored land you cannot see is smooth instead of tiled.
- **Unexplored lands (0.9, `src/render/fogArt.ts`):** a medieval chart of the world drawn from rumour. Coastlines follow the truth but are bent by a slow warp, with phantom islands and missing ones; mountains and woods sit roughly where tales put them. Rhumb lines run from wind roses, sea monsters, whales and ships fill the waters, wind heads blow from the edges, towns that do not exist carry names from the sagas, and Latin legends (*Terra incognita*, *Hic sunt dracones*) mark the unknown. A cartouche names the chart. It is drawn once per game and revealed through a mask as you explore.
- **Armies:** longships with shields in the owner's colour and a striped sail at sea; a banner under each army shows a tiny figure for each kind of warrior in it.
- **Gods (0.10, `src/ui/portraits.ts`):** every god is carved and painted on a picture stone in the manner of the Gotland stones: a mushroom-shaped slab, a red rune band with Urnes-style serpent heads spelling the god's name in the elder futhark, and a dark painted ground per Path. Figures wear Viking-age dress (spectacle helms, ring-pins, oval brooches and bead strings, tablet-woven trim), painted in code from a small description (hair, beard, headgear, what they hold, eyes, companions). No haloes or crowns. Each god stands before their own realm (Thor's storm, Ægir's sea, Odin's starry night under the World Tree, Freyr's sun and barley, Surt's fire, Hel's mists, dwarven forges and crystal caves) and wears a god's finery: mail with gilt edges, fur collars, embroidered cloak edges and hems, gold torcs and arm rings, and a glowing attribute in hand. Some keep companions: Odin's wolves, Thor's goats, Freyr's golden boar.
- **Movement (0.10):** armies walk their route on the map with a marching bounce, ships rock on the swell and sail their course, new armies appear with a small flourish. In battle, warriors stride with dust at their feet, wind up and lunge with a slash, flinch and shake when hit, topple when they fall, and breathe while waiting; arrows fly as arrows, spells trail sparks.
- **Walls (0.10):** a wall fills a whole column of the battlefield: dressed stone with merlons, a walkway and round slate-roofed towers, or a double row of sharpened logs with wooden towers. Arrows fly over it (shots at those behind it miss more often); feet pass only through the gates. Gates are shut to the attackers and must be battered down (palisade gate 5, stone gate 9; each blow lands with melee / (melee + 3)); they crack as they weaken and lie in splinters when broken. Defenders pass their own gates freely and fight from the gateway with +1 melee. The computer's defenders line the wall with archers and guard the gates with warriors, and sally out when the enemy's archers clearly outshoot their own and they are strong enough to close. They also sally after being pelted for a while from beyond their reach.
- **Harder fights (0.10):** both sides now get three blows in a melee exchange (the attacker strikes first); militias are larger (4/6/9/12/15 by size) with housecarls from towns up, farmers and slingers are sturdier. With the starting army, an unwalled village is won with light losses, a palisaded town about two times in three at heavy cost, and stone walls need a real host.
- **Battlefield life (0.10):** grass tufts, flowers, stones, snow patches or fallen needles; trodden ways to the gates; flags waving on the towers and torches at the gates; drifting cloud shadows; crows crossing; falling snow, leaves or seeds. Fallen warriors leave their shields, missed arrows stay in the ground, battered gates throw splinters and shake the field. Auto plays the battle out at speed (Faster, Skip).
- **Warriors come alive (0.11):** at rest everyone breathes out of step and now and then hops, swings or glances back. The wounded stoop, breathe hard and drip. The unit whose turn it is bounces on its toes. Moving is a crouch, a spring, two strides and a squash on landing; warriors turn round to walk away from the foe. A blow is a crouch, a stretched lunge, a heartbeat's pause on impact and a white ring. Archers lean back to draw. A hit flashes white then red, knocks the target back, and pops a damage number (heavy blows shake the field). Arrows that hit stay stuck in the warrior. Deaths vary: a topple, a spin and crumple, a body thrown back by the blow; wizards vanish in smoke and leave their hat.
- **Fallen heroes (0.18):** each people's hero is fetched from the field by their own (`src/render/passings.ts`), with a sound and a line in the battle log, and something stays where they fell. The view slides over if they fell at the edge.

  | Hero | Fetched by | Left on the field |
  |---|---|---|
  | Jarl | A Valkyrie on a winged horse, down the northern lights, to Valhalla | Sword and shield |
  | Elf-lord | Freyja's chariot, drawn by two cats, to Fólkvangr | Flowers |
  | Jotun | The hand of Hel, half living and half dead, out of a rift | A frozen scar |
  | Dwarf Thane | The gate of the ancestors, opening on the forge-light | A runestone |

- **Gore (0.11):** heavy blows throw gobbets that stay on the ground. A killing blade blow may take the head (about one in three when gore is full; never beasts, knights or wizards): the head spins away trailing blood and rolls to a stop, the neck fountains three times, and the body falls with a stump. **Sound & battle** settings switch gore between *Full saga* and *Mild* (a little red, nothing severed), stored in the browser.
- **Humour (0.11):** warriors speak up in speech bubbles: a word from each side at the start, boasts after a kill, yelps when hurt, taunts after a miss, last words, excuses when fleeing, and a shout when the garrison sallies. Lines depend on the unit (farmers worry about their pigs, berserkers have eaten the mushrooms) and its people (dwarves defend their beards, elves their cloaks, giants are hungry). The battle log varies its epitaphs; outcome and raid/sack/burn/settle dialogs end with a wry aside; a skald offers a saying at the start of some years; refusals have dry variants. Speech can be turned off in the settings. All lines are original (`src/content/humor.ts`).
- **Armies on the map (0.11):** an army faces the way it marches (ships too), its leader is followed by a couple of its war band, it kicks up dust as it walks and breathes at rest.
- **Icons (0.10):** two-tone icons with a tinted body, solid accents and fine inner lines.
- **Shared high gods (0.10):** each Path keeps its own lesser gods, but the great ones overlap as they did between peoples: Tyr and Thor are honoured by Aesir, Vanir and Dvergar; Loki and Hermod by Aesir and Jotnar; Ullr by Aesir and Vanir; Idunn by Vanir and Dvergar. Each Path gets its own task from them. Save v7 renames the old quest ids. Odin has his hat, eye-patch and ravens, Tyr has lost a hand, Hel is half dead, Fenrir is bound, Fáfnir lies on his hoard.
- **Interface (0.9):** frames are carved in the style of the Path whose turn it is (Aesir interlace, Vanir vines, Jotnar iron teeth, Dvergar key pattern; `src/ui/ornaments.ts`). Dialogs are vellum pages with illuminated initials and knotwork dividers. Panels show figures, icon chips and cards instead of tables; all explanations are short tips on hover (`src/ui/tooltip.ts`). Scenes are printed like woodcuts. Sayings in the manner of the old wisdom poems close each year's news.
- **Screens (0.8, `src/ui/art.ts`):** an emblem for every god on a Yggdrasil backdrop, SVG scenes for raids, sacks, burnings, settling, victory, defeat, quests and lairs, and icons on the buttons.
- **v0.1** draws everything procedurally (no art files) so it is playable now. Sprites can replace the drawn shapes later without changing any rules.


- **Opening film (0.20, `src/ui/opening.ts`):** a new game opens with a full-screen film of about a minute. Eight nineteenth-century paintings of the North (`docs/paintings/`) move slowly under snow, sparks and rain, and the saga is told in captions: the northern lights, a Viking funeral, a storm, Thor, the Wild Hunt, a chieftain at the helm for each human player's oath, a Valkyrie, and the Axe of Destiny burning over North Cape. It is cut to its music, Gjallar, and follows the music's clock: the storm breaks on the first drum (10.5 s), Thor strikes on the swell (14.3 s). A click goes on to the next picture; “Raise the sail” starts the game at any moment. The title screen shows the Wild Hunt with rising sparks. Those who ask their system for less motion get still pictures.
- **Narrator (0.20, `docs/voice/`):** a deep recorded voice reads the film's captions, and a god's name and title when the player clicks the god in the pantheon, in English or Russian. The music steps back while it speaks. It has its own volume beside music and effects.

- **Peoples of the gods:** every god belongs to a people (`src/content/gods.ts`). On the Gods screen a Path's own gods grow up the middle of the tree, and gods of two neighbouring peoples stand at its sides, as the myths tie them together: Aesir with Völund (elf) and Jörd, Ægir, Loki (giants); Vanir with Ullr, Tyr, Thor (men) and Skadi (giant); Jotnar with Höd, Hermod (men) and the dwarf Andvari; Dvergar with Idunn (elf) and Tyr, Thor (men).
- **Faction looks:** portraits follow the god's people. Elves are slender with long swept ears, tilted green eyes, no beards, leaf circlets and glowing marks, with fireflies about them. Giants are broad, with heavy brows, crooked noses, tusks, horns, glowing eyes, pelts and tooth necklaces. Dwarves are stocky, with low heads, round red noses, bushy brows, huge beards braided and ringed with gold, and rune-cut iron helms.
- **Fits the screen:** the saga intro and the Gods screen size themselves to the window, so neither needs scrolling.

### Logo
- **Design:** a round shield-medallion: the northern lights over dark mountains, Odin's two ravens, a braided gold ring with four studs, and a bearded axe with a gold-bound socket and a Tiwaz rune (ᛏ) etched on the blade. Below it, AXE OF DESTINY in carved gold letters, with the name in elder-futhark runes underneath.
- **Where it appears:** the title screen, the top bar (the medallion alone) and the browser tab (a bolder, simpler medallion).
- **Code and files:** drawn in `src/ui/logo.ts`. Standalone copies are in `docs/logo/`: `logo.svg`, `emblem.svg`, `icon.svg`, and `logo-card.svg` (1200×630, for sharing).

### Event pictures (0.18)
Battle results, the choice over a captured settlement, messengers, completed quests, the end of the game and grave news (a town burned, war declared, peace made) show a pen drawing from the 1899 Norwegian edition of Snorri's sagas, printed in one style and framed in a chieftain's colour. Code: `src/ui/scenes.ts`. Sources and the styling script: `docs/scenes/`.

### Recorded music (0.18)
22 freely licensed tracks (CC BY 4.0 and CC0) play on events. The table of cues is in `src/audio/music.ts`; files are in `public/music`, credits in `public/music/CREDITS.md` and in the game under **Sound & battle**.

| Event | Music |
|---|---|
| Title / opening film | Viking Intro, The Vikings / Gjallar |
| Map, Aesir | Battle of the Creek, Gjallar |
| Map, Vanir | Skye Cuillin, Village Ambiance, Folk Round |
| Map, Jotnar | Vetur Frosti, Cold Journey |
| Map, Dvergar | Crowd Hammer, Lord of the Land |
| Map, December to February | Frost, Cold Journey |
| Battle: field / settlement / lair or serpent | Fólkvangr, Achaidh Cheide / The Great Battle, The Pyre / Wild West Vikings |
| War declared, battle won, battle lost, quest done | Strength of the Titans, Viking March, Ancient Rite, Temple of the Manes |
| Peace made, town settled | Master of the Feast |
| End of the game: won / lost | The Vikings, Master of the Feast / Ancient Rite |

- **Map music** resumes where it stopped after a battle or an event. Event pieces play once, for at most 90 seconds. Tracks of one cue take turns.
- **Loading:** one track is streamed at a time, and none while the music is off. If a track cannot be loaded there is silence, and it is tried again after a minute.
- **Adding a track:** put an `.m4a` (about −18 LUFS, 80 kbit/s AAC) in `public/music`, and add it to `TRACKS`, `CUES` and `CREDITS.md`. A test checks that the three agree.

### Synthesised effects
**Effects (0.38):** recorded too, mixed from free recordings (CC0 and CC BY 3.0) by `docs/sounds/mix.py` into `public/sounds`; the sources are in [sounds/README.md](sounds/README.md) and in the credits of the game. Until then they were synthesised live. The synthesised title theme, peoples' themes and fanfares of 0.7 were removed in 0.21: all music is recorded. A click on a shield in the New game screen plays that people's map music.

### Path lore
- **Each people has** a saying, a short lore and a line about its music, in `src/content/lore.ts`.
- **Where it shows:**
  - The New game cards carry the saying, and the panel below them tells the lore of the card under the pointer.
  - The Gods screen opens the lore from the saying under its title.
  - The intro quotes the saying after each chieftain's oath.
- **Settings:** volumes are saved in localStorage. Press **M** to mute.

### Languages (0.12)
- English and Russian, chosen on the title screen (the browser's language is the first guess) and kept in the browser, not in saves. The language can change in the middle of a game.
- The game is written in English. `src/i18n/i18n.ts` translates text where it is shown: a MutationObserver rewrites the HTML interface as it enters the page, tooltips are translated as they open, and the few texts drawn on canvas call `translate()`. The rules and saves never see a translation, so reports stored in a save show in whatever language is chosen.
- Dictionaries (`src/i18n/ru/`) are keyed by the English text. Keys may hold placeholders (`{name}` for a name, `{n}` for a number); a translation can choose a plural form (`{n|день|дня|дней}`) or a grammatical case of a caught name (`{b:acc}` looks up `acc:their archer` → `их лучника`). Text no entry covers whole is cut at list separators, sentences or brackets and translated by parts. The Russian dictionary is loaded only when Russian is chosen.
- `src/i18n/i18n.test.ts` checks that every quest, god, item, unit, saying and joke has a Russian line. `window.i18nMisses()` in the browser lists texts shown without a translation.

## 13. Technical architecture

| Layer | Tech | Notes |
|---|---|---|
| Language / build | TypeScript + Vite | Builds to static files that can be hosted anywhere |
| Rendering | PixiJS v8 (WebGL) | World map, later the battle map |
| UI | HTML/CSS overlays | Panels, dialogs, menus |
| Saves | IndexedDB (slots + autosave) and export/import as `.json` | No accounts. Saves are versioned and migrated |
| Tests | Vitest | The core rules have no browser dependency |

```
src/
  core/      pure game logic: state, rules, pathfinding, combat, turn processing, RNG. No DOM, no Pixi
  data/      static tables: terrain, units (later: items, gods)
  content/   quests, sagas, events (data packs; later)
  render/    PixiJS view of the state (reads state, never mutates it)
  ui/        HTML panels, dialogs, input → calls core actions
  save/      IndexedDB, export/import, migrations
```

**Rules:**
1. The whole game is a single serialisable `GameState` object.
2. Every change goes through an action function in `core/`.
3. All randomness comes from the seeded RNG stored in the state, which makes replays and online multiplayer possible later.
4. Saves carry `saveVersion`. Every format change adds a migration.

## 14. Roadmap

| Milestone | Scope |
|---|---|
| **0.1 Foundation** ✅ | Generated map, fog of war, settlements with growth, storehouses and militia, armies with ships, pathfinding, auto-battle, raid/sack/burn/settle, recruiting, hot-seat turns, save/load/export |
| **0.2 Gods** ✅ | Quest engine (`src/core/quests.ts`) and quest data (`src/content/quests.ts`). The full Aesir tree (19 quests, Odin's final quest wins a Saga game); first branches (4 quests each) for the Vanir, Jotnar and Dvergar. Rewards: artefacts carried by heroes, blessings, troops, special recruits, gold, map knowledge. Sons and daughters, victory points, Short-game victory (10 quests) |
| **0.3 Battles** ✅ | Tactical battle screen with animations, terrain obstacles, walls, line of sight, fleeing, charms (spells with charges), battle AI. Auto-resolve uses the same engine |
| **0.4 Diplomacy** ✅ | Relations, trade, honour, hostages, daughters, gifts, messengers between humans; computer chieftains that raid, settle, quest and negotiate |
| **0.5 Sagas** ✅ | Full trees for the Vanir, Jotnar and Dvergar (15 quests each, each with its own crown quest), difficulty levels, storms and sea serpents, balance (honour, volunteers, quest-driven wars for the AI) |
| **0.6 World** ✅ | Rivers, roads, castles, settlement buildings, monster lairs with hoards, a monster-hunting quest per Path, AI builders and hunters. Save v5 |
| 0.6b | Historical map ✅, castle sorties ✅; roaming monsters still to come |
| **0.7 Art & sound** ✅ | Vector unit figures for every unit and monster (`src/render/figures.ts`), sea animation, synthesised sound effects and generative music by mood (`src/audio/sound.ts`, no audio files), saga intro, sound settings and mute (M) |
| **0.8 Detail** ✅ | Walls with gates, range display, organic coasts and fjords, meandering rivers, varied tiles, parchment-chart fog, sea life, longships, army banners, god emblems on Yggdrasil, event scenes, icons. **Core** and **Extended** rulesets (Core leaves out buildings, roads, castles and lairs). Save v6 |
| **0.9 Illumination** ✅ | God portraits, the medieval chart of unexplored lands, Path-styled frames, vellum pages, graphical panels with unit figures, hover tips, woodcut scenes, title backdrop, sayings |
| **0.10 Pantheons** ✅ | Picture-stone portraits with rune bands, shared high gods across Paths, icons on battle dialogs, woodcut cards for victory choices, rivers that end at the shore and keep clear of trees |
| **0.11 Saga life** ✅ | Warriors come alive in battle, gore settings, barks and humour, armies that face their march |
| **0.12 Two games, two tongues** ✅ | Separate menu buttons for Classic and Extended games; Russian interface and texts |
| **0.18 Music and fallen heroes** ✅ | Fallen heroes are fetched by Valkyrie, Freyja, Hel or the ancestors. Recorded music that changes with events: peoples, winter, kinds of battle, war, peace, victory and defeat |
| **0.19 New figures** ✅ | Every unit told apart by its outline; more detail on dress and weapons; troll, wolf, wyrm, sea serpent and horse redrawn (`src/render/figures.ts`) |
| **0.20 The opening film** ✅ | Full-screen opening of public-domain paintings cut to the music; painted title screen; a narrator reads the saga and the gods' names |
| **0.21 Towns that bite back** ✅ | Dearer troops and roads, garrisons with many archers and no farmers from forts up, more and larger towns, castles beside independent towns; meetings in the wild (giant spiders, giants, bears, the dead, a kraken); whole tiers of gods to complete, with harder tasks; Norse month names; sources of income in the treasury tooltip; glory draws volunteers; marches always shown walking; den names on the map; recorded music only. Save v14 |
| **0.22 A set of games** ✅ | Extended opens a choice of games: modifications that may change any table of the game and never touch Classic (docs/MODS.md). The first is the Slavic tale: four peoples, 76 quests of 59 gods and heroes, its own warriors, portraits, frames, hero endings, map of Europe in 862, film over paintings by Vasnetsov and Aivazovsky, and narrator, in English and Russian. Knights redrawn, a horse for each people. Computer chieftains rethought: tempers, tribute, sieges, castles, scouting, wars that end; capitals always have neighbours by land |
| **0.23 In the hand** | The game on a phone: finger gestures, folding panel, layouts for both ways of holding it, home-screen icon. The laptop version is unchanged |
| **0.24 Remembered** | Score, titles and a hall of fame in the browser; an autosave for each of the last five games; cloud saves with Google sign-in ([CLOUD.md](CLOUD.md)), shown once a Firebase project is set. Next: a shared hall of fame |
| **0.25 On one page** | On a phone every window fits the screen where it can: event pictures beside their text when it lies on its side, compact new game and diplomacy, one god at a time or the whole tree |
| **0.26 A living world** | Herds, birds, townsfolk, ox carts, rowing boats and chimney smoke on the map, only to look at; the chart of unknown lands is lettered in runes and Old Norse, with beasts of the sagas and a knotwork border (Old Russian in the Slavic tale) |
| **0.27 Fair play** | Quests of the four Paths weigh more alike; monsters return to empty dens, and a hunting quest always has prey; computer chieftains rebuild a war band before marching and do not camp under strong castles. A quest against a rival's capital shows the nearest one, and computer chieftains besiege it together; when one is about to win, the others count on each other and attack. Corner map on laptops and a realm window (L): world map, settlements, armies, treasures, a year of past news |
| **0.28 Gifts of the gods** | Magic cast on the map, things whose magic lasts, magic ships, and creatures that only the gods give; every Path has its own. See *Reward types* and *Creatures the gods give* |
| **0.29 The lie of the land** ✅ | Meetings in the wild belong to Extended only: the original had none. A god who asks for a rival's capital shows another when none is known any more; computer chieftains on that quest go to war only where they know the capital, and do not tire of that war. Loki (Likho) is content with three lesser settlements of rivals instead (so is Jörmungand, Chudo-Yudo, since 0.30: every quest for a capital has the same terms). Battlefields differ by the land; strong places can be worn down by several groups; castles pay trophies |
| **0.30 The bargaining table** ✅ | Barter, ultimatums, gifts of maps and magic, lowering trade, bargains offered by computer chieftains. Every quest for a capital may be fulfilled with three lesser settlements. |
| **0.32 Few and willing** ✅ | Move all; a ship in plain sight; a question at every rune stone; Township, Town and City in place of Fort, Stronghold and Town, each with its own look; cloistered monasteries; castles in their lord's colours; event music for each people; relics lie where the bearer fell; a battle picture that cannot freeze. A quarter more gold from taxes, lairs, beasts and the sea serpent, and richer raids; Volunteers by families and victories, rare heroes, roads and rivers that pay, streams as roads, easier ships, counts in the bars |
| **0.33 A name to keep** ✅ | One glory instead of glory and honour; news with places to click; rivals' marches seen and their attacks fought as the defender; a new diplomacy screen with treaties and foretold answers; ships captured; harder last quest and Loki, monastery quests, warriors in place of items with three new kinds; rivals who settle more and mix bows with blades; time in the hall of fame |
| **0.35 Smoke on the shore** ✅ | Monasteries can only be plundered and are better guarded the longer they have peace (monks, knights, a wizard); struck places burn on the map and have a few defenders again the next month; settlements cost as little to enter as a road; ships fight side by side with planks between them; every window refitted for phones and tablets; defenders fight eight at a time, line behind line; stronger dens and monasteries; beasts and travellers waiting on the map, with twelve tales; quests that ask for more than one has. Rivals earn 15% more |
| **0.36 Ready for guests** ✅ | Less gold in great realms; dens that look like dens; direct roads between neighbours; fires that last one turn; How to play on the title screen; a loading sign, a message where WebGL is missing, and a picture for shared links. The Tale of Arna (once "of Arda") has names of its own for its lands, peoples, powers and months, and the narrator says them; the ids keep the old ones, for the sake of saved games. A licence: all rights reserved |
| **0.37 The Matter of Britain** ✅ | A fourth game in the chooser: Britons, Gaels, Picts and Anglo-Saxons in the year 600 (88 quests, portraits, voices, warriors, endings, a film), on a map of the British Isles, 64 tiles by 96. A modification may now give its world a sheet of its own size (`worldSheet`) ([MODS.md](MODS.md)) |
| **0.38 Roads and garrisons** ✅ | Winding roads, with bridges of wood over streams and of stone over great rivers (`src/render/roads.ts`). A castle's garrison that rides out can be met in the field (`endingTurn`, `SallyBeat`). Quests ask less on Easy (half) and Normal (0.7), and as much as before on Hard and Mythic; computer chieftains always do the whole task (`softened`). Independent places grow at a fifth of the pace. Carrying a ship costs +2 a step. The count on Next army leaves out groups that cannot take a step (`awaitsOrders`). "Hold here" after a win at a settlement ends the group's move. Recorded sound effects. Every dialog closes by the ✕ in its corner. Elf-lords hold the bow they shoot with. The map can be drawn clear of the panel at its right edge |
| **0.39 Riddles and nonsense** ✅ | Sixteen new kinds of task (`src/core/tasks.ts`) in 39 of the quests of Extended and each of its modifications (Classic keeps the older tasks and tales, `src/content/classicQuests.ts`), so that no people is asked for the same thing more than twice: riddles, errands to places the god names, feasts, treasures and gold given away, quiet months, an empty purse, wins against the odds, without losses or by a hero alone, ships, castles, peace, a mixed band, one large settlement. Computer chieftains, and quests taken before this version, keep the older task (`plain`). Jokes: riddles, gossip under the news, impatient gods, errand replies, four events, more to say in battle (`src/content/tasks.ts`) |
| **0.40 Axes and high walls** ✅ | Classic asks again for great settlements to be brought low. Taxes by distance from the capital, swords for hire, a muster yard and high walls: a third less income and half the hoard in late games of computer chieftains, and a third more warriors. Lighter garrisons on Normal, much stronger castles, more volunteers. Armour and a few traits in Extended, a line about every warrior, axemen called axemen. The ship on land is chosen like a warrior. At least five neighbouring gods in every tree of Arna and Britain. Save v20 |
| **0.41 Banners** ✅ | The map costs far less: land and chart are painted once into tiles, only where the view is. Towns differ by people (`townArt.ts`), and every hero carries a swallow-tailed banner in the owner's colour with the sign of the people |
| **0.42 Tales** ✅ | Named lands in bent letters on the map; meetings only in the wild, with a page and a rumour for each new land; six fairy-tale meetings; the book; rivals that fetch fallen heroes’ treasures. |
| **0.43 Waters** ✅ | Pale names on rivers, bays, straits and lakes; marching orders of all groups as dots instead of thick yellow lines. |
| **0.44 Treasures** ✅ | A picture for each of the 150-odd treasures; all interface icons redrawn for clearer meaning. |
| **0.45 True Classic** ✅ | Classic by the original's manual: its numbers, trade, blessings and battle rules, without our additions. A world and a difficulty to one's own measure. |
| **0.46 Four worlds** ✅ | One rule of its own for each Extended world: winter, tribute, shadow, Roman forts and raiders. |
| **0.47 Heroes and tales** ✅ | A second way to do the last task, heroes with names who grow, common warriors who rise, sworn enemies, tales in parts, a guided start. |
| **0.48 Ladies** ✅ | Shieldmaidens and healers, women among heroes, bowmen and wizards, fifteen events and meetings with twelve pictures, finer faces for the goddesses. |
| **0.49 Museum** ✅ | Relics: 24 real museum pieces to find, keep in sets, offer, sell or barter; a museum on the title screen. |
| **0.50 Into the dark** ✅ | Dens from within: a chart of chambers, masters with tricks, captives, riddles and springs, gear that waits for the next group, a tale through two dens. |
| **0.34 The Tale of Arna** ✅ | A third game in the chooser: a high-fantasy Midrealm with its peoples, Vaelar, heroes and Dark Lords as four Paths (88 quests, portraits, voices, warriors, a film and a map of its own) ([MODS.md](MODS.md)). Attackers no longer scale walls; the gods of other peoples became optional. Twelve more quests in each game, every god on one tier, more heroes |
| **0.31.1 Hands on the tiller** (with 0.31) ✅ | Groups on one tile are listed in the panel, each with its own Join button (or Send, for chosen warriors), and a gold coin on the map counts them. Chosen warriors go ashore from a ship at sea while it waits with the others; those who do not get ashore climb back. Gods of another people give warriors and gifts of their own people (`giftKind` in `src/data/units.ts`), in both rulesets |
| **0.31 Living lands** ✅ | Extended: sixteen events that ask for a decision, and monsters that leave their dens. The story campaign waits |
| **0.17 Wounds and bows** ✅ | Wounds last until the owner's next turn; elf-lords and wizards shoot one tile farther than archers (5); the elf-lord carries a bow |
| **0.16 Months and gods** ✅ | A turn is a month (from March 793; the date shows in the top bar), quests speak of months' march, Classic defenders climb out over their own walls leaving ladders, defenders outranged by the foe's bows march out, quests give each people's own warriors, wizards only at tier 5 from a neighbouring god, two more neighbour-god quests per tree |
| **0.15 Seafaring** ✅ | Three ways of sailing, storms and sea serpents on the open sea, boarding from the shore, movement per warrior, no movement left after a retreat, battle log that tells advances and withdrawals |
| 1.x Sagas | Lore campaigns as content packs, events, optional online play (WebRTC) |
