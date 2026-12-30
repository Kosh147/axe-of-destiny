// What the Extended rules add to a warrior, for tooltips and chips.

import { TRAITS, UNITS } from '../data/units';
import type { UnitType } from '../core/types';
import { icon } from './icons';
import { tip } from './tooltip';

const armourLine = (n: number) => `Armour ${n}: arrows hurt ${n * 10}% less often, and blows less often too`;

export const traitLines = (t: UnitType): string[] => {
  const { armour, traits } = UNITS[t];
  return [...(armour ? [armourLine(armour)] : []), ...(traits ?? []).map((k) => `${TRAITS[k].name}: ${TRAITS[k].text}`)];
};

export const traitChips = (t: UnitType): string => {
  const { armour, traits } = UNITS[t];
  return (armour ? `<span class="chip" ${tip(`Armour|${armourLine(armour)}`)}>${icon('shield', 'mi')}<b>${armour}</b></span>` : '')
    + (traits ?? []).map((k) => `<span class="chip" ${tip(`${TRAITS[k].name}|${TRAITS[k].text}`)}><b>${TRAITS[k].name}</b></span>`).join('');
};
