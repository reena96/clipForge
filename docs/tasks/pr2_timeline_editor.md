# PR #2: Timeline Editor - Task Breakdown

**Estimated Time:** 8-10 hours
**Dependencies:** PR1 (Foundation Setup)

---

## 📚 Pre-Implementation: Context Review

**Total Read Time:** 15 minutes (~1200 tokens)

Read these sections in order:

### 1. Product Requirements
**File:** `docs/prd/features/timeline-editing.md`
- **Section 2: Core Requirements**
  - Multi-track timeline support (main + overlay tracks)
  - Drag-and-drop clip positioning
  - Visual playhead and scrubbing
  - Zoom controls (fit timeline, zoom in/out)
- **Section 3: User Stories**
  - US-TL-001: Add clips to timeline via drag-and-drop
  - US-TL-002: Rearrange clips by dragging
  - US-TL-003: Trim clip boundaries
  - US-TL-004: Split clips at playhead
- **Section 4.2: Timeline State Management**
  - Zustand store structure for clips, playhead, zoom
  - Clip data model (id, mediaId, trackId, startTime, duration)
- **Section 7: UX Enhancements (NEW)**
  - 7.1: Undo/Redo System (2-3 hours)
  - 7.2: Visual Drag Feedback (1-2 hours)
  - 7.3: Timeline Minimap (2-3 hours)
  - 7.4: Frame-by-Frame Stepping (1 hour)
  - 7.5: Keyboard Shortcuts System (2 hours)

### 2. Architecture Diagrams
**File:** `docs/diagrams/features/timeline-editing.md`
- **Diagram #1: Timeline Editor Component Structure**
  - Shows component hierarchy: TimelineEditor → TimelineCanvas + TimelineControls + Playhead
  - Key insight: Canvas-based rendering for performance
- **Diagram #2: Timeline State Management**
  - Shows Zustand store structure with clips array
  - Key insight: Centralized state for all timeline operations
- **Diagram #3: Drag & Drop Flow**
  - Shows @dnd-kit integration with DndContext → Droppable → Draggable
  - Key insight: Ghost preview during drag for visual feedback
- **Diagram #4: Clip Operations**
  - Shows add, move, trim, split, delete operations
  - Key insight: All operations update Zustand store

### 3. Technical Architecture
**File:** `docs/prd/technical/architecture.md`
- **Section 4.2: State Management Patterns**
  - Zustand stores for timeline, media library, export
  - Undo/redo via history middleware
- **Section 5.3: Canvas Rendering Strategy**
  - HTML5 Canvas for timeline visualization
  - 60fps rendering with requestAnimationFrame

### 4. Design System (Required for all UI work)
**File:** `docs/prd/technical/design-system.md`
- **Section 1: Design Tokens**
  - Timeline colors: `--color-timeline-track`, `--color-timeline-clip`, `--color-playhead`
  - Spacing: `--spacing-timeline-track-height` (60px)
  - Z-index: `--z-index-playhead`, `--z-index-minimap`
- **Section 2.3: Timeline Component Patterns**
  - Track layout with 60px height
  - Clip styling with rounded corners
  - Playhead as red vertical line

### 5. Code Patterns from Previous PRs
**Reference:** Code written in PR1
- **Keyboard Shortcuts Hook:**
  ```typescript
  // From PR1: src/hooks/useKeyboardShortcuts.ts
  export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
    // Reuse this pattern for timeline shortcuts
  }
  ```
  **Reuse for:** Timeline keyboard shortcuts (Space, B, Delete, ←/→)

- **Zustand Store Pattern:**
  ```typescript
  // From PR1: src/stores/projectStore.ts
  interface ProjectStore {
    projectPath: string | null;
    lastSaved: Date | null;
    isDirty: boolean;
    // ...actions
  }
  ```
  **Reuse for:** Timeline store with clips, playhead, zoom

---

## 🏗️ Key Architecture References

