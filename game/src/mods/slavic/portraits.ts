// Portraits, signs and frames of the Slavic gods, in the manner of ui/portraits.ts and ui/art.ts.
// The names about the stones are in Glagolitic letters, the first alphabet made for Slavic speech.

import { ln, type Scene, type Spec } from '../../ui/portraits';
import type { PathId } from '../../core/types';

const GOLD = '#d9b44a';

export const LETTERS: Record<string, string> = {
  a: 'Ⰰ', b: 'Ⰱ', c: 'Ⱌ', d: 'Ⰴ', e: 'Ⰵ', f: 'Ⱇ', g: 'Ⰳ', h: 'Ⱈ', i: 'Ⰻ', j: 'Ⰼ', k: 'Ⰽ', l: 'Ⰾ', m: 'Ⰿ', n: 'Ⱀ', o: 'Ⱁ', p: 'Ⱂ', q: 'Ⰽ',
  r: 'Ⱃ', s: 'Ⱄ', t: 'Ⱅ', u: 'Ⱆ', v: 'Ⰲ', w: 'Ⰲ', x: 'Ⱈ', y: 'Ⰺ', z: 'Ⰸ', þ: 'Ⱅ', ð: 'Ⰴ',
};
export const SIGNS: Record<PathId, string> = { aesir: 'Ⱂ', vanir: 'Ⰾ', jotnar: 'Ⱀ', dvergar: 'Ⱍ' };

// ─── Headgear and beasts ───────────────────────────────────────────────────

/** A face seen from the side, looking left; for gods who look every way at once. */
const profile = `<path d="M46 52 Q38 52 37 62 L32 72 L36 74 L35 80 L38 86 L47 88Z" fill="#e2b48c" ${ln()}/><path d="M37 66 L42 66" ${ln(1.6)}/>
  <path d="M35 80 Q34 96 44 100 L48 86 Q40 84 35 80Z" fill="#6a4426" ${ln(1)}/>`;
const faces = profile + `<g transform="translate(120 0) scale(-1 1)">${profile}</g>`;
const oneCrown = `<path d="M34 58 L31 42 L41 50 L46 37 L53 49 L60 33 L67 49 L74 37 L79 50 L89 42 L86 58Z" fill="${GOLD}" ${ln()}/><path d="M34 56 H86" ${ln(1)}/>
  ${[42, 51, 60, 69, 78].map((x) => `<circle cx="${x}" cy="54" r="1.7" fill="#b8322a" ${ln(0.5)}/>`).join('')}`;

