# ClipForge Product Requirements Document (PRD)

**Version:** 1.0
**Last Updated:** October 27, 2025
**Project Duration:** 72 hours (3 days)
**Target Platform:** Desktop (macOS/Windows)

---

## Executive Summary

ClipForge is a desktop video editor designed to enable creators to record, edit, and export professional videos quickly. The project follows a phased approach with strict deadlines:

- **Phase 1 (MVP):** Tuesday, Oct 28 at 10:59 PM CT - Core functionality
- **Phase 2 (Core Features):** Wednesday, Oct 29 at 10:59 PM CT - Complete required features
- **Phase 3 (Stretch Goals):** Post-submission - Polish and additional features
- **Phase 4 (AI Features):** After stretch goals - Intelligent automation

**Core Value Proposition:** A streamlined desktop video editor that handles the complete workflow from recording to export without leaving the application.

---

## User Personas

### Primary Persona: Content Creator Chris
- **Age:** 25-35
- **Background:** YouTuber, course creator, or social media influencer
- **Goals:**
  - Create polished video content quickly
  - Record screen tutorials with webcam overlay
  - Edit multiple takes into cohesive videos
  - Export in platform-specific formats
- **Pain Points:**
  - Complex video editors have steep learning curves
  - Need to switch between multiple tools for recording and editing
  - Export settings are confusing
  - Want professional results without hours of work

### Secondary Persona: Educator Emma
- **Age:** 30-50
- **Background:** Teacher, trainer, or educational content creator
- **Goals:**
  - Record lectures and demonstrations
  - Trim unnecessary content quickly
  - Combine multiple clips into lessons
  - Share videos with students easily
- **Pain Points:**
  - Limited technical expertise
  - Need simple, intuitive tools
  - Want reliable export without quality loss
  - Time-constrained workflow

### Tertiary Persona: Professional Paul
- **Age:** 28-45
- **Background:** Marketing professional, product manager, team lead
- **Goals:**
  - Create demo videos and presentations
  - Record product walkthroughs
  - Edit for internal/external communication
  - Quick turnaround for business needs
- **Pain Points:**
  - Need desktop-quality output
  - Must handle screen + webcam recording
  - Want consistent, professional results
  - Limited time for video production

---

## User Stories

### Phase 1 (MVP) User Stories

**As a content creator, I want to:**
1. Launch a desktop application so that I can work with native performance
2. Import video files via drag-and-drop or file picker so that I can start editing existing content
3. See my imported clips in a timeline view so that I can understand my project structure
4. Preview videos in a player so that I can review content before editing
5. Trim clips by setting in/out points so that I can remove unwanted sections
6. Export my edited video to MP4 so that I can share my content
7. Run a packaged native app so that I can use it like professional software

### Phase 2 (Core Features) User Stories

**Recording:**
1. As a creator, I want to record my screen so that I can capture tutorials and demonstrations
2. As a creator, I want to record my webcam so that I can add my presence to videos
3. As a creator, I want to record screen + webcam simultaneously so that I can create picture-in-picture content
4. As a creator, I want to record audio from my microphone so that my videos have clear narration
5. As a creator, I want recordings added directly to timeline so that I can continue editing immediately

**Timeline Editing:**
1. As an editor, I want to drag clips onto a timeline so that I can arrange my content
2. As an editor, I want to reorder clips in sequence so that I can tell my story properly
3. As an editor, I want to trim clips on the timeline so that I can adjust timing precisely
4. As an editor, I want to split clips at the playhead so that I can separate sections
5. As an editor, I want to delete clips from the timeline so that I can remove unwanted content
6. As an editor, I want multiple tracks so that I can layer video (main + PiP)
7. As an editor, I want to zoom in/out on the timeline so that I can edit with precision
8. As an editor, I want snap-to-grid functionality so that clips align perfectly

**Preview & Playback:**
1. As an editor, I want real-time preview of my timeline so that I can see the final result
2. As an editor, I want play/pause controls so that I can review my work
3. As an editor, I want to scrub through the timeline so that I can navigate to specific frames
4. As an editor, I want synchronized audio playback so that I can verify timing
5. As an editor, I want to see the current frame at playhead position so that I can make precise edits

**Import & Media Management:**
1. As a creator, I want to drag and drop multiple video formats (MP4, MOV, WebM) so that I can work with any content
2. As a creator, I want a file picker for importing so that I have flexible import options
3. As a creator, I want a media library panel so that I can see all my imported clips
4. As a creator, I want thumbnail previews so that I can identify clips quickly
5. As a creator, I want to see metadata (duration, resolution, file size) so that I can manage my assets

**Export & Sharing:**
1. As a creator, I want to export to MP4 so that my videos are widely compatible
2. As a creator, I want resolution options (720p, 1080p, source) so that I can optimize for different platforms
3. As a creator, I want a progress indicator so that I know when export will complete
4. As a creator, I want to save to my local file system so that I can manage my exports
5. As a creator, I want to upload to cloud storage (stretch) so that I can share easily

### Phase 3 (Stretch Goals) User Stories

**Post-Submission Polish & Enhancement:**
1. As a creator, I want to add text overlays so that I can add titles and captions
2. As a creator, I want custom fonts and text animations so that my text looks professional
3. As a creator, I want transitions between clips so that my edits flow smoothly
4. As a creator, I want audio volume controls so that I can balance audio levels
5. As a creator, I want audio fade in/out so that audio transitions are smooth
6. As a creator, I want filters and effects so that I can adjust video appearance
7. As a creator, I want export presets for platforms so that I can optimize for YouTube, Instagram, TikTok
8. As a creator, I want keyboard shortcuts so that I can edit faster
9. As a creator, I want auto-save so that I don't lose my work
10. As a creator, I want undo/redo so that I can fix mistakes easily

### Phase 4 (AI Features) User Stories

**Intelligent Automation:**
1. As a creator, I want automatic transcription so that I can add captions and search content
2. As a creator, I want AI to identify and cut bad takes so that editing is faster
3. As a creator, I want to automatically generate shorts from long videos so that I can repurpose content
4. As a creator, I want silence detection and removal so that my videos are more engaging
5. As a creator, I want filler word removal (um, uh, like) so that my narration is cleaner
6. As a creator, I want automatic jump cuts so that dead space is eliminated
7. As a creator, I want AI zoom to emphasize important moments so that my content is more dynamic
8. As a creator, I want audio enhancement so that my sound quality is professional
9. As a creator, I want AI background replacement so that my videos look studio-quality

---

## Phase 1: MVP Requirements (Tuesday 10:59 PM CT)

### Critical Success Criteria
**This is a hard gate. All items must be complete to pass MVP checkpoint.**

| Feature | Acceptance Criteria | Priority |
|---------|-------------------|----------|
| **Desktop App Launch** | ✓ App launches without errors<br>✓ Electron or Tauri framework<br>✓ Native window opens<br>✓ App responds to user input | P0 |
| **Video Import** | ✓ Drag & drop MP4/MOV files<br>✓ File picker dialog works<br>✓ Files load without corruption<br>✓ Supported formats: MP4, MOV | P0 |
| **Timeline View** | ✓ Visual timeline component renders<br>✓ Imported clips appear on timeline<br>✓ Clips show duration and thumbnail<br>✓ Timeline is scrollable | P0 |
| **Video Preview Player** | ✓ HTML5 video player displays clips<br>✓ Play/pause functionality works<br>✓ Video loads and plays smoothly<br>✓ Audio plays synchronized with video | P0 |
| **Basic Trim** | ✓ Set in-point on clip<br>✓ Set out-point on clip<br>✓ Trimmed portion previews correctly<br>✓ Trim affects single clip | P0 |
| **Export to MP4** | ✓ Export button triggers encoding<br>✓ FFmpeg processes single clip<br>✓ Output MP4 file is valid<br>✓ Exported video plays in standard players | P0 |
| **Native App Package** | ✓ Built with electron-builder or Tauri CLI<br>✓ Packaged .app (macOS) or .exe (Windows)<br>✓ Runs outside dev environment<br>✓ No errors on cold launch | P0 |

### MVP Architecture Requirements

**Minimum Components:**
- Desktop framework: Electron or Tauri
- Frontend: React/Vue/Svelte/Vanilla JS
- Media processing: FFmpeg (fluent-ffmpeg, @ffmpeg/ffmpeg, or Tauri commands)
- Timeline UI: Canvas-based or DOM-based with draggable clips
- Video player: HTML5 `<video>` element or VideoJS
- File system access: Native APIs for import/export

### MVP Out of Scope
- Screen/webcam recording
- Multiple clip sequencing
- Clip splitting
- Multiple tracks
- Effects, transitions, text overlays
- Cloud upload
- Advanced timeline features (zoom, snap)

---

## Phase 2: Full Project Requirements (Wednesday 10:59 PM CT)

### Recording Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Screen Recording** | ✓ Full screen capture<br>✓ Window selection<br>✓ Record button starts/stops<br>✓ Recording saves to disk<br>✓ Auto-adds to timeline | Electron: `desktopCapturer` API<br>Tauri: Platform-specific (AVFoundation/Windows.Graphics.Capture)<br>Alternative: `getDisplayMedia()` |
| **Webcam Recording** | ✓ Camera device selection<br>✓ Live preview before recording<br>✓ Record button starts/stops<br>✓ Recording saves to disk<br>✓ Auto-adds to timeline | Use `navigator.mediaDevices.getUserMedia()`<br>Works in both Electron and Tauri |
| **Screen + Webcam** | ✓ Both streams record simultaneously<br>✓ Picture-in-picture layout<br>✓ Synchronized playback<br>✓ Single output file or separate files<br>✓ Position/size control for webcam overlay | Combine MediaStreams using Canvas or MediaRecorder API |
| **Audio Capture** | ✓ Microphone selection<br>✓ Audio level indicator<br>✓ Synchronized with video<br>✓ Clear audio quality<br>✓ No drift or sync issues | Use `getUserMedia()` with audio constraints |

