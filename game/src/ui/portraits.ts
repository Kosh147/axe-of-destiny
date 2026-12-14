// Portraits of the gods, painted in code in the manner of an illuminated manuscript:
// flat colours, dark ink outlines, a gold halo on a patterned ground, all under an arch.
// Each god is described by a small spec: hair, beard, headgear, what they hold, and so on.

import type { PathId } from '../core/types';
import { EMBLEMS } from './art';

const INK = '#2a1a0c';
const GOLD = '#d9b44a';

const SKIN = {
  fair: '#f1d3b4', warm: '#e2b48c', ruddy: '#d6977a', pale: '#e8ddd2',
  frost: '#a9bcc8', stone: '#958f88', ember: '#3a2724',
} as const;
const HAIR = {
  blond: '#e0b860', red: '#b8502a', brown: '#6a4426', black: '#2a2018',
  white: '#ece6da', grey: '#a8a49c', gold: '#f0c83a',
} as const;

type Skin = keyof typeof SKIN;
type Hair = keyof typeof HAIR;
type Beast = 'wolf' | 'bloodwolf' | 'chainwolf' | 'serpent' | 'dragon' | 'squirrel' | 'eagle' | 'pike';

interface Spec {
  f?: boolean;
  old?: boolean;
  young?: boolean;
  skin?: Skin;
  hair?: Hair;
  style?: 'short' | 'long' | 'braids' | 'none' | 'wild';
  beard?: 'none' | 'short' | 'long' | 'braid' | 'fork';
  head?: 'none' | 'helm' | 'wing' | 'crown' | 'hood' | 'cap' | 'diadem' | 'horns' | 'flames' | 'veil' | 'garland' | 'frost' | 'hat';
  robe?: string;
  cloak?: string;
  hold?: string;
  eye?: 'patch' | 'blind' | 'glow';
  extra?: 'ravens' | 'cats' | 'halfdead' | 'wolves' | 'stump' | 'apron' | 'hoard';
  beast?: Beast;
}

const DWARF: Spec = { skin: 'ruddy', beard: 'long', head: 'cap', extra: 'apron', robe: '#5a4a3a' };
const GIANT: Spec = { skin: 'frost', eye: 'glow', head: 'horns' };