**Timeline State Structure (from Diagram #2):**
```typescript
interface TimelineClip {
  id: string;
  mediaId: string;        // References media in library
  trackId: 'main' | 'overlay';
  startTime: number;      // Position on timeline (seconds)
  duration: number;       // Clip duration (seconds)
  trimStart: number;      // Trim from media start (seconds)
  trimEnd: number;        // Trim from media end (seconds)
}

interface TimelineStore {
  clips: TimelineClip[];
  playhead: number;       // Current playhead position (seconds)
  zoom: number;           // Pixels per second
  duration: number;       // Total timeline duration
  // ... actions
}
```

**Undo/Redo Pattern (from UX Enhancements Section 7.1):**
```typescript
interface HistoryState<T> {
  past: T[];        // Last 20 states
  present: T;       // Current state
  future: T[];      // Redo stack
}

// Actions
undo: () => {
  const { past, present, future } = get().history;
  if (past.length === 0) return;

  const previous = past[past.length - 1];
  const newPast = past.slice(0, past.length - 1);

  set({
    history: {
      past: newPast,
      present: previous,
      future: [present, ...future],
    },
  });
}
```

---

## 🎨 Theming & Styling Standards

**CRITICAL:** All new components must use the centralized design system.

### Before Writing CSS:

1. **Read:** `docs/prd/technical/design-system.md`
   - Section: Design Tokens (all color/spacing values)
   - Section 2.3: Timeline Component Patterns

2. **Import theme in CSS Modules:**
   ```css
   /* TimelineEditor.module.css */
   .timeline {
     background-color: var(--color-surface);
     border: var(--border-width-thin) solid var(--color-border);
   }

   .track {
     height: var(--spacing-timeline-track-height); /* 60px */
     background-color: var(--color-timeline-track);
   }

   .clip {
     background-color: var(--color-timeline-clip);
     border-radius: var(--radius-sm);
   }

   .playhead {
     background-color: var(--color-playhead); /* Red */
     width: var(--border-width-thick); /* 2px */
     z-index: var(--z-index-playhead);
   }
   ```

3. **Import theme in TypeScript (for canvas rendering):**
   ```typescript
   import { COLORS, SPACING } from '@/constants/theme';

   // Canvas rendering
   ctx.fillStyle = COLORS.playhead;
   ctx.fillRect(playheadX, 0, 2, SPACING.timelineTrackHeight);
   ```

### Styling Checklist:

- [ ] ✅ NO hardcoded colors (use `var(--color-*)`)
- [ ] ✅ NO magic number spacing (use `var(--spacing-*)`)
- [ ] ✅ NO arbitrary z-index (use `var(--z-index-*)`)
- [ ] ✅ Timeline track height = `var(--spacing-timeline-track-height)`
- [ ] ✅ Playhead color = `var(--color-playhead)`

---

## 🔀 Git Branch Setup

**IMPORTANT:** Before starting any work, create a feature branch for this PR.

```bash
# Ensure you're on main and up to date
git checkout main
git pull origin main

# Create and switch to PR branch
git checkout -b pr2-timeline-editor

# Verify you're on the correct branch
git branch
# Should show: * pr2-timeline-editor
```

**Why use feature branches?**
- ✅ Isolates work in progress from main branch
- ✅ Allows code review via pull request before merging
- ✅ Easy to abandon or restart if needed
- ✅ Keeps main branch stable and deployable
- ✅ Enables parallel work on multiple PRs

---

## ✅ Task Breakdown

### **Task 1: Timeline State Management with Undo/Redo**
**Time:** 2-3 hours
**Reference:** Diagram #2 (Timeline State Management), UX Enhancements Section 7.1

#### Subtask 1.1: Create Timeline Store with History
- [ ] Create `src/stores/timelineStore.ts`
- [ ] Define `TimelineClip` interface (id, mediaId, trackId, startTime, duration, trimStart, trimEnd)
- [ ] Define `TimelineStore` interface with `history: HistoryState<TimelineState>`
- [ ] Implement history middleware for undo/redo (max 20 states in past)
- [ ] **Styling:** N/A (state management only)

**Implementation:**
```typescript
// src/stores/timelineStore.ts
import { create } from 'zustand';

interface TimelineClip {
  id: string;
  mediaId: string;
  trackId: 'main' | 'overlay';
  startTime: number;
  duration: number;
  trimStart: number;
  trimEnd: number;
}

interface TimelineState {
  clips: TimelineClip[];
  playhead: number;
  zoom: number;
  duration: number;
}

interface HistoryState {
  past: TimelineState[];
  present: TimelineState;
  future: TimelineState[];
}

interface TimelineStore {
  history: HistoryState;

  // Actions
  addClip: (clip: TimelineClip) => void;
  removeClip: (clipId: string) => void;
  moveClip: (clipId: string, newStartTime: number, newTrackId?: string) => void;
  trimClip: (clipId: string, trimStart: number, trimEnd: number) => void;
  splitClip: (clipId: string, splitTime: number) => void;
  setPlayhead: (time: number) => void;
  setZoom: (zoom: number) => void;

  undo: () => void;
  redo: () => void;

  // Helpers
  getClipsAtTime: (time: number) => TimelineClip[];
  getTotalDuration: () => number;
}

const MAX_HISTORY = 20;

const initialState: TimelineState = {
  clips: [],
  playhead: 0,
  zoom: 50, // 50 pixels per second
  duration: 0,
};

export const useTimelineStore = create<TimelineStore>((set, get) => ({
  history: {
    past: [],
    present: initialState,
    future: [],
  },

  // Helper to update state with history tracking
  updateState: (updateFn: (state: TimelineState) => TimelineState) => {
    const { history } = get();
    const newPresent = updateFn(history.present);

    set({
      history: {
        past: [...history.past.slice(-MAX_HISTORY + 1), history.present],
        present: newPresent,
        future: [], // Clear redo stack on new action
      },
    });
  },

  addClip: (clip) => {
    get().updateState((state) => ({
      ...state,
      clips: [...state.clips, clip],
      duration: Math.max(state.duration, clip.startTime + clip.duration),
    }));
  },

  removeClip: (clipId) => {
    get().updateState((state) => ({
      ...state,
      clips: state.clips.filter((c) => c.id !== clipId),
    }));
  },

  moveClip: (clipId, newStartTime, newTrackId) => {
    get().updateState((state) => ({
      ...state,
      clips: state.clips.map((c) =>
        c.id === clipId
          ? { ...c, startTime: newStartTime, trackId: newTrackId || c.trackId }
          : c
      ),
    }));
  },

  trimClip: (clipId, trimStart, trimEnd) => {
    get().updateState((state) => ({
      ...state,
      clips: state.clips.map((c) =>
        c.id === clipId
          ? { ...c, trimStart, trimEnd, duration: c.duration - trimStart - trimEnd }
          : c
      ),
    }));
  },

  splitClip: (clipId, splitTime) => {
    get().updateState((state) => {
      const clip = state.clips.find((c) => c.id === clipId);
      if (!clip) return state;

      const splitOffset = splitTime - clip.startTime;
      const newClip: TimelineClip = {
        id: `${clipId}-split-${Date.now()}`,
        mediaId: clip.mediaId,
        trackId: clip.trackId,
        startTime: splitTime,
        duration: clip.duration - splitOffset,
        trimStart: clip.trimStart + splitOffset,
        trimEnd: clip.trimEnd,
      };

      return {
        ...state,
        clips: [
          ...state.clips.map((c) =>
            c.id === clipId
              ? { ...c, duration: splitOffset, trimEnd: clip.trimEnd + (clip.duration - splitOffset) }
              : c
          ),
          newClip,
        ],
      };
    });
  },

  setPlayhead: (time) => {
    set((state) => ({
      history: {
        ...state.history,
        present: { ...state.history.present, playhead: time },
      },
    }));
  },

  setZoom: (zoom) => {
    set((state) => ({
      history: {
        ...state.history,
        present: { ...state.history.present, zoom },
      },
    }));
  },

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
  },

  getClipsAtTime: (time) => {
    const { clips } = get().history.present;
    return clips.filter(
      (c) => c.startTime <= time && c.startTime + c.duration >= time
    );
  },

  getTotalDuration: () => {
    const { clips } = get().history.present;
    return Math.max(
      ...clips.map((c) => c.startTime + c.duration),
      0
    );
  },
}));
```

#### Subtask 1.2: Integrate Undo/Redo with Keyboard Shortcuts
- [ ] Add undo/redo shortcuts to global shortcuts (Cmd/Ctrl+Z, Cmd/Ctrl+Shift+Z)
- [ ] Update `src/App.tsx` to register timeline undo/redo
- [ ] Test: Undo after adding clip, verify clip removed
- [ ] Test: Redo after undo, verify clip restored

**Pattern from PR1:**
```typescript
// In App.tsx, add to shortcuts array
const shortcuts = [
  // ... existing shortcuts
  {
    key: 'z',
    ctrl: true,
    description: 'Undo',
    handler: () => useTimelineStore.getState().undo(),
  },
  {
    key: 'z',
    ctrl: true,
    shift: true,
    description: 'Redo',
    handler: () => useTimelineStore.getState().redo(),
  },
];
```

---

### **Task 2: Timeline Canvas Component**
**Time:** 2 hours
**Reference:** Diagram #1 (Timeline Editor Component Structure), Diagram #4 (Clip Operations)

#### Subtask 2.1: Create TimelineCanvas Component
- [ ] Create `src/components/Timeline/TimelineCanvas.tsx`
- [ ] Create `src/components/Timeline/TimelineCanvas.module.css`
- [ ] Render HTML5 Canvas element with ref
- [ ] Subscribe to `useTimelineStore` for clips, playhead, zoom
- [ ] **Styling:** Use `var(--color-surface)` for background
- [ ] **Styling:** Use `var(--spacing-timeline-track-height)` for track height

**Implementation:**
```typescript
// src/components/Timeline/TimelineCanvas.tsx
import { useEffect, useRef } from 'react';
import { useTimelineStore } from '@/stores/timelineStore';
import { COLORS, SPACING } from '@/constants/theme';
import styles from './TimelineCanvas.module.css';

export function TimelineCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { clips, playhead, zoom } = useTimelineStore((state) => state.history.present);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = canvas.offsetWidth;
    canvas.height = SPACING.timelineTrackHeight * 2; // 2 tracks

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw tracks
    drawTracks(ctx, canvas.width, canvas.height);

    // Draw clips
    clips.forEach((clip) => {
      drawClip(ctx, clip, zoom);
    });

    // Draw playhead
    drawPlayhead(ctx, playhead, zoom, canvas.height);
  }, [clips, playhead, zoom]);

  const drawTracks = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Main track
    ctx.fillStyle = COLORS.timelineTrack;
    ctx.fillRect(0, 0, width, SPACING.timelineTrackHeight);

    // Overlay track
    ctx.fillRect(0, SPACING.timelineTrackHeight, width, SPACING.timelineTrackHeight);

    // Track borders
    ctx.strokeStyle = COLORS.border;
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, width, SPACING.timelineTrackHeight);
    ctx.strokeRect(0, SPACING.timelineTrackHeight, width, SPACING.timelineTrackHeight);
  };

  const drawClip = (ctx: CanvasRenderingContext2D, clip: any, zoom: number) => {
    const x = clip.startTime * zoom;
    const width = clip.duration * zoom;
    const y = clip.trackId === 'main' ? 0 : SPACING.timelineTrackHeight;
    const height = SPACING.timelineTrackHeight - 8; // 4px padding top/bottom

    // Clip background
    ctx.fillStyle = COLORS.timelineClip;
    ctx.fillRect(x, y + 4, width, height);

    // Clip border
    ctx.strokeStyle = COLORS.primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y + 4, width, height);
  };

  const drawPlayhead = (ctx: CanvasRenderingContext2D, playhead: number, zoom: number, height: number) => {
    const x = playhead * zoom;

    ctx.fillStyle = COLORS.playhead;
    ctx.fillRect(x, 0, 2, height);
  };

  return (
    <div className={styles.container}>
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
```

```css
/* src/components/Timeline/TimelineCanvas.module.css */
.container {
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.canvas {
  display: block;
  width: 100%;
  cursor: crosshair;
}
```

#### Subtask 2.2: Add Click-to-Scrub Functionality
- [ ] Add `onClick` handler to canvas
- [ ] Calculate click position → timeline time (accounting for zoom)
- [ ] Update playhead via `setPlayhead(time)`
- [ ] Test: Click on timeline updates playhead position

**Implementation:**
```typescript
const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
  const canvas = canvasRef.current;
  if (!canvas) return;

  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const time = x / zoom;

  useTimelineStore.getState().setPlayhead(time);
};

// Add to canvas element
<canvas ref={canvasRef} className={styles.canvas} onClick={handleCanvasClick} />
```

---

### **Task 3: Drag & Drop with Visual Feedback**
**Time:** 2-3 hours
**Reference:** Diagram #3 (Drag & Drop Flow), UX Enhancements Section 7.2

#### Subtask 3.1: Install @dnd-kit
- [ ] Run: `npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities`
- [ ] Create `src/components/Timeline/DraggableClip.tsx`
- [ ] **Styling:** Use `var(--color-timeline-clip)` for clip background
- [ ] **Styling:** Add 70% opacity for ghost preview during drag

**Implementation:**
```typescript
// src/components/Timeline/DraggableClip.tsx
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import styles from './DraggableClip.module.css';

interface DraggableClipProps {
  clip: TimelineClip;
  zoom: number;
}

export function DraggableClip({ clip, zoom }: DraggableClipProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: clip.id,
    data: { clip },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    left: clip.startTime * zoom,
    width: clip.duration * zoom,
    top: clip.trackId === 'main' ? 4 : SPACING.timelineTrackHeight + 4,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      className={styles.clip}
      style={style}
      {...listeners}
      {...attributes}
    >
      <span className={styles.clipLabel}>{clip.mediaId}</span>
    </div>
  );
}
```

```css
/* src/components/Timeline/DraggableClip.module.css */
.clip {
  position: absolute;
  height: 52px; /* 60px track - 8px padding */
  background-color: var(--color-timeline-clip);
  border: var(--border-width-thick) solid var(--color-primary);
  border-radius: var(--radius-sm);
  cursor: grab;
  transition: opacity var(--transition-fast) var(--easing-default);
}

.clip:active {
  cursor: grabbing;
}

.clipLabel {
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
  padding: var(--spacing-xs);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

#### Subtask 3.2: Add DndContext to TimelineEditor
- [ ] Create `src/components/Timeline/TimelineEditor.tsx`
- [ ] Wrap timeline in `<DndContext>`
- [ ] Implement `onDragEnd` handler to update clip position
- [ ] Add drop zone highlighting (blue border when dragging over valid track)
- [ ] Test: Drag clip from one position to another
- [ ] Test: Drag clip from main track to overlay track

**Implementation:**
```typescript
// src/components/Timeline/TimelineEditor.tsx
import { DndContext, DragOverlay } from '@dnd-kit/core';
import { useState } from 'react';
import { TimelineCanvas } from './TimelineCanvas';
import { DraggableClip } from './DraggableClip';
import { useTimelineStore } from '@/stores/timelineStore';

export function TimelineEditor() {
  const { clips, zoom } = useTimelineStore((state) => state.history.present);
  const moveClip = useTimelineStore((state) => state.moveClip);
  const [activeClip, setActiveClip] = useState<TimelineClip | null>(null);

  const handleDragStart = (event: any) => {
    setActiveClip(event.active.data.current.clip);
  };

  const handleDragEnd = (event: any) => {
    const { active, delta } = event;
    const clip = active.data.current.clip;

    const newStartTime = clip.startTime + delta.x / zoom;
    const newTrackId = delta.y > SPACING.timelineTrackHeight / 2 ? 'overlay' : 'main';

    moveClip(clip.id, newStartTime, newTrackId);
    setActiveClip(null);
  };

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <TimelineCanvas />

      <div style={{ position: 'relative' }}>
        {clips.map((clip) => (
          <DraggableClip key={clip.id} clip={clip} zoom={zoom} />
        ))}
      </div>

      <DragOverlay>
        {activeClip && (
          <div style={{ opacity: 0.7 }}>
            <DraggableClip clip={activeClip} zoom={zoom} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
```

---

### **Task 4: Timeline Minimap**
**Time:** 2-3 hours
**Reference:** UX Enhancements Section 7.3

#### Subtask 4.1: Create Minimap Component
- [ ] Create `src/components/Timeline/TimelineMinimap.tsx`
- [ ] Render small canvas (40px height, full width)
- [ ] Draw colored bars for all clips (blue = main, green = overlay)
- [ ] Draw white border showing visible region
- [ ] **Styling:** Use `var(--color-primary)` for main track clips
- [ ] **Styling:** Use `var(--color-success)` for overlay track clips
- [ ] **Styling:** Background = `var(--color-surface-secondary)`

**Implementation:**
```typescript
// src/components/Timeline/TimelineMinimap.tsx
import { useRef, useEffect } from 'react';
import { useTimelineStore } from '@/stores/timelineStore';
import { COLORS } from '@/constants/theme';
import styles from './TimelineMinimap.module.css';

export function TimelineMinimap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { clips, playhead, duration } = useTimelineStore((state) => state.history.present);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = 40;

    const scale = canvas.width / duration;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw clips
    clips.forEach((clip) => {
      const x = clip.startTime * scale;
      const width = clip.duration * scale;
      const y = clip.trackId === 'main' ? 0 : 20;

      ctx.fillStyle = clip.trackId === 'main' ? COLORS.primary : COLORS.success;
      ctx.fillRect(x, y, width, 20);
    });

    // Draw playhead
    const playheadX = playhead * scale;
    ctx.fillStyle = COLORS.playhead;
    ctx.fillRect(playheadX, 0, 2, 40);

  }, [clips, playhead, duration]);

  return <canvas ref={canvasRef} className={styles.minimap} />;
}
```

```css
/* src/components/Timeline/TimelineMinimap.module.css */
.minimap {
  width: 100%;
  height: 40px;
  background-color: var(--color-surface-secondary);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-sm);
  cursor: pointer;
}
```

#### Subtask 4.2: Add Click-to-Jump and Drag-to-Scroll
- [ ] Add `onClick` handler to jump playhead to clicked position
- [ ] Add drag handlers for scrolling timeline
- [ ] Test: Click on minimap updates playhead
- [ ] Test: Drag on minimap scrolls timeline

---

### **Task 5: Frame-by-Frame Stepping**
**Time:** 1 hour
**Reference:** UX Enhancements Section 7.4

#### Subtask 5.1: Add Frame Step Keyboard Shortcuts
- [ ] Add `←` / `→` shortcuts for previous/next frame
- [ ] Add `Shift + ←` / `→` for 1-second jumps
- [ ] Add `Cmd/Ctrl + ←` / `→` for clip boundary jumps
- [ ] Calculate frame duration based on video FPS (assume 30fps for now)
- [ ] Update playhead via `setPlayhead()`

**Implementation:**
```typescript
// In App.tsx or TimelineEditor.tsx
const FPS = 30;
const FRAME_DURATION = 1 / FPS; // ~0.033 seconds

