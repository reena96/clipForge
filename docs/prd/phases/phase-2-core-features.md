# Phase 2: Core Features

**Version:** 1.0
**Last Updated:** October 27, 2025
**Deadline:** Wednesday, October 29 at 10:59 PM CT
**Status:** Full Project Requirements

---

## Overview

Phase 2 builds on the MVP foundation to create a complete, production-ready video editor. This phase adds recording capabilities, advanced timeline editing, multi-clip sequencing, and professional export options.

**Core Objective:** Transform the MVP into a full-featured desktop video editor with recording, multi-track timeline, and professional export capabilities.

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Phase 1: MVP](./phase-1-mvp.md)
- [Phase 3: Stretch Goals](./phase-3-stretch-goals.md)
- [Recording Feature](../features/recording.md)
- [Timeline Editing](../features/timeline-editing.md)
- [Export Feature](../features/export.md)

---

## Feature Categories

Phase 2 is organized into five major feature categories:

1. **Recording Features** - Screen, webcam, and audio capture
2. **Timeline Editor** - Advanced multi-clip editing
3. **Preview & Playback** - Real-time composition preview
4. **Import & Media Management** - Enhanced media library
5. **Export & Sharing** - Professional export options

---

## 1. Recording Features

### Overview
Enable creators to record content directly in the app without switching to external tools.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Screen Recording** | ✓ Full screen capture<br>✓ Window selection<br>✓ Record button starts/stops<br>✓ Recording saves to disk<br>✓ Auto-adds to timeline | Electron: `desktopCapturer` API<br>Tauri: Platform-specific (AVFoundation/Windows.Graphics.Capture)<br>Alternative: `getDisplayMedia()` |
| **Webcam Recording** | ✓ Camera device selection<br>✓ Live preview before recording<br>✓ Record button starts/stops<br>✓ Recording saves to disk<br>✓ Auto-adds to timeline | Use `navigator.mediaDevices.getUserMedia()`<br>Works in both Electron and Tauri |
| **Screen + Webcam** | ✓ Both streams record simultaneously<br>✓ Picture-in-picture layout<br>✓ Synchronized playback<br>✓ Single output file or separate files<br>✓ Position/size control for webcam overlay | Combine MediaStreams using Canvas or MediaRecorder API |
| **Audio Capture** | ✓ Microphone selection<br>✓ Audio level indicator<br>✓ Synchronized with video<br>✓ Clear audio quality<br>✓ No drift or sync issues | Use `getUserMedia()` with audio constraints |

### Implementation Priority

**P0 (Must Have):**
- Screen recording (full screen)
- Webcam recording
- Audio capture

**P1 (Should Have):**
- Window selection
- Screen + webcam simultaneous
- Audio level meter

**P2 (Nice to Have):**
- Recording countdown timer
- Recording annotations

See [Recording Feature](../features/recording.md) for detailed implementation guide.

---

## 2. Timeline Editor Features

### Overview
Transform the basic timeline into a professional multi-clip editor with advanced manipulation capabilities.

### Features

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

### Implementation Priority

**P0 (Must Have):**
- Drag clips to timeline
- Arrange clips in sequence
- Trim on timeline
- Split clips
- Delete clips
- Multiple tracks (2 minimum)

**P1 (Should Have):**
- Timeline zoom
- Snap functionality
- Visual timeline ruler

**P2 (Nice to Have):**
- Grid overlay
- Clip grouping
- Track muting

See [Timeline Editing](../features/timeline-editing.md) for detailed implementation guide.

---

## 3. Preview & Playback Features

### Overview
Real-time preview of the complete timeline composition with professional playback controls.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Real-time Preview** | ✓ Shows current timeline composition<br>✓ Updates when clips change<br>✓ Smooth playback at 30fps<br>✓ All tracks composited correctly<br>✓ No lag or stutter | Generate preview in real-time or use pre-rendering |
| **Play/Pause Controls** | ✓ Spacebar toggles play/pause<br>✓ Play button in UI<br>✓ Playhead moves smoothly<br>✓ Timeline scrolls to follow playhead<br>✓ Loop option available | Update playhead position using requestAnimationFrame |
| **Scrubbing** | ✓ Click timeline to jump<br>✓ Drag playhead to any position<br>✓ Preview updates in real-time<br>✓ Frame-accurate positioning<br>✓ Smooth scrubbing performance | Use `currentTime` property on video elements |
| **Synchronized Audio** | ✓ Audio plays with video<br>✓ No audio/video drift<br>✓ Multiple audio tracks mix correctly<br>✓ Volume controls work<br>✓ Mute option available | Use Web Audio API for mixing or rely on video elements |
| **Preview Window** | ✓ Shows frame at playhead<br>✓ Updates during scrubbing<br>✓ Correct resolution maintained<br>✓ Aspect ratio preserved<br>✓ Full-screen option | Use canvas or video element for rendering |