const SPECS: Record<string, Spec> = {
  // Aesir
  'Völund': { hair: 'brown', beard: 'short', robe: '#5a3a22', hold: 'hammer', extra: 'apron' },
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
  'Jörd': { f: true, hair: 'brown', style: 'long', head: 'garland', robe: '#5a7a3a', hold: 'earth' },
  'Hermod': { young: true, hair: 'blond', beard: 'short', head: 'helm', robe: '#3a5a7a', hold: 'spear' },
  'Ægir': { old: true, hair: 'grey', style: 'long', beard: 'long', head: 'crown', robe: '#2a5a7a', hold: 'cup' },
  'Loki': { young: true, hair: 'red', style: 'wild', beard: 'fork', robe: '#3a6a3a', cloak: '#8a6a1a', hold: 'flame' },
  'Tyr': { hair: 'brown', beard: 'short', head: 'helm', robe: '#6a3a2a', hold: 'sword', extra: 'stump' },
  'Thor': { hair: 'red', beard: 'braid', robe: '#8a2a22', cloak: '#4a3a2a', hold: 'hammer' },
  'Frigg': { f: true, hair: 'blond', style: 'long', head: 'veil', robe: '#2a3a7a', cloak: '#e8e4dc', hold: 'key' },
  'Odin': { old: true, hair: 'grey', style: 'long', beard: 'long', head: 'hat', robe: '#3a4a6a', cloak: '#2a2a3a', hold: 'spear', eye: 'patch', extra: 'ravens' },
  // Vanir
  'Gersemi': { f: true, young: true, hair: 'blond', style: 'long', head: 'diadem', robe: '#8a3a6a', hold: 'jewel' },
  'Fjölnir': { young: true, hair: 'blond', beard: 'short', head: 'crown', robe: '#4a7a3a', hold: 'wheat' },
  'Kvasir': { old: true, hair: 'white', style: 'long', beard: 'long', robe: '#5a4a7a', hold: 'cup' },
  'Freya': { f: true, young: true, skin: 'fair', hair: 'gold', style: 'long', head: 'diadem', robe: '#7a2a3a', cloak: '#c8a060', hold: 'jewel', extra: 'cats' },
  'Gná': { f: true, young: true, hair: 'brown', style: 'braids', robe: '#3a6a6a', cloak: '#c8b890', hold: 'horn' },
  'Skadi': { f: true, skin: 'fair', hair: 'black', style: 'braids', head: 'hood', cloak: '#ece8e0', robe: '#3a4a5a', hold: 'bow' },
  'Skírnir': { young: true, hair: 'blond', beard: 'none', head: 'helm', robe: '#4a6a8a', hold: 'sword' },
  'Freyr': { young: true, hair: 'blond', style: 'long', beard: 'short', head: 'garland', robe: '#4a7a2a', cloak: '#b88a3a', hold: 'wheat' },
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
  'Garm': { beast: 'bloodwolf' },
  'Hyrrokkin': { ...GIANT, f: true, old: true, skin: 'stone', hair: 'white', style: 'wild', head: 'none', robe: '#3a3a2a', hold: 'serpent' },
  'Skrýmir': { ...GIANT, skin: 'warm', hair: 'brown', style: 'wild', beard: 'long', robe: '#5a4a2a', hold: 'none' },
  'Thiazi': { beast: 'eagle' },
  'Geirröd': { ...GIANT, skin: 'ruddy', hair: 'red', style: 'wild', beard: 'long', robe: '#5a2a1a', hold: 'spear' },
  'Útgarda-Loki': { ...GIANT, hair: 'black', style: 'long', beard: 'fork', head: 'crown', robe: '#2a2a4a', cloak: '#5a2a5a', hold: 'eye' },
  'Hel': { f: true, skin: 'pale', hair: 'black', style: 'long', head: 'crown', robe: '#1a1a22', cloak: '#3a3a4a', hold: 'key', extra: 'halfdead' },
  'Gymir': { ...GIANT, old: true, hair: 'white', style: 'long', beard: 'long', head: 'frost', robe: '#3a5a7a', hold: 'frost' },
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
  'Andvari': { beast: 'pike' },
  'Hreidmar': { ...DWARF, old: true, hair: 'grey', head: 'crown', extra: 'hoard', robe: '#5a2a2a', hold: 'coins' },
  'Mótsognir': { ...DWARF, old: true, hair: 'white', beard: 'braid', head: 'crown', robe: '#2a4a5a', extra: undefined, hold: 'hammer' },
};


// ─── Parts ─────────────────────────────────────────────────────────────────

