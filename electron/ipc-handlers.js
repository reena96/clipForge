const { ipcMain, dialog } = require('electron');
const fs = require('fs').promises;
const path = require('path');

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
}

module.exports = { setupIpcHandlers };
