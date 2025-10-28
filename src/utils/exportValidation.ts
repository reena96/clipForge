import { ExportPresetConfig } from '@/constants/exportPresets';

/**
 * Validation result for export operations
 */
export interface ExportValidationResult {
  valid: boolean;
  warnings: string[];
}

/**
 * Validate export settings against preset requirements
 *
 * Checks if the timeline duration exceeds the preset's maximum duration limit.
 * Used to warn users before starting an export that may not meet platform requirements.
 *
 * @param preset - The export preset configuration
 * @param duration - The timeline duration in seconds
 * @returns Validation result with warnings if any
 *
 * @example
 * ```ts
 * const result = validateExport(EXPORT_PRESETS['instagram-story'], 20);
 * // result = { valid: false, warnings: ['Duration 20s exceeds Instagram Story limit of 15s'] }
 * ```
 */
export function validateExport(
  preset: ExportPresetConfig,
  duration: number
): ExportValidationResult {
  const warnings: string[] = [];

  if (preset.maxDuration && duration > preset.maxDuration) {
    warnings.push(
      `Duration ${Math.round(duration)}s exceeds ${preset.name} limit of ${preset.maxDuration}s`
    );
  }

  return {
    valid: warnings.length === 0,
    warnings,
  };
}

/**
 * Estimate the output file size based on bitrate and duration
 *
 * Calculates an approximate file size using the formula:
 * fileSize = (bitrate * duration) / 8
 *
 * @param bitrate - Bitrate string (e.g., '8M', '5M')
 * @param duration - Video duration in seconds
 * @returns Human-readable file size estimate (e.g., '~120 MB', '~1.2 GB')
 *
 * @example
 * ```ts
 * estimateFileSize('8M', 60); // Returns '~60 MB'
 * estimateFileSize('5M', 600); // Returns '~375 MB'
 * ```
 */
export function estimateFileSize(bitrate: string, duration: number): string {
  const bitrateNum = parseInt(bitrate.replace('M', '')) * 1000000; // Convert to bps
  const fileSizeBytes = (bitrateNum / 8) * duration;
  const fileSizeMB = fileSizeBytes / (1024 * 1024);

  if (fileSizeMB > 1024) {
    return `~${(fileSizeMB / 1024).toFixed(1)} GB`;
  }
  return `~${fileSizeMB.toFixed(0)} MB`;
}

/**
 * Estimate export time based on video duration
 *
 * Provides a rough estimate of how long the export will take.
 * Uses a 2x encoding factor (1 second of video takes ~2 seconds to encode).
 * Actual time varies based on hardware, codec, and complexity.
 *
 * @param duration - Video duration in seconds
 * @param fps - Frame rate (default: 30)
 * @returns Human-readable time estimate (e.g., '~30s', '~5m 30s')
 *
 * @example
 * ```ts
 * estimateExportTime(30); // Returns '~1m 0s'
 * estimateExportTime(120); // Returns '~4m 0s'
 * ```
 */
export function estimateExportTime(duration: number, _fps: number = 30): string {
  // Rough estimate: 1 second of video takes ~2 seconds to encode
  const encodingFactor = 2;
  const estimatedSeconds = duration * encodingFactor;

  const minutes = Math.floor(estimatedSeconds / 60);
  const seconds = Math.floor(estimatedSeconds % 60);

  if (minutes > 0) {
    return `~${minutes}m ${seconds}s`;
  }
  return `~${seconds}s`;
}

/**
 * Format time in seconds to human-readable string
 *
 * @param seconds - Time in seconds
 * @returns Formatted time string (e.g., '1:30', '10:05')
 */
export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
