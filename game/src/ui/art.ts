// Hand-made SVG art for the HTML screens: god emblems, the world tree, event scenes
// and small interface icons. Everything is drawn here in code; no image files.

const svg = (w: number, h: number, body: string, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" ${cls === 'scene' || cls === 'world-tree' ? 'preserveAspectRatio="xMidYMid slice"' : ''} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

// ─── God emblems ───────────────────────────────────────────────────────────

/** Emblem shapes on a 48×48 canvas, stroked in currentColor. */
const EMBLEMS: Record<string, string> = {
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
  'Völund': 'anvil', 'Ratatosk': 'squirrel', 'Thjalfi': 'runner', 'Gróa': 'eye', 'Nanna': 'ring', 'Magni': 'hammer',
  'Váli': 'bow', 'Vidar': 'cloak', 'Ullr': 'bow', 'Heimdall': 'horn', 'Bragi': 'harp', 'Forseti': 'scales', 'Jörd': 'earth',
  'Hermod': 'runner', 'Ægir': 'wave', 'Loki': 'flame', 'Tyr': 'hand', 'Thor': 'hammer', 'Frigg': 'key', 'Odin': 'eye',
  'Gersemi': 'jewel', 'Fjölnir': 'wheat', 'Kvasir': 'cup', 'Freya': 'bird', 'Gná': 'runner', 'Skadi': 'mountain',
  'Skírnir': 'sword', 'Freyr': 'boar', 'Sjöfn': 'ring', 'Byggvir': 'wheat', 'Idunn': 'apple', 'Heid': 'eye',
  'Gullveig': 'coins', 'Gefjon': 'earth', 'Hnoss': 'jewel', 'Njörd': 'ship', 'Suttung': 'cup', 'Höd': 'spear',
  'Hrungnir': 'mountain', 'Angrboda': 'wolf', 'Thrym': 'hammer', 'Garm': 'wolf', 'Hyrrokkin': 'serpent', 'Skrýmir': 'mountain',
  'Thiazi': 'bird', 'Geirröd': 'spear', 'Útgarda-Loki': 'flame', 'Hel': 'skull', 'Gymir': 'frost', 'Fenrir': 'wolf',
  'Jörmungand': 'serpent', 'Surt': 'flame', 'Fjalar': 'cup', 'Galar': 'harp', 'Alvíss': 'moon', 'Sindri': 'flame',
  'Brokkr': 'bellows', 'Nýi': 'moon', 'Dvalin': 'moon', 'Eitri': 'anvil', 'Lit': 'jewel', 'The Sons of Ivaldi': 'ring',
  'Durin': 'mountain', 'Regin': 'sword', 'Fáfnir': 'serpent', 'Andvari': 'fish', 'Hreidmar': 'coins', 'Mótsognir': 'anvil',
};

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

// ─── Event scenes ──────────────────────────────────────────────────────────

export type SceneKind = 'raid' | 'sack' | 'burn' | 'settle' | 'victory' | 'defeat' | 'quest' | 'pillage' | 'lair';

const SKY = (top: string, bottom: string) =>
  `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
   <rect width="320" height="120" fill="url(#sky)"/>`;
const HILLS = (c: string) => `<path d="M0 92 Q60 70 120 86 T240 80 T320 88 V120 H0Z" fill="${c}"/>`;
const HALL = (x: number, y: number, c = '#5d3a20') =>
  `<g transform="translate(${x} ${y})"><path d="M0 26 L6 6 H54 L60 26Z" fill="${c}"/><path d="M-4 8 L30 -8 L64 8" fill="none" stroke="#3a2412" stroke-width="5" stroke-linejoin="round"/>
   <path d="M30 -8 L26 -16 M30 -8 L34 -16" stroke="#3a2412" stroke-width="3"/><rect x="26" y="12" width="9" height="14" fill="#1e140a"/></g>`;
const SHIP = (x: number, y: number, sail = '#d04a3a') =>
  `<g transform="translate(${x} ${y})"><path d="M-40 0 Q0 18 40 0 L36 6 Q0 20 -36 6Z" fill="#6b3f1d"/><path d="M40 0 Q50 -10 44 -18" fill="none" stroke="#6b3f1d" stroke-width="4"/>
   <path d="M0 4 V-40" stroke="#3a2412" stroke-width="2.5"/><path d="M-18 -38 H18 L16 -8 H-16Z" fill="#f4efe2"/><path d="M-10 -38 H-3 V-8 H-10Z M4 -38 H11 V-8 H4Z" fill="${sail}"/>
   ${[-24, -12, 0, 12, 24].map((s) => `<circle cx="${s}" cy="4" r="4" fill="${s % 24 ? '#f4efe2' : sail}" stroke="#2b1a0c"/>`).join('')}</g>`;
const FLAMES = (x: number, y: number, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-14 -18 -4 -36 Q-2 -24 4 -22 Q2 -40 14 -52 Q12 -34 22 -26 Q26 -14 18 0Z" fill="#e8622a"/>
   <path d="M4 0 Q-4 -12 4 -24 Q6 -16 10 -14 Q12 -24 16 -30 Q18 -16 18 0Z" fill="#ffd34d"/></g>`;
const SMOKE = (x: number) => `<g fill="#3a3530" opacity="0.55"><circle cx="${x}" cy="26" r="14"/><circle cx="${x + 16}" cy="16" r="18"/><circle cx="${x + 38}" cy="12" r="14"/><circle cx="${x + 56}" cy="8" r="10"/></g>`;
const SEA = `<path d="M0 88 Q40 82 80 88 T160 88 T240 88 T320 88 V120 H0Z" fill="#2f6a8e"/><path d="M20 98 q10 -4 20 0 M110 104 q10 -4 20 0 M220 100 q10 -4 20 0" stroke="#bfe2f2" fill="none" opacity="0.6"/>`;
const FIGURE = (x: number, y: number, c: string, weapon = 'axe') =>
  `<g transform="translate(${x} ${y})"><circle cx="0" cy="-30" r="6" fill="#e9c39b"/><path d="M-7 -33 Q0 -44 7 -33Z" fill="#8c8c94"/><path d="M-8 -24 H8 L10 0 H-10Z" fill="${c}"/>
   <circle cx="-9" cy="-14" r="7" fill="${c}" stroke="#2b1a0c" stroke-width="1.5"/>
   ${weapon === 'axe' ? '<path d="M8 -20 L18 -40" stroke="#4a3520" stroke-width="2.5"/><path d="M16 -44 Q24 -40 20 -34 L16 -38Z" fill="#bfc4c8"/>' : '<path d="M8 -20 V-52" stroke="#4a3520" stroke-width="2"/><path d="M8 -52 L5 -46 H11Z" fill="#bfc4c8"/>'}</g>`;

export function eventScene(kind: SceneKind, color = '#3d7fe0'): string {
  let body = '';
  switch (kind) {
    case 'raid':
    case 'pillage':
      body = SKY('#3b4a63', '#a7826a') + HILLS('#3f5a37') + HALL(170, 62) + '<path d="M0 86 Q60 84 110 92 Q130 100 120 120 H0Z" fill="#2f6a8e"/><path d="M14 104 q10 -4 20 0 M70 112 q10 -4 20 0" stroke="#bfe2f2" fill="none" opacity="0.6"/>' + SHIP(56, 98, color)
        + FIGURE(150, 100, color) + FIGURE(250, 100, color, 'spear')
        + '<g fill="#d9b44a"><circle cx="200" cy="106" r="4"/><circle cx="208" cy="108" r="4"/><circle cx="204" cy="102" r="4"/></g>';
      break;
    case 'sack':
      body = SKY('#2a2c3d', '#6d4c48') + HILLS('#33402c') + HALL(130, 62, '#4a2e18') + SMOKE(150) + FLAMES(210, 88, 0.6)
        + FIGURE(90, 104, color) + FIGURE(260, 104, color, 'spear')
        + '<path d="M228 106 h18 v-8 h-18z" fill="#8a6a2a"/><path d="M232 98 q5 -8 10 0" fill="#d9b44a"/>';
      break;
    case 'burn':
      body = SKY('#2a1410', '#c2502a') + HILLS('#2b1e14') + HALL(130, 62, '#2b1a0c') + SMOKE(120) + SMOKE(180)
        + FLAMES(140, 88, 1.1) + FLAMES(176, 88, 1.3) + FLAMES(210, 90, 0.9) + FIGURE(60, 106, color);
      break;
    case 'settle':
      body = SKY('#7fb2d6', '#f0dcae') + HILLS('#5e8a45') + SEA.replace('M0 88', 'M0 100') + HALL(150, 60, '#7a4a24')
        + '<g stroke="#3a2412" stroke-width="2"><path d="M120 86 V60"/><path d="M120 60 L138 66 L120 72" fill="' + color + '"/></g>'
        + FIGURE(240, 100, color) + '<path d="M60 86 q14 -30 28 0" fill="#6a5c4a"/><path d="M64 86 v-14 M72 86 v-20 M80 86 v-14" stroke="#9a8a6a"/>';
      break;
    case 'victory':
      body = SKY('#40577a', '#e3b96a') + HILLS('#3f5a37')
        + '<g fill="#e8c46a" opacity="0.35">' + Array.from({ length: 9 }, (_, i) => `<path d="M160 70 L${40 + i * 30} 0 L${52 + i * 30} 0Z"/>`).join('') + '</g>'
        + FIGURE(140, 100, color) + FIGURE(180, 100, color, 'spear')
        + '<g stroke="#3a2412" stroke-width="2.5"><path d="M160 100 V40"/></g><path d="M160 40 L196 48 L160 58Z" fill="' + color + '"/>';
      break;
    case 'defeat':
      body = SKY('#1d1f2b', '#4a3a3a') + HILLS('#262b22')
        + '<g stroke="#5a4a3a" stroke-width="2.5"><path d="M110 104 L140 70"/><path d="M200 104 L170 64"/><path d="M150 106 L230 96"/></g>'
        + '<g fill="#6a6a70" stroke="#2b1a0c"><circle cx="120" cy="104" r="8"/><circle cx="214" cy="100" r="8"/></g>'
        + '<g fill="#1a1a1a"><path d="M60 30 l8 -4 l-4 8z M250 22 l10 -5 l-5 10z M90 18 l7 -3 l-3 7z"/></g>';
      break;
    case 'quest':
      body = SKY('#14182a', '#3a3a6a')
        + '<g fill="#fff">' + Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 97) % 320}" cy="${(i * 53) % 70}" r="${i % 3 ? 0.8 : 1.4}"/>`).join('') + '</g>'
        + '<path d="M0 90 Q80 60 160 70 T320 64" stroke="#7fe0c0" stroke-width="10" fill="none" opacity="0.3"/>'
        + '<path d="M0 80 Q90 50 170 62 T320 50" stroke="#a07fe0" stroke-width="8" fill="none" opacity="0.25"/>'
        + HILLS('#1d2230') + '<circle cx="160" cy="58" r="22" fill="#e8c46a" opacity="0.25"/>'
        + `<g transform="translate(136 34)" color="#e8c46a">${godEmblem('Odin').replace('<svg', '<svg width="48" height="48"')}</g>`;
      break;
    case 'lair':
      body = SKY('#1f2a24', '#5a5a48') + HILLS('#2f3a2a')
        + '<path d="M110 100 Q160 30 210 100Z" fill="#1a140c"/><path d="M130 100 Q160 56 190 100Z" fill="#000"/>'
        + '<g fill="#ffd34d"><circle cx="152" cy="86" r="2.5"/><circle cx="168" cy="86" r="2.5"/></g>' + FIGURE(250, 104, color);
      break;
  }
  return svg(320, 120, body, 'scene');
}

