// Portraits, signs and frames of the gods and heroes of Britain, in the manner of ui/portraits.ts and ui/art.ts.
// Their names are cut in ogham, the strokes the Gaels, the Britons of the west and the Picts all put on their stones.

import type { PathId } from '../../core/types';
import { ln, type Scene, type Spec } from '../../ui/portraits';
import { dragon, EMBLEMS as ARDA, oak, path } from '../arda/portraits';

const GOLD = '#d9b44a', WOAD = '#2f6ab0';

export const LETTERS: Record<string, string> = {
  a: 'ᚐ', b: 'ᚁ', c: 'ᚉ', d: 'ᚇ', e: 'ᚓ', f: 'ᚃ', g: 'ᚌ', h: 'ᚆ', i: 'ᚔ', j: 'ᚔ', k: 'ᚉ', l: 'ᚂ', m: 'ᚋ', n: 'ᚅ', o: 'ᚑ', p: 'ᚚ', q: 'ᚊ',
  r: 'ᚏ', s: 'ᚄ', t: 'ᚈ', u: 'ᚒ', v: 'ᚃ', w: 'ᚃ', x: 'ᚕ', y: 'ᚔ', z: 'ᚎ', þ: 'ᚈ', ð: 'ᚇ', æ: 'ᚐ', ø: 'ᚑ',
};
/** A letter of ogham (those that can be read on a small shield) for the three older peoples, and the English rune ós, “a god”, for the Saxons. */
export const SIGNS: Record<PathId, string> = { aesir: 'ᚕ', vanir: 'ᚖ', jotnar: 'ᚙ', dvergar: 'ᚩ' };

// ─── Headgear and beasts ───────────────────────────────────────────────────

/** Woad on a face: a crescent on the brow and spirals on the cheeks. */
const paint = `<g fill="none" stroke="${WOAD}" stroke-width="2.2" stroke-linecap="round" opacity="0.9"><path d="M50 57 Q60 49 70 57 M60 52 V60"/><path d="M45 78 Q43 86 49 88 Q54 87 52 82 Q49 80 48 83"/><path d="M75 78 Q77 86 71 88 Q66 87 68 82 Q71 80 72 83"/></g>`;
const horn = (s: 1 | -1) => `<path d="M${60 + s * 14} 44 Q${60 + s * 20} 28 ${60 + s * 34} 22 M${60 + s * 18} 34 Q${60 + s * 14} 22 ${60 + s * 18} 14 M${60 + s * 26} 26 Q${60 + s * 26} 16 ${60 + s * 32} 10"`;

export const HEADGEAR: Record<string, (cloak: string) => string> = {
  woad: () => paint,
  // The Pendragon's helm, with a red dragon lying along it.
  pendragon: () => `<path d="M40 64 Q38 40 60 33 Q82 40 80 64 Q60 54 40 64Z" fill="#c4cad2" ${ln()}/><path d="M46 56 Q46 44 56 38" fill="none" stroke="#fff" stroke-width="1.6" opacity="0.7"/>
    <path d="M38 66 L37 52 L45 58 L51 47 L60 57 L69 47 L75 58 L83 52 L82 66 Q60 54 38 66Z" fill="${GOLD}" ${ln()}/><circle cx="60" cy="60" r="2.4" fill="#b01f2a" ${ln(0.6)}/>
    <path d="M42 34 Q48 24 60 28 Q70 32 78 24 Q76 18 84 14 L96 18 L88 21 Q90 30 78 35 Q68 40 58 36 Q48 34 42 34Z M60 28 L54 12 L64 18 L70 10 L72 27Z" fill="#c02a1a" ${ln()}/><circle cx="86" cy="17" r="1" fill="#ffd34d"/>`,
  // The boar helm of the Saxon kings, with gilded brows.
  boarhelm: () => `<path d="M39 72 Q37 40 60 32 Q83 40 81 72 L75 66 Q72 58 60 58 Q48 58 45 66Z" fill="#8f949c" ${ln()}/><path d="M60 33 V58 M44 48 H76" stroke="${GOLD}" stroke-width="1.8"/>
    <path d="M45 66 Q52 58 59 65 M75 66 Q68 58 61 65" fill="none" stroke="${GOLD}" stroke-width="3"/><g fill="#b01f2a"><circle cx="49" cy="62" r="1.1"/><circle cx="54" cy="61.4" r="1.1"/><circle cx="66" cy="61.4" r="1.1"/><circle cx="71" cy="62" r="1.1"/></g>
    <path d="M44 31 Q46 22 58 21 Q70 20 76 26 L82 28 L77 32 L72 32 L70 36 L66 32 H54 L51 36 L48 32Z" fill="${GOLD}" ${ln()}/><path d="M50 22 L52 17 M56 20.6 L57 15.6 M62 20.6 L63 15.8 M68 22 L70 18" stroke="${GOLD}" stroke-width="1.6"/><circle cx="74" cy="27" r="1" fill="#b01f2a"/>`,
  // Antlers, for those who keep company with deer.
  stag: () => `<g fill="none" stroke-linecap="round">${horn(-1)} stroke="#2a1a0c" stroke-width="6"/>${horn(1)} stroke="#2a1a0c" stroke-width="6"/>${horn(-1)} stroke="#c8a878" stroke-width="3.4"/>${horn(1)} stroke="#c8a878" stroke-width="3.4"/></g>
    <path d="M42 58 Q60 48 78 58 L78 53 Q60 43 42 53Z" fill="#7a5a34" ${ln(1)}/>`,
  // A twist of sea with a silver fish in it.
  wave: () => `<path d="M38 62 Q36 42 48 38 Q44 30 54 28 Q52 36 60 36 Q60 24 72 24 Q68 32 74 38 Q86 44 82 62 Q60 48 38 62Z" fill="#4a9ab8" ${ln()}/><path d="M44 52 Q50 44 56 48 T70 46 T78 52" fill="none" stroke="#e8fbff" stroke-width="1.6"/><path d="M52 57 Q60 50 68 57 L72 53 V61 L68 57 Q60 63 52 57Z" fill="#e6eef4" ${ln(0.7)}/>`,
  // A red cap, freshly dyed. Do not ask in what.
  redcap: () => `<path d="M38 62 Q36 40 58 34 Q68 20 92 26 Q84 30 82 40 Q84 52 82 62 Q60 50 38 62Z" fill="#b01f1a" ${ln()}/><path d="M46 52 Q48 44 56 40" fill="none" stroke="#ff8a7a" stroke-width="1.6" opacity="0.6"/><path d="M78 62 q3 6 0 9 q-3 -3 0 -9Z M42 62 q2 5 0 7 q-2 -2 0 -7Z" fill="#8a1410"/>`,
  // The sun standing behind a head.
  sunburst: () => `<g stroke="${GOLD}" stroke-width="3" stroke-linecap="round">${[...Array(11)].map((_, i) => { const a = Math.PI * (i / 10), c = Math.cos(a), s = Math.sin(a); return `<path d="M${60 - c * 26} ${58 - s * 26} L${60 - c * (i % 2 ? 34 : 40)} ${58 - s * (i % 2 ? 34 : 40)}"/>`; }).join('')}</g>
    <path d="M41 60 Q60 50 79 60 L79 54 Q60 44 41 54Z" fill="${GOLD}" ${ln()}/><path d="M56 46 a4 4 0 1 1 8 0 a4 4 0 1 1 -8 0" fill="#fff0a0" ${ln(0.7)}/>`,
  // Ripe corn, plaited.
  corn: () => `<path d="M40 60 Q60 46 80 60" fill="none" stroke="#8a6a1a" stroke-width="4"/>${[42, 48, 54, 60, 66, 72, 78].map((x, i) => { const y = 58 - (1 - ((x - 60) / 20) ** 2) * 7; return `<path d="M${x} ${y} q-4 -7 ${(i - 3) * 1.6} -14 q4 7 ${-(i - 3) * 1.6} 14Z" fill="${i % 2 ? '#e8c04a' : '#f4d878'}" ${ln(0.8)}/>`; }).join('')}<circle cx="51" cy="54" r="2.4" fill="#c8302a" ${ln(0.6)}/><circle cx="69" cy="54" r="2.4" fill="#c8302a" ${ln(0.6)}/>`,
};

