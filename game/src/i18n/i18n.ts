// Interface languages. The game is written in English; other languages are dictionaries
// keyed by the English text. The rules and the saves never see a translation: text is
// translated where it is shown, either by an explicit t() or, for the HTML interface,
// by translateDom(), which rewrites text nodes as they enter the page.
//
// Dictionary keys may hold placeholders: {name} matches any text, {n}, {n1}, {n2}…
// match a number. A translation can pick a plural form by number: {n|день|дня|дней}.
// Text caught by a {name} placeholder is itself translated when the dictionary knows it.

import { fingerWords, isTouch } from '../touch';
import { activeMod, allMods, moddable, onModChange } from '../core/mods';

export type Lang = 'en' | 'ru';

/**
 * How a modification rewords the texts built into the screens and the rules. `phrases` are whole texts (with
 * {placeholders}), in English; their translations belong in the modification's own dictionary, under the
 * original text. `words` are put in everywhere, last of all, in each language.
 */
export const WORDING: { phrases: Record<string, string>; words: Record<Lang, [string, string][]> } =
  moddable('wording', { phrases: {}, words: { en: [], ru: [] } });
let words: [RegExp, string][] = [];
let reworded = false;

export const LANGS: { id: Lang; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'ru', name: 'Русский' },
];

const KEY = 'axe-of-destiny-lang';

function initial(): Lang {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'en' || v === 'ru') return v;
  } catch { /* private mode */ }
  return typeof navigator !== 'undefined' && /^ru\b/i.test(navigator.language ?? '') ? 'ru' : 'en';
}

export let lang: Lang = initial();

interface Pattern { re: RegExp; names: string[]; numeric: boolean[]; out: string; weight: number }

const exact = new Map<string, string>();
let patterns: Pattern[] = [];
const cache = new Map<string, string | null>();

// Curly and straight apostrophes are the same letter for lookups.
const norm = (s: string) => s.replace(/\s+/g, ' ').replace(/[’‘]/g, "'").trim();
const reEsc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isNum = (name: string) => /^n\d*$/.test(name);

function compile(key: string, out: string): Pattern {
  const names: string[] = [];
  const numeric: boolean[] = [];
  let src = '';
  let last = 0;
  let literal = 0;
  for (const m of key.matchAll(/\{(\w+)\}/g)) {
    const lit = key.slice(last, m.index);
    src += reEsc(lit);
    literal += lit.length;
    names.push(m[1]);
    numeric.push(isNum(m[1]));
    src += isNum(m[1]) ? '([−+-]?\\d[\\d.,]*)' : '(.+?)';
    last = m.index! + m[0].length;
  }
  const tail = key.slice(last);
  src += reEsc(tail);
  literal += tail.length;
  return { re: new RegExp(`^${src}$`), names, numeric, out, weight: literal };
}

/** Load a dictionary (English text → translation). An empty one means English. */
export function setDictionary(dict: Record<string, string>): void {
  exact.clear();
  cache.clear();
  patterns = [];
  for (const [k, v] of Object.entries(dict)) {
    const key = norm(k);
    exact.set(key, v);
    if (/\{\w+\}/.test(key)) patterns.push(compile(key, v));
  }
  // The most specific patterns (the most fixed text) are tried first.
  patterns.sort((a, b) => b.weight - a.weight);
}

let dictionary: Record<string, string> = {};
let modDictionaries: Record<string, Record<string, string>> = {};

/** Put the language and the wording of the game being played together. */
function rebuild(): void {
  words = WORDING.words[lang].map(([from, to]) => [new RegExp(from, 'gu'), to]);
  reworded = words.length > 0 || Object.keys(WORDING.phrases).length > 0;
  // Each game is known by its name in the others too.
  const names = allMods().flatMap((m) => [m.name, m.blurb, m.notice ?? ''].filter((x) => modDictionaries[m.id]?.[x]).map((x) => [x, modDictionaries[m.id][x]]));
  setDictionary(lang === 'en' ? WORDING.phrases : { ...dictionary, ...Object.fromEntries(names), ...modDictionaries[activeMod()] });
}
const reword = (text: string) => words.reduce((s, [re, to]) => s.replace(re, to), text);

