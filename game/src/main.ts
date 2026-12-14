import './style.css';
import { MapView } from './render/MapView';
import { Controller } from './ui/controller';
import { sound } from './audio/sound';

async function boot() {
  const view = new MapView();
  await view.init(document.getElementById('map')!);
  const controller = new Controller(view);
  controller.showTitle();
  // Browsers start audio only after a user gesture; every button gives a soft click.
  const unlock = () => sound.unlock();
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);
  document.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('button')) sound.play('click');
  });
  // Handy for debugging in the browser console.
  (window as any).game = controller;
}

boot();