/** The oldest blackbird in the world, on what is left of a smith's anvil. */
const blackbird = (): string => `<path d="M24 160 L30 140 H90 L96 160Z" fill="#5a5e66" ${ln()}/><path d="M44 140 Q50 128 60 128 Q70 128 76 140Z" fill="#7a7e88" ${ln()}/>
  <path d="M84 118 L108 138 L112 130 L92 104Z" fill="#16161c" ${ln()}/><path d="M28 78 Q30 52 52 50 Q72 50 82 74 Q96 96 92 116 Q80 128 60 126 Q36 122 30 98Z" fill="#1e1e26" ${ln()}/>
  <path d="M56 78 Q78 78 96 122 Q74 122 62 108 Q52 94 56 78Z" fill="#2c2c38" ${ln()}/><path d="M64 88 Q76 96 84 112 M60 92 Q68 104 76 114" fill="none" stroke="#5a6484" stroke-width="1.4"/>
  <path d="M34 64 L10 70 L33 76Z" fill="#f0a52a" ${ln()}/><path d="M12 70 H33" ${ln(0.9)}/><circle cx="46" cy="66" r="5.4" fill="#f0c040" ${ln(0.8)}/><circle cx="45" cy="66" r="2.8" fill="#0e0e12"/><circle cx="44" cy="65" r="0.9" fill="#fff"/>
  <path d="M54 124 V136 M66 124 V136 M49 138 L54 134 L59 138 M61 138 L66 134 L71 138" fill="none" stroke="#c8862a" stroke-width="2.6" stroke-linecap="round"/><path d="M18 50 q3 -5 6 0 V60 M22 44 q4 -5 8 0" fill="none" stroke="#f4e8c0" stroke-width="1.6"/>`;

/** The fairy hound: green, as big as a calf, with a plaited tail. */
const cusith = (): string => `<path d="M92 118 Q112 108 104 88 Q100 78 108 70" fill="none" stroke="#17300f" stroke-width="10" stroke-linecap="round"/><path d="M92 118 Q112 108 104 88 Q100 78 108 70" fill="none" stroke="#4a7a34" stroke-width="6.6" stroke-linecap="round" stroke-dasharray="7 2"/>
  <path d="M36 160 Q32 124 44 104 Q60 92 82 104 Q98 122 94 160Z" fill="#4a7a34" ${ln()}/><path d="M50 122 L56 134 L60 122 L66 136 L70 122 L76 134" fill="none" stroke="#7aae52" stroke-width="2"/>
  <path d="M30 40 L26 14 L44 30 L66 28 L82 10 L82 40 Q92 60 80 78 Q72 88 58 92 L40 104 Q28 104 30 92 Q24 84 30 72 Q24 56 30 40Z" fill="#5a8f3e" ${ln()}/>
  <path d="M30 20 L32 34 L40 32Z M79 18 L70 31 L79 36Z" fill="#a8302a"/><path d="M36 54 L50 58 L39 63Z M74 54 L60 58 L71 63Z" fill="#ffe27a" ${ln(0.9)}/><circle cx="43" cy="58.6" r="1.6" fill="#1a0a06"/><circle cx="67" cy="58.6" r="1.6" fill="#1a0a06"/>
  <path d="M32 74 Q36 68 44 72 Q42 80 34 80Z" fill="#101a0c" ${ln(0.8)}/><path d="M34 86 L50 82 L66 80 Q58 90 40 96 Q32 96 34 86Z" fill="#5a1410" ${ln()}/><path d="M36 86 L39 92 L42 84.6 M46 83.6 L49 90 L52 82 M58 81.4 L59 87 L63 80.6" fill="#fff" ${ln(0.6)}/>
  <path d="M34 48 L44 44 M76 48 L66 44" stroke="#2c4a1c" stroke-width="2"/>`;

