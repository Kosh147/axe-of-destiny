// The Firebase project that keeps cloud saves. These values are not secrets: they only say which project to
// talk to, and firebase/firestore.rules decide who may read what. While this is null, the game shows
// nothing about the cloud. How to set it up: docs/CLOUD.md.

export interface CloudConfig { apiKey: string; authDomain: string; projectId: string; appId: string }

export const CLOUD_CONFIG: CloudConfig | null = {
  apiKey: 'AIzaSyDp4fm9tHAvr-Q8-eFP2_2gS2XClUWBUlc',
  authDomain: 'axe-of-destiny-4504d.firebaseapp.com',
  projectId: 'axe-of-destiny-4504d',
  appId: '1:280757409554:web:34c35a8cccd09f123085cb',
};