### Timeline Editor Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Visual Timeline** | ✓ Playhead indicator (red line)<br>✓ Time markers/ruler<br>✓ Clips show thumbnails<br>✓ Smooth scrolling<br>✓ Responsive to 10+ clips | Canvas-based for performance or DOM with virtualization |
| **Drag Clips** | ✓ Drag from media library to timeline<br>✓ Drag clips within timeline to reorder<br>✓ Visual feedback during drag<br>✓ Drop zones highlighted<br>✓ Undo on bad placement | HTML5 Drag & Drop API or custom drag logic |
| **Arrange Clips** | ✓ Clips sequence left to right<br>✓ Auto-snap to previous clip end<br>✓ Gaps between clips allowed<br>✓ Reordering updates timeline<br>✓ No overlap (or handle overlap) | State management for clip positions and durations |
| **Trim on Timeline** | ✓ Drag clip edges to adjust start/end<br>✓ Trim handles visible on hover<br>✓ Real-time duration update<br>✓ Min duration 0.1s<br>✓ Visual feedback | Update clip in/out points in state |
| **Split Clips** | ✓ Right-click or keyboard shortcut<br>✓ Split at playhead position<br>✓ Creates two separate clips<br>✓ Maintains timing<br>✓ Both clips editable independently | Duplicate clip with adjusted in/out points |
| **Delete Clips** | ✓ Select clip and press Delete/Backspace<br>✓ Right-click delete option<br>✓ Clips removed from timeline<br>✓ Timeline updates automatically<br>✓ Can delete multiple selected clips | Remove from timeline state array |
| **Multiple Tracks** | ✓ At least 2 tracks (main + overlay)<br>✓ Vertical stacking<br>✓ Independent clip management<br>✓ Track 2 overlays on Track 1<br>✓ Position/size control for overlay | Separate arrays for each track |
| **Timeline Zoom** | ✓ Zoom slider or +/- buttons<br>✓ Zoom in shows more detail<br>✓ Zoom out shows more timeline<br>✓ Playhead position maintained<br>✓ Min/max zoom levels | Scale time-to-pixels ratio |
| **Snap Functionality** | ✓ Clips snap to other clip edges<br>✓ Optional grid snapping<br>✓ Visual snap indicator<br>✓ Toggle snap on/off<br>✓ Configurable snap distance | Calculate distances and auto-adjust positions |

### Preview & Playback Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Real-time Preview** | ✓ Shows current timeline composition<br>✓ Updates when clips change<br>✓ Smooth playback at 30fps<br>✓ All tracks composited correctly<br>✓ No lag or stutter | Generate preview in real-time or use pre-rendering |
| **Play/Pause Controls** | ✓ Spacebar toggles play/pause<br>✓ Play button in UI<br>✓ Playhead moves smoothly<br>✓ Timeline scrolls to follow playhead<br>✓ Loop option available | Update playhead position using requestAnimationFrame |
| **Scrubbing** | ✓ Click timeline to jump<br>✓ Drag playhead to any position<br>✓ Preview updates in real-time<br>✓ Frame-accurate positioning<br>✓ Smooth scrubbing performance | Use `currentTime` property on video elements |
| **Synchronized Audio** | ✓ Audio plays with video<br>✓ No audio/video drift<br>✓ Multiple audio tracks mix correctly<br>✓ Volume controls work<br>✓ Mute option available | Use Web Audio API for mixing or rely on video elements |
| **Preview Window** | ✓ Shows frame at playhead<br>✓ Updates during scrubbing<br>✓ Correct resolution maintained<br>✓ Aspect ratio preserved<br>✓ Full-screen option | Use canvas or video element for rendering |

### Import & Media Management Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Multi-format Drag & Drop** | ✓ MP4, MOV, WebM supported<br>✓ Multiple files at once<br>✓ Visual drop zone<br>✓ Error handling for unsupported formats<br>✓ Progress indicator for large files | Use File API and validate MIME types |
| **File Picker** | ✓ Native OS file dialog<br>✓ Multi-select enabled<br>✓ File type filters<br>✓ Cancel handling<br>✓ Recent files list (stretch) | Electron: `dialog.showOpenDialog()`<br>Tauri: `dialog::FileDialogBuilder` |
| **Media Library Panel** | ✓ Grid or list view<br>✓ Shows all imported clips<br>✓ Search/filter functionality<br>✓ Sort options (name, date, duration)<br>✓ Delete from library option | State management for media assets |
| **Thumbnail Previews** | ✓ Generate thumbnail from first frame<br>✓ Thumbnail loads quickly<br>✓ Consistent size in library<br>✓ Cached for performance<br>✓ Regenerate option | Use canvas to extract frame at t=0 |
| **Metadata Display** | ✓ Duration (MM:SS)<br>✓ Resolution (1920x1080)<br>✓ File size (MB)<br>✓ Format (MP4, MOV)<br>✓ Hover tooltip or info panel | Use ffprobe or browser APIs to extract metadata |

### Export & Sharing Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Export to MP4** | ✓ Export button triggers workflow<br>✓ FFmpeg stitches clips<br>✓ Applies trims and cuts<br>✓ Output is valid MP4<br>✓ No quality loss (or configurable) | Use fluent-ffmpeg with filter_complex for multiple clips |
| **Resolution Options** | ✓ 720p (1280x720)<br>✓ 1080p (1920x1080)<br>✓ Source resolution<br>✓ Custom resolution input<br>✓ Aspect ratio maintained | FFmpeg scale filter |
| **Progress Indicator** | ✓ Progress bar shows %<br>✓ Estimated time remaining<br>✓ Cancel option<br>✓ Error handling<br>✓ Success notification | Listen to FFmpeg progress events |
| **Save to File System** | ✓ Native save dialog<br>✓ Default filename with timestamp<br>✓ Overwrite warning<br>✓ Success confirmation<br>✓ Open in folder option | Electron: `dialog.showSaveDialog()`<br>Tauri: Save dialog API |
| **Cloud Upload (Bonus)** | ✓ Google Drive integration<br>✓ Dropbox integration<br>✓ Upload progress<br>✓ Shareable link generated<br>✓ Error handling | Use OAuth + cloud provider APIs |

### Performance Targets

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| **Timeline Responsiveness** | Smooth with 10+ clips | No dropped frames during interaction |
| **Preview Playback** | 30fps minimum | Use performance.now() to measure frame time |
| **Export Speed** | No crashes, reasonable time | Test with 2-min video, multiple clips |
| **App Launch Time** | Under 5 seconds | Measure from click to usable UI |
| **Memory Leaks** | None during 15+ min session | Monitor with DevTools/Activity Monitor |
| **Exported File Size** | Not bloated (< 2x source) | Compare output size to input |

---

## Submission Requirements & Deliverables

**Due: Wednesday, October 29th at 10:59 PM CT**

### Required Deliverables

| Deliverable | Requirements | Where to Host |
|-------------|--------------|---------------|
| **GitHub Repository** | ✓ Complete source code<br>✓ Setup instructions<br>✓ Architecture overview<br>✓ Dependencies documented<br>✓ Build instructions | Public GitHub repo |
| **Demo Video** | ✓ 3-5 minutes duration<br>✓ Show import workflow<br>✓ Demonstrate recording features<br>✓ Show timeline editing<br>✓ Demonstrate export<br>✓ Voiceover explaining features | YouTube (unlisted) or Loom |
| **Packaged App** | ✓ Built with electron-builder/Tauri<br>✓ macOS .app or .dmg<br>✓ Windows .exe or .msi<br>✓ Runs without dev environment<br>✓ Download instructions | GitHub Releases, Google Drive, or Dropbox |
| **README.md** | ✓ Project description<br>✓ Installation instructions<br>✓ Running from source<br>✓ Building/packaging steps<br>✓ Feature list<br>✓ Tech stack<br>✓ Known issues/limitations | Root of GitHub repo |

### README Template

```markdown
# ClipForge - Desktop Video Editor

A desktop video editor built with [Electron/Tauri] for recording, editing, and exporting professional videos.

## Features

### MVP (Phase 1)
- Import videos (MP4, MOV) via drag-and-drop or file picker
- Timeline view with visual clip representation
- Video preview player with playback controls
- Basic trim functionality (set in/out points)
- Export to MP4

### Core Features (Phase 2)
- Screen recording (full screen or window selection)
- Webcam recording
- Simultaneous screen + webcam (PiP)
- Multi-clip timeline editing
- Split clips at playhead
- Multiple tracks (2+)
- Timeline zoom and snap-to-grid
- Real-time preview with audio sync
- Resolution options (720p, 1080p, source)

## Tech Stack

- **Desktop Framework:** Electron [version]
- **Frontend:** React [version]
- **State Management:** Zustand [version]
- **Media Processing:** FFmpeg (fluent-ffmpeg)
- **Timeline UI:** DOM-based / Canvas (Konva.js)
- **Build Tool:** Vite
- **Packaging:** electron-builder

## Prerequisites

- Node.js 18+ and npm
- FFmpeg installed on system

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/clipforge.git
   cd clipforge
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Install FFmpeg (if not already installed):
   - **macOS:** `brew install ffmpeg`
   - **Windows:** Download from https://ffmpeg.org/download.html

## Running from Source

```bash
npm run dev
```

This starts the Electron app in development mode with hot reload.

## Building for Production

### macOS
```bash
npm run build
npm run package:mac
```
Output: `dist/ClipForge-1.0.0.dmg`

### Windows
```bash
npm run build
npm run package:win
```
Output: `dist/ClipForge Setup 1.0.0.exe`

## Usage

1. **Import Videos:** Drag & drop video files or use File > Import
2. **Record:** Click Record button to capture screen/webcam
3. **Edit:** Drag clips to timeline, trim, split, arrange
4. **Export:** Click Export button, choose resolution, save

## Known Issues / Limitations

- [List any known bugs or limitations]
- Performance may degrade with 20+ clips on timeline
- Webcam recording requires camera permissions

## Demo

[Link to demo video]

## License

[Your license choice]
```

### Demo Video Script

**Introduction (30 seconds):**
- "Hi, I'm [name], and this is ClipForge, a desktop video editor I built in 72 hours"
- Quick overview of what it does
- Launch the app

**Import & Media Management (45 seconds):**
- Drag and drop 2-3 video files
- Show media library with thumbnails
- Show metadata display

**Recording Features (60 seconds):**
- Record 10 seconds of screen
- Record 5 seconds of webcam
- Show simultaneous screen + webcam recording
- Clips auto-add to timeline

**Timeline Editing (90 seconds):**
- Arrange multiple clips in sequence
- Trim clips by dragging edges
- Split a clip at playhead
- Delete a clip
- Add clip to second track (PiP overlay)
- Show zoom in/out
- Show snap-to-grid

**Preview & Export (45 seconds):**
- Play timeline with real-time preview
- Show audio synced with video
- Scrub through timeline
- Export to MP4 with resolution options
- Show progress indicator
- Play exported video

**Wrap-up (30 seconds):**
- "This is ClipForge - a complete video editor built in 72 hours"
- Thank reviewers
- Show GitHub repo link

### Project Structure (Industry Standard)