/** The Nuckelavee: a horse out of the sea and a rider growing from its back, with no skin on either. */
const nuckelavee = (): string => `<path d="M14 160 Q12 128 28 112 L34 84 Q28 70 36 62 L52 70 Q56 90 68 100 Q100 104 104 160Z" fill="#8a2a24" ${ln()}/>
  <path d="M24 84 Q8 90 10 104 Q14 116 28 110 Q42 104 42 88Z" fill="#a03a30" ${ln()}/><circle cx="31" cy="87" r="5" fill="#ff6a2a" ${ln()}/><circle cx="31" cy="87" r="2" fill="#fff0a0"/><path d="M11 106 L26 104 M14 103 v5 M18 102.6 v5 M22 102 v5" ${ln(1)}/>
  <path d="M58 110 Q54 74 66 62 Q86 58 94 76 Q98 96 94 118 Q76 124 58 110Z" fill="#9a3228" ${ln()}/><path d="M60 72 Q40 76 24 126 M94 78 Q110 100 106 146" fill="none" stroke="#2a0a08" stroke-width="10" stroke-linecap="round"/><path d="M60 72 Q40 76 24 126 M94 78 Q110 100 106 146" fill="none" stroke="#9a3228" stroke-width="7" stroke-linecap="round"/>
  <path d="M60 48 Q58 22 80 20 Q102 22 100 48 Q96 66 80 67 Q64 66 60 48Z" fill="#a83a2e" ${ln()}/><circle cx="72" cy="42" r="5" fill="#fff0c0" ${ln()}/><circle cx="89" cy="42" r="5" fill="#fff0c0" ${ln()}/><circle cx="71" cy="43" r="1.8" fill="#1a0604"/><circle cx="88" cy="43" r="1.8" fill="#1a0604"/>
  <path d="M66 54 Q80 50 95 54 Q90 63 80 63 Q70 63 66 54Z" fill="#2a0a08" ${ln()}/><path d="M69 54 l2 4 l3 -5 M78 53 l2 4 l3 -4 M87 53 l2 4 l3 -3" fill="#fff" ${ln(0.5)}/>
  <path d="M66 82 Q76 88 90 80 M64 92 Q78 98 92 90 M66 102 Q78 108 92 100 M40 122 Q56 116 66 130 M34 138 Q56 128 80 142" fill="none" stroke="#e8c8b0" stroke-width="1.8" opacity="0.75"/><path d="M72 28 Q78 24 86 28 M76 70 Q70 86 78 110 M22 140 Q30 124 44 118 M88 128 Q96 138 94 156" fill="none" stroke="#1a2030" stroke-width="1.6"/>`;

/** The Stoor Worm, whose yawn drew ships in, and on its coils the islands it was going to become. */
const stoorworm = (): string => `<path d="M8 160 Q4 118 34 116 Q62 118 58 160Z M66 160 Q66 122 90 122 Q114 126 114 160Z" fill="#2f6a5a" ${ln()}/><path d="M18 160 Q18 132 34 130 Q48 132 46 160Z M78 160 Q78 136 90 136 Q104 138 102 160Z" fill="#16343a"/>
  <path d="M20 120 l5 -12 l6 9 l6 -10 l5 12Z M80 125 l5 -10 l6 8 l7 -7 l3 10Z" fill="#7a9a4a" ${ln(0.8)}/>
  <path d="M36 130 Q22 90 34 60 Q44 26 74 24 Q104 24 110 50 L80 58 Q74 62 80 68 L108 78 Q100 98 76 98 Q64 104 68 130Z" fill="#3f8a72" ${ln()}/><path d="M110 50 L80 58 Q74 62 80 68 L108 78 Q96 64 110 50Z" fill="#6a1a1a" ${ln()}/>
  <path d="M106 51 l-2 8 l-5 -6 l-2 7 l-5 -5 l-2 6 l-5 -4 M104 77 l-1 -7 l-5 5 l-2 -6 l-5 4 l-2 -5" fill="#fff" ${ln(0.6)}/><path d="M92 63 q10 -3 14 4 q-6 2 -14 -4Z" fill="#c8402a"/>
  <circle cx="74" cy="41" r="6" fill="#f4e070" ${ln()}/><path d="M74 36 V46" stroke="#1a1208" stroke-width="2.4"/><path d="M46 38 L36 22 L54 30 L50 14 L64 25 L66 10 L76 24" fill="#c8b080" ${ln(0.9)}/>
  <path d="M40 66 Q50 62 60 68 M38 80 Q50 76 62 82 M38 94 Q50 90 62 96 M40 108 Q52 104 64 110" fill="none" stroke="#a8d8b0" stroke-width="1.8"/><path d="M4 154 q7 -5 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0" fill="none" stroke="#cfeef4" stroke-width="2"/>`;

