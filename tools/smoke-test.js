'use strict';
// Loads the real page inside Electron (same security settings as the app) and checks it end to end.
//   npx electron tools/smoke-test.js
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const out = [];
let failed = 0;
const check = (name, ok, extra) => { out.push((ok ? 'PASS ' : 'FAIL ') + name + (extra ? '  -> ' + extra : '')); if (!ok) failed++; };

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    show: false, width: 1500, height: 950,
    webPreferences: { preload: path.join(ROOT, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  const consoleErrors = [];
  win.webContents.on('console-message', (_e, level, message) => { if (level >= 2) consoleErrors.push(message); });
  try {
    await win.loadFile(path.join(ROOT, 'pipe_simulator.html'));
    await new Promise(r => setTimeout(r, 1500));
    const run = code => win.webContents.executeJavaScript(code);

    check('page loaded with the CSP in place (no console errors)', consoleErrors.length === 0, consoleErrors.join(' | '));
    check('desktop bridge is present, Node is not', await run('typeof window.desktopApp === "object" && typeof window.desktopApp.savePdf === "function" && typeof require === "undefined" && typeof process === "undefined"'));

    const st = await run(`(() => { loadPresetCase('begumganj_feni_170'); autoFindOptimal(); return { NB: activeSimState.NB, P2: activeSimState.P2_psia, Q: activeSimState.Q_MMSCFD, opt: activeSimState.isOptimal }; })()`);
    check('Auto-Find gives the expected optimum (10", P2 77, Q >= 19)', st.NB === 10 && st.P2 === 77 && st.Q >= 19 && st.opt, JSON.stringify(st));

    const x = await run(`(async () => { const b = buildWorkbookBytes(); const sheets = await XLSX_IO.read(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); return { size: b.length, sheets: sheets.map(s => s.name) }; })()`);
    check('Excel workbook is created and can be read back', x.size > 10000 && x.sheets.length === 5, JSON.stringify(x));

    // the real print engine: report must come out as exactly 2 A4 pages
    const html = await run(`(() => { let a = '', b = ''; try { canvasOverride = { w: 720, h: { pChart: 360, dPChart: 300 } }; renderPressureChart(); renderFlowChart(); a = document.getElementById('pChart').toDataURL('image/png'); b = document.getElementById('dPChart').toDataURL('image/png'); } finally { canvasOverride = null; resizeAllCanvases(); } return buildReportHtml(a, b); })()`);
    const tmp = path.join(os.tmpdir(), 'gps-smoke-report.html');
    fs.writeFileSync(tmp, html, 'utf8');
    const pdfWin = new BrowserWindow({ show: false, webPreferences: { sandbox: true, javascript: false, contextIsolation: true } });
    await pdfWin.loadFile(tmp);
    const pdf = await pdfWin.webContents.printToPDF({ pageSize: 'A4', printBackground: true, preferCSSPageSize: true, margins: { marginType: 'none' } });
    pdfWin.destroy();
    const pdfPath = path.join(os.tmpdir(), 'gps-smoke-report.pdf');
    fs.writeFileSync(pdfPath, pdf);
    const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    check('PDF report is exactly 2 pages (native print engine)', pages === 2, pages + ' pages, ' + pdf.length + ' bytes -> ' + pdfPath);
  } catch (e) {
    check('smoke test ran without exceptions', false, e && e.stack || String(e));
  }
  console.log(out.join('\n') + '\n' + (failed ? failed + ' CHECK(S) FAILED' : 'ALL SMOKE CHECKS PASSED'));
  app.exit(failed ? 1 : 0);
});
