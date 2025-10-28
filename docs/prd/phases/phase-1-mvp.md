# Phase 1: MVP Requirements

**Version:** 1.0
**Last Updated:** October 27, 2025
**Deadline:** Tuesday, October 28 at 10:59 PM CT
**Status:** Critical Path

---

## Overview

Phase 1 establishes the foundation of ClipForge with the minimum viable product. This is a hard gate - all items must be complete to pass the MVP checkpoint. The focus is on proving core functionality: import, timeline, preview, basic trim, and export.

**Core Objective:** Build a functional desktop video editor that can import a video, display it on a timeline, trim it, and export to MP4.

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Phase 2: Core Features](./phase-2-core-features.md)
- [Architecture](../technical/architecture.md)
- [Tech Stack](../technical/tech-stack.md)
- [Submission Requirements](../operations/submission-requirements.md)

---

## Critical Success Criteria

**This is a hard gate. ALL items must be complete to pass MVP checkpoint.**

| Feature | Acceptance Criteria | Priority |
|---------|-------------------|----------|
| **Desktop App Launch** | ✓ App launches without errors<br>✓ Electron or Tauri framework<br>✓ Native window opens<br>✓ App responds to user input | P0 |
| **Video Import** | ✓ Drag & drop MP4/MOV files<br>✓ File picker dialog works<br>✓ Files load without corruption<br>✓ Supported formats: MP4, MOV | P0 |
| **Timeline View** | ✓ Visual timeline component renders<br>✓ Imported clips appear on timeline<br>✓ Clips show duration and thumbnail<br>✓ Timeline is scrollable | P0 |
| **Video Preview Player** | ✓ HTML5 video player displays clips<br>✓ Play/pause functionality works<br>✓ Video loads and plays smoothly<br>✓ Audio plays synchronized with video | P0 |
| **Basic Trim** | ✓ Set in-point on clip<br>✓ Set out-point on clip<br>✓ Trimmed portion previews correctly<br>✓ Trim affects single clip | P0 |
| **Export to MP4** | ✓ Export button triggers encoding<br>✓ FFmpeg processes single clip<br>✓ Output MP4 file is valid<br>✓ Exported video plays in standard players | P0 |
| **Native App Package** | ✓ Built with electron-builder or Tauri CLI<br>✓ Packaged .app (macOS) or .exe (Windows)<br>✓ Runs outside dev environment<br>✓ No errors on cold launch | P0 |

---

## MVP Architecture Requirements

### Minimum Components

**Desktop Framework:**
- Electron or Tauri
- Native window management
- File system access

**Frontend:**
- React/Vue/Svelte/Vanilla JS
- Component-based architecture
- State management (lightweight)

**Media Processing:**
- FFmpeg integration (fluent-ffmpeg, @ffmpeg/ffmpeg, or Tauri commands)
- Single clip processing
- Basic trim and export

**Timeline UI:**
- Canvas-based or DOM-based with draggable clips
- Visual representation of clips
- Scrollable timeline view

**Video Player:**
- HTML5 `<video>` element or VideoJS
- Play/pause controls
- Synchronized audio

**File System Access:**
- Native APIs for import/export
- Drag & drop support
- File picker integration

### Technology Stack (Recommended)

```
Desktop:  Electron
Frontend: React
State:    Zustand
Media:    FFmpeg (fluent-ffmpeg)
Timeline: DOM-based (HTML/CSS)
Player:   HTML5 <video>
Build:    Vite
Package:  electron-builder
```

See [Tech Stack](../technical/tech-stack.md) for detailed rationale.

---

## User Stories

**As a content creator, I want to:**

1. Launch a desktop application so that I can work with native performance
2. Import video files via drag-and-drop or file picker so that I can start editing existing content
3. See my imported clips in a timeline view so that I can understand my project structure
4. Preview videos in a player so that I can review content before editing
5. Trim clips by setting in/out points so that I can remove unwanted sections
6. Export my edited video to MP4 so that I can share my content
7. Run a packaged native app so that I can use it like professional software

