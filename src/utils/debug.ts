/**
 * Debug logging utility
 * Set flags in localStorage to enable/disable specific logs
 */

export const DEBUG_FLAGS = {
  VIDEO_PLAYER: false,  // Set to true to see VideoPlayer logs (enabled for debugging playback)
  TRIM: false,          // Trim handle logs (enabled by default)
  TIMELINE: false,     // Timeline state logs
  PLAYBACK: false,     // Playback state logs
  RECORDING: false,    // Recording logs
  EXPORT: false,       // Export logs
  DRAG_DROP: false,    // Drag and drop logs
};

// Check localStorage for debug flags
if (typeof window !== 'undefined') {
  const stored = localStorage.getItem('DEBUG_FLAGS');
  if (stored) {
    try {
      Object.assign(DEBUG_FLAGS, JSON.parse(stored));
    } catch (e) {
      // Ignore parse errors
    }
  }
}

export function debugLog(flag: keyof typeof DEBUG_FLAGS, ...args: any[]) {
  if (DEBUG_FLAGS[flag]) {
    console.log(...args);
  }
}

// Usage in console:
// localStorage.setItem('DEBUG_FLAGS', JSON.stringify({ VIDEO_PLAYER: true, TRIM: true }))
// Then refresh the page
