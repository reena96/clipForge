import { create } from 'zustand';
import { useProjectStore } from './projectStore';
import { clipContainsTime } from '@/utils/timelineUtils';

/**
 * Timeline Clip Data Structure
 *
 * Represents a video/audio clip placed on the timeline
 */
export interface TimelineClip {
  id: string;
  mediaId: string; // References media in library
  trackId: 'main' | 'overlay';
  startTime: number; // Position on timeline (seconds)
  duration: number; // Clip duration (seconds)
  trimStart: number; // Trim from media start (seconds)
  trimEnd: number; // Trim from media end (seconds)
}

/**
 * Timeline State
 *
 * Contains all timeline data including clips, playhead position, and zoom level
 */
export interface TimelineState {
  clips: TimelineClip[];
  playhead: number; // Current playhead position (seconds)
  zoom: number; // Pixels per second
  duration: number; // Total timeline duration
}

/**
 * History State for Undo/Redo
 *
 * Maintains past and future states for undo/redo functionality
 */
interface HistoryState {
  past: TimelineState[]; // Last 20 states
  present: TimelineState; // Current state
  future: TimelineState[]; // Redo stack
}

/**
 * Timeline Store Interface
 *
 * Complete store interface with history tracking and all timeline operations
 */
interface TimelineStore {
  history: HistoryState;

  // Clip Operations
  addClip: (clip: TimelineClip) => void;
  removeClip: (clipId: string) => void;
  removeAllClips: () => void;
  moveClip: (clipId: string, newStartTime: number, newTrackId?: 'main' | 'overlay') => void;
  trimClip: (clipId: string, trimStart: number, trimEnd: number) => void;
  splitClip: (clipId: string, splitTime: number) => void;

  // Playback & View Operations (no undo tracking)
  setPlayhead: (time: number) => void;
  setZoom: (zoom: number) => void;

  // History Operations
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Helper Methods
  getClipsAtTime: (time: number) => TimelineClip[];
  getTotalDuration: () => number;
  getClipById: (clipId: string) => TimelineClip | undefined;

  // Internal helper for history tracking
  _updateWithHistory: (updateFn: (state: TimelineState) => TimelineState) => void;
}

const MAX_HISTORY = 20;
const TIMELINE_BUFFER = 30; // Add 30 seconds of extra space after last clip
const MIN_TIMELINE_DURATION = 60; // Minimum 1 minute even when empty

const initialState: TimelineState = {
  clips: [],
  playhead: 0,
  zoom: 50, // 50 pixels per second
  duration: MIN_TIMELINE_DURATION,
};

/**
 * Timeline Store
 *
 * Manages timeline state with built-in undo/redo history tracking
 *
 * Usage:
 * ```tsx
 * const { clips, playhead, addClip, undo, redo } = useTimelineStore();
 * ```
 */
