'use strict';
/*
 * Offline activation-code system for Gas Pipeline Simulator Pro.
 *
 *  - A licence code is   GPS1.<payload>.<signature>   (base64url).  The payload is JSON, the signature is an
 *    Ed25519 signature made with the PRIVATE key that only the vendor owns (license-tools/private-key.pem).
 *  - The app only contains the PUBLIC key, so it can check a code but can never create one.
 *  - The check works completely offline. Optional: a code can be bound to one computer (machine id) and can expire.
 *  - It stays dormant until `licenseEnforced` is switched on in app-config.json (see LICENSING.md).
 */
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const PUBLIC_KEY_PEM = require('./public-key');

const PREFIX = 'GPS1';
const CLOCK_TOLERANCE_MS = 24 * 3600 * 1000;       // allow a day of clock drift before "clock moved back" kicks in

const b64u = buf => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');

/** Stable id of this computer (hash of the Windows MachineGuid). Shown to the customer so a code can be bound to it. */
function getMachineId() {
  return new Promise(resolve => {
    const finish = raw => {
      const h = crypto.createHash('sha256').update('gps-machine|' + raw).digest('hex').slice(0, 16).toUpperCase();
      resolve(h.match(/.{4}/g).join('-'));
    };
    if (process.platform !== 'win32') return finish(os.hostname() + '|' + os.userInfo().username);
    execFile('reg', ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid'], { windowsHide: true, timeout: 5000 }, (err, out) => {
      const m = !err && /MachineGuid\s+REG_SZ\s+([0-9a-fA-F-]+)/.exec(out || '');
      finish(m ? m[1] : os.hostname() + '|' + os.userInfo().username);
    });
  });
}

function cleanCode(code) { return String(code || '').replace(/\s+/g, ''); }

/**
 * Verify a licence code.  Returns { ok, reason, payload }.
 * opts: { machineId, now (ms), publicKeyPem }
 */
function verifyCode(code, opts = {}) {
  const now = opts.now !== undefined ? opts.now : Date.now();
  const parts = cleanCode(code).split('.');
  if (parts.length !== 3 || parts[0] !== PREFIX) return { ok: false, reason: 'This is not a valid activation code.' };
  let payloadBytes, sig, payload;
  try {
    payloadBytes = unb64u(parts[1]);
    sig = unb64u(parts[2]);
    payload = JSON.parse(payloadBytes.toString('utf8'));
  } catch (e) { return { ok: false, reason: 'The activation code is damaged — please copy it again completely.' }; }

  let good = false;
  try { good = crypto.verify(null, payloadBytes, crypto.createPublicKey(opts.publicKeyPem || PUBLIC_KEY_PEM), sig); } catch (e) { good = false; }
  if (!good) return { ok: false, reason: 'The activation code is not genuine (signature check failed).' };

  if (payload.m && opts.machineId && String(payload.m).toUpperCase() !== String(opts.machineId).toUpperCase()) {
    return { ok: false, reason: 'This activation code was issued for a different computer.' };
  }
  if (payload.exp) {
    const end = Date.parse(payload.exp + 'T23:59:59Z');
    if (isNaN(end)) return { ok: false, reason: 'The activation code has an invalid expiry date.' };
    if (now > end) return { ok: false, reason: 'This activation code expired on ' + payload.exp + '.', payload, expired: true };
  }
  return { ok: true, payload };
}

function licenseFile(userDataDir) { return path.join(userDataDir, 'license.json'); }

/** Check the code stored on this computer (and detect a clock that was turned back). */
function checkStored(userDataDir, machineId) {
  let rec;
  try { rec = JSON.parse(fs.readFileSync(licenseFile(userDataDir), 'utf8')); } catch (e) { return { ok: false, reason: 'No activation code has been entered yet.', none: true }; }
  const now = Date.now();
  if (rec.lastSeen && now < rec.lastSeen - CLOCK_TOLERANCE_MS) {
    return { ok: false, reason: 'The computer clock was set back. Correct the date and time, then restart the program.' };
  }
  const res = verifyCode(rec.code, { machineId, now });
  if (res.ok) {
    try { fs.writeFileSync(licenseFile(userDataDir), JSON.stringify({ ...rec, lastSeen: Math.max(now, rec.lastSeen || 0) })); } catch (e) { /* read-only profile: ignore */ }
  }
  return res;
}

function saveLicense(userDataDir, code) {
  fs.mkdirSync(userDataDir, { recursive: true });
  fs.writeFileSync(licenseFile(userDataDir), JSON.stringify({ code: cleanCode(code), activatedAt: new Date().toISOString(), lastSeen: Date.now() }));
}

function daysLeft(payload, now = Date.now()) {
  if (!payload || !payload.exp) return null;
  return Math.max(0, Math.ceil((Date.parse(payload.exp + 'T23:59:59Z') - now) / 86400000));
}

module.exports = { PREFIX, getMachineId, verifyCode, checkStored, saveLicense, daysLeft, cleanCode, b64u, unb64u };
