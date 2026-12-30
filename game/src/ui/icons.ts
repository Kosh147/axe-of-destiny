// The small signs of the interface. They are read at 13 to 22 pixels, so each is one plain thing with a bold
// outline and no fine lines, and no two meanings share a sign.

/** On a 24-unit grid in currentColor: a tinted body (T) and solid parts (S). */
const T = 'fill="currentColor" fill-opacity="0.3"';
const S = 'fill="currentColor"';
const plus = (x: number, y: number, r = 3) => `<path stroke-width="2.200" d="M${x - r} ${y} H${x + r} M${x} ${y - r} V${y + r}"/>`;

export const ICONS = {
  // ─── Numbers of a warrior ───
  sword: `<path ${T} d="M20.500 3.500 L20 8 L10.500 17.500 L6.500 13.500 L16 4Z"/><path d="M4.500 12.500 L11.500 19.500 M7.500 16.500 L3.500 20.500" stroke-width="2.400"/>`,
  bow: `<path d="M6 3 Q21 5 18 18" stroke-width="2.400"/><path d="M6 3 L18 18" stroke-width="1.100"/><path d="M20 4 L5 19 M20 4 L15.500 4.800 M20 4 L19.200 8.500"/><path d="M5 19 L3 17.500 M5 19 L6.500 21"/>`,
  heart: `<path ${S} d="M12 20.500 Q3 13.500 3 8.500 Q3 4 7.500 4 Q10.500 4 12 7 Q13.500 4 16.500 4 Q21 4 21 8.500 Q21 13.500 12 20.500Z"/>`,
  shield: `<path ${T} d="M12 2.500 L20 5.500 V12 Q20 18 12 21.500 Q4 18 4 12 V5.500Z"/><path ${S} stroke="none" d="M12 2.500 V21.500 Q4 18 4 12 V5.500Z"/>`,
  boot: `<path ${T} d="M7 3 H14 V12 Q20 13 21 16 V18 H6 Q5 14 7 11Z"/><path d="M6 21 H21 M7 7 H14" stroke-width="2.200"/>`,

  // ─── Land and settlements ───
  gold: `<ellipse ${T} cx="12" cy="7" rx="8" ry="3.500"/><path ${T} d="M4 7 V17 Q4 20.500 12 20.500 Q20 20.500 20 17 V7 Q20 10.500 12 10.500 Q4 10.500 4 7Z"/><path d="M4 12 Q4 15.500 12 15.500 Q20 15.500 20 12"/>`,
  food: `<path d="M12 22 V9" stroke-width="2"/><path ${S} stroke-width="0.800" d="M12 8 Q9 5 12 1.500 Q15 5 12 8Z M11 12.500 Q6.500 12.500 6.500 7.500 Q11 8 11 12.500Z M13 12.500 Q17.500 12.500 17.500 7.500 Q13 8 13 12.500Z M11 18 Q6.500 18 6.500 13 Q11 13.500 11 18Z M13 18 Q17.500 18 17.500 13 Q13 13.500 13 18Z"/>`,
  goods: `<path ${T} d="M6 4 H18 Q21 12 18 20 H6 Q3 12 6 4Z"/><path d="M4.800 8.500 H19.200 M4.800 15.500 H19.200" stroke-width="2.200"/><path d="M10 4 Q8.800 12 10 20 M14 4 Q15.200 12 14 20" stroke-width="1.100"/>`,
  family: `<circle ${S} cx="7" cy="6" r="2.800"/><circle ${S} cx="17" cy="6" r="2.800"/><path ${T} d="M2.500 20 V15 Q2.500 11 7 11 Q9.500 11 10.500 12.500 M21.500 20 V15 Q21.500 11 17 11 Q14.500 11 13.500 12.500"/><circle ${S} cx="12" cy="13.800" r="2"/><path ${S} d="M8.800 21 V20 Q8.800 17.500 12 17.500 Q15.200 17.500 15.200 20 V21Z"/>`,
  hut: `<path ${T} d="M5 11 V20.500 H19 V11"/><path d="M2 12.500 L12 3.500 L22 12.500" stroke-width="2.400"/><path ${S} d="M10 20.500 V15 H14 V20.500Z"/>`,
  chest: `<path ${T} d="M3 11 V8 Q3 4.500 7 4.500 H17 Q21 4.500 21 8 V11Z"/><path ${T} d="M3 11 H21 V20 H3Z"/><path ${S} d="M10 9.500 H14 V14.500 H10Z"/>`,
  wall: `<path ${T} d="M2.500 20.500 V6 H6.500 V9 H10 V6 H14 V9 H17.500 V6 H21.500 V20.500Z"/><path d="M2.500 14.500 H21.500 M8 14.500 V20.500 M16 14.500 V20.500 M12 9 V14.500" stroke-width="1.300"/>`,
  highwall: `<path ${T} d="M2.500 21 V13 H21.500 V21Z"/><path ${S} d="M4 13 V3 H6 V5 H8 V3 H10 V13Z M14 13 V3 H16 V5 H18 V3 H20 V13Z"/><path d="M10 21 V18 Q12 15.500 14 18 V21"/>`,
  palisade: `<path ${T} d="M3 21 V8 L5.500 4 L8 8 V21Z M9.500 21 V8 L12 4 L14.500 8 V21Z M16 21 V8 L18.500 4 L21 8 V21Z"/><path d="M2 12 H22 M2 17 H22" stroke-width="1.800"/>`,
  castle: `<path ${T} d="M3 21 V8 H8 V21Z M16 21 V8 H21 V21Z M8 21 V12 H16 V21Z"/><path ${S} d="M2.300 8 L5.500 2.500 L8.700 8Z M15.300 8 L18.500 2.500 L21.700 8Z M10.300 21 V18 Q12 15.300 13.700 18 V21Z"/>`,
  market: `<path ${S} d="M3 9 L5 3.500 H19 L21 9 Q19 12 16.500 9.500 Q14.500 12 12 9.500 Q9.500 12 7.500 9.500 Q5 12 3 9Z"/><path d="M5 12.500 V21 M19 12.500 V21"/><path ${T} d="M5 15.500 H19 V21 H5Z"/>`,
  hall: `<path ${T} d="M4 12 H20 V20.500 H4Z"/><path ${T} d="M2 12.500 L6 5.500 H18 L22 12.500Z"/><path d="M4.500 3 L7.500 7.500 M7.500 3 L4.500 7.500 M16.500 3 L19.500 7.500 M19.500 3 L16.500 7.500" stroke-width="1.600"/><path ${S} d="M10 20.500 V16 H14 V20.500Z"/>`,
  muster: `<path d="M12 22 V3 M6 8 H18" stroke-width="2.200"/><path ${T} d="M7.500 8 L8.500 18 H15.500 L16.500 8Z"/><circle ${S} cx="12" cy="4" r="2.500"/><path d="M8 22 H16"/>`,
  build: `<path d="M12 10 V21" stroke-width="3"/><path ${S} d="M4 4 H16 Q20 4 21 9 Q18 7.500 16 9.500 H4Z"/>`,
  road: `<path ${T} d="M9 3 H15 L21 21 H3Z"/><path d="M12 5 V7.500 M12 11 V14 M12 17.500 V21" stroke-width="2"/>`,
  river: `<path d="M2 7 Q5 3.500 8.500 7 T15 7 T22 7 M2 13 Q5 9.500 8.500 13 T15 13 T22 13 M2 19 Q5 15.500 8.500 19 T15 19 T22 19" stroke-width="2.200"/>`,
  terrain: `<path ${T} d="M1.500 20 L9 6 L13 13 L16 9 L22.500 20Z"/><path ${S} d="M9 6 L6.300 11 L8.300 10.300 L9.800 11.800 L11.500 10.300Z"/>`,
  flame: `<path ${T} d="M12 2 Q20 9 19 15.500 Q18 22 12 22 Q6 22 5 15.500 Q5 11 8.500 8.500 Q8.800 11 10.500 12 Q10 6 12 2Z"/><path ${S} stroke="none" d="M12.500 12 Q16 15.500 15 18.500 Q14 21 12 21 Q9.500 21 9 18.500 Q9 16.500 10.500 15.500 Q12.500 15 12.500 12Z"/>`,
  monastery: `<path ${T} d="M4 21 V11 L12 5.500 L20 11 V21Z"/><path d="M12 1.500 V8 M9.500 3.500 H14.500" stroke-width="2"/><path ${S} d="M10 21 V16 Q12 13.500 14 16 V21Z"/>`,

  // ─── Orders ───
  go: `<path ${T} d="M3 9 H12 V4 L21.500 12 L12 20 V15 H3Z"/>`,
  moveall: `<path ${T} d="M9 9 H14 V5 L22 12 L14 19 V15 H9Z"/><path d="M2 7 H6 M2 12 H6 M2 17 H6" stroke-width="2.200"/>`,
  next: `<path ${S} d="M3.500 5 L12 12 L3.500 19Z M12.500 5 L21 12 L12.500 19Z"/>`,
  skip: `<path ${S} d="M4.500 5 L15 12 L4.500 19Z"/><path d="M19 5 V19" stroke-width="3"/>`,
  done: `<path d="M4 13 L9.500 18.500 L20 6" stroke-width="3"/>`,
  wait: `<circle ${T} cx="12" cy="12" r="9"/><path d="M12 6.500 V12 L16 14.500" stroke-width="2.200"/>`,
  eye: `<path ${T} d="M1.500 12 Q12 1.500 22.500 12 Q12 22.500 1.500 12Z"/><circle ${S} cx="12" cy="12" r="3.200"/>`,
  join: `<circle ${S} cx="12" cy="12" r="3.200"/><path d="M2.500 12 H7 M5 9.500 L7.500 12 L5 14.500 M21.500 12 H17 M19 9.500 L16.500 12 L19 14.500 M12 2.500 V7 M9.500 5 L12 7.500 L14.500 5 M12 21.500 V17 M9.500 19 L12 16.500 L14.500 19"/>`,
  scatter: `<circle ${S} cx="12" cy="12" r="2.600"/><path d="M8 12 H2.500 M5 9.500 L2.500 12 L5 14.500 M16 12 H21.500 M19 9.500 L21.500 12 L19 14.500 M12 8 V2.500 M9.500 5 L12 2.500 L14.500 5 M12 16 V21.500 M9.500 19 L12 21.500 L14.500 19"/>`,
  split: `<path d="M12 21.500 V14 L5 6 M12 14 L19 6" stroke-width="2.400"/><path ${S} d="M3 3 L9 4.500 L4.500 9Z M21 3 L15 4.500 L19.500 9Z"/>`,
  settle: `<path ${T} d="M4 12 V21 H15 V12"/><path d="M1.500 13 L9.500 5.500 L17.500 13" stroke-width="2.200"/>${plus(19, 6, 3.2)}`,
  cancel: `<path d="M8 4 L3.500 8.500 L8 13" stroke-width="2.400"/><path d="M4 8.500 H14 Q20.500 8.500 20.500 14.500 Q20.500 20 14 20 H8" stroke-width="2.400"/>`,
  cross: `<path d="M5 5 L19 19 M19 5 L5 19" stroke-width="3"/>`,
  auto: `<circle cx="12" cy="12" r="5.500" stroke-width="2.200"/><circle ${S} cx="12" cy="12" r="1.500"/><path d="M12 2 V6 M12 18 V22 M2 12 H6 M18 12 H22 M5 5 L7.800 7.800 M16.200 16.200 L19 19 M19 5 L16.200 7.800 M7.800 16.200 L5 19" stroke-width="2.600"/>`,
  retreat: `<path ${T} d="M21 9 H12 V4 L2.500 12 L12 20 V15 H21Z"/>`,
  flee: `<circle ${S} cx="15" cy="4" r="2.400"/><path d="M14 8 L10.500 14 L15 16.500 L13.500 22 M10.500 14 L8.500 18 L3 18.500 M13.500 8.500 L8 9 L6 12 M14 8.500 L17 12 L21 11.500" stroke-width="2.300"/>`,
  cast: `<path d="M3.500 20.500 L14 10" stroke-width="3"/><path ${S} d="M17 1.500 L18.500 5.500 L22.500 7 L18.500 8.500 L17 12.500 L15.500 8.500 L11.500 7 L15.500 5.500Z"/><path d="M7 4 V8 M5 6 H9 M20 16 V20 M18 18 H22"/>`,
  army: `<path d="M4 4 L17 17 M20 4 L7 17 M13.500 19.500 L19.500 13.500 M10.500 19.500 L4.500 13.500" stroke-width="2.300"/><path d="M17 17 L20.500 20.500 M7 17 L3.500 20.500" stroke-width="3"/>`,
  recruit: `<circle ${S} cx="9" cy="8" r="4"/><path ${T} d="M2 21 Q2 13.500 9 13.500 Q16 13.500 16 21Z"/>${plus(19, 8, 3.2)}`,
  flag: `<path d="M5 22 V2.500" stroke-width="2.400"/><path ${T} d="M5 4 H20 L16 8.500 L20 13 H5Z"/>`,

  // ─── Realm and gods ───
  hourglass: `<path d="M5 3 H19 M5 21 H19" stroke-width="2.400"/><path ${T} d="M7 3 Q7 9 12 12 Q17 9 17 3Z M7 21 Q7 15 12 12 Q17 15 17 21Z"/><path ${S} stroke="none" d="M8.500 21 Q12 15 15.500 21Z M9 6.500 H15 L12 10.500Z"/>`,
  end: `<path ${S} d="M11 3 A9 9 0 0 0 11 21 A12 12 0 0 1 11 3Z"/><path d="M12 12 H22 M18 8 L22 12 L18 16" stroke-width="2.400"/>`,
  glory: `<path ${S} d="M12 6 L13.500 10 L17.500 10.200 L14.300 12.800 L15.400 17 L12 14.600 L8.600 17 L9.700 12.800 L6.500 10.200 L10.500 10Z" stroke-width="0.800"/><path d="M7.500 3 Q1.500 7 3 13.500 Q4.500 19.500 11 21 M16.500 3 Q22.500 7 21 13.500 Q19.500 19.500 13 21" stroke-width="2.200"/><path d="M2.700 9 L5.500 10.500 M4 15.500 L7 15 M21.300 9 L18.500 10.500 M20 15.500 L17 15"/>`,
  quest: `<path ${T} d="M6 22 V8 Q6 2 12 2 Q18 2 18 8 V22Z"/><path d="M12 6.500 V13.500" stroke-width="3"/><circle ${S} cx="12" cy="18" r="1.400"/><path d="M3 22 H21"/>`,
  gods: `<path ${T} d="M12 2 Q19 2 19.500 7.500 Q22.500 9 21 12.500 Q19 15.500 15 14 H9 Q5 15.500 3 12.500 Q1.500 9 4.500 7.500 Q5 2 12 2Z"/><path d="M12 8 V18 M12 12 L8.500 9 M12 11 L15.500 8 M12 18 L6 22 M12 18 L18 22 M12 18 V22" stroke-width="2"/>`,
  blessing: `<circle ${S} cx="12" cy="12" r="4"/><path d="M12 1.500 V5 M12 19 V22.500 M1.500 12 H5 M19 12 H22.500 M4.600 4.600 L7 7 M17 17 L19.400 19.400 M19.400 4.600 L17 7 M7 17 L4.600 19.400" stroke-width="2.200"/>`,
  magic: `<path ${S} d="M10 3 L12 9.500 L18.500 12 L12 14.500 L10 21 L8 14.500 L1.500 12 L8 9.500Z"/><path d="M19 2.500 V7.500 M16.500 5 H21.500 M19 17 V21 M17 19 H21"/>`,
  diplomacy: `<path ${T} d="M2.500 3.500 H15 V12 H8 L4.500 15.500 V12 H2.500Z"/><path ${S} d="M18 8.500 H21.500 V17 H19.500 V20.500 L16 17 H10 V15 H18Z"/>`,
  artefact: `<circle cx="12" cy="15.500" r="6" stroke-width="2.600"/><path ${S} d="M7.500 4.500 L9.500 1.500 H14.500 L16.500 4.500 L12 9.500Z"/>`,
  charm: `<path d="M5 2.500 Q6.500 10 12 10.500 Q17.500 10 19 2.500" stroke-width="1.700"/><circle ${T} cx="12" cy="16" r="5.800"/><circle ${S} cx="12" cy="16" r="1.900"/>`,
  crown: `<path ${T} d="M3 18 L2 6.500 L8 11.500 L12 4 L16 11.500 L22 6.500 L21 18Z"/><path d="M4 21.500 H20" stroke-width="2.200"/>`,
  son: `<circle ${S} cx="12" cy="6.500" r="4"/><path ${T} d="M5 21.500 V17 Q5 12.500 12 12.500 Q19 12.500 19 17 V21.500Z"/>`,
  daughter: `<path ${T} d="M7 11 V6.500 Q7 2 12 2 Q17 2 17 6.500 V11"/><circle ${S} cx="12" cy="7" r="3.200"/><path ${T} d="M9.500 12.500 H14.500 L20 21.500 H4Z"/>`,
  computer: `<path ${T} d="M4 8 H20 V20 H4Z"/><path d="M12 8 V3.500 M1.500 12 V16 M22.500 12 V16 M9 16.500 H15" stroke-width="2"/><circle ${S} cx="9" cy="12.300" r="1.300"/><circle ${S} cx="15" cy="12.300" r="1.300"/><circle ${S} cx="12" cy="3" r="1.200"/>`,

  // ─── Ships ───
  ship: `<path ${T} d="M2 14 Q4 15 6 14.500 H18 Q20 15 22 14 Q21 20 16 20 H8 Q3 20 2 14Z"/><path d="M12 14 V2" stroke-width="1.800"/><path ${S} d="M6 4 H18 Q19.500 7.500 17.500 11.500 H6.500 Q8 7.500 6 4Z"/>`,

  // ─── The game itself ───
  map: `<path ${T} d="M2 5.500 L8.500 3 L15.500 5.500 L22 3 V18.500 L15.500 21 L8.500 18.500 L2 21Z"/><path d="M8.500 3 V18.500 M15.500 5.500 V21"/>`,
  news: `<path ${T} d="M2.500 5 H21.500 V19 H2.500Z"/><path d="M2.500 5.500 L12 13 L21.500 5.500" stroke-width="2"/>`,
  scroll: `<path ${T} d="M6 5.500 H18 V18.500 H6Z"/><path d="M4 3.800 H20 M4 20.200 H20" stroke-width="3.400"/><path d="M9 9.500 H15 M9 14 H15"/>`,
  book: `<path ${T} d="M12 6 Q8 3 2.500 4 V19 Q8 18 12 21 Q16 18 21.500 19 V4 Q16 3 12 6Z"/><path d="M12 6 V21" stroke-width="2.200"/>`,
  save: `<path ${T} d="M3 14 V21 H21 V14"/><path d="M12 2.500 V14 M7.500 10 L12 14.500 L16.500 10" stroke-width="2.600"/>`,
  load: `<path ${T} d="M2.500 19.500 V5 H9 L11.500 8 H20 V11"/><path ${T} d="M2.500 19.500 L6 11 H22.500 L19 19.500Z"/>`,
  cloud: `<path ${T} d="M7 19 Q2 19 2 14.500 Q2 10.500 6 10 Q7 4.500 12.500 4.500 Q17.500 4.500 18.500 10 Q22 10.500 22 14.500 Q22 19 17.500 19Z"/>`,
  menu: `<path d="M4 6 H20 M4 12 H20 M4 18 H20" stroke-width="3"/>`,
  info: `<circle ${T} cx="12" cy="12" r="9.500"/><path d="M12 11 V17" stroke-width="2.800"/><circle ${S} cx="12" cy="7" r="1.100"/>`,
  help: `<circle ${T} cx="12" cy="12" r="9.500"/><path d="M8.800 9.500 Q8.800 6.300 12 6.300 Q15.200 6.300 15.200 9 Q15.200 11 12 12.200 V13.800" stroke-width="2.300"/><circle ${S} cx="12" cy="17.300" r="0.900"/>`,
  sound: `<path ${T} d="M3 9 H7.500 L13 4.500 V19.500 L7.500 15 H3Z"/><path d="M16.500 9 Q18.500 12 16.500 15 M19.500 6 Q23 12 19.500 18" stroke-width="2.200"/>`,
};
export type IconName = keyof typeof ICONS;

/** A small inline icon in currentColor. */
export const icon = (name: IconName, cls = 'ico'): string =>
  `<svg class="${cls}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</g></svg>`;
