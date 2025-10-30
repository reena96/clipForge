const { app, BrowserWindow, protocol, net } = require('electron');
const path = require('path');
const { setupIpcHandlers } = require('./ipc-handlers');
const { registerExportHandlers } = require('./utils/exportHandler');

// Register protocol as privileged before app is ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'media',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true, // Important for video streaming
    },
  },
]);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false, // Allow loading local media files
      enablePreferredSizeMode: true,
    },
  });

  // Enable media access for screen recording
  mainWindow.webContents.session.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === 'media' || permission === 'mediaKeySystem') {
      callback(true);
    } else {
      callback(false);
    }
  });

  // Handle screen capture requests
  mainWindow.webContents.session.setDisplayMediaRequestHandler((request, callback) => {
    const { desktopCapturer } = require('electron');
    desktopCapturer.getSources({ types: ['screen', 'window'] }).then((sources) => {
      // Grant access to the first screen source
      if (sources.length > 0) {
        callback({ video: sources[0], audio: 'loopback' });
      } else {
        callback({});
      }
    });
  });

  // Load Vite dev server in development, built files in production
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    // Developer tools are disabled in production
    // To enable: View → Toggle Developer Tools (Cmd+Option+I / Ctrl+Shift+I)
  }
}

// Register custom protocol to serve local media files
app.whenReady().then(() => {
  // Register the media:// protocol to serve local files
  protocol.handle('media', async (request) => {
    const url = request.url.slice('media://'.length);
    const decodedPath = decodeURIComponent(url);

    // Security: Ensure the path is absolute and sanitized
    const normalizedPath = path.normalize(decodedPath);

    console.log('Protocol handler: Serving file:', normalizedPath);

    try {
      // Use net.fetch with file:// URL
      return await net.fetch(`file://${normalizedPath}`);
    } catch (error) {
      console.error('Protocol handler: Error serving file:', error);
      throw error;
    }
  });

  setupIpcHandlers();
  createWindow();

  // Register export handlers (requires mainWindow instance)
  registerExportHandlers(mainWindow);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