export const HEADGEAR: Record<string, (cloak: string) => string> = {
  shishak: () => `<path d="M42 62 Q38 80 44 94 L50 90 L47 64Z M78 62 Q82 80 76 94 L70 90 L73 64Z" fill="url(#ps-mail)" ${ln(1)}/>
    <path d="M41 62 Q42 44 56 38 L60 18 L64 38 Q78 44 79 62Z" fill="#a4adb7" ${ln()}/><path d="M49 58 Q50 46 58 41" fill="none" stroke="#fff" stroke-width="1.8" opacity="0.6"/>
    <path d="M60 18 V60" stroke="#5a626c" stroke-width="0.9"/><rect x="40" y="57" width="40" height="6" rx="1" fill="${GOLD}" ${ln(1)}/>
    <path d="M58 62 L57.4 76 L60 79 L62.6 76 L62 62Z" fill="${GOLD}" ${ln(0.9)}/><path d="M60 19 Q48 16 44 22 Q52 22 50 27 Q56 24 60 26Z" fill="#b8322a" ${ln(0.8)}/>`,
  furcap: (cloak) => `<path d="M42 58 Q40 36 60 32 Q80 36 78 58Z" fill="${cloak}" ${ln()}/><path d="M60 32 V54 M50 35 Q48 46 49 54 M70 35 Q72 46 71 54" stroke="${GOLD}" stroke-width="1.3" fill="none"/>
    <circle cx="60" cy="32" r="3" fill="${GOLD}" ${ln(0.8)}/><path d="M38 62 Q36 52 44 52 Q60 47 76 52 Q84 52 82 62 Q60 56 38 62Z" fill="#6a4a30" ${ln()}/>
    <path d="M42 54 L43 59 M48 52 L49 57.6 M54 51 L55 56.6 M61 50.6 L61 56.4 M67 51 L66 56.6 M73 52 L72 57.6 M78 54 L77 59" stroke="#a88662" stroke-width="1"/>`,
  kokoshnik: (cloak) => `<path d="M38 66 Q30 34 60 22 Q90 34 82 66 Q78 52 60 50 Q42 52 38 66Z" fill="${cloak}" ${ln()}/>
    <path d="M41 58 Q38 38 60 28 Q82 38 79 58" fill="none" stroke="${GOLD}" stroke-width="1.8"/>
    <path d="M60 32 L64 39 L60 46 L56 39Z" fill="#b8322a" ${ln(0.8)}/>${[[48, 41], [72, 41], [44, 51], [76, 51]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#f4ead6" ${ln(0.7)}/>`).join('')}
    ${[...Array(11)].map((_, i) => { const a = Math.PI * (i / 10); return `<circle cx="${60 - Math.cos(a) * 19}" cy="${62 - Math.sin(a) * 11}" r="1.5" fill="#fdf8ec" ${ln(0.4)}/>`; }).join('')}`,
  branches: () => `<path d="M48 54 Q42 40 30 32 M40 41 L38 28 M36 37 L26 40 M72 54 Q78 40 90 32 M80 41 L82 28 M84 37 L94 40" fill="none" ${ln(5)}/>
    <path d="M48 54 Q42 40 30 32 M40 41 L38 28 M36 37 L26 40 M72 54 Q78 40 90 32 M80 41 L82 28 M84 37 L94 40" fill="none" stroke="#8a6a44" stroke-width="2.6" stroke-linecap="round"/>
    ${[[30, 32], [38, 28], [26, 40], [90, 32], [82, 28], [94, 40], [44, 46], [76, 46]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.4" fill="#6fae4a" ${ln(0.6)}/>`).join('')}
    <path d="M42 62 Q42 48 60 46 Q78 48 78 62 Q74 55 70 58 Q66 52 60 56 Q54 52 50 58 Q46 55 42 62Z" fill="#5c8a3a" ${ln(1)}/>`,
  faces4: () => faces + oneCrown,
  faces7: () => `<g opacity="0.95" transform="translate(-9 -3)">${profile}</g><g opacity="0.95" transform="translate(129 -3) scale(-1 1)">${profile}</g>${faces}${oneCrown}`,
  sunrays: () => `<g stroke="${GOLD}" stroke-width="3" stroke-linecap="round">${[...Array(13)].map((_, i) => { const a = Math.PI * (i / 12); const c = Math.cos(a), s = Math.sin(a); return `<path d="M${60 - c * 25} ${62 - s * 28} L${60 - c * (i % 2 ? 31 : 36)} ${62 - s * (i % 2 ? 35 : 41)}"/>`; }).join('')}</g>
    <path d="M41 60 Q60 50 79 60 L79 54 Q60 44 41 54Z" fill="${GOLD}" ${ln()}/><circle cx="60" cy="51" r="3" fill="#fff0a0" ${ln(0.7)}/>`,
  wolfhood: () => `<path d="M38 92 Q34 54 44 42 L42 26 L52 36 Q60 32 68 36 L78 26 L76 42 Q86 54 82 92 L77 88 Q80 62 60 58 Q40 62 43 88Z" fill="#73767e" ${ln()}/>
    <path d="M50 46 L55 48 L51 50Z M70 46 L65 48 L69 50Z" fill="#ffcf3a" ${ln(0.6)}/><path d="M52 56 L54 61 L56 56.6 M64 56.6 L66 61 L68 56" fill="#fff" ${ln(0.5)}/><ellipse cx="60" cy="55" rx="4" ry="2.6" fill="#2a1a0c"/>`,
  lids: () => `<path d="M43 62 Q52 58 57 63 L58 104 L46 104 Q42 84 43 62Z M77 62 Q68 58 63 63 L62 104 L74 104 Q78 84 77 62Z" fill="#7a746e" ${ln()}/>
    <path d="M46 72 H57 M46 82 H57 M46 92 H57 M74 72 H63 M74 82 H63 M74 92 H63" stroke="#4a4540" stroke-width="1"/>
    <path d="M44 56 Q42 38 60 36 Q78 38 76 56 Q70 48 60 50 Q50 48 44 56Z" fill="#3a3430" ${ln()}/>`,
  yaga: (cloak) => `<path d="M38 72 Q36 38 60 34 Q84 38 82 72 Q74 50 60 49 Q46 50 38 72Z" fill="${cloak}" ${ln()}/><path d="M44 48 Q60 38 76 48" fill="none" stroke="#e0a24a" stroke-width="1.6" stroke-dasharray="2 2"/>
    <path d="M50 88 Q60 100 70 88 L66 102 Q60 108 54 102Z" fill="#e8ddd2" ${ln(1)}/><path d="M58 66 Q54 78 57 86 Q61 92 65 88 Q61 86 62 82 Q64 74 62 66Z" fill="#dccfc2" ${ln()}/><circle cx="57" cy="80" r="1.7" fill="#7a5a3a" ${ln(0.6)}/>
    <path d="M46 62 L56 65 M74 62 L64 65" ${ln(2.6)}/><path d="M46 76 Q50 79 53 77 M74 76 Q70 79 67 77 M48 82 Q51 85 54 84 M72 82 Q69 85 66 84 M52 55 Q60 52 68 55" fill="none" ${ln(0.9)}/>
    <path d="M52 92 Q60 97 68 92" fill="none" ${ln(1.6)}/><path d="M64 93 L65 98 L67 92.6" fill="#fff" ${ln(0.6)}/><path d="M56 102 L55 108 L62 104 M38 72 Q38 92 50 100 M82 72 Q82 92 70 100" fill="${cloak}" fill-opacity="0" ${ln(1)}/>`,
  one: () => `<path d="M44 58 Q60 52 76 58 L76 74 Q60 68 44 74Z" fill="#c9b89c"/><ellipse cx="60" cy="66" rx="9" ry="6.4" fill="#f4ead6" ${ln()}/><circle cx="60" cy="66" r="4.4" fill="#c86a1a" ${ln(0.8)}/><circle cx="60" cy="66" r="1.8" fill="#1a0c06"/>
    <path d="M48 58 Q60 50 72 58" fill="none" ${ln(3.4)}/>`,
};

const firebird = (): string => `<g fill="none" stroke-linecap="round">${[-34, -20, -6, 8, 22].map((x, i) => `<path d="M58 104 Q${50 + x} 122 ${56 + x * 1.3} ${150 - Math.abs(i - 2) * 3}" stroke="#2a1a0c" stroke-width="10"/>
    <path d="M58 104 Q${50 + x} 122 ${56 + x * 1.3} ${150 - Math.abs(i - 2) * 3}" stroke="${i % 2 ? '#e2431a' : '#ff8a1f'}" stroke-width="7.6"/>`).join('')}</g>
  ${[-34, -20, -6, 8, 22].map((x, i) => `<circle cx="${56 + x * 1.3}" cy="${148 - Math.abs(i - 2) * 3}" r="4" fill="#ffe27a" ${ln(0.8)}/><circle cx="${56 + x * 1.3}" cy="${148 - Math.abs(i - 2) * 3}" r="1.8" fill="#2f7a9a"/>`).join('')}
  <path d="M50 84 Q26 70 26 38 Q36 50 40 44 Q42 56 48 52 Q50 64 58 66Z M68 84 Q94 72 96 42 Q86 52 82 46 Q80 58 74 54 Q72 64 62 66Z" fill="#ff8a1f" ${ln()}/>
  <path d="M46 78 Q34 66 32 50 M50 74 Q42 64 41 54 M74 78 Q86 68 89 54 M70 74 Q78 66 80 56" fill="none" stroke="#ffe27a" stroke-width="2"/>
  <path d="M42 100 Q40 74 56 62 Q56 50 64 46 Q76 46 76 56 Q74 64 72 70 Q82 90 70 106 Q56 114 42 100Z" fill="#ffc23a" ${ln()}/>
  <path d="M52 98 Q52 84 62 78 Q70 90 64 102Z" fill="#fff0a0"/><path d="M75 53 L87 57 L75 60Z" fill="#8a3a10" ${ln(0.9)}/><circle cx="69" cy="54" r="2" fill="#2a1a0c"/>
  <path d="M64 46 L58 32 M66 46 L66 29 M69 47 L75 33" ${ln(1.6)}/><g fill="#ffe27a" ${ln(0.7)}><circle cx="58" cy="31" r="3"/><circle cx="66" cy="28" r="3"/><circle cx="76" cy="32" r="3"/></g>`;

/** Gamayun: a bird with a maiden's face, feathered to the chin. */
const gamayun = (): string => `<path d="M43 60 Q32 86 40 104 L80 104 Q88 86 77 60Z" fill="#6a4426" ${ln()}/>
  <path d="M46 86 Q14 80 24 118 Q32 110 34 122 Q40 112 44 124 Q50 112 52 108Z M74 86 Q106 80 96 118 Q88 110 86 122 Q80 112 76 124 Q70 112 68 108Z" fill="#2f5a86" ${ln()}/>
  <path d="M28 100 Q36 96 46 100 M34 110 Q40 104 48 106 M92 100 Q84 96 74 100 M86 110 Q80 104 72 106" fill="none" stroke="#9fc4e8" stroke-width="1.6"/>
  <path d="M48 140 L42 158 M60 142 V160 M72 140 L78 158" ${ln(9)}/><path d="M48 138 L42 158 M60 140 V160 M72 138 L78 158" stroke="#c8963a" stroke-width="6" stroke-linecap="round"/>
  <path d="M44 116 Q40 92 50 84 Q60 80 70 84 Q80 92 76 116 Q74 142 60 146 Q46 142 44 116Z" fill="#3f74a8" ${ln()}/>
  ${[98, 108, 118, 128].map((y) => [50, 57, 64, 71].map((x, i) => `<path d="M${x - 4} ${y + (i % 2) * 3} q4 6 8 0" fill="none" stroke="#bfe0ff" stroke-width="1.2"/>`).join('')).join('')}
  <ellipse cx="60" cy="68" rx="15" ry="18" fill="#f1d3b4" ${ln()}/>
  <path d="M50 66 q4 -3 7 0 M63 66 q4 -3 7 0" fill="none" ${ln(1.6)}/><path d="M60 68 L58 75 H61 M55 80 Q60 83 65 80" fill="none" ${ln(1.1)}/>
  <path d="M40 60 Q42 40 60 38 Q78 40 80 60 Q60 48 40 60Z" fill="${GOLD}" ${ln()}/><path d="M46 44 L44 32 M53 40 L52 27 M60 38 V24 M67 40 L68 27 M74 44 L76 32" ${ln(1.4)}/>
  <g fill="#b8322a" ${ln(0.6)}><circle cx="44" cy="31" r="2.2"/><circle cx="52" cy="26" r="2.2"/><circle cx="60" cy="23" r="2.4"/><circle cx="68" cy="26" r="2.2"/><circle cx="76" cy="31" r="2.2"/></g>`;

const zmeyHead = (x: number, y: number, k: number, fill: string): string => `<g transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})"><path d="M-10 6 Q-14 -10 0 -12 Q8 -12 12 -4 L24 0 Q26 5 22 8 L8 8 L20 12 Q14 18 2 15 Q-8 14 -10 6Z" fill="${fill}" ${ln()}/>
  <path d="M-4 -10 L-12 -22 L2 -13 M4 -11 L2 -24 L9 -9" fill="#efe4c8" ${ln(0.9)}/><circle cx="4" cy="-3" r="2.6" fill="#ffd34d" ${ln(0.7)}/><path d="M4 -5 V-1" stroke="#2a1a0c" stroke-width="1.4"/>
  <path d="M10 8 L11 11 L13 8 M15 8 L16 11 L18 8" fill="#fff"/></g>`;
const zmey = (hide: string, belly: string, water = false) => (): string => `<path d="M34 126 Q8 116 12 82 Q22 94 26 86 Q30 98 38 94Z M86 126 Q112 116 108 82 Q98 94 94 86 Q90 98 82 94Z" fill="#a8452a" ${ln()}/>
  ${[['M52 118 Q30 96 42 66', '-'], ['M68 118 Q90 96 78 66', ''], ['M60 122 Q56 90 60 58', '']].map(([d]) => `<path d="${d}" fill="none" stroke="#2a1a0c" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${hide}" stroke-width="14" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${belly}" stroke-width="4" stroke-dasharray="2 3.4"/>`).join('')}
  <path d="M34 160 Q30 116 60 110 Q90 116 86 160Z" fill="${hide}" ${ln()}/><path d="M46 160 Q46 124 60 120 Q74 124 74 160Z" fill="${belly}"/><path d="M47 132 H73 M46 140 H74 M46 148 H74" stroke="#2a1a0c" stroke-width="0.8" opacity="0.6"/>
  ${zmeyHead(40, 62, -0.86, hide)}${zmeyHead(80, 62, 0.86, hide)}${zmeyHead(56, 44, 1, hide)}
  ${water ? '<path d="M16 146 Q28 138 40 146 T64 146 T88 146 T112 146 V164 H16Z" fill="#a8300a" opacity="0.9"/><path d="M16 146 Q28 138 40 146 T64 146 T88 146 T112 146" fill="none" stroke="#ffc040" stroke-width="2"/>' : ''}`;

const poloz = (): string => {
  const coil = 'M30 144 Q18 122 48 120 Q92 118 90 136 Q86 152 52 148 Q28 142 38 116 Q48 96 74 100 Q92 90 78 74 Q64 62 58 52';
  return `<path d="${coil}" fill="none" stroke="#2a1a0c" stroke-width="18" stroke-linecap="round"/><path d="${coil}" fill="none" stroke="#c8962a" stroke-width="15" stroke-linecap="round"/>
    <path d="${coil}" fill="none" stroke="#ffe27a" stroke-width="7" stroke-dasharray="2 6"/><path d="${coil}" fill="none" stroke="#8a5a14" stroke-width="2" stroke-dasharray="1 7"/>
    <path d="M46 56 Q38 40 52 34 Q68 30 74 42 Q76 54 62 60 Q52 64 46 56Z" fill="#d9a93a" ${ln()}/><path d="M48 34 L44 20 L53 28 L58 15 L63 27 L72 19 L70 35Z" fill="${GOLD}" ${ln()}/><circle cx="58" cy="28" r="2.2" fill="#2f9a6a" ${ln(0.6)}/>
    <circle cx="53" cy="44" r="2.8" fill="#4ae08a" ${ln(0.7)}/><circle cx="67" cy="43" r="2.8" fill="#4ae08a" ${ln(0.7)}/><path d="M60 58 V68 l-3 4 M60 68 l3 4" fill="none" stroke="#b03a3a" stroke-width="1.6"/>
    ${[[28, 152], [40, 155], [54, 153], [68, 156], [82, 153], [94, 155]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.8" fill="${GOLD}" ${ln(0.7)}/>`).join('')}`;
};

export const BEASTS = { firebird, gamayun, zmey: zmey('#3f7a3a', '#d9c060'), yudo: zmey('#4a5a78', '#b8c4d0', true), poloz };

// ─── The gods ──────────────────────────────────────────────────────────────

export const PORTRAITS: Record<string, Spec> = {
  'Lybed': { f: true, young: true, hair: 'blond', style: 'braids', head: 'kokoshnik', cloak: '#dfe8ee', robe: '#2a6a8a', hold: 'wave', scene: 'sea' },
  'Alyosha': { young: true, hair: 'blond', beard: 'none', head: 'shishak', mail: true, robe: '#a8322a', cloak: '#2a5a7a', hold: 'gusli', scene: 'war' },
  'Vseslav': { hair: 'black', style: 'long', beard: 'fork', eye: 'glow', head: 'furcap', cloak: '#4a4a56', robe: '#3a1f3a', hold: 'moon', extra: 'wolves', scene: 'night' },
  'Berehynia': { f: true, hair: 'brown', style: 'braids', head: 'kokoshnik', cloak: '#f0e8dc', robe: '#b8322a', hold: 'tree', scene: 'meadow' },
  'Lel': { young: true, hair: 'gold', style: 'long', beard: 'none', head: 'garland', robe: '#f0ead8', cloak: '#6a9a4a', hold: 'horn', scene: 'meadow' },
  'Lada': { f: true, young: true, hair: 'gold', style: 'braids', head: 'garland', cloak: '#e8a0b0', robe: '#c83a4a', hold: 'bird', scene: 'sun' },
  'Kikimora': { f: true, old: true, skin: 'moss', hair: 'grey', style: 'wild', eye: 'glow', head: 'hood', cloak: '#3a3a30', robe: '#5a5240', hold: 'distaff', scene: 'hel' },
  'Poludnitsa': { f: true, young: true, skin: 'pale', hair: 'white', style: 'long', eye: 'glow', head: 'garland', robe: '#f6f2e4', cloak: '#e8d8a0', hold: 'wheat', scene: 'sun' },
  'Idolishche': { skin: 'moss', hair: 'black', style: 'none', beard: 'fork', head: 'crown', robe: '#7a4a1a', cloak: '#5a2a1a', hold: 'cup', scene: 'fire' },
  'Volot': { race: 'giant', old: true, skin: 'stone', hair: 'grey', style: 'long', beard: 'long', eye: undefined, head: 'none', robe: '#5a5a44', hold: 'staff', scene: 'cave' },
  'Kitovras': { hair: 'brown', style: 'wild', beard: 'long', head: 'crown', robe: '#6a4a2a', cloak: '#a8322a', hold: 'hammer', scene: 'forge' },
  'Indrik': { old: true, skin: 'deep', hair: 'white', style: 'long', beard: 'long', eye: 'glow', head: 'horns', robe: '#2a4a5a', cloak: '#8fb0bc', hold: 'wave', scene: 'cave' },
  // Men
  'Kiy': { hair: 'brown', beard: 'long', head: 'crown', robe: '#8a2a22', cloak: '#3a4a7a', hold: 'sword', scene: 'sun' },
  'Grey Wolf': { beast: 'wolf', scene: 'night' },
  'Volkh': { young: true, hair: 'black', beard: 'short', head: 'wolfhood', robe: '#3a3a4a', hold: 'wolf', scene: 'night' },
  'The Rozhanitsy': { f: true, old: true, hair: 'white', style: 'long', head: 'veil', cloak: '#e8e0d0', robe: '#8a3a4a', hold: 'distaff', scene: 'night' },
  'Vasilisa': { f: true, young: true, hair: 'brown', style: 'braids', head: 'kokoshnik', cloak: '#3a6a4a', robe: '#e8e0cc', hold: 'distaff', scene: 'grove' },
  'Dobrynya': { hair: 'blond', beard: 'short', head: 'shishak', mail: true, robe: '#2a4a7a', cloak: '#a8322a', hold: 'spear', scene: 'sea' },
  'Nikita': { hair: 'brown', beard: 'short', head: 'none', robe: '#a88a5a', hold: 'hide', extra: 'apron', scene: 'war' },
  'The Wolf-herd': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'wolfhood', robe: '#5a5a5a', hold: 'staff', pets: ['wolves'], scene: 'snow' },
  'Stribog': { old: true, hair: 'white', style: 'wild', beard: 'long', head: 'none', robe: '#5a7a9a', cloak: '#c8d8e8', hold: 'horn', scene: 'sea' },
  'Khors': { hair: 'gold', style: 'long', beard: 'short', head: 'sunrays', robe: '#c87a2a', cloak: '#e8c46a', hold: 'sun', scene: 'sun' },
  'Boyan': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'none', robe: '#e8e0cc', cloak: '#7a2a2a', hold: 'gusli', scene: 'bifrost' },
  'Prove': { old: true, hair: 'grey', beard: 'long', head: 'garland', robe: '#e0d8c0', cloak: '#3a5a3a', hold: 'scales', scene: 'grove' },
  'Zhiva': { f: true, young: true, hair: 'blond', style: 'braids', head: 'garland', robe: '#5a9a4a', cloak: '#c8e0a0', hold: 'wheat', scene: 'meadow' },
  'Rugievit': { hair: 'brown', beard: 'long', head: 'faces7', robe: '#5a3a22', cloak: '#6a2a2a', hold: 'sword', scene: 'war' },
  'The Sea Tsar': { old: true, skin: 'deep', hair: 'white', style: 'long', beard: 'long', head: 'crown', robe: '#1f5a6a', cloak: '#2a7a7a', hold: 'fish', scene: 'sea' },
  'Likho': { f: true, old: true, skin: 'pale', hair: 'grey', style: 'wild', head: 'one', robe: '#3a3a32', hold: 'staff', scene: 'hel' },
  'Yarovit': { young: true, hair: 'gold', beard: 'short', head: 'shishak', mail: true, robe: '#c8a83a', cloak: '#a8322a', hold: 'shield', scene: 'war' },
  'Ilya': { hair: 'grey', beard: 'long', head: 'shishak', mail: true, robe: '#4a3a6a', cloak: '#8a2a22', hold: 'mace', scene: 'storm' },
  'Dazhbog': { hair: 'gold', style: 'long', beard: 'short', head: 'sunrays', robe: '#e8d08a', cloak: '#c8382e', hold: 'horn', scene: 'sun' },
  'Dzevana': { f: true, young: true, hair: 'brown', style: 'braids', head: 'furcap', cloak: '#5a3a22', robe: '#3a5a3a', hold: 'bow', scene: 'snow', pets: ['wolves'] },
  'Veles': { old: true, hair: 'brown', style: 'wild', beard: 'long', head: 'horns', robe: '#4a3a22', cloak: '#6a4a2a', hold: 'coins', scene: 'grove' },
  'Perun': { hair: 'white', beard: 'fork', head: 'crown', mail: true, robe: '#3a4a7a', cloak: '#a8322a', hold: 'axe', scene: 'storm' },
  'Ivan': { young: true, hair: 'blond', beard: 'none', head: 'furcap', cloak: '#b8322a', robe: '#e0c080', hold: 'feather', scene: 'sun' },
  'Svetovit': { hair: 'brown', beard: 'long', head: 'faces4', robe: '#e8e0cc', cloak: '#7a2a5a', hold: 'horn', scene: 'war' },
  // The forest
  'The Rusalka': { f: true, young: true, skin: 'pale', hair: 'gold', style: 'long', head: 'garland', robe: '#e8f0ec', cloak: '#7ab0a8', hold: 'wave', scene: 'grove' },
  'Yarilo': { young: true, hair: 'gold', beard: 'none', style: 'long', head: 'garland', robe: '#f4f0e0', cloak: '#c8e08a', hold: 'wheat', scene: 'sun' },
  'Gamayun': { beast: 'gamayun', scene: 'bifrost' },
  'The Domovoi': { race: 'dwarf', old: true, hair: 'grey', beard: 'long', head: 'none', robe: '#8a5a3a', hold: 'key', scene: 'forge' },
  'Ravijojla': { race: 'elf', f: true, young: true, hair: 'gold', style: 'long', head: 'garland', robe: '#f0f4f8', cloak: '#c8dcec', hold: 'bow', scene: 'storm' },
  'Belun': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'none', robe: '#f8f4e8', cloak: '#e8e0d0', hold: 'coins', scene: 'sun' },
  'The Polevik': { race: 'dwarf', old: true, skin: 'moss', hair: 'gold', style: 'wild', beard: 'long', head: 'garland', robe: '#8a7a3a', hold: 'wheat', scene: 'sun' },
  'The Vodyanoy': { old: true, skin: 'deep', hair: 'white', style: 'wild', beard: 'long', eye: 'glow', head: 'none', robe: '#2a4a3a', cloak: '#3a6a4a', hold: 'fish', scene: 'sea' },
  'Kupala': { f: true, young: true, hair: 'red', style: 'braids', head: 'garland', robe: '#f4f0e0', cloak: '#c8382e', hold: 'flame', scene: 'fire' },
  'Baba Yaga': { f: true, old: true, skin: 'pale', hair: 'grey', style: 'wild', head: 'yaga', cloak: '#8a2a32', robe: '#4a4a3a', hold: 'pestle', scene: 'hel' },
  'The Firebird': { beast: 'firebird', scene: 'fire' },
  'Mokosh': { f: true, hair: 'brown', style: 'braids', head: 'kokoshnik', cloak: '#8a2a22', robe: '#5a4a2a', hold: 'distaff', scene: 'meadow' },
  // Nav
  'Tugarin': { skin: 'moss', hair: 'black', beard: 'fork', eye: 'glow', head: 'horns', robe: '#5a3a1a', cloak: '#7a6a3a', hold: 'flame', scene: 'fire' },
  'Viy': { skin: 'stone', hair: 'black', beard: 'none', head: 'lids', robe: '#2a2420', cloak: '#3a3028', hold: 'eye', scene: 'cave' },
  'Verlioka': { race: 'giant', old: true, skin: 'stone', hair: 'black', style: 'wild', beard: 'long', eye: 'patch', head: 'none', robe: '#3a3a2a', hold: 'staff', scene: 'hel' },
  'Solovei': { hair: 'black', beard: 'fork', eye: 'patch', head: 'furcap', cloak: '#3a5a2a', robe: '#5a4a2a', hold: 'bird', scene: 'grove' },
  'Chernobog': { skin: 'ember', hair: 'black', beard: 'long', eye: 'glow', head: 'horns', robe: '#14121a', cloak: '#2a2030', hold: 'cup', scene: 'hel' },
  'Zmey Gorynych': { beast: 'zmey', scene: 'fire' },
  'Svyatogor': { race: 'giant', old: true, skin: 'stone', hair: 'white', beard: 'long', eye: undefined, head: 'shishak', mail: true, robe: '#5a5a62', cloak: '#3a4a5a', hold: 'mountain', scene: 'snow' },
  'Shubin': { race: 'dwarf', old: true, hair: 'grey', beard: 'long', head: 'furcap', cloak: '#3a2a20', robe: '#5a4030', hold: 'flame', scene: 'cave' },
  'Morana': { f: true, skin: 'pale', hair: 'black', style: 'long', head: 'frost', robe: '#dfe8f0', cloak: '#5a6a8a', hold: 'frost', scene: 'snow' },
  'The Chained Hound': { beast: 'chainwolf', scene: 'night' },
  'Chudo-Yudo': { beast: 'yudo', scene: 'fire' },
  'Koschei': { old: true, skin: 'pale', hair: 'white', style: 'long', beard: 'long', eye: 'glow', head: 'crown', robe: '#1f2a22', cloak: '#1a1418', hold: 'egg', scene: 'hel' },
  // The mountain
  'Gorynya': { race: 'giant', skin: 'stone', hair: 'brown', beard: 'long', eye: undefined, head: 'none', robe: '#6a5a4a', hold: 'mountain', scene: 'snow' },
  'Usynya': { race: 'giant', skin: 'ruddy', hair: 'blond', beard: 'fork', head: 'none', robe: '#3a6a7a', hold: 'fish', scene: 'sea' },
  'Svarozhich': { young: true, hair: 'red', beard: 'short', head: 'flames', robe: '#8a2a12', cloak: '#c85a1a', hold: 'flame', scene: 'forge' },
  'Dubynya': { race: 'giant', skin: 'ruddy', hair: 'brown', beard: 'long', head: 'branches', robe: '#4a5a2a', hold: 'tree', scene: 'grove' },
  'The Divya Elders': { race: 'dwarf', old: true, skin: 'pale', hair: 'white', beard: 'long', eye: 'blind', head: 'hood', cloak: '#3a4a5a', hold: 'bell', scene: 'cave' },
  'The Stone Maid': { race: 'man', f: true, young: true, skin: 'pale', hair: 'black', style: 'braids', head: 'kokoshnik', cloak: '#1f7a5a', robe: '#2a8a6a', hold: 'jewel', scene: 'cave' },
  'The Seven Simeons': { young: true, hair: 'blond', beard: 'short', head: 'furcap', cloak: '#2a5a7a', robe: '#a8322a', hold: 'ship', scene: 'forge' },
  'Rod': { old: true, hair: 'white', style: 'long', beard: 'long', head: 'hood', cloak: '#5a3a22', robe: '#8a6a4a', hold: 'earth', scene: 'bifrost' },
  'Bulat': { young: true, hair: 'black', beard: 'short', head: 'shishak', mail: true, robe: '#4a4a52', hold: 'chain', scene: 'cave' },
  'Poloz': { beast: 'poloz', scene: 'cave' },
  'Svarog': { old: true, hair: 'white', beard: 'long', head: 'diadem', robe: '#5a3a2a', hold: 'hammer', extra: 'apron', scene: 'forge' },
};
export const PATH_REALMS: Record<PathId, Scene> = { aesir: 'war', vanir: 'grove', jotnar: 'hel', dvergar: 'cave' };

