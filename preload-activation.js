'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('licenseApi', {
  info: () => ipcRenderer.invoke('license:info'),
  activate: code => ipcRenderer.invoke('license:activate', String(code || '')),
  quit: () => ipcRenderer.send('license:quit')
});
