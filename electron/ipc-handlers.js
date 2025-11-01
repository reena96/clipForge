const { ipcMain, dialog, shell, app } = require('electron');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');
const { promisify } = require('util');
const execFileAsync = promisify(execFile);

// Get FFmpeg paths - handle both dev and production
let ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
let ffprobePath = require('@ffprobe-installer/ffprobe').path;

// Debug: show original paths
console.log('Original FFmpeg path:', ffmpegPath);
console.log('Original FFprobe path:', ffprobePath);

// Fix paths for packaged app (asar archive)
if (app.isPackaged) {
  // Replace .asar with .asar.unpacked for executable binaries
  ffmpegPath = ffmpegPath.replace(/app\.asar([^.]|$)/, 'app.asar.unpacked$1');
  ffprobePath = ffprobePath.replace(/app\.asar([^.]|$)/, 'app.asar.unpacked$1');
}

// Debug logging
console.log('Final FFmpeg path:', ffmpegPath);
console.log('Final FFprobe path:', ffprobePath);
console.log('App path:', app.getAppPath());
console.log('Is packaged:', app.isPackaged);

// DON'T set paths globally - it triggers fluent-ffmpeg to verify by spawning
// We'll set paths per-command instead

function setupIpcHandlers() {
  console.log('=== Setting up IPC handlers ===');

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

  // Open media dialog (for importing media files)
  ipcMain.handle('open-media-dialog', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Media Files', extensions: ['mp4', 'webm', 'mov', 'avi', 'mkv', 'mp3', 'wav', 'ogg'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    if (result.canceled) return null;
    return result.filePaths;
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
  console.log('Registering save-export-dialog handler...');
  ipcMain.handle('save-export-dialog', async (event, defaultFormat = 'mp4') => {
    console.log('save-export-dialog called with format:', defaultFormat);

    const filters = [
      { name: 'MP4 Video', extensions: ['mp4'] },
      { name: 'WebM Video', extensions: ['webm'] },
      { name: 'MOV Video', extensions: ['mov'] },
      { name: 'All Files', extensions: ['*'] },
    ];

    console.log('Opening save dialog...');
    const result = await dialog.showSaveDialog({
      defaultPath: `ClipForge-Export-${Date.now()}.${defaultFormat}`,
      filters: filters,
      properties: ['createDirectory', 'showOverwriteConfirmation'],
    });

    console.log('Dialog result:', result);

    if (result.canceled) {
      console.log('Dialog was canceled');
      return null;
    }

    console.log('Returning path:', result.filePath);
    return result.filePath;
  });

  // Save recording
  ipcMain.handle('save-recording', async (event, { buffer, filename }) => {
    try {
      // Show save dialog
      const result = await dialog.showSaveDialog({
        defaultPath: path.join(os.homedir(), 'Videos', filename),
        filters: [
          { name: 'WebM Video', extensions: ['webm'] },
          { name: 'All Files', extensions: ['*'] },
        ],
        properties: ['createDirectory', 'showOverwriteConfirmation'],
      });

      if (result.canceled) {
        return null;
      }

      const filePath = result.filePath;
      const bufferData = Buffer.from(buffer);

      // Write to temporary file first
      const tempPath = filePath + '.tmp';
      await fs.writeFile(tempPath, bufferData);

      console.log('Remuxing WebM file to add duration metadata...');

      // Remux the WebM file with ffmpeg to add proper duration metadata
      // Chrome's MediaRecorder doesn't write duration, so we need to fix it
      try {
        await execFileAsync(ffmpegPath, [
          '-i', tempPath,
          '-c', 'copy',  // Copy streams without re-encoding
          '-y',          // Overwrite output file
          filePath
        ]);

        console.log('Remux complete, cleaning up temp file');
        await fs.unlink(tempPath);
      } catch (error) {
        console.error('Remux failed, using original file:', error);
        // If remux fails, just rename the temp file to final
        await fs.rename(tempPath, filePath);
      }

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
    console.log('extract-metadata called with:', filePath);
    console.log('Using ffprobe path:', ffprobePath);

    try {
      // Use execFile directly instead of fluent-ffmpeg to avoid path resolution issues
      const { stdout } = await execFileAsync(ffprobePath, [
        '-v', 'quiet',
        '-print_format', 'json',
        '-show_format',
        '-show_streams',
        filePath
      ]);

      const metadata = JSON.parse(stdout);
      console.log('FFprobe raw metadata:', JSON.stringify(metadata, null, 2));

      const videoStream = metadata.streams.find((s) => s.codec_type === 'video');
      const audioStream = metadata.streams.find((s) => s.codec_type === 'audio');

      // Calculate FPS from r_frame_rate (e.g., "30000/1001" or "30/1")
      let fps = 0;
      if (videoStream && videoStream.r_frame_rate) {
        const [num, den] = videoStream.r_frame_rate.split('/').map(Number);
        fps = den ? num / den : num;
      }

      // Try multiple sources for duration (WebM files might not have format.duration)
      let duration = parseFloat(metadata.format.duration);

      if (!duration || duration <= 0) {
        console.warn('format.duration is missing or invalid, trying stream duration');

        // Try video stream duration
        if (videoStream?.duration) {
          duration = parseFloat(videoStream.duration);
        }
        // Try audio stream duration as fallback
        else if (audioStream?.duration) {
          duration = parseFloat(audioStream.duration);
        }
        // Calculate from stream tags if available
        else if (videoStream?.tags?.DURATION) {
          // Tags can have duration in format "HH:MM:SS.mmm"
          const durationStr = videoStream.tags.DURATION;
          const parts = durationStr.split(':');
          if (parts.length === 3) {
            duration = parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseFloat(parts[2]);
          }
        }

        console.log('Calculated duration from stream:', duration);
      }

      const result = {
        duration: duration || 0,
        width: videoStream?.width || 0,
        height: videoStream?.height || 0,
        fps: fps || 0,
        codec_name: videoStream?.codec_name || audioStream?.codec_name || 'unknown',
        bit_rate: parseInt(metadata.format.bit_rate) || 0,
        size: parseInt(metadata.format.size) || 0,
        hasVideo: !!videoStream,
      };

      console.log('Extracted metadata result:', result);
      return result;
    } catch (err) {
      console.error('FFprobe error:', err);
      console.error('FFprobe error details:', {
        message: err.message,
        code: err.code,
        stderr: err.stderr
      });
      throw err;
    }
  });

  // Generate thumbnail from video file
  ipcMain.handle('generate-thumbnail', async (event, filePath) => {
    const thumbnailFilename = `thumb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.jpg`;
    const thumbnailPath = path.join(os.tmpdir(), thumbnailFilename);

    try {
      // Use execFile directly to avoid fluent-ffmpeg path issues
      await execFileAsync(ffmpegPath, [
        '-ss', '1',           // Seek to 1 second
        '-i', filePath,       // Input file
        '-vframes', '1',      // Capture 1 frame
        '-vf', 'scale=320:180', // Resize to 320x180
        '-y',                 // Overwrite output file
        thumbnailPath
      ]);

      // Read the thumbnail and convert to base64 data URL
      const thumbnailBuffer = await fs.readFile(thumbnailPath);
      const base64 = thumbnailBuffer.toString('base64');
      const dataUrl = `data:image/jpeg;base64,${base64}`;

      // Clean up temp file
      await fs.unlink(thumbnailPath).catch(() => {});

      return dataUrl;
    } catch (err) {
      console.error('Thumbnail generation error:', err);
      throw err;
    }
  });
}

module.exports = { setupIpcHandlers };