```
clipforge/
├── .github/                          # GitHub specific files
│   ├── workflows/                    # CI/CD workflows
│   │   ├── build.yml                 # Build on push
│   │   └── release.yml               # Release workflow
│   ├── ISSUE_TEMPLATE/               # Issue templates
│   └── PULL_REQUEST_TEMPLATE.md      # PR template
│
├── docs/                             # Documentation
│   ├── architecture/                 # Architecture docs
│   │   ├── ARCHITECTURE.md           # System architecture overview
│   │   ├── ELECTRON_PROCESS.md       # Main/renderer process docs
│   │   └── STATE_MANAGEMENT.md       # State flow documentation
│   ├── api/                          # API documentation
│   │   ├── IPC_EVENTS.md             # IPC event documentation
│   │   └── FFMPEG_USAGE.md           # FFmpeg integration guide
│   ├── setup/                        # Setup guides
│   │   ├── DEVELOPMENT.md            # Development setup
│   │   ├── BUILDING.md               # Build instructions
│   │   └── TROUBLESHOOTING.md        # Common issues
│   ├── features/                     # Feature documentation
│   │   ├── TIMELINE.md               # Timeline implementation
│   │   ├── RECORDING.md              # Recording features
│   │   └── EXPORT.md                 # Export pipeline
│   └── CONTRIBUTING.md               # Contribution guidelines
│
├── src/                              # Source code
│   ├── main/                         # Electron main process
│   │   ├── index.js                  # Main process entry point
│   │   ├── ipc/                      # IPC handlers
│   │   │   ├── index.js              # IPC setup
│   │   │   ├── media-handlers.js     # Media import/export handlers
│   │   │   ├── recording-handlers.js # Recording handlers
│   │   │   └── ffmpeg-handlers.js    # FFmpeg operation handlers
│   │   ├── services/                 # Main process services
│   │   │   ├── ffmpeg.service.js     # FFmpeg wrapper
│   │   │   ├── file.service.js       # File operations
│   │   │   └── window.service.js     # Window management
│   │   ├── utils/                    # Main process utilities
│   │   │   ├── logger.js             # Logging utility
│   │   │   └── paths.js              # Path helpers
│   │   └── menu.js                   # Application menu
│   │
│   ├── renderer/                     # Electron renderer (React app)
│   │   ├── public/                   # Static assets for renderer
│   │   │   ├── index.html            # HTML template
│   │   │   └── assets/               # Images, icons, fonts
│   │   │       ├── icons/
│   │   │       ├── images/
│   │   │       └── fonts/
│   │   │
│   │   ├── src/                      # React source code
│   │   │   ├── App.jsx               # Root component
│   │   │   ├── main.jsx              # Entry point
│   │   │   │
│   │   │   ├── components/           # React components
│   │   │   │   ├── common/           # Reusable components
│   │   │   │   │   ├── Button/
│   │   │   │   │   │   ├── Button.jsx
│   │   │   │   │   │   ├── Button.module.css
│   │   │   │   │   │   └── index.js
│   │   │   │   │   ├── Modal/
│   │   │   │   │   ├── Dropdown/
│   │   │   │   │   └── Slider/
│   │   │   │   │
│   │   │   │   ├── timeline/         # Timeline components
│   │   │   │   │   ├── Timeline.jsx
│   │   │   │   │   ├── TimelineTrack.jsx
│   │   │   │   │   ├── TimelineClip.jsx
│   │   │   │   │   ├── Playhead.jsx
│   │   │   │   │   ├── TimelineControls.jsx
│   │   │   │   │   └── index.js
│   │   │   │   │
│   │   │   │   ├── player/           # Video player components
│   │   │   │   │   ├── VideoPlayer.jsx
│   │   │   │   │   ├── PlayerControls.jsx
│   │   │   │   │   ├── VolumeControl.jsx
│   │   │   │   │   └── index.js
│   │   │   │   │
│   │   │   │   ├── media/            # Media management components
│   │   │   │   │   ├── MediaLibrary.jsx
│   │   │   │   │   ├── MediaItem.jsx
│   │   │   │   │   ├── MediaUpload.jsx
│   │   │   │   │   └── index.js
│   │   │   │   │
│   │   │   │   ├── recording/        # Recording components
│   │   │   │   │   ├── RecordingPanel.jsx
│   │   │   │   │   ├── ScreenRecorder.jsx
│   │   │   │   │   ├── WebcamRecorder.jsx
│   │   │   │   │   ├── SourceSelector.jsx
│   │   │   │   │   └── index.js
│   │   │   │   │
│   │   │   │   ├── export/           # Export components
│   │   │   │   │   ├── ExportDialog.jsx
│   │   │   │   │   ├── ExportSettings.jsx
│   │   │   │   │   ├── ExportProgress.jsx
│   │   │   │   │   └── index.js
│   │   │   │   │
│   │   │   │   └── layout/           # Layout components
│   │   │   │       ├── Header.jsx
│   │   │   │       ├── Sidebar.jsx
│   │   │   │       ├── MainWorkspace.jsx
│   │   │   │       └── index.js
│   │   │   │
│   │   │   ├── hooks/                # Custom React hooks
│   │   │   │   ├── useTimeline.js
│   │   │   │   ├── useMediaPlayer.js
│   │   │   │   ├── useRecording.js
│   │   │   │   ├── useKeyboard.js
│   │   │   │   └── useIPC.js
│   │   │   │
│   │   │   ├── store/                # State management (Zustand)
│   │   │   │   ├── index.js          # Store setup
│   │   │   │   ├── timelineStore.js  # Timeline state
│   │   │   │   ├── mediaStore.js     # Media library state
│   │   │   │   ├── playerStore.js    # Player state
│   │   │   │   ├── recordingStore.js # Recording state
│   │   │   │   └── uiStore.js        # UI state
│   │   │   │
│   │   │   ├── services/             # Frontend services
│   │   │   │   ├── ipc.service.js    # IPC communication wrapper
│   │   │   │   ├── media.service.js  # Media operations
│   │   │   │   ├── export.service.js # Export operations
│   │   │   │   └── recording.service.js # Recording operations
│   │   │   │
│   │   │   ├── utils/                # Utility functions
│   │   │   │   ├── time.js           # Time formatting utilities
│   │   │   │   ├── file.js           # File utilities
│   │   │   │   ├── format.js         # Data formatting
│   │   │   │   ├── validation.js     # Input validation
│   │   │   │   └── constants.js      # App constants
│   │   │   │
│   │   │   ├── styles/               # Global styles
│   │   │   │   ├── index.css         # Main stylesheet
│   │   │   │   ├── variables.css     # CSS variables
│   │   │   │   ├── reset.css         # CSS reset
│   │   │   │   └── themes/           # Theme files
│   │   │   │       ├── dark.css
│   │   │   │       └── light.css
│   │   │   │
│   │   │   └── types/                # TypeScript types (if using TS)
│   │   │       ├── timeline.d.ts
│   │   │       ├── media.d.ts
│   │   │       └── index.d.ts
│   │   │
│   │   └── vite.config.js            # Vite configuration for renderer
│   │
│   ├── preload/                      # Preload scripts
│   │   ├── index.js                  # Main preload script
│   │   └── api.js                    # Exposed API to renderer
│   │
│   └── shared/                       # Shared code between main/renderer
│       ├── constants.js              # Shared constants
│       ├── types.js                  # Shared types
│       └── utils.js                  # Shared utilities
│
├── resources/                        # Build resources
│   ├── icons/                        # App icons
│   │   ├── icon.icns                 # macOS icon
│   │   ├── icon.ico                  # Windows icon
│   │   └── icon.png                  # Linux icon
│   ├── installers/                   # Installer assets
│   │   ├── background.png            # DMG background (macOS)
│   │   └── banner.bmp                # Installer banner (Windows)
│   └── ffmpeg/                       # FFmpeg binaries
│       ├── mac/
│       ├── win/
│       └── linux/
│
├── scripts/                          # Build and utility scripts
│   ├── build.js                      # Build script
│   ├── package.js                    # Packaging script
│   ├── clean.js                      # Clean build artifacts
│   ├── dev.js                        # Development script
│   └── download-ffmpeg.js            # Download FFmpeg binaries
│
├── tests/                            # Test files
│   ├── unit/                         # Unit tests
│   │   ├── main/                     # Main process tests
│   │   │   └── ffmpeg.service.test.js
│   │   └── renderer/                 # Renderer tests
│   │       ├── components/
│   │       └── utils/
│   │
│   ├── integration/                  # Integration tests
│   │   ├── timeline.test.js
│   │   ├── export.test.js
│   │   └── recording.test.js
│   │
│   ├── e2e/                          # End-to-end tests
│   │   ├── import.spec.js
│   │   ├── edit.spec.js
│   │   └── export.spec.js
│   │
│   ├── fixtures/                     # Test fixtures
│   │   ├── videos/
│   │   └── projects/
│   │
│   └── setup.js                      # Test setup
│
├── config/                           # Configuration files
│   ├── electron-builder.yml          # Electron builder config
│   ├── vite.main.config.js           # Vite config for main process
│   ├── vite.renderer.config.js       # Vite config for renderer
│   └── jest.config.js                # Jest configuration
│
├── .vscode/                          # VSCode settings
│   ├── settings.json                 # Workspace settings
│   ├── extensions.json               # Recommended extensions
│   └── launch.json                   # Debug configurations
│
├── dist/                             # Build output (gitignored)
│   ├── main/                         # Compiled main process
│   ├── renderer/                     # Compiled renderer
│   └── packages/                     # Packaged installers
│       ├── ClipForge-1.0.0.dmg       # macOS installer
│       └── ClipForge Setup 1.0.0.exe # Windows installer
│
├── node_modules/                     # Dependencies (gitignored)
│
├── .env.example                      # Example environment variables
├── .eslintrc.js                      # ESLint configuration
├── .prettierrc                       # Prettier configuration
├── .gitignore                        # Git ignore rules
├── .gitattributes                    # Git attributes
├── package.json                      # NPM dependencies and scripts
├── package-lock.json                 # Locked dependencies
├── README.md                         # Project overview
├── LICENSE                           # License file
└── CHANGELOG.md                      # Version history
```

### Configuration Files Explained

**Root Level:**
- `package.json` - Main package file with scripts, dependencies, electron-builder config
- `.env.example` - Template for environment variables (API keys, etc.)
- `.eslintrc.js` - Code linting rules (enforce code style)
- `.prettierrc` - Code formatting rules (auto-format on save)
- `.gitignore` - Files to exclude from version control

**Config Directory:**
- `electron-builder.yml` - App packaging configuration (icons, installers, etc.)
- `vite.main.config.js` - Build config for Electron main process
- `vite.renderer.config.js` - Build config for React renderer
- `jest.config.js` - Test framework configuration

### Key Design Decisions

**Separation of Concerns:**
- `main/` - Node.js environment, system APIs, heavy processing
- `renderer/` - Browser environment, React UI, user interaction
- `preload/` - Bridge between main and renderer (security)
- `shared/` - Code used by both main and renderer

**Component Organization:**
- Feature-based folders (timeline, player, media, recording, export)
- Each component folder contains component + styles + index
- Common components separated for reusability

**State Management:**
- Separate stores for different domains (timeline, media, player, etc.)
- Zustand for lightweight, hook-based state
- Services layer for business logic and IPC calls

**Configuration Separation:**
- All config files in `/config` directory
- Build resources in `/resources` directory
- Scripts in `/scripts` directory
- Tests in `/tests` directory

**Documentation First:**
- `/docs` contains all documentation
- Organized by category (architecture, API, setup, features)
- Easy to navigate for new developers

### Package.json Scripts

