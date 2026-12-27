# Axe of Destiny

A browser turn-based strategy game about Viking chieftains and the Norse gods. It is inspired by *Hammer of the Gods* (1994).

> **Not affiliated with** *Hammer of the Gods*, New World Computing, Holistic Design or their successors. Axe of Destiny is a fan project: all of its code, art and text are original, the music is freely licensed ([credits](public/music/CREDITS.md)), the sound effects are mixed from free recordings ([sources](docs/sounds/README.md)), the event pictures are public-domain drawings from 1899 ([sources](docs/scenes/README.md)), the title screen and opening film show public-domain paintings ([sources](docs/paintings/README.md)), the narrator is a computer-made voice from free models ([sources](docs/voice/README.md)), and none of the original game's files are used.
The design is in [docs/DESIGN.md](docs/DESIGN.md).

The Extended rules can be played as more than one game: the Northern saga, the Slavic tale of Perun, Baba Yaga and Koschei, the Tale of Arna, a high fantasy of elves, dwarves and a growing Shadow, or the Matter of Britain, with Britons, Gaels, Picts and Saxons on a map of the British Isles. [docs/MODS.md](docs/MODS.md) tells how to make another.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # core rule tests
npm run build    # static site in dist/
```

## Share with friends

`npm run build` writes a static site to `dist/`. Upload that folder to any static host, such as GitHub Pages, Netlify or Cloudflare Pages.
No account is needed. Saves stay in each player's browser and can be exported to or imported from `.json` files. Optional cloud saves with Google sign-in can be switched on: see [docs/CLOUD.md](docs/CLOUD.md).

## Controls

| Action | Input |
|---|---|
| Select your army | Right-click it (or left-click when nothing is selected) |
| Plan a route / march | Left-click a tile, then click it again |
| Step | Arrow keys, or numpad 1–9 / Home, PgUp, End, PgDn for diagonals |
| Merge into a friendly army | Shift + click its tile |
| Pan / zoom | Drag / mouse wheel (Ctrl + arrows also pan) |
| Next army · centre · recruit · gods · end turn | N · C · R · G · Enter |
| D | Diplomacy |
| M | Mute or unmute sound |

On a phone or tablet: tap to select and give orders, press and hold for what a right-click does (or to read what a button is for), drag with one finger, zoom with two. "Add to Home Screen" in the browser menu runs the game full-screen.

## Code layout

- `src/core/`: pure game rules (no DOM). All state changes go through `actions.ts`.
- `src/mods/`: other games played by the same rules, such as the Slavic tale.
- `src/data/`: tables for terrain and units. Tune the balance here.
- `src/render/`: PixiJS map view.
- `src/ui/`: HTML panels and dialogs.
- `src/save/`: IndexedDB saves, export/import and save-version migrations.

## Licence

© 2026 Kosh147. All rights reserved: the source may be read, but not copied, changed, hosted or reused without written permission ([LICENSE](../LICENSE)). The music, the old pictures, the voice models and the libraries keep the licences of their authors.
