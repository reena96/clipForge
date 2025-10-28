# PR #3: Playback - Task Breakdown

**Estimated Time:** 3-4 hours
**Dependencies:** PR1 (Foundation), PR2 (Timeline Editor)

---

## 📚 Pre-Implementation: Context Review

**Total Read Time:** 10 minutes (~800 tokens)

Read these sections in order:

### 1. Product Requirements
**File:** `docs/prd/features/playback.md`
- **Section 2: Core Requirements**
  - Video playback synced to timeline playhead
  - Play/pause controls (Space key)
  - Video preview canvas
  - Audio mixing (main + overlay tracks)
- **Section 3: User Stories**
  - US-PB-001: Preview composite video in real-time
  - US-PB-002: Play/pause with spacebar
  - US-PB-003: Scrub timeline to seek video
- **Section 4.1: Playback Engine Architecture**
  - Video.js for video player
  - HTML5 Video element with multiple sources
  - Sync playhead → video.currentTime

### 2. UX Enhancements
**File:** `docs/prd/UX-ENHANCEMENTS.md`
- **Section 3.A: Playback Speed Control** (30 minutes)
  - Speed options: 0.25x, 0.5x, 1x, 1.5x, 2x
  - Keyboard: `<` (slower), `>` (faster)
  - Visual indicator showing current speed
- **Section 3.B: Loop Region** (1-2 hours, optional)
  - Set loop region on timeline
  - Auto-loop playback between start/end points
  - Keyboard: `L` to toggle loop

### 3. Architecture Diagrams
**File:** `docs/diagrams/features/playback.md`
- **Diagram #1: Playback Component Structure**
  - Shows VideoPlayer component with Video.js
  - Key insight: Sync via useEffect watching timeline playhead
- **Diagram #2: Timeline → Video Sync**
  - Shows bidirectional sync: timeline playhead ↔ video.currentTime
  - Key insight: Prevent infinite loops with debouncing

### 4. Design System (Required for all UI work)
**File:** `docs/prd/technical/design-system.md`
- **Section 2.4: Video Player Patterns**
  - Player container with 16:9 aspect ratio
  - Control bar with play/pause, speed controls
  - Preview canvas with black background

### 5. Code Patterns from Previous PRs
**Reference:** Code from PR1 and PR2
- **Keyboard Shortcuts (PR1):**
  ```typescript
  // Reuse for Space (play/pause), < (slower), > (faster), L (loop)
  useKeyboardShortcuts(shortcuts);
  ```
- **Timeline Playhead (PR2):**
  ```typescript
  // Subscribe to playhead changes
  const { playhead } = useTimelineStore((state) => state.history.present);
  ```

---

## 🏗️ Key Architecture References