const timelineShortcuts = [
  {
    key: 'ArrowLeft',
    description: 'Previous frame',
    handler: () => {
      const { playhead } = useTimelineStore.getState().history.present;
      useTimelineStore.getState().setPlayhead(Math.max(0, playhead - FRAME_DURATION));
    },
  },
  {
    key: 'ArrowRight',
    description: 'Next frame',
    handler: () => {
      const { playhead } = useTimelineStore.getState().history.present;
      useTimelineStore.getState().setPlayhead(playhead + FRAME_DURATION);
    },
  },
  {
    key: 'ArrowLeft',
    shift: true,
    description: 'Jump back 1 second',
    handler: () => {
      const { playhead } = useTimelineStore.getState().history.present;
      useTimelineStore.getState().setPlayhead(Math.max(0, playhead - 1));
    },
  },
  {
    key: 'ArrowRight',
    shift: true,
    description: 'Jump forward 1 second',
    handler: () => {
      const { playhead } = useTimelineStore.getState().history.present;
      useTimelineStore.getState().setPlayhead(playhead + 1);
    },
  },
];
```

#### Subtask 5.2: Add Frame Counter Display
- [ ] Create `src/components/Timeline/TimelineControls.tsx`
- [ ] Display current frame number: "Frame 420 / 1800"
- [ ] Display timecode: "00:00:14:05" (HH:MM:SS:FF)
- [ ] **Styling:** Use `var(--font-family-mono)` for timecode display
- [ ] **Styling:** Use `var(--color-text-secondary)` for label text

**Implementation:**
```typescript
// src/components/Timeline/TimelineControls.tsx
import { useTimelineStore } from '@/stores/timelineStore';
import styles from './TimelineControls.module.css';