```json
{
  "name": "clipforge",
  "version": "1.0.0",
  "description": "Desktop video editor for recording, editing, and exporting videos",
  "main": "dist/main/index.js",
  "author": "Your Name",
  "license": "MIT",
  "scripts": {
    "dev": "node scripts/dev.js",
    "dev:main": "vite build --config config/vite.main.config.js --watch",
    "dev:renderer": "vite --config config/vite.renderer.config.js",
    "build": "npm run build:main && npm run build:renderer",
    "build:main": "vite build --config config/vite.main.config.js",
    "build:renderer": "vite build --config config/vite.renderer.config.js",
    "package": "npm run build && electron-builder build --config config/electron-builder.yml",
    "package:mac": "npm run build && electron-builder build --mac --config config/electron-builder.yml",
    "package:win": "npm run build && electron-builder build --win --config config/electron-builder.yml",
    "package:linux": "npm run build && electron-builder build --linux --config config/electron-builder.yml",
    "start": "electron .",
    "clean": "node scripts/clean.js",
    "lint": "eslint src --ext .js,.jsx",
    "lint:fix": "eslint src --ext .js,.jsx --fix",
    "format": "prettier --write \"src/**/*.{js,jsx,css,md}\"",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:e2e": "playwright test",
    "postinstall": "node scripts/download-ffmpeg.js"
  },
  "dependencies": {
    "fluent-ffmpeg": "^2.1.2",
    "zustand": "^4.4.7",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-builder": "^24.9.1",
    "vite": "^5.0.10",
    "@vitejs/plugin-react": "^4.2.1",
    "eslint": "^8.56.0",
    "prettier": "^3.1.1",
    "jest": "^29.7.0",
    "@playwright/test": "^1.40.1"
  }
}
```

### Development Workflow

**1. Initial Setup:**
```bash
# Clone repository
git clone https://github.com/yourusername/clipforge.git
cd clipforge

# Install dependencies
npm install

# This will automatically download FFmpeg binaries via postinstall script

# Copy environment variables template
cp .env.example .env
```

**2. Development Mode:**
```bash
# Start in development mode (hot reload)
npm run dev

# This runs both:
# - Electron main process with file watching
# - Vite dev server for React renderer with HMR
```

**3. Code Quality:**
```bash
# Lint code
npm run lint

# Auto-fix linting issues
npm run lint:fix

# Format code with Prettier
npm run format

# Run tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

**4. Building:**
```bash
# Clean previous builds
npm run clean

# Build for production
npm run build

# This compiles:
# - Main process → dist/main/
# - Renderer process → dist/renderer/
```

**5. Packaging:**
```bash
# Package for current platform
npm run package

# Package for specific platform
npm run package:mac    # macOS .dmg
npm run package:win    # Windows .exe
npm run package:linux  # Linux .AppImage

# Output: dist/packages/
```

**6. Testing Packaged App:**
```bash
# macOS
open dist/packages/ClipForge-1.0.0.dmg

# Windows
start dist/packages/ClipForge Setup 1.0.0.exe

# Linux
./dist/packages/ClipForge-1.0.0.AppImage
```

### Git Workflow

**Branch Strategy:**
```
main                    # Production-ready code
├── develop             # Development branch
│   ├── feature/timeline
│   ├── feature/recording
│   ├── feature/export
│   └── bugfix/audio-sync
```

**Commit Convention:**
```
feat: Add timeline zoom functionality
fix: Fix audio sync issues during export
docs: Update API documentation
style: Format code with prettier
refactor: Refactor FFmpeg service
test: Add unit tests for timeline
chore: Update dependencies
```

### VSCode Configuration

**.vscode/settings.json:**
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "files.associations": {
    "*.css": "css"
  },
  "javascript.suggest.autoImports": true,
  "typescript.suggest.autoImports": true
}
```

**.vscode/extensions.json:**
```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "dsznajder.es7-react-js-snippets",
    "bradlc.vscode-tailwindcss",
    "ritwickdey.liveserver"
  ]
}
```

**.vscode/launch.json:**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Main Process",
      "type": "node",
      "request": "launch",
      "cwd": "${workspaceFolder}",
      "runtimeExecutable": "${workspaceFolder}/node_modules/.bin/electron",
      "args": ["."],
      "outputCapture": "std"
    },
    {
      "name": "Debug Renderer Process",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/src/renderer"
    }
  ]
}
```

### Environment Variables

**.env.example:**
```bash
# App Configuration
NODE_ENV=development
APP_NAME=ClipForge
APP_VERSION=1.0.0

# FFmpeg Configuration
FFMPEG_PATH=./resources/ffmpeg
FFMPEG_THREADS=4

# API Keys (for Phase 4 - AI Features)
OPENAI_API_KEY=your_openai_api_key_here
ASSEMBLYAI_API_KEY=your_assemblyai_api_key_here

# Cloud Storage (Phase 3 - Stretch Goals)
GOOGLE_DRIVE_CLIENT_ID=
GOOGLE_DRIVE_CLIENT_SECRET=
DROPBOX_APP_KEY=
DROPBOX_APP_SECRET=

# Development
DEBUG_MODE=true
LOG_LEVEL=info
```

### .gitignore

```
# Dependencies
node_modules/
package-lock.json
yarn.lock

# Build output
dist/
build/
out/

# Environment variables
.env
.env.local

# IDE
.vscode/*
!.vscode/settings.json
!.vscode/extensions.json
!.vscode/launch.json
.idea/
*.swp
*.swo
*~

# OS files
.DS_Store
Thumbs.db
desktop.ini

# Test coverage
coverage/
.nyc_output/

# Logs
logs/
*.log
npm-debug.log*

# FFmpeg binaries (too large for git)
resources/ffmpeg/

# Temporary files
tmp/
temp/
*.tmp

# Packaged apps
*.dmg
*.exe
*.AppImage
*.deb
*.rpm
```

### File Naming Conventions

**Components:**
- PascalCase for component files: `Timeline.jsx`, `VideoPlayer.jsx`
- camelCase for utility files: `timeUtils.js`, `formatters.js`
- kebab-case for CSS modules: `timeline.module.css`
- UPPERCASE for constants: `CONSTANTS.js`, `CONFIG.js`

**Directories:**
- kebab-case for folders: `timeline-controls/`, `media-library/`
- Descriptive, plural names for collections: `components/`, `utils/`, `services/`

**Examples:**
```
✅ Good:
src/renderer/src/components/timeline/Timeline.jsx
src/renderer/src/components/timeline/Timeline.module.css
src/renderer/src/utils/timeFormat.js
src/renderer/src/constants/APP_CONFIG.js

❌ Bad:
src/renderer/src/components/timeline/timeline.jsx  (should be PascalCase)
src/renderer/src/utils/TimeFormat.js  (should be camelCase)
src/renderer/src/components/TimelineComponent.jsx  (redundant "Component")
```

### Import Order Convention

```javascript
// 1. External dependencies (npm packages)
import React, { useState, useEffect } from 'react';
import { create } from 'zustand';

// 2. Internal absolute imports (from src/)
import { timelineStore } from '@/store/timelineStore';
import { formatTime } from '@/utils/time';

// 3. Relative imports (same feature/directory)
import TimelineClip from './TimelineClip';
import TimelineControls from './TimelineControls';

// 4. Styles
import styles from './Timeline.module.css';

// 5. Types (if using TypeScript)
import type { Clip, Track } from '@/types/timeline';
```

### Code Organization Best Practices

**1. One Component Per File:**
```javascript
// ❌ Bad: Multiple components in one file
// Timeline.jsx
export const Timeline = () => { /* ... */ };
export const TimelineClip = () => { /* ... */ };

// ✅ Good: Separate files
// Timeline.jsx
export const Timeline = () => { /* ... */ };

// TimelineClip.jsx
export const TimelineClip = () => { /* ... */ };
```

**2. Index Files for Clean Imports:**
```javascript
// components/timeline/index.js
export { Timeline } from './Timeline';
export { TimelineClip } from './TimelineClip';
export { TimelineControls } from './TimelineControls';

// Usage elsewhere:
import { Timeline, TimelineClip } from '@/components/timeline';
```

**3. Service Layer Pattern:**
```javascript
// services/media.service.js
export const mediaService = {
  async importVideo(filePath) {
    return await window.electron.ipcRenderer.invoke('import-video', filePath);
  },

  async exportVideo(timeline, options) {
    return await window.electron.ipcRenderer.invoke('export-video', timeline, options);
  }
};

// Usage in component:
import { mediaService } from '@/services/media.service';

const handleExport = async () => {
  const result = await mediaService.exportVideo(timeline, options);
};
```

**4. Custom Hooks for Reusable Logic:**
```javascript
// hooks/useTimeline.js
export const useTimeline = () => {
  const clips = useTimelineStore(state => state.clips);
  const addClip = useTimelineStore(state => state.addClip);
  const removeClip = useTimelineStore(state => state.removeClip);

  const totalDuration = clips.reduce((sum, clip) => sum + clip.duration, 0);

  return {
    clips,
    addClip,
    removeClip,
    totalDuration
  };
};

// Usage:
const { clips, addClip, totalDuration } = useTimeline();
```

---

## Phase 3: Stretch Goals (Post-Submission)

**Important: Implement these ONLY after submitting Phase 1 & 2. These are prioritized BEFORE AI features.**

### Text Overlays & Typography

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Text Layer on Timeline** | ✓ Add text as separate track<br>✓ Position on video (top, center, bottom)<br>✓ Drag to adjust timing<br>✓ Preview in real-time | Use HTML5 canvas or CSS overlays |
| **Custom Fonts** | ✓ System font selection<br>✓ Google Fonts integration<br>✓ Font size adjustment<br>✓ Font color picker<br>✓ Bold, italic, underline | Web Font Loader for Google Fonts |
| **Text Animations** | ✓ Fade in/out<br>✓ Slide in from edges<br>✓ Typewriter effect<br>✓ Scale animation<br>✓ Configurable duration | CSS animations or canvas frame-by-frame |
| **Text Styling** | ✓ Stroke/outline<br>✓ Shadow/glow<br>✓ Background box<br>✓ Opacity control<br>✓ Alignment (left/center/right) | CSS text effects or canvas rendering |

**Technical Implementation:**
- Render text overlays using HTML5 Canvas
- Composite text layer with video during export using FFmpeg `drawtext` filter
- Store text objects in timeline state with timing and styling properties

### Transitions Between Clips

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Fade Transitions** | ✓ Fade to black<br>✓ Fade to white<br>✓ Cross-fade between clips<br>✓ Adjustable duration (0.5s - 2s)<br>✓ Preview in timeline | FFmpeg fade filter |
| **Slide Transitions** | ✓ Slide left/right/up/down<br>✓ Smooth motion<br>✓ Configurable speed<br>✓ Preview | FFmpeg xfade filter with slide |
| **Wipe Transitions** | ✓ Horizontal/vertical wipe<br>✓ Diagonal wipe<br>✓ Circular wipe<br>✓ Adjustable direction | FFmpeg xfade filter variants |
| **Transition UI** | ✓ Drag transition between clips<br>✓ Visual indicator on timeline<br>✓ Properties panel<br>✓ Preview before applying | Custom timeline UI element |

**Technical Implementation:**
```javascript
// FFmpeg xfade filter for transitions
ffmpeg()
  .input('clip1.mp4')
  .input('clip2.mp4')
  .complexFilter([
    '[0:v][1:v]xfade=transition=fade:duration=1:offset=5[outv]',
    '[0:a][1:a]acrossfade=d=1[outa]'
  ])
  .outputOptions(['-map', '[outv]', '-map', '[outa]'])
  .output('output.mp4')
  .run();