const ln = (w = 1.4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

function body(p: Spec): string {
  const robe = p.robe ?? '#5a4a3a';
  let out = `<path d="M10 152 C12 124 28 108 60 104 C92 108 108 124 110 152Z" fill="${robe}" ${ln()}/>`;
  // Folds of the robe.
  out += `<path d="M36 152 Q38 132 44 118 M84 152 Q82 132 76 118 M60 152 V124" fill="none" stroke="${INK}" stroke-width="0.8" opacity="0.5"/>`;
  if (p.extra === 'apron') out += `<path d="M42 116 Q60 112 78 116 L82 152 H38Z" fill="#6a4a2a" ${ln(1)}/><path d="M46 124 H74" stroke="${INK}" stroke-width="0.7" opacity="0.6"/>`;
  if (p.cloak) {
    out += `<path d="M10 152 C12 124 28 108 46 104 L40 152Z" fill="${p.cloak}" ${ln()}/>`;
    out += `<path d="M110 152 C108 124 92 108 74 104 L80 152Z" fill="${p.cloak}" ${ln()}/>`;
    out += `<path d="M44 108 A5 5 0 1 1 40 113" fill="none" stroke="${INK}" stroke-width="3"/><path d="M44 108 A5 5 0 1 1 40 113" fill="none" stroke="${GOLD}" stroke-width="1.8"/>
      <path d="M36 104 L48 118" stroke="${GOLD}" stroke-width="1.4"/>`;
  }
  // Tablet-woven trim along the neck opening.
  out += `<path d="M46 105 Q60 113 74 105" fill="none" stroke="#c8a040" stroke-width="4.5"/>
    <path d="M47 105 L50 108 L53 106 L56 109 L59 107 L62 109 L65 106 L68 108 L71 105" fill="none" stroke="#7a2a1a" stroke-width="1"/>`;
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

function face(p: Spec, skin: string): string {
  let out = `<rect x="53" y="86" width="14" height="20" fill="${skin}" ${ln(1)}/>`;
  out += `<ellipse cx="60" cy="70" rx="17" ry="21" fill="${skin}" ${ln()}/>`;
  if (p.extra === 'halfdead')
    out += `<path d="M60 49 A17 21 0 0 1 60 91Z" fill="#4a5662" opacity="0.9"/><path d="M63 64 Q66 68 63 72 M64 80 L70 82" stroke="#cfd6dc" stroke-width="0.8" fill="none"/>`;
  const pupil = p.eye === 'glow' ? '#ffb030' : INK;
  if (p.eye === 'blind') {
    out += `<path d="M42 64 Q60 60 78 64 L78 73 Q60 70 42 73Z" fill="#e8e0d0" ${ln(1)}/>`;
  } else {
    for (const x of [53, 67]) {
      out += `<ellipse cx="${x}" cy="70" rx="4" ry="3.3" fill="#fbf6ea" ${ln(1)}/>`;
      out += `<circle cx="${x}" cy="70" r="2" fill="${p.eye === 'glow' ? pupil : '#4a6a8a'}"/><circle cx="${x}" cy="70" r="1" fill="${pupil}"/>`;
      if (p.eye === 'glow') out += `<circle cx="${x}" cy="70" r="3.5" fill="#ffb030" opacity="0.35"/>`;
    }
    if (p.eye === 'patch')
      out += `<ellipse cx="53" cy="70" rx="5.5" ry="4.5" fill="${INK}"/><path d="M42 62 L78 66" stroke="${INK}" stroke-width="1.4"/>`;
  }
  const brow = p.old ? HAIR.white : INK;
  out += `<path d="M47.5 65 Q53 61.5 58 64.5 M62 64.5 Q67 61.5 72.5 65" fill="none" stroke="${brow}" stroke-width="${p.old ? 2.4 : 1.9}" stroke-linecap="round"/>`;
  out += `<path d="M60 70 Q58.4 77 60.4 78.6 Q62 79 63 78" fill="none" stroke="${INK}" stroke-width="0.9" stroke-linecap="round"/>`;
  out += `<path d="M47 79 Q50 81 53 80 M67 80 Q70 81 73 79" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.35"/>`;
  out += `<path d="M56 84.5 Q60 ${p.f ? 87 : 86} 64 84.5" fill="none" stroke="${p.f ? '#b03a3a' : '#7a3a2a'}" stroke-width="${p.f ? 1.6 : 1.1}" stroke-linecap="round"/>`;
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
  return `<path d="M43 68 Q41 46 60 45 Q79 46 77 68 Q73 56 64 55 Q60 59 54 55 Q46 57 43 68Z" fill="${hair}" ${ln(1.1)}/>`;
}

function beard(p: Spec, hair: string): string {
  const b = p.beard ?? (p.f || p.young ? 'none' : 'short');
  if (b === 'none' || p.f) return '';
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

function headgear(p: Spec): string {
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
  const item = `<g transform="translate(70 80) scale(0.85)" color="${GOLD}">
    <g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${shape.replace(/fill="currentColor"/g, `fill="${INK}"`)}</g>
    <g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${shape}</g></g>`;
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

// ─── Beasts ────────────────────────────────────────────────────────────────

function beast(kind: Beast): string {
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
  }
}

// ─── Assembly ──────────────────────────────────────────────────────────────

const RUNES: Record<string, string> = {
  a: 'ᚨ', b: 'ᛒ', c: 'ᚲ', d: 'ᛞ', e: 'ᛖ', f: 'ᚠ', g: 'ᚷ', h: 'ᚺ', i: 'ᛁ', j: 'ᛃ', k: 'ᚲ', l: 'ᛚ', m: 'ᛗ', n: 'ᚾ',
  o: 'ᛟ', p: 'ᛈ', q: 'ᚲ', r: 'ᚱ', s: 'ᛊ', t: 'ᛏ', u: 'ᚢ', v: 'ᚹ', w: 'ᚹ', x: 'ᚲᛊ', y: 'ᛁ', z: 'ᛉ', þ: 'ᚦ', ð: 'ᚦ', æ: 'ᚨ', ø: 'ᛟ',
};

/** A name written in the elder runes (a loose transliteration, as a carver might). */
export function toRunes(name: string): string {
  const plain = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/th/g, 'þ');
  return [...plain].map((c) => (c === ' ' || c === '-' ? '᛫' : RUNES[c] ?? '')).join('');
}

/** Painted grounds of the picture stones, one per Path: dark paint with a coloured wash. */
const PANEL: Record<PathId, [string, string]> = {
  aesir: ['#1e2634', '#2c3a52'],
  vanir: ['#1e2a1e', '#2e4430'],
  jotnar: ['#2a1614', '#4a2220'],
  dvergar: ['#2a2014', '#4a3820'],
};

/** A god's portrait, carved and painted on a picture stone with a rune band around the edge. */
export function portrait(god: string, path: PathId, cls = 'portrait'): string {
  const p = SPECS[god] ?? { hair: 'brown', beard: 'short', robe: '#5a4a3a' };
  const [p0, p1] = PANEL[path];
  const id = `ps-${path}`;
  // The stone: a rounded head, a slight waist, widening to the foot.
  const stone = 'M12 160 L18 70 Q8 56 11 38 Q20 4 60 3 Q100 4 109 38 Q112 56 102 70 L108 160Z';
  const panel = 'M27 154 L31 72 Q22 58 25 42 Q32 18 60 17 Q88 18 95 42 Q98 58 89 72 L93 154Z';
  const band = 'M20 156 L24 71 Q15 57 18 40 Q26 11 60 10 Q94 11 102 40 Q105 57 96 71 L100 156';
  const figure = p.beast
    ? beast(p.beast)
    : [extras(p.extra === 'cats' || p.extra === 'wolves' || p.extra === 'hoard' ? { ...p, extra: undefined } : p),
      backHair(p, hair(p)), body(p), face(p, SKIN[p.skin ?? (p.f ? 'fair' : 'warm')]), beard(p, hair(p)), frontHair(p, hair(p)), headgear(p),
      held(p, SKIN[p.skin ?? (p.f ? 'fair' : 'warm')]), p.extra === 'cats' || p.extra === 'wolves' || p.extra === 'hoard' ? extras(p) : ''].join('');
  const runes = `${toRunes(god)} ᛫ ${toRunes(god)}`;
  return `<svg class="${cls}" viewBox="0 0 120 164" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="${id}-g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="${p1}"/><stop offset="1" stop-color="${p0}"/></radialGradient>
      <filter id="ps-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter>
      <filter id="ps-grain"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0 0.15  0 0 0 0.5 0"/></filter>
      <clipPath id="${id}-c"><path d="${panel}"/></clipPath>
      <clipPath id="${id}-s"><path d="${stone}"/></clipPath>
      <path id="${id}-b" d="${band}"/>
    </defs>
    <g filter="url(#ps-rough)">
      <path d="${stone}" fill="#c4baa6" stroke="#5a5448" stroke-width="1.5"/>
      <path d="${band}" fill="none" stroke="#a8432a" stroke-width="10" stroke-linejoin="round"/>
      <path d="${band}" fill="none" stroke="#f0e6d0" stroke-width="10" stroke-dasharray="0.8 5.5" opacity="0.25"/>
      <path d="${panel}" fill="url(#${id}-g)" stroke="#f0e6d0" stroke-width="1.6"/>
      <g clip-path="url(#${id}-c)">${figure}</g>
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