### Implementation Priority

**P0 (Must Have):**
- Real-time preview
- Play/pause controls
- Scrubbing
- Synchronized audio

**P1 (Should Have):**
- Loop playback
- Full-screen preview
- Playback speed control

---

## 4. Import & Media Management Features

### Overview
Enhanced media library with comprehensive format support and asset management.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Multi-format Drag & Drop** | ✓ MP4, MOV, WebM supported<br>✓ Multiple files at once<br>✓ Visual drop zone<br>✓ Error handling for unsupported formats<br>✓ Progress indicator for large files | Use File API and validate MIME types |
| **File Picker** | ✓ Native OS file dialog<br>✓ Multi-select enabled<br>✓ File type filters<br>✓ Cancel handling<br>✓ Recent files list (stretch) | Electron: `dialog.showOpenDialog()`<br>Tauri: `dialog::FileDialogBuilder` |
| **Media Library Panel** | ✓ Grid or list view<br>✓ Shows all imported clips<br>✓ Search/filter functionality<br>✓ Sort options (name, date, duration)<br>✓ Delete from library option | State management for media assets |
| **Thumbnail Previews** | ✓ Generate thumbnail from first frame<br>✓ Thumbnail loads quickly<br>✓ Consistent size in library<br>✓ Cached for performance<br>✓ Regenerate option | Use canvas to extract frame at t=0 |
| **Metadata Display** | ✓ Duration (MM:SS)<br>✓ Resolution (1920x1080)<br>✓ File size (MB)<br>✓ Format (MP4, MOV)<br>✓ Hover tooltip or info panel | Use ffprobe or browser APIs to extract metadata |

See [Media Management](../features/media-management.md) for detailed implementation guide.

---

## 5. Export & Sharing Features

### Overview
Professional export pipeline with quality options and progress tracking.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Export to MP4** | ✓ Export button triggers workflow<br>✓ FFmpeg stitches clips<br>✓ Applies trims and cuts<br>✓ Output is valid MP4<br>✓ No quality loss (or configurable) | Use fluent-ffmpeg with filter_complex for multiple clips |
| **Resolution Options** | ✓ 720p (1280x720)<br>✓ 1080p (1920x1080)<br>✓ Source resolution<br>✓ Custom resolution input<br>✓ Aspect ratio maintained | FFmpeg scale filter |
| **Progress Indicator** | ✓ Progress bar shows %<br>✓ Estimated time remaining<br>✓ Cancel option<br>✓ Error handling<br>✓ Success notification | Listen to FFmpeg progress events |
| **Save to File System** | ✓ Native save dialog<br>✓ Default filename with timestamp<br>✓ Overwrite warning<br>✓ Success confirmation<br>✓ Open in folder option | Electron: `dialog.showSaveDialog()`<br>Tauri: Save dialog API |
| **Cloud Upload (Bonus)** | ✓ Google Drive integration<br>✓ Dropbox integration<br>✓ Upload progress<br>✓ Shareable link generated<br>✓ Error handling | Use OAuth + cloud provider APIs |

### Implementation Priority

**P0 (Must Have):**
- Multi-clip export to MP4
- Resolution options (720p, 1080p, source)
- Progress indicator
- Native save dialog

**P1 (Should Have):**
- Cancel export
- Error recovery
- Quality presets

**P2 (Nice to Have):**
- Cloud upload
- Batch export

See [Export Feature](../features/export.md) for detailed implementation guide.

---

