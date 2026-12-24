// Ornamental frames for the interface, one style per Path, drawn as SVG and used as
// CSS border images. Aesir: gold interlace. Vanir: leafy vines. Jotnar: iron teeth and
// embers. Dvergar: stepped key pattern and rune stones.

import type { PathId } from '../core/types';
import { moddable, onModChange } from '../core/mods';

interface Theme { band: string; line: string; accent: string; gem: string; edge: string; corner: string }

const S = 60; // canvas; slices are 20 px

function knotCorner(c: Theme) {
  return `<circle cx="10" cy="10" r="7" fill="${c.band}" stroke="${c.line}" stroke-width="1.6"/>
    <path d="M4 10 Q10 2 16 10 Q10 18 4 10Z M10 4 Q18 10 10 16 Q2 10 10 4Z" fill="none" stroke="${c.accent}" stroke-width="1.6"/>
    <circle cx="10" cy="10" r="2.4" fill="${c.gem}"/>`;
}
const THEMES: Record<PathId | 'neutral', Theme> = {
  neutral: {
    band: '#2a1f16', line: '#8a6a3e', accent: '#e8c46a', gem: '#c9a457',
    edge: '<path d="M20 10 Q25 4 30 10 T40 10" fill="none" stroke="#c9a457" stroke-width="1.4"/><path d="M20 10 Q25 16 30 10 T40 10" fill="none" stroke="#8a6a3e" stroke-width="1.4"/>',
    corner: '',
  },
  aesir: {
    band: '#1d2238', line: '#c9a457', accent: '#e8c46a', gem: '#4f8fe0',
    edge: `<path d="M20 10 C24 3 26 3 30 10 S36 17 40 10" fill="none" stroke="#e8c46a" stroke-width="2"/>
      <path d="M20 10 C24 17 26 17 30 10" fill="none" stroke="#1d2238" stroke-width="4"/>
      <path d="M20 10 C24 17 26 17 30 10 S36 3 40 10" fill="none" stroke="#9fb6e8" stroke-width="2"/>`,
    corner: '',
  },
  vanir: {
    band: '#16281b', line: '#a8b860', accent: '#d8e08a', gem: '#f0d060',
    edge: `<path d="M20 11 Q25 6 30 11 T40 11" fill="none" stroke="#8fb85a" stroke-width="1.6"/>
      <path d="M25 8.5 Q27 3 31 4 Q29 8 25 8.5Z" fill="#6fae4a"/><path d="M35 13.5 Q33 18 29 17 Q31 13 35 13.5Z" fill="#6fae4a"/>`,
    corner: `<g transform="translate(10 10)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-4.5" rx="2.6" ry="4.2" fill="#e8d07a" transform="rotate(${a})"/>`).join('')}
      <circle r="2.3" fill="#c0603a"/></g>`,
  },
  jotnar: {
    band: '#2a1210', line: '#7a7a80', accent: '#c94a2a', gem: '#ff8a3a',
    edge: `<path d="M20 4 L25 13 L30 4 L35 13 L40 4" fill="#3a3a40" stroke="#9a9aa2" stroke-width="1"/>
      <path d="M20 16 H40" stroke="#c94a2a" stroke-width="1.4"/>`,
    corner: `<path d="M10 1 L12.5 7.5 L19 10 L12.5 12.5 L10 19 L7.5 12.5 L1 10 L7.5 7.5Z" fill="#4a4a52" stroke="#9a9aa2" stroke-width="1"/>
      <circle cx="10" cy="10" r="2.6" fill="#ff8a3a"/>`,
  },
  dvergar: {
    band: '#2a2014', line: '#b8862a', accent: '#e0a92a', gem: '#5ab0a0',
    edge: `<path d="M20 15 H24 V6 H32 V12 H28 V9 M32 15 H36 V6 H40" fill="none" stroke="#e0a92a" stroke-width="1.6"/>`,
    corner: `<rect x="3" y="3" width="14" height="14" rx="2" fill="#4a3a28" stroke="#e0a92a" stroke-width="1.4"/>
      <path d="M8 6 V14 M8 6 L12 9 M8 10 L12 13" stroke="#e0a92a" stroke-width="1.4" fill="none"/>`,
  },
};

moddable('themes', THEMES);
// The frames are drawn anew when another game is played.
onModChange(() => { if (typeof document !== 'undefined') delete document.documentElement.dataset.path; });

function frameSvg(path: PathId | 'neutral'): string {
  const c = THEMES[path];
  const corner = c.corner || knotCorner(c);
  // One side: the top band with its left corner; rotated four times around the centre.
  const side = `<rect x="0" y="0" width="${S}" height="20" fill="${c.band}"/>
    <path d="M0 2 H${S} M0 18 H${S}" stroke="${c.line}" stroke-width="1.5"/>
    ${c.edge}`;
  const sides = [0, 90, 180, 270].map((r) => `<g transform="rotate(${r} 30 30)">${side}</g>`).join('');
  const corners = [0, 90, 180, 270].map((r) => `<g transform="rotate(${r} 30 30)"><rect width="20" height="20" fill="${c.band}"/>${corner}</g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${sides}${corners}</svg>`;
}

const url = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Knotwork divider for between sections of a page. */
export function dividerSvg(color = '#8a5a1a'): string {
  const knots = Array.from({ length: 7 }, (_, i) => {
    const x = 20 + i * 40;
    return `<path d="M${x - 14} 8 Q${x} -4 ${x + 14} 8 Q${x} 20 ${x - 14} 8Z" fill="none" stroke="${color}" stroke-width="1.5"/><circle cx="${x}" cy="8" r="2" fill="${color}"/>`;
  }).join('');
  return `<svg class="divider" viewBox="0 0 280 16" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <path d="M0 8 H280" stroke="${color}" stroke-width="1" opacity="0.6"/>${knots}</svg>`;
}

/** Set the interface's frames and accent colours for the Path whose turn it is. */
export function applyTheme(path: PathId | 'neutral'): void {
  const root = document.documentElement;
  if (root.dataset.path === path) return;
  root.dataset.path = path;
  root.style.setProperty('--frame-img', url(frameSvg(path)));
  root.style.setProperty('--frame-band', THEMES[path].band);
  root.style.setProperty('--path-accent', THEMES[path].accent);
  root.style.setProperty('--path-gem', THEMES[path].gem);
  // The vellum pages use a neutral gold frame for the title, the Path's own otherwise.
  root.style.setProperty('--page-frame-img', url(frameSvg(path)));
}
