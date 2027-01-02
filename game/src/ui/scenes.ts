// The pictures on the event windows: pen drawings made for the 1899 Norwegian edition of Snorri's
// Sagas of the Kings, all in the public domain, printed here in one style (docs/scenes/README.md).

import type { LadyScene } from '../content/ladies';
import { moddable } from '../core/mods';

export type SceneKind =
  | 'raid' | 'sack' | 'burn' | 'settle'
  | 'victory' | 'defeat' | 'slain' | 'lair' | 'serpent' | 'drowned'
  | 'quest' | 'war' | 'peace' | 'envoy' | 'triumph' | 'lament' | 'den' | 'captive' | 'spring' | LadyScene;

const files = import.meta.glob<string>('../assets/scenes/*.webp', { query: '?url', import: 'default', eager: true });

/** Pictures a game shows instead of these, by file name. */
const SCENES: Partial<Record<SceneKind, string>> = moddable('scenes', {});

/** Where a scene's picture is. */
export const sceneUrl = (kind: SceneKind): string => files[`../assets/scenes/${SCENES[kind] ?? kind}.webp`];

/** A picture for an event window, framed in a chieftain's colour. */
export const eventScene = (kind: SceneKind, color = '#8a6a3e'): string =>
  `<img class="scene" src="${sceneUrl(kind)}" alt="" style="--side:${color}">`;

/** Someone has turned on you: open war, or treachery. */
export const WAR_NEWS = /declared war on you|broken the peace and attacked you|attacked you without warning/;
export const PEACE_NEWS = /accepts peace|accepted your offer of peace/;

/** News that deserve a picture, the weightiest first. */
const NEWS: [RegExp, SceneKind][] = [
  [/has taken your castle|(seized|sacked|plundered) .+!$/, 'sack'],
  [/burned (?!a ship).+!$/, 'burn'],
  [/^Monsters .+ broke into|raided .+!$|castle raided .+ and carried off/, 'raid'],
  [/put your son to death/, 'lament'],
  [WAR_NEWS, 'war'],
  [/: we were defeated\.$|were cut down|destroyed it\.$/, 'defeat'],
  [/dragged your longship|storm in the open sea/, 'drowned'],
  [PEACE_NEWS, 'peace'],
];

/** The picture for a month's news, if anything in it calls for one. */
export function newsScene(msgs: string[]): SceneKind | null {
  return NEWS.find(([re]) => msgs.some((m) => re.test(m)))?.[1] ?? null;
}
