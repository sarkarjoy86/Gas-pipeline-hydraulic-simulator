// Renders assets/logo.svg into assets/icon.png (512) and a multi-size assets/icon.ico (PNG-compressed entries).
// Run with:  npx electron tools/make-icon.js        (no extra libraries needed - Electron's own renderer is used)
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SIZES = [16, 24, 32, 48, 64, 128, 256];

function buildIco(entries) {            // entries: [{size, png:Buffer}]
  const head = Buffer.alloc(6);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(entries.length, 4);
  const dir = Buffer.alloc(16 * entries.length);
  let offset = 6 + dir.length;
  entries.forEach((e, i) => {
    const o = i * 16;
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o);
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o + 1);
    dir.writeUInt8(0, o + 2); dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4); dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(e.png.length, o + 8); dir.writeUInt32LE(offset, o + 12);
    offset += e.png.length;
  });
  return Buffer.concat([head, dir, ...entries.map(e => e.png)]);
}

app.whenReady().then(async () => {
  try {
    const svg = fs.readFileSync(path.join(ROOT, 'assets', 'logo.svg'), 'utf8');
    const win = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true } });
    await win.loadURL('data:text/html;charset=utf-8,<html><body></body></html>');
    const render = async (size) => {
      const dataUrl = await win.webContents.executeJavaScript(`(async () => {
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(${JSON.stringify(svg)});
        await img.decode();
        const c = document.createElement('canvas'); c.width = c.height = ${size};
        const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
        x.drawImage(img, 0, 0, ${size}, ${size});
        return c.toDataURL('image/png');
      })()`);
      return Buffer.from(dataUrl.split(',')[1], 'base64');
    };
    const entries = [];
    for (const size of SIZES) entries.push({ size, png: await render(size) });
    fs.writeFileSync(path.join(ROOT, 'assets', 'icon.ico'), buildIco(entries));
    fs.writeFileSync(path.join(ROOT, 'assets', 'icon.png'), await render(512));
    console.log('icon.ico (' + SIZES.join(', ') + ') and icon.png (512) written to assets/');
    app.exit(0);
  } catch (e) {
    console.error(e);
    app.exit(1);
  }
});