// ─── Interface icons ───────────────────────────────────────────────────────

const ICONS: Record<string, string> = {
  gods: '<path d="M12 2 L14 8 H20 L15 12 L17 18 L12 14 L7 18 L9 12 L4 8 H10Z"/>',
  diplomacy: '<path d="M3 12 L8 7 L12 10 L16 7 L21 12 L16 17 L12 14 L8 17Z"/>',
  recruit: '<path d="M12 3 V21 M8 7 H16"/><path d="M5 21 H19"/><circle cx="12" cy="3" r="1.5"/>',
  save: '<path d="M5 3 H17 L20 6 V21 H4 V3Z"/><path d="M8 3 V8 H15 V3 M7 21 V14 H17 V21"/>',
  load: '<path d="M3 7 H9 L11 9 H21 V19 H3Z"/>',
  menu: '<path d="M4 6 H20 M4 12 H20 M4 18 H20"/>',
  gold: '<ellipse cx="12" cy="16" rx="8" ry="3"/><ellipse cx="12" cy="12" rx="8" ry="3"/><ellipse cx="12" cy="8" rx="8" ry="3"/>',
  glory: '<path d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5Z"/>',
  next: '<path d="M5 5 L13 12 L5 19 M12 5 L20 12 L12 19"/>',
  end: '<path d="M4 20 Q8 4 20 4"/><path d="M15 4 H20 V9"/>',
  build: '<path d="M4 20 H20 M6 20 V10 L12 5 L18 10 V20"/><rect x="10" y="13" width="4" height="7"/>',
  castle: '<path d="M4 20 V8 H7 V11 H10 V8 H14 V11 H17 V8 H20 V20Z"/><path d="M11 20 V15 H13 V20"/>',
  road: '<path d="M8 21 L11 3 M16 21 L13 3 M12 20 V17 M12 13 V10 M12 6 V4"/>',
  sword: '<path d="M18 3 L21 6 L9 18 L6 15Z M5 14 L10 19 M4 20 L7 17"/>',
  shield: '<path d="M12 3 L20 6 V12 Q20 18 12 21 Q4 18 4 12 V6Z"/>',
  ship: '<path d="M2 15 Q12 22 22 15 L20 14 Q12 18 4 14Z M12 16 V3 M7 4 H17 L16 12 H8Z"/>',
  crown: '<path d="M3 18 L5 7 L10 12 L12 5 L14 12 L19 7 L21 18Z"/>',
  scroll: '<path d="M6 4 H18 V18 Q18 21 15 21 H6 Q3 21 3 18 V16 H6Z M18 4 Q21 4 21 7 H18"/>',
  sound: '<path d="M4 9 H8 L13 5 V19 L8 15 H4Z M16 9 Q18 12 16 15 M18 6 Q22 12 18 18"/>',
  wait: '<circle cx="12" cy="12" r="9"/><path d="M12 7 V12 L15 14"/>',
  auto: '<path d="M4 12 A8 8 0 0 1 18 7 M20 12 A8 8 0 0 1 6 17"/><path d="M18 3 V7 H14 M6 21 V17 H10"/>',
  family: '<circle cx="8" cy="7" r="3"/><circle cx="16" cy="7" r="3"/><path d="M3 20 Q3 12 8 12 Q13 12 13 20 M11 20 Q11 12 16 12 Q21 12 21 20"/>',
  food: '<path d="M12 21 V6 M12 9 L8 6 M12 9 L16 6 M12 13 L8 10 M12 13 L16 10 M12 17 L8 14 M12 17 L16 14"/>',
  wall: '<path d="M3 20 H21 V9 H3Z M3 14.5 H21 M8 9 V14.5 M15 9 V14.5 M11 14.5 V20 M18 14.5 V20 M6 14.5 V20"/>',
};

/** A small inline icon in currentColor. */
export function icon(name: string, cls = 'ico'): string {
  const body = ICONS[name];
  if (!body) return '';
  return svg(24, 24, `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</g>`, cls);
}
