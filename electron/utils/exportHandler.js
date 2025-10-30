const { ipcMain, app } = require('electron');
const ffmpeg = require('fluent-ffmpeg');
let ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
let ffprobePath = require('@ffprobe-installer/ffprobe').path;
const {
  generateFFmpegCommand,
  detectHardwareAcceleration,
  getHardwareCodec,
} = require('./ffmpegCommandGenerator');

// Fix paths for packaged app (asar archive)
if (app.isPackaged) {
  ffmpegPath = ffmpegPath.replace(/app\.asar([^.]|$)/, 'app.asar.unpacked$1');
  ffprobePath = ffprobePath.replace(/app\.asar([^.]|$)/, 'app.asar.unpacked$1');
}

console.log('ExportHandler FFmpeg path:', ffmpegPath);
console.log('ExportHandler FFprobe path:', ffprobePath);

// Set FFmpeg and FFprobe paths
ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobePath);

// Track current export process
let currentExport = null;

/**
 * Register export-related IPC handlers
 *
 * @param {BrowserWindow} mainWindow - The main window instance
 */
function registerExportHandlers(mainWindow) {
  /**
   * Handle export-video request
   *
   * Receives timeline data and export options, generates FFmpeg command,
   * and streams progress updates back to the renderer.
   */
  ipcMain.handle('export-video', async (event, exportData) => {
    return new Promise((resolve, reject) => {
      try {
        const { clips, duration, options } = exportData;

        // Validate inputs
        if (!clips || clips.length === 0) {
          reject(new Error('No clips to export'));
          return;
        }

        if (!options.outputPath) {
          reject(new Error('No output path specified'));
          return;
        }

        // Detect hardware acceleration
        const hwAccel = detectHardwareAcceleration();
        if (hwAccel) {
          mainWindow.webContents.send('hardware-acceleration', hwAccel);
        }

        // Generate FFmpeg command configuration
        const commandConfig = generateFFmpegCommand(clips, options);

        // For this simplified implementation, we'll concatenate video files
        // In a production app, you'd need more sophisticated logic

        // Create FFmpeg command
        const command = ffmpeg();

        // Add inputs with trim support
        if (commandConfig.processedClips && commandConfig.processedClips.length > 0) {
          // For single clip export (simplified for now)
          const clipInfo = commandConfig.processedClips[0];
          const inputSource = clipInfo.mediaId;

          command.input(inputSource);

          // Enable HTTP protocol for remote URLs
          if (inputSource.startsWith('http://') || inputSource.startsWith('https://')) {
            command.inputOptions([
              '-protocol_whitelist', 'file,http,https,tcp,tls,crypto',
              '-reconnect', '1',
              '-reconnect_streamed', '1',
              '-reconnect_delay_max', '5'
            ]);
          }

          // Apply trim: seek to trimStart, then take effectiveDuration
          if (clipInfo.trimStart > 0) {
            command.inputOptions(['-ss', clipInfo.trimStart.toString()]);
          }

          if (clipInfo.effectiveDuration > 0) {
            command.inputOptions(['-t', clipInfo.effectiveDuration.toString()]);
          }

          console.log('==== Trim Information ====');
          console.log('Original duration:', clipInfo.originalDuration);
          console.log('Trim start:', clipInfo.trimStart);
          console.log('Trim end:', clipInfo.trimEnd);
          console.log('Effective duration:', clipInfo.effectiveDuration);
          console.log('=========================');
        }

        // Set output options
        command
          .output(commandConfig.outputPath)
          .format(commandConfig.format)
          .videoCodec(hwAccel ? getHardwareCodec(hwAccel) : commandConfig.videoCodec)
          .size(commandConfig.resolution)
          .outputOptions([
            '-b:v', commandConfig.videoBitrate, // Set bitrate directly via outputOptions
            '-preset', 'fast',
            '-pix_fmt', 'yuv420p', // Ensure compatibility
          ]);

        // Track progress
        const fps = 30; // Assume 30 fps
        const totalFrames = Math.ceil(duration * fps);
        let startTime = Date.now();

        command.on('start', (commandLine) => {
          console.log('==== FFmpeg Export Started ====');
          console.log('Command:', commandLine);
          console.log('Clips:', clips);
          console.log('Output path:', commandConfig.outputPath);
          console.log('==============================');
        });

        command.on('progress', (progress) => {
          // FFmpeg progress gives us timemark and other info
          // Calculate current frame based on timemark
          const timemark = progress.timemark || '00:00:00.00';
          const parts = timemark.split(':');
          const hours = parseInt(parts[0]) || 0;
          const minutes = parseInt(parts[1]) || 0;
          const seconds = parseFloat(parts[2]) || 0;
          const currentTime = hours * 3600 + minutes * 60 + seconds;
          const currentFrame = Math.floor(currentTime * fps);

          // Calculate percentage
          const percent = Math.min((currentFrame / totalFrames) * 100, 100);

          // Calculate encoding FPS
          const elapsedSeconds = (Date.now() - startTime) / 1000;
          const encodingFps = currentFrame / elapsedSeconds;

          // Estimate time remaining
          const remainingFrames = totalFrames - currentFrame;
          const timeRemaining = encodingFps > 0 ? remainingFrames / encodingFps : 0;

          // Send progress update to renderer
          mainWindow.webContents.send('export-progress', {
            percent: percent,
            currentFrame: currentFrame,
            totalFrames: totalFrames,
            fps: encodingFps,
            timeRemaining: Math.max(0, timeRemaining),
            currentPass: 1,
            totalPasses: 1,
          });
        });

        command.on('error', (err, stdout, stderr) => {
          console.error('==== FFmpeg Export Error ====');
          console.error('Error:', err.message);
          console.error('Full error:', err);
          console.error('Stdout:', stdout);
          console.error('Stderr:', stderr);
          console.error('============================');
          mainWindow.webContents.send('export-error', err.message);
          currentExport = null;
          reject(err);
        });

        command.on('end', () => {
          console.log('Export complete');
          mainWindow.webContents.send('export-complete');
          currentExport = null;
          resolve();
        });

        // Start the export
        command.run();
        currentExport = command;

      } catch (error) {
        console.error('Export setup failed:', error);
        mainWindow.webContents.send('export-error', error.message);
        reject(error);
      }
    });
  });

  /**
   * Handle cancel-export request
   *
   * Terminates the current FFmpeg process if one is running.
   */
  ipcMain.handle('cancel-export', () => {
    if (currentExport) {
      console.log('Cancelling export...');
      currentExport.kill('SIGKILL');
      currentExport = null;
      return { success: true };
    }
    return { success: false, message: 'No export in progress' };
  });
}

module.exports = {
  registerExportHandlers,
};