// ─── Signs ─────────────────────────────────────────────────────────────────

export const EMBLEMS: Record<string, string> = {
  sun: '<circle cx="24" cy="24" r="8" fill="currentColor"/><path d="M24 4 V11 M24 37 V44 M4 24 H11 M37 24 H44 M10 10 L15 15 M33 33 L38 38 M38 10 L33 15 M15 33 L10 38"/>',
  axe: '<path d="M18 6 L24 44"/><path d="M18 8 Q34 4 42 14 Q38 24 22 24Z" fill="currentColor"/>',
  mace: '<path d="M24 22 V46"/><circle cx="24" cy="14" r="9" fill="currentColor"/><path d="M24 1 V6 M11 14 H6 M42 14 H37 M14 4 L17 7 M34 4 L31 7"/>',
  shield: '<path d="M24 44 Q8 32 9 14 Q24 2 39 14 Q40 32 24 44Z"/><circle cx="24" cy="18" r="5" fill="currentColor"/><path d="M24 26 V38"/>',
  gusli: '<path d="M6 32 L30 8 Q42 10 42 22 L20 42 Q8 42 6 32Z"/><path d="M13 34 L33 14 M18 37 L38 18" stroke-width="1.2"/>',
  distaff: '<path d="M24 26 V46 M16 46 H32"/><path d="M16 6 H32 L30 26 H18Z" fill="currentColor"/><path d="M30 18 Q42 22 38 38"/><circle cx="38" cy="40" r="2.6" fill="currentColor"/>',
  pestle: '<path d="M10 24 H38 L34 44 H14Z" fill="currentColor"/><path d="M24 24 L34 4"/><circle cx="35" cy="4" r="3" fill="currentColor"/>',
  feather: '<path d="M10 44 Q16 30 26 20"/><path d="M14 34 Q10 14 38 4 Q42 28 18 34Z" fill="currentColor"/>',
  egg: '<path d="M24 6 Q38 18 38 30 Q36 44 24 44 Q12 44 10 30 Q10 18 24 6Z"/><path d="M24 14 V34" stroke-width="3.4"/><circle cx="24" cy="13" r="1.4" fill="currentColor"/>',
  pick: '<path d="M24 12 V46"/><path d="M4 20 Q24 2 44 20 Q24 12 4 20Z" fill="currentColor"/>',
  bell: '<path d="M12 36 Q16 30 16 20 Q16 8 24 8 Q32 8 32 20 Q32 30 36 36Z" fill="currentColor"/><path d="M24 8 V4"/><circle cx="24" cy="41" r="2.6" fill="currentColor"/>',
  chain: '<ellipse cx="13" cy="14" rx="6" ry="9" transform="rotate(-40 13 14)"/><ellipse cx="24" cy="25" rx="6" ry="9" transform="rotate(-40 24 25)"/><ellipse cx="35" cy="36" rx="6" ry="9" transform="rotate(-40 35 36)"/>',
  hide: '<path d="M10 8 L18 12 H30 L38 8 L36 20 L42 40 L32 36 L24 44 L16 36 L6 40 L12 20Z" fill="currentColor"/><path d="M24 14 V38" stroke="#1a130b" stroke-width="1"/>',
};
/** Each god is known by what the portrait holds; beasts have signs of their own. */
export const GOD_EMBLEMS: Record<string, string> = {
  ...Object.fromEntries(Object.entries(PORTRAITS).filter(([, p]) => p.hold).map(([god, p]) => [god, p.hold!])),
  'Grey Wolf': 'wolf', 'Gamayun': 'bird', 'The Firebird': 'feather', 'Zmey Gorynych': 'serpent', 'The Chained Hound': 'chain', 'Chudo-Yudo': 'serpent', 'Poloz': 'serpent',
  'Shubin': 'pick',
};

