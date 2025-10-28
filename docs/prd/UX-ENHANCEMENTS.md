# ClipForge - UX Enhancements

**Version:** 1.0
**Last Updated:** October 27, 2025

---

## Overview

This document consolidates all UX enhancements across ClipForge features. These enhancements transform ClipForge from a functional video editor into a **professional, delightful user experience** that competes with premium software.

**Key Principle:** Small UX improvements compound into massive perceived quality gains. The enhancements below add ~6-8 hours to development but provide **10x perceived quality improvement**.

---

## Priority Framework

### ⭐ **Must-Have (Phase 2 - Include in 7 PRs)**
Critical for professional feel and user confidence:
1. **Undo/Redo** - Users won't trust the app without it
2. **Keyboard shortcuts** - Essential for speed
3. **Visual feedback during drag** - Modern UX expectation
4. **Auto-save** - Protect user work
5. **Frame stepping** - Professional precision

### 🎯 **Should-Have (Phase 2 - Add if time allows)**
High value, relatively easy wins:
6. **Playback speed control** - Easy implementation, high value
7. **Export presets** - Saves time, prevents errors
8. **Timeline minimap** - Great for complex projects
9. **Recording countdown** - Prevents errors
10. **Grid/List toggle** - Flexible workflows

### 💎 **Nice-to-Have (Phase 3 - Stretch Goals)**
Power user features:
11. **Loop region** - Audio-focused editing
12. **Export queue** - Advanced workflow
13. **Waveform preview** - Audio-specific
14. **Custom shortcuts** - Power user customization

---

## Enhancement Details by Feature

### 1. Timeline Editing Enhancements

#### **A. Undo/Redo System** ⭐ Must-Have
**Time:** 2-3 hours | **Value:** Critical

**What:** Complete undo/redo stack for all timeline operations
**Why:** Users fear irreversible mistakes - this builds confidence

**Features:**
- Cmd/Ctrl+Z (undo), Cmd/Ctrl+Shift+Z (redo)
- Supports: add, delete, move, trim, split
- History: Last 20 actions
- Visual indicator: "Undo: Delete Clip 3"

**Implementation Note:**
```typescript
// Store state snapshots in Zustand
history: {
  past: TimelineState[],    // Last 20 states
  present: TimelineState,    // Current state
  future: TimelineState[],   // Redo stack
}
```

---

#### **B. Visual Drag Feedback** ⭐ Must-Have
**Time:** 1-2 hours | **Value:** High

**What:** Real-time visual feedback during drag operations
**Why:** Users see results before committing actions

**Features:**
- Ghost preview of clip (70% opacity)
- Drop zone highlighted (blue border/background)
- Snap lines when near clip edges (dashed yellow)
- Invalid drop zones show red

**Implementation Note:**
- Use @dnd-kit's `DragOverlay` for ghost
- CSS transforms for smooth 60fps animations

---

#### **C. Timeline Minimap** 🎯 Should-Have
**Time:** 2-3 hours | **Value:** Medium-High

**What:** Small overview of entire timeline showing visible region
**Why:** Maintain spatial awareness in complex projects

**Features:**
- Colored bars for all clips (blue = main, green = overlay)
- White border shows visible region
- Click to jump, drag to scroll
- 40px height, full width

**Implementation Note:**
- Canvas rendering for performance
- Update on clip changes via useEffect

---

#### **D. Frame-by-Frame Stepping** ⭐ Must-Have
**Time:** 1 hour | **Value:** High

**What:** Keyboard shortcuts for frame-accurate navigation
**Why:** Professional editors need precision

**Features:**
- `←` / `→`: Previous/next frame
- `Shift + ←` / `→`: Jump 1 second
- `Cmd/Ctrl + ←` / `→`: Jump to clip boundaries
- Frame counter: "Frame 420 / 1800"
- Timecode: "00:00:14:05" (HH:MM:SS:FF)

**Implementation Note:**
```typescript
// Frame duration = 1 / fps
video.currentTime += (1 / 30); // Next frame at 30fps
```

---

#### **E. Keyboard Shortcuts System** ⭐ Must-Have
**Time:** 2 hours | **Value:** Critical

**What:** Professional keyboard shortcuts for all operations
**Why:** Speed, muscle memory, professional feel