/** English in a modification's own words. */
function ownWords(text: string): string {
  const core = norm(text);
  let out = cache.get(core);
  if (out == null) {
    let hit = exact.get(core);
    if (hit === undefined)
      for (const p of patterns) {
        const m = p.re.exec(core);
        if (m) { hit = fill(p.out, Object.fromEntries(p.names.map((name, i) => [name, m[i + 1]]))); break; }
      }
    out = reword(hit ?? text.trim());
    if (cache.size > 20000) cache.clear();
    cache.set(core, out);
  }
  return /^\s*/.exec(text)![0] + out + /\s*$/.exec(text)![0];
}

/** Russian plural forms: 1 день, 2 дня, 5 дней. */
export function plural(n: number, forms: string[]): string {
  if (forms.length === 1) return forms[0];
  const a = Math.abs(n) % 100, b = a % 10;
  if (lang !== 'ru') return a === 1 ? forms[0] : forms[forms.length - 1];
  if (a > 10 && a < 20) return forms[2] ?? forms[1];
  if (b === 1) return forms[0];
  if (b > 1 && b < 5) return forms[1];
  return forms[2] ?? forms[1];
}

/**
 * Fill a translation's placeholders. `{x}` is the (translated) text caught for x,
 * `{x:acc}` its form in another grammatical case (the dictionary's "acc:…" entry),
 * `{n|форма|формы|форм}` the plural form for the number n.
 */
function fill(template: string, vals: Record<string, string | number>, raw: Record<string, string> = {}): string {
  return template.replace(/\{(\w+)(?::(\w+))?((?:\|[^|}]*)+)?\}/g, (whole, name: string, grammar?: string, forms?: string) => {
    if (!(name in vals)) return whole;
    if (forms) {
      const n = Number(String(vals[name]).replace(/[^\d.-]/g, ''));
      return plural(Number.isFinite(n) ? n : 0, forms.slice(1).split('|'));
    }
    if (grammar) {
      const src = norm(raw[name] ?? String(vals[name]));
      const formed = exact.get(`${grammar}:${src}`) ?? exact.get(`${grammar}:${src.charAt(0).toLowerCase()}${src.slice(1)}`);
      if (formed != null) return formed;
    }
    return String(vals[name]);
  });
}