const FPS = 30;

export function TimelineControls() {
  const { playhead, duration } = useTimelineStore((state) => state.history.present);

  const currentFrame = Math.floor(playhead * FPS);
  const totalFrames = Math.floor(duration * FPS);

  const formatTimecode = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const frames = Math.floor((seconds % 1) * FPS);

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.controls}>
      <span className={styles.frameCounter}>
        Frame {currentFrame} / {totalFrames}
      </span>
      <span className={styles.timecode}>{formatTimecode(playhead)}</span>
    </div>
  );
}
```

```css
/* src/components/Timeline/TimelineControls.module.css */
.controls {
  display: flex;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-sm);
}

.frameCounter,
.timecode {
  font-family: var(--font-family-mono);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}
```

---

### **Task 6: Timeline Zoom Controls**
**Time:** 1 hour
**Reference:** Timeline Editing PRD Section 2

#### Subtask 6.1: Add Zoom Controls
- [ ] Create zoom buttons: Zoom In (+), Zoom Out (-), Fit Timeline
- [ ] Add keyboard shortcuts: `+` (zoom in), `-` (zoom out), `Shift+Z` (fit)
- [ ] Update `zoom` in Zustand store
- [ ] Constrain zoom range (10-200 pixels per second)
- [ ] **Styling:** Use icon buttons pattern from design system

**Implementation:**
```typescript
// src/components/Timeline/ZoomControls.tsx
import { useTimelineStore } from '@/stores/timelineStore';
import styles from './ZoomControls.module.css';