```

### Audio Controls

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Volume Adjustment** | ✓ Volume slider per clip (0-200%)<br>✓ Visual volume indicator<br>✓ Mute button<br>✓ Preview audio level<br>✓ Normalize option | FFmpeg volume filter |
| **Audio Fade** | ✓ Fade in at clip start<br>✓ Fade out at clip end<br>✓ Adjustable duration<br>✓ Exponential/linear curves<br>✓ Visual waveform | FFmpeg afade filter |
| **Audio Waveform** | ✓ Display waveform on timeline<br>✓ Zoom in/out on waveform<br>✓ Visual indication of volume<br>✓ Color-coded by audio level<br>✓ Cached for performance | Web Audio API + Canvas rendering |
| **Audio Mixing** | ✓ Mix multiple audio tracks<br>✓ Balance between tracks<br>✓ Master volume control<br>✓ Prevent clipping<br>✓ Audio ducking (lower one when other plays) | FFmpeg amix filter |

**Technical Implementation:**
```javascript
// Volume adjustment
ffmpeg()
  .input('input.mp4')
  .audioFilters('volume=1.5') // 150% volume
  .output('output.mp4');

// Fade in/out
ffmpeg()
  .input('input.mp4')
  .audioFilters([
    'afade=t=in:st=0:d=2',      // Fade in for 2s
    'afade=t=out:st=58:d=2'     // Fade out for 2s
  ])
  .output('output.mp4');
```

### Filters & Effects

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Color Adjustment** | ✓ Brightness (-100 to +100)<br>✓ Contrast (0-200%)<br>✓ Saturation (0-200%)<br>✓ Hue rotation (0-360°)<br>✓ Real-time preview | FFmpeg eq/hue filters |
| **Color Grading** | ✓ Preset LUTs (Cinematic, Warm, Cool)<br>✓ Temperature adjustment<br>✓ Tint adjustment<br>✓ Vibrance<br>✓ Import custom LUTs | FFmpeg lut3d filter |
| **Visual Effects** | ✓ Blur (Gaussian blur)<br>✓ Sharpen<br>✓ Vignette<br>✓ Black & white<br>✓ Sepia tone | FFmpeg various filters |
| **Speed Control** | ✓ Slow motion (0.25x - 1x)<br>✓ Fast forward (1x - 4x)<br>✓ Smooth playback<br>✓ Audio pitch correction<br>✓ Frame blending for smoothness | FFmpeg setpts filter |

**Technical Implementation:**
```javascript
// Color correction
ffmpeg()
  .input('input.mp4')
  .videoFilters([
    'eq=brightness=0.1:contrast=1.2:saturation=1.1',
    'hue=h=10' // Hue shift
  ])
  .output('output.mp4');

// Speed adjustment (2x faster)
ffmpeg()
  .input('input.mp4')
  .videoFilters('setpts=0.5*PTS')
  .audioFilters('atempo=2.0')
  .output('output.mp4');
```

### Export Presets for Platforms

| Platform | Resolution | Aspect Ratio | Bitrate | FPS | Max Duration |
|----------|-----------|--------------|---------|-----|--------------|
| **YouTube** | 1080p | 16:9 | 8 Mbps | 30/60 | Unlimited |
| **Instagram Feed** | 1080x1080 | 1:1 | 3.5 Mbps | 30 | 60s |
| **Instagram Reels** | 1080x1920 | 9:16 | 3.5 Mbps | 30 | 90s |
| **TikTok** | 1080x1920 | 9:16 | 3 Mbps | 30 | 10min |
| **Twitter** | 1080x1080 | 1:1 | 2 Mbps | 30 | 2min 20s |
| **LinkedIn** | 1080p | 16:9 | 5 Mbps | 30 | 10min |

**Technical Implementation:**
- Preset dropdown in export dialog
- Auto-configure resolution, bitrate, FPS based on selection
- Warn if video exceeds platform duration limit
- Add platform logo to preset for easy identification
- Option to crop/letterbox for aspect ratio conversion

### Keyboard Shortcuts

| Action | Shortcut | Implementation |
|--------|----------|----------------|
| **Playback** | Space | Play/pause |
| **Navigation** | Left/Right Arrow | Move playhead 1 frame |
| | Shift + Left/Right | Move playhead 1 second |
| | Home/End | Jump to start/end |
| **Timeline** | Cmd/Ctrl + I | Set in-point |
| | Cmd/Ctrl + O | Set out-point |
| | Cmd/Ctrl + K | Split clip at playhead |
| | Delete/Backspace | Delete selected clip |
| **Editing** | Cmd/Ctrl + Z | Undo |
| | Cmd/Ctrl + Shift + Z | Redo |
| | Cmd/Ctrl + C | Copy clip |
| | Cmd/Ctrl + V | Paste clip |
| | Cmd/Ctrl + D | Duplicate clip |
| **Export** | Cmd/Ctrl + E | Export video |
| **View** | Cmd/Ctrl + + | Zoom in timeline |
| | Cmd/Ctrl + - | Zoom out timeline |
| | Cmd/Ctrl + 0 | Zoom to fit |

**Technical Implementation:**
```javascript
// Keyboard event handler
useEffect(() => {
  const handleKeyPress = (e) => {
    if (e.code === 'Space' && !isInputFocused()) {
      e.preventDefault();
      togglePlayback();
    }
    if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      splitClipAtPlayhead();
    }
    // ... more shortcuts
  };

  window.addEventListener('keydown', handleKeyPress);
  return () => window.removeEventListener('keydown', handleKeyPress);
}, []);
```

### Auto-Save & Project State

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Auto-Save** | ✓ Save every 2 minutes<br>✓ Save on clip changes<br>✓ Save on export<br>✓ Visual indicator (saving...)<br>✓ Don't block UI | Save to local file (JSON) |
| **Project File** | ✓ .clipforge JSON format<br>✓ Stores timeline state<br>✓ Stores clip metadata<br>✓ Stores edits (trim, effects)<br>✓ Relative file paths | JSON with timeline data structure |
| **Load Project** | ✓ File > Open Project<br>✓ Recent projects list<br>✓ Restore timeline state<br>✓ Validate file paths<br>✓ Warn if clips missing | Deserialize JSON and rebuild state |
| **Export Project** | ✓ File > Save Project As<br>✓ Save to custom location<br>✓ Bundle clips (optional)<br>✓ Archive format (ZIP)<br>✓ Portable between machines | ZIP with clips + project JSON |

**Project File Format:**
```json
{
  "version": "1.0",
  "created": "2025-10-27T12:00:00Z",
  "modified": "2025-10-27T14:30:00Z",
  "timeline": {
    "duration": 120,
    "tracks": [
      {
        "id": "track-1",
        "type": "video",
        "clips": [
          {
            "id": "clip-1",
            "filePath": "./media/clip1.mp4",
            "startTime": 0,
            "duration": 30,
            "inPoint": 5,
            "outPoint": 35,
            "volume": 1.0,
            "effects": []
          }
        ]
      }
    ]
  },
  "mediaLibrary": [
    {
      "id": "media-1",
      "filePath": "./media/clip1.mp4",
      "duration": 60,
      "resolution": "1920x1080"
    }
  ]
}
```

### Undo/Redo Functionality

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Command Pattern** | ✓ Every action is a command<br>✓ Commands can undo/redo<br>✓ History stack maintained<br>✓ Max 50 actions in history<br>✓ Clear on new project | Implement command pattern |
| **Undoable Actions** | ✓ Add/remove clips<br>✓ Trim/split clips<br>✓ Move clips<br>✓ Add effects/text<br>✓ Volume/fade changes | Each action has inverse |
| **UI Indicators** | ✓ Undo/Redo buttons enabled/disabled<br>✓ Show last action name<br>✓ Keyboard shortcuts work<br>✓ Visual feedback on undo | Gray out buttons when stack empty |

**Technical Implementation:**
```javascript
class CommandHistory {
  constructor() {
    this.history = [];
    this.currentIndex = -1;
  }

  execute(command) {
    // Remove any redo history
    this.history = this.history.slice(0, this.currentIndex + 1);

    // Execute command
    command.execute();

    // Add to history
    this.history.push(command);
    this.currentIndex++;

    // Limit history size
    if (this.history.length > 50) {
      this.history.shift();
      this.currentIndex--;
    }
  }

  undo() {
    if (this.currentIndex >= 0) {
      this.history[this.currentIndex].undo();
      this.currentIndex--;
    }
  }

  redo() {
    if (this.currentIndex < this.history.length - 1) {
      this.currentIndex++;
      this.history[this.currentIndex].execute();
    }
  }
}

// Example command
class AddClipCommand {
  constructor(timeline, clip) {
    this.timeline = timeline;
    this.clip = clip;
  }

  execute() {
    this.timeline.addClip(this.clip);
  }

  undo() {
    this.timeline.removeClip(this.clip.id);
  }
}
```

---

## Phase 4: AI Features (Post-Stretch Goals)

**Important: These features are only implemented after ALL Phase 1 and Phase 2 requirements are complete and submitted.**

### AI Feature Set (Inspired by Gling AI)

| Feature | Description | Technical Approach | Priority |
|---------|-------------|-------------------|----------|
| **Auto Transcription** | Convert speech to text with timestamps | Whisper API (OpenAI) or AssemblyAI | P1 |
| **Cut Bad Takes** | Detect and remove false starts, mistakes | Analyze audio gaps + transcript confidence | P1 |
| **Make Shorts** | Auto-generate 30-60s clips from long videos | Identify engaging segments using audio/visual analysis | P2 |
| **Cut Silences** | Remove silent sections automatically | Audio level detection (< -40dB threshold) | P1 |
| **Remove Filler Words** | Eliminate "um," "uh," "like," etc. | NLP on transcript + splice audio | P1 |
| **Jump Cut Zoom** | Add subtle zoom during jump cuts | Apply scale transform at cut points | P2 |
| **Enhance Audio** | Improve audio quality (denoise, normalize) | FFmpeg audio filters or AI models (Adobe Enhance) | P2 |
| **AI Background** | Replace or blur background | Background segmentation models (MediaPipe, Rembg) | P3 |

### AI Feature Details

#### 1. Auto Transcription
**User Story:** As a creator, I want automatic transcription so I can add captions and search content

**Acceptance Criteria:**
- Upload video or use timeline composition
- Transcribe audio to text with timestamps
- Display transcript in side panel
- Edit transcript manually
- Export as SRT/VTT for captions
- Search transcript to jump to moments

**Technical Implementation:**
```
Option A: OpenAI Whisper API
- Send audio file to Whisper API
- Receive timestamped transcript
- Format: [{"start": 0.0, "end": 2.5, "text": "Hello"}]
- Cost: ~$0.006/minute

