// The player's cloud, as the interface sees it: who is signed in, and when saves travel.

import { localStore } from '../save/storage';
import { CLOUD_CONFIG } from './config';
import type { CloudBackend, CloudUser } from './firebase';
import { settle, sync, type Choice, type Conflict, type SyncResult } from './sync';

const FLAG = 'axe-of-destiny-cloud';
/** Autosaves come every month; they travel at most this often. */
const PAUSE = 15_000;
/** After a failure, how long until the next try. */
const RETRY = 60_000;

export class Cloud {
  /** Is there a cloud at all in this build? */
  on = CLOUD_CONFIG !== null;
  user: CloudUser | null = null;
  state: 'idle' | 'busy' | 'failed' = 'idle';
  syncedAt = 0;
  conflicts: Conflict[] = [];
  onChange: () => void = () => {};
  connect = async (): Promise<CloudBackend> => (await import('./firebase')).connect(CLOUD_CONFIG!);

  private backend: Promise<CloudBackend> | null = null;
  private running: Promise<void> | null = null;
  private again = false;
  private timer = 0;

  /** At the start of the page: only someone who has signed in before is connected. */
  start(): void {
    let known = false;
    try { known = !!localStorage.getItem(FLAG); } catch { /* private mode */ }
    if (!this.on) return;
    this.known = known;
    if (known) this.ready().catch(() => this.fail());
    // Whoever closes the page takes nothing unsent with them, as far as the browser allows.
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && this.timer) this.changed(true); });
    window.addEventListener('online', () => { if (this.state === 'failed') this.retry(); });
  }
  /** Signed in when the page was last open. */
  known = false;

  private retry(): void {
    clearTimeout(this.timer);
    this.timer = 0;
    if (this.user) void this.sync(); else this.ready().catch(() => this.fail());
  }

  /** Have the cloud's code at hand. Browsers open a sign-in window only at once after a click, so call this early. */
  ready(): Promise<CloudBackend> {
    this.backend ??= this.connect().then((b) => {
      b.onUser((u) => {
        const changed = u?.uid !== this.user?.uid;
        this.user = u;
        if (!u) { this.conflicts = []; this.state = 'idle'; }
        try { if (u) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG); } catch { /* private mode */ }
        this.onChange();
        if (u && changed) void this.sync();
      });
      return b;
    });
    this.backend.catch(() => { this.backend = null; });
    return this.backend;
  }

  /** A game was saved or deleted here. */
  changed(now = false): void {
    if (!this.user) return;
    if (now) { clearTimeout(this.timer); this.timer = 0; void this.sync(); }
    else if (!this.timer) this.timer = window.setTimeout(() => { this.timer = 0; void this.sync(); }, Math.max(0, this.syncedAt + PAUSE - Date.now()));
  }

  /** One round at a time; asked for during a round, another follows it. */
  sync(): Promise<void> {
    if (!this.user) return Promise.resolve();
    if (this.running) { this.again = true; return this.running; }
    this.running = this.round().finally(() => {
      this.running = null;
      if (this.again) { this.again = false; void this.sync(); }
    });
    return this.running;
  }

  private async round(): Promise<void> {
    const u = this.user!;
    this.state = 'busy';
    this.onChange();
    try {
      const r: SyncResult = await sync(localStore, (await this.ready()).storeOf(u.uid), u.uid);
      if (this.user?.uid !== u.uid) { this.state = 'idle'; return; }
      this.conflicts = r.conflicts;
      this.syncedAt = Date.now();
      this.state = 'idle';
    } catch (err) {
      console.warn('Cloud saves failed', err);
      this.fail();
    }
    this.onChange();
  }

  private fail(): void {
    this.state = 'failed';
    this.syncedAt = Date.now();
    if (!this.timer) this.timer = window.setTimeout(() => this.retry(), RETRY);
    this.onChange();
  }

  /** Wait for a round under way, but not for long. */
  async settled(ms = 4000): Promise<void> {
    if (this.running) await Promise.race([this.running, new Promise((r) => setTimeout(r, ms))]);
  }

  async choose(k: Conflict, choice: Choice): Promise<void> {
    const u = this.user;
    if (!u) return;
    await settle(localStore, (await this.ready()).storeOf(u.uid), u.uid, k, choice);
    this.conflicts = this.conflicts.filter((x) => x !== k);
    await this.sync();
  }

  async signOut(): Promise<void> {
    await this.settled();
    await (await this.ready()).signOut();
  }

  /** Delete every cloud save and the account with them. The saves in this browser stay. */
  async forget(): Promise<void> {
    const u = this.user;
    if (!u) return;
    const b = await this.ready();
    await b.confirm();
    await this.settled(20_000);
    clearTimeout(this.timer);
    this.timer = 0;
    // From here on nothing may travel up again.
    this.user = null;
    const store = b.storeOf(u.uid);
    try { for (const c of await store.list()) await store.del(c.name); } catch (err) { this.user = u; throw err; }
    // Here they are nobody's again, and not to be taken for saves deleted elsewhere.
    for (const r of await localStore.all()) if (r.owner === u.uid) await localStore.put({ ...r, owner: undefined, rev: undefined, dirty: undefined });
    this.conflicts = [];
    this.onChange();
    await b.forget();
  }
}

export const cloud = new Cloud();
