import './style.css';
import { MapView } from './render/MapView';
import { Controller } from './ui/controller';

async function boot() {
  const view = new MapView();
  await view.init(document.getElementById('map')!);
  const controller = new Controller(view);
  controller.showTitle();
  // Handy for debugging in the browser console.
  (window as any).game = controller;
}

boot();