**Complete Shortcut List:**
- **Playback:** Space (play/pause), ←/→ (frame step), S (stop)
- **Editing:** B (split), Delete (remove), Cmd/Z (undo)
- **Timeline:** +/- (zoom), Shift+Z (fit), N (toggle snap)
- **Project:** Cmd/S (save), Cmd/E (export)
- **Help:** ? (show shortcuts legend)

**Implementation Note:**
- Global keyboard event handlers
- Modal showing all shortcuts (press ?)
- Context-aware (don't trigger in text inputs)

---

### 2. Playback & Preview Enhancements

#### **A. Playback Speed Control** 🎯 Should-Have
**Time:** 30 minutes | **Value:** High

**What:** Adjust playback speed for efficient review
**Why:** Common workflow for reviewing footage

**Features:**
- Speed options: 0.25x, 0.5x, 1x, 1.5x, 2x
- Keyboard: `<` (slower), `>` (faster)
- Visual indicator: "Playing at 0.5x"
- Maintain audio pitch (optional)

**Implementation Note:**
```typescript
video.playbackRate = speed; // Video.js native support
```

---

#### **B. Loop Region** 🎯 Should-Have
**Time:** 1-2 hours | **Value:** Medium

**What:** Set region on timeline to loop playback
**Why:** Review problematic sections repeatedly

**Features:**
- Drag to set loop region
- Auto-loop when playback reaches end
- Keyboard: L to toggle loop
- Visual indicator on timeline

**Implementation Note:**
```typescript
// On playback end
if (isLooping && currentTime >= loopEnd) {
  video.currentTime = loopStart;
  video.play();
}
```

---

### 3. Recording Enhancements

#### **A. Recording Countdown** ⭐ Must-Have
**Time:** 30 minutes | **Value:** High

**What:** 3-2-1 countdown before recording starts
**Why:** Prevents "oops, recording started" mistakes

**Features:**
- Visual countdown: "Recording starts in 3... 2... 1..."
- Audio beep (optional)
- Cancel before countdown ends
- Skip countdown option (for quick recording)

**Implementation Note:**
```typescript
const countdown = async () => {
  for (let i = 3; i > 0; i--) {
    setCountdownNumber(i);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  startRecording();
};
```

---

#### **B. System Tray Indicator** ⭐ Must-Have
**Time:** 1 hour | **Value:** Medium

**What:** Red dot in menu bar/system tray during recording
**Why:** Users forget they're recording

**Features:**
- macOS: Red dot in menu bar
- Windows: Icon in system tray
- Floating mini-window showing time + file size
- Hotkey to stop: Cmd/Ctrl+Shift+R

**Implementation Note:**
```typescript
// Electron Main Process
const { Tray } = require('electron');
const tray = new Tray('path/to/recording-icon-red.png');
```

---

#### **C. Post-Recording Quick Actions** 🎯 Should-Have
**Time:** 30 minutes | **Value:** Medium

**What:** Toast with actions after recording completes
**Why:** Smooth workflow from record → edit

**Features:**
- Toast: "Recording saved! Add to timeline?"
- Actions: [Add to Timeline] [Save & Exit] [Discard]
- Auto-add option (preference)
- Show in Finder/Explorer

**Implementation Note:**
```typescript
showToast({
  message: "Recording saved!",
  actions: [
    { label: "Add to Timeline", onClick: () => addClipToTimeline(filePath) },
    { label: "Show in Finder", onClick: () => shell.showItemInFolder(filePath) },
  ],
});
```

---

### 4. Export Enhancements

#### **A. Smart Export Presets** ⭐ Must-Have
**Time:** 2 hours | **Value:** High

**What:** Platform-specific export presets
**Why:** No guessing optimal settings per platform

**Presets:**
- **YouTube:** 1080p, H.264, 8 Mbps, 16:9
- **Instagram Feed:** 1080x1080, square, H.264, 5 Mbps
- **Instagram Story:** 1080x1920, vertical, H.264, 5 Mbps
- **TikTok:** 1080x1920, vertical, H.264, max 60s
- **Twitter:** 720p, H.264, max 2:20

**Implementation Note:**
```typescript
const EXPORT_PRESETS = {
  youtube: {
    name: "YouTube (1080p)",
    width: 1920,
    height: 1080,
    bitrate: "8M",
    codec: "libx264",
    format: "mp4",
  },
  // ...
};
```

---

#### **B. Export Preview & Validation** 🎯 Should-Have
**Time:** 1 hour | **Value:** Medium

**What:** Preview and validate before exporting
**Why:** Catch issues before waiting for export

**Features:**
- Preview first/last 5 seconds
- Validation warnings: "Audio track is empty"
- File size estimate: "~500MB at 1080p"
- Time estimate: "~3 minutes on your hardware"

**Implementation Note:**
```typescript
// Quick preview render
const previewClip = await ffmpeg.run(
  '-i', inputPath,
  '-t', '5', // First 5 seconds
  '-vf', 'scale=640:360', // Lower res preview
  'preview.mp4'
);
```

---

#### **C. Detailed Progress Feedback** 🎯 Should-Have
**Time:** 1 hour | **Value:** Medium

**What:** Show detailed export progress, not just %
**Why:** Transparency, troubleshoot slow exports

**Features:**
- Current frame render preview (live thumbnail)
- FPS indicator: "Encoding at 45fps"
- Time remaining: "2 minutes left"
- Hardware status: "Using VideoToolbox acceleration"
- Current/total frames: "Frame 1200 / 3600"

**Implementation Note:**
```typescript
// FFmpeg progress event
ffmpeg.on('progress', (progress) => {
  const { percent, currentFps, targetSize, timemark } = progress;
  updateProgress({
    percent,
    fps: currentFps,
    estimate: calculateTimeRemaining(percent),
    status: `Frame ${currentFrame} / ${totalFrames}`,
  });
});
```

---

### 5. Media Management Enhancements

#### **A. Grid vs List Toggle** 🎯 Should-Have
**Time:** 1 hour | **Value:** Medium

**What:** Switch between grid (visual) and list (detailed) views
**Why:** Different tasks need different views

**Features:**
- Grid view: Large thumbnails, visual browsing
- List view: Sortable table with metadata
- Keyboard: Cmd/Ctrl+1 (grid), Cmd/Ctrl+2 (list)
- Remember preference per user

**Implementation Note:**
```typescript
const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

// Persist to localStorage
useEffect(() => {
  localStorage.setItem('mediaViewMode', viewMode);
}, [viewMode]);
```

---

#### **B. Batch Import Progress** 🎯 Should-Have
**Time:** 1 hour | **Value:** Medium

**What:** Visual progress for multi-file imports
**Why:** Importing 20 files one-by-one is tedious

**Features:**
- Multi-select in file picker
- Progress: "Importing 5 / 20..."
- Show thumbnail during import
- Reject invalid files with clear error
- Cancel import

**Implementation Note:**
```typescript
const importFiles = async (files: File[]) => {
  for (let i = 0; i < files.length; i++) {
    setProgress({ current: i + 1, total: files.length });
    try {
      await importSingleFile(files[i]);
    } catch (error) {
      showError(`Failed to import ${files[i].name}: ${error.message}`);
    }
  }
};
```

---

#### **C. Media Inspector Hover Card** 🎯 Should-Have
**Time:** 1 hour | **Value:** Low-Medium

**What:** Detailed file info on hover
**Why:** Make informed editing decisions

**Features:**
- Hover card showing: resolution, FPS, codec, bitrate, size
- Waveform preview for audio clips
- Quick actions: Delete, Rename, Show in Finder

**Implementation Note:**
```typescript
// Extract metadata with FFmpeg probe
const metadata = await ffprobe(filePath);
return {
  resolution: `${metadata.width}x${metadata.height}`,
  fps: metadata.fps,
  codec: metadata.codec_name,
  bitrate: `${(metadata.bit_rate / 1000000).toFixed(1)} Mbps`,
  duration: formatDuration(metadata.duration),
};
```

---

### 6. System-Wide Enhancements

#### **A. Auto-Save** ⭐ Must-Have
**Time:** 2 hours | **Value:** Critical

**What:** Automatically save project state every 30 seconds
**Why:** Losing work is devastating

**Features:**
- Auto-save every 30 seconds
- Visual indicator: "Last saved: 2 minutes ago"
- Crash recovery: "Restore unsaved project?"
- Manual save: Cmd/Ctrl+S

**Implementation Note:**
```typescript
// Auto-save timer
useEffect(() => {
  const interval = setInterval(() => {
    saveProject(getCurrentState());
    setLastSaved(new Date());
  }, 30000); // 30 seconds

  return () => clearInterval(interval);
}, []);

// Crash recovery
useEffect(() => {
  const recovered = loadRecoveryState();
  if (recovered) {
    showDialog({
      title: "Unsaved Project Found",
      message: "ClipForge found an unsaved project. Restore it?",
      actions: [
        { label: "Restore", onClick: () => restoreState(recovered) },
        { label: "Discard", onClick: () => clearRecoveryState() },
      ],
    });
  }
}, []);
```

---

#### **B. Dark Mode** 🎯 Should-Have
**Time:** 1 hour | **Value:** Medium

**What:** Dark color scheme for long editing sessions
**Why:** Reduce eye strain

**Features:**
- Toggle: Cmd/Ctrl+Shift+D
- Auto-follow system preference
- Smooth transition animation
- Separate themes in design system

**Implementation Note:**
```typescript
// Already set up in design system!
// Just need CSS variable overrides:

[data-theme="dark"] {
  --color-background: #000000;
  --color-surface: #1C1C1E;
  --color-text-primary: #FFFFFF;
  /* ... override all tokens */
}
```

---

#### **C. Tooltip System** ⭐ Must-Have
**Time:** 2 hours | **Value:** Medium

**What:** Contextual tooltips with keyboard shortcuts
**Why:** Lower learning curve for new users

**Features:**
- Hover tooltips: "Play/Pause (Space)"
- Empty state guidance: "Drag video files here"
- First-run tutorial highlighting key features
- Help menu with video tutorials

**Implementation Note:**
```typescript
const Tooltip = ({ children, text, shortcut }) => {
  return (
    <div className={styles.tooltipWrapper}>
      {children}
      <div className={styles.tooltip}>
        <span>{text}</span>
        {shortcut && <kbd>{shortcut}</kbd>}
      </div>
    </div>
  );
};

// Usage
<Tooltip text="Play/Pause" shortcut="Space">
  <button onClick={togglePlay}>▶</button>
</Tooltip>
```

---

## Implementation Timeline

### **Phase 2 (Core Features) - Include These:**

**PR1 (Foundation Setup):** ~2 hours added
- ✅ Auto-save foundation
- ✅ Keyboard shortcut system
- ✅ Tooltip system

**PR2 (Timeline Editor):** ~6 hours added
- ✅ Undo/Redo (2-3 hours)
- ✅ Visual drag feedback (1-2 hours)
- ✅ Frame stepping (1 hour)
- ✅ Keyboard shortcuts (2 hours)

**PR3 (Playback):** ~1 hour added
- ✅ Playback speed control (30 min)
- ✅ Loop region (1-2 hours) - optional if time

**PR4 (Recording):** ~2 hours added
- ✅ Recording countdown (30 min)
- ✅ System tray indicator (1 hour)
- ✅ Quick actions (30 min)

**PR5 (Export):** ~3 hours added
- ✅ Export presets (2 hours)
- ✅ Detailed progress (1 hour)

**PR6 (Media Library):** ~2 hours added
- ✅ Grid/List toggle (1 hour)
- ✅ Batch import progress (1 hour)

**PR7 (Polish):** ~1 hour added
- ✅ Dark mode toggle (1 hour)
- ✅ Help menu integration

**Total Added Time:** ~17 hours (across all PRs)
**Total Perceived Quality Gain:** 10x improvement

---

## Metrics for Success

### **User Confidence**
- [ ] Users feel safe experimenting (undo/redo works)
- [ ] Users trust auto-save (no work lost)
- [ ] Users understand shortcuts (tooltip system)

### **Professional Feel**
- [ ] Frame-accurate editing (frame stepping)
- [ ] Keyboard-driven workflow (shortcuts)
- [ ] Platform-specific exports (presets)

### **Delight Moments**
- [ ] Smooth drag feedback (ghost preview)
- [ ] Countdown prevents errors (recording)
- [ ] Timeline minimap (spatial awareness)

---

## Related Documentation

- [Timeline Editing PRD](./features/timeline-editing.md) - Updated with enhancements
- [Design System](./technical/design-system.md) - Theme for all UI
- [MASTER-PRD](./MASTER-PRD.md) - Overall project scope

---

**Last Updated:** October 27, 2025
**Maintainer:** ClipForge Team