export function ZoomControls() {
  const { zoom, duration } = useTimelineStore((state) => state.history.present);
  const setZoom = useTimelineStore((state) => state.setZoom);

  const zoomIn = () => setZoom(Math.min(200, zoom * 1.2));
  const zoomOut = () => setZoom(Math.max(10, zoom / 1.2));
  const fitTimeline = () => {
    const containerWidth = 1000; // Get from container ref
    const newZoom = containerWidth / duration;
    setZoom(newZoom);
  };

  return (
    <div className={styles.zoomControls}>
      <button onClick={zoomOut} className={styles.button}>−</button>
      <span className={styles.zoomLevel}>{Math.round(zoom)}px/s</span>
      <button onClick={zoomIn} className={styles.button}>+</button>
      <button onClick={fitTimeline} className={styles.fitButton}>Fit</button>
    </div>
  );
}
```

```css
/* src/components/Timeline/ZoomControls.module.css */
.zoomControls {
  display: flex;
  gap: var(--spacing-xs);
  align-items: center;
}

.button,
.fitButton {
  padding: var(--spacing-xs) var(--spacing-sm);
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-primary);
  font-size: var(--font-size-md);
  cursor: pointer;
  transition: background-color var(--transition-fast) var(--easing-default);
}

.button:hover,
.fitButton:hover {
  background-color: var(--color-surface-hover);
}