---

## Implementation Breakdown

### 1. Desktop App Launch (4 hours)

**Setup Tasks:**
- Initialize Electron project with React + Vite
- Configure electron-builder for packaging
- Create main process entry point
- Create renderer process with React
- Set up IPC communication bridge
- Configure hot reload for development

**Acceptance:**
- App window opens on launch
- No console errors
- React renders basic UI
- Can close/minimize/maximize window

**Resources:**
- [Electron Quick Start](https://www.electronjs.org/docs/latest/tutorial/quick-start)
- [Vite + Electron Template](https://github.com/electron-vite/electron-vite-vue)

---

### 2. Video Import (3 hours)

**Implementation:**
- Create file input component
- Implement drag & drop zone
- Add file picker dialog (Electron dialog API)
- Validate file types (MP4, MOV)
- Extract video metadata (duration, resolution)
- Store imported files in state

**Code Example:**
```javascript
// Drag & Drop Handler
const handleDrop = (e) => {
  e.preventDefault();
  const files = Array.from(e.dataTransfer.files);
  const videoFiles = files.filter(f =>
    f.type === 'video/mp4' || f.type === 'video/quicktime'
  );
  importVideos(videoFiles);
};

// File Picker
const handleFileSelect = async () => {
  const result = await window.electron.showOpenDialog({
    filters: [{ name: 'Videos', extensions: ['mp4', 'mov'] }],
    properties: ['openFile', 'multiSelections']
  });
  if (!result.canceled) {
    importVideos(result.filePaths);
  }
};
```

**Acceptance:**
- Drag & drop works for MP4/MOV
- File picker opens native dialog
- Only video files are accepted
- Files appear in media library

---

### 3. Timeline View (4 hours)

**Implementation:**
- Create timeline component with horizontal scrolling
- Display clips as visual blocks
- Show clip duration and thumbnail
- Implement basic scrolling
- Add time ruler

**Code Example:**
```javascript
const Timeline = ({ clips }) => {
  return (
    <div className="timeline-container">
      <div className="timeline-ruler">{/* Time markers */}</div>
      <div className="timeline-track">
        {clips.map(clip => (
          <TimelineClip
            key={clip.id}
            clip={clip}
            duration={clip.duration}
            thumbnail={clip.thumbnail}
          />
        ))}
      </div>
    </div>
  );
};
```

**Acceptance:**
- Timeline renders horizontally
- Clips show duration
- Clips display thumbnail
- Timeline scrolls for long content

---

### 4. Video Preview Player (3 hours)

**Implementation:**
- Create video player component using HTML5 `<video>`
- Add play/pause button
- Connect to selected clip
- Implement spacebar play/pause
- Show current time and duration

**Code Example:**
```javascript
const VideoPlayer = ({ currentClip }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlayback = () => {
    if (videoRef.current) {
      isPlaying ? videoRef.current.pause() : videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="player-container">
      <video
        ref={videoRef}
        src={currentClip?.filePath}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <button onClick={togglePlayback}>
        {isPlaying ? 'Pause' : 'Play'}
      </button>
    </div>
  );
};
```

**Acceptance:**
- Video loads and plays
- Audio is synchronized
- Play/pause button works
- Spacebar toggles playback

---

### 5. Basic Trim (4 hours)

**Implementation:**
- Add in-point/out-point markers to timeline
- Create trim handles UI
- Update clip state with trim points
- Preview trimmed section in player

**Code Example:**
```javascript
const TrimControls = ({ clip, onTrim }) => {
  const [inPoint, setInPoint] = useState(0);
  const [outPoint, setOutPoint] = useState(clip.duration);

  const handleSetIn = () => {
    const currentTime = videoRef.current.currentTime;
    setInPoint(currentTime);
    onTrim(clip.id, currentTime, outPoint);
  };

  const handleSetOut = () => {
    const currentTime = videoRef.current.currentTime;
    setOutPoint(currentTime);
    onTrim(clip.id, inPoint, currentTime);
  };

  return (
    <div className="trim-controls">
      <button onClick={handleSetIn}>Set In Point</button>
      <button onClick={handleSetOut}>Set Out Point</button>
      <span>Duration: {(outPoint - inPoint).toFixed(2)}s</span>
    </div>
  );
};
```

**Acceptance:**
- Can set in-point at current playhead
- Can set out-point at current playhead
- Preview shows only trimmed section
- Duration updates correctly

---

### 6. Export to MP4 (5 hours)

**Implementation:**
- Set up FFmpeg in main process
- Create export dialog
- Implement FFmpeg export pipeline
- Show progress indicator
- Save file using native save dialog

**Code Example:**
```javascript
// Main process (IPC handler)
ipcMain.handle('export-video', async (event, clip, outputPath) => {
  return new Promise((resolve, reject) => {
    ffmpeg(clip.filePath)
      .setStartTime(clip.inPoint || 0)
      .setDuration((clip.outPoint || clip.duration) - (clip.inPoint || 0))
      .output(outputPath)
      .on('progress', (progress) => {
        event.sender.send('export-progress', progress.percent);
      })
      .on('end', () => resolve({ success: true }))
      .on('error', (err) => reject(err))
      .run();
  });
});
```

**Acceptance:**
- Export button triggers FFmpeg
- Progress bar shows completion
- Exported MP4 is valid
- File plays in VLC/QuickTime
- Trim is applied correctly

---

### 7. Native App Package (3 hours)

**Implementation:**
- Configure electron-builder
- Set up build scripts
- Test packaging process
- Verify packaged app runs
- Fix any packaging issues

**package.json:**
```json
{
  "scripts": {
    "build": "vite build",
    "package": "electron-builder build",
    "package:mac": "electron-builder build --mac",
    "package:win": "electron-builder build --win"
  },
  "build": {
    "appId": "com.clipforge.app",
    "productName": "ClipForge",
    "mac": {
      "category": "public.app-category.video",
      "target": "dmg"
    },
    "win": {
      "target": "nsis"
    }
  }
}
```

**Acceptance:**
- `npm run package:mac` creates .dmg
- `npm run package:win` creates .exe
- Packaged app launches
- All features work in packaged app
- FFmpeg is bundled correctly

---

## MVP Out of Scope

**The following features are NOT required for MVP:**

- ❌ Screen/webcam recording
- ❌ Multiple clip sequencing
- ❌ Clip splitting
- ❌ Multiple tracks
- ❌ Effects, transitions, text overlays
- ❌ Cloud upload
- ❌ Advanced timeline features (zoom, snap)
- ❌ Audio controls (volume, fade)
- ❌ Keyboard shortcuts
- ❌ Undo/redo

**Rationale:** Focus on proving core workflow first. These features are in Phase 2.

---

## Testing Checklist

### Functional Testing

- [ ] App launches without errors
- [ ] Drag & drop MP4 file imports successfully
- [ ] File picker imports MOV file successfully
- [ ] Timeline displays imported clip with thumbnail
- [ ] Player loads and plays clip
- [ ] Audio plays synchronized with video
- [ ] Trim: Set in-point, verify preview updates
- [ ] Trim: Set out-point, verify preview updates
- [ ] Export trimmed clip to MP4
- [ ] Exported video plays in VLC/QuickTime
- [ ] Exported video has correct duration (trimmed)

### Packaging Testing

- [ ] Packaged app runs outside dev environment
- [ ] Packaged app works on cold start
- [ ] FFmpeg commands work in packaged app
- [ ] File dialogs work in packaged app
- [ ] Import/export works in packaged app

### Edge Cases

- [ ] Import very large file (> 500MB)
- [ ] Import very short clip (< 1 second)
- [ ] Set in-point at 0
- [ ] Set out-point at end of clip
- [ ] Export without setting trim points
- [ ] Cancel export mid-process

---

## Risk Mitigation

### High-Risk Items

| Risk | Impact | Mitigation |
|------|--------|------------|
| **FFmpeg fails to encode** | Cannot export (blocker) | Test export early (Day 1 evening). Have sample videos ready. Test FFmpeg installation. |
| **Packaging fails** | Cannot submit | Test packaging daily. Don't wait until deadline. Keep electron-builder config simple. |
| **File paths break in packaged app** | Import/export broken | Use proper path resolution. Test with packaged app early. |
| **Video playback issues** | Poor UX | Use standard HTML5 video. Test with multiple formats. Have fallback for unsupported codecs. |

### Mitigation Strategies

1. **Test export on Day 1 evening** - Don't wait until Day 2
2. **Package app by end of Day 1** - Catch issues early
3. **Use proven libraries** - fluent-ffmpeg, standard React patterns
4. **Keep it simple** - Resist feature creep
5. **Have sample videos ready** - Different formats, sizes, durations

---

## Timeline

### Day 1: Monday, October 27 (Setup & Foundation)

**Morning (9 AM - 12 PM):**
- Set up Electron + React + Vite project (2 hours)
- Configure electron-builder (1 hour)
- Install dependencies (fluent-ffmpeg, Zustand)

**Afternoon (1 PM - 5 PM):**
- Implement video import (3 hours)
- Build basic timeline UI (1 hour)

**Evening (6 PM - 10 PM):**
- Implement video preview player (3 hours)
- Test import → timeline → player flow (1 hour)

**Day 1 Checkpoint:**
- ✓ App launches
- ✓ Can import videos
- ✓ Timeline shows clips
- ✓ Player shows selected clip

---

### Day 2: Tuesday, October 28 (MVP DEADLINE)

**Morning (9 AM - 12 PM):**
- Implement trim functionality (3 hours)

**Afternoon (1 PM - 5 PM):**
- Implement FFmpeg export pipeline (4 hours)
- Test export thoroughly

**Evening (6 PM - 9 PM):**
- Package app with electron-builder (2 hours)
- Test packaged app (1 hour)

**Final Push (9 PM - 10:59 PM):**
- Final bug fixes
- Submit MVP checkpoint
- Document known issues

**MVP DEADLINE: 10:59 PM CT**

---

## Success Metrics

### Must-Have (MVP Pass)
- ✅ All 7 critical features complete
- ✅ Packaged app launches and runs
- ✅ Can import, trim, and export single video
- ✅ Submitted by 10:59 PM CT on Tuesday

### Quality Indicators
- No crashes during normal workflow
- Export completes in reasonable time
- UI is responsive (no freezing)
- Packaged app size < 300MB

---

## Dependencies

**External:**
- FFmpeg binary (must be installed or bundled)
- Node.js 18+ and npm
- macOS or Windows development machine

**Internal:**
- None (this is Phase 1 - no prior phases)

**Blocks:**
- Phase 2 cannot start until MVP is complete and submitted

---

## Known Limitations (MVP)

1. **Single clip only** - Cannot sequence multiple clips
2. **No advanced editing** - No split, copy, paste
3. **No effects** - No transitions, filters, text
4. **No recording** - Import only
5. **Basic UI** - Minimal polish
6. **No undo/redo** - Single action path
7. **No project save** - Session-based only

**These limitations are intentional for MVP scope.**

---

## Next Steps

After MVP submission:
1. Wait for MVP approval/feedback
2. Begin [Phase 2: Core Features](./phase-2-core-features.md)
3. Add recording, multi-clip editing, and advanced timeline features

---

**Related Documentation:**
- [User Stories](../reference/user-stories.md) - Detailed user stories for MVP
- [Architecture](../technical/architecture.md) - System architecture overview
- [FFmpeg Integration](../technical/ffmpeg-integration.md) - Media processing details
- [Development Workflow](../operations/development-workflow.md) - Setup and build process