Option B: AssemblyAI
- Real-time or async transcription
- Speaker detection
- Higher accuracy for multiple speakers
- Cost: ~$0.01/minute

Option C: Local Whisper (faster-whisper)
- Run locally via Python subprocess
- No API costs
- Slower but private
```

#### 2. Cut Bad Takes
**User Story:** As a creator, I want AI to identify and cut bad takes so editing is faster

**Acceptance Criteria:**
- Analyze recording for false starts
- Detect long pauses (> 2s)
- Identify low-confidence transcript sections
- Suggest cuts to user
- One-click accept/reject
- Preserve natural pacing

**Technical Implementation:**
```
Algorithm:
1. Transcribe audio with confidence scores
2. Identify segments with:
   - Low confidence (< 70%)
   - Long silences (> 2s)
   - Repeated phrases (comparing adjacent segments)
3. Mark as "bad take" candidates
4. Present UI with suggested cuts
5. Apply cuts to timeline on user approval

Libraries:
- pydub for audio analysis
- difflib for phrase comparison
- Custom threshold tuning
```

#### 3. Make Shorts
**User Story:** As a creator, I want to auto-generate shorts so I can repurpose content

**Acceptance Criteria:**
- Select long video (10+ minutes)
- AI identifies 3-5 highlight moments
- Suggests 30-60s clips
- Preview each short
- One-click export all shorts
- Optimized for vertical (9:16) format

**Technical Implementation:**
```
Algorithm:
1. Audio analysis: Find peaks in volume/energy
2. Transcript analysis: Identify self-contained ideas
3. Visual analysis: Detect scene changes
4. Score segments by:
   - Audio energy
   - Speaking rate (faster = more engaging)
   - Visual motion
   - Semantic completeness
5. Extract top-scoring 30-60s segments
6. Add intro/outro if needed
7. Reformat to vertical (9:16)

Libraries:
- librosa for audio feature extraction
- OpenCV for scene detection
- Sentence-BERT for semantic analysis
```

#### 4. Cut Silences
**User Story:** As a creator, I want silence removal so my videos are more engaging

**Acceptance Criteria:**
- Detect silences (< -40dB)
- Minimum silence duration (0.3s)
- Remove or shorten silences
- Preserve natural pauses (keep first 0.2s)
- Preview before/after
- Adjustable sensitivity

**Technical Implementation:**
```
Algorithm:
1. Analyze audio waveform
2. Identify segments below threshold (-40dB)
3. Filter by minimum duration (0.3s)
4. Create cut list
5. Apply cuts with smooth transitions (10ms crossfade)

FFmpeg Command:
ffmpeg -i input.mp4 -af silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB output.mp4

Alternative: pydub.silence.split_on_silence()
```

#### 5. Remove Filler Words
**User Story:** As a creator, I want filler word removal so narration is cleaner

**Acceptance Criteria:**
- Detect "um," "uh," "like," "so," "you know"
- Show list of detected fillers with timestamps
- Select which to remove
- One-click remove all
- Smooth transitions at cut points
- Preserve timing context

**Technical Implementation:**
```
Algorithm:
1. Transcribe audio with word-level timestamps
2. Match filler word patterns:
   - "um", "uh", "er", "ah"
   - "like" (when not meaningful)
   - "you know", "sort of", "kind of"
3. Create cut list with timestamps
4. Remove audio segments
5. Apply 10ms crossfade at cuts

Libraries:
- Whisper for word-level timestamps
- pydub for audio splicing
- Custom filler word dictionary

Challenges:
- Context-aware "like" detection (is it a filler or meaningful?)
- Preserving natural speech rhythm
- Avoiding over-cutting
```

#### 6. Jump Cut Zoom
**User Story:** As a creator, I want automatic jump cut zoom so content is more dynamic

**Acceptance Criteria:**
- Detect jump cuts in timeline
- Add subtle zoom (105-110%) at cuts
- Alternate zoom in/out for variety
- Smooth easing (ease-in-out)
- Configurable zoom amount
- Preview effect

**Technical Implementation:**
```
Algorithm:
1. Identify all cut points in timeline
2. For each cut:
   - Determine zoom direction (alternate)
   - Apply scale transform (1.0 -> 1.08 -> 1.0)
   - Duration: 0.3s ease-in-out
3. Render with FFmpeg scale filter

FFmpeg Command (per segment):
ffmpeg -i input.mp4 -vf "zoompan=z='if(lte(time,0.3),1+0.08*time/0.3,1.08)':d=1" output.mp4

Alternative: Use After Effects-style keyframes in custom renderer
```

#### 7. Enhance Audio
**User Story:** As a creator, I want audio enhancement so sound quality is professional

**Acceptance Criteria:**
- Remove background noise
- Normalize volume levels
- Apply compression for consistency
- Enhance clarity (EQ)
- Preview before/after
- One-click enhance

**Technical Implementation:**
```
Option A: FFmpeg Audio Filters
- afftdn (denoise)
- highpass/lowpass (EQ)
- compand (compression)
- loudnorm (normalization)

Command:
ffmpeg -i input.mp4 -af "afftdn=nf=-20,highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11" output.mp4

Option B: AI-based (Adobe Enhance Speech)
- Adobe API for professional enhancement
- Better quality but requires API
- Cost: ~$0.05/minute

Option C: Local AI (Auphonic or RNNoise)
- Open-source noise suppression
- Good balance of quality and control
```

#### 8. AI Background Replacement
**User Story:** As a creator, I want AI background replacement so videos look studio-quality

**Acceptance Criteria:**
- Detect person in video
- Remove/blur background
- Replace with custom background
- Real-time preview
- Apply to full clip or timeline
- Smooth edges (no artifacts)

**Technical Implementation:**
```
Option A: MediaPipe Selfie Segmentation
- Real-time person segmentation
- Run in browser (WASM) or via Python
- Fast but moderate quality

Option B: Rembg (U2-Net model)
- High-quality background removal
- Frame-by-frame processing
- Slower but better quality

Option C: MODNet
- Specialized for video
- Temporal consistency (no flickering)
- Good balance of speed and quality

Processing Pipeline:
1. Extract frames from video
2. Run segmentation model on each frame
3. Create alpha mask
4. Composite with new background
5. Re-encode to video

Performance:
- GPU acceleration required for real-time
- Pre-render option for high quality
```

### AI Features Architecture

**System Design:**

```
┌─────────────────────────────────────────────────────┐
│                  ClipForge Main App                 │
│                    (Electron/Tauri)                 │
└─────────────────┬───────────────────────────────────┘
                  │
                  ├──> Local Processing
                  │    ├─ FFmpeg (cuts, effects)
                  │    ├─ Whisper (local transcription)
                  │    └─ Audio analysis (pydub, librosa)
                  │
                  ├──> Cloud APIs
                  │    ├─ OpenAI Whisper API
                  │    ├─ AssemblyAI
                  │    └─ Adobe Enhance (optional)
                  │
                  └──> Python Subprocess
                       ├─ ML models (MediaPipe, Rembg)
                       ├─ Audio processing (pydub)
                       └─ Video analysis (OpenCV)
```

**Integration Approach:**

1. **Main Process (Electron/Tauri):**
   - Handles UI and user interactions
   - Manages timeline state
   - Invokes AI processing via IPC

2. **AI Processing Service:**
   - Runs as separate Node.js or Python process
   - Receives jobs via IPC/API calls
   - Returns results asynchronously

3. **Job Queue:**
   - Queue AI jobs (transcription, silence removal, etc.)
   - Process in background
   - Update UI with progress

**Example AI Job Flow:**

```
User clicks "Cut Silences"
  → Main process sends job to AI service
  → AI service analyzes audio
  → Returns cut list with timestamps
  → Main process applies cuts to timeline
  → User previews and confirms
  → Export with cuts applied
```

---

## Tech Stack Analysis

### Desktop Framework Decision

#### Option 1: Electron
**Pros:**
- Mature ecosystem with extensive documentation
- Large community and plugin support
- Works with familiar web technologies (React, Vue)
- Access to Node.js APIs and npm packages
- Easy to integrate FFmpeg via fluent-ffmpeg
- Detailed examples for screen recording (desktopCapturer)
- Hot reload and dev tools readily available

**Cons:**
- Large bundle size (100-200MB+)
- Higher memory usage (~200-300MB base)
- Slower startup time (2-4 seconds)
- Chromium + Node = resource-heavy
- Security considerations (need contextIsolation)

**Pitfalls to Avoid:**
- Not enabling contextIsolation and nodeIntegration properly (security risk)
- Loading large videos in renderer process (use streaming)
- Not optimizing IPC calls (can cause UI freezing)
- Forgetting to handle FFmpeg paths correctly in packaged app
- Not testing packaged app early (dev works, build fails)

**Best For:** Rapid development, familiar stack, extensive third-party libraries

---

#### Option 2: Tauri
**Pros:**
- Small bundle size (20-40MB vs 100-200MB)
- Fast startup time (< 1 second)
- Lower memory footprint (~50-100MB vs 200-300MB)
- Native performance with Rust backend
- Better security model (no Node.js in renderer)
- Modern architecture and growing community

**Cons:**
- Less mature than Electron (fewer examples)
- Rust learning curve if custom commands needed
- Screen recording requires platform-specific Rust code (macOS: AVFoundation, Windows: Windows.Graphics.Capture)
- Smaller plugin ecosystem
- FFmpeg integration requires Rust bindings or system calls
- Fewer community resources for video editing use cases

**Pitfalls to Avoid:**
- Underestimating Rust development time for custom features
- Platform-specific recording APIs are complex (not unified like Electron)
- FFmpeg setup in Rust is less straightforward
- Need to handle cross-platform differences manually
- Testing on multiple platforms is critical

**Best For:** Performance-critical apps, smaller bundle size, willingness to learn Rust

---

### Recommended Choice: **Electron**

**Reasoning:**
Given the 72-hour constraint and need for rapid iteration, Electron is recommended because:
1. **Faster development:** Familiar web stack, no Rust learning curve
2. **Better FFmpeg integration:** fluent-ffmpeg is battle-tested
3. **Screen recording is simpler:** desktopCapturer API is straightforward
4. **More examples:** Video editing with Electron has established patterns
5. **AI integration:** Easier to spawn Python subprocesses for AI features

**Trade-off:** Larger bundle size is acceptable for a desktop video editor where performance and compatibility matter more than download size.

---

### Frontend Framework

#### Option 1: React
**Pros:**
- Largest ecosystem and community
- Component libraries for timeline UI (React DnD, React Beautiful DnD)
- Excellent state management (Redux, Zustand, Jotai)
- Many video player libraries (React Player, Video React)
- Team familiarity (likely)

**Cons:**
- Slightly heavier than alternatives
- Re-render performance requires optimization (React.memo, useMemo)

**Recommended Libraries:**
- State: Zustand (lightweight, simple)
- Drag & Drop: React DnD or @dnd-kit
- Video Player: React Player or native <video>
- Timeline: Custom Canvas or react-timeline-editor

---

#### Option 2: Vue 3
**Pros:**
- Excellent performance out of the box
- Simpler learning curve than React
- Composition API is elegant for complex state
- Good TypeScript support

**Cons:**
- Smaller ecosystem than React
- Fewer timeline-specific libraries

---

#### Option 3: Svelte
**Pros:**
- Best performance (compiles to vanilla JS)
- Smallest bundle size
- Simple, reactive syntax
- Great for custom timeline UI

**Cons:**
- Smallest ecosystem
- Fewer video editing examples
- Less third-party library support

---

**Recommended Choice: React**

**Reasoning:**
- Most likely familiar to developer
- Best ecosystem for drag-and-drop and timeline components
- Easy to find video editing examples
- Good balance of productivity and performance

---

### Media Processing: FFmpeg

**No alternatives considered. FFmpeg is industry standard.**

**Integration Options:**

#### Option 1: fluent-ffmpeg (Node.js)
**Pros:**
- Clean, chainable API
- Well-documented
- Handles complex filter chains
- Progress events for UI updates

**Example:**
```javascript
ffmpeg('input.mp4')
  .setStartTime('00:00:10')
  .setDuration('00:00:30')
  .output('output.mp4')
  .on('progress', (progress) => {
    console.log('Processing: ' + progress.percent + '% done');
  })
  .run();