**Playback Sync Pattern (from Diagram #2):**
```typescript
// Timeline → Video: Update video when playhead changes
useEffect(() => {
  if (videoRef.current && !isPlaying) {
    videoRef.current.currentTime = playhead;
  }
}, [playhead, isPlaying]);

// Video → Timeline: Update playhead during playback
useEffect(() => {
  const video = videoRef.current;
  if (!video) return;

  const handleTimeUpdate = () => {
    if (isPlaying) {
      setPlayhead(video.currentTime);
    }
  };

  video.addEventListener('timeupdate', handleTimeUpdate);
  return () => video.removeEventListener('timeupdate', handleTimeUpdate);
}, [isPlaying]);
```

**Playback State (from Playback PRD Section 4.1):**
```typescript
interface PlaybackStore {
  isPlaying: boolean;
  playbackSpeed: number; // 0.25, 0.5, 1, 1.5, 2
  loopEnabled: boolean;
  loopStart: number;
  loopEnd: number;

  play: () => void;
  pause: () => void;
  togglePlayPause: () => void;
  setSpeed: (speed: number) => void;
  setLoopRegion: (start: number, end: number) => void;
}
```

---

## 🎨 Theming & Styling Standards

**CRITICAL:** All new components must use the centralized design system.

### Before Writing CSS:

1. **Read:** `docs/prd/technical/design-system.md`
   - Section: Design Tokens (colors, spacing)
   - Section 2.4: Video Player Patterns

2. **Video Player Styling:**
   ```css
   /* VideoPlayer.module.css */
   .player {
     background-color: var(--color-surface-dark); /* Black/dark gray */
     aspect-ratio: 16 / 9;
     border-radius: var(--radius-md);
   }

   .controls {
     background-color: var(--color-surface);
     padding: var(--spacing-sm) var(--spacing-md);
     border-top: var(--border-width-thin) solid var(--color-border);
   }

   .playButton {
     background-color: var(--color-primary);
     color: var(--color-text-inverse);
     padding: var(--spacing-sm) var(--spacing-md);
     border-radius: var(--radius-sm);
   }
   ```

### Styling Checklist:

- [ ] ✅ NO hardcoded colors (use `var(--color-*)`)
- [ ] ✅ NO magic number spacing (use `var(--spacing-*)`)
- [ ] ✅ Player background = `var(--color-surface-dark)`
- [ ] ✅ Play button = `var(--color-primary)`

---

## 🔀 Git Branch Setup

**IMPORTANT:** Before starting any work, create a feature branch for this PR.

```bash
# Ensure you're on main and up to date
git checkout main
git pull origin main

# Create and switch to PR branch
git checkout -b pr3-playback

# Verify you're on the correct branch
git branch
# Should show: * pr3-playback
```

**Why use feature branches?**
- ✅ Isolates work in progress from main branch
- ✅ Allows code review via pull request before merging
- ✅ Easy to abandon or restart if needed
- ✅ Keeps main branch stable and deployable
- ✅ Enables parallel work on multiple PRs

---

## ✅ Task Breakdown

### **Task 1: Playback State Management**
**Time:** 30 minutes
**Reference:** Playback PRD Section 4.1

#### Subtask 1.1: Create Playback Store
- [ ] Create `src/stores/playbackStore.ts`
- [ ] Define `PlaybackStore` interface (isPlaying, playbackSpeed, loopEnabled, loopStart, loopEnd)
- [ ] Implement actions: play, pause, togglePlayPause, setSpeed, setLoopRegion
- [ ] **Styling:** N/A (state management only)

**Implementation:**
```typescript
// src/stores/playbackStore.ts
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

export const usePlaybackStore = create<PlaybackStore>((set, get) => ({
  isPlaying: false,
  playbackSpeed: 1,
  loopEnabled: false,
  loopStart: 0,
  loopEnd: 0,

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  togglePlayPause: () => set((state) => ({ isPlaying: !state.isPlaying })),

  setSpeed: (speed) => {
    if (![0.25, 0.5, 1, 1.5, 2].includes(speed)) {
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
```

---

### **Task 2: Video Player Component**
**Time:** 1-1.5 hours
**Reference:** Diagram #1 (Playback Component Structure), Diagram #2 (Timeline ↔ Video Sync)

#### Subtask 2.1: Install Video.js
- [ ] Run: `npm install video.js @types/video.js`
- [ ] Create `src/components/Playback/VideoPlayer.tsx`
- [ ] Create `src/components/Playback/VideoPlayer.module.css`

#### Subtask 2.2: Create VideoPlayer Component
- [ ] Render HTML5 `<video>` element with ref
- [ ] Subscribe to timeline playhead and sync to `video.currentTime`
- [ ] Subscribe to playback store isPlaying and call `video.play()` / `video.pause()`
- [ ] Subscribe to playbackSpeed and set `video.playbackRate`
- [ ] **Styling:** Use `var(--color-surface-dark)` for player background
- [ ] **Styling:** Aspect ratio 16:9

**Implementation:**
```typescript
// src/components/Playback/VideoPlayer.tsx
import { useRef, useEffect } from 'react';
import { useTimelineStore } from '@/stores/timelineStore';
import { usePlaybackStore } from '@/stores/playbackStore';
import styles from './VideoPlayer.module.css';

export function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);

  const { playhead } = useTimelineStore((state) => state.history.present);
  const setPlayhead = useTimelineStore((state) => state.setPlayhead);

  const { isPlaying, playbackSpeed, loopEnabled, loopStart, loopEnd } = usePlaybackStore();
  const pause = usePlaybackStore((state) => state.pause);

  // Sync timeline playhead → video.currentTime (when not playing)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isPlaying) return;

    video.currentTime = playhead;
  }, [playhead, isPlaying]);

  // Sync video.currentTime → timeline playhead (during playback)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (isPlaying) {
        setPlayhead(video.currentTime);

        // Loop handling
        if (loopEnabled && video.currentTime >= loopEnd) {
          video.currentTime = loopStart;
        }
      }
    };

    const handleEnded = () => {
      if (loopEnabled) {
        video.currentTime = loopStart;
        video.play();
      } else {
        pause();
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [isPlaying, loopEnabled, loopStart, loopEnd, setPlayhead, pause]);

  // Sync isPlaying → video.play() / video.pause()
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.play().catch((err) => {
        console.error('Failed to play video:', err);
        pause();
      });
    } else {
      video.pause();
    }
  }, [isPlaying, pause]);

  // Sync playbackSpeed → video.playbackRate
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.playbackRate = playbackSpeed;
  }, [playbackSpeed]);

  return (
    <div className={styles.container}>
      <video
        ref={videoRef}
        className={styles.video}
        // Source will be set dynamically based on timeline clips
        // For now, placeholder
      >
        <source src="" type="video/mp4" />
      </video>
    </div>
  );
}
```

```css
/* src/components/Playback/VideoPlayer.module.css */
.container {
  background-color: var(--color-surface-dark);
  border-radius: var(--radius-md);
  overflow: hidden;
  aspect-ratio: 16 / 9;
}

.video {
  width: 100%;
  height: 100%;
  display: block;
}
```

---

### **Task 3: Playback Controls**
**Time:** 1 hour
**Reference:** UX Enhancements Section 3.A (Playback Speed Control)

#### Subtask 3.1: Create PlaybackControls Component
- [ ] Create `src/components/Playback/PlaybackControls.tsx`
- [ ] Create `src/components/Playback/PlaybackControls.module.css`
- [ ] Add Play/Pause button (toggles on click)
- [ ] Add Speed dropdown (0.25x, 0.5x, 1x, 1.5x, 2x)
- [ ] Display current speed: "Playing at 0.5x"
- [ ] **Styling:** Use `var(--color-primary)` for play button
- [ ] **Styling:** Use `var(--color-surface)` for control bar background

**Implementation:**
```typescript
// src/components/Playback/PlaybackControls.tsx
import { usePlaybackStore } from '@/stores/playbackStore';
import styles from './PlaybackControls.module.css';

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5, 2];

export function PlaybackControls() {
  const { isPlaying, playbackSpeed } = usePlaybackStore();
  const { togglePlayPause, setSpeed } = usePlaybackStore();

  return (
    <div className={styles.controls}>
      <button
        onClick={togglePlayPause}
        className={styles.playButton}
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? '⏸' : '▶'}
      </button>

      <div className={styles.speedControl}>
        <label htmlFor="speed" className={styles.label}>
          Speed:
        </label>
        <select
          id="speed"
          value={playbackSpeed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          className={styles.speedSelect}
        >
          {SPEED_OPTIONS.map((speed) => (
            <option key={speed} value={speed}>
              {speed}x
            </option>
          ))}
        </select>
      </div>

      {playbackSpeed !== 1 && (
        <span className={styles.speedIndicator}>
          Playing at {playbackSpeed}x
        </span>
      )}
    </div>
  );
}
```

```css
/* src/components/Playback/PlaybackControls.module.css */
.controls {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-surface);
  border-top: var(--border-width-thin) solid var(--color-border);
}

.playButton {
  width: 40px;
  height: 40px;
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
  border: none;
  border-radius: var(--radius-full);
  font-size: var(--font-size-lg);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--transition-fast) var(--easing-default);
}

.playButton:hover {
  background-color: var(--color-primary-hover);
}

.speedControl {
  display: flex;
  gap: var(--spacing-xs);
  align-items: center;
}

.label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.speedSelect {
  padding: var(--spacing-xs) var(--spacing-sm);
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-primary);
  font-size: var(--font-size-sm);
  cursor: pointer;
}

.speedIndicator {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  font-style: italic;
}
```

#### Subtask 3.2: Add Keyboard Shortcuts for Playback
- [ ] Add `Space` shortcut to toggle play/pause
- [ ] Add `<` shortcut to decrease speed
- [ ] Add `>` shortcut to increase speed
- [ ] Register shortcuts in App.tsx

**Implementation:**
```typescript
// In App.tsx or PlaybackControls.tsx
const playbackShortcuts = [
  {
    key: ' ', // Space
    description: 'Play/Pause',
    handler: () => usePlaybackStore.getState().togglePlayPause(),
  },
  {
    key: '<',
    shift: true,
    description: 'Decrease speed',
    handler: () => {
      const { playbackSpeed, setSpeed } = usePlaybackStore.getState();
      const currentIndex = SPEED_OPTIONS.indexOf(playbackSpeed);
      if (currentIndex > 0) {
        setSpeed(SPEED_OPTIONS[currentIndex - 1]);
      }
    },
  },
  {
    key: '>',
    shift: true,
    description: 'Increase speed',
    handler: () => {
      const { playbackSpeed, setSpeed } = usePlaybackStore.getState();
      const currentIndex = SPEED_OPTIONS.indexOf(playbackSpeed);
      if (currentIndex < SPEED_OPTIONS.length - 1) {
        setSpeed(SPEED_OPTIONS[currentIndex + 1]);
      }
    },
  },
];
```

---

### **Task 4: Loop Region (Optional - If Time Allows)**
**Time:** 1-2 hours
**Reference:** UX Enhancements Section 3.B

#### Subtask 4.1: Add Loop Region UI to Timeline
- [ ] Create `src/components/Timeline/LoopRegion.tsx`
- [ ] Render loop region overlay on timeline (semi-transparent highlight)
- [ ] Add drag handles to set loop start/end
- [ ] **Styling:** Use `var(--color-primary)` with 20% opacity for loop region

**Implementation:**
```typescript
// src/components/Timeline/LoopRegion.tsx
import { usePlaybackStore } from '@/stores/playbackStore';
import { useTimelineStore } from '@/stores/timelineStore';
import styles from './LoopRegion.module.css';

export function LoopRegion() {
  const { loopEnabled, loopStart, loopEnd } = usePlaybackStore();
  const { zoom } = useTimelineStore((state) => state.history.present);

  if (!loopEnabled) return null;

  const left = loopStart * zoom;
  const width = (loopEnd - loopStart) * zoom;

  return (
    <div
      className={styles.loopRegion}
      style={{ left, width }}
    >
      <div className={styles.loopHandle} data-handle="start" />
      <div className={styles.loopHandle} data-handle="end" />
    </div>
  );
}
```

```css
/* src/components/Timeline/LoopRegion.module.css */
.loopRegion {
  position: absolute;
  top: 0;
  height: 100%;
  background-color: var(--color-primary);
  opacity: 0.2;
  pointer-events: none;
  border: var(--border-width-thick) solid var(--color-primary);
}

.loopHandle {
  position: absolute;
  top: 0;
  width: 8px;
  height: 100%;
  background-color: var(--color-primary);
  cursor: ew-resize;
  pointer-events: all;
}

.loopHandle[data-handle="start"] {
  left: 0;
}

.loopHandle[data-handle="end"] {
  right: 0;
}
```

#### Subtask 4.2: Add Loop Toggle Keyboard Shortcut
- [ ] Add `L` shortcut to toggle loop on/off
- [ ] When toggled on, set loop region to current selection (or full timeline if no selection)
- [ ] Visual indicator: "Loop: 00:00:05 - 00:00:15"

**Implementation:**
```typescript
// In App.tsx
const loopShortcut = {
  key: 'l',
  description: 'Toggle loop',
  handler: () => {
    const { loopEnabled, toggleLoop, setLoopRegion } = usePlaybackStore.getState();
    const { playhead, duration } = useTimelineStore.getState().history.present;

    if (!loopEnabled) {
      // Enable loop from current playhead to +10 seconds (or end of timeline)
      const loopEnd = Math.min(playhead + 10, duration);
      setLoopRegion(playhead, loopEnd);
    } else {
      toggleLoop();
    }
  },
};
```

---

## 🧪 Testing & Verification

### **Task 5: Run Tests**
**Time:** 20 minutes

- [ ] Run component tests: `npm test -- src/components/Playback`
  - [ ] Verify: All playback component tests passing
- [ ] Run store tests: `npm test -- src/stores/playbackStore`
  - [ ] Verify: Playback store tests passing
- [ ] Run all tests: `npm test`
  - [ ] **Expected Total:** All tests passing (no regressions)

### **Task 6: TypeScript Validation**
**Time:** 5 minutes

- [ ] Run TypeScript compiler: `npx tsc --noEmit`
- [ ] Verify: 0 errors

### **Task 7: Theme Validation**
**Time:** 10 minutes

- [ ] Verify NO hardcoded colors in playback components
  - [ ] Run: `grep -r "#[0-9A-Fa-f]\{6\}" src/components/Playback`
  - [ ] **Expected:** No matches
- [ ] Visual check: Player matches design system
  - [ ] Player background is dark (`--color-surface-dark`)
  - [ ] Play button is primary color (`--color-primary`)
  - [ ] Control bar uses surface color (`--color-surface`)

### **Task 8: Manual Testing**
**Time:** 30 minutes

**Play/Pause:**
- [ ] Click play button → Verify video plays
- [ ] Press `Space` → Verify playback toggles
- [ ] Play video → Verify timeline playhead updates in sync
- [ ] Scrub timeline → Verify video seeks to correct position

**Playback Speed:**
- [ ] Select 0.5x speed → Verify video plays slower
- [ ] Select 2x speed → Verify video plays faster
- [ ] Press `Shift+>` → Verify speed increases
- [ ] Press `Shift+<` → Verify speed decreases
- [ ] Change speed during playback → Verify smooth transition

**Timeline ↔ Video Sync:**
- [ ] Move playhead on timeline → Verify video seeks
- [ ] Play video → Verify playhead moves on timeline
- [ ] Pause video → Verify playhead stops
- [ ] No infinite loops or jank

**Loop Region (if implemented):**
- [ ] Press `L` → Verify loop region appears
- [ ] Play video in loop → Verify it repeats at loop end
- [ ] Drag loop handles → Verify loop region adjusts
- [ ] Press `L` again → Verify loop disabled

---

## 📦 Deliverables Summary

**Files Created (12):**
```
✅ src/stores/playbackStore.ts
✅ src/components/Playback/VideoPlayer.tsx
✅ src/components/Playback/VideoPlayer.module.css
✅ src/components/Playback/PlaybackControls.tsx
✅ src/components/Playback/PlaybackControls.module.css
✅ src/components/Timeline/LoopRegion.tsx (optional)
✅ src/components/Timeline/LoopRegion.module.css (optional)
✅ src/__tests__/stores/playbackStore.test.ts
✅ src/__tests__/components/Playback/VideoPlayer.test.tsx
✅ src/__tests__/components/Playback/PlaybackControls.test.tsx
✅ src/__tests__/components/Timeline/LoopRegion.test.tsx (optional)
```

**Files Modified (2):**
```
✅ src/App.tsx (register playback keyboard shortcuts)
✅ src/components/Timeline/TimelineEditor.tsx (add LoopRegion overlay if implemented)
```

---

## ✅ Success Criteria Checklist

- [ ] All tests passing (playback store + components)
- [ ] TypeScript: 0 errors
- [ ] **Theme compliance: All components use design tokens**
- [ ] **NO hardcoded colors, spacing, or font sizes**
- [ ] Video plays/pauses on button click and spacebar
- [ ] Timeline playhead syncs with video.currentTime during playback
- [ ] Scrubbing timeline seeks video to correct position
- [ ] Playback speed control works (0.25x, 0.5x, 1x, 1.5x, 2x)
- [ ] Keyboard shortcuts work (Space, Shift+<, Shift+>)
- [ ] Loop region works (if implemented)
- [ ] No console errors or warnings

---

## 💾 Git Commit

**When ready to commit:**

```bash
git add .
git commit -m "feat(playback): implement video playback with speed control and timeline sync

- Video.js-based playback engine
- Bidirectional sync between timeline playhead and video.currentTime
- Play/pause controls with Space keyboard shortcut
- Playback speed control (0.25x, 0.5x, 1x, 1.5x, 2x)
- Keyboard shortcuts: Space (play/pause), Shift+< (slower), Shift+> (faster)
- Loop region for reviewing sections (optional, if implemented)
- Smooth seeking and scrubbing
- All styling uses centralized design system tokens
- Tests: All passing

Closes #3"
```

---

## 🔗 Integration Context

**What this PR builds on (from previous PRs):**
- PR1: Keyboard shortcut system → Reused for playback shortcuts (Space, Shift+</>)
- PR2: Timeline playhead → Synced to video.currentTime for scrubbing

**What this PR enables (for future PRs):**
- PR4 (Recording): Preview recordings before adding to timeline
- PR5 (Export): Preview export before rendering
- PR6 (Media Library): Preview imported clips

---

## 📚 Next Steps

After PR #3 is complete and merged:

**Move to PR #4: Recording**
- File: `docs/tasks/pr4_recording.md`
- Screen + webcam recording with MediaRecorder API
- Recording countdown (3-2-1)
- System tray indicator during recording
- Post-recording quick actions
- Estimated time: 5-6 hours
