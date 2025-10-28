const { ipcMain, dialog, shell } = require('electron');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

function setupIpcHandlers() {
  // Save project
  ipcMain.handle('save-project', async (event, { path: projectPath, data }) => {
    try {
      await fs.writeFile(projectPath, JSON.stringify(data, null, 2), 'utf-8');
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Load project
  ipcMain.handle('load-project', async (event, { path: projectPath }) => {
    try {
      const data = await fs.readFile(projectPath, 'utf-8');
      return { success: true, data: JSON.parse(data) };
    } catch (error) {
      return { success: false, error: error.message };
    }
  });

  // Open file dialog
  ipcMain.handle('open-file-dialog', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [
        { name: 'ClipForge Project', extensions: ['cfp'] },
      ],
    });

    if (result.canceled) return null;
    return result.filePaths[0];
  });

  // Save file dialog
  ipcMain.handle('save-file-dialog', async () => {
    const result = await dialog.showSaveDialog({
      filters: [
        { name: 'ClipForge Project', extensions: ['cfp'] },
      ],
    });

    if (result.canceled) return null;
    return result.filePath;
  });

  // Save recording
  ipcMain.handle('save-recording', async (event, { buffer, filename }) => {
    try {
      // Save to user's Videos folder
      const videosPath = path.join(os.homedir(), 'Videos', 'ClipForge');
      await fs.mkdir(videosPath, { recursive: true });

      const filePath = path.join(videosPath, filename);
      const bufferData = Buffer.from(buffer);
      await fs.writeFile(filePath, bufferData);

      return filePath;
    } catch (error) {
      console.error('Failed to save recording:', error);
      throw error;
    }
  });

  // Show in Finder/Explorer
  ipcMain.handle('show-in-finder', async (event, filePath) => {
    try {
      shell.showItemInFolder(filePath);
      return { success: true };
    } catch (error) {
      console.error('Failed to show in finder:', error);
      return { success: false, error: error.message };
    }
  });
}

module.exports = { setupIpcHandlers };