```

---

#### Option 2: @ffmpeg/ffmpeg (WebAssembly)
**Pros:**
- Runs in browser (no native binaries)
- Cross-platform by default
- Good for simple operations

**Cons:**
- Slower than native FFmpeg (3-5x)
- Limited memory (WASM constraints)
- Not suitable for long videos or complex filters

**Not recommended for this project.**

---

#### Option 3: Direct FFmpeg CLI (child_process)
**Pros:**
- Full control over FFmpeg
- Fastest performance
- No abstraction overhead

**Cons:**
- More verbose code
- Manual progress parsing
- Error handling is harder

**Recommended for complex operations if fluent-ffmpeg is limiting.**

---

**Recommended Choice: fluent-ffmpeg**

**Reasoning:**
- Best developer experience
- Sufficient performance for project needs
- Easy progress tracking for UI
- Handles edge cases well

---

### Timeline UI

#### Option 1: HTML5 Canvas (Fabric.js or Konva.js)
**Pros:**
- Best performance with many clips (10+)
- Smooth animations and interactions
- Full control over rendering
- No DOM overhead

**Cons:**
- More complex implementation
- Accessibility is harder
- Drag-and-drop requires custom logic

**Recommended Libraries:**
- Fabric.js: Higher-level, easier to use
- Konva.js: More modern, React integration (react-konva)

---

#### Option 2: DOM-based (CSS + JavaScript)
**Pros:**
- Simpler to implement
- Standard HTML drag-and-drop
- Easier styling with CSS
- Better accessibility

**Cons:**
- Performance degrades with 20+ clips
- More browser reflows/repaints
- Animations can be choppy

---

#### Option 3: Hybrid (DOM for clips, Canvas for playhead/waveforms)
**Pros:**
- Balance of simplicity and performance
- DOM for clip management (easier)
- Canvas for real-time elements (smoother)

**Cons:**
- Coordination between DOM and Canvas
- Slightly more complex

---

**Recommended Choice: DOM-based for MVP, Canvas for full project if performance issues arise**

**Reasoning:**
- MVP only needs basic timeline (< 10 clips)
- DOM is faster to implement (critical for 72-hour deadline)
- Can refactor to Canvas later if needed

---

### Video Player

#### Option 1: HTML5 `<video>` element
**Pros:**
- Native browser support
- Simple API
- Good performance
- No additional dependencies

**Cons:**
- Limited customization
- Basic controls
- No advanced features (quality selection, speed control)

---

#### Option 2: Video.js
**Pros:**
- Feature-rich player
- Customizable UI
- Plugin ecosystem
- Good documentation

**Cons:**
- 200KB+ library
- May be overkill for MVP

---

#### Option 3: Plyr
**Pros:**
- Lightweight (~30KB)
- Modern, clean UI
- Easy customization
- Good performance

**Cons:**
- Less feature-rich than Video.js

---

**Recommended Choice: HTML5 `<video>` for MVP, Video.js if advanced features needed**

**Reasoning:**
- Native <video> is sufficient for preview
- Saves development time
- Can upgrade later if needed

---

### State Management

#### Option 1: Zustand
**Pros:**
- Tiny (1KB)
- Simple API
- No boilerplate
- Good TypeScript support
- Sufficient for most apps

**Example:**
```javascript
const useTimelineStore = create((set) => ({
  clips: [],
  playheadPosition: 0,
  addClip: (clip) => set((state) => ({ clips: [...state.clips, clip] })),
  updatePlayhead: (position) => set({ playheadPosition: position }),
}));
```

---

#### Option 2: Redux Toolkit
**Pros:**
- Industry standard
- Excellent DevTools
- Time-travel debugging
- Middleware support

**Cons:**
- More boilerplate
- Steeper learning curve
- Overkill for this project

---

#### Option 3: Jotai
**Pros:**
- Atomic state management
- Minimal boilerplate
- Great for derived state

**Cons:**
- Less familiar to most developers

---

**Recommended Choice: Zustand**

**Reasoning:**
- Simplest API
- Sufficient for timeline, clips, media library state
- Fast to implement
- Easy to test

---

## Complete Tech Stack Recommendation

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Desktop Framework** | Electron | Faster development, better FFmpeg integration, 72-hour constraint |
| **Frontend** | React | Largest ecosystem, team familiarity, drag-and-drop libraries |
| **State Management** | Zustand | Simple, lightweight, sufficient for project needs |
| **Media Processing** | FFmpeg (fluent-ffmpeg) | Industry standard, clean API, progress events |
| **Timeline UI (MVP)** | DOM-based (HTML/CSS) | Faster to implement, sufficient for < 10 clips |
| **Timeline UI (Full)** | Canvas (Konva.js + react-konva) if needed | Performance optimization if DOM struggles |
| **Video Player** | HTML5 `<video>` | Native, simple, sufficient for preview |
| **Drag & Drop** | React DnD or @dnd-kit | Well-tested, flexible, good DX |
| **Build Tool** | Vite | Fast dev server, modern bundling |
| **Packaging** | electron-builder | Standard tool, supports macOS/Windows, auto-updates |
| **AI Processing (Phase 3)** | Python subprocess + Whisper/OpenCV | Best ML libraries, easy to integrate with Electron |

---

## Project Timeline & Milestones

### Day 1: Monday, October 27 (Today)
**Goal: MVP Foundation**

**Morning (9 AM - 12 PM):**
- Set up Electron + React + Vite project
- Configure electron-builder
- Install dependencies (fluent-ffmpeg, Zustand)
- Create basic app shell and window

**Afternoon (1 PM - 5 PM):**
- Implement video import (drag & drop + file picker)
- Build basic timeline UI (DOM-based)
- Display imported clips on timeline

**Evening (6 PM - 10 PM):**
- Implement video preview player
- Connect player to timeline selection
- Basic playback controls (play/pause)

**End of Day Checkpoint:**
- ✓ App launches
- ✓ Can import videos
- ✓ Timeline shows clips
- ✓ Player shows selected clip

---

### Day 2: Tuesday, October 28 (MVP DEADLINE)
**Goal: Complete MVP by 10:59 PM CT**

**Morning (9 AM - 12 PM):**
- Implement trim functionality (in/out points)
- Connect trim UI to clip state
- Preview trimmed clips

**Afternoon (1 PM - 5 PM):**
- Implement FFmpeg export pipeline
- Test export with single clip
- Test export with trimmed clip
- Fix any export issues

**Evening (6 PM - 9 PM):**
- Package app with electron-builder
- Test packaged app (not just dev mode)
- Fix packaging issues
- Final MVP testing

**9 PM - 10:59 PM:**
- Final bug fixes
- Submit MVP checkpoint
- Document any known issues

**MVP DEADLINE: 10:59 PM CT**

---

### Day 3: Wednesday, October 29 (Full Project Deadline)
**Goal: Complete all Phase 2 features by 10:59 PM CT**

**Morning (9 AM - 12 PM):**
- Implement screen recording (desktopCapturer)
- Implement webcam recording (getUserMedia)
- Test recording → timeline flow

**Afternoon (1 PM - 5 PM):**
- Implement multiple clip sequencing
- Add clip split functionality
- Add delete functionality
- Implement multiple tracks (2 tracks minimum)

**Evening (6 PM - 9 PM):**
- Implement timeline zoom
- Add snap-to-grid
- Real-time preview of full timeline
- Export with multiple clips
- Resolution options

**9 PM - 10:59 PM:**
- Final testing (all test scenarios)
- Package final app
- Record demo video (3-5 min)
- Prepare README and documentation
- Submit final project

**FINAL DEADLINE: 10:59 PM CT**

---

### Post-Submission: Stretch Goals (Phase 3)
**Start immediately after Wednesday submission**

**Day 1 (Thursday, Oct 30):**
- Morning: Keyboard shortcuts implementation
- Afternoon: Undo/redo functionality
- Evening: Auto-save project state

**Day 2-3 (Friday-Saturday):**
- Audio controls (volume, fade)
- Audio waveform visualization
- Text overlays (basic)

**Day 4-5 (Sunday-Monday):**
- Transitions (fade, crossfade)
- Filters & effects (brightness, contrast, saturation)
- Speed control

**Day 6-7 (If time permits):**
- Text animations
- Export presets for platforms
- Additional effects

---

### Post-Stretch Goals: AI Features (Phase 4)
**Only start after stretch goals are implemented**

**Priority Order:**
1. Cut Silences (highest impact, easiest implementation)
2. Remove Filler Words (high impact, moderate complexity)
3. Auto Transcription (enables other features)
4. Cut Bad Takes (depends on transcription)
5. Enhance Audio (nice-to-have)
6. Jump Cut Zoom (visual polish)
7. Make Shorts (complex, lower priority)
8. AI Background (most complex, lowest priority)

**Implementation Approach:**
- Start with simplest AI features first
- Use OpenAI Whisper API for transcription (faster than local)
- FFmpeg audio filters for silence/filler removal
- Python subprocess for ML-heavy tasks
- Add AI features one at a time with testing

---

## Risk Assessment

### High-Risk Items

| Risk | Impact | Mitigation |
|------|--------|------------|
| **FFmpeg encoding failures** | Can't export (critical) | Test export early (Day 1 evening), have fallback strategy |
| **Screen recording doesn't work** | Missing core feature | Use getDisplayMedia() as fallback, test on Day 2 morning |
| **Timeline performance issues** | Poor UX | Start with DOM, switch to Canvas if needed |
| **Packaging fails** | Can't submit | Test packaged app daily, don't wait until deadline |
| **Memory leaks during editing** | App crashes | Monitor memory, implement cleanup on clip removal |

### Medium-Risk Items

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Complex trim logic bugs** | Annoying but not critical | Thorough testing, simple implementation first |
| **Audio/video sync issues** | Quality issue | Use standard video elements, test early |
| **Cross-platform differences** | Works on one OS, not another | Test on both Mac/Windows if possible |
| **Multiple clip export fails** | Limits functionality | Start with single clip, add complexity gradually |

### Low-Risk Items

| Risk | Impact | Mitigation |
|------|--------|------------|
| **UI polish** | Looks rough but works | Focus on functionality, polish if time permits |
| **Advanced timeline features** | Nice-to-have | Implement only if ahead of schedule |
| **Cloud upload** | Bonus feature | Skip if time-constrained |

---

## Testing Checklist

### MVP Testing (Tuesday)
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
- [ ] Packaged app runs outside dev environment
- [ ] Packaged app works on cold start

### Full Project Testing (Wednesday)
**Recording:**
- [ ] Screen recording captures full screen
- [ ] Screen recording captures specific window
- [ ] Webcam recording accesses camera
- [ ] Webcam + screen records simultaneously
- [ ] Audio records from microphone
- [ ] Recordings auto-add to timeline

**Timeline:**
- [ ] Drag clip from media library to timeline
- [ ] Reorder clips on timeline
- [ ] Trim clips by dragging edges
- [ ] Split clip at playhead
- [ ] Delete clip from timeline
- [ ] Add clip to Track 2 (overlay)
- [ ] Zoom in on timeline
- [ ] Zoom out on timeline
- [ ] Snap-to-grid works

**Preview:**
- [ ] Real-time preview shows timeline composition
- [ ] Play button starts playback
- [ ] Pause button stops playback
- [ ] Spacebar toggles play/pause
- [ ] Scrubbing updates preview in real-time
- [ ] Audio plays synchronized
- [ ] Playhead moves smoothly

**Export:**
- [ ] Export 2-minute video with 3 clips
- [ ] Export at 720p
- [ ] Export at 1080p
- [ ] Progress bar shows accurate progress
- [ ] Cancel export works
- [ ] Exported video plays correctly
- [ ] File size is reasonable

**Performance:**
- [ ] Timeline responsive with 10+ clips
- [ ] No dropped frames during playback
- [ ] Export completes without crashes
- [ ] App launch < 5 seconds
- [ ] No memory leaks after 15-min session

**Cross-Platform (if possible):**
- [ ] Test on macOS
- [ ] Test on Windows

---

## Success Metrics

### MVP Success (Must-Have)
- ✅ All 7 MVP requirements complete
- ✅ Packaged app launches and runs
- ✅ Can import, trim, and export single video
- ✅ Submitted by 10:59 PM CT on Tuesday

### Full Project Success (Must-Have)
- ✅ All recording features work
- ✅ Timeline supports multiple clips and tracks
- ✅ Preview shows real-time composition
- ✅ Export handles multiple clips
- ✅ Performance targets met
- ✅ Demo video recorded
- ✅ Submitted by 10:59 PM CT on Wednesday

### Stretch Goals Success (Post-Submission)
- 🎯 Keyboard shortcuts working
- 🎯 Undo/redo implemented
- 🎯 Auto-save functional
- 🎯 Audio controls (volume, fade)
- 🎯 Basic text overlays
- 🎯 At least 2 transitions

### AI Features Success (After Stretch Goals)
- 🤖 Cut silences working
- 🤖 Remove filler words
- 🤖 Auto transcription
- 🤖 At least 3 AI features implemented

---

## Phase 4 Implementation: AI Feature Roadmap

**Start ONLY after completing Phase 3 (Stretch Goals)**

### Phase 4A: Foundation (Days 1-2)
1. Set up Python subprocess integration
2. Implement job queue for AI tasks
3. Add OpenAI Whisper API integration
4. Test transcription pipeline

### Phase 4B: Quick Wins (Days 3-5)
1. Cut Silences (FFmpeg audio filters)
2. Remove Filler Words (transcript + audio splicing)
3. Enhance Audio (FFmpeg filters)

### Phase 4C: ML Features (Days 6-10)
1. Cut Bad Takes (audio analysis + transcript)
2. Jump Cut Zoom (visual effects)
3. Make Shorts (segment scoring)

### Phase 4D: Advanced (Days 11+)
1. AI Background (MediaPipe or MODNet)
2. Custom ML model fine-tuning
3. Performance optimization

---

## Appendix: Code Examples

### Example: FFmpeg Multi-Clip Export

```javascript
import ffmpeg from 'fluent-ffmpeg';

