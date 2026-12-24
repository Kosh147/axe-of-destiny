// One shared tooltip for the whole interface. Any element with a `title` or `data-tip`
// shows its text on hover, in a small carved label instead of the browser's own.
// A tip may have a bold first line: "Heading|body text".

import { translate } from '../i18n/i18n';
import { fingerWords, isPhone, isTouch } from '../touch';

let tipEl: HTMLDivElement | null = null;
let current: HTMLElement | null = null;

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function render(text: string): string {
  const [head, ...rest] = text.split('|').map((x) => (isTouch() ? fingerWords(translate(x)) : translate(x)));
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
  const tipped = (at: EventTarget | null) => {
    const el = (at as HTMLElement | null)?.closest<HTMLElement>('[title], [data-tip]') ?? null;
    if (el?.hasAttribute('title')) {
      // Take over the native tooltip.
      el.dataset.tip = el.getAttribute('title') ?? '';
      el.removeAttribute('title');
    }
    return el;
  };
  document.addEventListener('mouseover', (e) => {
    // After a tap, browsers play a mouse that was never there.
    if (performance.now() - touched < 900) return;
    const el = tipped(e.target);
    if (el === current) return;
    current = el;
    if (!el || !el.dataset.tip) { tipEl!.classList.remove('show'); return; }
    tipEl!.innerHTML = render(el.dataset.tip);
    tipEl!.classList.add('show');
    place((e as MouseEvent).clientX, (e as MouseEvent).clientY);
  });
  document.addEventListener('mousemove', (e) => { if (current) place(e.clientX, e.clientY); });
  const hide = () => { current = null; tipEl?.classList.remove('show'); };
  document.addEventListener('mousedown', () => { if (performance.now() - touched >= 900) hide(); });
  touchTips(tipped, hide);
  document.addEventListener('keydown', hide);
  // Elements that disappear under the pointer (re-rendered panels) should not leave a tip behind.
  new MutationObserver(() => { if (current && !document.body.contains(current)) hide(); })
    .observe(document.body, { childList: true, subtree: true });
}

/** When a finger last touched the screen. */
let touched = -1e9;

/** Fingers cannot hover: press and hold a button to read its tip (it is not pressed then), or simply tap
 * something that does nothing else. */
function touchTips(tipped: (at: EventTarget | null) => HTMLElement | null, hide: () => void): void {
  let hold = 0, close = 0, from = { x: 0, y: 0 }, swallow = false;
  const show = (el: HTMLElement) => {
    if (!tipEl || !el.dataset.tip) return;
    current = el;
    tipEl.innerHTML = render(el.dataset.tip);
    tipEl.classList.add('show');
    // Above the finger if there is room, and never off the screen.
    const r = el.getBoundingClientRect(), t = tipEl.getBoundingClientRect();
    const top = r.top - t.height - 10;
    tipEl.style.left = `${Math.max(6, Math.min(window.innerWidth - t.width - 6, r.left + r.width / 2 - t.width / 2))}px`;
    tipEl.style.top = `${top > 6 ? top : Math.min(window.innerHeight - t.height - 6, r.bottom + 10)}px`;
    clearTimeout(close);
    close = window.setTimeout(hide, 3000 + el.dataset.tip.length * 35);
  };
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    touched = performance.now();
    swallow = false;
    from = { x: e.clientX, y: e.clientY };
    clearTimeout(hold);
    hide();
    const el = tipped(e.target);
    if (el?.dataset.tip) hold = window.setTimeout(() => { swallow = true; navigator.vibrate?.(12); show(el); }, 450);
  }, true);
  document.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) clearTimeout(hold); }, true);
  const lift = (e: PointerEvent) => { if (e.pointerType === 'touch') { touched = performance.now(); clearTimeout(hold); } };
  document.addEventListener('pointerup', lift, true);
  document.addEventListener('pointercancel', lift, true);
  document.addEventListener('contextmenu', (e) => { if (performance.now() - touched < 2000 && !(e.target as HTMLElement).closest('input, textarea')) e.preventDefault(); });
  document.addEventListener('click', (e) => {
    if (performance.now() - touched > 900) return;
    if (swallow) { swallow = false; e.preventDefault(); e.stopImmediatePropagation(); return; }
    const at = e.target as HTMLElement, el = tipped(at);
    if (el && !at.closest('button, a, input, select, summary, [data-panel], [data-uid]') && (isPhone() || !at.closest('[data-path] svg'))) show(el);
  }, true);
}

/** Attribute for a tip, already escaped for use inside a double-quoted HTML attribute. */
export const tip = (text: string) => `data-tip="${esc(text)}"`;
