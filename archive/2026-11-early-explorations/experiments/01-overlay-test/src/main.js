const { app, BrowserWindow, screen, ipcMain, globalShortcut } = require('electron');
let win, displayIndex = 0;

function pickDisplay() {
  const all = screen.getAllDisplays();
  // Prefer a non-primary 1920x1080 monitor (the right-side screen)
  const primary = screen.getPrimaryDisplay();
  const i = all.findIndex(d => d.id !== primary.id && d.size.width === 1920 && d.size.height === 1080);
  return i >= 0 ? i : all.findIndex(d => d.id !== primary.id) >= 0 ? all.findIndex(d => d.id !== primary.id) : 0;
}

function place() {
  const all = screen.getAllDisplays();
  const d = all[displayIndex % all.length];
  win.setBounds(d.bounds);
  win.webContents.send('display', { index: displayIndex % all.length, total: all.length, w: d.size.width, h: d.size.height, scale: d.scaleFactor });
}

app.whenReady().then(() => {
  win = new BrowserWindow({
    transparent: true, frame: false, resizable: false, hasShadow: false,
    skipTaskbar: true, focusable: true, backgroundColor: '#00000000',
    webPreferences: { preload: __dirname + '/preload.js' }
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true);
  win.setIgnoreMouseEvents(true, { forward: true }); // click-through until hovering our UI
  win.loadFile('index.html');
  displayIndex = pickDisplay();
  win.webContents.on('did-finish-load', place);

  ipcMain.on('mouse', (_e, overUI) => win.setIgnoreMouseEvents(!overUI, { forward: true }));
  ipcMain.on('next-display', () => { displayIndex++; place(); });
  ipcMain.on('quit', () => app.quit());

  globalShortcut.register('CommandOrControl+Alt+Space', () => win.isVisible() ? win.hide() : (win.show(), win.setAlwaysOnTop(true, 'screen-saver')));
  globalShortcut.register('CommandOrControl+Alt+Q', () => app.quit());
  // Re-assert topmost periodically (some games steal it)
  setInterval(() => { if (win && win.isVisible()) win.setAlwaysOnTop(true, 'screen-saver'); }, 3000);
});
app.on('window-all-closed', () => app.quit());
