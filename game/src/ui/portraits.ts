// Portraits of the gods, carved and painted on picture stones in the manner of Gotland:
// flat colours and dark outlines, each god set before their own realm (storm, sea, forge, night),
// in the finery of a god: mail, fur, torcs, arm rings and embroidered hems.
// Each god is described by a small spec: hair, beard, headgear, what they hold, and so on.

import type { PathId } from '../core/types';
import { moddable } from '../core/mods';
import { EMBLEMS } from './art';
import { godHome } from '../content/gods';

const INK = '#2a1a0c';
const GOLD = '#d9b44a';

const SKIN = {
  fair: '#f1d3b4', warm: '#e2b48c', ruddy: '#d6977a', pale: '#e8ddd2',
  frost: '#a9bcc8', stone: '#958f88', ember: '#3a2724',
  elf: '#f3e9e0', moss: '#a3a986', deep: '#8fa4b4',
} as const;
const HAIR = {
  blond: '#e0b860', red: '#b8502a', brown: '#6a4426', black: '#2a2018',
  white: '#ece6da', grey: '#a8a49c', gold: '#f0c83a',
} as const;

type Skin = keyof typeof SKIN;
/** The people a god belongs to sets their build and features. */
type Race = 'man' | 'elf' | 'giant' | 'dwarf';
const RACE_OF: Record<PathId, Race> = { aesir: 'man', vanir: 'elf', jotnar: 'giant', dvergar: 'dwarf' };
type Hair = keyof typeof HAIR;
export type Beast = 'wolf' | 'bloodwolf' | 'chainwolf' | 'serpent' | 'dragon' | 'squirrel' | 'eagle' | 'pike';

export interface Spec {
  race?: Race;
  f?: boolean;
  old?: boolean;
  young?: boolean;
  skin?: Skin;
  hair?: Hair;
  style?: 'short' | 'long' | 'braids' | 'none' | 'wild';
  beard?: 'none' | 'short' | 'long' | 'braid' | 'fork';
  head?: 'none' | 'helm' | 'wing' | 'crown' | 'hood' | 'cap' | 'diadem' | 'horns' | 'flames' | 'veil' | 'garland' | 'frost' | 'hat'
    | 'dhelm' | 'leafhelm' | 'leaves' | (string & {});
  robe?: string;
  cloak?: string;
  hold?: string;
  eye?: 'patch' | 'blind' | 'glow';
  extra?: 'ravens' | 'cats' | 'halfdead' | 'wolves' | 'stump' | 'apron' | 'hoard';
  beast?: Beast | (string & {});
  /** The realm painted behind the god. */
  scene?: Scene;
  /** Wears a mail shirt. */
  mail?: boolean;
  /** Companions at the god's feet or shoulders. */
  pets?: ('ravens' | 'wolves' | 'goats' | 'cats' | 'boar')[];
}

export type Scene = 'storm' | 'sea' | 'night' | 'sun' | 'grove' | 'snow' | 'forge' | 'cave' | 'fire' | 'hel' | 'bifrost' | 'war' | 'ice' | 'runes' | 'meadow';

/** Each god's realm; others take their Path's. */
const SCENE_OF: Record<string, Scene> = {
  'Thor': 'storm', 'Magni': 'storm', 'Thrym': 'storm', 'Thjalfi': 'storm',
  'Ægir': 'sea', 'Njörd': 'sea', 'Gymir': 'sea', 'Andvari': 'sea', 'Hyrrokkin': 'sea', 'Jörmungand': 'sea',
  'Odin': 'night', 'Frigg': 'night', 'Ratatosk': 'night', 'Alvíss': 'night', 'Nýi': 'night', 'Höd': 'night',
  'Freyr': 'sun', 'Gerd': 'sun', 'Hreidmar': 'cave', 'Fjölnir': 'sun', 'Byggvir': 'sun', 'Gersemi': 'sun',
  'Idunn': 'grove', 'Jörd': 'grove', 'Nanna': 'grove', 'Sjöfn': 'grove', 'Freya': 'grove',
  'Ullr': 'snow', 'Skadi': 'snow', 'Thiazi': 'snow',
  'Völund': 'forge', 'Sindri': 'forge', 'Eitri': 'forge', 'Brokkr': 'forge', 'The Sons of Ivaldi': 'forge', 'Mótsognir': 'forge',
  'Surt': 'fire', 'Loki': 'fire', 'Gullveig': 'fire', 'Geirröd': 'fire',
  'Hel': 'hel', 'Garm': 'hel', 'Angrboda': 'hel', 'Fenrir': 'hel',
  'Heimdall': 'bifrost', 'Bragi': 'bifrost',
  'Tyr': 'war', 'Vidar': 'war', 'Hermod': 'war', 'Skírnir': 'war', 'Váli': 'war',
  'Kvasir': 'runes', 'Mímir': 'runes', 'Gróa': 'runes', 'Heid': 'runes', 'Forseti': 'runes', 'Fjalar': 'runes', 'Galar': 'runes', 'Regin': 'runes', 'Suttung': 'runes',
};
const PATH_SCENE: Record<PathId, Scene> = { aesir: 'war', vanir: 'meadow', jotnar: 'ice', dvergar: 'cave' };

const DWARF: Spec = { skin: 'ruddy', beard: 'long', head: 'dhelm', extra: 'apron', robe: '#5a4a3a' };
const GIANT: Spec = { skin: 'frost', eye: 'glow', head: 'horns' };

