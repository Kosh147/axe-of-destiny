// The Firebase project that keeps cloud saves. These values are not secrets: they only say which project to
// talk to, and firebase/firestore.rules decide who may read what. While this is null, the game shows
// nothing about the cloud. How to set it up: docs/CLOUD.md.

export interface CloudConfig { apiKey: string; authDomain: string; projectId: string; appId: string }

export const CLOUD_CONFIG: CloudConfig | null = null;
