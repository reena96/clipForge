import { create } from 'zustand';

interface PlaybackStore {
  isPlaying: boolean;
  playbackSpeed: number;
  loopEnabled: boolean;
  loopStart: number;
  loopEnd: number;

  play: () => void;
  pause: () => void;
  togglePlayPause: () => void;
  setSpeed: (speed: number) => void;
  toggleLoop: () => void;
  setLoopRegion: (start: number, end: number) => void;
}

const VALID_SPEEDS = [0.25, 0.5, 1, 1.5, 2];

export const usePlaybackStore = create<PlaybackStore>((set) => ({
  isPlaying: false,
  playbackSpeed: 1,
  loopEnabled: false,
  loopStart: 0,
  loopEnd: 0,

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlayPause: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setSpeed: (speed) => {
    if (!VALID_SPEEDS.includes(speed)) {
      console.warn('Invalid speed:', speed);
      return;
    }
    set({ playbackSpeed: speed });
  },

  toggleLoop: () => set((state) => ({ loopEnabled: !state.loopEnabled })),

  setLoopRegion: (start, end) => {
    if (start >= end) {
      console.warn('Loop start must be before loop end');
      return;
    }
    set({ loopStart: start, loopEnd: end, loopEnabled: true });
  },
}));

export const SPEED_OPTIONS = VALID_SPEEDS;
