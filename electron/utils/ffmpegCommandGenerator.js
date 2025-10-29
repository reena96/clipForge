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

  // Group clips by track
  const mainClips = clips.filter((c) => c.trackId === 'main').sort((a, b) => a.startTime - b.startTime);
  const overlayClips = clips.filter((c) => c.trackId === 'overlay').sort((a, b) => a.startTime - b.startTime);

  // Process clips with trim information
  // For each clip, calculate the actual segment we need:
  // - Start from trimStart
  // - Duration is: duration - trimStart - trimEnd
  const processedMainClips = mainClips.map(clip => ({
    mediaId: clip.mediaId,
    trimStart: clip.trimStart || 0,  // Start position in source media
    trimEnd: clip.trimEnd || 0,      // End trim from source media
    effectiveDuration: clip.duration - (clip.trimStart || 0) - (clip.trimEnd || 0),
    originalDuration: clip.duration,
  }));

  const processedOverlayClips = overlayClips.map(clip => ({
    mediaId: clip.mediaId,
    trimStart: clip.trimStart || 0,
    trimEnd: clip.trimEnd || 0,
    effectiveDuration: clip.duration - (clip.trimStart || 0) - (clip.trimEnd || 0),
    originalDuration: clip.duration,
  }));

  return {
    inputs: mainClips.map(c => c.mediaId),
    processedClips: processedMainClips,  // NEW: Include trim information
    hasOverlay: overlayClips.length > 0,
    overlayInputs: overlayClips.map(c => c.mediaId),
    processedOverlayClips: processedOverlayClips,  // NEW: Include overlay trim information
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
