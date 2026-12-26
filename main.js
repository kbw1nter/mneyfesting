const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

function createWindow() {
  const iconPath = path.join(__dirname, 'icon.png');

  const win = new BrowserWindow({
    width: 390,
    height: 390,
    resizable: false,
    frame: false,
    alwaysOnTop: true,
    transparent: true,
    icon: iconPath,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  if (process.platform === 'darwin') {
    app.dock.setIcon(iconPath);
  }

  win.loadFile('index.html');

  ipcMain.on('minimize-window', () => {
    win.minimize();
  });

  ipcMain.on('close-window', () => {
    win.close();
  });
}

app.whenReady().then(createWindow);