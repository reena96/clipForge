# Architecture

**Version:** 2.0
**Last Updated:** October 27, 2025

---

## Overview

ClipForge follows a modern desktop application architecture using **Electron 28.x** with a React frontend. This document outlines the system design, component organization, and platform-specific considerations.

**Architecture Pattern:** Main Process (Node.js) + Renderer Process (Chromium/React) with IPC communication

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Tech Stack](./tech-stack.md)
- [FFmpeg Integration](./ffmpeg-integration.md)
- [IPC Communication](./ipc-communication.md)

---

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────┐
│                    ClipForge Desktop App                 │
│                     (Electron 28.x)                      │
└─────────────┬────────────────────────┬───────────────────┘
              │                        │
      ┌───────▼────────┐      ┌────────▼─────────┐
      │  Main Process   │      │ Renderer Process  │
      │   (Node.js)     │◄────►│  (Chromium)       │
      │                 │ IPC  │   React 18        │
      └────────┬────────┘      └────────┬──────────┘
               │                        │
      ┌────────▼────────┐      ┌────────▼──────────┐
      │  System APIs    │      │  UI Components     │
      │  - FFmpeg       │      │  - Timeline        │
      │  - File System  │      │  - Player          │
      │  - Dialogs      │      │  - MediaLibrary    │
      │  - Recording    │      │  - Export UI       │
      └─────────────────┘      └────────────────────┘
```

**Key Principle:** Separation of concerns
- **Main Process:** Heavy operations, system APIs, FFmpeg processing
- **Renderer Process:** UI rendering, user interactions, React state
- **IPC:** Communication bridge between main and renderer

---

## Architecture Layers

### 1. Main Process (Node.js)

**Responsibility:** System-level operations, FFmpeg processing, IPC handlers

**Technology:** Node.js + Electron Main APIs

**Key Modules:**
```
electron/
├── main.js                  # Entry point, window management
├── ipc/
│   ├── video.js             # Video processing IPC handlers
│   ├── file.js              # File system IPC handlers
│   └── recording.js         # Recording IPC handlers
├── ffmpeg/
│   ├── export.js            # Video export logic
│   ├── metadata.js          # Extract video metadata
│   └── thumbnail.js         # Generate thumbnails
└── utils/
    ├── paths.js             # Path helpers
    └── logger.js            # Logging utility
```

**Main Process Responsibilities:**
- Create and manage application windows
- Handle FFmpeg video processing (export, metadata, thumbnails)
- File system operations (read, write, import, export)
- Native dialogs (file picker, save dialog)
- Screen recording APIs
- IPC request handling

---

### 2. Renderer Process (Chromium + React)

**Responsibility:** User interface, state management, user interactions

**Technology:** React 18.x + Zustand + CSS Modules

**Component Structure:**
```
src/
├── components/
│   ├── Timeline/
│   │   ├── Timeline.jsx
│   │   ├── Timeline.module.css
│   │   ├── Clip.jsx
│   │   ├── Playhead.jsx
│   │   └── TimelineTrack.jsx
│   ├── Player/
│   │   ├── VideoPlayer.jsx
│   │   ├── Controls.jsx
│   │   └── Player.module.css
│   ├── MediaLibrary/
│   │   ├── MediaLibrary.jsx
│   │   ├── MediaItem.jsx
│   │   └── MediaLibrary.module.css
│   ├── Export/
│   │   ├── ExportDialog.jsx
│   │   └── ExportProgress.jsx
│   └── Recording/
│       ├── RecordButton.jsx
│       └── RecordingPreview.jsx
├── stores/
│   ├── timelineStore.js     # Timeline state (Zustand)
│   ├── mediaStore.js        # Media library state
│   ├── playerStore.js       # Player state
│   ├── exportStore.js       # Export state
│   └── recordingStore.js    # Recording state
├── services/
│   ├── ipc.js               # IPC communication wrapper
│   ├── video.js             # Video service (calls IPC)
│   └── file.js              # File service (calls IPC)
└── App.jsx                  # Root component
```

**Renderer Responsibilities:**
- Render UI components
- Handle user interactions
- Manage application state (Zustand)
- Communicate with main process via IPC
- Display video previews

---

### 3. IPC Communication Layer

**Pattern:** Request-Response + Event Streaming

**Main → Renderer Events:**
```javascript
// Main process sends progress updates
mainWindow.webContents.send('export-progress', { percent: 50 });

// Renderer listens
ipcRenderer.on('export-progress', (event, data) => {
  updateProgress(data.percent);
});
```

**Renderer → Main Requests:**
```javascript
// Renderer invokes main process
const result = await ipcRenderer.invoke('export-video', { clips, outputPath });