/** Lists, labels and asides that no entry covers whole: "A · B", "A, B", "A; B", "A (B)", "A: B", sentences. */
function byParts(text: string, depth: number): string | null {
  // A quotation: translate what is inside, and quote it the Russian way.
  const q = /^[“"«](.+)[”"»]$/.exec(text);
  if (q) {
    const inner = translate(q[1], depth + 1);
    return inner !== q[1] ? `«${inner}»` : null;
  }
  // Every way of cutting the text is tried; the one that leaves the least English wins.
  const tries: string[] = [];
  const paren = /^(.+?) \((.+)\)([.!]?)$/.exec(text);
  if (paren) tries.push(`${translate(paren[1], depth + 1)} (${translate(paren[2], depth + 1)})${paren[3]}`);
  const sentences = text.split(/(?<=[.!?…])\s+(?=[A-Z0-9“"(])/);
  if (sentences.length > 1) tries.push(sentences.map((x) => translate(x, depth + 1)).join(' '));
  for (const sep of [' · ', '; ', ', ', ': ', ' and ']) {
    if (!text.includes(sep)) continue;
    const parts = text.split(sep);
    // A joining word ("and") is translated too.
    const word = /\w/.test(sep) ? exact.get(sep.trim()) : undefined;
    tries.push(parts.map((x) => translate(x, depth + 1)).join(word ? ` ${word} ` : sep));
  }
  const english = (x: string) => (x.match(/[A-Za-z]/g) ?? []).length;
  const best = tries.filter((x) => x !== text).sort((a, b) => english(a) - english(b))[0];
  return best && english(best) < english(text) ? best : null;
}

function lookup(text: string, depth: number): string | null {
  const hit = exact.get(text);
  if (hit != null) return hit;
  // "village" finds "Village" and keeps the small letter; "Their archer" finds "their archer".
  const first = text.charAt(0), rest = text.slice(1);
  const flip = first === first.toUpperCase() ? first.toLowerCase() + rest : first.toUpperCase() + rest;
  if (flip !== text) {
    const u = exact.get(flip);
    if (u != null) return (first === first.toUpperCase() ? u.charAt(0).toUpperCase() : u.charAt(0).toLowerCase()) + u.slice(1);
  }
  if (depth > 5) return null;
  for (const p of patterns) {
    const m = p.re.exec(text);
    if (!m) continue;
    const vals: Record<string, string> = {}, raw: Record<string, string> = {};
    p.names.forEach((name, i) => {
      raw[name] = m[i + 1];
      vals[name] = p.numeric[i] ? m[i + 1] : translate(m[i + 1], depth + 1);
    });
    return fill(p.out, vals, raw);
  }
  return byParts(text, depth);
}

/** Translate a whole text as shown, or return it as it is. Spacing around it is kept. */
export function translate(text: string, depth = 0): string {
  if (!text || !/[A-Za-z]/.test(text)) return text;
  if (lang === 'en') return reworded && text.length <= 2000 ? ownWords(text) : text;
  if (text.length > 2000) return text;
  const core = norm(text);
  let out = cache.get(core);
  if (out === undefined) {
    out = lookup(core, depth);
    if (out != null && words.length) out = reword(out);
    if (cache.size > 20000) cache.clear();
    cache.set(core, out);
  }
  if (out == null) {
    if (depth === 0) missed(core);
    return text;
  }
  const lead = /^\s*/.exec(text)![0], trail = /\s*$/.exec(text)![0];
  return lead + out + trail;
}

/** Translate a text and fill its {placeholders}. */
export function t(en: string, vals?: Record<string, string | number>): string {
  if (lang === 'en') {
    const own = exact.get(norm(en)) ?? en;
    return reword(vals ? fill(own, vals) : own);
  }
  const hit = exact.get(norm(en));
  if (hit != null) return reword(vals ? fill(hit, vals) : hit);
  return translate(vals ? fill(en, vals) : en);
}

// Texts that found no translation, for whoever is filling the dictionary (see window.i18nMisses).
const misses = new Set<string>();
function missed(text: string): void {
  if (misses.size < 3000) misses.add(text);
}
export const missingTexts = () => [...misses];

// ─── The HTML interface ────────────────────────────────────────────────────

const ATTRS = ['placeholder', 'aria-label', 'data-confirm'];
/** The English each node was written in, so the language can change on an open page. */
const source = new WeakMap<Node, { en: string; shown: string }>();
const attrSource = new WeakMap<Element, Record<string, { en: string; shown: string }>>();

const skip = (el: Element | null) => !el || !!el.closest('script, style, textarea, [data-raw]');

function doText(n: Text): void {
  if (skip(n.parentElement)) return;
  const v = n.nodeValue ?? '';
  const rec = source.get(n);
  // Our own last write: nothing new to translate.
  const en = rec && rec.shown === v ? rec.en : v;
  const out = isTouch() ? fingerWords(translate(en)) : translate(en);
  if (out !== v) n.nodeValue = out;
  if (out !== en) source.set(n, { en, shown: out });
  else if (rec) source.delete(n);
}

function doAttrs(el: Element): void {
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v == null) continue;
    const recs = attrSource.get(el) ?? {};
    const rec = recs[a];
    const en = rec && rec.shown === v ? rec.en : v;
    const out = translate(en);
    if (out !== v) el.setAttribute(a, out);
    recs[a] = { en, shown: out };
    attrSource.set(el, recs);
  }
}

function doTree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) return doText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (skip(el)) return;
  doAttrs(el);
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) doText(n as Text);
    else doAttrs(n as Element);
  }
}

let observing = false;

/** Keep the page translated from now on. */
export function translateDom(): void {
  doTree(document.body);
  document.title = translate('Axe of Destiny');
  if (observing) return;
  observing = true;
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') doText(m.target as Text);
      else if (m.type === 'attributes') doAttrs(m.target as Element);
      else m.addedNodes.forEach(doTree);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

/** Switch the language: loads its dictionary and retranslates the page. */
export async function setLang(l: Lang): Promise<void> {
  // The dictionary first: until it is in, the page stays in the language it was.
  const ru = l === 'ru' ? await import('./ru/index') : null;
  lang = l;
  dictionary = ru?.RU ?? {};
  modDictionaries = ru?.MOD_RU ?? {};
  rebuild();
  try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
  if (typeof document !== 'undefined') document.documentElement.lang = l;
  if (observing) translateDom();
}

// Another game speaks in other words: the page follows.
onModChange(() => { rebuild(); if (observing) translateDom(); });