export const useTimelineStore = create<TimelineStore>((set, get) => ({
  history: {
    past: [],
    present: initialState,
    future: [],
  },

  // Internal helper to update state with history tracking
  _updateWithHistory: (updateFn: (state: TimelineState) => TimelineState) => {
    const { history } = get();
    const newPresent = updateFn(history.present);

    set({
      history: {
        past: [...history.past.slice(-MAX_HISTORY + 1), history.present],
        present: newPresent,
        future: [], // Clear redo stack on new action
      },
    });

    // Mark project as dirty to trigger auto-save
    useProjectStore.getState().markDirty();
  },

  // Clip Operations

  addClip: (clip) => {
    // Validate clip duration before adding
    if (!clip.duration || clip.duration <= 0) {
      console.error('Cannot add clip with invalid duration:', {
        clipId: clip.id,
        mediaId: clip.mediaId,
        duration: clip.duration
      });
      throw new Error(`Cannot add clip with invalid duration: ${clip.duration}`);
    }

    get()._updateWithHistory((state) => {
      const newClips = [...state.clips, clip];
      const clipsEndTime = Math.max(
        ...newClips.map((c) => c.startTime + c.duration - c.trimStart - c.trimEnd)
      );
      const newDuration = Math.max(
        MIN_TIMELINE_DURATION,
        clipsEndTime + TIMELINE_BUFFER
      );

      return {
        ...state,
        clips: newClips,
        duration: newDuration,
      };
    });
  },

  removeClip: (clipId) => {
    get()._updateWithHistory((state) => {
      const updatedClips = state.clips.filter((c) => c.id !== clipId);
      const clipsEndTime = updatedClips.length > 0
        ? Math.max(...updatedClips.map((c) => c.startTime + c.duration - c.trimStart - c.trimEnd))
        : 0;
      const newDuration = Math.max(
        MIN_TIMELINE_DURATION,
        clipsEndTime + TIMELINE_BUFFER
      );

      return {
        ...state,
        clips: updatedClips,
        duration: newDuration,
      };
    });
  },

  removeAllClips: () => {
    get()._updateWithHistory((state) => ({
      ...state,
      clips: [],
      duration: MIN_TIMELINE_DURATION,
    }));
  },

  moveClip: (clipId, newStartTime, newTrackId) => {
    get()._updateWithHistory((state) => {
      const updatedClips = state.clips.map((c) => {
        if (c.id === clipId) {
          return {
            ...c,
            startTime: Math.max(0, newStartTime), // Ensure non-negative
            trackId: newTrackId !== undefined ? newTrackId : c.trackId,
          };
        }
        return c;
      });

      // Recalculate total duration with buffer
      const clipsEndTime = Math.max(
        ...updatedClips.map((c) => c.startTime + c.duration - c.trimStart - c.trimEnd),
        0
      );
      const newDuration = Math.max(
        MIN_TIMELINE_DURATION,
        clipsEndTime + TIMELINE_BUFFER
      );

      return {
        ...state,
        clips: updatedClips,
        duration: newDuration,
      };
    });
  },

  trimClip: (clipId, trimStart, trimEnd) => {
    get()._updateWithHistory((state) => ({
      ...state,
      clips: state.clips.map((c) => {
        if (c.id === clipId) {
          // Ensure trim values don't exceed clip duration
          const maxTrim = c.duration - 0.1; // Minimum 0.1s duration
          const validTrimStart = Math.max(0, Math.min(trimStart, maxTrim));
          const validTrimEnd = Math.max(0, Math.min(trimEnd, maxTrim - validTrimStart));

          return {
            ...c,
            trimStart: validTrimStart,
            trimEnd: validTrimEnd,
          };
        }
        return c;
      }),
    }));
  },

  splitClip: (clipId, splitTime) => {
    get()._updateWithHistory((state) => {
      const clip = state.clips.find((c) => c.id === clipId);
      if (!clip) return state;

      const splitOffset = splitTime - clip.startTime;

      // Validate split position is within clip bounds
      if (splitOffset <= 0 || splitOffset >= clip.duration - clip.trimStart - clip.trimEnd) {
        return state;
      }

      // Create second half of split clip
      const newClip: TimelineClip = {
        id: `${clipId}-split-${Date.now()}`,
        mediaId: clip.mediaId,
        trackId: clip.trackId,
        startTime: splitTime,
        duration: clip.duration,
        trimStart: clip.trimStart + splitOffset,
        trimEnd: clip.trimEnd,
      };

      // Update first half
      const updatedClips = state.clips.map((c) => {
        if (c.id === clipId) {
          return {
            ...c,
            trimEnd: clip.trimEnd + (clip.duration - clip.trimStart - clip.trimEnd - splitOffset),
          };
        }
        return c;
      });

      return {
        ...state,
        clips: [...updatedClips, newClip],
      };
    });
  },

  // Playback & View Operations (no history tracking)

  setPlayhead: (time) => {
    set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          playhead: Math.max(0, time),
        },
      },
    }));
  },

  setZoom: (zoom) => {
    set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          zoom: Math.max(10, Math.min(200, zoom)), // Constrain: 10-200 px/sec
        },
      },
    }));
  },

  // History Operations

  undo: () => {
    const { history } = get();
    if (history.past.length === 0) return;

    const previous = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, history.past.length - 1);

    set({
      history: {
        past: newPast,
        present: previous,
        future: [history.present, ...history.future],
      },
    });

    // Mark project as dirty to trigger auto-save
    useProjectStore.getState().markDirty();
  },

  redo: () => {
    const { history } = get();
    if (history.future.length === 0) return;

    const next = history.future[0];
    const newFuture = history.future.slice(1);

    set({
      history: {
        past: [...history.past, history.present],
        present: next,
        future: newFuture,
      },
    });

    // Mark project as dirty to trigger auto-save
    useProjectStore.getState().markDirty();
  },

  canUndo: () => {
    return get().history.past.length > 0;
  },

  canRedo: () => {
    return get().history.future.length > 0;
  },

  // Helper Methods

  getClipsAtTime: (time) => {
    const { clips } = get().history.present;
    return clips.filter((c) => clipContainsTime(c, time));
  },

  getTotalDuration: () => {
    const { clips } = get().history.present;
    if (clips.length === 0) return MIN_TIMELINE_DURATION;

    const clipsEndTime = Math.max(
      ...clips.map((c) => c.startTime + c.duration - c.trimStart - c.trimEnd)
    );
    return Math.max(MIN_TIMELINE_DURATION, clipsEndTime + TIMELINE_BUFFER);
  },

  getClipById: (clipId) => {
    const { clips } = get().history.present;
    return clips.find((c) => c.id === clipId);
  },
}));
