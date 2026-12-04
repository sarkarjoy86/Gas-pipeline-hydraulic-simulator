'use strict';
// Self-test of the activation system.  Run:  node tools/test-license.js
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const lic = require('../license/license');
const priv = crypto.createPrivateKey(fs.readFileSync(path.join(__dirname, '..', 'license-tools', 'private-key.pem')));

function issue(p) {
  const bytes = Buffer.from(JSON.stringify(p), 'utf8');
  return lic.PREFIX + '.' + lic.b64u(bytes) + '.' + lic.b64u(crypto.sign(null, bytes, priv));
}
let fails = 0;
const check = (name, cond, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  -> ' + extra : '')); if (!cond) fails++; };

(async () => {
  const mid = await lic.getMachineId();
  check('machine id has the XXXX-XXXX-XXXX-XXXX form', /^[0-9A-F]{4}(-[0-9A-F]{4}){3}$/.test(mid), mid);
  check('machine id is stable', (await lic.getMachineId()) === mid);

  const ok = issue({ v: 1, id: 'T1', c: 'Test Ltd', exp: '2099-12-31', m: null });
  check('valid code (no machine lock)', lic.verifyCode(ok).ok);
  check('valid code survives line breaks / spaces from copy-paste', lic.verifyCode(ok.replace(/(.{40})/g, '$1\n  ')).ok);

  const parts = ok.split('.');
  const tampered = parts[0] + '.' + lic.b64u(Buffer.from(JSON.stringify({ v: 1, id: 'T1', c: 'Test Ltd', exp: '2199-12-31', m: null }))) + '.' + parts[2];
  check('tampered payload is rejected', !lic.verifyCode(tampered).ok, lic.verifyCode(tampered).reason);

  const other = crypto.generateKeyPairSync('ed25519');
  const fb = Buffer.from(JSON.stringify({ v: 1, id: 'F', c: 'Forger', exp: null }));
  const forged = lic.PREFIX + '.' + lic.b64u(fb) + '.' + lic.b64u(crypto.sign(null, fb, other.privateKey));
  check('code signed with a different key is rejected', !lic.verifyCode(forged).ok, lic.verifyCode(forged).reason);

  check('garbage is rejected', !lic.verifyCode('hello').ok && !lic.verifyCode('').ok && !lic.verifyCode(null).ok);

  const exp = issue({ v: 1, id: 'T2', c: 'Old Ltd', exp: '2020-01-31', m: null });
  const r = lic.verifyCode(exp);
  check('expired code is rejected', !r.ok && r.expired, r.reason);
  check('code is still valid on its last day', lic.verifyCode(exp, { now: Date.parse('2020-01-31T20:00:00Z') }).ok);
  check('code is invalid the day after', !lic.verifyCode(exp, { now: Date.parse('2020-02-01T00:30:00Z') }).ok);

  const bound = issue({ v: 1, id: 'T3', c: 'Bound Ltd', exp: null, m: mid });
  check('machine-bound code works on its own computer', lic.verifyCode(bound, { machineId: mid }).ok);
  const wrong = lic.verifyCode(bound, { machineId: 'AAAA-BBBB-CCCC-DDDD' });
  check('machine-bound code is rejected on another computer', !wrong.ok, wrong.reason);
  check('days left: no expiry -> null', lic.daysLeft({ exp: null }) === null);
  check('days left counts the last day (11)', lic.daysLeft({ exp: '2030-01-11' }, Date.parse('2030-01-01T12:00:00Z')) === 11);

  // stored licence + clock rollback
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gps-lic-'));
  check('nothing stored yet', lic.checkStored(dir, mid).none === true);
  lic.saveLicense(dir, ok);
  check('stored licence is accepted', lic.checkStored(dir, mid).ok);
  const f = path.join(dir, 'license.json'); const rec = JSON.parse(fs.readFileSync(f, 'utf8'));
  rec.lastSeen = Date.now() + 5 * 86400000; fs.writeFileSync(f, JSON.stringify(rec));
  const back = lic.checkStored(dir, mid);
  check('turning the clock back is detected', !back.ok, back.reason);
  fs.rmSync(dir, { recursive: true, force: true });

  console.log(fails ? '\n' + fails + ' TEST(S) FAILED' : '\nALL LICENCE TESTS PASSED');
  process.exit(fails ? 1 : 0);
})();
