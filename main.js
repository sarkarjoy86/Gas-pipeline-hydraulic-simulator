'use strict';
const { app, BrowserWindow, Menu, dialog, ipcMain, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const license = require('./license/license');

const APP_NAME = 'Gas Pipeline Simulator Pro';
app.setAppUserModelId('com.joysarkar.pipe.simulator');

// ---------- configuration (baked into the build; see LICENSING.md) ----------
function loadConfig() {
  let cfg = { licenseEnforced: false };
  try { cfg = { ...cfg, ...JSON.parse(fs.readFileSync(path.join(__dirname, 'app-config.json'), 'utf8')) }; } catch (e) { /* defaults */ }
  if (process.env.GPS_FORCE_LICENSE === '1') cfg.licenseEnforced = true;     // testing aid: can only turn checking ON
  return cfg;
}
const config = loadConfig();

let mainWindow = null;
let activationWindow = null;
let licenseInfo = null;            // payload of the active licence (when enforcement is on)
let starting = true;               // true until the main window exists (stops 'window-all-closed' quitting between activation and start)

// ---------- only one copy at a time ----------
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const w = mainWindow || activationWindow;
    if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
  });
}

// ---------- security hardening ----------
app.on('web-contents-created', (_e, contents) => {
  contents.setWindowOpenHandler(() => ({ action: 'deny' }));                       // no pop-ups / new windows
  contents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) e.preventDefault(); });   // never leave the app
  contents.on('will-attach-webview', e => e.preventDefault());
});

function appWebPreferences(preload) {
  return {
    preload: path.join(__dirname, preload),
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    webSecurity: true,
    allowRunningInsecureContent: false,
    spellcheck: false,
    devTools: !app.isPackaged
  };
}

// ---------- windows ----------
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1000, minHeight: 700,
    title: APP_NAME,
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: '#eaf0f6',
    show: false,
    webPreferences: appWebPreferences('preload.js')
  });
  mainWindow.loadFile(path.join(__dirname, 'pipe_simulator.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('page-title-updated', e => e.preventDefault());       // keep the clean window title
  mainWindow.on('closed', () => { mainWindow = null; });
  buildMenu();
}

function createActivationWindow() {
  return new Promise(resolve => {
    activationWindow = new BrowserWindow({
      width: 620, height: 560, resizable: false, maximizable: false, minimizable: true, autoHideMenuBar: true,
      title: 'Activate ' + APP_NAME,
      icon: path.join(__dirname, 'assets', 'icon.png'),
      backgroundColor: '#eaf0f6',
      webPreferences: appWebPreferences('preload-activation.js')
    });
    activationWindow.setMenu(null);
    activationWindow.loadFile(path.join(__dirname, 'activation.html'));
    let activated = false;
    ipcMain.once('license:__done', () => { activated = true; if (activationWindow) activationWindow.close(); });
    activationWindow.on('closed', () => { activationWindow = null; resolve(activated); });
  });
}

function buildMenu() {
  const help = [
    {
      label: 'About ' + APP_NAME,
      click: () => dialog.showMessageBox(mainWindow, {
        type: 'info', title: 'About ' + APP_NAME, buttons: ['OK'],
        message: APP_NAME + '  v' + app.getVersion(),
        detail: 'Gas pipeline diameter and flow simulation.\nEquations: Panhandle A, Panhandle B (Excel-calibrated) and the General flow equation.'
      })
    }
  ];
  if (config.licenseEnforced) {             // the licence entry only exists once enforcement is switched on
    help.unshift({
      label: 'License...',
      click: () => {
        const left = license.daysLeft(licenseInfo);
        dialog.showMessageBox(mainWindow, {
          type: 'info', title: 'License', buttons: ['OK'], message: 'Licensed to: ' + (licenseInfo && licenseInfo.c || '-'),
          detail: 'Valid until: ' + (licenseInfo && licenseInfo.exp ? licenseInfo.exp + '  (' + left + ' day' + (left === 1 ? '' : 's') + ' left)' : 'no expiry')
        });
      }
    }, { type: 'separator' });
  }
  const view = [{ role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }];
  if (!app.isPackaged) view.push({ role: 'toggleDevTools' });
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'File', submenu: [{ label: 'Reload', accelerator: 'CmdOrCtrl+R', click: () => mainWindow && mainWindow.reload() }, { type: 'separator' }, { label: 'Exit', accelerator: 'Alt+F4', click: () => app.quit() }] },
    { label: 'View', submenu: view },
    { label: 'Help', submenu: help }
  ]));
}

