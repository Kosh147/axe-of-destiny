import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// The version shown on the title screen: package version, commit and build date, so a player can tell
// at a glance whether the page they see is the newest build.
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };
let commit = '';
try { commit = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* not a git checkout */ }
const built = new Date().toISOString().slice(0, 10);

// base: './' so the built game works from any folder or static host (GitHub Pages, Netlify, a USB stick…)
export default defineConfig({
  base: './',
  // The notices of the bundled libraries, which their licences ask to be passed on with the game.
  build: { license: { fileName: 'licenses.md' } },
  // Tests that play whole years need more than the usual five seconds on a busy computer.
  test: { testTimeout: 20000 },
  define: {
    __APP_VERSION__: JSON.stringify(`v${pkg.version}${commit ? ` · ${commit}` : ''} · ${built}`),
  },
});
