const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // IPC invoke (request-response pattern)
  invoke: (channel, data) => {
    const validChannels = [
      'open-file-dialog',
      'save-file-dialog',
      'save-export-dialog',
      'import-video',
      'export-video',
      'cancel-export',
      'save-project',
      'load-project',
      'save-recording',
      'show-in-finder',
      'extract-metadata',
      'generate-thumbnail',
      'open-media-dialog',
    ];
    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }
  },

  // IPC on (event listener pattern)
  on: (channel, callback) => {
    const validChannels = [
      'export-progress',
      'export-error',
      'export-complete',
      'hardware-acceleration',
      'import-progress',
    ];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => callback(...args));
    }
  },

  // IPC removeListener
  removeListener: (channel, callback) => {
    const validChannels = [
      'export-progress',
      'export-error',
      'export-complete',
      'hardware-acceleration',
      'import-progress',
    ];
    if (validChannels.includes(channel)) {
      ipcRenderer.removeListener(channel, callback);
    }
  },
});
