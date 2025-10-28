/**
 * FFmpeg Command Generator
 *
 * Generates FFmpeg commands for video export from timeline clips.
 * Handles:
 * - Single clip export
 * - Multi-clip concatenation (same track)
 * - Overlay tracks (Picture-in-Picture composition)
 * - Resolution scaling
 * - Hardware acceleration
 */

/**
 * Generate FFmpeg command configuration from timeline data
 *
 * @param {Array} clips - Timeline clips array
 * @param {Object} options - Export options (resolution, bitrate, codec, format)
 * @returns {Object} FFmpeg command configuration
 */
function generateFFmpegCommand(clips, options) {
  const { resolution, bitrate, codec, format, outputPath } = options;

  // For this initial implementation, we'll handle a simplified version
  // In a production app, you'd need more sophisticated logic for:
  // - Trimming clips (trimStart, trimEnd)
  // - Complex filter graphs for overlays
  // - Audio mixing from multiple tracks

  // Group clips by track
  const mainClips = clips.filter((c) => c.trackId === 'main').sort((a, b) => a.startTime - b.startTime);
  const overlayClips = clips.filter((c) => c.trackId === 'overlay').sort((a, b) => a.startTime - b.startTime);

  // For now, we'll handle the simple case: concatenate main track clips
  // Note: This is a simplified implementation. Full timeline export would require:
  // - Proper trim handling
  // - Gap filling between clips
  // - Audio track mixing
  // - Overlay composition with positioning

  return {
    inputs: mainClips.map(c => c.mediaId), // In real app, this would be file paths
    hasOverlay: overlayClips.length > 0,
    overlayInputs: overlayClips.map(c => c.mediaId),
    videoCodec: codec,
    videoBitrate: bitrate,
    resolution: `${resolution.width}x${resolution.height}`,
    format,
    outputPath,
  };
}

/**
 * Detect hardware acceleration availability
 *
 * @returns {string|null} Hardware acceleration type or null
 */
function detectHardwareAcceleration() {
  const platform = process.platform;

  if (platform === 'darwin') {
    // macOS - VideoToolbox
    return 'videotoolbox';
  } else if (platform === 'win32') {
    // Windows - Try NVENC (NVIDIA) or QSV (Intel QuickSync)
    // In production, you'd actually test for GPU availability
    return 'nvenc'; // or 'qsv'
  }

  // Linux or no hardware acceleration
  return null;
}

/**
 * Get hardware-accelerated codec for platform
 *
 * @param {string} hwAccel - Hardware acceleration type
 * @returns {string} Hardware-accelerated codec name
 */
function getHardwareCodec(hwAccel) {
  switch (hwAccel) {
    case 'videotoolbox':
      return 'h264_videotoolbox';
    case 'nvenc':
      return 'h264_nvenc';
    case 'qsv':
      return 'h264_qsv';
    default:
      return 'libx264';
  }
}

module.exports = {
  generateFFmpegCommand,
  detectHardwareAcceleration,
  getHardwareCodec,
};
