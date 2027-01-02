// How news are shown: short lines with a sign for what they are about, the weightiest first. Other chieftains
// carry their colours and their people, and every place that is known can be clicked to go there.

import { idx } from '../core/grid';
import { PATHS } from '../core/newGame';
import { readReport } from '../core/news';
import type { GameState, Player } from '../core/types';
import { translate } from '../i18n/i18n';
import { icon, type IconName } from './icons';
import { itemPic } from './itemArt';

const esc = (v: unknown) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

/** The people a chieftain leads. */
export const peopleOf = (p: Pick<Player, 'path'>): string => PATHS.find((x) => x.id === p.path)!.name;

/** A chieftain's name with their colours before it and their people after it. */
export const named = (p: Player, own = ''): string =>
  `<span class="who" data-raw><span class="banner" style="background:${hex(p.color)}"></span><b>${esc(p.name)}</b>${own} <span class="fac">(${esc(translate(peopleOf(p)))})</span></span>`;

/** What a line is about: its sign, and how early it is read. */
const KINDS: [RegExp, IconName, number][] = [
  [/declared war on|broken the peace|attacked you without warning|put your son to death/, 'flame', 0],
  [/we were defeated|we held|(seized|burned|sacked|raided|plundered) .+!$|capital has fallen|taken your castle|castle raided|fell upon your army|under siege|cut down\.|rode out against|broke into|got away from the field|ran from the field|^Monsters|stood fast/, 'sword', 1],
  [/ship|storm in the open sea|serpent/, 'ship', 2],
  [/peace|treaty|tribute|trade with you|offer of|messenger|gift of|daughter in marriage|son home/, 'diplomacy', 3],
  [/is complete|won the favour|shows you the nearest|Monks have raised/, 'quest', 4],
  [/^Something old has|, from the hall of|^The set is complete|lies with your army|lies in the hall|left on the field|and found/, 'artefact', 4],
  [/worked? magic|sent by|at the word of/, 'magic', 2],
  [/waits in your hall|has come to|is born to|comes? to serve/, 'recruit', 6],
  [/(raided|sacked|burned|seized|plundered) |gone from the saga|declared war|made peace/, 'terrain', 7],
  [/has grown into|families/, 'hut', 8],
];
const MONEY = /^(Taxes from your settlements|Trade with other chieftains|The keep of your warriors): ([+−]\d+) gold\.$/;

const kindOf = (line: string) => KINDS.find(([re]) => re.test(line)) ?? [/./, 'news', 5] as const;

/** The month's lines as a list. Buttons with `data-at` lead to places. */
export function newsHtml(s: GameState, viewer: number, lines: string[]): string {
  const me = s.players[viewer], known = (p: { x: number; y: number }) => !!me.explored[idx(s, p.x, p.y)];
  const links = new Map<string, (own: string) => string>();
  const go = (name: string, p: { x: number; y: number }) => `<button type="button" class="link place" data-at="${p.x}:${p.y}">${esc(name)}</button>`;
  for (const st of s.settlements) if (known(st)) links.set(translate(st.name), (own) => go(translate(st.name), st) + own);
  for (const it of s.items) if (it.holder === null && known(it)) links.set(translate(it.name), (own) => go(translate(it.name), it) + own);
  for (const p of s.players) if (p.id !== viewer) links.set(p.name, (own) => named(p, own));
  const names = [...links.keys()].filter(Boolean).sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = names.length ? new RegExp(`(?<![\\p{L}\\p{N}])(${names.join('|')})(?![\\p{L}\\p{N}])((?:’|')s(?![\\p{L}]))?`, 'gu') : null;
  const dress = (text: string): string => {
    if (!re) return esc(text);
    let out = '', at = 0;
    for (const m of text.matchAll(re)) {
      out += esc(text.slice(at, m.index)) + links.get(m[1])!(esc(m[2] ?? ''));
      at = m.index + m[0].length;
    }
    return out + esc(text.slice(at));
  };

  const money: string[] = [], rows: { rank: number; html: string }[] = [];
  for (const line of new Set(lines)) {
    const { text, at } = readReport(line), gold = MONEY.exec(text);
    if (gold) { money.push(`<span>${gold[1].startsWith('Taxes') ? 'Taxes' : gold[1].startsWith('Trade') ? 'Trade' : 'Warriors'}</span> <b>${gold[2]}</b>`); continue; }
    const [, sign, rank] = kindOf(text);
    const it = s.items.find((i) => text.includes(i.name));
    let html = dress(translate(text));
    if (at && known(at) && !html.includes(`data-at="${at.x}:${at.y}"`))
      html += ` <button type="button" class="link place" data-at="${at.x}:${at.y}">${esc(translate('Show'))}</button>`;
    rows.push({ rank, html: `<li data-raw>${it ? itemPic(it) : icon(sign, 'mi')}<span>${html}</span></li>` });
  }
  rows.sort((a, b) => a.rank - b.rank);
  if (money.length) rows.push({ rank: 99, html: `<li class="money">${icon('gold', 'mi')}<span>${money.join(' · ')}</span></li>` });
  return `<ul class="news">${rows.map((r) => r.html).join('')}</ul>`;
}
