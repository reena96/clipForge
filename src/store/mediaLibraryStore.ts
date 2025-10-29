import { create } from 'zustand';

/**
 * Media Item Data Structure
 *
 * Represents a media file (video/audio) in the library
 */
export interface MediaItem {
  id: string;
  name: string;
  path: string;
  type: 'video' | 'audio';
  thumbnailPath: string;
  duration: number;
  metadata: {
    width: number;
    height: number;
    fps: number;
    codec: string;
    bitrate: number;
    fileSize: number;
  };
  createdAt: Date;
}

/**
 * Media Library Store Interface
 *
 * Manages media library state including items, view mode, and selection
 */
interface MediaLibraryStore {
  items: MediaItem[];
  viewMode: 'grid' | 'list';
  selectedItems: string[];
  isImporting: boolean;
  importProgress: { current: number; total: number } | null;

  // Media Operations
  importMedia: (filePaths: string[]) => Promise<void>;
  removeMedia: (id: string) => void;

  // View Operations
  setViewMode: (mode: 'grid' | 'list') => void;

  // Selection Operations
  selectItem: (id: string, multiSelect?: boolean) => void;
  clearSelection: () => void;

  // Helper Methods
  getItemById: (id: string) => MediaItem | undefined;
}

/**
 * Media Library Store
 *
 * Manages the media library with support for import, view modes, and selection
 *
 * Usage:
 * ```tsx
 * const { items, importMedia, viewMode, setViewMode } = useMediaLibraryStore();
 * ```
 */
export const useMediaLibraryStore = create<MediaLibraryStore>((set, get) => ({
  items: [],
  viewMode: (localStorage.getItem('mediaViewMode') as 'grid' | 'list') || 'grid',
  selectedItems: [],
  isImporting: false,
  importProgress: null,

  importMedia: async (filePaths: string[]) => {
    set({ isImporting: true, importProgress: { current: 0, total: filePaths.length } });

    const newItems: MediaItem[] = [];

    for (let i = 0; i < filePaths.length; i++) {
      const filePath = filePaths[i];

      try {
        // Update progress
        set({ importProgress: { current: i + 1, total: filePaths.length } });

        // Extract metadata using FFmpeg
        const metadata = await window.electron.invoke('extract-metadata', filePath);

        // Generate thumbnail
        const thumbnail = await window.electron.invoke('generate-thumbnail', filePath);

        // Create media item
        const mediaItem: MediaItem = {
          id: `media-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          name: filePath.split('/').pop() || filePath.split('\\').pop() || 'Unknown',
          path: filePath,
          type: metadata.hasVideo ? 'video' : 'audio',
          thumbnailPath: thumbnail,
          duration: metadata.duration,
          metadata: {
            width: metadata.width || 0,
            height: metadata.height || 0,
            fps: metadata.fps || 0,
            codec: metadata.codec_name || 'unknown',
            bitrate: metadata.bit_rate || 0,
            fileSize: metadata.size || 0,
          },
          createdAt: new Date(),
        };

        newItems.push(mediaItem);
      } catch (error) {
        console.error(`Failed to import ${filePath}:`, error);
        // Continue with next file even if one fails
      }
    }

    // Add all successfully imported items to the store
    set((state) => ({
      items: [...state.items, ...newItems],
      isImporting: false,
      importProgress: null,
    }));
  },

  removeMedia: (id: string) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
      selectedItems: state.selectedItems.filter((itemId) => itemId !== id),
    }));
  },

  setViewMode: (mode: 'grid' | 'list') => {
    set({ viewMode: mode });
    localStorage.setItem('mediaViewMode', mode);
  },

  selectItem: (id: string, multiSelect = false) => {
    set((state) => {
      if (multiSelect) {
        // Toggle selection in multi-select mode
        const isSelected = state.selectedItems.includes(id);
        return {
          selectedItems: isSelected
            ? state.selectedItems.filter((itemId) => itemId !== id)
            : [...state.selectedItems, id],
        };
      } else {
        // Single selection
        return {
          selectedItems: state.selectedItems.includes(id) && state.selectedItems.length === 1
            ? [] // Deselect if clicking the only selected item
            : [id],
        };
      }
    });
  },

  clearSelection: () => {
    set({ selectedItems: [] });
  },

  getItemById: (id: string) => {
    return get().items.find((item) => item.id === id);
  },
}));
