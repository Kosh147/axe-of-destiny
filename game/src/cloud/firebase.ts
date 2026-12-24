// Firebase: signing in with Google, and saves in Firestore. Loaded only when the player opens the cloud
// dialog or has signed in before, so others never contact it.
//
// users/{uid}/saves/{id}: what the list shows. users/{uid}/games/{id}: the game itself, packed.

import { initializeApp } from 'firebase/app';
import { deleteUser, getAuth, GoogleAuthProvider, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut, type User } from 'firebase/auth';
import { Bytes, collection, deleteDoc, doc, getDoc, getDocs, getFirestore, runTransaction } from 'firebase/firestore/lite';
import type { CloudConfig } from './config';
import { pack, unpack } from './pack';
import { CloudConflict, type CloudMeta, type CloudStore } from './sync';

export interface CloudUser { uid: string; email: string }
export interface CloudBackend {
  onUser(fn: (u: CloudUser | null) => void): void;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  /** Forget the account itself, once its saves are gone. */
  forget(): Promise<void>;
  /** Ask who is there again: needed shortly before forget(). */
  confirm(): Promise<void>;
  storeOf(uid: string): CloudStore;
}

/** Names may hold any sign; document ids may not. */
const idOf = (name: string) => `s_${encodeURIComponent(name)}`;

export function connect(config: CloudConfig): CloudBackend {
  const app = initializeApp(config);
  const auth = getAuth(app), db = getFirestore(app);
  const google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: 'select_account' });
  const who = (u: User | null): CloudUser | null => (u ? { uid: u.uid, email: u.email ?? '' } : null);
  return {
    onUser: (fn) => { onAuthStateChanged(auth, (u) => fn(who(u))); },
    signIn: async () => { await signInWithPopup(auth, google); },
    signOut: () => signOut(auth),
    confirm: async () => { if (auth.currentUser) await reauthenticateWithPopup(auth.currentUser, google); },
    forget: async () => { if (auth.currentUser) await deleteUser(auth.currentUser); },
    storeOf: (uid) => {
      const metaRef = (name: string) => doc(db, 'users', uid, 'saves', idOf(name));
      const gameRef = (name: string) => doc(db, 'users', uid, 'games', idOf(name));
      return {
        list: async () => (await getDocs(collection(db, 'users', uid, 'saves'))).docs.map((d) => d.data() as CloudMeta),
        get: async (name) => {
          const d = await getDoc(gameRef(name));
          return d.exists() ? unpack((d.data().data as Bytes).toUint8Array()) : null;
        },
        put: async (meta, json, expect) => {
          const data = Bytes.fromUint8Array(await pack(json));
          await runTransaction(db, async (tx) => {
            const now = await tx.get(metaRef(meta.name));
            if ((now.exists() ? (now.data() as CloudMeta).rev : null) !== expect) throw new CloudConflict(meta.name);
            tx.set(metaRef(meta.name), { ...meta });
            tx.set(gameRef(meta.name), { rev: meta.rev, data });
          });
        },
        // The game first: a list entry without its game could not be loaded, but can still be deleted again.
        del: async (name) => { await deleteDoc(gameRef(name)); await deleteDoc(metaRef(name)); },
      };
    },
  };
}