const SPECS: Record<string, Spec> = {
  'Sif': { f: true, young: true, hair: 'gold', style: 'long', head: 'diadem', robe: '#7a5a1a', cloak: '#e8dcb8', hold: 'wheat', scene: 'sun' },
  'Baldr': { young: true, skin: 'fair', hair: 'gold', style: 'long', beard: 'none', head: 'garland', eye: 'glow', robe: '#f4ecd8', cloak: '#d9b44a', hold: 'spear', scene: 'sun' },
  'Nerthus': { f: true, hair: 'brown', style: 'long', head: 'veil', robe: '#5a6a34', cloak: '#c8c0a4', hold: 'earth', scene: 'meadow' },
  'Ód': { hair: 'brown', style: 'long', beard: 'short', head: 'hood', robe: '#7a2a2a', cloak: '#4a5a4a', hold: 'staff', scene: 'night' },
  'Gunnlöd': { ...GIANT, f: true, young: true, hair: 'gold', style: 'braids', head: 'diadem', robe: '#5a3a5a', hold: 'cup', scene: 'cave' },
  'Vafthrúdnir': { ...GIANT, old: true, skin: 'stone', hair: 'white', style: 'long', beard: 'long', head: 'crown', robe: '#3a3a52', hold: 'eye', scene: 'runes' },
  'Dáinn': { ...DWARF, hair: 'brown', beard: 'fork', head: 'cap', robe: '#6a3a22', hold: 'hammer', pets: ['boar'] },
  'The Four Dwarves': { ...DWARF, old: true, hair: 'grey', head: 'dhelm', robe: '#34466a', extra: undefined, hold: 'mountain', scene: 'bifrost' },
  // Aesir
  'Völund': { hair: 'white', style: 'long', head: 'diadem', robe: '#2a4a3a', hold: 'hammer', extra: 'apron' },
  'Ratatosk': { beast: 'squirrel' },
  'Thjalfi': { young: true, hair: 'blond', beard: 'none', robe: '#3f6a3a', hold: 'horn' },
  'Gróa': { f: true, old: true, hair: 'white', style: 'long', head: 'hood', cloak: '#4a3a5a', robe: '#6a5a7a', hold: 'staff' },
  'Nanna': { f: true, young: true, hair: 'blond', style: 'braids', head: 'garland', robe: '#b88a3a', hold: 'ring' },
  'Magni': { young: true, hair: 'red', beard: 'short', head: 'helm', robe: '#7a2a22', hold: 'hammer' },
  'Váli': { young: true, hair: 'brown', beard: 'short', robe: '#3a3a5a', hold: 'bow' },
  'Vidar': { hair: 'brown', style: 'long', beard: 'long', head: 'helm', robe: '#4a4a3a', cloak: '#2a2a22', hold: 'sword' },
  'Ullr': { hair: 'brown', style: 'long', beard: 'short', head: 'hood', cloak: '#e8e0d0', robe: '#3a5a4a', hold: 'bow' },
  'Heimdall': { skin: 'fair', hair: 'blond', style: 'long', beard: 'short', head: 'helm', robe: '#e8e4dc', cloak: '#9a7a2a', hold: 'horn' },
  'Bragi': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'garland', robe: '#6a2a6a', hold: 'harp' },
  'Forseti': { hair: 'brown', beard: 'short', head: 'diadem', robe: '#e0d8c0', cloak: '#3a5a8a', hold: 'scales' },
  'Jörd': { f: true, skin: 'moss', hair: 'brown', style: 'long', head: 'garland', robe: '#5a7a3a', hold: 'earth' },
  'Hermod': { young: true, hair: 'blond', beard: 'short', head: 'helm', robe: '#3a5a7a', hold: 'spear' },
  'Ægir': { old: true, skin: 'deep', hair: 'white', style: 'wild', beard: 'long', head: 'crown', robe: '#2a5a7a', hold: 'cup' },
  'Loki': { young: true, skin: 'ruddy', hair: 'red', style: 'wild', beard: 'fork', robe: '#3a6a3a', cloak: '#8a6a1a', hold: 'flame' },
  'Tyr': { hair: 'brown', beard: 'short', head: 'helm', robe: '#6a3a2a', hold: 'sword', extra: 'stump' },
  'Thor': { hair: 'red', beard: 'braid', robe: '#8a2a22', cloak: '#4a3a2a', hold: 'hammer', mail: true, pets: ['goats'] },
  'Frigg': { f: true, hair: 'blond', style: 'long', head: 'veil', robe: '#2a3a7a', cloak: '#e8e4dc', hold: 'key' },
  'Odin': { old: true, hair: 'grey', style: 'long', beard: 'long', head: 'hat', robe: '#3a4a6a', cloak: '#2a2a3a', hold: 'spear', eye: 'patch', extra: 'ravens', pets: ['wolves'] },
  // Vanir
  'Gersemi': { f: true, young: true, hair: 'blond', style: 'long', head: 'diadem', robe: '#8a3a6a', hold: 'jewel' },
  'Fjölnir': { young: true, hair: 'blond', beard: 'short', head: 'crown', robe: '#4a7a3a', hold: 'wheat' },
  'Kvasir': { old: true, hair: 'white', style: 'long', beard: 'long', robe: '#5a4a7a', hold: 'cup' },
  'Mímir': { old: true, hair: 'white', style: 'wild', beard: 'long', robe: '#2a4a5a', cloak: '#5a6a6a', hold: 'cup', eye: 'glow' },
  'Freya': { f: true, young: true, hair: 'gold', style: 'long', head: 'diadem', robe: '#7a2a3a', cloak: '#c8a060', hold: 'jewel', extra: 'cats' },
  'Gná': { f: true, young: true, hair: 'brown', style: 'braids', robe: '#3a6a6a', cloak: '#c8b890', hold: 'horn' },
  'Skadi': { f: true, hair: 'black', style: 'braids', head: 'hood', cloak: '#ece8e0', robe: '#3a4a5a', hold: 'bow' },
  'Skírnir': { young: true, hair: 'blond', beard: 'none', head: 'helm', robe: '#4a6a8a', hold: 'sword' },
  'Freyr': { young: true, hair: 'blond', style: 'long', beard: 'short', head: 'garland', robe: '#4a7a2a', cloak: '#b88a3a', hold: 'sword', pets: ['boar'] },
  'Sjöfn': { f: true, young: true, hair: 'brown', style: 'long', head: 'garland', robe: '#b85a7a', hold: 'ring' },
  'Byggvir': { young: true, hair: 'blond', beard: 'short', robe: '#9a8a3a', hold: 'wheat' },
  'Idunn': { f: true, young: true, hair: 'blond', style: 'long', head: 'garland', robe: '#3a8a4a', hold: 'apple' },
  'Heid': { f: true, old: true, hair: 'white', style: 'long', head: 'hood', cloak: '#2a2238', robe: '#3a2a4a', hold: 'staff', eye: 'glow' },
  'Gullveig': { f: true, young: true, hair: 'gold', style: 'long', head: 'flames', robe: '#8a6a1a', hold: 'coins' },
  'Gefjon': { f: true, hair: 'blond', style: 'braids', head: 'diadem', robe: '#6a5a2a', hold: 'earth' },
  'Hnoss': { f: true, young: true, hair: 'blond', style: 'long', head: 'diadem', robe: '#6a2a7a', hold: 'jewel' },
  'Njörd': { hair: 'grey', style: 'long', beard: 'long', robe: '#2a5a6a', cloak: '#c8b890', hold: 'ship' },
  // Jotnar
  'Suttung': { ...GIANT, skin: 'stone', hair: 'black', style: 'long', beard: 'long', robe: '#4a2a2a', hold: 'cup' },
  'Höd': { young: true, hair: 'brown', beard: 'none', robe: '#4a4a4a', cloak: '#2a2a2a', hold: 'spear', eye: 'blind' },
  'Hrungnir': { ...GIANT, skin: 'stone', style: 'none', beard: 'none', head: 'none', robe: '#5a5a5a', hold: 'mountain' },
  'Angrboda': { ...GIANT, f: true, old: true, hair: 'black', style: 'wild', head: 'hood', cloak: '#1a1a22', robe: '#3a2a2a', hold: 'staff', extra: 'wolves' },
  'Thrym': { ...GIANT, hair: 'black', style: 'long', beard: 'long', head: 'crown', robe: '#2a3a4a', hold: 'hammer' },
  'Hyrrokkin': { ...GIANT, f: true, old: true, skin: 'stone', hair: 'white', style: 'wild', head: 'none', robe: '#3a3a2a', hold: 'serpent' },
  'Skrýmir': { ...GIANT, skin: 'warm', hair: 'brown', style: 'wild', beard: 'long', robe: '#5a4a2a', hold: 'none' },
  'Thiazi': { beast: 'eagle' },
  'Geirröd': { ...GIANT, skin: 'ruddy', hair: 'red', style: 'wild', beard: 'long', robe: '#5a2a1a', hold: 'spear' },
  'Útgarda-Loki': { ...GIANT, hair: 'black', style: 'long', beard: 'fork', head: 'crown', robe: '#2a2a4a', cloak: '#5a2a5a', hold: 'eye' },
  'Hel': { f: true, skin: 'pale', hair: 'black', style: 'long', head: 'crown', robe: '#1a1a22', cloak: '#3a3a4a', hold: 'key', extra: 'halfdead' },
  'Gymir': { ...GIANT, old: true, hair: 'white', style: 'long', beard: 'long', head: 'frost', robe: '#3a5a7a', hold: 'frost' },
  'Gerd': { f: true, young: true, skin: 'frost', hair: 'gold', style: 'long', head: 'diadem', robe: '#c8e0f0', cloak: '#f4f0e8', hold: 'jewel' },
  'Fenrir': { beast: 'chainwolf' },
  'Jörmungand': { beast: 'serpent' },
  'Surt': { skin: 'ember', hair: 'black', style: 'none', beard: 'none', head: 'flames', eye: 'glow', robe: '#1a1210', cloak: '#5a1a10', hold: 'sword' },
  // Dvergar
  'Fjalar': { ...DWARF, hair: 'red', beard: 'fork', hold: 'cup' },
  'Galar': { ...DWARF, hair: 'brown', hold: 'harp' },
  'Alvíss': { ...DWARF, old: true, skin: 'pale', hair: 'white', head: 'hood', cloak: '#3a3a5a', hold: 'moon' },
  'Sindri': { ...DWARF, hair: 'black', beard: 'braid', head: 'none', hold: 'hammer' },
  'Brokkr': { ...DWARF, hair: 'brown', hold: 'bellows' },
  'Nýi': { ...DWARF, young: true, hair: 'white', beard: 'short', head: 'hood', cloak: '#2a3a5a', hold: 'moon' },
  'Dvalin': { ...DWARF, old: true, hair: 'grey', head: 'hood', cloak: '#3a3a2a', hold: 'staff' },
  'Eitri': { ...DWARF, hair: 'black', beard: 'braid', head: 'none', hold: 'hammer' },
  'Lit': { ...DWARF, young: true, hair: 'red', beard: 'short', robe: '#6a3a7a', hold: 'jewel' },
  'The Sons of Ivaldi': { ...DWARF, young: true, hair: 'brown', beard: 'short', head: 'helm', hold: 'spear' },
  'Durin': { ...DWARF, old: true, hair: 'white', head: 'crown', robe: '#3a3a5a', extra: undefined, hold: 'staff' },
  'Regin': { ...DWARF, old: true, hair: 'grey', head: 'hood', cloak: '#4a3a2a', hold: 'sword' },
  'Fáfnir': { beast: 'dragon' },
  'Andvari': { ...DWARF, old: true, hair: 'grey', beard: 'fork', head: 'hood', cloak: '#2a4a5a', extra: 'hoard', hold: 'ring', scene: 'sea' },
  'Hreidmar': { ...DWARF, old: true, hair: 'grey', head: 'crown', extra: 'hoard', robe: '#5a2a2a', hold: 'coins' },
  'Mótsognir': { ...DWARF, old: true, hair: 'white', beard: 'braid', head: 'crown', robe: '#2a4a5a', extra: undefined, hold: 'hammer' },
};


// ─── Parts ─────────────────────────────────────────────────────────────────