// Main handles request
ipcMain.handle('export-video', async (event, { clips, outputPath }) => {
  return await exportVideo(clips, outputPath);
});
```

**IPC Handlers (Main Process):**
```javascript
// electron/ipc/video.js
const { ipcMain } = require('electron');
const { exportVideo, getMetadata } = require('../ffmpeg');

ipcMain.handle('export-video', async (event, { clips, outputPath, resolution }) => {
  try {
    await exportVideo(clips, outputPath, resolution);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-video-metadata', async (event, { filePath }) => {
  return await getMetadata(filePath);
});
```

---

## Platform-Specific Architecture

### macOS (Primary Platform)

**Rendering Engine:** Chromium (bundled with Electron)

**Platform Specifics:**
- Native `.app` bundle structure
- `.dmg` installer via electron-builder
- Code signing with Apple Developer ID (optional)
- Notarization for Gatekeeper (optional)

**File System:**
- Use macOS-native file dialogs (Electron dialog API)
- Store temp files in `~/Library/Application Support/ClipForge/`
- Respect macOS file permissions

**Recording:**
- Screen capture via `navigator.mediaDevices.getDisplayMedia()`
- Webcam via `navigator.mediaDevices.getUserMedia()`
- Microphone via `getUserMedia({ audio: true })`

**FFmpeg:**
- Bundle FFmpeg binary in `ClipForge.app/Contents/Resources/ffmpeg`
- `fluent-ffmpeg` auto-detects bundled FFmpeg

---

### Windows (Stretch Goal)

**Rendering Engine:** Chromium (same as macOS)

**Platform Specifics:**
- `.exe` installer or `.msi` via electron-builder
- Optional code signing with Authenticode

**File System:**
- Use Windows-native file dialogs
- Store temp files in `%APPDATA%\ClipForge\`

**Recording:**
- Screen capture via `getDisplayMedia()` (works same as macOS)
- Webcam/mic via `getUserMedia()`

**FFmpeg:**
- Bundle `ffmpeg.exe` in installation directory
- `fluent-ffmpeg` auto-detects bundled FFmpeg

**Cross-Platform Consistency:**
- **Same Chromium engine** on macOS and Windows = identical behavior
- **Same FFmpeg binary** (compiled for each platform)
- **Same React codebase** = no platform-specific UI code needed

---

## Data Flow Architecture

### Import Video Flow

```
User selects file
      ↓
Renderer: ipcRenderer.invoke('import-video', { filePath })
      ↓
Main Process: Receive request
      ↓
FFmpeg: Extract metadata (duration, resolution, codec)
      ↓
FFmpeg: Generate thumbnail (frame at t=0)
      ↓
Main Process: Return VideoInfo { metadata, thumbnail }
      ↓
Renderer: Add to mediaStore (Zustand)
      ↓
UI: Display in Media Library
```

### Export Video Flow

```
User clicks "Export"
      ↓
Renderer: Collect timeline state from timelineStore
      ↓
Renderer: Show export dialog (resolution, filename)
      ↓
User confirms export
      ↓
Renderer: ipcRenderer.invoke('export-video', { clips, outputPath, resolution })
      ↓
Main Process: Receive clips array
      ↓
FFmpeg (fluent-ffmpeg): Build filter_complex for concatenation
      ↓
FFmpeg: Apply trims/cuts
      ↓
FFmpeg: Encode to H.264 MP4
      ↓
FFmpeg progress events → Main Process sends to Renderer via IPC
      ↓
Renderer: Update progress bar
      ↓
FFmpeg: Write output file
      ↓
Main Process: Return success
      ↓
Renderer: Show "Export complete" notification
```

### Recording Flow

```
User clicks "Record Screen"
      ↓
Renderer: navigator.mediaDevices.getDisplayMedia()
      ↓
Browser: Show screen picker dialog (native OS)
      ↓
Renderer: Start MediaRecorder with stream
      ↓
MediaRecorder: Capture stream chunks
      ↓
Renderer: Display live preview in UI
      ↓
User clicks "Stop"
      ↓
MediaRecorder: Finalize recording (Blob)
      ↓
Renderer: ipcRenderer.invoke('save-recording', { blob, filename })
      ↓
Main Process: Write blob to file system
      ↓
Main Process: Return file path
      ↓
Renderer: Add recording to timeline automatically
```

---

## Component Architecture

### Timeline Component

**Responsibility:** Display and edit clips on a horizontal timeline

**Structure:**
```jsx
<Timeline>
  ├── <TimelineHeader>
  │     ├── Time ruler (00:00, 00:10, 00:20...)
  │     └── Zoom controls (+/-)
  ├── <TimelineTrack track="video">
  │     ├── <Clip clip={clip1} draggable />
  │     ├── <Clip clip={clip2} draggable />
  │     └── <Clip clip={clip3} draggable />
  ├── <Playhead position={playhead} draggable />
  └── <TimelineControls>
        ├── Play/Pause
        └── Add Track button
</Timeline>
```

**State (from timelineStore):**
```javascript
{
  clips: [
    { id, filePath, startTime, duration, trimStart, trimEnd, track },
    ...
  ],
  playhead: 0,                // Current time in seconds
  zoom: 1,                    // Zoom level (pixels per second)
  selectedClipId: null,       // Currently selected clip
}
```

**Interactions:**
- **Drag clips:** Reorder on timeline
- **Resize clips:** Trim by dragging edges
- **Click clip:** Select it
- **Double-click clip:** Open trim dialog
- **Drag playhead:** Scrub through timeline

---

### Video Player Component

**Responsibility:** Preview current frame at playhead position

**Technology:** Video.js wrapper

**Features:**
- Play/pause
- Scrubbing (drag progress bar)
- Volume control
- Fullscreen
- Current time display

**State (from playerStore):**
```javascript
{
  currentSrc: '/path/to/video.mp4',
  playing: false,
  currentTime: 0,
  duration: 120,
  volume: 1.0,
}
```

**Integration with Timeline:**
- When playhead moves on timeline → update player currentTime
- When player plays → update timeline playhead
- Two-way sync between timeline and player

---

### Media Library Component

**Responsibility:** Display imported videos and recordings

**Structure:**
```jsx
<MediaLibrary>
  ├── <SearchBar placeholder="Search media..." />
  ├── <MediaGrid>
  │     ├── <MediaItem video={video1}>
  │     │     ├── <Thumbnail src={thumbnail} />
  │     │     ├── <Duration>{formatTime(duration)}</Duration>
  │     │     ├── <Filename>{filename}</Filename>
  │     │     └── <DragHandle /> // Drag to timeline
  │     ├── <MediaItem video={video2} />
  │     └── ...
  └── <ImportButton onClick={openFilePicker} />
</MediaLibrary>
```

**State (from mediaStore):**
```javascript
{
  items: [
    { id, filename, filePath, duration, resolution, thumbnail, dateAdded },
    ...
  ],
  searchQuery: '',
  sortBy: 'dateAdded', // or 'name', 'duration'
}
```

---

## Security Architecture

### Electron Security Best Practices

**Context Isolation:** ✅ Enabled
```javascript
// electron/main.js
const mainWindow = new BrowserWindow({
  webPreferences: {
    contextIsolation: true,       // Isolate renderer from Node.js
    nodeIntegration: false,        // Disable Node.js in renderer
    preload: path.join(__dirname, 'preload.js'),
  },
});
```

**Preload Script (Secure IPC Bridge):**
```javascript
// electron/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Expose only safe IPC methods
  exportVideo: (data) => ipcRenderer.invoke('export-video', data),
  importVideo: (filePath) => ipcRenderer.invoke('import-video', { filePath }),
  onExportProgress: (callback) => ipcRenderer.on('export-progress', callback),
});
```

**Usage in Renderer:**
```javascript
// src/services/ipc.js
export async function exportVideo(clips, outputPath, resolution) {
  return await window.electronAPI.exportVideo({ clips, outputPath, resolution });
}