/** The host of the unforgiven dead, flying from the west like starlings. */
const sluagh = (): string => {
  const face = (x: number, y: number, k: number, c: string) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 -6 Q-12 -20 0 -20 Q14 -20 14 -4 Q14 8 6 14 Q24 22 46 12 Q28 32 4 26 Q-10 22 -14 -6Z" fill="${c}" ${ln()}/><ellipse cx="-5" cy="-5" rx="3" ry="4.4" fill="#0a1416"/><ellipse cx="6" cy="-5" rx="3" ry="4.4" fill="#0a1416"/><ellipse cx="1" cy="7" rx="3.4" ry="5.4" fill="#0a1416"/><circle cx="-5" cy="-5" r="1" fill="#bff4d8"/><circle cx="6" cy="-5" r="1" fill="#bff4d8"/></g>`;
  return `<circle cx="84" cy="34" r="15" fill="#e8f0dc" opacity="0.8"/>${face(74, 48, 0.8, '#7a9a98')}${face(28, 62, 0.85, '#6a8a8c')}${face(84, 124, 0.9, '#7a9a98')}${face(56, 94, 1.5, '#a8c4bc')}${face(24, 134, 0.8, '#6a8a8c')}
    ${[[18, 28], [30, 20], [40, 32], [100, 74], [106, 88], [96, 60], [52, 24]].map(([x, y]) => `<path d="M${x - 5} ${y - 2} q3 -3 5 1 q2 -4 5 -1" fill="none" stroke="#0c1416" stroke-width="1.8"/>`).join('')}`;
};

