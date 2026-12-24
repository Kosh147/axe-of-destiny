// Phones and touch screens. The game is made for a laptop first: everything here answers "no" there,
// and src/mobile.css applies only where PHONE matches.

/** A small touch screen, upright or on its side. The same query stands in mobile.css. */
export const PHONE = '(pointer: coarse) and (max-width: 640px), (pointer: coarse) and (max-height: 500px)';

const ask = (q: string) => (typeof matchMedia === 'function' ? matchMedia(q) : null);
const phone = ask(PHONE), coarse = ask('(pointer: coarse)'), upright = ask('(orientation: portrait)');

export const isPhone = () => !!phone?.matches;
/** Fingers are the main way to point: phones, and tablets too. */
export const isTouch = () => !!coarse?.matches;
export const isUpright = () => !!upright?.matches;

/** Phone screens pack three pixels to the point; two look the same and cost less than half. */
export const screenResolution = () => Math.min(window.devicePixelRatio || 1, isTouch() ? 2 : Infinity);

/** Words for the mouse and keyboard, said for a finger (English and Russian). */
export function fingerWords(text: string): string {
  return text
    .replace(/ \((?:[A-Z]|Esc|Enter|Space|Пробел)\)/g, '')
    .replace(/\bRight-click\b/g, 'Press and hold').replace(/\bright-click\b/g, 'press and hold')
    .replace(/\bClick\b/g, 'Tap').replace(/\bclick\b(?! click|\*)/g, 'tap')
    .replace(/щёлкните по их карточкам/g, 'нажмите на их карточки')
    .replace(/([Щщ])ёлк(ните|айте)(?=,| ещё)/g, (_, c: string, e: string) => `${c === 'Щ' ? 'Н' : 'н'}аж${e === 'ните' ? 'мите' : 'имайте'}`)
    .replace(/([Щщ])ёлк(ните|айте) (?!по )/g, (_, c: string, e: string) => `${c === 'Щ' ? 'Н' : 'н'}аж${e === 'ните' ? 'мите' : 'имайте'} на `);
}

/** Let the screen be drawn before going on with heavy work. A page out of sight draws nothing, so it does not wait long. */
export const breath = () => new Promise<void>((r) => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 120); });
