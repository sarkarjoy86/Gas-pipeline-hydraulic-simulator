'use strict';
// Runs automatically before "npm run dist".
// electron-builder needs the "winCodeSign" helper tools (they put the icon and version info into the .exe).
// On Windows without Developer Mode / admin rights, extracting that archive fails with
//   "Cannot create symbolic link : A required privilege is not held by the client"
// because it also contains macOS-only symlinks we never use. This script extracts it ourselves and skips those links.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

if (process.platform !== 'win32') process.exit(0);

const VERSION = '2.6.0';
const URL = `https://github.com/electron-userland/electron-builder-binaries/releases/download/winCodeSign-${VERSION}/winCodeSign-${VERSION}.7z`;
const cache = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'electron-builder', 'Cache', 'winCodeSign');
const target = path.join(cache, 'winCodeSign-' + VERSION);
const marker = path.join(target, 'rcedit-x64.exe');
const sevenZip = path.join(__dirname, '..', 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe');

(async () => {
  if (fs.existsSync(marker)) { console.log('[prepare-build] code-sign tools already in place.'); return; }
  console.log('[prepare-build] preparing code-sign tools (one time)...');
  fs.mkdirSync(cache, { recursive: true });
  const archive = path.join(cache, 'winCodeSign-' + VERSION + '.7z');
  if (!fs.existsSync(archive) || fs.statSync(archive).size < 1e6) {
    const res = await fetch(URL);
    if (!res.ok) throw new Error('download failed: HTTP ' + res.status);
    fs.writeFileSync(archive, Buffer.from(await res.arrayBuffer()));
  }
  fs.rmSync(target, { recursive: true, force: true });
  // exit code 2 = "some items could not be extracted" - expected for the macOS symlinks
  spawnSync(sevenZip, ['x', '-snld', '-bd', '-y', archive, '-o' + target], { stdio: 'ignore' });
  if (!fs.existsSync(marker)) throw new Error('code-sign tools could not be extracted');
  console.log('[prepare-build] done.');
})().catch(e => { console.error('[prepare-build] ' + e.message); process.exit(1); });
