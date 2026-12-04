'use strict';
// Minimal, explicit bridge between the page and the desktop shell (contextIsolation is on, no Node in the page).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopApp', {
  isDesktop: true,
  // Renders the report HTML to an A4 PDF and lets the user pick where to save it.
  savePdf: (html, fileName) => ipcRenderer.invoke('pdf:save', { html: String(html), fileName: String(fileName || 'report.pdf') })
});
