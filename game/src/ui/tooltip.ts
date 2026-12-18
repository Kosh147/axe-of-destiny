// One shared tooltip for the whole interface. Any element with a `title` or `data-tip`
// shows its text on hover, in a small carved label instead of the browser's own.
// A tip may have a bold first line: "Heading|body text".

import { translate } from '../i18n/i18n';

let tipEl: HTMLDivElement | null = null;
let current: HTMLElement | null = null;

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function render(text: string): string {
  const [head, ...rest] = text.split('|').map((x) => translate(x));
  if (!rest.length) return esc(head);
  return `<b>${esc(head)}</b><div>${rest.map(esc).join('<br>')}</div>`;
}

function place(x: number, y: number): void {
  if (!tipEl) return;
  const r = tipEl.getBoundingClientRect();
  let left = x + 14, top = y + 18;
  if (left + r.width > window.innerWidth - 6) left = x - r.width - 10;
  if (top + r.height > window.innerHeight - 6) top = y - r.height - 12;
  tipEl.style.left = `${Math.max(6, left)}px`;
  tipEl.style.top = `${Math.max(6, top)}px`;
}

export function installTooltips(): void {
  tipEl = document.createElement('div');
  tipEl.id = 'tip';
  document.body.appendChild(tipEl);
  document.addEventListener('mouseover', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[title], [data-tip]');
    if (el?.hasAttribute('title')) {
      // Take over the native tooltip.
      el.dataset.tip = el.getAttribute('title') ?? '';
      el.removeAttribute('title');
    }
    if (el === current) return;
    current = el;
    if (!el || !el.dataset.tip) { tipEl!.classList.remove('show'); return; }
    tipEl!.innerHTML = render(el.dataset.tip);
    tipEl!.classList.add('show');
    place((e as MouseEvent).clientX, (e as MouseEvent).clientY);
  });
  document.addEventListener('mousemove', (e) => { if (current) place(e.clientX, e.clientY); });
  const hide = () => { current = null; tipEl?.classList.remove('show'); };
  document.addEventListener('mousedown', hide);
  document.addEventListener('keydown', hide);
  // Elements that disappear under the pointer (re-rendered panels) should not leave a tip behind.
  new MutationObserver(() => { if (current && !document.body.contains(current)) hide(); })
    .observe(document.body, { childList: true, subtree: true });
}

/** Attribute for a tip, already escaped for use inside a double-quoted HTML attribute. */
export const tip = (text: string) => `data-tip="${esc(text)}"`;