// ─── Frames ────────────────────────────────────────────────────────────────

/** Cross-stitch: a row of pixels per string, tiled along the edge from x = 20 to 40. */
const stitch = (rows: string[], color: string): string => {
  const k = 20 / rows[0].length, top = 10 - (rows.length * k) / 2;
  return rows.map((r, y) => [...r].map((c, x) => (c === '#' ? `<rect x="${(20 + x * k).toFixed(2)}" y="${(top + y * k).toFixed(2)}" width="${(k + 0.05).toFixed(2)}" height="${(k + 0.05).toFixed(2)}" fill="${color}"/>` : '')).join('')).join('');
};
const star = (a: string, b: string) => `<path d="M10 1 L13 7 L19 10 L13 13 L10 19 L7 13 L1 10 L7 7Z" fill="${a}"/><path d="M4 4 L10 7 L16 4 L13 10 L16 16 L10 13 L4 16 L7 10Z" fill="${b}"/><rect x="8" y="8" width="4" height="4" transform="rotate(45 10 10)" fill="${a}"/>`;
const DIAMONDS = ['....##....', '..##..##..', '##..##..##', '..##..##..', '....##....'];
const FIRS = ['....#.....', '...###....', '..#####...', '....#....#', '#...#...##'];
const THORNS = ['#....#....', '##..##..##', '.####.####', '..##...##.', '.....#....'];
const HILLS = ['..######..', '..#....#..', '###.##.###', '....##....', '##########'];

export const THEMES = {
  neutral: { band: '#241310', line: '#8a3a2a', accent: '#d9a45a', gem: '#c8382e', edge: stitch(DIAMONDS, '#b8453a'), corner: star('#c8382e', '#d9a45a') },
  aesir: { band: '#f0e6d2', line: '#a8261e', accent: '#c8382e', gem: '#a8261e', edge: stitch(DIAMONDS, '#b82a22'), corner: star('#b82a22', '#d98a7a') },
  vanir: { band: '#142a1c', line: '#7ab05a', accent: '#c8e08a', gem: '#e8d07a', edge: stitch(FIRS, '#8fc46a'), corner: star('#8fc46a', '#3f7a3a') },
  jotnar: { band: '#15121f', line: '#5a4a86', accent: '#9a86d8', gem: '#9fe8b8', edge: stitch(THORNS, '#7a66b8'), corner: star('#7a66b8', '#3a4a4a') },
  dvergar: { band: '#12282a', line: '#c8862a', accent: '#e0a92a', gem: '#2fae8a', edge: stitch(HILLS, '#c8862a'), corner: star('#2fae8a', '#c8862a') },
};
