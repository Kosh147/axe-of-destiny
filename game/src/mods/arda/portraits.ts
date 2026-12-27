// Portraits, signs and frames of the powers of Arna, in the manner of ui/portraits.ts and ui/art.ts.
// Their names are cut in the same runes as in the saga: the dwarves of this world would have it no other way.

import type { PathId } from '../../core/types';
import { ln, type Scene, type Spec } from '../../ui/portraits';

const GOLD = '#d9b44a';

export const SIGNS: Record<PathId, string> = { aesir: 'ᛉ', vanir: 'ᛝ', jotnar: 'ᛇ', dvergar: 'ᛟ' };

// ─── Headgear and beasts ───────────────────────────────────────────────────

export const HEADGEAR: Record<string, (cloak: string) => string> = {
  // The White Tower's crown: a tall helm with wings.
  whitecrown: () => `<path d="M41 62 Q41 42 60 34 Q79 42 79 62Z" fill="#eef1f4" ${ln()}/><path d="M60 34 V60" stroke="#8a929c" stroke-width="0.9"/>
    <path d="M42 56 Q30 52 24 34 Q32 38 34 36 Q36 28 34 22 Q44 30 48 44Z M78 56 Q90 52 96 34 Q88 38 86 36 Q84 28 86 22 Q76 30 72 44Z" fill="#fff" ${ln()}/>
    <path d="M30 40 Q38 48 44 50 M35 32 Q40 40 46 46 M90 40 Q82 48 76 50 M85 32 Q80 40 74 46" fill="none" stroke="#9aa4b0" stroke-width="1"/>
    <rect x="40" y="56" width="40" height="6" rx="1.5" fill="${GOLD}" ${ln(1)}/><circle cx="60" cy="59" r="2.6" fill="#2f5a9a" ${ln(0.7)}/>`,
  // A band of silver with a star that is not quite a jewel.
  star: () => `<path d="M42 59 Q60 48 78 59 L78 55 Q60 44 42 55Z" fill="#dfe8f0" ${ln(1)}/><circle cx="60" cy="46" r="13" fill="#fff" opacity="0.22"/>
    <path d="M60 30 L62.6 43 L74 46 L62.6 49 L60 60 L57.4 49 L46 46 L57.4 43Z" fill="#fff" ${ln(0.8)}/><circle cx="60" cy="46" r="2.4" fill="#cfe6ff"/>`,
  // The Iron Crown of Morhoth, and the three jewels that were never his.
  ironcrown: () => `<path d="M36 62 L30 26 L44 44 L48 18 L60 40 L72 18 L76 44 L90 26 L84 62 Q60 50 36 62Z" fill="#3a3c44" ${ln()}/><path d="M40 58 Q60 48 80 58" fill="none" stroke="#7a7e8a" stroke-width="1.2"/>
    ${[[46, 49], [60, 45], [74, 49]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#e8f4ff" opacity="0.3"/><path d="M${x} ${y - 5} L${x + 3.6} ${y} L${x} ${y + 5} L${x - 3.6} ${y}Z" fill="#fff" ${ln(0.8)}/>`).join('')}`,
  // A crown of black thorns, and coals within.
  ashcrown: () => `<path d="M34 64 L26 34 L42 48 L42 22 L54 44 L60 14 L66 44 L78 22 L78 48 L94 34 L86 64 Q60 48 34 64Z" fill="#26242b" ${ln()}/>
    <path d="M42 52 L43 34 M60 44 V26 M78 52 L77 34" stroke="#ff7a2a" stroke-width="1.6" stroke-linecap="round"/><path d="M38 60 Q60 46 82 60" fill="none" stroke="#ff9a3a" stroke-width="1.4" stroke-dasharray="3 3"/>`,
  // Orcs: a cooking pot, dented, worn with the handle to the back.
  pot: () => `<path d="M40 62 Q36 36 60 34 Q84 36 80 62Z" fill="#5f5148" ${ln()}/><path d="M58 34 L60 16 L64 34Z" fill="#8a8f96" ${ln()}/><path d="M36 60 Q60 52 84 60 L84 66 Q60 58 36 66Z" fill="#473c35" ${ln()}/>
    <path d="M82 52 Q98 50 100 42" fill="none" ${ln(5)}/><path d="M82 52 Q98 50 100 42" fill="none" stroke="#6b5b50" stroke-width="3"/>
    <path d="M46 46 L54 52 M70 40 L66 50" stroke="#2a2018" stroke-width="1.2"/><g fill="#a89a80">${[44, 54, 66, 76].map((x) => `<circle cx="${x}" cy="${x < 50 || x > 70 ? 61 : 59}" r="1.5"/>`).join('')}</g>`,
  // Halflings: a mop of curls.
  curls: (c) => `<g fill="${c}" ${ln(0.9)}>${[[42, 62, 7], [40, 52, 7], [46, 43, 8], [56, 38, 8], [67, 39, 8], [76, 45, 7.5], [80, 54, 7], [78, 63, 6.5], [52, 49, 7], [63, 47, 7], [72, 53, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
    <g fill="none" stroke="#2a1a0c" stroke-width="0.8" opacity="0.6">${[[46, 43], [56, 38], [67, 39], [76, 45], [52, 49], [63, 47]].map(([x, y]) => `<path d="M${x - 3} ${y + 1} q3 -5 6 0 q-1 4 -4 2"/>`).join('')}</g>`,
  // A baker's cloth cap.
  bonnet: (c) => `<path d="M39 64 Q30 40 60 32 Q90 40 81 64 Q60 50 39 64Z" fill="${c}" ${ln()}/><path d="M38 64 Q60 48 82 64 L83 58 Q60 43 37 58Z" fill="#fff" ${ln(1)}/><path d="M46 42 Q52 48 52 54 M60 36 V50 M74 42 Q68 48 68 54" fill="none" ${ln(0.8)}/>`,
  // A hood that has swallowed the face, all but the eyes.
  hollow: (c) => `<path d="M32 104 Q28 34 60 26 Q92 34 88 104 Q76 112 60 112 Q44 112 32 104Z" fill="${c}" ${ln()}/><path d="M42 96 Q38 50 60 44 Q82 50 78 96 Q60 106 42 96Z" fill="#06060a"/>
    <circle cx="52" cy="70" r="6" fill="#9fc4ff" opacity="0.3"/><circle cx="68" cy="70" r="6" fill="#9fc4ff" opacity="0.3"/><circle cx="52" cy="70" r="2" fill="#eaf3ff"/><circle cx="68" cy="70" r="2" fill="#eaf3ff"/>`,
};

const leafTuft = (x: number, y: number, k: number, c: string) => `<path d="M${x - 13 * k} ${y + 5 * k} Q${x - 18 * k} ${y - 4 * k} ${x - 9 * k} ${y - 8 * k} Q${x - 5 * k} ${y - 17 * k} ${x + 4 * k} ${y - 12 * k} Q${x + 15 * k} ${y - 13 * k} ${x + 14 * k} ${y - 2 * k} Q${x + 17 * k} ${y + 8 * k} ${x + 5 * k} ${y + 9 * k} Q${x - 5 * k} ${y + 13 * k} ${x - 13 * k} ${y + 5 * k}Z" fill="${c}" ${ln()}/>
  <path d="M${x - 8 * k} ${y} q3 -4 6 0 M${x + 1 * k} ${y - 5 * k} q3 -4 6 0 M${x + 2 * k} ${y + 3 * k} q3 -4 6 0" fill="none" stroke="#fff" stroke-width="1" opacity="0.4"/>`;
/** An oak with a face in the bark; `hate` for the one that has had enough. */
export const oak = (bark: string, leaf: string, hate = false, axe = false) => (): string => `
  <path d="M38 92 Q18 84 16 60 Q12 50 6 46 M16 60 Q22 50 20 40 M82 92 Q102 84 104 58 Q108 48 114 44 M104 58 Q98 48 100 36" fill="none" stroke="#2a1a0c" stroke-width="10" stroke-linecap="round"/>
  <path d="M38 92 Q18 84 16 60 Q12 50 6 46 M16 60 Q22 50 20 40 M82 92 Q102 84 104 58 Q108 48 114 44 M104 58 Q98 48 100 36" fill="none" stroke="${bark}" stroke-width="7" stroke-linecap="round"/>
  ${hate ? '<path d="M40 40 L30 14 M48 34 L46 6 M60 32 L62 4 M72 34 L80 10 M80 40 L94 20 M46 18 L38 10 M62 16 L70 8" stroke="#2a1a0c" stroke-width="5" stroke-linecap="round"/>' : ''}
  ${leafTuft(24, 34, hate ? 0.5 : 1.1, leaf)}${leafTuft(96, 32, hate ? 0.5 : 1.1, leaf)}${hate ? '' : leafTuft(60, 20, 1.5, leaf)}
  <path d="M34 164 Q40 120 36 84 Q32 54 44 40 Q60 28 76 40 Q88 54 84 84 Q80 120 86 164Z" fill="${bark}" ${ln()}/>
  <path d="M34 164 Q40 120 36 84 Q32 54 44 40 Q42 90 48 164Z" fill="#1a0f06" opacity="0.2"/>
  <path d="M42 120 Q46 134 43 156 M54 126 Q56 142 53 160 M68 122 Q66 138 70 158 M78 112 Q75 130 79 150 M40 60 Q43 70 41 84 M80 58 Q77 70 80 86" fill="none" stroke="#2a1a0c" stroke-width="1.4" opacity="0.6"/>
  <ellipse cx="50" cy="70" rx="6.5" ry="${hate ? 4.5 : 6}" fill="#1c120a"/><ellipse cx="70" cy="70" rx="6.5" ry="${hate ? 4.5 : 6}" fill="#1c120a"/><circle cx="51" cy="70.5" r="2.6" fill="${hate ? '#ff6a2a' : '#d8f07a'}"/><circle cx="71" cy="70.5" r="2.6" fill="${hate ? '#ff6a2a' : '#d8f07a'}"/>
  <path d="${hate ? 'M40 58 L58 66 M80 58 L62 66' : 'M41 62 Q50 56 58 62 M62 62 Q70 56 79 62'}" ${ln(4.5)}/>
  <path d="M57 72 Q50 88 56 91 H65 Q70 88 63 72Z" fill="${bark}" ${ln()}/>
  ${hate ? '<path d="M44 102 L52 98 L56 104 L61 98 L66 104 L70 98 L77 102 Q60 116 44 102Z" fill="#160c06" ' + ln() + '/>'
    : `<path d="M46 100 Q60 106 74 100" fill="none" ${ln(2)}/><path d="M42 98 Q40 122 50 138 Q52 128 56 142 Q60 130 64 142 Q68 128 71 138 Q80 122 78 98 Q70 112 60 108 Q50 112 42 98Z" fill="${leaf}" ${ln()}/><path d="M50 112 V126 M60 114 V130 M70 112 V126" stroke="#fff" stroke-width="1" opacity="0.4"/>`}
  ${axe ? '<path d="M70 150 L104 120" stroke="#2a1a0c" stroke-width="7" stroke-linecap="round"/><path d="M70 150 L104 120" stroke="#9a7448" stroke-width="4" stroke-linecap="round"/><path d="M64 142 Q60 152 70 160 L78 148 L72 138Z" fill="#b8c0c8" ' + ln() + '/>' : ''}`;

/** The Spinner: eight legs, eight eyes, and a hanging parcel. */
const spider = (): string => `<g stroke="#dfe3ea" stroke-width="0.9" opacity="0.65" fill="none"><path d="M0 0 L120 160 M120 0 L0 160 M60 0 V160 M0 80 H120"/><path d="M36 48 L60 40 L84 48 L92 80 L84 112 L60 120 L36 112 L28 80Z M16 21 L60 8 L104 21 L118 80 L104 139 L60 152 L16 139 L2 80Z"/></g>
  <path d="${[[-1, 14, 46, 8, 16], [-1, 8, 72, 2, 104], [-1, 14, 100, 8, 140], [-1, 28, 122, 26, 158]].map(([, x, y, X, Y]) => `M48 88 Q${x} ${y} ${X} ${Y} M72 88 Q${120 - x} ${y} ${120 - X} ${Y}`).join(' ')}" fill="none" stroke="#1a1216" stroke-width="7" stroke-linecap="round"/>
  <path d="${[[14, 46, 8, 16], [8, 72, 2, 104], [14, 100, 8, 140], [28, 122, 26, 158]].map(([x, y, X, Y]) => `M48 88 Q${x} ${y} ${X} ${Y} M72 88 Q${120 - x} ${y} ${120 - X} ${Y}`).join(' ')}" fill="none" stroke="#4a3a46" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="60" cy="58" rx="28" ry="26" fill="#3a2c38" ${ln()}/><path d="M60 40 L68 52 L60 62 L68 74 H52 L60 62 L52 52Z" fill="#a8322a" ${ln(0.8)}/><path d="M42 46 Q48 38 56 36" fill="none" stroke="#fff" stroke-width="2" opacity="0.3"/>
  <ellipse cx="60" cy="98" rx="21" ry="19" fill="#4a3a46" ${ln()}/>
  ${[[52, 96, 4.6], [68, 96, 4.6], [44, 92, 2.8], [76, 92, 2.8], [54, 86, 2.4], [66, 86, 2.4], [48, 104, 2], [72, 104, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e2431a" ${ln(0.7)}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.3}" fill="#fff"/>`).join('')}
  <path d="M53 112 Q48 126 55 130 Q58 122 58 113Z M67 112 Q72 126 65 130 Q62 122 62 113Z" fill="#e8dcc0" ${ln()}/><path d="M60 134 V142" stroke="#dfe3ea" stroke-width="1"/>
  <path d="M50 142 Q60 136 70 142 Q74 152 66 162 H54 Q46 152 50 142Z" fill="#dfe3ea" ${ln()}/><path d="M50 146 L70 150 M49 152 L69 156 M70 144 L50 152" stroke="#8a90a0" stroke-width="0.9"/>`;

/** What the dwarves woke: fire in the shape of a grudge, with a chain about it. */
const chained = (): string => `<path d="M20 160 Q8 110 28 84 Q22 62 34 40 Q38 58 46 54 Q42 26 60 6 Q78 26 74 54 Q82 58 86 40 Q98 62 92 84 Q112 110 100 160Z" fill="#c8340f" ${ln()}/>
  <path d="M32 160 Q24 118 40 94 Q38 74 48 66 Q50 40 60 26 Q70 40 72 66 Q82 74 80 94 Q96 118 88 160Z" fill="#ff8a1f"/><path d="M46 160 Q42 128 52 108 Q60 98 68 108 Q78 128 74 160Z" fill="#ffd050"/>
  <path d="M42 78 Q30 68 20 46 Q36 56 48 62Z M78 78 Q90 68 100 46 Q84 56 72 62Z" fill="#2a1a18" ${ln()}/><path d="M40 78 Q44 58 60 58 Q76 58 80 78 Q80 98 60 106 Q40 98 40 78Z" fill="#3a1610" ${ln()}/>
  <path d="M46 74 L57 80 L48 84Z M74 74 L63 80 L72 84Z" fill="#fff0a0"/><path d="M48 92 L53 89 L57 93 L61 89 L65 93 L72 91 Q60 102 48 92Z" fill="#ffb03a"/><path d="M50 64 L54 72 M70 64 L64 72" stroke="#ff7a1f" stroke-width="1.4"/>
  ${[[18, 126, 20], [32, 132, 8], [46, 135, -4], [60, 136, 4], [74, 135, -4], [88, 132, -10], [102, 126, -20]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5.6" fill="none" stroke="#2a1a0c" stroke-width="6" transform="rotate(${a} ${x} ${y})"/><ellipse cx="${x}" cy="${y}" rx="9" ry="5.6" fill="none" stroke="#9aa2ad" stroke-width="3.4" transform="rotate(${a} ${x} ${y})"/>`).join('')}`;

/** The dragon of the North's portraits in other scales. */
export const dragon = (skin: string, belly: string) => (): string => `<path d="M18 112 Q24 64 60 56 Q92 50 104 66 L88 70 Q102 76 104 88 L74 86 Q62 104 40 116Z" fill="${skin}" ${ln()}/>
        <path d="M46 62 L36 34 L54 56 M64 56 L62 28 L74 54" fill="#e8dcc0" ${ln(1)}/>
        <path d="M74 86 L78 92 L82 86 L86 92 L90 86 M88 70 L92 66 L96 70" fill="#fff" ${ln(0.6)}/>
        <path d="M72 62 L84 64 L74 68Z" fill="#ffcf3a" ${ln(0.8)}/>
        <path d="M30 80 Q40 74 52 80 M28 94 Q40 88 52 94" stroke="${belly}" stroke-width="1.4" fill="none"/>
        <path d="M104 78 Q112 70 110 60" stroke="#ff8a2a" stroke-width="2" fill="none"/>
        ${[[30, 140], [44, 136], [58, 142], [72, 138], [86, 142], [38, 146], [66, 147], [94, 146]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="3" fill="#e0b040" ${ln(0.7)}/>`).join('')}`;

export const BEASTS = { smaug: dragon('#b02a1c', '#f0b24a'), glaurung: dragon('#b8862a', '#6a3a12'), ancalagon: dragon('#26242c', '#7a6a8a'), oak: oak('#7a5c3c', '#5c8f3a'), axeoak: oak('#6e5236', '#4f7f34', false, true), blackroot: oak('#3a332e', '#5a4a2a', true), spider, chained };

// ─── The powers of Arna ────────────────────────────────────────────────────────────

const DWARF: Spec = { race: 'dwarf', skin: 'ruddy', beard: 'long' };
const ORC: Spec = { race: 'giant', skin: 'moss', hair: 'black', beard: 'none', head: 'none' };

export const PORTRAITS: Record<string, Spec> = {
  'Bëvor': { old: true, hair: 'grey', style: 'long', beard: 'long', head: 'none', robe: '#6a5234', cloak: '#8a6a44', hold: 'flame', scene: 'night' },
  'Húrvin': { hair: 'gold', style: 'long', beard: 'short', head: 'dhelm', mail: true, robe: '#4a4a3a', cloak: '#2f4f6a', hold: 'axe', scene: 'war' },
  'Círvan': { race: 'elf', old: true, hair: 'white', style: 'long', beard: 'long', head: 'none', robe: '#5a7a8a', cloak: '#c8d4dc', hold: 'ship', scene: 'sea' },
  'Glorvindel': { race: 'elf', young: true, hair: 'gold', style: 'long', beard: 'none', eye: 'glow', head: 'diadem', mail: true, robe: '#4a7a3a', cloak: '#e0b840', hold: 'sword', scene: 'sun' },
  'Fingalfin': { race: 'elf', hair: 'black', style: 'long', beard: 'none', head: 'crown', mail: true, robe: '#2a4a9a', cloak: '#c8ccd8', hold: 'sword', scene: 'ice' },
  'Ulfeng': { race: 'man', skin: 'ruddy', hair: 'black', style: 'long', beard: 'fork', head: 'helm', robe: '#6a4a1a', cloak: '#3a2a22', hold: 'coins', scene: 'war' },
  'Bulg': { race: 'giant', skin: 'stone', hair: 'black', style: 'none', beard: 'none', eye: 'glow', head: 'horns', mail: true, robe: '#3a3436', cloak: '#2a2226', hold: 'club', scene: 'cave' },
  'Glorung': { beast: 'glaurung', scene: 'fire' },
  'Bombor': { ...DWARF, hair: 'red', beard: 'braid', head: 'hood', cloak: '#6a9a5a', robe: '#8a7a3a', hold: 'bread' },
  'Bavin': { ...DWARF, old: true, hair: 'white', beard: 'fork', head: 'hood', cloak: '#a8322a', robe: '#5a3a3a', hold: 'lamp' },
  'The Seven Fathers': { ...DWARF, old: true, hair: 'grey', beard: 'long', head: 'crown', robe: '#3a4a5a', hold: 'mountain', scene: 'forge' },
  // The Erdain
  'Tilvion': { young: true, skin: 'pale', hair: 'white', style: 'long', beard: 'none', eye: 'glow', head: 'star', robe: '#3a4470', cloak: '#c8d0e4', hold: 'moon', scene: 'night' },
  'Baren': { hair: 'brown', beard: 'short', head: 'hood', cloak: '#4a4030', robe: '#5a4a32', hold: 'bow', scene: 'night', extra: 'stump' },
  'Niella': { f: true, skin: 'pale', hair: 'black', style: 'long', head: 'hood', cloak: '#6a7078', robe: '#8a9098', hold: 'cup', scene: 'hel' },
  'Vaistë': { f: true, hair: 'white', style: 'braids', head: 'veil', cloak: '#7a6a9a', robe: '#4a3a6a', hold: 'banner', scene: 'hel' },
  'Eorn': { young: true, hair: 'gold', beard: 'none', head: 'helm', robe: '#3f7a3a', cloak: '#a87a2a', hold: 'horse', scene: 'sun', style: 'long' },
  'Thorandor': { beast: 'eagle', scene: 'snow' },
  'Haveth': { f: true, hair: 'brown', style: 'braids', head: 'none', robe: '#5a5a34', cloak: '#3f4a2c', hold: 'axe', scene: 'grove' },
  'Túrvin': { hair: 'black', style: 'long', beard: 'short', head: 'dhelm', robe: '#3a2a2a', cloak: '#5a1f1f', hold: 'bow', scene: 'fire' },
  'Eölvë': { young: true, hair: 'blond', style: 'long', beard: 'none', eye: 'glow', head: 'wing', robe: '#dfe6f0', cloak: '#4a7fd0', hold: 'horn', scene: 'bifrost' },
  'Hadar': { hair: 'gold', style: 'long', beard: 'braid', head: 'helm', robe: '#a87a2a', cloak: '#2f4f8a', hold: 'banner', scene: 'war' },
  'Ulvo': { old: true, skin: 'deep', hair: 'white', style: 'wild', beard: 'long', eye: 'glow', head: 'crown', mail: true, robe: '#1f6a72', cloak: '#143f5a', hold: 'wave', scene: 'sea' },
  'Amandir': { old: true, hair: 'grey', beard: 'long', head: 'diadem', cloak: '#c8d4e4', robe: '#2f4f6a', hold: 'lamp', scene: 'sea' },
  'Aurendel': { hair: 'gold', style: 'long', beard: 'none', eye: 'glow', head: 'star', robe: '#e8eef4', cloak: '#3a5a9a', hold: 'ship', scene: 'night' },
  'Elendar': { hair: 'black', beard: 'long', head: 'whitecrown', mail: true, robe: '#2f4f8a', cloak: '#e8e4dc', hold: 'sword', scene: 'war' },
  'Tulgas': { hair: 'gold', style: 'wild', beard: 'braid', skin: 'ruddy', head: 'none', robe: '#a83a2a', cloak: '#d9a43a', hold: 'club', scene: 'sun' },
  'Mandor': { skin: 'pale', hair: 'black', style: 'long', beard: 'long', head: 'hood', cloak: '#26262e', robe: '#4a4a5a', hold: 'key', scene: 'hel' },
  'Arovë': { hair: 'brown', style: 'wild', beard: 'long', head: 'horns', robe: '#5a4028', cloak: '#3f6a3a', hold: 'horn', scene: 'grove', pets: ['wolves'] },
  'Olvarin': { old: true, hair: 'grey', style: 'long', beard: 'long', head: 'hat', cloak: '#8a8a8a', robe: '#a4a4a0', hold: 'staff', scene: 'night' },
  'Menvë': { old: true, hair: 'white', style: 'long', beard: 'long', eye: 'glow', head: 'crown', robe: '#2f6ac0', cloak: '#dfe8f4', hold: 'staff', extra: 'ravens', scene: 'storm' },
  'Girvon': { hair: 'brown', beard: 'short', head: 'diadem', robe: '#2a5a6a', cloak: '#c8b890', hold: 'bow', scene: 'runes' },
  'Radavast': { old: true, skin: 'fair', hair: 'brown', style: 'long', beard: 'long', head: 'hat', cloak: '#6a4a2a', robe: '#8a6a44', hold: 'feather', scene: 'grove' },
  'Saremund': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'diadem', robe: '#f0f0ec', cloak: '#d8d8dc', hold: 'staff', scene: 'cave' },
  // The Eldrin
  'Celebrindor': { race: 'elf', hair: 'black', style: 'long', beard: 'none', head: 'diadem', robe: '#6a4a2a', cloak: '#3a6a7a', hold: 'hammer', extra: 'apron', scene: 'forge' },
  'Yovenna': { race: 'man', f: true, hair: 'brown', style: 'long', head: 'leaves', robe: '#3f7a34', cloak: '#8a6a2a', hold: 'apple', scene: 'meadow' },
  'Vélla': { race: 'man', f: true, young: true, hair: 'gold', style: 'long', head: 'garland', robe: '#f0d88a', cloak: '#e8a4b4', hold: 'tree', scene: 'meadow' },
  'Ingrë': { race: 'elf', young: true, hair: 'gold', style: 'long', beard: 'none', head: 'crown', robe: '#f0f0ec', cloak: '#d9b44a', hold: 'banner', scene: 'sun' },
  'Nissa': { race: 'man', f: true, young: true, hair: 'brown', style: 'wild', head: 'garland', robe: '#7ab87a', cloak: '#c8e4b0', hold: 'feather', scene: 'grove' },
  'Goldenberry': { race: 'man', f: true, young: true, hair: 'gold', style: 'long', head: 'garland', robe: '#4f9a5a', cloak: '#cfe4ea', hold: 'wave', scene: 'grove' },
  'Belag': { race: 'elf', young: true, hair: 'brown', style: 'long', beard: 'none', head: 'hood', cloak: '#3f5a3a', robe: '#6a7a4a', hold: 'bow', scene: 'grove' },
  'Thindol': { race: 'elf', hair: 'white', style: 'long', beard: 'none', head: 'crown', robe: '#5a6a7a', cloak: '#8a8f98', hold: 'sword', scene: 'cave' },
  'Galathiel': { race: 'elf', f: true, hair: 'gold', style: 'long', head: 'star', robe: '#f4f4ee', cloak: '#d9c47a', hold: 'cup', scene: 'grove' },
  'Astë': { race: 'man', f: true, hair: 'brown', style: 'long', head: 'veil', cloak: '#a4a8ae', robe: '#c4c8cc', hold: 'lamp', scene: 'night' },
  'Melvian': { race: 'elf', f: true, hair: 'black', style: 'long', eye: 'glow', head: 'star', robe: '#2f5a4a', cloak: '#1f3a4a', hold: 'bread', scene: 'grove' },
  'Mossbeard': { beast: 'oak', scene: 'grove' },
  'Faënor': { race: 'elf', hair: 'black', style: 'long', beard: 'none', eye: 'glow', head: 'flames', robe: '#8a1f1a', cloak: '#d98a2a', hold: 'star', scene: 'fire' },
  'Lúvien': { race: 'elf', f: true, young: true, hair: 'black', style: 'long', head: 'garland', robe: '#2a2f4a', cloak: '#3a4a7a', hold: 'harp', scene: 'night' },
  'Irvo': { race: 'man', hair: 'black', style: 'long', beard: 'none', eye: 'blind', head: 'garland', robe: '#6a5a8a', cloak: '#a8a4c4', hold: 'moon', scene: 'night' },
  'Vaerda': { race: 'man', f: true, young: true, hair: 'black', style: 'long', eye: 'glow', head: 'star', robe: '#1f2a5a', cloak: '#0f1a44', hold: 'star', scene: 'bifrost' },
  'Old Father Willow': { beast: 'blackroot', scene: 'hel' },
  // The Shadow
  'Annavar': { race: 'man', young: true, hair: 'gold', style: 'long', beard: 'none', eye: 'glow', head: 'diadem', robe: '#e8dcc0', cloak: '#c89a3a', hold: 'ring', scene: 'sun' },
  'Grolfimbul': { ...ORC, young: true, head: 'pot', robe: '#5a4a3a', hold: 'flame', scene: 'fire' },
  'The Sorcerer-king': { race: 'man', skin: 'pale', hair: 'black', style: 'none', beard: 'none', eye: 'glow', head: 'ashcrown', mail: true, robe: '#1f1f26', cloak: '#3a1a1a', hold: 'sword', scene: 'night' },
  'Azgor': { ...ORC, head: 'none', robe: '#6a3a24', hold: 'shield', scene: 'war', skin: 'stone', style: 'none' },
  'Gothrog': { beast: 'chained', scene: 'fire' },
  'Thurinwael': { race: 'man', f: true, skin: 'pale', hair: 'black', style: 'wild', eye: 'glow', head: 'horns', robe: '#2a1a26', cloak: '#1a1218', hold: 'letter', scene: 'night' },
  'Draugwin': { beast: 'bloodwolf', scene: 'cave' },
  'Skelob': { beast: 'spider', scene: 'cave' },
  'The Great Goblin': { race: 'giant', skin: 'moss', style: 'none', beard: 'none', head: 'crown', robe: '#6a5a3a', hold: 'club', scene: 'cave' },
  'Ungoriath': { beast: 'spider', scene: 'hel' },
  'Herumar': { ...ORC, head: 'helm', cloak: '#2a1a1a', robe: '#3a2a2a', hold: 'bread', scene: 'fire', race: 'man', skin: 'pale', hair: 'black', beard: 'fork', mail: true },
  'Carvaroth': { beast: 'bloodwolf', scene: 'fire' },
  'Ankaragon': { beast: 'ancalagon', scene: 'storm' },
  'The Barrow-wight': { race: 'man', old: true, skin: 'pale', style: 'none', beard: 'none', head: 'crown', cloak: '#2a2a30', robe: '#4a4a4a', hold: 'sword', scene: 'hel', eye: 'glow' },
  'Saurvan': { race: 'man', skin: 'ember', style: 'none', beard: 'none', eye: 'glow', head: 'helm', mail: true, robe: '#1a1518', cloak: '#3a1410', hold: 'eye', scene: 'fire' },
  'Morhoth': { race: 'man', skin: 'pale', style: 'none', beard: 'none', eye: 'glow', head: 'ironcrown', mail: true, robe: '#0e0c12', cloak: '#1a1418', hold: 'hammer', scene: 'hel' },
  'Skaug': { beast: 'smaug', scene: 'cave' },
  'Durvin’s Bane': { beast: 'chained', scene: 'cave' },
  // The Kharzûd
  'Nîm': { ...DWARF, hair: 'grey', head: 'cap', robe: '#4a3a2a', hold: 'coins', scene: 'cave', old: true },
  'Azarghâl': { ...DWARF, hair: 'red', beard: 'braid', head: 'dhelm', robe: '#7a2a22', hold: 'axe', scene: 'war', mail: true },
  'Thrémin': { ...DWARF, hair: 'white', head: 'crown', cloak: '#3a4a5a', robe: '#5a5a4a', hold: 'map', scene: 'runes', old: true },
  'Telvar': { ...DWARF, hair: 'black', beard: 'braid', head: 'cap', robe: '#5a3a2a', hold: 'hammer', extra: 'apron', scene: 'forge' },
  'Thrûr': { ...DWARF, old: true, hair: 'grey', head: 'crown', robe: '#2a4a6a', hold: 'coins', scene: 'cave', cloak: '#8a6a2a' },
  'Grûr': { ...DWARF, hair: 'red', beard: 'braid', head: 'crown', mail: true, robe: '#4a5a4a', hold: 'anvil', scene: 'snow' },
  'Ídis': { race: 'dwarf', f: true, skin: 'fair', hair: 'black', style: 'braids', head: 'diadem', robe: '#2a4a6a', cloak: '#8a6a2a', hold: 'key', scene: 'cave' },
  'Nardi': { ...DWARF, young: true, hair: 'blond', beard: 'fork', head: 'none', robe: '#6a5a2a', hold: 'key', extra: 'apron', scene: 'forge' },
  'Thorvin': { ...DWARF, hair: 'black', beard: 'long', head: 'hood', robe: '#7a2a22', hold: 'shield', scene: 'war', cloak: '#5a8ab0' },
  'Durvin': { race: 'dwarf', old: true, skin: 'stone', hair: 'grey', beard: 'long', eye: 'blind', head: 'crown', robe: '#5a5f64', hold: 'mountain', scene: 'cave' },
  'Gamir Zirok': { ...DWARF, old: true, hair: 'white', beard: 'fork', head: 'cap', robe: '#4a3a5a', cloak: '#6a5a3a', hold: 'anvil', scene: 'forge' },
  'Nálin': { ...DWARF, hair: 'brown', beard: 'braid', head: 'dhelm', mail: true, robe: '#4a5a4a', hold: 'axe', scene: 'war' },
  'Auvë': { skin: 'ruddy', hair: 'brown', style: 'long', beard: 'long', eye: 'glow', head: 'crown', robe: '#6a3a1a', cloak: '#c8923a', hold: 'hammer', extra: 'apron', scene: 'forge' },
};
export const PATH_REALMS: Record<PathId, Scene> = { aesir: 'war', vanir: 'grove', jotnar: 'fire', dvergar: 'cave' };

// ─── Signs ─────────────────────────────────────────────────────────────────

export const EMBLEMS: Record<string, string> = {
  lamp: '<path d="M16 16 H32 L35 38 H13Z"/><path d="M12 42 H36 M14 16 L24 6 L34 16 M24 6 V2"/><path d="M24 20 Q31 29 24 36 Q17 29 24 20Z" fill="currentColor"/>',
  brokenlamp: '<path d="M16 16 L20 24 L15 30 L18 38 H13Z M32 16 L30 26 L34 30 L31 38 H35Z" fill="currentColor"/><path d="M12 42 H36 M14 16 L24 6 L34 16"/><path d="M24 14 Q34 24 27 36 Q20 32 20 26 Q24 24 24 14Z" fill="currentColor"/>',
  beacon: '<path d="M10 44 L18 28 H30 L38 44Z" fill="currentColor"/><path d="M14 26 H34"/><path d="M24 4 Q34 16 28 24 H20 Q14 16 24 4Z" fill="currentColor"/>',
  map: '<path d="M6 12 L18 8 L30 12 L42 8 V36 L30 40 L18 36 L6 40Z"/><path d="M18 8 V36 M30 12 V40" stroke-width="1.2"/><path d="M11 30 Q16 20 24 26 T37 18" stroke-dasharray="3 3"/>',
  kettle: '<path d="M8 20 H40 Q42 42 24 42 Q6 42 8 20Z" fill="currentColor"/><path d="M8 20 Q24 -4 40 20 M20 14 Q18 10 21 7 M28 14 Q26 10 29 7"/>',
  banner: '<path d="M12 4 V46"/><path d="M12 6 H40 L33 16 L40 26 H12Z" fill="currentColor"/>',
  feather: '<path d="M10 44 Q16 30 26 20"/><path d="M14 34 Q10 14 38 4 Q42 28 18 34Z" fill="currentColor"/>',
  book: '<path d="M24 12 Q14 6 5 10 V38 Q14 34 24 40 Q34 34 43 38 V10 Q34 6 24 12Z"/><path d="M24 12 V40 M10 17 Q15 15 19 18 M10 24 Q15 22 19 25 M29 18 Q33 15 38 17 M29 25 Q33 22 38 24" stroke-width="1.3"/>',
  horse: '<path d="M14 44 Q14 28 22 22 L12 26 L8 20 L24 8 L26 3 L31 9 Q42 18 38 44Z" fill="currentColor"/><path d="M33 12 Q41 24 39 42" stroke-width="1.4"/>',
  spade: '<path d="M24 6 V28 M17 6 H31"/><path d="M14 26 H34 V34 Q32 42 24 46 Q16 42 14 34Z" fill="currentColor"/>',
  mushroom: '<path d="M6 24 Q8 6 24 6 Q40 6 42 24Z" fill="currentColor"/><path d="M19 24 Q21 34 17 42 H31 Q27 34 29 24"/>',
  letter: '<path d="M6 12 H42 V36 H6Z"/><path d="M6 12 L24 27 L42 12"/><circle cx="24" cy="29" r="4" fill="currentColor"/>',
  mug: '<path d="M10 16 H32 V42 H10Z" fill="currentColor"/><path d="M32 21 H40 V35 H32"/><path d="M8 16 Q8 8 15 10 Q19 3 25 8 Q34 6 34 16Z"/>',
  star: '<path d="M24 3 L28 20 L45 24 L28 28 L24 45 L20 28 L3 24 L20 20Z" fill="currentColor"/>',
  bread: '<path d="M6 34 Q4 14 24 14 Q44 14 42 34Z" fill="currentColor"/><path d="M15 18 L19 28 M24 15 L28 27 M33 18 L36 28" stroke="#1a130b" stroke-width="1.4"/>',
  club: '<path d="M14 44 L22 28"/><path d="M19 30 Q12 12 28 4 Q42 8 38 22 Q34 32 25 32Z" fill="currentColor"/>',
  axe: '<path d="M18 6 L24 44"/><path d="M18 8 Q34 4 42 14 Q38 24 22 24Z" fill="currentColor"/>',
  shield: '<path d="M24 44 Q8 32 9 14 Q24 2 39 14 Q40 32 24 44Z"/><circle cx="24" cy="18" r="5" fill="currentColor"/><path d="M24 26 V38"/>',
  cog: '<circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="4" fill="currentColor"/><path d="M24 4 V13 M24 35 V44 M4 24 H13 M35 24 H44 M10 10 L16 16 M32 32 L38 38 M38 10 L32 16 M16 32 L10 38" stroke-width="4"/>',
  chain: '<ellipse cx="13" cy="14" rx="6" ry="9" transform="rotate(-40 13 14)"/><ellipse cx="24" cy="25" rx="6" ry="9" transform="rotate(-40 24 25)"/><ellipse cx="35" cy="36" rx="6" ry="9" transform="rotate(-40 35 36)"/>',
  web: '<path d="M24 4 V44 M4 24 H44 M10 10 L38 38 M38 10 L10 38"/><path d="M24 12 L32 16 L36 24 L32 32 L24 36 L16 32 L12 24 L16 16Z M24 19 L29 24 L24 29 L19 24Z" stroke-width="1.3"/>',
};
/** Each is known by what the portrait holds; beasts and trees have signs of their own. */
export const GOD_EMBLEMS: Record<string, string> = {
  ...Object.fromEntries(Object.entries(PORTRAITS).filter(([, p]) => p.hold).map(([god, p]) => [god, p.hold!])),
  'Mossbeard': 'tree', 'Old Father Willow': 'tree', 'Thorandor': 'bird', 'Skelob': 'web', 'Ungoriath': 'web', 'Draugwin': 'wolf', 'Carvaroth': 'wolf', 'Ankaragon': 'serpent', 'Glorung': 'serpent', 'Skaug': 'serpent',
  'Gothrog': 'chain', 'Durvin’s Bane': 'chain',
};

// ─── Frames ────────────────────────────────────────────────────────────────

export const path = (d: string, c: string, w = 1.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const starCorner = (a: string, b: string) => `<path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8Z" fill="${a}"/><circle cx="10" cy="10" r="2.6" fill="${b}"/>`;
/** Edges run from x = 20 to 40, and are tiled. */
const TOWERS = (c: string) => path('M20 14 V8 H23 V11 H26 V8 H29 V14 H32 V6 L34.5 3 L37 6 V14 H40', c, 1.4);
const VINES = (c: string, d: string) => path('M20 10 Q25 3 30 10 T40 10', c) + `<path d="M25 6 q-3 -4 -5 -1 q2 3 5 1Z M35 14 q3 4 5 1 q-2 -3 -5 -1Z" fill="${d}"/>`;
const TEETH = (c: string) => `<path d="M20 4 L23.3 13 L26.6 4 L30 15 L33.3 4 L36.6 13 L40 4Z" fill="${c}"/>`;
const ANGLES = (c: string, d: string) => path('M20 15 V5 H30 V15 H25 V10 M30 5 H40 M35 10 V15 H40', c) + `<rect x="33.6" y="8.6" width="2.8" height="2.8" fill="${d}" transform="rotate(45 35 10)"/>`;

export const THEMES = {
  neutral: { band: '#1f1512', line: '#b8562a', accent: '#f0a04a', gem: '#ff7a1f', edge: VINES('#c8702a', '#ffb050'), corner: starCorner('#f0a04a', '#a8300f') },
  aesir: { band: '#1c2a4a', line: '#c8d0dc', accent: '#f0f2f6', gem: '#d9b44a', edge: TOWERS('#dfe6f0'), corner: starCorner('#f0f2f6', '#2f5a9a') },
  vanir: { band: '#10302c', line: '#9fc8b0', accent: '#e4f4ea', gem: '#cfe6ff', edge: VINES('#a8d4bc', '#e4f4ea'), corner: starCorner('#ffffff', '#7ab89a') },
  jotnar: { band: '#17100f', line: '#7a2a1a', accent: '#ff8a3a', gem: '#ff5a1f', edge: TEETH('#6a2418'), corner: `<path d="M10 0 L13 7 L20 4 L14 11 L18 20 L10 14 L2 20 L6 11 L0 4 L7 7Z" fill="#7a2a1a"/><circle cx="10" cy="10" r="3" fill="#ff7a1f"/>` },
  dvergar: { band: '#2a2118', line: '#c8923a', accent: '#ecc060', gem: '#4a90c8', edge: ANGLES('#d09a3a', '#7ac0f0'), corner: `<path d="M2 2 H18 V18 H2Z M6 6 H14 V14 H6Z" fill="none" stroke="#d09a3a" stroke-width="2"/><rect x="8" y="8" width="4" height="4" fill="#7ac0f0" transform="rotate(45 10 10)"/>` },
};