export function onExportProgress(callback) {
  window.electronAPI.onExportProgress((event, data) => callback(data));
}
```

**Content Security Policy (CSP):**
```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'">
```

---

## Performance Considerations

### Timeline Performance

**Target:** 60 fps with 10+ clips

**Optimizations:**
- Use `React.memo` for clip components (prevent unnecessary re-renders)
- Debounce playhead updates during scrubbing (update every 50ms, not every 16ms)
- Use CSS transforms for smooth dragging (`transform: translateX()`)
- Virtualize timeline if > 50 clips (Phase 3 stretch goal)

**Example:**
```jsx
const Clip = React.memo(({ clip, onDrag }) => {
  return (
    <div
      className={styles.clip}
      style={{ transform: `translateX(${clip.startTime * zoom}px)` }}
      onDrag={onDrag}
    >
      {clip.name}
    </div>
  );
});
```

### Video Preview Performance

**Target:** Smooth playback at 30 fps minimum

**Optimizations:**
- Use Video.js hardware acceleration (enabled by default in Chromium)
- Preload video metadata
- Use `preload="metadata"` attribute to avoid loading full video

### Export Performance

**Target:** Export 2-min video in < 1 minute

**Approach:**
- Run FFmpeg in main process (non-blocking Node.js event loop)
- Use hardware acceleration if available:
  - macOS: `-c:v h264_videotoolbox`
  - Windows: `-c:v h264_nvenc` (if NVIDIA GPU) or `-c:v h264_qsv` (Intel Quick Sync)
- Stream progress events to UI for real-time feedback

---

## Error Handling

### Main Process Error Handling

```javascript
// electron/ipc/video.js
ipcMain.handle('export-video', async (event, data) => {
  try {
    await exportVideo(data.clips, data.outputPath, data.resolution);
    return { success: true };
  } catch (error) {
    console.error('Export failed:', error);
    return { success: false, error: error.message };
  }
});
```

### Renderer Process Error Handling

```javascript
// src/services/video.js
export async function exportVideo(clips, outputPath, resolution) {
  try {
    const result = await window.electronAPI.exportVideo({ clips, outputPath, resolution });
    if (!result.success) {
      throw new Error(result.error);
    }
    return result;
  } catch (error) {
    // Show user-friendly error
    if (error.message.includes('FFmpeg')) {
      showNotification('Export failed: Video processing error');
    } else if (error.message.includes('EACCES')) {
      showNotification('Export failed: Permission denied');
    } else {
      showNotification('Export failed: Unknown error');
    }
    throw error;
  }
}
```

---

## Testing Architecture

### Unit Tests (Renderer)

**Framework:** Vitest + React Testing Library

```
src/__tests__/
├── components/
│   ├── Timeline.test.jsx
│   ├── VideoPlayer.test.jsx
│   └── MediaLibrary.test.jsx
├── stores/
│   ├── timelineStore.test.js
│   └── mediaStore.test.js
└── utils/
    └── formatTime.test.js
