// Keeps the saves of this browser and those of the player's cloud the same. Knows nothing of Firebase or
// IndexedDB: it works on the two stores below, so it can be tested without either.

import type { SaveMeta, SaveRecord } from '../save/storage';

export interface CloudMeta extends SaveMeta { rev: string }

export interface LocalStore {
  all(): Promise<SaveRecord[]>;
  put(r: SaveRecord): Promise<void>;
  del(name: string): Promise<void>;
  /** Saves deleted here whose copies in this player's cloud must go too. */
  buried(uid: string): string[];
  unbury(uid: string, name: string): void;
}

export interface CloudStore {
  list(): Promise<CloudMeta[]>;
  get(name: string): Promise<string | null>;
  /** Writes only if the cloud still holds revision `expect` (null: holds nothing). Otherwise throws CloudConflict. */
  put(meta: CloudMeta, json: string, expect: string | null): Promise<void>;
  del(name: string): Promise<void>;
}

export class CloudConflict extends Error {}

/** One save that went on in two places. */
export interface Conflict { name: string; here: SaveMeta; cloud: CloudMeta }
export interface SyncResult { up: number; down: number; conflicts: Conflict[] }

const metaOf = (r: SaveRecord, rev: string): CloudMeta => ({
  name: r.name, savedAt: r.savedAt, year: r.year, player: r.player, rules: r.rules ?? r.state.settings.rules,
  ...(r.mod ? { mod: r.mod } : {}), ...(r.auto ? { auto: true } : {}), rev,
});

const newRev = (r: SaveRecord) => `${r.savedAt.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

async function upload(local: LocalStore, cloud: CloudStore, uid: string, r: SaveRecord, expect: string | null): Promise<void> {
  const rev = newRev(r);
  await cloud.put(metaOf(r, rev), JSON.stringify(r.state), expect);
  // The game may have been saved again meanwhile: then only the revision is noted, and it goes up next time.
  const now = (await local.all()).find((x) => x.name === r.name);
  if (now) await local.put({ ...now, owner: uid, rev, dirty: now.savedAt !== r.savedAt });
}

async function download(local: LocalStore, cloud: CloudStore, uid: string, c: CloudMeta, known?: SaveRecord): Promise<boolean> {
  const json = await cloud.get(c.name);
  if (json === null) return false;
  const now = (await local.all()).find((x) => x.name === c.name);
  // Saved here while it was on its way: leave it for the next round, which will see both.
  if (now && now.savedAt !== known?.savedAt) return false;
  const { rev, ...meta } = c;
  await local.put({ ...meta, state: JSON.parse(json), owner: uid, rev, dirty: false });
  return true;
}

export async function sync(local: LocalStore, cloud: CloudStore, uid: string): Promise<SyncResult> {
  const out: SyncResult = { up: 0, down: 0, conflicts: [] };
  const kept = (await local.all()).filter((r) => !r.owner || r.owner === uid);
  const others = new Set((await local.all()).filter((r) => r.owner && r.owner !== uid).map((r) => r.name));
  const here = new Map(kept.map((r) => [r.name, r]));
  for (const name of local.buried(uid)) {
    if (!here.has(name)) await cloud.del(name);
    local.unbury(uid, name);
  }
  const there = new Map((await cloud.list()).map((c) => [c.name, c]));

  for (const r of kept) {
    const c = there.get(r.name);
    try {
      if (!c) {
        // Once in the cloud and gone from it: deleted on another device, unless the game went on here.
        if (r.rev && !r.dirty) { await local.del(r.name); continue; }
        await upload(local, cloud, uid, r, null);
        out.up++;
      } else if (c.rev === r.rev) {
        if (r.dirty) { await upload(local, cloud, uid, r, c.rev); out.up++; }
      } else if (r.rev && !r.dirty) {
        if (await download(local, cloud, uid, c, r)) out.down++;
      } else out.conflicts.push({ name: r.name, here: r, cloud: c });
    } catch (err) {
      // Another device was quicker; the next round will show how the two differ.
      if (!(err instanceof CloudConflict)) throw err;
    }
  }
  for (const c of there.values()) {
    // A save of the same name belongs to someone else who plays in this browser: leave theirs alone.
    if (!here.has(c.name) && !others.has(c.name) && await download(local, cloud, uid, c)) out.down++;
  }
  return out;
}

export type Choice = 'here' | 'cloud' | 'both';

/** Settle a save that went on in two places, as the player chose. */
export async function settle(local: LocalStore, cloud: CloudStore, uid: string, k: Conflict, choice: Choice): Promise<void> {
  const all = await local.all();
  const r = all.find((x) => x.name === k.name);
  if (!r) return;
  if (choice === 'here') return upload(local, cloud, uid, r, k.cloud.rev);
  if (choice === 'both') {
    const taken = new Set(all.map((x) => x.name));
    const stem = r.auto ? `${r.player} ${r.year}` : r.name;
    let n = 2;
    while (taken.has(`${stem} (${n})`)) n++;
    await local.put({ ...r, name: `${stem} (${n})`, auto: false, owner: uid, rev: undefined, dirty: true });
  }
  if (!await download(local, cloud, uid, k.cloud, r)) throw new Error('This save has changed again. Try once more.');
}
