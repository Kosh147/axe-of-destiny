// Hand-made SVG art for the HTML screens: god emblems, the world tree, ships and shields.
// The small interface icons are in ui/icons.ts, the treasures in ui/itemArt.ts. Everything is drawn here in code; no image files.

import { moddable } from '../core/mods';

const svg = (w: number, h: number, body: string, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" ${cls === 'scene' || cls === 'world-tree' ? 'preserveAspectRatio="xMidYMid slice"' : ''} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

// ─── God emblems ───────────────────────────────────────────────────────────

/** Emblem shapes on a 48×48 canvas, stroked in currentColor. */
export const EMBLEMS: Record<string, string> = {
  staff: '<path d="M24 10 V46"/><circle cx="24" cy="8" r="5"/><path d="M19 8 H29 M24 3 V13" stroke-width="1.2"/>',
  eye: '<path d="M6 24 Q24 8 42 24 Q24 40 6 24Z"/><circle cx="24" cy="24" r="6" fill="currentColor"/>',
  hammer: '<rect x="12" y="8" width="24" height="12" rx="2" fill="currentColor"/><path d="M24 20 V42"/><path d="M20 42 H28"/>',
  sword: '<path d="M24 4 L28 10 V32 H20 V10Z" fill="currentColor"/><path d="M14 32 H34 M24 32 V42"/><circle cx="24" cy="44" r="2" fill="currentColor"/>',
  hand: '<path d="M18 40 V22 M18 22 Q18 14 24 14 Q30 14 30 22 V40"/><path d="M14 40 H34"/><path d="M30 24 L38 20" stroke-dasharray="2 3"/>',
  spear: '<path d="M24 4 L29 14 L24 18 L19 14Z" fill="currentColor"/><path d="M24 18 V44"/><path d="M19 22 H29"/>',
  bow: '<path d="M14 6 Q36 24 14 42"/><path d="M14 6 V42" stroke-width="1"/><path d="M8 24 H38 M34 20 L38 24 L34 28"/>',
  horn: '<path d="M8 14 Q28 12 38 34 L42 30 Q30 6 6 8Z" fill="currentColor"/><path d="M38 34 L44 38"/>',
  harp: '<path d="M14 42 V8 Q34 10 34 30 L14 42"/><path d="M19 12 V38 M24 13 V35 M29 18 V33" stroke-width="1"/>',
  scales: '<path d="M24 6 V42 M14 42 H34 M10 14 H38"/><path d="M10 14 L5 26 H15Z M38 14 L33 26 H43Z" fill="currentColor"/>',
  earth: '<circle cx="24" cy="24" r="16"/><path d="M8 24 H40 M24 8 Q14 24 24 40 Q34 24 24 8"/>',
  wave: '<path d="M4 20 Q10 12 16 20 T28 20 T40 20 T52 20"/><path d="M4 30 Q10 22 16 30 T28 30 T40 30"/><path d="M4 40 Q10 32 16 40 T28 40 T40 40"/>',
  ship: '<path d="M4 30 Q24 44 44 30 L40 28 Q24 36 8 28Z" fill="currentColor"/><path d="M24 32 V6"/><path d="M14 8 H34 L32 24 H16Z"/><path d="M44 30 Q48 22 42 18"/>',
  flame: '<path d="M24 4 Q34 18 30 26 Q36 22 34 16 Q42 28 34 38 Q28 44 24 44 Q14 44 12 34 Q10 24 18 18 Q18 26 22 28 Q16 14 24 4Z" fill="currentColor"/>',
  serpent: '<path d="M8 36 Q8 20 20 22 Q30 24 28 32 Q26 40 18 36 M28 32 Q38 34 40 22 Q42 10 30 8"/><circle cx="31" cy="9" r="3" fill="currentColor"/>',
  wolf: '<path d="M10 40 L14 12 L20 22 H28 L34 12 L38 40 L24 44Z" fill="currentColor"/><circle cx="19" cy="28" r="1.5" fill="#1a130b"/><circle cx="29" cy="28" r="1.5" fill="#1a130b"/>',
  bird: '<path d="M4 26 Q14 12 24 22 Q34 12 44 26 Q34 20 28 26 L24 34 L20 26 Q14 20 4 26Z" fill="currentColor"/>',
  apple: '<path d="M24 14 Q36 8 38 24 Q38 40 24 40 Q10 40 10 24 Q12 8 24 14Z" fill="currentColor"/><path d="M24 14 Q24 8 28 4"/>',
  wheat: '<path d="M24 44 V8"/><path d="M24 14 L18 10 M24 14 L30 10 M24 22 L18 18 M24 22 L30 18 M24 30 L18 26 M24 30 L30 26"/>',
  boar: '<path d="M6 30 Q8 16 24 16 Q38 16 42 26 L44 32 L38 34 Q30 38 18 36 L10 40Z" fill="currentColor"/><path d="M40 30 L46 24" />',
  jewel: '<path d="M14 18 L24 8 L34 18 L24 42Z" fill="currentColor"/><path d="M14 18 H34 M24 8 V42" stroke="#1a130b" stroke-width="1"/>',
  coins: '<ellipse cx="24" cy="36" rx="14" ry="5" fill="currentColor"/><ellipse cx="24" cy="30" rx="14" ry="5" fill="currentColor"/><ellipse cx="24" cy="24" rx="14" ry="5"/>',
  anvil: '<path d="M8 16 H40 Q40 22 32 24 V30 H36 V36 H12 V30 H16 V24 Q8 22 8 16Z" fill="currentColor"/>',
  moon: '<path d="M30 6 A18 18 0 1 0 30 42 A14 14 0 1 1 30 6Z" fill="currentColor"/>',
  mountain: '<path d="M4 42 L18 14 L26 26 L32 18 L44 42Z" fill="currentColor"/><path d="M18 14 L14 22 L22 22Z" fill="#fff" stroke="none"/>',
  frost: '<path d="M24 4 V44 M6 14 L42 34 M6 34 L42 14"/><path d="M20 8 L24 12 L28 8 M20 40 L24 36 L28 40"/>',
  cup: '<path d="M12 8 H36 Q36 26 24 28 Q12 26 12 8Z" fill="currentColor"/><path d="M24 28 V40 M16 42 H32"/>',
  skull: '<path d="M12 22 Q12 8 24 8 Q36 8 36 22 V30 H30 V36 H18 V30 H12Z" fill="currentColor"/><circle cx="19" cy="22" r="3.5" fill="#1a130b"/><circle cx="29" cy="22" r="3.5" fill="#1a130b"/>',
  ring: '<circle cx="24" cy="26" r="13"/><circle cx="24" cy="26" r="8"/><path d="M20 12 L24 6 L28 12Z" fill="currentColor"/>',
  key: '<circle cx="16" cy="16" r="8"/><path d="M22 22 L42 42 M34 34 L38 30 M38 38 L42 34"/>',
  fish: '<path d="M6 24 Q20 10 34 24 Q20 38 6 24Z" fill="currentColor"/><path d="M34 24 L44 16 V32Z" fill="currentColor"/>',
  runner: '<circle cx="28" cy="10" r="4" fill="currentColor"/><path d="M26 16 L20 28 L28 32 L26 44 M20 28 L10 36 M24 20 L34 26 M24 20 L14 18"/>',
  squirrel: '<path d="M30 40 Q14 40 16 26 Q18 18 26 20 Q34 22 32 32Z" fill="currentColor"/><path d="M30 38 Q44 32 40 14 Q36 6 30 12" /><circle cx="22" cy="24" r="1.5" fill="#1a130b"/>',
  cloak: '<path d="M24 6 L36 16 L40 42 H8 L12 16Z" fill="currentColor"/><path d="M24 6 V42" stroke="#1a130b" stroke-width="1"/>',
  bellows: '<path d="M8 16 L32 20 L32 28 L8 32 Q4 24 8 16Z" fill="currentColor"/><path d="M32 24 H44"/>',
  tree: '<path d="M24 44 V20 M24 26 L14 16 M24 22 L34 12 M24 32 L32 26"/><circle cx="24" cy="14" r="10"/><path d="M24 44 L16 46 M24 44 L32 46"/>',
};

const GOD_EMBLEM: Record<string, string> = {
  'Sif': 'wheat', 'Baldr': 'spear', 'Nerthus': 'earth', 'Ód': 'cloak', 'Gunnlöd': 'cup', 'Vafthrúdnir': 'eye', 'Dáinn': 'boar', 'The Four Dwarves': 'mountain',
  'Völund': 'anvil', 'Ratatosk': 'squirrel', 'Thjalfi': 'runner', 'Gróa': 'eye', 'Nanna': 'ring', 'Magni': 'hammer',
  'Váli': 'bow', 'Vidar': 'cloak', 'Ullr': 'bow', 'Heimdall': 'horn', 'Bragi': 'harp', 'Forseti': 'scales', 'Jörd': 'earth',
  'Hermod': 'runner', 'Ægir': 'wave', 'Loki': 'flame', 'Tyr': 'hand', 'Thor': 'hammer', 'Frigg': 'key', 'Odin': 'eye',
  'Gersemi': 'jewel', 'Fjölnir': 'wheat', 'Kvasir': 'cup', 'Freya': 'bird', 'Gná': 'runner', 'Skadi': 'mountain',
  'Skírnir': 'sword', 'Freyr': 'boar', 'Sjöfn': 'ring', 'Byggvir': 'wheat', 'Idunn': 'apple', 'Heid': 'eye',
  'Gullveig': 'coins', 'Gefjon': 'earth', 'Gerd': 'jewel', 'Hnoss': 'jewel', 'Njörd': 'ship', 'Suttung': 'cup', 'Höd': 'spear',
  'Hrungnir': 'mountain', 'Angrboda': 'wolf', 'Thrym': 'hammer', 'Garm': 'wolf', 'Hyrrokkin': 'serpent', 'Skrýmir': 'mountain',
  'Thiazi': 'bird', 'Geirröd': 'spear', 'Útgarda-Loki': 'flame', 'Hel': 'skull', 'Gymir': 'frost', 'Fenrir': 'wolf',
  'Jörmungand': 'serpent', 'Surt': 'flame', 'Fjalar': 'cup', 'Galar': 'harp', 'Alvíss': 'moon', 'Sindri': 'flame',
  'Brokkr': 'bellows', 'Nýi': 'moon', 'Dvalin': 'moon', 'Eitri': 'anvil', 'Lit': 'jewel', 'The Sons of Ivaldi': 'ring',
  'Mímir': 'cup', 'Durin': 'mountain', 'Regin': 'sword', 'Fáfnir': 'serpent', 'Andvari': 'fish', 'Hreidmar': 'coins', 'Mótsognir': 'anvil',
};

moddable('emblems', EMBLEMS);
moddable('godEmblems', GOD_EMBLEM);

export function godEmblem(god: string, cls = 'emblem'): string {
  const shape = EMBLEMS[GOD_EMBLEM[god] ?? 'tree'];
  return svg(48, 48, `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${shape}</g>`, cls);
}

// ─── The world tree ────────────────────────────────────────────────────────

/** Yggdrasil: a great ash with roots and branches, drawn faintly behind the gods' tree. */
export function worldTreeSvg(): string {
  const branches: string[] = [];
  const roots: string[] = [];
  // Deterministic, hand-tuned spread of branches and roots.
  const B = [[-1, 0.9], [-0.7, 0.75], [-0.4, 0.95], [-0.15, 1], [0.15, 1], [0.4, 0.95], [0.7, 0.75], [1, 0.9]];
  for (const [d, len] of B) {
    const ex = 400 + d * 360 * len, ey = 70 + (1 - len) * 120 + Math.abs(d) * 60;
    branches.push(`<path d="M400 330 C ${400 + d * 60} 250, ${400 + d * 220} ${ey + 80}, ${ex} ${ey}" stroke-width="${10 - Math.abs(d) * 4}"/>`);
    branches.push(`<path d="M${400 + d * 200} ${ey + 70} Q ${400 + d * 260} ${ey + 20} ${400 + d * 300} ${ey + 30}" stroke-width="3"/>`);
  }
  for (const d of [-1, -0.55, -0.15, 0.25, 0.65, 1]) {
    roots.push(`<path d="M400 470 C ${400 + d * 80} 520, ${400 + d * 260} 520, ${400 + d * 380} 590" stroke-width="${9 - Math.abs(d) * 4}"/>`);
  }
  // Leaves as soft clouds.
  const leaves = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI, r = 300 + ((i * 37) % 60);
    return `<circle cx="${400 + Math.cos(a) * r * -1}" cy="${300 - Math.sin(a) * r * 0.75}" r="${46 + ((i * 13) % 26)}"/>`;
  }).join('');
  return svg(800, 600, `
    <defs>
      <radialGradient id="ygg-glow" cx="50%" cy="45%" r="60%">
        <stop offset="0" stop-color="#e8c46a" stop-opacity="0.22"/>
        <stop offset="1" stop-color="#e8c46a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="800" height="600" fill="url(#ygg-glow)"/>
    <g fill="#e8c46a" opacity="0.05">${leaves}</g>
    <g fill="none" stroke="#c9a457" stroke-linecap="round" opacity="0.18">
      <path d="M380 480 C 386 400, 370 360, 384 320 L 416 320 C 430 360, 414 400, 420 480 Z" fill="#c9a457" stroke-width="2"/>
      ${branches.join('')}${roots.join('')}
    </g>
    <g fill="none" stroke="#c9a457" opacity="0.16" stroke-width="1.5">
      <circle cx="400" cy="560" r="26"/><path d="M380 560 H420 M400 540 V580"/>
    </g>`, 'world-tree');
}

