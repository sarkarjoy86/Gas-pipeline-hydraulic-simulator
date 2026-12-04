'use strict';
// End-to-end test of the (normally hidden) activation flow inside the real main.js.
//   npx electron tools/activation-e2e.js
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const tmpUser = fs.mkdtempSync(path.join(os.tmpdir(), 'gps-e2e-'));
app.setPath('userData', tmpUser);                  // never touch the real user profile
process.env.GPS_FORCE_LICENSE = '1';               // switch enforcement ON for this test only

const lic = require(path.join(ROOT, 'license', 'license'));
const priv = crypto.createPrivateKey(fs.readFileSync(path.join(ROOT, 'license-tools', 'private-key.pem')));
const issue = p => { const b = Buffer.from(JSON.stringify(p)); return lic.PREFIX + '.' + lic.b64u(b) + '.' + lic.b64u(crypto.sign(null, b, priv)); };

const out = []; let failed = 0;
const check = (n, ok, x) => { out.push((ok ? 'PASS ' : 'FAIL ') + n + (x ? '  -> ' + x : '')); if (!ok) failed++; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const titles = () => BrowserWindow.getAllWindows().map(w => w.getTitle());

require(path.join(ROOT, 'main.js'));

app.whenReady().then(async () => {
  try {
    await wait(2500);
    let act = BrowserWindow.getAllWindows().find(w => w.getTitle().startsWith('Activate'));
    check('activation window opens when enforcement is on and nothing is stored', !!act, titles().join(' | '));
    check('main window is NOT shown before activation', !titles().includes('Gas Pipeline Simulator Pro'));
    const info = await act.webContents.executeJavaScript('licenseApi.info()');
    check('window shows this computer\'s ID', /^[0-9A-F]{4}(-[0-9A-F]{4}){3}$/.test(info.machineId), info.machineId);

    const bad = await act.webContents.executeJavaScript('licenseApi.activate("GPS1.abc.def")');
    check('invalid code is refused with a message', !bad.ok && !!bad.reason, bad.reason);
    const expired = await act.webContents.executeJavaScript(`licenseApi.activate(${JSON.stringify(issue({ v: 1, id: 'E', c: 'Old', exp: '2020-01-01', m: null }))})`);
    check('expired code is refused', !expired.ok, expired.reason);
    const other = await act.webContents.executeJavaScript(`licenseApi.activate(${JSON.stringify(issue({ v: 1, id: 'M', c: 'Other PC', exp: null, m: 'AAAA-BBBB-CCCC-DDDD' }))})`);
    check('code for another computer is refused', !other.ok, other.reason);

    const good = await act.webContents.executeJavaScript(`licenseApi.activate(${JSON.stringify(issue({ v: 1, id: 'OK', c: 'Test Customer', exp: '2099-12-31', m: info.machineId }))})`);
    check('valid code is accepted', good.ok === true);
    await wait(3000);
    check('main program starts after activation', titles().includes('Gas Pipeline Simulator Pro') && !titles().some(t => t.startsWith('Activate')), titles().join(' | '));
    check('licence is stored on this computer', fs.existsSync(path.join(tmpUser, 'license.json')));
  } catch (e) {
    check('e2e ran without exceptions', false, e && e.stack || String(e));
  }
  console.log(out.join('\n') + '\n' + (failed ? failed + ' CHECK(S) FAILED' : 'ALL ACTIVATION CHECKS PASSED'));
  app.exit(failed ? 1 : 0);
});
