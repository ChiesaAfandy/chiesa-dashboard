const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ov', {
  mouse: (over) => ipcRenderer.send('mouse', over),
  nextDisplay: () => ipcRenderer.send('next-display'),
  quit: () => ipcRenderer.send('quit'),
  onDisplay: (cb) => ipcRenderer.on('display', (_e, d) => cb(d))
});