export const ln = (w = 1.4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

function body(p: Spec): string {
  const robe = p.robe ?? '#5a4a3a';
  const mail = p.mail ?? (!p.f && (p.head === 'helm' || p.hold === 'sword' || p.hold === 'spear'));
  let out = `<path d="M10 152 C12 124 28 108 60 104 C92 108 108 124 110 152Z" fill="${robe}" ${ln()}/>`;
  if (mail) {
    // A byrnie of riveted rings, with a gilt edge.
    out += `<path d="M18 152 C20 128 32 112 60 108 C88 112 100 128 102 152Z" fill="url(#ps-mail)" ${ln(1)}/>
      <path d="M18 152 C20 128 32 112 60 108 C88 112 100 128 102 152" fill="none" stroke="${GOLD}" stroke-width="1.4"/>`;
  } else {
    // Folds of the robe, and the shine of good cloth.
    out += `<path d="M36 152 Q38 132 44 118 M84 152 Q82 132 76 118 M60 152 V124" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.5"/>
      <path d="M30 150 Q32 128 44 114" fill="none" stroke="#fff" stroke-width="2" opacity="0.12"/>`;
  }
  // Belt with a gilt buckle and strap-end.
  out += `<path d="M30 140 Q60 146 90 140 L90 145 Q60 151 30 145Z" fill="#3a2414" ${ln(0.9)}/>
    <rect x="55" y="140" width="10" height="8" rx="1.5" fill="${GOLD}" ${ln(0.8)}/><path d="M57.5 144 H62.5" stroke="${INK}" stroke-width="0.8"/>
    <path d="M64 146 L66 154 L68 146" fill="${GOLD}" ${ln(0.6)}/>`;
  if (p.extra === 'apron') out += `<path d="M42 116 Q60 112 78 116 L82 152 H38Z" fill="#6a4a2a" ${ln(1)}/><path d="M46 124 H74" stroke="${INK}" stroke-width="0.7" opacity="0.6"/>`;
  if (p.cloak) {
    out += `<path d="M10 152 C12 124 28 108 46 104 L40 152Z" fill="${p.cloak}" ${ln()}/>`;
    out += `<path d="M110 152 C108 124 92 108 74 104 L80 152Z" fill="${p.cloak}" ${ln()}/>`;
    // Embroidered edge down the cloak.
    out += `<path d="M44 106 L38 152 M76 106 L82 152" fill="none" stroke="${GOLD}" stroke-width="2.4"/>
      <path d="M44 106 L38 152 M76 106 L82 152" fill="none" stroke="#7a2a1a" stroke-width="0.9" stroke-dasharray="2 2"/>`;
    // A fur collar across the shoulders.
    out += `<path d="M24 116 Q30 104 46 102 Q60 108 74 102 Q90 104 96 116 Q86 110 76 112 Q60 116 44 112 Q34 110 24 116Z" fill="#e8e2d4" ${ln(1)}/>
      ${[30, 38, 50, 70, 82, 90].map((x) => `<path d="M${x} ${110 + (x > 40 && x < 80 ? 1 : 0)} l1 3" stroke="#8a8478" stroke-width="0.8"/>`).join('')}
      ${[34, 46, 74, 86].map((x) => `<path d="M${x} 108 l0.8 2.4 l-1.6 0Z" fill="${INK}"/>`).join('')}`;
    out += `<path d="M44 108 A5 5 0 1 1 40 113" fill="none" stroke="${INK}" stroke-width="3"/><path d="M44 108 A5 5 0 1 1 40 113" fill="none" stroke="${GOLD}" stroke-width="1.8"/>
      <path d="M36 104 L48 118" stroke="${GOLD}" stroke-width="1.4"/>`;
  }
  // Tablet-woven trim along the neck opening.
  out += `<path d="M46 105 Q60 113 74 105" fill="none" stroke="#c8a040" stroke-width="4.5"/>
    <path d="M47 105 L50 108 L53 106 L56 109 L59 107 L62 109 L65 106 L68 108 L71 105" fill="none" stroke="#7a2a1a" stroke-width="1"/>`;
  if (p.race === 'elf') {
    // Vines worked in silver thread climb the robe; a leaf clasp at the throat.
    out += `<path d="M34 152 Q36 134 46 120 M86 152 Q84 134 74 120" fill="none" stroke="#cfeedd" stroke-width="1" opacity="0.6"/>
      ${[[38, 140], [42, 130], [82, 140], [78, 130]].map(([x, y]) => `<path d="M${x} ${y} q${x < 60 ? 4 : -4} -2 ${x < 60 ? 5 : -5} 1 q${x < 60 ? -3 : 3} 2 ${x < 60 ? -5 : 5} -1Z" fill="#9ad8a8" opacity="0.8"/>`).join('')}
      <path d="M55 103 Q60 95 65 103 Q60 109 55 103Z" fill="#cfe8d6" ${ln(0.8)}/><path d="M60 97 V107" stroke="${INK}" stroke-width="0.5"/>`;
  } else if (p.race === 'giant') {
    // A pelt across the shoulders and a necklace of great teeth.
    if (!p.cloak) out += `<path d="M18 122 Q26 104 46 102 Q60 110 74 102 Q94 104 102 122 Q92 114 82 116 Q60 122 38 116 Q28 114 18 122Z" fill="#7a6a58" ${ln(1)}/>
      ${[24, 34, 46, 74, 86, 96].map((x) => `<path d="M${x} ${113 + (Math.abs(x - 60) < 20 ? 2 : 0)} l1.5 4 l1.5 -3.5" fill="none" stroke="#4a3e32" stroke-width="0.9"/>`).join('')}`;
    out += [44, 49, 54.5, 60, 65.5, 71, 76].map((x) => {
      const y = 104 + 8 * (1 - ((x - 60) / 17) ** 2);
      return `<path d="M${x - 1.8} ${y} L${x} ${y + 5.5} L${x + 1.8} ${y}Z" fill="#efe6cf" ${ln(0.6)}/>`;
    }).join('') + `<path d="M43 104 Q60 120 77 104" fill="none" stroke="#3a2414" stroke-width="0.9"/>`;
  }
  // A twisted gold torc at the throat, with beast-head terminals.
  if (!p.f && (p.race ?? 'man') !== 'elf' && p.race !== 'giant') out += `<path d="M50 101 Q60 110 70 101" fill="none" stroke="${INK}" stroke-width="4"/><path d="M50 101 Q60 110 70 101" fill="none" stroke="${GOLD}" stroke-width="2.6"/>
    <path d="M50 101 Q60 110 70 101" fill="none" stroke="#8a6a1a" stroke-width="2.6" stroke-dasharray="1 1.6"/>
    <circle cx="50" cy="101" r="1.8" fill="${GOLD}" ${ln(0.6)}/><circle cx="70" cy="101" r="1.8" fill="${GOLD}" ${ln(0.6)}/>`;
  // Hem of the robe, worked with a running interlace.
  out += `<path d="M14 150 Q60 142 106 150" fill="none" stroke="${GOLD}" stroke-width="3"/>
    <path d="M14 150 Q60 142 106 150" fill="none" stroke="#7a2a1a" stroke-width="1" stroke-dasharray="3 1.5"/>`;
  if (p.f) {
    // Apron dress held by two oval brooches, with a string of beads between them.
    out += `<path d="M44 114 L40 152 M76 114 L80 152" stroke="${INK}" stroke-width="0.8" opacity="0.6"/>
      <path d="M45 117 Q60 130 75 117" fill="none" stroke="#3a6ab0" stroke-width="2" stroke-dasharray="0.1 3.2" stroke-linecap="round"/>
      <path d="M45 117 Q60 124 75 117" fill="none" stroke="#e8c060" stroke-width="2" stroke-dasharray="0.1 3" stroke-linecap="round"/>
      ${[45, 75].map((x) => `<ellipse cx="${x}" cy="116" rx="5" ry="3.6" fill="${GOLD}" ${ln(0.9)}/><ellipse cx="${x}" cy="116" rx="2.4" ry="1.6" fill="none" stroke="${INK}" stroke-width="0.6"/>`).join('')}`;
  }
  return out;
}

function backHair(p: Spec, hair: string): string {
  if (p.style === 'long' || p.style === 'wild')
    return `<path d="M39 64 Q36 96 32 120 L50 112 L60 98 L70 112 L88 120 Q84 96 81 64Z" fill="${hair}" ${ln(1.1)}/>`
      + (p.style === 'wild' ? `<path d="M34 80 L26 86 L34 92 M86 80 L94 86 L86 92 M32 104 L24 112 M88 104 L96 112" stroke="${hair}" stroke-width="4" stroke-linecap="round"/>` : '');
  if (p.style === 'braids')
    return [42, 78].map((x) => `<g>${[0, 1, 2, 3, 4].map((k) => `<ellipse cx="${x + (x < 60 ? -2 : 2) * (k / 4)}" cy="${86 + k * 8}" rx="4.2" ry="5" fill="${hair}" ${ln(0.8)}/>`).join('')}
      <path d="M${x - 2} 126 L${x} 132 L${x + 2} 126" fill="${hair}" ${ln(0.8)}/></g>`).join('');
  return '';
}

/** A woman neither old nor of the giants: drawn with a finer face. */
const fair = (p: Spec): boolean => !!p.f && !p.old && p.race !== 'giant' && p.skin !== 'stone';

function face(p: Spec, skin: string, hairCol: string): string {
  const race = p.race ?? 'man';
  let out = '';
  // Ears: long and swept back for elves, heavy lobes hung with gold for giants.
  for (const d of [1, -1]) {
    if (race === 'elf') out += `<path d="M${60 - d * 15} 63 Q${60 - d * 25} 58 ${60 - d * 34} 40 Q${60 - d * 30} 58 ${60 - d * 15} 77Z" fill="${skin}" ${ln(1)}/>
      <path d="M${60 - d * 17} 66 Q${60 - d * 24} 60 ${60 - d * 30} 48" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.5"/>
      <circle cx="${60 - d * 21}" cy="61" r="1.3" fill="#d8e4e8" ${ln(0.5)}/>`;
    if (race === 'giant') out += `<path d="M${60 - d * 18} 65 Q${60 - d * 30} 58 ${60 - d * 29} 74 Q${60 - d * 26} 82 ${60 - d * 18} 79Z" fill="${skin}" ${ln(1)}/>
      <circle cx="${60 - d * 25}" cy="81" r="2.6" fill="none" stroke="${GOLD}" stroke-width="1.4"/>`;
  }
  out += race === 'giant'
    ? `<rect x="50" y="86" width="20" height="20" fill="${skin}" ${ln(1)}/>`
    : `<rect x="53" y="86" width="14" height="20" fill="${skin}" ${ln(1)}/>`;
  // The head: a long fine oval for elves, a broad square jaw for giants, round and full for dwarves.
  if (race === 'giant') out += `<path d="M42 60 Q43 46 60 46 Q77 46 78 60 L81 80 Q78 94 60 96 Q42 94 39 80Z" fill="${skin}" ${ln()}/>`;
  else if (race === 'elf') out += `<path d="M43.5 66 Q43 48 60 47.5 Q77 48 76.5 66 Q76 84 60 93 Q44 84 43.5 66Z" fill="${skin}" ${ln()}/>`;
  else if (race === 'dwarf') out += `<ellipse cx="60" cy="71" rx="18.5" ry="19.5" fill="${skin}" ${ln()}/>`;
  else if (fair(p)) out += `<path d="M43.6 66 Q43 48.5 60 48 Q77 48.5 76.4 66 Q75.6 80 66.5 87.6 Q60 92.6 53.5 87.6 Q44.4 80 43.6 66Z" fill="${skin}" ${ln()}/>`;
  else out += `<ellipse cx="60" cy="70" rx="17" ry="21" fill="${skin}" ${ln()}/>`;
  if (p.extra === 'halfdead')
    out += `<path d="M60 47 Q78 47 79 62 L81 80 Q78 94 60 96Z" fill="#4a5662" opacity="0.9"/><path d="M63 64 Q66 68 63 72 M64 80 L70 82" stroke="#cfd6dc" stroke-width="0.8" fill="none"/>`;
  const pupil = p.eye === 'glow' ? '#ffb030' : INK;
  const iris = p.eye === 'glow' ? pupil : race === 'elf' ? '#3aa88a' : p.f ? '#3a7a9a' : '#4a6a8a';
  if (p.eye === 'blind') {
    out += `<path d="M42 64 Q60 60 78 64 L78 73 Q60 70 42 73Z" fill="#e8e0d0" ${ln(1)}/>`;
  } else {
    for (const x of [53, 67]) {
      let eye = `<path d="M${x - 4.5} 70.5 Q${x} 66 ${x + 4.5} 70 Q${x} 73.5 ${x - 4.5} 70.5Z" fill="#fbf6ea" ${ln(0.9)}/>`;
      eye += `<circle cx="${x}" cy="70" r="2.1" fill="${iris}"/><circle cx="${x}" cy="70" r="1" fill="${pupil}"/><circle cx="${x + 0.8}" cy="69.2" r="0.55" fill="#fff"/>`;
      // A heavy upper lid gives the stare of a carved god.
      eye += `<path d="M${x - 4.8} 70.2 Q${x} 65.4 ${x + 4.8} 69.8" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`;
      if (fair(p)) {
        // Long lashes, and a breath of colour on the lid.
        const o = x < 60 ? -1 : 1;
        eye += `<path d="M${x - 4.6} 68.6 Q${x} 63.2 ${x + 4.6} 68.4 Q${x} 65.2 ${x - 4.6} 68.6Z" fill="${p.robe ?? '#7a5a6a'}" opacity="0.45"/>
          <path d="M${x + o * 4.6} 69.8 l${o * 2.6} -2 M${x + o * 3.2} 67.9 l${o * 1.9} -2.2 M${x + o * 1.2} 67 l${o * 0.9} -2.2" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/>`;
      }
      if (p.eye === 'glow') eye += `<circle cx="${x}" cy="70" r="3.5" fill="#ffb030" opacity="0.35"/>`;
      // Elves' eyes tilt up at the outer corners; giants' and dwarves' sit small and deep.
      if (race === 'elf') eye = `<g transform="rotate(${x < 60 ? 13 : -13} ${x} 70)">${eye}</g>`;
      if (race === 'giant' || race === 'dwarf')
        eye = `<ellipse cx="${x}" cy="70.5" rx="6.2" ry="4.6" fill="${INK}" opacity="0.22"/><g transform="translate(${x} 71) scale(0.78) translate(${-x} -70)">${eye}</g>`;
      out += eye;
    }
    if (p.eye === 'patch')
      out += `<ellipse cx="53" cy="70" rx="5.5" ry="4.5" fill="${INK}"/><path d="M42 62 L78 66" stroke="${INK}" stroke-width="1.4"/>`;
  }
  const brow = p.old ? HAIR.white : INK;
  if (fair(p)) {
    out += `<path d="M46.6 63.6 Q52 58.8 57.4 62.2 M62.6 62.2 Q68 58.8 73.4 63.6" fill="none" stroke="${hairCol}" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M46.6 63.6 Q52 58.8 57.4 62.2 M62.6 62.2 Q68 58.8 73.4 63.6" fill="none" stroke="${INK}" stroke-width="0.7" opacity="0.7" stroke-linecap="round"/>`;
  } else if (race === 'elf') {
    out += `<path d="M45.5 61 Q52 61.6 58 64.6 M62 64.6 Q68 61.6 74.5 61" fill="none" stroke="${brow}" stroke-width="1.3" stroke-linecap="round"/>`;
  } else if (race === 'giant') {
    // A jutting brow ridge, scowling.
    out += `<path d="M43 66 Q51 57 60 63 Q69 57 77 66 Q69 61 60 66.5 Q51 61 43 66Z" fill="${INK}" opacity="0.45"/>
      <path d="M45 63 Q52 61.5 59 66.5 M61 66.5 Q68 61.5 75 63" fill="none" stroke="${p.old ? HAIR.white : hairCol}" stroke-width="3.4" stroke-linecap="round"/>`;
  } else if (race === 'dwarf') {
    // Great bushy brows that stick out past the face.
    const bc = p.old ? HAIR.white : hairCol;
    out += `<path d="M44 63.5 Q51 58.5 58.5 63.5 M61.5 63.5 Q69 58.5 76 63.5" fill="none" stroke="${bc}" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M44 63.5 Q51 58.5 58.5 63.5 M61.5 63.5 Q69 58.5 76 63.5" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.5" stroke-dasharray="1 1.5"/>
      <path d="M44 63 L40 60 M76 63 L80 60" stroke="${bc}" stroke-width="2.2" stroke-linecap="round"/>`;
  } else {
    out += `<path d="M47.5 65 Q53 61.5 58 64.5 M62 64.5 Q67 61.5 72.5 65" fill="none" stroke="${brow}" stroke-width="${p.old ? 2.4 : 1.9}" stroke-linecap="round"/>`;
  }
  // Noses: fine for elves, great and crooked for giants, a round red knob for dwarves.
  if (race === 'giant') out += `<path d="M58 68 Q52.5 79 55.5 82.5 Q60 85 65.5 81.5 Q66 76 62 68Z" fill="${skin}" ${ln(1)}/><path d="M57 81.5 Q58.5 80.5 59.5 82 M61.5 82 Q62.5 80.5 64 81.5" fill="none" stroke="${INK}" stroke-width="0.8"/>`;
  else if (fair(p)) out += `<path d="M59.4 76.6 Q60.4 78.2 61.8 77" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linecap="round"/>`;
  else if (race === 'dwarf') out += `<path d="M58 69 Q55.5 77 56.5 80 L63.5 80 Q64.5 77 62 69Z" fill="${skin}" ${ln(0.9)}/><circle cx="60" cy="80.5" r="4.4" fill="#d98a72" ${ln(0.9)}/><circle cx="58.6" cy="79.2" r="1.1" fill="#fff" opacity="0.45"/>`;
  else if (race === 'elf') out += `<path d="M60 70 Q59 77 60.4 78.4 Q61.6 78.7 62.4 78" fill="none" stroke="${INK}" stroke-width="0.8" stroke-linecap="round"/>`;
  else out += `<path d="M60 70 Q58.4 77 60.4 78.6 Q62 79 63 78" fill="none" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/>`;
  // Shadow down one side of the face and under the cheekbones.
  out += `<path d="M66 52 Q78 58 77 72 Q76 86 64 91 Q72 80 72 70 Q72 60 66 52Z" fill="${INK}" opacity="0.12"/>`;
  if (race === 'giant') {
    // A wide mouth with tusks thrust up from the lower jaw.
    const h = p.f || p.young ? 3.5 : 6.5;
    out += `<path d="M52 88 Q60 90.5 68 88" fill="none" stroke="#5a2a22" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M53 89 L54.6 ${89 - h} L56.6 89.4Z M63.4 89.4 L65.4 ${89 - h} L67 89Z" fill="#f4ecd8" ${ln(0.7)}/>
      <path d="M68 73 L73 79 M70 72.5 L71 74" stroke="#6a2a2a" stroke-width="0.9" opacity="0.7"/>`;
  } else if (fair(p)) {
    // Full lips, and warmth in the cheeks.
    const pale = p.skin === 'pale' || p.skin === 'frost', lips = pale ? '#a84a62' : '#c2444a';
    out += `<ellipse cx="49.4" cy="77.6" rx="4" ry="2.6" fill="#e0685a" opacity="${pale ? 0.18 : 0.3}"/><ellipse cx="70.6" cy="77.6" rx="4" ry="2.6" fill="#e0685a" opacity="${pale ? 0.18 : 0.3}"/>
      <path d="M55.4 82.6 Q58 80.6 60 81.8 Q62 80.6 64.6 82.6 Q60 87.4 55.4 82.6Z" fill="${lips}" ${ln(0.5)}/><path d="M55.4 82.6 Q60 83.8 64.6 82.6" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.7"/>
      <path d="M58.6 85 Q60 85.6 61.4 85" stroke="#fff" stroke-width="0.7" opacity="0.5" fill="none"/>`;
  } else {
    out += `<path d="M56 84.5 Q60 ${p.f ? 87 : 86} 64 84.5" fill="none" stroke="${p.f ? '#b03a3a' : '#7a3a2a'}" stroke-width="${p.f ? 1.6 : 1.1}" stroke-linecap="round"/>`;
  }
  if (race === 'elf') {
    // Faint glowing marks of the old forest on brow and cheekbones.
    out += `<path d="M46.5 77 Q49 73.5 52 76.5 M73.5 77 Q71 73.5 68 76.5 M60 53.5 L58.3 57 L60 60.5 L61.7 57Z" fill="none" stroke="#5fe0a8" stroke-width="0.9" opacity="0.9"/>
      <circle cx="60" cy="57" r="4" fill="#5fe0a8" opacity="0.15"/>`;
  }
  if (p.old) out += `<path d="M52 57 Q60 55 68 57 M53 60.5 Q60 59 67 60.5 M47 75 Q49 77 51 76 M69 76 Q71 77 73 75" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.5"/>`;
  if (p.skin === 'ember') out += `<path d="M48 60 L54 66 L50 74 M72 58 L66 66 L71 76 M58 88 L61 82 L64 88" fill="none" stroke="#ff7a2a" stroke-width="1" opacity="0.9"/>`;
  return out;
}

function frontHair(p: Spec, hair: string): string {
  if (p.style === 'none') return '';
  if (p.head === 'hood' || p.head === 'veil' || p.head === 'hat' || p.head === 'helm' || p.head === 'wing' || p.head === 'cap') {
    // Only a little hair shows under the headgear.
    return `<path d="M43 64 Q44 56 50 54 M77 64 Q76 56 70 54" fill="none" stroke="${hair}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  if (fair(p)) {
    // Parted in the middle, with waves falling past the cheeks and light on the strands.
    const loose = p.style === 'long' || p.style === 'wild';
    const side = (d: 1 | -1) => { const X = (n: number) => 60 + d * n; return loose
      ? `<path d="M60 47 Q${X(-16)} 45 ${X(-19)} 64 Q${X(-23)} 78 ${X(-18)} 90 Q${X(-24)} 102 ${X(-19)} 118 Q${X(-13)} 108 ${X(-15)} 97 Q${X(-11)} 86 ${X(-16)} 74 Q${X(-15)} 59 60 53Z" fill="${hair}" ${ln(1)}/>
        <path d="M${X(-4)} 49 Q${X(-16)} 51 ${X(-17.6)} 66 Q${X(-21)} 79 ${X(-16.6)} 90 Q${X(-20)} 101 ${X(-18)} 110 M${X(-9)} 51 Q${X(-15)} 56 ${X(-16)} 66" fill="none" stroke="#fff" stroke-width="0.9" opacity="0.35" stroke-linecap="round"/>`
      : `<path d="M60 47 Q${X(-17)} 45 ${X(-18.4)} 68 Q${X(-14)} 58 60 53Z" fill="${hair}" ${ln(1)}/><path d="M${X(-4)} 49 Q${X(-14)} 51 ${X(-16.4)} 61" fill="none" stroke="#fff" stroke-width="0.9" opacity="0.35" stroke-linecap="round"/>`; };
    return side(1) + side(-1);
  }
  return `<path d="M43 68 Q41 46 60 45 Q79 46 77 68 Q73 56 64 55 Q60 59 54 55 Q46 57 43 68Z" fill="${hair}" ${ln(1.1)}/>`;
}

function beard(p: Spec, hair: string): string {
  const b = p.beard ?? (p.f || p.young ? 'none' : 'short');
  if (b === 'none' || p.f) return '';
  if (p.race === 'dwarf') return dwarfBeard(b, hair);
  const mo = `<path d="M46 87 Q50 80 60 81 Q70 80 74 87 Q68 84 60 84.5 Q52 84 46 87Z" fill="${hair}" ${ln(0.8)}/>`;
  const shapes: Record<string, string> = {
    short: 'M44 76 Q46 95 60 97 Q74 95 76 76 Q72 87 60 88 Q48 87 44 76Z',
    long: 'M43 74 Q43 102 60 120 Q77 102 77 74 Q72 88 60 89 Q48 88 43 74Z',
    braid: 'M43 74 Q44 98 54 106 L56 124 L60 130 L64 124 L66 106 Q76 98 77 74 Q72 88 60 89 Q48 88 43 74Z',
    fork: 'M43 74 Q44 100 52 116 L56 104 L60 110 L64 104 L68 116 Q76 100 77 74 Q72 88 60 89 Q48 88 43 74Z',
  };
  let out = `<path d="${shapes[b]}" fill="${hair}" ${ln(1.1)}/>`;
  // Strands.
  out += `<path d="M52 92 Q54 100 56 106 M60 92 V110 M68 92 Q66 100 64 106" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.35"/>`;
  if (b === 'braid') out += `<path d="M55 110 H65 M55.5 116 H64.5 M56.5 122 H63.5" stroke="${GOLD}" stroke-width="1.6"/>`;
  return out + mo;
}

/** A dwarf's beard is his pride: down to the belt, braided, and ringed with gold. */
function dwarfBeard(b: string, hair: string): string {
  const shapes: Record<string, string> = {
    short: 'M40 72 Q38 104 60 122 Q82 104 80 72 Q73 89 60 90 Q47 89 40 72Z',
    long: 'M40 72 Q35 112 46 148 L53 138 L60 154 L67 138 L74 148 Q85 112 80 72 Q73 89 60 90 Q47 89 40 72Z',
    braid: 'M40 72 Q37 104 47 120 L60 126 L73 120 Q83 104 80 72 Q73 89 60 90 Q47 89 40 72Z',
    fork: 'M40 72 Q37 112 49 150 L55 124 L60 132 L65 124 L71 150 Q83 112 80 72 Q73 89 60 90 Q47 89 40 72Z',
  };
  let out = `<path d="${shapes[b] ?? shapes.long}" fill="${hair}" ${ln(1.1)}/>`;
  if (b === 'braid') {
    // Two thick plaits hang from the beard.
    for (const x of [51, 69]) {
      out += [0, 1, 2, 3].map((k) => `<ellipse cx="${x + (x < 60 ? -1 : 1) * k}" cy="${124 + k * 7}" rx="4.6" ry="4.4" fill="${hair}" ${ln(0.8)}/>`).join('');
      out += `<rect x="${x - 4 + (x < 60 ? -3 : 3)}" y="148" width="8" height="3.4" rx="1" fill="${GOLD}" ${ln(0.6)}/>`;
    }
  }
  // Strands, and gold rings threaded into the beard.
  out += `<path d="M48 94 Q49 112 52 128 M54 94 Q55 114 56 134 M60 94 V138 M66 94 Q65 114 64 134 M72 94 Q71 112 68 128" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.35"/>
    <rect x="52.5" y="110" width="5" height="3.2" rx="1" fill="${GOLD}" ${ln(0.6)}/><rect x="62.5" y="110" width="5" height="3.2" rx="1" fill="${GOLD}" ${ln(0.6)}/>`;
  // A great moustache over all.
  out += `<path d="M42 89 Q48 79 60 81.5 Q72 79 78 89 Q74 93 70 90 Q66 86 60 86.5 Q54 86 50 90 Q46 93 42 89Z" fill="${hair}" ${ln(0.9)}/>`;
  return out;
}

/** Drawings a modification adds: whole beasts by name, and headgear by name (given the cloak's colour). */
const BEASTS: Record<string, () => string> = moddable('beastArt', {});
const HEADGEAR: Record<string, (cloak: string) => string> = moddable('headgearArt', {});

function headgear(p: Spec): string {
  if (p.head && HEADGEAR[p.head]) return HEADGEAR[p.head](p.cloak ?? '#4a3a5a');
  const cloak = p.cloak ?? '#4a3a2a';
  switch (p.head) {
    case 'helm':
    case 'wing':
      // A rounded iron cap with a spectacle guard around the eyes.
      return `<path d="M41 64 Q41 40 60 38 Q79 40 79 64Z" fill="#8a929c" ${ln()}/>
        <path d="M60 38 V64 M42 52 H78" stroke="${INK}" stroke-width="1" opacity="0.7"/>
        <path d="M60 39 Q68 42 72 52" fill="none" stroke="#e8ecf0" stroke-width="1.6" opacity="0.5"/>
        <rect x="41" y="60" width="38" height="5" fill="#6a727c" ${ln(1)}/>
        <path d="M47 65 Q47 74 53 75 Q58 75 59 70 L60 78 L61 70 Q62 75 67 75 Q73 74 73 65" fill="none" stroke="${INK}" stroke-width="3.4"/>
        <path d="M47 65 Q47 74 53 75 Q58 75 59 70 L60 78 L61 70 Q62 75 67 75 Q73 74 73 65" fill="none" stroke="#9aa2ac" stroke-width="2"/>`;
    case 'crown':
      // A plain gold circlet with knobs, as on carved kings' heads.
      return `<path d="M42 60 Q60 52 78 60 L78 54 Q60 46 42 54Z" fill="${GOLD}" ${ln(1)}/>
        ${[46, 53, 60, 67, 74].map((x) => `<circle cx="${x}" cy="${51 - (x === 60 ? 1.5 : 0)}" r="1.8" fill="${GOLD}" ${ln(0.6)}/>`).join('')}
        <path d="M44 57 L76 57" stroke="#7a2a1a" stroke-width="0.8" stroke-dasharray="2 2"/>`;
    case 'frost':
      return `<path d="M42 60 L44 40 L49 54 L53 34 L58 52 L62 30 L66 52 L70 36 L73 54 L77 42 L78 60Z" fill="#dff2fa" ${ln(1)}/>`;
    case 'diadem':
      return `<path d="M43 59 Q60 52 77 59" fill="none" stroke="${GOLD}" stroke-width="3"/><circle cx="60" cy="55" r="2.6" fill="#3a8ac0" ${ln(0.8)}/>`;
    case 'garland':
      return Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.1 + (i / 8) * 0.8);
        const x = 60 - Math.cos(a) * 19, y = 62 - Math.sin(a) * 13;
        const c = ['#e8d07a', '#f4f0e8', '#d86a8a'][i % 3];
        return `<circle cx="${x}" cy="${y}" r="3" fill="${c}" ${ln(0.7)}/><path d="M${x + 2} ${y + 2} l3 1" stroke="#4a7a3a" stroke-width="1.4"/>`;
      }).join('');
    case 'hood':
      return `<path d="M34 104 Q32 62 42 46 Q60 30 78 46 Q88 62 86 104 Q78 78 76 62 Q60 50 44 62 Q42 78 34 104Z" fill="${cloak}" ${ln()}/>`;
    case 'veil':
      // A married woman's kerchief, tied at the nape; hair shows at the brow.
      return `<path d="M42 62 Q40 42 60 40 Q80 42 78 62 Q72 54 60 53 Q48 54 42 62Z" fill="${cloak}" ${ln()}/>
        <path d="M43 59 Q60 50 77 59" fill="none" stroke="#a8432a" stroke-width="2" stroke-dasharray="3 2"/>
        <path d="M78 58 Q86 64 84 74 Q82 66 77 64" fill="${cloak}" ${ln(0.9)}/>`;
    case 'cap':
      return `<path d="M41 62 Q44 34 66 18 Q62 36 79 62Z" fill="#a03a2a" ${ln()}/><path d="M41 62 Q60 56 79 62 L79 66 Q60 60 41 66Z" fill="#c8b890" ${ln(1)}/>`;
    case 'hat':
      return `<ellipse cx="60" cy="56" rx="31" ry="7" fill="#3a3a44" ${ln()}/><path d="M44 56 Q44 34 60 32 Q76 34 76 56Z" fill="#3a3a44" ${ln()}/>
        <path d="M44 52 Q60 48 76 52" stroke="#6a6a78" stroke-width="2" fill="none"/>`;
    case 'horns':
      return [1, -1].map((d) => `<path d="M${60 - d * 15} 54 Q${60 - d * 32} 50 ${60 - d * 34} 30 Q${60 - d * 28} 42 ${60 - d * 12} 47Z" fill="#e8dcc0" ${ln(1.1)}/>
        <path d="M${60 - d * 22} 51 l${-d * 2} -4 M${60 - d * 28} 46 l${-d * 2} -4" stroke="${INK}" stroke-width="0.7"/>`).join('');
    case 'flames':
      return `<path d="M42 64 Q36 46 44 32 Q46 44 50 44 Q48 28 58 18 Q58 34 62 36 Q66 24 74 20 Q70 36 74 42 Q80 34 82 40 Q82 54 78 64 Q70 52 60 52 Q50 52 42 64Z" fill="#ff8a2a" ${ln(1)}/>
        <path d="M48 58 Q46 48 52 40 Q54 50 58 48 Q60 38 66 32 Q66 44 70 48 Q74 44 74 52 Q66 50 60 50 Q52 50 48 58Z" fill="#ffd34d"/>`;
    case 'dhelm':
      // A dwarf-forged iron helm: tall, ridged, a broad gilt band cut with runes, and a nasal.
      return `<path d="M40 64 Q38 40 60 30 Q82 40 80 64Z" fill="#6e7680" ${ln()}/>
        <path d="M60 30 V58" stroke="${INK}" stroke-width="2.4"/><path d="M60 30 V58" stroke="#a8b0ba" stroke-width="1"/>
        <path d="M52 34 Q46 44 45 56" fill="none" stroke="#e8ecf0" stroke-width="1.6" opacity="0.45"/>
        <path d="M39 57 Q60 52 81 57 L81 65 Q60 60 39 65Z" fill="${GOLD}" ${ln(0.9)}/>
        <path d="M45 58.5 l1 3.5 l1 -3.5 M51 57.5 v4 M50 59 h2 M56 57 l2 4 M63 57 v4 l2 -2 M69 57.5 l-1.5 4 M68 59.5 h2 M74 58.5 v3.5" fill="none" stroke="#6a3a10" stroke-width="0.8"/>
        <path d="M57.5 62 L57.5 79 Q60 81 62.5 79 L62.5 62Z" fill="#8a929c" ${ln(0.9)}/>
        ${[42, 78].map((x) => `<circle cx="${x}" cy="61" r="1.1" fill="#d0d6dc" ${ln(0.4)}/>`).join('')}`;
    case 'leafhelm':
      // A tall elven helm of pale bright metal with a leaf crest.
      return `<path d="M60 36 Q50 22 60 4 Q70 22 60 36Z" fill="#7fbf8a" ${ln(1)}/><path d="M60 34 V10 M60 18 l-4 -4 M60 24 l4 -4" stroke="${INK}" stroke-width="0.6" opacity="0.6"/>
        <path d="M42 64 Q40 44 60 34 Q80 44 78 64Z" fill="#cfd8d2" ${ln()}/>
        <path d="M46 56 Q50 42 60 38" fill="none" stroke="#fff" stroke-width="1.6" opacity="0.6"/>
        <path d="M42 62 Q60 56 78 62" fill="none" stroke="${GOLD}" stroke-width="2.2"/>
        <path d="M42 62 Q40 72 46 80 L46 66Z M78 62 Q80 72 74 80 L74 66Z" fill="#cfd8d2" ${ln(0.9)}/>`;
    case 'leaves':
      // A thin silver circlet set with leaves, the crown of the elf-lords.
      return `<path d="M43 58 Q60 51 77 58" fill="none" stroke="#dfe8ec" stroke-width="1.6"/>
        ${[46, 52, 60, 68, 74].map((x, i) => {
          const y = 57.5 - Math.sin(((x - 43) / 34) * Math.PI) * 4;
          return `<path d="M${x} ${y} q${i === 2 ? 0 : x < 60 ? -2 : 2} -6 0 -8 q2 2 0 8Z" fill="${i === 2 ? '#e8f0a0' : '#8fd09a'}" ${ln(0.6)}/>`;
        }).join('')}
        <circle cx="60" cy="53.2" r="1.6" fill="#9ef0d0" ${ln(0.5)}/>`;
    default: return '';
  }
}