```

### Integration Tests (Main Process)

**Framework:** Jest (Node.js)

```
electron/__tests__/
├── ipc/
│   ├── video.test.js
│   └── file.test.js
└── ffmpeg/
    ├── export.test.js
    └── metadata.test.js
```

### E2E Tests

**Framework:** Playwright or Spectron (Electron-specific)

```
tests/e2e/
├── import.spec.js        // Test video import flow
├── timeline.spec.js      // Test timeline editing
└── export.spec.js        // Test video export
```

---

## Build & Deployment Architecture

### Development Build

```bash
npm run dev
```

**Process:**
1. Vite starts dev server for renderer (port 5173)
2. Electron main process starts and loads `http://localhost:5173`
3. Hot module replacement (HMR) enabled for React
4. Main process auto-restarts on changes

### Production Build

```bash
npm run build
```

**Process:**
1. Vite builds renderer → `dist/renderer/`
2. Copy Electron main files → `dist/main/`
3. electron-builder packages app
   - macOS: `.app` bundle → `.dmg` installer
   - Windows: `.exe` → installer
4. Bundle FFmpeg binary in `resources/ffmpeg/`

### Build Output

```
dist/
├── ClipForge-1.0.0.dmg           # macOS installer (~120MB)
├── ClipForge-1.0.0.exe            # Windows installer (~150MB)
└── unpacked/
    ├── ClipForge.app              # macOS app bundle
    └── ClipForge-win32-x64/       # Windows unpacked
```

---

## Scalability Considerations

### MVP Scope (Phase 1-2)
- Support 10-20 clips smoothly
- Single timeline track
- Basic trim/split/delete

### Phase 3 Enhancements
- Multiple tracks (2-3 video + audio)
- 50+ clips with virtualization
- Transitions between clips
- Text overlays

### Future Scaling (Post-72hr)
- Canvas-based timeline (handle 1000+ clips)
- WebGL video effects
- Real-time collaboration (via WebSocket)
- Cloud storage integration

---

## Conclusion

The ClipForge architecture is designed for:
- **Simplicity:** Clear separation of main (Node.js) and renderer (React)
- **Performance:** Native FFmpeg processing, efficient timeline rendering
- **Cross-platform:** Same Chromium engine on macOS and Windows
- **Security:** Context isolation, secure IPC bridge
- **Maintainability:** Modular components, typed IPC, comprehensive testing

**Next Steps:**
1. Initialize Electron project with React + Vite
2. Set up IPC handlers for video operations
3. Integrate fluent-ffmpeg for video processing
4. Create Timeline component with @dnd-kit
5. Implement Video.js player with timeline sync

---

**Last Updated:** October 27, 2025
**Version:** 2.0 (Updated to Electron)
**Status:** Finalized and ready for implementation
