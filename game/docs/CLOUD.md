# Cloud saves

Saves always live in the browser. A player who signs in with Google also gets a copy in Firestore, so that they survive the browser and can be opened on another device. While `src/cloud/config.ts` holds `null`, the game shows nothing about the cloud.

## Setting it up (once)

1. Open <https://console.firebase.google.com>, choose **Create a project**, and name it (for example `axe-of-destiny`). Google Analytics is not needed. Stay on the free **Spark** plan: it asks for no card and cannot cost anything.
2. **Authentication → Get started → Google → Enable**, choose a support e-mail, save.
3. **Authentication → Settings → Authorized domains → Add domain**: `kosh147.github.io`. (If `localhost` is not in the list, add it too for local testing.)
4. **Firestore Database → Create database**: Standard edition, a location near the players (it cannot be changed later; `eur3` is Europe), **production mode**.
5. **Firestore Database → Rules**: replace everything with `firebase/firestore.rules`, then **Publish**.
6. **Project settings → General → Your apps → Web (`</>`)**: register an app without Firebase Hosting. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `src/cloud/config.ts`.

These four values are not secrets: every visitor's browser needs them. The rules protect the saves.

## How it works

- `src/cloud/sync.ts` compares the two sides. Each save carries the revision last seen in the cloud and whether it has changed here since. What changed on one side is copied; what changed on both is a conflict, and the player chooses this device's, the cloud's or both.
- A write first checks, in a transaction, that the cloud still holds the revision it expects.
- At the first start the game asks once where to keep games: in the cloud (Google sign-in) or only in this browser. The answer is kept in the preferences (`saves`) and can be changed under **Cloud saves**. Whoever is signed out from elsewhere is told so and asked again.
- For those signed in, saving is one step: autosaves travel by themselves at most every 15 seconds, and when the page is hidden; saves made by hand travel at once. After a failure the game tries again every minute and as soon as the connection is back. **Export** is offered only to those who keep games in the browser.
- `src/cloud/firebase.ts` is the only file that knows Firebase. It is loaded only when the question or **Cloud saves** is opened, or for those who have signed in before.
- **Delete my cloud data** removes the saves and the account. The saves in the browser stay.