function held(p: Spec, skin: string): string {
  if (!p.hold || p.hold === 'none') return '';
  const shape = EMBLEMS[p.hold] ?? EMBLEMS.staff;
  const hand = p.extra === 'stump'
    ? `<rect x="22" y="124" width="12" height="9" rx="3" fill="#e8e0d0" ${ln(1)}/>`
    : '';
  const holder = `<path d="M83 124 Q84 120 90 121 Q97 121 97.5 127 Q97 134 90 134.5 Q84 134 83 129Z" fill="${skin}" ${ln(1)}/>
    <path d="M85 125 Q89 124 92 126 M85 128.5 Q89 127.5 92 129.5 M85.5 132 Q89 131 92 132.5" fill="none" stroke="${INK}" stroke-width="0.7"/>`;
  const item = `<circle cx="84" cy="98" r="22" fill="url(#__ID__-glow)"/><g transform="translate(60 76) scale(1.0)" color="${GOLD}">
    <g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${shape.replace(/fill="currentColor"/g, `fill="${INK}"`)}</g>
    <g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${shape}</g>
    <g fill="none" stroke="#fff8d0" stroke-width="0.8" stroke-linecap="round" opacity="0.8" transform="translate(-0.8 -0.8)">${shape.replace(/fill="currentColor"/g, 'fill="none"')}</g></g>
    <path d="M82 120 Q90 116 98 120" fill="none" stroke="${GOLD}" stroke-width="2.4"/><path d="M82 123 Q90 119 98 123" fill="none" stroke="${GOLD}" stroke-width="1.6"/>`;
  return item + holder + hand;
}

