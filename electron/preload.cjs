const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('dolaDesktop', {
  isElectron: true,
  platform: process.platform,
});
