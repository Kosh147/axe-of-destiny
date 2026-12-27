# Sounds

The effects in `public/sounds` were mixed from free recordings by `mix.py`: cut, layered, levelled and compressed to AAC. Each layer is one line in `SOUNDS`.

| Recordings | By | Licence |
|---|---|---|
| [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) | artisticdude | CC0 |
| [80 CC0 RPG SFX, 80 CC0 creature SFX #2, 100 CC0 SFX #1 and #2](https://opengameart.org/content/80-cc0-rpg-sfx) | rubberduck | CC0 |
| [20 Sword Sound Effects](https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes) | StarNinjas | CC0 |
| [Magic Spell SFX](https://opengameart.org/content/magic-spell-sfx) | JaggedStone | CC0 |
| [Sack of Gold](https://opengameart.org/content/sack-of-gold) | Amarikah | CC0 |
| [Horde War Drums](https://opengameart.org/content/horde-war-drums-loop) | William Hector | CC0 |
| [Archers shooting](https://opengameart.org/content/archers-shooting) | copyc4t (from OpenGameArt), with sounds by Anton, qubodup and Benboncan | CC BY 3.0 |
| [11 male human pain/death sounds](https://opengameart.org/content/11-male-human-paindeath-sounds) | Michel Baradari | CC BY 3.0 |
| [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) | Versilian Studios | CC0 |
| [Versilian Community Sample Library](https://github.com/sgossner/VCSL) | Versilian Studios | CC0 |

CC0 asks for nothing; [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) asks that the maker be named and changes be told. The game shows the same list under Settings → Music and sound credits (`SOUND_CREDITS` in `src/audio/sound.ts`).

To mix them again, unpack each download into a folder named after its file, with everything but letters, digits and dots turned into `_`; a single recording is called `f` there (`gold_sack.wav/f.wav`). The RPG Sound Pack goes into `rpg`, and the notes of the two Versilian libraries into `vc`, with `#` written as `s`. Then: `python3 docs/sounds/mix.py <that folder> public/sounds`.