function extras(p: Spec): string {
  switch (p.extra) {
    case 'ravens':
      return [[20, 46, 1], [100, 46, -1]].map(([x, y, d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)">
        <path d="M-9 2 Q-4 -8 4 -4 Q10 -10 12 -6 L8 -2 Q12 4 4 6 Q-2 10 -9 2Z" fill="#14141a" ${ln(0.6)}/><circle cx="6" cy="-4" r="0.9" fill="#ffd34d"/></g>`).join('');
    case 'cats':
      return [[22, 138], [98, 138]].map(([x, y]) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="4" rx="9" ry="6" fill="#8a8a92" ${ln(0.8)}/>
        <circle cx="0" cy="-5" r="6" fill="#8a8a92" ${ln(0.8)}/><path d="M-5 -9 L-4 -15 L-1 -10 M5 -9 L4 -15 L1 -10" fill="#8a8a92" ${ln(0.8)}/>
        <circle cx="-2.2" cy="-5" r="1" fill="#e8d060"/><circle cx="2.2" cy="-5" r="1" fill="#e8d060"/></g>`).join('');
    case 'wolves':
      return [[20, 136, 1], [100, 136, -1]].map(([x, y, d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)">
        <path d="M-10 8 L-8 -6 L-4 -2 L2 -2 L6 -6 L8 4 L14 8 L4 12 Z" fill="#4a4a52" ${ln(0.8)}/><circle cx="3" cy="2" r="1" fill="#ffb030"/></g>`).join('');
    case 'hoard':
      return `<g>${[[24, 144], [32, 140], [28, 134], [92, 144], [100, 140], [96, 134]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.6" fill="${GOLD}" ${ln(0.7)}/>`).join('')}</g>`;
    default: return '';
  }
}


// ─── Realms ────────────────────────────────────────────────────────────────

/** Sky colours (top, bottom) and the light the realm casts on the god. */
const SKY: Record<Scene, [string, string, string]> = {
  storm: ['#141c2a', '#3a4a66', '#bfe0ff'], sea: ['#0e2a3a', '#2a6a80', '#9fe0e8'], night: ['#0a0e1c', '#28304e', '#c8d0ff'],
  sun: ['#7a4a14', '#e8b04a', '#fff0a0'], grove: ['#173018', '#4a7a3a', '#e8f0a0'], snow: ['#4a5a6c', '#b8c8d4', '#ffffff'],
  forge: ['#1e0c06', '#7a2e0c', '#ffb050'], cave: ['#0e0e14', '#2a2a3c', '#a0e8ff'], fire: ['#1e0604', '#a8300a', '#ffc040'],
  hel: ['#0c1014', '#36404a', '#a8f0c8'], bifrost: ['#14203e', '#4a6a9a', '#ffffff'], war: ['#2a1210', '#8a4a2a', '#ffd090'],
  ice: ['#0e1a2a', '#4a6a8a', '#c8f0ff'], runes: ['#140e24', '#3a2a5a', '#d8b8ff'], meadow: ['#24361a', '#7a9a4a', '#fff8c0'],
};

function scene(sc: Scene, id: string): string {
  const [top, bot] = SKY[sc];
  let out = `<rect x="20" y="10" width="80" height="150" fill="url(#${id}-sky)"/>`;
  const rnd = (k: number) => (Math.sin(k * 127.1 + sc.length * 311.7) * 43758.5453) % 1;
  const r = (k: number) => Math.abs(rnd(k));
  switch (sc) {
    case 'storm':
      out += `<path d="M18 40 Q26 26 40 32 Q46 20 62 26 Q74 16 86 28 Q100 26 102 42 Q90 50 60 46 Q30 52 18 40Z" fill="#232c3c" opacity="0.95"/>
        <path d="M18 52 Q30 44 44 50 Q58 42 72 50 Q88 44 102 54 L102 60 Q60 56 18 62Z" fill="#2c3648" opacity="0.8"/>
        <path d="M34 40 L28 58 L34 57 L26 80 L40 54 L34 55 L40 40Z" fill="#fff8c8" stroke="#bfe0ff" stroke-width="1"/>
        <path d="M88 44 L92 58 L87 58 L94 74" fill="none" stroke="#e8f4ff" stroke-width="1.6"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => `<path d="M${24 + r(k) * 72} ${60 + r(k + 20) * 50} l-2 6" stroke="#9ab4d4" stroke-width="0.8" opacity="0.6"/>`).join('')}`;
      break;
    case 'sea':
      out += `<circle cx="84" cy="34" r="7" fill="#e8f4f0" opacity="0.7"/>
        ${[0, 1, 2, 3, 4].map((k) => `<path d="M18 ${70 + k * 14} q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="${k % 2 ? '#7ac0d0' : '#c8ecf0'}" stroke-width="${2 - k * 0.2}" opacity="0.8"/>`).join('')}
        <path d="M24 66 Q30 58 36 64 Q32 66 30 70Z M86 60 Q92 52 98 58 Q94 60 92 64Z" fill="#e8f8f8" opacity="0.8"/>`;
      break;
    case 'night':
      out += [...Array(22)].map((_, k) => `<circle cx="${22 + r(k) * 76}" cy="${14 + r(k + 40) * 70}" r="${0.4 + r(k + 80) * 1.1}" fill="#fff" opacity="${0.5 + r(k + 9) * 0.5}"/>`).join('')
        + `<path d="M60 160 V120 M60 128 Q40 110 26 108 M60 124 Q80 104 96 104 M40 112 Q30 96 22 94 M80 106 Q90 90 100 88 M28 108 Q22 104 20 100 M96 104 Q100 100 102 96" fill="none" stroke="#5a6a8a" stroke-width="2.5" opacity="0.55"/>
        <path d="M30 22 A9 9 0 1 0 38 36 A7 7 0 1 1 30 22Z" fill="#f0ecd8" opacity="0.9"/>`;
      break;
    case 'sun':
      out += `<g opacity="0.6">${[...Array(16)].map((_, k) => { const a = (k / 16) * Math.PI * 2; return `<path d="M30 30 L${30 + Math.cos(a) * 90} ${30 + Math.sin(a) * 90} L${30 + Math.cos(a + 0.1) * 90} ${30 + Math.sin(a + 0.1) * 90}Z" fill="#fff0a0"/>`; }).join('')}</g>
        <circle cx="30" cy="30" r="12" fill="#fff4c0"/><circle cx="30" cy="30" r="8" fill="#ffe070"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<path d="M${24 + k * 9} 160 Q${23 + k * 9} 124 ${26 + k * 9} 112" fill="none" stroke="#c89a30" stroke-width="1.4"/><ellipse cx="${26 + k * 9}" cy="110" rx="1.8" ry="4" fill="#e8c050"/>`).join('')}`;
      break;
    case 'grove':
      out += `<path d="M18 160 V40 Q30 30 32 50 V160Z M88 160 V36 Q100 28 102 46 V160Z" fill="#1e3a1a"/>
        <ellipse cx="26" cy="34" rx="16" ry="20" fill="#2e5a28"/><ellipse cx="94" cy="30" rx="16" ry="20" fill="#2e5a28"/>
        ${[[22, 30], [30, 42], [18, 46], [92, 26], [100, 38], [88, 40], [96, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#d83a2a" stroke="#4a1a10" stroke-width="0.5"/><circle cx="${x - 0.8}" cy="${y - 0.8}" r="0.8" fill="#ffb0a0"/>`).join('')}
        ${[...Array(10)].map((_, k) => `<circle cx="${24 + r(k) * 72}" cy="${20 + r(k + 30) * 80}" r="0.9" fill="#fff8a0" opacity="0.8"/>`).join('')}`;
      break;
    case 'snow':
      out += `<path d="M18 90 L34 52 L44 70 L58 40 L74 72 L84 56 L102 92Z" fill="#e8f0f4"/><path d="M34 52 L30 64 L38 62 Z M58 40 L52 56 L62 52Z M84 56 L80 66 L88 64Z" fill="#9ab0c4"/>
        ${[...Array(24)].map((_, k) => `<circle cx="${22 + r(k) * 76}" cy="${14 + r(k + 50) * 130}" r="${0.6 + r(k + 7) * 1}" fill="#fff" opacity="0.85"/>`).join('')}`;
      break;
    case 'forge':
      out += `<ellipse cx="60" cy="150" rx="60" ry="40" fill="#ff7a20" opacity="0.35"/>
        <path d="M20 10 H44 V60 H20Z M76 10 H100 V60 H76Z" fill="#1a0e08" opacity="0.6"/>
        ${[...Array(18)].map((_, k) => `<circle cx="${22 + r(k) * 76}" cy="${30 + r(k + 60) * 110}" r="${0.6 + r(k + 3) * 1.2}" fill="${k % 3 ? '#ffb040' : '#fff0a0'}"/>`).join('')}
        <path d="M26 150 L30 132 H42 L46 150Z" fill="#3a3a40" stroke="#1a1410" stroke-width="0.8"/>`;
      break;
    case 'cave':
      out += `<path d="M18 10 L26 30 L32 14 L40 34 L46 10Z M74 10 L80 28 L86 12 L94 32 L102 10Z" fill="#0a0a0e"/>
        ${[[24, 100, 6], [32, 112, 4], [92, 96, 7], [86, 110, 4], [28, 70, 3], [96, 70, 3]].map(([x, y, h]) => `<path d="M${x} ${y} l${-h * 0.5} ${h * 2} h${h} Z" fill="#6ad0f0" stroke="#cff4ff" stroke-width="0.6"/><path d="M${x} ${y} l${-h * 0.2} ${h * 2}" stroke="#fff" stroke-width="0.5"/>`).join('')}
        ${[...Array(8)].map((_, k) => `<path d="M${24 + r(k) * 72} ${20 + r(k + 30) * 100} l1 -3 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1Z" fill="#cff4ff" opacity="0.8"/>`).join('')}`;
      break;
    case 'fire':
      out += `<path d="M18 160 Q16 120 26 100 Q28 120 34 116 Q30 90 40 74 Q42 96 48 92 Q46 70 56 56 Q58 80 64 78 Q66 60 76 50 Q76 76 82 82 Q86 70 94 64 Q92 90 100 100 Q104 130 102 160Z" fill="#e85a14" opacity="0.8"/>
        <path d="M22 160 Q22 132 30 118 Q32 134 38 130 Q36 110 46 98 Q48 116 56 112 Q56 96 66 88 Q66 108 74 112 Q78 100 86 96 Q84 118 96 126 Q98 144 98 160Z" fill="#ffb030" opacity="0.8"/>
        ${[...Array(12)].map((_, k) => `<circle cx="${22 + r(k) * 76}" cy="${14 + r(k + 30) * 60}" r="${0.6 + r(k + 5)}" fill="#ffd060"/>`).join('')}`;
      break;
    case 'hel':
      out += `${[0, 1, 2].map((k) => `<path d="M18 ${70 + k * 24} Q40 ${62 + k * 24} 60 ${72 + k * 24} T102 ${68 + k * 24} V${84 + k * 24} H18Z" fill="#8aa0a8" opacity="${0.14 + k * 0.06}"/>`).join('')}
        <g fill="#d8d4c8" stroke="#3a3a3a" stroke-width="0.5"><path d="M24 150 h14 M26 146 l10 8 M36 146 l-10 8"/><circle cx="92" cy="146" r="5"/><circle cx="90" cy="145" r="1.2" fill="#222"/><circle cx="94" cy="145" r="1.2" fill="#222"/></g>
        <path d="M30 20 V60 M90 20 V60" stroke="#4a545e" stroke-width="5"/><path d="M26 20 H34 M86 20 H94" stroke="#4a545e" stroke-width="3"/>
        ${[...Array(8)].map((_, k) => `<circle cx="${24 + r(k) * 72}" cy="${20 + r(k + 30) * 90}" r="1.2" fill="#a8f0c8" opacity="0.7"/>`).join('')}`;
      break;
    case 'bifrost':
      out += ['#e83a3a', '#f0a030', '#f0e050', '#5ab050', '#4a8ae0', '#8a4ad0'].map((c, k) => `<path d="M10 150 Q60 ${-20 + k * 6} 110 150" fill="none" stroke="${c}" stroke-width="4" opacity="0.75"/>`).join('')
        + [...Array(12)].map((_, k) => `<circle cx="${22 + r(k) * 76}" cy="${14 + r(k + 30) * 40}" r="0.8" fill="#fff"/>`).join('');
      break;
    case 'war':
      out += `<circle cx="60" cy="58" r="22" fill="#ffb060" opacity="0.55"/><path d="M18 96 L36 74 L50 86 L66 66 L84 84 L102 70 V160 H18Z" fill="#3a1a12" opacity="0.8"/>
        ${[24, 32, 40, 80, 88, 96].map((x, k) => `<path d="M${x} 160 L${x + (k < 3 ? 4 : -4)} 40" stroke="#2a1410" stroke-width="1.4"/><path d="M${x + (k < 3 ? 4 : -4)} 40 l-2 6 h4Z" fill="#c8c8d0" stroke="#2a1410" stroke-width="0.5"/>`).join('')}
        <path d="M24 70 l12 -4 v8Z M96 66 l-12 -4 v8Z" fill="#a8302a"/>`;
      break;
    case 'ice':
      out += `<path d="M18 110 L28 40 L36 80 L46 30 L54 76 L66 24 L74 72 L84 36 L92 78 L102 50 V160 H18Z" fill="#a8d4ec" opacity="0.75" stroke="#e8f8ff" stroke-width="0.8"/>
        <path d="M28 40 L30 70 M46 30 L48 64 M66 24 L68 62 M84 36 L86 66" stroke="#fff" stroke-width="1" opacity="0.8"/>
        ${[...Array(14)].map((_, k) => `<circle cx="${22 + r(k) * 76}" cy="${14 + r(k + 30) * 120}" r="${0.6 + r(k + 1) * 0.8}" fill="#fff" opacity="0.8"/>`).join('')}`;
      break;
    case 'runes': {
      const glyphs = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
      out += `<path d="M86 22 A9 9 0 1 0 94 36 A7 7 0 1 1 86 22Z" fill="#f0e0ff" opacity="0.85"/>`
        + [...Array(10)].map((_, k) => `<text x="${24 + r(k) * 70}" y="${24 + r(k + 30) * 110}" font-size="${7 + r(k + 3) * 5}" fill="#d8b8ff" opacity="${0.35 + r(k + 8) * 0.4}" font-family="'Segoe UI Historic','Noto Sans Runic',serif">${glyphs[Math.floor(r(k + 11) * glyphs.length)]}</text>`).join('');
      break;
    }
    case 'meadow':
      out += `<circle cx="84" cy="34" r="9" fill="#fff4c0" opacity="0.8"/><path d="M18 100 Q40 86 60 96 Q80 86 102 98 V160 H18Z" fill="#4a6a2a"/>
        ${[...Array(16)].map((_, k) => `<circle cx="${22 + r(k) * 76}" cy="${102 + r(k + 30) * 50}" r="1.6" fill="${['#f8f0e0', '#e8c040', '#d86a8a'][k % 3]}"/>`).join('')}
        <path d="M24 30 q4 -3 8 0 q4 -3 8 0 M70 48 q3 -2 6 0 q3 -2 6 0" fill="none" stroke="#2a2a1a" stroke-width="0.8"/>`;
      break;
  }
  void top; void bot;
  return out;
}

// ─── Companions ────────────────────────────────────────────────────────────

function pets(p: Spec): string {
  return (p.pets ?? []).map((k) => {
    switch (k) {
      case 'wolves':
        return [[37, 140, 1], [83, 140, -1]].map(([x, y, d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)">
          <path d="M-12 10 L-10 -2 L-6 -10 L-4 -4 L0 -10 L2 -2 Q8 0 10 8 L14 10Z" fill="#5a5a62" ${ln(0.9)}/>
          <path d="M-8 -2 L-5 -1" stroke="#ffcf3a" stroke-width="1.6"/><path d="M-12 4 L-15 6 L-11 7" fill="#5a5a62" ${ln(0.6)}/></g>`).join('');
      case 'goats':
        return [[37, 140, 1], [83, 140, -1]].map(([x, y, d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)">
          <path d="M-10 12 L-9 0 Q-8 -6 -2 -6 L4 -4 Q10 -2 12 6 L12 12Z" fill="#e8e0d0" ${ln(0.9)}/>
          <path d="M-6 -6 Q-12 -16 -4 -18 Q-8 -12 -3 -7" fill="#b8a888" ${ln(0.7)}/><path d="M-10 0 L-12 6 L-8 4" fill="#e8e0d0" ${ln(0.6)}/>
          <circle cx="-5" cy="-3" r="0.9" fill="${INK}"/></g>`).join('');
      case 'boar':
        return `<g transform="translate(82 140) scale(-1 1)"><path d="M-14 10 Q-14 -6 0 -6 Q12 -6 14 4 L16 6 L12 10Z" fill="${GOLD}" ${ln(0.9)}/>
          <path d="M-10 -4 L-6 -10 L-2 -5 M2 -6 L6 -11 L8 -5" fill="${GOLD}" ${ln(0.6)}/><path d="M14 4 L18 0" stroke="#fff" stroke-width="1.4"/>
          <circle cx="8" cy="0" r="1" fill="${INK}"/><path d="M-12 -2 L-14 -6 M-8 -5 L-9 -9 M-4 -6 L-4 -10" stroke="#fff4a0" stroke-width="0.8"/></g>`;
      default: return '';
    }
  }).join('');
}

// ─── Beasts ────────────────────────────────────────────────────────────────

function beast(kind: string): string {
  if (BEASTS[kind]) return BEASTS[kind]();
  switch (kind) {
    case 'wolf':
    case 'bloodwolf':
    case 'chainwolf': {
      const fur = kind === 'bloodwolf' ? '#4a4048' : '#6a6a72';
      const eye = kind === 'bloodwolf' ? '#ff3a2a' : '#ffcf3a';
      let out = `<path d="M26 66 L34 26 L50 50 Q60 46 70 50 L86 26 L94 66 Q102 92 80 110 L68 126 Q60 132 52 126 L40 110 Q18 92 26 66Z" fill="${fur}" ${ln()}/>
        <path d="M36 34 L46 50 L40 52Z M84 34 L74 50 L80 52Z" fill="#c88a8a"/>
        <path d="M46 92 Q60 82 74 92 L68 120 Q60 126 52 120Z" fill="#b8b4ac" ${ln(1)}/>
        <ellipse cx="60" cy="112" rx="6" ry="4.5" fill="${INK}"/>
        <path d="M42 72 L54 76 L44 80Z M78 72 L66 76 L76 80Z" fill="${eye}" ${ln(0.8)}/>
        <path d="M52 124 L54 132 L56 125 M68 124 L66 132 L64 125" fill="#fff" ${ln(0.6)}/>
        <path d="M32 80 L22 84 M34 90 L22 96 M88 80 L98 84 M86 90 L98 96" stroke="${INK}" stroke-width="1" opacity="0.6"/>`;
      if (kind === 'bloodwolf') out += `<path d="M48 128 Q52 140 50 148 M62 132 Q64 142 62 150" stroke="#9a1a1a" stroke-width="3" stroke-linecap="round" fill="none"/>`;
      if (kind === 'chainwolf') out += `<path d="M10 138 Q60 124 110 138" fill="none" stroke="#efe8ff" stroke-width="3.5" stroke-dasharray="1 4" stroke-linecap="round"/>
        <path d="M10 138 Q60 124 110 138" fill="none" stroke="#b8b0d8" stroke-width="1"/>`;
      return out;
    }
    case 'serpent':
      return `<path d="M24 136 Q16 106 44 102 Q76 98 82 120 Q86 146 54 144 Q30 140 36 120 Q42 106 62 110" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
        <path d="M24 136 Q16 106 44 102 Q76 98 82 120 Q86 146 54 144 Q30 140 36 120 Q42 106 62 110" fill="none" stroke="#3f7a5a" stroke-width="13" stroke-linecap="round"/>
        <path d="M24 136 Q16 106 44 102 Q76 98 82 120 Q86 146 54 144 Q30 140 36 120 Q42 106 62 110" fill="none" stroke="#a8c86a" stroke-width="3" stroke-dasharray="3 5"/>
        <path d="M62 110 Q74 96 70 76 Q66 60 74 50" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M62 110 Q74 96 70 76 Q66 60 74 50" fill="none" stroke="#3f7a5a" stroke-width="12" stroke-linecap="round"/>
        <path d="M62 52 Q66 34 84 34 Q98 36 100 46 L86 50 L98 56 Q90 64 74 62Z" fill="#3f7a5a" ${ln()}/>
        <circle cx="80" cy="42" r="2.6" fill="#ffd34d" ${ln(0.6)}/><path d="M86 50 L90 52 L88 48Z" fill="#fff"/>
        <path d="M100 50 L108 48 M108 48 l3 -3 M108 48 l3 3" stroke="#b03a3a" stroke-width="1.4"/>`;
    case 'dragon':
      return `<path d="M18 112 Q24 64 60 56 Q92 50 104 66 L88 70 Q102 76 104 88 L74 86 Q62 104 40 116Z" fill="#5a7a2a" ${ln()}/>
        <path d="M46 62 L36 34 L54 56 M64 56 L62 28 L74 54" fill="#e8dcc0" ${ln(1)}/>
        <path d="M74 86 L78 92 L82 86 L86 92 L90 86 M88 70 L92 66 L96 70" fill="#fff" ${ln(0.6)}/>
        <path d="M72 62 L84 64 L74 68Z" fill="#ffcf3a" ${ln(0.8)}/>
        <path d="M30 80 Q40 74 52 80 M28 94 Q40 88 52 94" stroke="#a8c86a" stroke-width="1.4" fill="none"/>
        <path d="M104 78 Q112 70 110 60" stroke="#ff8a2a" stroke-width="2" fill="none"/>
        ${[[30, 140], [44, 136], [58, 142], [72, 138], [86, 142], [38, 146], [66, 147], [94, 146]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="3" fill="${GOLD}" ${ln(0.7)}/>`).join('')}`;
    case 'squirrel':
      return `<path d="M70 130 Q100 120 98 84 Q96 52 76 50 Q62 52 68 66 Q86 72 84 98 Q82 116 66 122Z" fill="#c0602a" ${ln()}/>
        <path d="M76 60 Q88 70 86 96" fill="none" stroke="#e8a060" stroke-width="2" opacity="0.7"/>
        <ellipse cx="54" cy="112" rx="20" ry="24" fill="#b0562a" ${ln()}/>
        <ellipse cx="54" cy="116" rx="11" ry="16" fill="#e8c8a0"/>
        <circle cx="50" cy="78" r="15" fill="#b0562a" ${ln()}/>
        <path d="M40 68 L38 52 L46 64 M56 66 L60 50 L62 66" fill="#b0562a" ${ln(1)}/>
        <circle cx="44" cy="76" r="2.4" fill="${INK}"/><circle cx="37" cy="82" r="1.6" fill="${INK}"/>
        <ellipse cx="44" cy="100" rx="6" ry="5" fill="#8a5a2a" ${ln(0.8)}/><path d="M44 95 V92" stroke="#4a7a3a" stroke-width="1.5"/>`;
    case 'eagle':
      return `<path d="M60 70 L14 50 L22 64 L10 70 L24 78 L16 88 L44 92 Z" fill="#6a4a2a" ${ln()}/>
        <path d="M60 70 L106 50 L98 64 L110 70 L96 78 L104 88 L76 92 Z" fill="#6a4a2a" ${ln()}/>
        <path d="M22 66 L44 74 M20 76 L46 82 M98 66 L76 74 M100 76 L74 82" stroke="${INK}" stroke-width="0.8"/>
        <ellipse cx="60" cy="104" rx="16" ry="30" fill="#7a5a32" ${ln()}/>
        <path d="M50 132 L46 146 L54 140 M70 132 L74 146 L66 140" fill="#e0b040" ${ln(0.8)}/>
        <circle cx="60" cy="62" r="13" fill="#ece4d0" ${ln()}/>
        <path d="M60 64 L70 68 Q68 76 62 74Z" fill="#e0b040" ${ln(0.9)}/>
        <circle cx="56" cy="60" r="2.2" fill="#ffcf3a" ${ln(0.6)}/><circle cx="56" cy="60" r="0.9" fill="${INK}"/>`;
    case 'pike':
      return `<path d="M14 100 Q50 72 92 94 L108 82 L104 100 L108 118 L92 106 Q50 126 14 100Z" fill="#6a8a5a" ${ln()}/>
        <path d="M14 100 Q20 96 26 100 Q20 104 14 100" fill="#fff" ${ln(0.6)}/>
        <path d="M30 104 Q60 112 88 102" stroke="#c8d8a0" stroke-width="2" fill="none"/>
        ${[40, 52, 64, 76].map((x) => `<ellipse cx="${x}" cy="94" rx="3" ry="2" fill="#a8c890" opacity="0.8"/>`).join('')}
        <circle cx="26" cy="94" r="2.4" fill="#ffd34d" ${ln(0.6)}/>
        <path d="M54 80 L60 66 L68 82" fill="#6a8a5a" ${ln(0.9)}/>
        <circle cx="60" cy="46" r="12" fill="none" stroke="${INK}" stroke-width="7"/><circle cx="60" cy="46" r="12" fill="none" stroke="${GOLD}" stroke-width="4.5"/>
        <path d="M30 130 Q40 126 50 130 M70 136 Q80 132 90 136" stroke="#bfe2f2" stroke-width="1.4" fill="none"/>`;
    default: return '';
  }
}

// ─── Assembly ──────────────────────────────────────────────────────────────

const RUNES: Record<string, string> = {
  a: 'ᚨ', b: 'ᛒ', c: 'ᚲ', d: 'ᛞ', e: 'ᛖ', f: 'ᚠ', g: 'ᚷ', h: 'ᚺ', i: 'ᛁ', j: 'ᛃ', k: 'ᚲ', l: 'ᛚ', m: 'ᛗ', n: 'ᚾ',
  o: 'ᛟ', p: 'ᛈ', q: 'ᚲ', r: 'ᚱ', s: 'ᛊ', t: 'ᛏ', u: 'ᚢ', v: 'ᚹ', w: 'ᚹ', x: 'ᚲᛊ', y: 'ᛁ', z: 'ᛉ', þ: 'ᚦ', ð: 'ᚦ', æ: 'ᚨ', ø: 'ᛟ',
};

moddable('letters', RUNES);
moddable('portraits', SPECS);
moddable('godRealms', SCENE_OF);
moddable('pathRealms', PATH_SCENE);
moddable('portraitRaces', RACE_OF);

/** A name written in the elder runes (a loose transliteration, as a carver might). */
export function toRunes(name: string): string {
  const plain = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/th/g, 'þ');
  return [...plain].map((c) => (c === ' ' || c === '-' ? '᛫' : RUNES[c] ?? '')).join('');
}


/** A god's portrait, carved and painted on a picture stone with a rune band around the edge. */
export function portrait(god: string, path: PathId, cls = 'portrait'): string {
  const race = SPECS[god]?.race ?? RACE_OF[godHome(god, path)];
  const p = withRace(SPECS[god] ?? { hair: 'brown', beard: 'short', robe: '#5a4a3a' }, race);
  const sc = p.scene ?? SCENE_OF[god] ?? PATH_SCENE[path];
  const [s0, s1, light] = SKY[sc];
  const id = `ps-${path}-${god.normalize('NFD').replace(/[^A-Za-z]/g, '')}`;
  // The stone: a rounded head, a slight waist, widening to the foot.
  const stone = 'M12 160 L18 70 Q8 56 11 38 Q20 4 60 3 Q100 4 109 38 Q112 56 102 70 L108 160Z';
  const panel = 'M27 154 L31 72 Q22 58 25 42 Q32 18 60 17 Q88 18 95 42 Q98 58 89 72 L93 154Z';
  const band = 'M20 156 L24 71 Q15 57 18 40 Q26 11 60 10 Q94 11 102 40 Q105 57 96 71 L100 156';
  const figure = p.beast
    ? beast(p.beast)
    : [extras(p.extra === 'cats' || p.extra === 'wolves' || p.extra === 'hoard' ? { ...p, extra: undefined } : p),
      backHair(p, hair(p)), build(race, body(p)),
      head(race, face(p, SKIN[p.skin ?? (p.f ? 'fair' : 'warm')], hair(p)) + beard(p, hair(p)) + frontHair(p, hair(p)) + headgear(p)),
      held(p, SKIN[p.skin ?? (p.f ? 'fair' : 'warm')]), race === 'elf' ? MOTES : '', p.extra === 'cats' || p.extra === 'wolves' || p.extra === 'hoard' ? extras(p) : ''].join('');
  const runes = `${toRunes(god)} ᛫ ${toRunes(god)}`;
  return `<svg class="${cls}" viewBox="0 0 120 164" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient>
      <radialGradient id="${id}-vig" cx="50%" cy="45%" r="65%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>
      <linearGradient id="${id}-rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${light}" stop-opacity="0.22"/><stop offset="0.35" stop-color="${light}" stop-opacity="0"/><stop offset="0.7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.3"/></linearGradient>
      <radialGradient id="${id}-glow"><stop offset="0" stop-color="${light}" stop-opacity="0.7"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
      <pattern id="ps-mail" width="3.2" height="2.6" patternUnits="userSpaceOnUse"><rect width="3.2" height="2.6" fill="#7a828c"/><path d="M0 1.3 Q1.6 -0.6 3.2 1.3 M-1.6 2.6 Q0 0.7 1.6 2.6 M1.6 2.6 Q3.2 0.7 4.8 2.6" fill="none" stroke="#2a2e34" stroke-width="0.5"/><circle cx="1.6" cy="0.9" r="0.35" fill="#c8d0d8"/></pattern>
      <filter id="ps-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="0.9"/></filter>
      <filter id="ps-grain"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0 0.15  0 0 0 0.5 0"/></filter>
      <clipPath id="${id}-c"><path d="${panel}"/></clipPath>
      <clipPath id="${id}-s"><path d="${stone}"/></clipPath>
      <path id="${id}-b" d="${band}"/>
    </defs>
    <g filter="url(#ps-rough)">
      <path d="${stone}" fill="#c4baa6" stroke="#5a5448" stroke-width="1.5"/>
      <path d="${band}" fill="none" stroke="#a8432a" stroke-width="10" stroke-linejoin="round"/>
      <path d="${band}" fill="none" stroke="#f0e6d0" stroke-width="10" stroke-dasharray="0.8 5.5" opacity="0.25"/>
      <path d="${panel}" fill="${s0}" stroke="#f0e6d0" stroke-width="1.6"/>
      <g clip-path="url(#${id}-c)">${scene(sc, id)}${figure.replace(/__ID__/g, id)}${p.beast ? '' : pets(p)}
        <rect x="20" y="10" width="80" height="150" fill="url(#${id}-rim)"/><rect x="20" y="10" width="80" height="150" fill="url(#${id}-vig)"/></g>
      <path d="${panel}" fill="none" stroke="#1a1410" stroke-width="1"/>
      <!-- Serpent heads at the ends of the rune band, in the Urnes manner -->
      ${[[20, 156, 1], [100, 156, -1]].map(([x, y, d]) => `<g transform="translate(${x} ${y}) scale(${d} 1)">
        <path d="M-6 -4 Q-2 -10 6 -6 L12 -2 L5 0 L10 3 L-2 3 Q-7 2 -6 -4Z" fill="#a8432a" stroke="#1a1410" stroke-width="0.8"/>
        <circle cx="1" cy="-4" r="1.1" fill="#f0e6d0"/></g>`).join('')}
    </g>
    <text font-size="7.5" fill="#f4ead6" font-family="'Segoe UI Historic','Noto Sans Runic',serif" letter-spacing="1.2" dy="2.6">
      <textPath href="#${id}-b" startOffset="50%" text-anchor="middle">${runes}</textPath></text>
    <rect width="120" height="164" filter="url(#ps-grain)" clip-path="url(#${id}-s)" opacity="0.55"/>
  </svg>`;
}

const hair = (p: Spec) => HAIR[p.hair ?? 'brown'];

/** Fold a people's look into a god's own spec. */
function withRace(s: Spec, race: Race): Spec {
  if (s.beast) return s;
  switch (race) {
    case 'elf':
      return { ...s, race, skin: s.skin ?? 'elf', style: s.style ?? 'long', beard: 'none',
        head: s.head === 'helm' ? 'leafhelm' : s.head ?? 'leaves' };
    case 'giant':
      return { ...s, race, skin: s.skin ?? 'frost', eye: s.eye ?? 'glow', style: s.style ?? 'wild', head: s.head ?? 'horns' };
    case 'dwarf':
      return { ...s, race, skin: s.skin ?? 'ruddy', beard: s.beard === 'none' ? 'short' : s.beard ?? 'long', head: s.head === 'cap' ? 'dhelm' : s.head };
    default:
      return { ...s, race };
  }
}

/** Giants are broad as barn doors; dwarves stocky and wide. */
function build(race: Race, body: string): string {
  const k = race === 'giant' ? 1.14 : race === 'dwarf' ? 1.2 : race === 'elf' ? 0.94 : 1;
  return k === 1 ? body : `<g transform="translate(60 0) scale(${k} 1) translate(-60 0)">${body}</g>`;
}

/** Dwarves' heads sit low on their shoulders; giants' heads are big. */
function head(race: Race, parts: string): string {
  if (race === 'dwarf') return `<g transform="translate(60 77) scale(1.08) translate(-60 -70)">${parts}</g>`;
  if (race === 'giant') return `<g transform="translate(60 72) scale(1.06) translate(-60 -70)">${parts}</g>`;
  return parts;
}

/** Fireflies of the elf-woods drifting about an elven god. */
const MOTES = [[30, 60], [92, 48], [86, 92], [34, 100], [98, 120], [26, 136], [70, 30]]
  .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + (i % 2)}" fill="#c8ffb0" opacity="0.18"/><circle cx="${x}" cy="${y}" r="1.1" fill="#f0ffd8" opacity="0.9"/>`).join('');