.zoomLevel {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  min-width: 60px;
  text-align: center;
}
```

---

## 🧪 Testing & Verification

### **Task 7: Run Tests**
**Time:** 30 minutes

- [ ] Run component tests: `npm test -- src/components/Timeline`
  - [ ] Verify: All timeline component tests passing
- [ ] Run store tests: `npm test -- src/stores/timelineStore`
  - [ ] Verify: Undo/redo tests passing
- [ ] Run all tests: `npm test`
  - [ ] **Expected Total:** All tests passing (no regressions from PR1)

### **Task 8: TypeScript Validation**
**Time:** 5 minutes

- [ ] Run TypeScript compiler: `npx tsc --noEmit`
- [ ] Verify: 0 errors

### **Task 9: Theme Validation**
**Time:** 10 minutes

- [ ] Verify NO hardcoded colors in timeline components
  - [ ] Run: `grep -r "#[0-9A-Fa-f]\{6\}" src/components/Timeline`
  - [ ] **Expected:** No matches (all colors use CSS variables)
- [ ] Verify NO magic number spacing
  - [ ] Check all Timeline CSS files use `var(--spacing-*)`
- [ ] Visual check: Timeline matches design system
  - [ ] Playhead is red (`--color-playhead`)
  - [ ] Clips use primary color (`--color-primary`)
  - [ ] Track height is 60px (`--spacing-timeline-track-height`)

### **Task 10: Manual Testing**
**Time:** 30 minutes

**Timeline State Management:**
- [ ] Add clip to timeline → Verify clip appears
- [ ] Undo add clip → Verify clip removed
- [ ] Redo → Verify clip restored
- [ ] Add 5 clips, undo 3 times, redo 2 times → Verify correct state

**Drag & Drop:**
- [ ] Drag clip on main track → Verify clip moves
- [ ] Drag clip from main to overlay track → Verify track change
- [ ] During drag, verify ghost preview at 70% opacity
- [ ] Release drag → Verify clip position updated in store

**Frame Stepping:**
- [ ] Press `→` → Verify playhead moves forward 1 frame (~0.033s)
- [ ] Press `←` → Verify playhead moves backward 1 frame
- [ ] Press `Shift + →` → Verify playhead jumps forward 1 second
- [ ] Press `Shift + ←` → Verify playhead jumps backward 1 second

**Zoom:**
- [ ] Press `+` → Verify timeline zooms in
- [ ] Press `-` → Verify timeline zooms out
- [ ] Press `Shift+Z` → Verify timeline fits to container

**Minimap:**
- [ ] Add 3 clips → Verify all clips appear in minimap
- [ ] Click on minimap → Verify playhead jumps to clicked position
- [ ] Move playhead → Verify minimap playhead updates

**Keyboard Shortcuts:**
- [ ] Press `Cmd/Ctrl+Z` → Verify undo works
- [ ] Press `Cmd/Ctrl+Shift+Z` → Verify redo works
- [ ] Press `?` → Verify shortcut legend shows all timeline shortcuts

---

## 📦 Deliverables Summary

**Files Created (18):**
```
✅ src/stores/timelineStore.ts
✅ src/components/Timeline/TimelineEditor.tsx
✅ src/components/Timeline/TimelineEditor.module.css
✅ src/components/Timeline/TimelineCanvas.tsx
✅ src/components/Timeline/TimelineCanvas.module.css
✅ src/components/Timeline/DraggableClip.tsx
✅ src/components/Timeline/DraggableClip.module.css
✅ src/components/Timeline/TimelineMinimap.tsx
✅ src/components/Timeline/TimelineMinimap.module.css
✅ src/components/Timeline/TimelineControls.tsx
✅ src/components/Timeline/TimelineControls.module.css
✅ src/components/Timeline/ZoomControls.tsx
✅ src/components/Timeline/ZoomControls.module.css
✅ src/__tests__/stores/timelineStore.test.ts
✅ src/__tests__/components/Timeline/TimelineEditor.test.tsx
✅ src/__tests__/components/Timeline/DraggableClip.test.tsx
✅ src/__tests__/components/Timeline/TimelineMinimap.test.tsx
✅ src/__tests__/components/Timeline/TimelineControls.test.tsx
```

**Files Modified (2):**
```
✅ src/App.tsx (register timeline keyboard shortcuts)
✅ src/styles/theme.css (add timeline-specific tokens if needed)
```

---

## ✅ Success Criteria Checklist

- [ ] All tests passing (timeline store + components)
- [ ] TypeScript: 0 errors
- [ ] **Theme compliance: All components use design tokens**
- [ ] **NO hardcoded colors, spacing, or font sizes**
- [ ] Undo/redo works for all timeline operations (add, remove, move, trim, split)
- [ ] Drag & drop shows ghost preview at 70% opacity
- [ ] Frame stepping works (←/→, Shift+←/→)
- [ ] Zoom controls work (+, -, Shift+Z)
- [ ] Minimap shows all clips and updates on changes
- [ ] Timeline renders at 60fps (no jank during interactions)
- [ ] No console errors or warnings

---

## 💾 Git Commit

**When ready to commit:**

```bash
git add .
git commit -m "feat(timeline): implement timeline editor with undo/redo and UX enhancements

