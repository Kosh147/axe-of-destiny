import { describe, expect, it } from 'vitest';
import { fingerWords, isPhone, isTouch, PHONE } from './touch';
import { UI } from './i18n/ru/ui';

describe('words for a finger', () => {
  it('speak of taps, not of clicks and keys', () => {
    expect(fingerWords('Go (O)')).toBe('Go');
    expect(fingerWords('Right-click an army to select it')).toBe('Press and hold an army to select it');
    expect(fingerWords('Click a tile to plan a route, then Go (O) or click it again')).toBe('Tap a tile to plan a route, then Go or tap it again');
    expect(fingerWords('Щёлкните клетку, чтобы проложить путь, затем «Вперёд» (O) или щёлкните ещё раз'))
      .toBe('Нажмите на клетку, чтобы проложить путь, затем «Вперёд» или нажмите ещё раз');
    expect(fingerWords('Щёлкайте воинов, чтобы выбрать отряд')).toBe('Нажимайте на воинов, чтобы выбрать отряд');
    expect(fingerWords('Tundra (3) · 12 gold')).toBe('Tundra (3) · 12 gold');
  });

  it('leave no mouse in the Russian interface', () => {
    expect(Object.values(UI).map(fingerWords).filter((x) => /[щЩ]ёлк(ните|айте)|правой кнопк/.test(x))).toEqual([]);
  });
});

describe('the laptop', () => {
  it('is no phone, and the phone styles stay behind their query', async () => {
    // Test runs hand out empty style sheets, so read the file itself.
    const fs = await import(/* @vite-ignore */ ['node', 'fs'].join(':'));
    const styles: string = fs.readFileSync('src/mobile.css', 'utf8');
    expect(isPhone()).toBe(false);
    expect(isTouch()).toBe(false);
    const css = styles.replace(/\/\*[\s\S]*?\*\//g, '').trim();
    // Every rule of the file sits inside a query for touch screens.
    let depth = 0, head = '';
    const heads: string[] = [];
    for (const c of css) {
      if (c === '{') { if (!depth++) heads.push(head.trim()); head = ''; } else if (c === '}') { depth--; head = ''; } else head += c;
    }
    expect(depth).toBe(0);
    expect(heads).toContain(`@media ${PHONE}`);
    expect(heads.every((h) => h.startsWith('@media (pointer: coarse)'))).toBe(true);
  });
});
