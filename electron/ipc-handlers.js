const { ipcMain, dialog, shell } = require('electron');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const ffprobePath = require('@ffprobe-installer/ffprobe').path;

// Set FFmpeg and FFprobe paths
ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobePath);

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

  // Save file dialog (for project files)
  ipcMain.handle('save-file-dialog', async () => {
    const result = await dialog.showSaveDialog({
      filters: [
        { name: 'ClipForge Project', extensions: ['cfp'] },
      ],
    });

    if (result.canceled) return null;
    return result.filePath;
  });

  // Save export dialog (for video exports)
  ipcMain.handle('save-export-dialog', async (event, defaultFormat = 'mp4') => {
    const filters = [
      { name: 'MP4 Video', extensions: ['mp4'] },
      { name: 'WebM Video', extensions: ['webm'] },
      { name: 'MOV Video', extensions: ['mov'] },
      { name: 'All Files', extensions: ['*'] },
    ];

    const result = await dialog.showSaveDialog({
      defaultPath: `ClipForge-Export-${Date.now()}.${defaultFormat}`,
      filters: filters,
      properties: ['createDirectory', 'showOverwriteConfirmation'],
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

  // Extract metadata from media file using FFmpeg
  ipcMain.handle('extract-metadata', async (event, filePath) => {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) {
          console.error('FFprobe error:', err);
          return reject(err);
        }

        const videoStream = metadata.streams.find((s) => s.codec_type === 'video');
        const audioStream = metadata.streams.find((s) => s.codec_type === 'audio');

        // Calculate FPS from r_frame_rate (e.g., "30000/1001" or "30/1")
        let fps = 0;
        if (videoStream && videoStream.r_frame_rate) {
          const [num, den] = videoStream.r_frame_rate.split('/').map(Number);
          fps = den ? num / den : num;
        }

        resolve({
          duration: parseFloat(metadata.format.duration) || 0,
          width: videoStream?.width || 0,
          height: videoStream?.height || 0,
          fps: fps || 0,
          codec_name: videoStream?.codec_name || audioStream?.codec_name || 'unknown',
          bit_rate: parseInt(metadata.format.bit_rate) || 0,
          size: parseInt(metadata.format.size) || 0,
          hasVideo: !!videoStream,
        });
      });
    });
  });

  // Generate thumbnail from video file
  ipcMain.handle('generate-thumbnail', async (event, filePath) => {
    const thumbnailFilename = `thumb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.jpg`;
    const thumbnailPath = path.join(os.tmpdir(), thumbnailFilename);

    return new Promise((resolve, reject) => {
      ffmpeg(filePath)
        .screenshots({
          count: 1,
          folder: path.dirname(thumbnailPath),
          filename: path.basename(thumbnailPath),
          timemarks: ['1'], // Capture at 1 second
          size: '320x180', // 16:9 aspect ratio thumbnail
        })
        .on('end', async () => {
          try {
            // Read the thumbnail and convert to base64 data URL
            const thumbnailBuffer = await fs.readFile(thumbnailPath);
            const base64 = thumbnailBuffer.toString('base64');
            const dataUrl = `data:image/jpeg;base64,${base64}`;

            // Clean up temp file
            await fs.unlink(thumbnailPath).catch(() => {});

            resolve(dataUrl);
          } catch (err) {
            console.error('Failed to read thumbnail:', err);
            reject(err);
          }
        })
        .on('error', (err) => {
          console.error('Thumbnail generation error:', err);
          reject(err);
        });
    });
  });

  // Open file dialog for media import
  ipcMain.handle('open-media-dialog', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Videos', extensions: ['mp4', 'webm', 'mov', 'avi', 'mkv', 'flv'] },
        { name: 'Audio', extensions: ['mp3', 'wav', 'aac', 'm4a', 'ogg'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    if (result.canceled) return null;
    return result.filePaths;
  });
}

module.exports = { setupIpcHandlers };