- Multi-track timeline with main + overlay tracks
- Zustand store with undo/redo history (max 20 states)
- Canvas-based rendering for 60fps performance
- Drag & drop with @dnd-kit and ghost preview
- Timeline minimap showing all clips and playhead
- Frame-by-frame stepping (←/→, Shift+←/→)
- Zoom controls (+/-, Shift+Z to fit)
- Timecode display (HH:MM:SS:FF format)
- Keyboard shortcuts (Cmd/Ctrl+Z for undo, Cmd/Ctrl+Shift+Z for redo)
- All styling uses centralized design system tokens
- Tests: All passing

Closes #2"
```

---

## 🔗 Integration Context

**What this PR builds on (from previous PRs):**
- PR1: Keyboard shortcut system → Reused for timeline shortcuts (undo, redo, frame step)
- PR1: Zustand pattern → Extended with history middleware for undo/redo
- PR1: Auto-save → Timeline state included in project save

**What this PR enables (for future PRs):**
- PR3 (Playback): Timeline provides playhead position for video sync
- PR4 (Recording): Timeline receives new clips from recording
- PR5 (Export): Timeline state drives FFmpeg export configuration
- PR6 (Media Library): Drag clips from library to timeline

---

## 📚 Next Steps

After PR #2 is complete and merged:

**Move to PR #3: Playback**
- File: `docs/tasks/pr3_playback.md`
- Video playback with Video.js synced to timeline playhead
- Playback speed control (0.25x, 0.5x, 1x, 1.5x, 2x)
- Loop region for reviewing sections
- Estimated time: 3-4 hours