// ─── Ships ───────────────────────────────────────────────────────

/** A longship under sail, in its owner's colour: with wings if it flies or sails up rivers, a cloud over the storm ship. */
export function shipPic(color: string, ship: { sky?: boolean; magic?: string } = {}, cls = ''): string {
  const ink = 'stroke="#1c120a" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
  const wings = ship.sky || ship.magic === 'river' ? [1, -1].map((d) => `<path transform="translate(32 0) scale(${d} 1)" d="M8 25 L30 11 L27 18 L31 21 L22 25 L26 29 L10 30Z" fill="#f4efe2" ${ink}/>`).join('') : '';
  const cloud = ship.magic === 'storm' ? '<g fill="#7d8aa0"><circle cx="24" cy="6" r="5"/><circle cx="33" cy="4" r="6"/><circle cx="42" cy="7" r="4.5"/></g>' : '';
  return `<svg class="shippic ${cls}" viewBox="0 0 64 44" aria-hidden="true">${wings}<path d="M32 34 V5" ${ink}/>
    <path d="M17 8 Q32 5 47 8 Q50 17 46 26 Q32 23 18 26 Q14 17 17 8Z" fill="#efe4c8" ${ink}/><path d="M25 6.7 Q23.500 16 25.500 24.300 L31.500 23.900 V6.100Z M38.500 6.500 Q41 16 38.700 24.300 L44 25.500 Q47 16 45 7.700Z" fill="${color}"/>
    <path d="M5 26 Q2 18 8 15 Q12 14 12 18 Q9 18 10 24 Q32 38 54 24 Q55 18 52 17 Q53 13 57 15 Q62 19 58 27 Q50 41 32 41 Q12 41 5 26Z" fill="#8a5a30" ${ink}/>
    ${[18, 25, 32, 39, 46].map((x, k) => `<circle cx="${x}" cy="${33 - Math.abs(k - 2) * 0.9 + 1}" r="3" fill="${k % 2 ? '#efe4c8' : color}" ${ink} stroke-width="1"/>`).join('')}${cloud}</svg>`;
}

// ─── Heraldry ──────────────────────────────────────────────────────────────

const PATH_RUNE: Record<string, string> = { aesir: 'ᚨ', vanir: 'ᚹ', jotnar: 'ᚦ', dvergar: 'ᛞ' };
moddable('pathSigns', PATH_RUNE);

/** A round Viking shield in a colour, with the Path's rune on the boss. */
export function shieldSvg(color: string, path = '', cls = 'shield'): string {
  const planks = [-12, -4, 4, 12].map((x) => `<path d="M${24 + x} 6 V42" stroke="#00000033" stroke-width="1"/>`).join('');
  return svg(48, 48, `<circle cx="24" cy="24" r="21" fill="${color}" stroke="#2b1a0c" stroke-width="2"/>${planks}
    <circle cx="24" cy="24" r="21" fill="none" stroke="#c9a457" stroke-width="2.5" stroke-dasharray="3 3.5"/>
    <circle cx="24" cy="24" r="8" fill="#b8b2a8" stroke="#2b1a0c" stroke-width="1.5"/>
    <text x="24" y="28.5" text-anchor="middle" font-size="12" font-family="serif" fill="#2b1a0c">${PATH_RUNE[path] ?? ''}</text>`, cls);
}
