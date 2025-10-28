import { create } from 'zustand';
import { TimelineClip } from './timelineStore';

/**
 * Export Preset Type
 */
export type ExportPreset =
  | 'youtube'
  | 'instagram-feed'
  | 'instagram-story'
  | 'tiktok'
  | 'twitter'
  | 'custom';

/**
 * Export Options
 *
 * Configuration for video export including format, resolution, and codec settings
 */
export interface ExportOptions {
  preset: ExportPreset;
  format: 'mp4' | 'webm' | 'mov';
  resolution: { width: number; height: number };
  bitrate: string;
  codec: 'libx264' | 'libvpx-vp9' | 'libx265';
  outputPath: string;
}

/**
 * Export Progress Information
 *
 * Real-time progress updates during export process
 */
export interface ExportProgress {
  percent: number; // 0-100
  currentFrame: number;
  totalFrames: number;
  fps: number; // Encoding frames per second
  timeRemaining: number; // Estimated seconds remaining
  currentPass: number; // For multi-pass encoding
  totalPasses: number;
}

/**
 * Export Data
 *
 * Timeline data needed for export
 */
export interface ExportData {
  clips: TimelineClip[];
  duration: number;
  options: ExportOptions;
}

/**
 * Export Store Interface
 *
 * Manages export state and operations
 */
interface ExportStore {
  isExporting: boolean;
  progress: ExportProgress | null;
  hardwareAcceleration: string | null;
  error: string | null;

  startExport: (data: ExportData) => Promise<void>;
  cancelExport: () => void;
  updateProgress: (progress: ExportProgress) => void;
  setHardwareAcceleration: (hardware: string | null) => void;
  setError: (error: string) => void;
  reset: () => void;
}

/**
 * Export Store
 *
 * Manages video export state including progress tracking and hardware acceleration detection.
 *
 * Usage:
 * ```tsx
 * const { isExporting, progress, startExport, cancelExport } = useExportStore();
 *
 * // Start export
 * await startExport({
 *   clips: timelineClips,
 *   duration: timelineDuration,
 *   options: {
 *     preset: 'youtube',
 *     format: 'mp4',
 *     resolution: { width: 1920, height: 1080 },
 *     bitrate: '8M',
 *     codec: 'libx264',
 *     outputPath: '/path/to/output.mp4',
 *   }
 * });
 * ```
 */
export const useExportStore = create<ExportStore>((set) => ({
  isExporting: false,
  progress: null,
  hardwareAcceleration: null,
  error: null,

  startExport: async (data: ExportData) => {
    // Validate electron API availability
    if (!window.electron) {
      set({ error: 'Electron API not available' });
      throw new Error('Electron API not available');
    }

    set({ isExporting: true, progress: null, error: null });

    try {
      // Send export request to main process
      await window.electron.invoke('export-video', data);

      // Export complete (will be set to false by export-complete event)
    } catch (error: any) {
      set({
        isExporting: false,
        error: error.message || 'Export failed',
      });
      throw error;
    }
  },

  cancelExport: () => {
    if (!window.electron) {
      console.error('Electron API not available');
      return;
    }

    window.electron.invoke('cancel-export');
    set({ isExporting: false, progress: null });
  },

  updateProgress: (progress: ExportProgress) => {
    set({ progress });
  },

  setHardwareAcceleration: (hardware: string | null) => {
    set({ hardwareAcceleration: hardware });
  },

  setError: (error: string) => {
    set({ error, isExporting: false });
  },

  reset: () => {
    set({
      isExporting: false,
      progress: null,
      hardwareAcceleration: null,
      error: null,
    });
  },
}));

/**
 * Initialize Export Event Listeners
 *
 * Sets up IPC event listeners for export progress updates.
 * Call this once when the app initializes.
 *
 * @example
 * ```tsx
 * // In App.tsx or main.tsx
 * useEffect(() => {
 *   initializeExportListeners();
 * }, []);
 * ```
 */
export function initializeExportListeners() {
  if (!window.electron) {
    console.warn('Electron API not available - export listeners not initialized');
    return;
  }

  // Listen for progress updates
  window.electron.on('export-progress', (progress: ExportProgress) => {
    useExportStore.getState().updateProgress(progress);
  });

  // Listen for hardware acceleration detection
  window.electron.on('hardware-acceleration', (hardware: string) => {
    useExportStore.getState().setHardwareAcceleration(hardware);
  });

  // Listen for export errors
  window.electron.on('export-error', (error: string) => {
    useExportStore.getState().setError(error);
  });

  // Listen for export completion
  window.electron.on('export-complete', () => {
    useExportStore.getState().reset();
  });
}
