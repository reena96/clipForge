/**
 * Export Preset Configuration
 *
 * Defines preset configurations for popular social media platforms
 * with optimized settings for each platform's requirements.
 */
export interface ExportPresetConfig {
  name: string;
  description: string;
  width: number;
  height: number;
  bitrate: string;
  codec: 'libx264' | 'libvpx-vp9' | 'libx265';
  format: 'mp4' | 'webm' | 'mov';
  maxDuration?: number; // seconds
  aspectRatio: string;
}

/**
 * Platform-specific export presets
 *
 * Each preset is optimized for the target platform's requirements:
 * - YouTube: High quality 1080p for general content
 * - Instagram Feed: Square format for feed posts (max 60s)
 * - Instagram Story: Vertical format for stories (max 15s)
 * - TikTok: Vertical format for short-form video (max 60s)
 * - Twitter: 720p with duration limit (max 2:20)
 * - Custom: User-defined settings
 */
export const EXPORT_PRESETS: Record<string, ExportPresetConfig> = {
  youtube: {
    name: 'YouTube (1080p)',
    description: 'Optimized for YouTube uploads',
    width: 1920,
    height: 1080,
    bitrate: '8M',
    codec: 'libx264',
    format: 'mp4',
    aspectRatio: '16:9',
  },
  'instagram-feed': {
    name: 'Instagram Feed',
    description: 'Square video for Instagram feed',
    width: 1080,
    height: 1080,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 60,
    aspectRatio: '1:1',
  },
  'instagram-story': {
    name: 'Instagram Story',
    description: 'Vertical video for Instagram Stories',
    width: 1080,
    height: 1920,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 15,
    aspectRatio: '9:16',
  },
  tiktok: {
    name: 'TikTok',
    description: 'Vertical video for TikTok',
    width: 1080,
    height: 1920,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 60,
    aspectRatio: '9:16',
  },
  twitter: {
    name: 'Twitter',
    description: 'Optimized for Twitter (max 2:20)',
    width: 1280,
    height: 720,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 140, // 2:20
    aspectRatio: '16:9',
  },
  custom: {
    name: 'Custom',
    description: 'Custom export settings',
    width: 1920,
    height: 1080,
    bitrate: '8M',
    codec: 'libx264',
    format: 'mp4',
    aspectRatio: 'Custom',
  },
};

/**
 * Get a preset by key
 * @param presetKey - The key of the preset to retrieve
 * @returns The preset configuration or undefined if not found
 */
export function getPreset(presetKey: string): ExportPresetConfig | undefined {
  return EXPORT_PRESETS[presetKey];
}

/**
 * Get all available preset keys
 * @returns Array of preset keys
 */
export function getPresetKeys(): string[] {
  return Object.keys(EXPORT_PRESETS);
}
