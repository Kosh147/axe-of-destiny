// The museum of this browser: every relic its players have ever found, whatever they did with it.

import { RELICS } from '../content/relics';

const KEY = 'axe-of-destiny-museum';

export function museum(): string[] {
  try { const all = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(all) ? all.filter((id) => RELICS[id]) : []; } catch { return []; }
}

export function show(id: string): void {
  try { localStorage.setItem(KEY, JSON.stringify([...new Set([...museum(), id])])); } catch { /* private mode */ }
}
