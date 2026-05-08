const { app, BrowserWindow, Menu, Tray, nativeImage } = require('electron');
const path = require('path');

let win;
let tray;

function createWindow() {
  win = new BrowserWindow({
    width: 380,
    height: 520,
    resizable: false,
    maximizable: false,
    title: '番茄钟',
    backgroundColor: '#F7F2EC',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.setMenuBarVisibility(false);
  win.loadFile('renderer.html');

  win.webContents.on('before-input-event', (e, input) => {
    if (input.control && input.key === 'r') {
      e.preventDefault();
    }
  });

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '窗口置顶',
      type: 'checkbox',
      checked: false,
      click: (item) => { win.setAlwaysOnTop(item.checked); }
    },
    { type: 'separator' },
    { role: 'quit', label: '退出' }
  ]);

  win.webContents.on('context-menu', (e) => {
    e.preventDefault();
    contextMenu.popup();
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
