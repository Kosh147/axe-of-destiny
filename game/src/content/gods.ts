// Where each god comes from. A Path's quest tree is mostly its own people's gods, with a few
// from two neighbouring peoples at its sides, as the myths tie them together:
// Völund is called lord of the elves, Idunn is of elven kin, Loki, Ægir, Skadi and Gerd are
// of giant blood, the dwarf-king Hreidmar held the gods to ransom, Höd and Hermod are Odin's sons who walked among the giants and the dead,
// and the dwarf Andvari's cursed gold passes into the hands of giants.

import type { PathId } from '../core/types';
import { moddable, onModChange } from '../core/mods';

const HOMES: Record<PathId, string[]> = {
  aesir: ['Sif', 'Baldr', 'Ratatosk', 'Thjalfi', 'Gróa', 'Nanna', 'Magni', 'Váli', 'Vidar', 'Ullr', 'Heimdall', 'Bragi', 'Forseti',
    'Hermod', 'Tyr', 'Thor', 'Frigg', 'Odin', 'Höd', 'Mímir'],
  vanir: ['Hnoss', 'Nerthus', 'Ód', 'Völund', 'Gersemi', 'Fjölnir', 'Kvasir', 'Freya', 'Skírnir', 'Freyr', 'Sjöfn', 'Byggvir', 'Idunn', 'Heid',
    'Gullveig', 'Njörd'],
  jotnar: ['Gunnlöd', 'Vafthrúdnir', 'Jörd', 'Ægir', 'Loki', 'Skadi', 'Suttung', 'Hrungnir', 'Angrboda', 'Thrym', 'Hyrrokkin', 'Skrýmir', 'Thiazi',
    'Geirröd', 'Hel', 'Fenrir', 'Jörmungand', 'Surt', 'Gerd', 'Gymir'],
  dvergar: ['Dáinn', 'The Four Dwarves', 'Fjalar', 'Galar', 'Alvíss', 'Sindri', 'Brokkr', 'Nýi', 'Dvalin', 'Eitri', 'The Sons of Ivaldi', 'Durin',
    'Regin', 'Fáfnir', 'Andvari', 'Mótsognir', 'Hreidmar'],
};

export const GOD_HOME: Record<string, PathId> = {};

/** The people a god belongs to; gods without an entry belong to the Path that worships them. */
export const godHome = (god: string, fallback: PathId): PathId => GOD_HOME[god] ?? fallback;

/** What each people looks like on the picture stones. */
export const PEOPLE: Record<PathId, { kin: string; plural: string }> = {
  aesir: { kin: 'Aesir', plural: 'Men' },
  vanir: { kin: 'Vanir', plural: 'Elves' },
  jotnar: { kin: 'Jotnar', plural: 'Giants' },
  dvergar: { kin: 'Dvergar', plural: 'Dwarves' },
};

// What a modification may change (see core/mods.ts).
moddable('homes', HOMES);
moddable('people', PEOPLE);
onModChange(() => {
  for (const g of Object.keys(GOD_HOME)) delete GOD_HOME[g];
  for (const [path, gods] of Object.entries(HOMES) as [PathId, string[]][]) for (const g of gods) GOD_HOME[g] = path;
});