/** Three of the Blue Men, up to the chest in the Minch, waiting for a rhyme. */
const bluemen = (): string => {
  const man = (x: number, y: number, k: number, c: string) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30 60 Q-28 26 -10 24 H10 Q28 26 30 60Z" fill="${c}" ${ln()}/><path d="M-18 0 Q-20 -26 0 -28 Q20 -26 18 0 Q16 20 0 24 Q-16 20 -18 0Z" fill="${c}" ${ln()}/>
    <path d="M-18 -2 Q-24 -28 -8 -34 Q8 -40 18 -26 Q24 -14 18 0 Q14 -16 0 -18 Q-14 -16 -18 -2Z" fill="#2c4a4a" ${ln()}/><path d="M-16 4 Q-14 34 0 42 Q14 34 16 4 Q8 12 0 10 Q-8 12 -16 4Z" fill="#8aa8a4" ${ln()}/>
    <circle cx="-7" cy="-3" r="3.4" fill="#f0f4d0" ${ln(0.8)}/><circle cx="7" cy="-3" r="3.4" fill="#f0f4d0" ${ln(0.8)}/><circle cx="-7" cy="-3" r="1.4" fill="#10202a"/><circle cx="7" cy="-3" r="1.4" fill="#10202a"/><path d="M-2 0 Q-4 6 2 6" fill="none" ${ln(1.2)}/><path d="M-6 12 Q0 16 6 12" fill="#5a1a1a" ${ln(1)}/></g>`;
  const water = (y: number, c: string) => `<path d="M0 ${y} q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V160 H0Z" fill="${c}" ${ln(1)}/>`;
  return `${man(28, 74, 0.72, '#3a6a96')}${man(94, 70, 0.72, '#3a6a96')}${water(108, '#2a5a7a')}${man(60, 88, 1.05, '#4a86b8')}${water(128, '#3a7a98')}<path d="M8 142 q8 -5 16 0 M40 148 q8 -5 16 0 M78 142 q8 -5 16 0" fill="none" stroke="#e8f8fb" stroke-width="1.8"/>`;
};

export const BEASTS = { blackbird, cusith, nuckelavee, stoorworm, sluagh, bluemen, hoardward: dragon('#5a7a34', '#e0c04a'), oakking: oak('#6a563c', '#4a7a3a') };

// ─── The gods and heroes ───────────────────────────────────────────────────

const PICT: Spec = { skin: 'fair', hair: 'black', style: 'wild', beard: 'short', head: 'woad' };

export const PORTRAITS: Record<string, Spec> = {
  // The Britons.
  'Govannon': { skin: 'ruddy', hair: 'brown', style: 'short', beard: 'long', head: 'none', robe: '#5a3a24', cloak: '#3a2a1e', hold: 'hammer', extra: 'apron', scene: 'forge' },
  'The Blackbird of Cilgwri': { beast: 'blackbird', scene: 'grove' },
  'Cei': { skin: 'ruddy', hair: 'red', style: 'short', beard: 'fork', head: 'helm', mail: true, robe: '#7a2a22', cloak: '#4a1a16', hold: 'torch', scene: 'storm' },
  'Olwen': { f: true, young: true, hair: 'gold', style: 'long', head: 'garland', robe: '#c8402f', cloak: '#f0ece0', hold: 'clover', scene: 'meadow' },
  'Ceridwen': { f: true, old: true, hair: 'grey', style: 'wild', head: 'hood', robe: '#3a2a4a', cloak: '#241a30', hold: 'cauldron', scene: 'night' },
  'Elen': { f: true, hair: 'brown', style: 'braids', head: 'diadem', robe: '#8a2a4a', cloak: '#d8b050', hold: 'road', scene: 'sun' },
  'Urien': { hair: 'black', style: 'long', beard: 'short', head: 'crown', mail: true, robe: '#2a3a5a', cloak: '#7a1a1a', hold: 'spear', pets: ['ravens'], scene: 'war' },
  'Beli': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'sunburst', robe: '#c8862a', cloak: '#8a3a1a', hold: 'shield', scene: 'sun' },
  'Boudica': { f: true, skin: 'ruddy', hair: 'red', style: 'wild', head: 'none', robe: '#3a6a4a', cloak: '#a8402a', hold: 'spear', scene: 'fire' },
  'Brân': { skin: 'ruddy', hair: 'black', style: 'wild', beard: 'long', head: 'crown', robe: '#3a4a34', cloak: '#22261e', hold: 'cauldron', pets: ['ravens'], scene: 'sea' },
  'Aneirin': { young: true, hair: 'brown', style: 'long', beard: 'none', head: 'none', robe: '#4a5a7a', cloak: '#c8b890', hold: 'harp', scene: 'war' },
  'Manawydan': { hair: 'grey', style: 'short', beard: 'short', head: 'cap', robe: '#6a4a2a', cloak: '#3a5a6a', hold: 'shoe', extra: 'apron', scene: 'meadow' },
  'Gwyn ap Nudd': { skin: 'pale', hair: 'white', style: 'long', beard: 'none', eye: 'glow', head: 'stag', robe: '#2a3a4a', cloak: '#d8e4ec', hold: 'horn', pets: ['wolves'], scene: 'night' },
  'Vortigern': { old: true, hair: 'grey', style: 'short', beard: 'fork', head: 'crown', robe: '#5a2a4a', cloak: '#2a1a26', hold: 'tower', scene: 'storm' },
  'Gwalchmai': { young: true, hair: 'gold', style: 'short', beard: 'short', head: 'circletgreen', mail: true, robe: '#3a7a4a', cloak: '#c8a03a', hold: 'sword', scene: 'snow' },
  'The Lady of the Lake': { f: true, young: true, skin: 'pale', hair: 'black', style: 'long', head: 'wave', robe: '#3a7a9a', cloak: '#cfe4ec', hold: 'sword', scene: 'sea' },
  'Lleu': { young: true, hair: 'gold', style: 'long', beard: 'none', head: 'sunburst', robe: '#e8dcc0', cloak: '#c8862a', hold: 'spear', scene: 'sun' },
  'Rhiannon': { f: true, hair: 'brown', style: 'long', head: 'veil', robe: '#d8a83a', cloak: '#f0e8d8', hold: 'horse', scene: 'meadow' },
  'Culhwch': { young: true, skin: 'ruddy', hair: 'brown', style: 'short', beard: 'none', head: 'none', robe: '#7a3a5a', cloak: '#5a1a3a', hold: 'boar', scene: 'grove' },
  'Merlin': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'hood', robe: '#2a3a6a', cloak: '#1c2646', hold: 'staff', eye: 'glow', scene: 'storm' },
  'Arthur': { hair: 'brown', style: 'long', beard: 'short', head: 'pendragon', mail: true, robe: '#a82a22', cloak: '#7a1a16', hold: 'sword', scene: 'sun' },
  // The Gaels.
  'Áine': { f: true, young: true, hair: 'red', style: 'long', head: 'garland', robe: '#e0a83a', cloak: '#4a8a3a', hold: 'torch', scene: 'sun' },
  'Amergin': { hair: 'brown', style: 'long', beard: 'long', head: 'none', robe: '#3a6a5a', cloak: '#d8d0bc', hold: 'wave', scene: 'sea' },
  'Fintan': { old: true, hair: 'white', style: 'wild', beard: 'long', head: 'none', robe: '#5a7a7a', cloak: '#3a4a4a', hold: 'fish', scene: 'sea' },
  'Flidais': { f: true, hair: 'red', style: 'braids', head: 'stag', robe: '#5a7a34', cloak: '#7a5a34', hold: 'bow', scene: 'grove' },
  'Medb': { f: true, hair: 'blond', style: 'long', head: 'crown', robe: '#a8283a', cloak: '#5a1a4a', hold: 'cow', scene: 'war' },
  'Finn': { hair: 'white', young: true, style: 'long', beard: 'none', head: 'none', robe: '#4a6a3a', cloak: '#8a6a3a', hold: 'spear', pets: ['wolves'], scene: 'grove' },
  'Midir': { skin: 'pale', hair: 'gold', style: 'long', beard: 'fork', head: 'diadem', robe: '#6a2a6a', cloak: '#3a1a4a', hold: 'swan', scene: 'night' },
  'Boann': { f: true, hair: 'brown', style: 'long', head: 'wave', robe: '#3a8aa8', cloak: '#e8f0f0', hold: 'fish', scene: 'sea' },
  'Ériu': { f: true, hair: 'red', style: 'long', head: 'diadem', robe: '#2f7a4a', cloak: '#d9b44a', hold: 'ring', scene: 'meadow' },
  'Tailtiu': { f: true, old: true, skin: 'ruddy', hair: 'grey', style: 'braids', head: 'corn', robe: '#8a6a3a', cloak: '#5a4a2a', hold: 'spade', scene: 'meadow' },
  'Nuada': { hair: 'blond', style: 'long', beard: 'short', head: 'crown', mail: true, robe: '#4a6a9a', cloak: '#c8d0dc', hold: 'hand', scene: 'war' },
  'The Morrígan': { f: true, skin: 'pale', hair: 'black', style: 'wild', eye: 'glow', head: 'none', robe: '#5a1420', cloak: '#141418', hold: 'spear', pets: ['ravens'], scene: 'war' },
  'Manannán': { hair: 'grey', style: 'long', beard: 'long', head: 'wave', robe: '#2a6a7a', cloak: '#8ac4c8', hold: 'wheel', scene: 'sea' },
  'Cú Chulainn': { young: true, skin: 'ruddy', hair: 'black', style: 'wild', beard: 'none', eye: 'glow', head: 'none', robe: '#a82a22', cloak: '#5a141a', hold: 'spear', scene: 'fire' },
  'Danu': { f: true, hair: 'gold', style: 'long', head: 'garland', robe: '#2f6a5a', cloak: '#1f4a4a', hold: 'earth', scene: 'grove' },
  'The Dagda': { skin: 'ruddy', hair: 'red', style: 'wild', beard: 'long', head: 'none', robe: '#7a5a34', cloak: '#4a3a22', hold: 'club', scene: 'meadow' },
  'Mug Ruith': { old: true, hair: 'white', style: 'long', beard: 'long', eye: 'blind', head: 'hood', robe: '#e0d8c4', cloak: '#4a4a3a', hold: 'wheel', scene: 'storm' },
  'Lugh': { young: true, hair: 'gold', style: 'long', beard: 'none', head: 'sunburst', mail: true, robe: '#3a8a4a', cloak: '#e0a83a', hold: 'spear', scene: 'sun' },
  // The Picts, and what they live beside.
  'Redcap': { race: 'dwarf', old: true, skin: 'stone', hair: 'grey', beard: 'long', eye: 'glow', head: 'redcap', robe: '#4a4438', cloak: '#2a2620', hold: 'spear', scene: 'cave' },
  'Drust': { ...PICT, robe: '#4a5a6a', cloak: '#2a3a4a', hold: 'sword', scene: 'war' },
  'Cruithne': { ...PICT, old: true, hair: 'grey', beard: 'long', robe: '#5a5a4a', cloak: '#3a5a7a', hold: 'crescent', scene: 'snow' },
  'Scáthach': { f: true, hair: 'black', style: 'braids', head: 'woad', mail: true, robe: '#3a3a4a', cloak: '#5a2a3a', hold: 'spear', scene: 'sea' },
  'Broichan': { ...PICT, old: true, hair: 'white', style: 'long', beard: 'long', head: 'hood', robe: '#d8d4c4', cloak: '#3a4a3a', hold: 'staff', scene: 'storm' },
  'The Cù Sìth': { beast: 'cusith', scene: 'night' },
  'The Blue Men': { beast: 'bluemen', scene: 'storm' },
  'Calgacus': { ...PICT, hair: 'red', robe: '#6a3a2a', cloak: '#3a4a34', hold: 'banner', scene: 'war' },
  'Bridei': { ...PICT, hair: 'brown', style: 'long', head: 'crown', robe: '#3a5a8a', cloak: '#6a4a2a', hold: 'beast', scene: 'snow' },
  'Talorc': { ...PICT, hair: 'red', beard: 'long', robe: '#5a4a5a', cloak: '#3a2a3a', hold: 'mirror', scene: 'cave' },
  'The Sluagh': { beast: 'sluagh', scene: 'hel' },
  'Nicnevin': { f: true, skin: 'pale', hair: 'grey', style: 'wild', eye: 'glow', head: 'hat', robe: '#3a2a3a', cloak: '#1c1822', hold: 'moon', scene: 'night' },
  'The Washer at the Ford': { f: true, skin: 'frost', hair: 'white', style: 'long', head: 'veil', robe: '#4a6a5a', cloak: '#c8d4cc', hold: 'shirt', scene: 'hel' },
  'Assipattle': { young: true, skin: 'ruddy', hair: 'blond', style: 'wild', beard: 'none', head: 'none', robe: '#7a7468', cloak: '#4a4a44', hold: 'flame', scene: 'fire' },
  'The Nuckelavee': { beast: 'nuckelavee', scene: 'sea' },
  'The Stoor Worm': { beast: 'stoorworm', scene: 'storm' },
  'Crom Dubh': { race: 'giant', old: true, skin: 'stone', hair: 'black', style: 'wild', beard: 'long', head: 'corn', robe: '#3a3026', cloak: '#1e1a16', hold: 'wheat', scene: 'cave' },
  'The Cailleach': { race: 'giant', f: true, old: true, skin: 'frost', hair: 'white', style: 'wild', eye: 'patch', head: 'veil', robe: '#4a5a6a', cloak: '#8aa0b0', hold: 'hammer', scene: 'ice' },
  'Bride': { f: true, young: true, hair: 'gold', style: 'long', head: 'garland', robe: '#f0ece0', cloak: '#4a8ac0', hold: 'flame', scene: 'meadow' },
  // The Saxons.
  'Scyld': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'crown', robe: '#4a5a7a', cloak: '#c8a03a', hold: 'ship', scene: 'sea' },
  'Hengest': { hair: 'blond', style: 'long', beard: 'fork', head: 'helm', mail: true, robe: '#7a5a2a', cloak: '#3a2a1a', hold: 'horse', scene: 'sea' },
  'Widsith': { hair: 'brown', style: 'short', beard: 'short', head: 'cap', robe: '#6a4a6a', cloak: '#4a6a5a', hold: 'harp', scene: 'night' },
  'Weland': { skin: 'ruddy', hair: 'black', style: 'short', beard: 'long', head: 'none', robe: '#4a3a2e', cloak: '#2a2420', hold: 'anvil', extra: 'apron', scene: 'forge' },
  'Wade': { race: 'giant', skin: 'ruddy', hair: 'grey', style: 'wild', beard: 'long', head: 'none', robe: '#3a5a6a', cloak: '#2a3a44', hold: 'wave', scene: 'sea' },
  'Eostre': { f: true, young: true, hair: 'gold', style: 'braids', head: 'garland', robe: '#e8b8b0', cloak: '#a8c86a', hold: 'hare', scene: 'meadow' },
  'Ælle': { hair: 'blond', style: 'short', beard: 'long', head: 'boarhelm', mail: true, robe: '#8a3a2a', cloak: '#4a2a1a', hold: 'axe', scene: 'war' },
  'Tiw': { hair: 'blond', style: 'long', beard: 'short', head: 'helm', mail: true, robe: '#5a5a6a', cloak: '#8a2a2a', hold: 'sword', extra: 'stump', scene: 'war' },
  'Offa': { young: true, hair: 'brown', style: 'long', beard: 'short', head: 'crown', robe: '#3a6a5a', cloak: '#c89a3a', hold: 'sword', scene: 'meadow' },
  'Sigemund': { hair: 'red', style: 'wild', beard: 'short', head: 'none', mail: true, robe: '#5a3a3a', cloak: '#7a6a5a', hold: 'sword', pets: ['wolves'], scene: 'cave' },
  'Ing': { hair: 'gold', style: 'long', beard: 'long', head: 'corn', robe: '#6a8a3a', cloak: '#c8a040', hold: 'wagon', scene: 'sun' },
  'Wiglaf': { young: true, hair: 'blond', style: 'short', beard: 'none', head: 'helm', mail: true, robe: '#4a6a8a', cloak: '#6a4a2a', hold: 'shield', scene: 'fire' },
  'The Dragon of the Barrow': { beast: 'hoardward', scene: 'cave' },
  'Frige': { f: true, hair: 'blond', style: 'braids', head: 'veil', robe: '#4a6aa0', cloak: '#e8dcc0', hold: 'key', scene: 'night' },
  'Thunor': { skin: 'ruddy', hair: 'red', style: 'wild', beard: 'long', head: 'none', robe: '#7a3a22', cloak: '#3a3a4a', hold: 'hammer', scene: 'storm' },
  'Woden': { old: true, hair: 'grey', style: 'long', beard: 'long', eye: 'patch', head: 'hat', robe: '#3a4a6a', cloak: '#23304a', hold: 'spear', pets: ['ravens'], scene: 'night' },
  'Beowulf': { hair: 'blond', style: 'long', beard: 'long', head: 'boarhelm', mail: true, robe: '#2f5a7a', cloak: '#8a6a2a', hold: 'arm', scene: 'cave' },
  'Hrothgar': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'crown', robe: '#8a2a2a', cloak: '#d9b44a', hold: 'hall', scene: 'sun' },
  'Garsecg': { old: true, skin: 'pale', hair: 'grey', style: 'wild', beard: 'long', head: 'wave', robe: '#1f4a5a', cloak: '#16343e', hold: 'spear', scene: 'sea' },
};
HEADGEAR.circletgreen = () => `<path d="M42 59 Q60 48 78 59 L78 54 Q60 43 42 54Z" fill="#3f9a4a" ${ln(1)}/><path d="M44 56 Q60 46 76 56" fill="none" stroke="${GOLD}" stroke-width="1.4"/><circle cx="60" cy="50" r="2.4" fill="${GOLD}" ${ln(0.6)}/>`;

export const PATH_REALMS: Record<PathId, Scene> = { aesir: 'war', vanir: 'meadow', jotnar: 'snow', dvergar: 'forge' };

// ─── Signs ─────────────────────────────────────────────────────────────────

const { book, banner, club, axe, shield, horse, spade } = ARDA;
export const EMBLEMS: Record<string, string> = {
  book, banner, club, axe, shield, horse, spade,
  cauldron: '<path d="M8 18 H40 Q44 42 24 42 Q4 42 8 18Z" fill="currentColor"/><path d="M6 18 H42 M14 40 L11 46 M34 40 L37 46 M10 22 Q2 24 6 32 M38 22 Q46 24 42 32"/><path d="M16 13 Q13 9 17 5 M24 13 Q21 8 25 3 M32 13 Q29 9 33 5"/>',
  torch: '<path d="M20 24 L22 46 H26 L28 24Z" fill="currentColor"/><path d="M17 24 H31"/><path d="M24 2 Q36 12 30 21 H18 Q13 14 19 9 Q20 13 22 13 Q25 8 24 2Z" fill="currentColor"/>',
  clover: '<path d="M24 22 Q14 20 15 12 Q19 6 24 13 Q29 6 33 12 Q34 20 24 22Z M22 24 Q18 34 10 31 Q6 25 13 22 Q8 16 15 14 M26 24 Q30 34 38 31 Q42 25 35 22 Q40 16 33 14" fill="currentColor"/><path d="M24 22 Q24 36 30 45"/>',
  road: '<path d="M4 44 L20 8 H28 L44 44Z"/><path d="M24 12 V18 M24 23 V30 M24 35 V43"/><path d="M4 16 H14 M34 16 H44" stroke-width="1.4"/>',
  shoe: '<path d="M8 12 H22 L24 24 Q38 26 42 34 V39 H8Z" fill="currentColor"/><path d="M6 43 H43"/><path d="M8 17 H22" stroke-width="1.4"/>',
  tower: '<path d="M14 46 L16 16 H32 L34 46Z" fill="currentColor"/><path d="M12 16 V7 H17 V11 H21 V7 H27 V11 H31 V7 H36 V16Z"/><path d="M4 46 H44"/>',
  cow: '<path d="M12 18 Q4 16 5 7 Q9 13 17 13 H31 Q39 13 43 7 Q44 16 36 18 Q35 32 30 39 H18 Q13 32 12 18Z" fill="currentColor"/><path d="M18 39 Q18 45 24 45 Q30 45 30 39"/><path d="M12 19 L5 23 M36 19 L43 23"/>',
  swan: '<path d="M6 32 Q22 22 30 30 Q36 24 30 17 Q25 9 33 5 Q42 5 41 13 L46 16 L40 17 Q37 18 41 28 Q42 42 24 43 Q8 43 6 32Z" fill="currentColor"/><path d="M3 47 H45" stroke-width="1.6"/>',
  wheel: '<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="5" fill="currentColor"/><path d="M24 5 V19 M24 29 V43 M5 24 H19 M29 24 H43 M10.6 10.6 L20.4 20.4 M27.6 27.6 L37.4 37.4 M37.4 10.6 L27.6 20.4 M20.4 27.6 L10.6 37.4"/>',
  crescent: '<path d="M6 32 Q8 8 24 8 Q40 8 42 32 Q34 20 24 20 Q14 20 6 32Z" fill="currentColor"/><path d="M10 6 L24 42 L38 6 M8 12 L10 6 L16 8 M40 12 L38 6 L32 8"/>',
  beast: '<path d="M6 12 Q12 4 19 10 L30 10 Q42 10 42 22 Q42 32 36 34 Q34 40 39 42 Q42 38 40 36 M19 10 Q24 16 20 22 Q14 28 16 38 Q20 44 24 40 Q22 36 20 38" /><path d="M6 12 Q3 20 9 26 Q12 22 11 16" fill="currentColor"/><circle cx="14" cy="11" r="1.6" fill="currentColor"/>',
  mirror: '<circle cx="24" cy="16" r="12"/><circle cx="24" cy="16" r="6.4" fill="currentColor"/><path d="M24 28 V32"/><circle cx="24" cy="35" r="3"/><circle cx="24" cy="43" r="3"/>',
  shirt: '<path d="M16 6 L4 14 L9 22 L14 19 V42 H34 V19 L39 22 L44 14 L32 6 Q24 13 16 6Z"/><path d="M20 26 q4 5 0 9 q-4 -4 0 -9Z M29 30 q3 4 0 7 q-3 -3 0 -7Z" fill="currentColor"/>',
  hare: '<path d="M20 20 Q8 10 13 3 Q21 6 24 18 Q24 6 31 3 Q36 10 28 20 Q38 26 35 38 Q30 46 24 45 Q12 44 12 32 Q12 24 20 20Z" fill="currentColor"/>',
  wagon: '<path d="M5 14 H40 L36 30 H9Z" fill="currentColor"/><circle cx="14" cy="36" r="7"/><circle cx="33" cy="36" r="7"/><path d="M40 20 H46"/>',
  arm: '<path d="M10 4 L20 4 Q24 16 20 24 L34 34 L42 30 L45 34 L40 38 L45 42 L38 43 L35 46 L29 41 L12 32 Q6 18 10 4Z" fill="currentColor"/>',
  hall: '<path d="M4 24 L24 8 L44 24 M8 22 V42 H40 V22" /><path d="M20 42 V30 H28 V42Z" fill="currentColor"/><path d="M24 8 L16 3 M24 8 L32 3 M14 3 L17 7 M34 3 L31 7"/>',
};
/** Each is known by what the portrait holds, and the beasts by themselves. */
export const GOD_EMBLEMS: Record<string, string> = {
  ...Object.fromEntries(Object.entries(PORTRAITS).filter(([, p]) => p.hold).map(([god, p]) => [god, p.hold!])),
  'The Blackbird of Cilgwri': 'bird', 'The Cù Sìth': 'wolf', 'The Blue Men': 'wave', 'The Sluagh': 'skull', 'The Nuckelavee': 'horse', 'The Stoor Worm': 'serpent', 'The Dragon of the Barrow': 'serpent',
};

// ─── Frames ────────────────────────────────────────────────────────────────

/** Interlace, as on a brooch; edges run from x = 20 to 40, and are tiled. */
const KNOT = (a: string, b: string) => path('M20 5 C25 5 25 15 30 15 S35 5 40 5', a, 2) + path('M20 15 C25 15 25 5 30 5 S35 15 40 15', b, 2);
const WAVES = (a: string) => path('M20 14 Q23 4 28 8 Q31 11 27.6 12.4 M30 14 Q33 4 38 8 Q41 11 37.6 12.4', a, 1.7);
const SPIRALS = (a: string, b: string) => path('M20 10 Q24 2 29 7 Q31 12 26.6 12.6 Q24 11 26.4 9.4 M40 10 Q36 18 31 13 Q29 8 33.4 7.4 Q36 9 33.6 10.6', a, 1.5) + `<circle cx="30" cy="10" r="1" fill="${b}"/>`;
const GARNETS = (a: string, b: string) => `<path d="M20 5 H40 M20 15 H40" stroke="${a}" stroke-width="1.4"/>${[21, 26, 31, 36].map((x) => `<path d="M${x} 7 H${x + 3} L${x + 4} 10 L${x + 3} 13 H${x} L${x + 1} 10Z" fill="${b}" stroke="${a}" stroke-width="0.6"/>`).join('')}`;
const triskele = (a: string, b: string) => [0, 120, 240].map((t) => `<path d="M10 10 Q6 8 7 4 Q9 0.6 12.4 2.6 Q14 5 11.6 6.2" fill="none" stroke="${a}" stroke-width="1.9" stroke-linecap="round" transform="rotate(${t} 10 10)"/>`).join('') + `<circle cx="10" cy="10" r="1.7" fill="${b}"/>`;
const knotCorner = (a: string, b: string) => path('M3 10 C3 2 17 2 17 10 S3 18 3 10', a, 2) + path('M10 3 C2 3 2 17 10 17 S18 3 10 3', b, 2);

export const THEMES = {
  neutral: { band: '#1a241c', line: '#a8843a', accent: '#e0c070', gem: '#4a9a5a', edge: KNOT('#c89a3a', '#7aa86a'), corner: triskele('#e0c070', '#4a9a5a') },
  aesir: { band: '#331414', line: '#c8923a', accent: '#f0d080', gem: '#c8302a', edge: KNOT('#d9b44a', '#c0483a'), corner: knotCorner('#f0d080', '#c8402f') },
  vanir: { band: '#0f2c1e', line: '#8ab05a', accent: '#e8d890', gem: '#3fa85a', edge: WAVES('#e0c060'), corner: triskele('#e8d890', '#5ac47a') },
  jotnar: { band: '#14202e', line: '#6a8aa8', accent: '#cfe0ea', gem: '#4a86d0', edge: SPIRALS('#8ab4d8', '#e8f4fa'), corner: `<path d="M2 14 Q3 3 10 3 Q17 3 18 14 Q14 9 10 9 Q6 9 2 14Z" fill="#8ab4d8"/><path d="M5 4 L10 18 L15 4" fill="none" stroke="#e8f4fa" stroke-width="1.4"/>` },
  dvergar: { band: '#2c1c10', line: '#d0a040', accent: '#f4d070', gem: '#b01f2a', edge: GARNETS('#d9b44a', '#a8202a'), corner: `<path d="M10 1 L19 10 L10 19 L1 10Z" fill="#a8202a" stroke="#d9b44a" stroke-width="1.8"/><path d="M10 6 L14 10 L10 14 L6 10Z" fill="#d9b44a"/>` },
};
