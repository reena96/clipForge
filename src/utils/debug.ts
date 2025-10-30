/**
 * Debug logging utility
 * Set flags in localStorage to enable/disable specific logs
 *
 * All debug logs are disabled by default in production.
 * To enable debug logs in production, set DEBUG_ENABLED in localStorage:
 * localStorage.setItem('DEBUG_ENABLED', 'true')
 *
 * Then optionally enable specific categories:
 * localStorage.setItem('DEBUG_FLAGS', JSON.stringify({ VIDEO_PLAYER: true, TRIM: true }))
 */

// Master debug switch - disabled by default in production
let DEBUG_ENABLED = false;

// Check if debug is explicitly enabled in localStorage
if (typeof window !== 'undefined') {
  const debugEnabled = localStorage.getItem('DEBUG_ENABLED');
  DEBUG_ENABLED = debugEnabled === 'true';
}

export const DEBUG_FLAGS = {
  VIDEO_PLAYER: false,   // VideoPlayer logs
  TRIM: false,           // Trim handle logs
  TIMELINE: false,       // Timeline state logs
  PLAYBACK: false,       // Playback state logs
  RECORDING: false,      // Recording logs
  EXPORT: false,         // Export logs
  DRAG_DROP: false,      // Drag and drop logs
  CLIP_SELECT: false,    // Clip selection logs
  CLIP: false,           // Clip rendering and validation logs
  APP: false,            // App-level logs
};

// Check localStorage for debug flags (only if DEBUG_ENABLED is true)
if (typeof window !== 'undefined' && DEBUG_ENABLED) {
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
  if (DEBUG_ENABLED && DEBUG_FLAGS[flag]) {
    console.log(`[${flag}]`, ...args);
  }
}

// Usage in console:
// 1. Enable debug mode:
//    localStorage.setItem('DEBUG_ENABLED', 'true')
//
// 2. (Optional) Enable specific categories:
//    localStorage.setItem('DEBUG_FLAGS', JSON.stringify({ VIDEO_PLAYER: true, TRIM: true }))
//
// 3. Refresh the page
//
// To disable all debug logs:
//    localStorage.removeItem('DEBUG_ENABLED')
