// Player preferences kept in the browser (not in saves): how much blood the battles show.

const KEY = 'axe-of-destiny-prefs';

export interface Prefs {
  /** Full: blows draw blood, heads can fly. Mild: a little red, nothing severed. */
  gore: 'full' | 'mild';
  /** Warriors speak up in battle. */
  barks: boolean;
  /** The small map in the corner is open (laptops). */
  minimap: boolean;
  /** The map follows other chieftains' bands when they move in sight. */
  watch: boolean;
  /** Where the player wants saves kept; unset until asked. */
  saves?: 'cloud' | 'browser';
}

const load = (): Prefs => {
  try { return { gore: 'full', barks: true, minimap: true, watch: true, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; }
  catch { return { gore: 'full', barks: true, minimap: true, watch: true }; }
};

export const prefs: Prefs = load();
export const savePrefs = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* private mode: kept until the page closes */ } };