function exportTimeline(clips, outputPath, resolution = '1080p') {
  const command = ffmpeg();

  // Add inputs
  clips.forEach((clip) => {
    command.input(clip.filePath);
  });

  // Build filter complex for trimming and concatenation
  let filterComplex = '';
  clips.forEach((clip, index) => {
    const startTime = clip.inPoint || 0;
    const duration = (clip.outPoint || clip.duration) - startTime;

    filterComplex += `[${index}:v]trim=start=${startTime}:duration=${duration},setpts=PTS-STARTPTS[v${index}]; `;
    filterComplex += `[${index}:a]atrim=start=${startTime}:duration=${duration},asetpts=PTS-STARTPTS[a${index}]; `;
  });

  // Concatenate all clips
  const videoInputs = clips.map((_, i) => `[v${i}]`).join('');
  const audioInputs = clips.map((_, i) => `[a${i}]`).join('');
  filterComplex += `${videoInputs}concat=n=${clips.length}:v=1:a=0[outv]; `;
  filterComplex += `${audioInputs}concat=n=${clips.length}:v=0:a=1[outa]`;

  // Set resolution
  const resolutions = {
    '720p': '1280x720',
    '1080p': '1920x1080',
  };
  const size = resolutions[resolution] || resolutions['1080p'];

  command
    .complexFilter(filterComplex)
    .outputOptions(['-map', '[outv]', '-map', '[outa]'])
    .size(size)
    .output(outputPath)
    .on('progress', (progress) => {
      console.log(`Processing: ${progress.percent}% done`);
      // Update UI progress bar
    })
    .on('end', () => {
      console.log('Export complete!');
    })
    .on('error', (err) => {
      console.error('Export error:', err);
    })
    .run();
}
```

### Example: Screen Recording with Electron

```javascript
// Main process
const { desktopCapturer } = require('electron');

async function getScreenSources() {
  const sources = await desktopCapturer.getSources({
    types: ['window', 'screen'],
  });
  return sources;
}

// Renderer process
async function startScreenRecording() {
  const sources = await ipcRenderer.invoke('get-screen-sources');

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      mandatory: {
        chromeMediaSource: 'desktop',
        chromeMediaSourceId: sources[0].id,
      },
    },
  });

  const mediaRecorder = new MediaRecorder(stream, {
    mimeType: 'video/webm;codecs=vp9',
  });

  const chunks = [];
  mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
  mediaRecorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    // Save blob to file
  };

  mediaRecorder.start();
  return mediaRecorder;
}
```

### Example: Zustand Timeline Store

```javascript
import create from 'zustand';

const useTimelineStore = create((set, get) => ({
  clips: [],
  selectedClipId: null,
  playheadPosition: 0,
  isPlaying: false,

  addClip: (clip) => set((state) => ({
    clips: [...state.clips, { ...clip, id: Date.now() }],
  })),

  removeClip: (clipId) => set((state) => ({
    clips: state.clips.filter((c) => c.id !== clipId),
  })),

  updateClip: (clipId, updates) => set((state) => ({
    clips: state.clips.map((c) =>
      c.id === clipId ? { ...c, ...updates } : c
    ),
  })),

  setSelectedClip: (clipId) => set({ selectedClipId: clipId }),

  setPlayheadPosition: (position) => set({ playheadPosition: position }),

  togglePlayback: () => set((state) => ({ isPlaying: !state.isPlaying })),

  splitClipAtPlayhead: (clipId) => {
    const { clips, playheadPosition } = get();
    const clip = clips.find((c) => c.id === clipId);
    if (!clip) return;

    const splitTime = playheadPosition - clip.startTime;
    if (splitTime <= 0 || splitTime >= clip.duration) return;

    const clip1 = {
      ...clip,
      duration: splitTime,
      outPoint: clip.inPoint + splitTime,
    };

    const clip2 = {
      ...clip,
      id: Date.now(),
      startTime: clip.startTime + splitTime,
      duration: clip.duration - splitTime,
      inPoint: clip.inPoint + splitTime,
    };

    set((state) => ({
      clips: state.clips
        .filter((c) => c.id !== clipId)
        .concat([clip1, clip2])
        .sort((a, b) => a.startTime - b.startTime),
    }));
  },
}));

export default useTimelineStore;
```

---

## Conclusion

This PRD provides a comprehensive roadmap for building ClipForge across four phases:

1. **Phase 1 (MVP):** Proves core functionality - import, trim, export (Tuesday 10:59 PM CT)
2. **Phase 2 (Core Features):** Delivers complete video editor - recording, multi-clip editing, professional export (Wednesday 10:59 PM CT)
3. **Phase 3 (Stretch Goals):** Polish with text overlays, transitions, audio controls, keyboard shortcuts, undo/redo (Post-submission)
4. **Phase 4 (AI Features):** Enhances with intelligent automation - transcription, silence removal, bad take detection (After stretch goals)

**Key Success Factors:**
- **Focus ruthlessly on MVP first** - Tuesday deadline is non-negotiable
- **Test packaged app early and often** - Don't wait until the last minute
- **Use proven technologies** - Electron, React, FFmpeg (speed over novelty)
- **Prioritize stretch goals over AI** - Polish the core experience first
- **Ship working software** over feature completeness

**Development Priority:**
```
Phase 1 (Must Have) → Phase 2 (Must Have) → Phase 3 (Should Have) → Phase 4 (Nice to Have)
```

**Remember:**
- A simple, working video editor beats a feature-rich app that crashes
- Focus on the core loop: **Record → Import → Arrange → Export**
- Stretch goals add polish, AI features add magic - but only after core works perfectly

**Submission Checklist:**
- ✅ Packaged app runs without dev environment
- ✅ Demo video (3-5 min) shows all features
- ✅ GitHub repo with clear README
- ✅ All Phase 1 & 2 requirements met

Good luck! You've got this. 🚀
