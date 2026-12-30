import './style.css';
import './mobile.css';
import './mods/looks';
import { MapView } from './render/MapView';
import { Controller } from './ui/controller';
import { sound } from './audio/sound';
import { icon, type IconName } from './ui/icons';
import { setFigureRenderer } from './ui/figureIcons';
import { installTooltips } from './ui/tooltip';
import { applyTheme } from './ui/ornaments';
import { emblemSvg, iconSvg } from './ui/logo';
import { lang, missingTexts, setLang, translate, translateDom } from './i18n/i18n';

async function boot() {
  await setLang(lang);
  translateDom();
  const view = new MapView();
  await view.init(document.getElementById('map')!);
  setFigureRenderer(view.app.renderer);
  installTooltips();
  applyTheme('neutral');
  // The emblem in the top bar and on the browser tab.
  const brand = document.querySelector('#topbar .brand');
  if (brand) brand.innerHTML = `${emblemSvg('bar')}<span>Axe of Destiny</span>`;
  const tab = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (tab) tab.href = `data:image/svg+xml,${encodeURIComponent(iconSvg())}`;
  // Icons on the bar buttons.
  const ICON_FOR: Record<string, IconName> = { gods: 'gods', diplomacy: 'diplomacy', recruit: 'recruit', realm: 'map', save: 'save', load: 'load', menu: 'menu', next: 'next', moveall: 'moveall', news: 'news', end: 'end' };
  document.querySelectorAll<HTMLButtonElement>('button[data-action]').forEach((b) => {
    const name = ICON_FOR[b.dataset.action ?? ''];
    if (name) b.insertAdjacentHTML('afterbegin', icon(name));
  });
  const controller = new Controller(view);
  controller.showTitle();
  // Browsers start audio only after a user gesture; every button gives a soft click.
  const unlock = () => sound.unlock();
  window.addEventListener('pointerdown', unlock);
  // A finger counts as a gesture only once it is lifted.
  window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') unlock(); });
  window.addEventListener('keydown', unlock);
  document.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('button')) sound.play('click');
  });
  // Handy for debugging in the browser console.
  (window as any).game = controller;
  (window as any).i18nMisses = missingTexts;
  (window as any).i18nTranslate = translate;
}

boot().then(() => document.getElementById('loading')?.remove()).catch((err) => {
  console.error(err);
  const el = document.getElementById('loading');
  if (!el) return;
  el.className = 'failed';
  el.textContent = translate('This browser could not start the game. It needs WebGL: try a newer browser, or turn on hardware acceleration in its settings.');
});