## Performance Targets

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| **Timeline Responsiveness** | Smooth with 10+ clips | No dropped frames during interaction |
| **Preview Playback** | 30fps minimum | Use performance.now() to measure frame time |
| **Export Speed** | No crashes, reasonable time | Test with 2-min video, multiple clips |
| **App Launch Time** | Under 5 seconds | Measure from click to usable UI |
| **Memory Leaks** | None during 15+ min session | Monitor with DevTools/Activity Monitor |
| **Exported File Size** | Not bloated (< 2x source) | Compare output size to input |

---

## Testing Checklist

### Recording Tests
- [ ] Screen recording captures full screen
- [ ] Screen recording captures specific window
- [ ] Webcam recording accesses camera
- [ ] Webcam + screen records simultaneously
- [ ] Audio records from microphone
- [ ] Recordings auto-add to timeline

### Timeline Tests
- [ ] Drag clip from media library to timeline
- [ ] Reorder clips on timeline
- [ ] Trim clips by dragging edges
- [ ] Split clip at playhead
- [ ] Delete clip from timeline
- [ ] Add clip to Track 2 (overlay)
- [ ] Zoom in on timeline
- [ ] Zoom out on timeline
- [ ] Snap-to-grid works

### Preview Tests
- [ ] Real-time preview shows timeline composition
- [ ] Play button starts playback
- [ ] Pause button stops playback
- [ ] Spacebar toggles play/pause
- [ ] Scrubbing updates preview in real-time
- [ ] Audio plays synchronized
- [ ] Playhead moves smoothly

### Export Tests
- [ ] Export 2-minute video with 3 clips
- [ ] Export at 720p
- [ ] Export at 1080p
- [ ] Progress bar shows accurate progress
- [ ] Cancel export works
- [ ] Exported video plays correctly
- [ ] File size is reasonable

### Performance Tests
- [ ] Timeline responsive with 10+ clips
- [ ] No dropped frames during playback
- [ ] Export completes without crashes
- [ ] App launch < 5 seconds
- [ ] No memory leaks after 15-min session

---

## Timeline

### Day 3: Wednesday, October 29 (Full Project Deadline)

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

**Final Push (9 PM - 10:59 PM):**
- Final testing (all test scenarios)
- Package final app
- Record demo video (3-5 min)
- Prepare README and documentation
- Submit final project

**FINAL DEADLINE: 10:59 PM CT**

---

## Risk Assessment

### High-Risk Items

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Screen recording doesn't work** | Missing core feature | Use getDisplayMedia() as fallback, test early on Day 3 morning |
| **Multi-clip export fails** | Cannot demonstrate full features | Start with simple concatenation, add complexity gradually |
| **Timeline performance degrades** | Poor UX with multiple clips | Optimize rendering, consider Canvas if DOM is slow |
| **Audio/video sync issues** | Quality problem | Test synchronization early, use standard approaches |

### Medium-Risk Items

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Complex timeline interactions** | Buggy editing experience | Keep interactions simple, test thoroughly |
| **FFmpeg filter complexity** | Export quality issues | Use well-tested filter chains, validate output |
| **Cross-platform recording differences** | Works on one OS, not another | Test on target platform early |

---

## Success Metrics

### Must-Have (Phase 2 Pass)
- ✅ All recording features work (screen, webcam, audio)
- ✅ Timeline supports multiple clips and tracks
- ✅ Preview shows real-time composition
- ✅ Export handles multiple clips correctly
- ✅ Performance targets met
- ✅ Demo video recorded and submitted
- ✅ Submitted by 10:59 PM CT on Wednesday

### Quality Indicators
- No crashes during normal workflow
- Smooth playback with 5+ clips
- Export completes in reasonable time
- Professional-looking demo video

---

## Dependencies

**Requires:**
- Phase 1 MVP complete and approved
- FFmpeg installed/bundled
- Camera/microphone permissions (for recording)

**Blocks:**
- Phase 3 (Stretch Goals) cannot start until Phase 2 is submitted

---

## Next Steps

After Phase 2 submission:
1. Wait for project evaluation/feedback
2. Begin [Phase 3: Stretch Goals](./phase-3-stretch-goals.md)
3. Add polish features: text overlays, transitions, audio controls

---

**Related Documentation:**
- [Recording Feature](../features/recording.md) - Screen and webcam capture
- [Timeline Editing](../features/timeline-editing.md) - Multi-clip editing
- [Export Feature](../features/export.md) - Professional export pipeline
- [Testing Strategy](../operations/testing-strategy.md) - Comprehensive testing guide
