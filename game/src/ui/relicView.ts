// Relics on the screen: the piece itself, the shelf in the realm window, and the museum.

import { RELIC_SETS, RELICS, type RelicSet } from '../content/relics';
import { ofSet } from '../core/relics';
import { icon } from './icons';
import { tip } from './tooltip';

const files = import.meta.glob<string>('../assets/relics/*.webp', { query: '?url', import: 'default', eager: true });
export const relicUrl = (id: string): string => files[`../assets/relics/${id}.webp`];
export const relicPic = (id: string, cls = ''): string => `<img class="relic ${cls}" src="${relicUrl(id)}" alt="">`;
const SETS = Object.keys(RELIC_SETS) as RelicSet[];
const inSet = (set: RelicSet) => Object.keys(RELICS).filter((id) => RELICS[id].set === set);

const shelf = (set: RelicSet, have: string[], body: (id: string) => string, count: boolean) => {
  const n = ofSet(have, set), full = n >= 4;
  return `<div class="shelf ${full ? 'full' : ''}"><div class="shelf-h"><b>${RELIC_SETS[set].name}</b>${count ? `<span class="small muted" data-raw>${n} / 4</span>` : ''}</div>
    <div class="plank">${inSet(set).map(body).join('')}</div>${count ? `<div class="small ${full ? 'gives' : 'muted'}">${full ? icon('artefact', 'mi') : ''}<span>${RELIC_SETS[set].gives}</span></div>` : ''}</div>`;
};

/** One whole set. */
export const wholeSet = (set: RelicSet): string => shelf(set, inSet(set), (id) => `<span class="spot">${relicPic(id)}</span>`, true);

/** What a chieftain keeps, by sets; only those begun. */
export function shelves(have: string[]): string {
  const begun = SETS.filter((x) => ofSet(have, x));
  return `<div class="sect">${icon('artefact')}<span>Relics</span></div>
    <p class="small muted">Old things from monster dens and monasteries. Four of a kind give something while you keep them; whoever takes your capital takes them too.</p>
    ${begun.length ? `<div class="shelves">${begun.map((x) => shelf(x, have, (id) => (have.includes(id)
    ? `<span class="spot" ${tip(`${RELICS[id].name}|${RELICS[id].text}`)}>${relicPic(id)}</span>` : `<span class="spot" ${tip('Not found yet')}>${relicPic(id, 'dark')}</span>`), true)).join('')}</div>` : ''}`;
}

/** All there are; a piece never found is a shadow. */
export const museumHtml = (found: string[]): string => `<div class="shelves museum">${SETS.map((x) => shelf(x, [], (id) => (found.includes(id)
  ? `<button class="spot" data-relic="${id}" aria-label="${RELICS[id].name}">${relicPic(id)}</button>` : `<span class="spot" ${tip('Not found yet')}>${relicPic(id, 'dark')}</span>`), false)).join('')}</div>`;

/** The piece alone, as it is and as it was. */
export const relicCard = (id: string): string => `<div class="relic-card">${relicPic(id)}</div><h2>${RELICS[id].name}</h2>`;
export const relicNote = (id: string): string => `<p class="small muted relic-note"><span>In our world:</span> <span>${RELICS[id].note}</span> · <span data-raw>Cleveland Museum of Art, CC0</span></p>`;
export const museumLink = (id: string): string => `https://clevelandart.org/art/${RELICS[id].no}`;
