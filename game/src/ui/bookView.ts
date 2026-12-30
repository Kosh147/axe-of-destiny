// The player's book: the lands, meetings, beasts and quests of this game, told again in chapters. A chapter begins
// with every new land; what came before the first is how it all began.

import { LAND_OPENINGS } from '../content/lands';
import { PATH_LORE } from '../content/lore';
import { tellingOf } from '../content/chains';
import { QUEST_BY_ID } from '../content/quests';
import { ENCOUNTERS, type EncounterKind } from '../core/encounters';
import { taleOf } from '../core/quests';
import { regionsOf, type Region } from '../core/regions';
import { tileHash } from '../core/rng';
import type { GameState, Page, Player } from '../core/types';
import { eventScene } from './scenes';
import { dividerSvg } from './ornaments';
import { landPicture } from './landArt';

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** How this land's page opens. */
export const openingOf = (s: GameState, r: Region): string => {
  const l = LAND_OPENINGS[r.kind];
  return l[Math.floor(tileHash(r.id, 11, s.settings.seed) * l.length)];
};

/** The chapters: each but the first begins with a land. */
export function chapters(p: Player): Page[][] {
  const out: Page[][] = [[]];
  for (const q of p.book ?? []) {
    if (q.k === 'land') out.push([q]);
    else out[out.length - 1].push(q);
  }
  return out;
}

/** The head of a land's page: picture, chapter and tale. */
export const landHead = (s: GameState, r: Region, chapter: number): string =>
  `${landPicture(r.kind, r.id * 31 + s.settings.seed % 9973)}<div class="chapter">Chapter ${chapter}</div><h2 class="land">${esc(r.name)}</h2><p class="tale">${esc(openingOf(s, r))}</p><p class="tale legend">${esc(r.tale)}</p>`;

function entry(s: GameState, q: Page, date: (turn: number) => string): string {
  const when = `<span class="when muted small">${esc(date(q.turn))}</span>`;
  if (q.k === 'meeting') {
    const m = tellingOf(q.id), o = m?.options[q.option];
    return !m || !o ? '' : `<h3>${esc(m.title)}</h3>${when}<p>${esc(m.text)}</p><p><i class="choice-made">${esc(o.label)}</i>. <span>${esc(o.outcomes[q.outcome]?.text ?? '')}</span></p>`;
  }
  if (q.k === 'beast') {
    const e = ENCOUNTERS[q.id as EncounterKind];
    return !e ? '' : `<h3>${esc(e.name)}</h3>${when}<p>${esc(e.text)}</p><p>${q.won ? 'There was a fight, and it is your warriors who tell of it.' : 'There was a fight, and it is not told at length.'}</p>`;
  }
  if (q.k === 'quest') {
    const d = QUEST_BY_ID.get(q.id);
    if (!d) return '';
    const t = taleOf(s, d);
    return `<h3>${esc(t.title)}</h3>${when}<p>${esc(t.text)}</p><p>And so it was done.</p>`;
  }
  return '';
}

/** One chapter, with the leaves to turn. */
export function bookHtml(s: GameState, p: Player, at: number, date: (turn: number) => string, color: string): string {
  const all = chapters(p), n = Math.max(0, Math.min(at, all.length - 1)), ch = all[n], first = ch[0];
  const region = first?.k === 'land' ? regionsOf(s)[first.id] : undefined;
  const head = region ? `${landHead(s, region, n)}<span class="when muted small">${esc(date(first.turn))}</span>`
    : `${eventScene('quest', color)}<div class="chapter">How it began</div><h2 class="land">The book of ${esc(p.name)}</h2><p class="tale">${esc(PATH_LORE[p.path].lore)}</p>`;
  const rest = ch.filter((q) => q.k !== 'land').map((q) => entry(s, q, date)).filter(Boolean);
  const quiet = n === all.length - 1 ? 'The next page is still empty.' : 'And they went on.';
  return `<div class="book"><div class="leaf">${head}${rest.length ? dividerSvg() + rest.join('') : ''}<p class="quiet muted">${quiet}</p></div>
    <div class="leaves"><button data-leaf="${n - 1}" ${n ? '' : 'disabled'} aria-label="Turn back">‹</button><span class="muted small">Page ${n + 1} of ${all.length}</span><button data-leaf="${n + 1}" ${n < all.length - 1 ? '' : 'disabled'} aria-label="Turn the page">›</button></div></div>`;
}