// ---------- PDF export (native A4 PDF, no print dialog needed) ----------
ipcMain.handle('pdf:save', async (event, { html, fileName }) => {
  if (!mainWindow || event.sender !== mainWindow.webContents) return { ok: false, error: 'Not allowed' };
  if (typeof html !== 'string' || html.length > 25 * 1024 * 1024) return { ok: false, error: 'Report is too large' };
  const safeName = path.basename(String(fileName || 'report.pdf')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/(\.pdf)?$/i, '.pdf');
  const tmp = path.join(os.tmpdir(), 'gps-report-' + crypto.randomBytes(6).toString('hex') + '.html');
  let pdfWin = null;
  try {
    fs.writeFileSync(tmp, html, 'utf8');
    pdfWin = new BrowserWindow({ show: false, webPreferences: { sandbox: true, javascript: false, contextIsolation: true, nodeIntegration: false } });
    await pdfWin.loadFile(tmp);
    const pdf = await pdfWin.webContents.printToPDF({ pageSize: 'A4', printBackground: true, preferCSSPageSize: true, margins: { marginType: 'none' } });
    const res = await dialog.showSaveDialog(mainWindow, {
      title: 'Save report as PDF',
      defaultPath: path.join(app.getPath('documents'), safeName),
      filters: [{ name: 'PDF document', extensions: ['pdf'] }]
    });
    if (res.canceled || !res.filePath) return { ok: false, canceled: true };
    fs.writeFileSync(res.filePath, pdf);
    shell.openPath(res.filePath).catch(() => { });
    return { ok: true, path: res.filePath };
  } catch (err) {
    return { ok: false, error: String(err && err.message || err) };
  } finally {
    if (pdfWin) pdfWin.destroy();
    fs.rm(tmp, { force: true }, () => { });
  }
});

// ---------- activation (dormant unless licenseEnforced is true) ----------
ipcMain.handle('license:info', async event => {
  if (!activationWindow || event.sender !== activationWindow.webContents) return {};
  const machineId = await license.getMachineId();
  const st = license.checkStored(app.getPath('userData'), machineId);
  return { machineId, reason: st.ok ? '' : st.reason, none: !!st.none };
});
ipcMain.handle('license:activate', async (event, code) => {
  if (!activationWindow || event.sender !== activationWindow.webContents) return { ok: false, reason: 'Not allowed' };
  const machineId = await license.getMachineId();
  const res = license.verifyCode(code, { machineId });
  if (!res.ok) return { ok: false, reason: res.reason };
  license.saveLicense(app.getPath('userData'), code);
  licenseInfo = res.payload;
  setTimeout(() => ipcMain.emit('license:__done'), 900);
  return { ok: true };
});
ipcMain.on('license:quit', () => { if (activationWindow) activationWindow.close(); });

async function passLicenseGate() {
  if (!config.licenseEnforced) return true;
  const machineId = await license.getMachineId();
  const st = license.checkStored(app.getPath('userData'), machineId);
  if (st.ok) { licenseInfo = st.payload; return true; }
  return createActivationWindow();
}

// ---------- start ----------
app.whenReady().then(async () => {
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));     // camera, location, ... always denied
  if (!(await passLicenseGate())) { app.quit(); return; }
  createMainWindow();
  starting = false;
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createMainWindow(); });
});

app.on('window-all-closed', () => { if (!starting && process.platform !== 'darwin') app.quit(); });
