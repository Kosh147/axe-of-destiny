// A short lore for each Path: who its people are, what they want, and a saying of theirs.
import type { PathId } from '../core/types';

export interface PathLore {
  /** A saying of the people, shown under their name. */
  motto: string;
  /** Who they are, in a few sentences. */
  lore: string;
  /** How their music sounds, for the curious. */
  music: string;
}

export const PATH_LORE: Record<PathId, PathLore> = {
  aesir: {
    motto: 'Cattle die, kinsmen die; a good name never dies.',
    lore: 'The Aesir rule from Asgard, high in the branches of the World Tree. Odin gave an eye for wisdom and hung nine nights on Yggdrasil to win the runes; Thor walks the borders of Midgard with his hammer. The Men who follow them want one thing above gold: to be remembered. Their gods reward boldness with heroes, wise women and weapons of legend.',
    music: 'Lyre and the horn of the hall, in the dorian mode, over a steady drum.',
  },
  vanir: {
    motto: 'The sea gives and the field gives; take only what returns.',
    lore: 'Before the Aesir came, the Vanir of Vanaheim kept the sea, the harvest and the secret craft of seiðr. They fought the Aesir to a standstill in the first war of the world, and the peace was sealed with hostages: Njörd and his children Freyr and Freya went to Asgard. The light Elves of Álfheim, Freyr’s tooth-gift, follow them still. They are seafarers, farmers and traders, rich in peace and swift in the forests when war comes.',
    music: 'Flutes and bells in the bright lydian mode, without drums.',
  },
  jotnar: {
    motto: 'The world was built from a giant’s bones. We will have it back.',
    lore: 'From the ice of Niflheim and the fire of Muspelheim came Ymir, first of the giants. Odin and his brothers killed him and made the world from his body: his blood the sea, his bones the hills, his skull the sky. His children have not forgotten. From Jotunheim and Útgard they raid gods and men alike, with Loki’s cunning and Surt’s flame, and wait for the wolf to slip his chain. What they cannot hold, no one shall.',
    music: 'Low horns and throat-singing in the dark phrygian mode, to a great slow drum.',
  },
  dvergar: {
    motto: 'Stone remembers. Gold endures. Iron answers the hand that knows it.',
    lore: 'The Dwarves woke like maggots in Ymir’s flesh, and the gods gave them wit and the shape of men. They dwell in Nidavellir under the mountains and forged the treasures of the gods: Thor’s hammer, Odin’s spear and ring, the golden hair of Sif. A dwarf keeps a bargain to the letter and expects the same. Their lords grow strong slowly, through gold, craft and walls of stone, and their warriors are hard to shift from any hill.',
    music: 'Deep voices humming in the aeolian mode, to the ring of hammer on anvil.',
  },
};
