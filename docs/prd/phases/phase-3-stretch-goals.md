# Phase 3: Stretch Goals

**Version:** 1.0
**Last Updated:** October 27, 2025
**Timeline:** Post-submission (After Phase 2 complete)
**Priority:** Before Phase 4 (AI Features)

---

## Overview

Phase 3 adds polish, professional features, and workflow enhancements to ClipForge. These features transform the functional editor into a polished, production-ready tool that can compete with professional software.

**Core Objective:** Add professional polish, effects, and workflow improvements to enhance user experience and productivity.

**IMPORTANT:** Implement these ONLY after submitting Phase 1 & 2. These features are prioritized BEFORE AI features (Phase 4).

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Phase 2: Core Features](./phase-2-core-features.md)
- [Phase 4: AI Features](./phase-4-ai-features.md)
- [Effects & Transitions](../features/effects-transitions.md)
- [Audio Controls](../features/audio-controls.md)

---

## Feature Categories

Phase 3 is organized into seven enhancement areas:

1. **Text Overlays & Typography** - Titles, captions, and text styling
2. **Transitions** - Professional clip transitions
3. **Audio Controls** - Volume, fade, mixing
4. **Filters & Effects** - Color grading and visual effects
5. **Export Presets** - Platform-specific optimization
6. **Keyboard Shortcuts** - Power user efficiency
7. **Auto-Save & Projects** - Workflow improvements

---

## 1. Text Overlays & Typography

### Overview
Add professional titles, captions, and text overlays to videos.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Text Layer on Timeline** | ✓ Add text as separate track<br>✓ Position on video (top, center, bottom)<br>✓ Drag to adjust timing<br>✓ Preview in real-time | Use HTML5 canvas or CSS overlays |
| **Custom Fonts** | ✓ System font selection<br>✓ Google Fonts integration<br>✓ Font size adjustment<br>✓ Font color picker<br>✓ Bold, italic, underline | Web Font Loader for Google Fonts |
| **Text Animations** | ✓ Fade in/out<br>✓ Slide in from edges<br>✓ Typewriter effect<br>✓ Scale animation<br>✓ Configurable duration | CSS animations or canvas frame-by-frame |
| **Text Styling** | ✓ Stroke/outline<br>✓ Shadow/glow<br>✓ Background box<br>✓ Opacity control<br>✓ Alignment (left/center/right) | CSS text effects or canvas rendering |

### Implementation Notes

**Rendering Approach:**
- Render text overlays using HTML5 Canvas for preview
- Composite text layer with video during export using FFmpeg `drawtext` filter
- Store text objects in timeline state with timing and styling properties

**FFmpeg drawtext Example:**
```bash
ffmpeg -i input.mp4 -vf "drawtext=text='Hello World':fontfile=/path/to/font.ttf:fontsize=48:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2" output.mp4
```

### Priority
- P1: Basic text overlay (position, color, size)
- P2: Text animations
- P3: Advanced styling (shadows, outlines)

---

## 2. Transitions Between Clips

### Overview
Smooth transitions between clips for professional-looking edits.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Fade Transitions** | ✓ Fade to black<br>✓ Fade to white<br>✓ Cross-fade between clips<br>✓ Adjustable duration (0.5s - 2s)<br>✓ Preview in timeline | FFmpeg fade filter |
| **Slide Transitions** | ✓ Slide left/right/up/down<br>✓ Smooth motion<br>✓ Configurable speed<br>✓ Preview | FFmpeg xfade filter with slide |
| **Wipe Transitions** | ✓ Horizontal/vertical wipe<br>✓ Diagonal wipe<br>✓ Circular wipe<br>✓ Adjustable direction | FFmpeg xfade filter variants |
| **Transition UI** | ✓ Drag transition between clips<br>✓ Visual indicator on timeline<br>✓ Properties panel<br>✓ Preview before applying | Custom timeline UI element |

### Implementation Example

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

### Priority
- P1: Fade and cross-fade
- P2: Slide transitions
- P3: Wipe and custom transitions

See [Effects & Transitions](../features/effects-transitions.md) for complete guide.

---

## 3. Audio Controls

### Overview
Professional audio mixing, volume control, and fade capabilities.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Volume Adjustment** | ✓ Volume slider per clip (0-200%)<br>✓ Visual volume indicator<br>✓ Mute button<br>✓ Preview audio level<br>✓ Normalize option | FFmpeg volume filter |
| **Audio Fade** | ✓ Fade in at clip start<br>✓ Fade out at clip end<br>✓ Adjustable duration<br>✓ Exponential/linear curves<br>✓ Visual waveform | FFmpeg afade filter |
| **Audio Waveform** | ✓ Display waveform on timeline<br>✓ Zoom in/out on waveform<br>✓ Visual indication of volume<br>✓ Color-coded by audio level<br>✓ Cached for performance | Web Audio API + Canvas rendering |
| **Audio Mixing** | ✓ Mix multiple audio tracks<br>✓ Balance between tracks<br>✓ Master volume control<br>✓ Prevent clipping<br>✓ Audio ducking (lower one when other plays) | FFmpeg amix filter |

### Implementation Examples

**Volume Adjustment:**
```javascript
ffmpeg()
  .input('input.mp4')
  .audioFilters('volume=1.5') // 150% volume
  .output('output.mp4');
```

**Fade In/Out:**
```javascript
ffmpeg()
  .input('input.mp4')
  .audioFilters([
    'afade=t=in:st=0:d=2',      // Fade in for 2s
    'afade=t=out:st=58:d=2'     // Fade out for 2s
  ])
  .output('output.mp4');
```

### Priority
- P1: Volume adjustment and mute
- P2: Audio fade in/out
- P3: Waveform visualization and mixing

See [Audio Controls](../features/audio-controls.md) for complete guide.

---

## 4. Filters & Effects

### Overview
Color grading, visual effects, and speed control for creative editing.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Color Adjustment** | ✓ Brightness (-100 to +100)<br>✓ Contrast (0-200%)<br>✓ Saturation (0-200%)<br>✓ Hue rotation (0-360°)<br>✓ Real-time preview | FFmpeg eq/hue filters |
| **Color Grading** | ✓ Preset LUTs (Cinematic, Warm, Cool)<br>✓ Temperature adjustment<br>✓ Tint adjustment<br>✓ Vibrance<br>✓ Import custom LUTs | FFmpeg lut3d filter |
| **Visual Effects** | ✓ Blur (Gaussian blur)<br>✓ Sharpen<br>✓ Vignette<br>✓ Black & white<br>✓ Sepia tone | FFmpeg various filters |
| **Speed Control** | ✓ Slow motion (0.25x - 1x)<br>✓ Fast forward (1x - 4x)<br>✓ Smooth playback<br>✓ Audio pitch correction<br>✓ Frame blending for smoothness | FFmpeg setpts filter |

### Implementation Examples

**Color Correction:**
```javascript
ffmpeg()
  .input('input.mp4')
  .videoFilters([
    'eq=brightness=0.1:contrast=1.2:saturation=1.1',
    'hue=h=10' // Hue shift
  ])
  .output('output.mp4');
```

**Speed Adjustment (2x faster):**
```javascript
ffmpeg()
  .input('input.mp4')
  .videoFilters('setpts=0.5*PTS')
  .audioFilters('atempo=2.0')
  .output('output.mp4');
```

### Priority
- P1: Basic color adjustments (brightness, contrast, saturation)
- P2: Speed control
- P3: Advanced effects and LUTs

---

## 5. Export Presets for Platforms

### Overview
One-click export optimization for popular social media platforms.

### Platform Specifications

| Platform | Resolution | Aspect Ratio | Bitrate | FPS | Max Duration |
|----------|-----------|--------------|---------|-----|--------------|
| **YouTube** | 1080p | 16:9 | 8 Mbps | 30/60 | Unlimited |
| **Instagram Feed** | 1080x1080 | 1:1 | 3.5 Mbps | 30 | 60s |
| **Instagram Reels** | 1080x1920 | 9:16 | 3.5 Mbps | 30 | 90s |
| **TikTok** | 1080x1920 | 9:16 | 3 Mbps | 30 | 10min |
| **Twitter** | 1080x1080 | 1:1 | 2 Mbps | 30 | 2min 20s |
| **LinkedIn** | 1080p | 16:9 | 5 Mbps | 30 | 10min |

### Implementation Notes
- Preset dropdown in export dialog
- Auto-configure resolution, bitrate, FPS based on selection
- Warn if video exceeds platform duration limit
- Add platform logo to preset for easy identification
- Option to crop/letterbox for aspect ratio conversion

### Priority
- P1: YouTube, Instagram Feed, TikTok
- P2: Twitter, LinkedIn
- P3: Custom presets

---

## 6. Keyboard Shortcuts

### Overview
Power user efficiency through comprehensive keyboard shortcuts.

### Shortcut Map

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

### Implementation Example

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

### Priority
- P1: Playback and navigation shortcuts
- P2: Timeline and editing shortcuts
- P3: View and advanced shortcuts

---

## 7. Auto-Save & Project State

### Overview
Save and restore project state with auto-save protection.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Auto-Save** | ✓ Save every 2 minutes<br>✓ Save on clip changes<br>✓ Save on export<br>✓ Visual indicator (saving...)<br>✓ Don't block UI | Save to local file (JSON) |
| **Project File** | ✓ .clipforge JSON format<br>✓ Stores timeline state<br>✓ Stores clip metadata<br>✓ Stores edits (trim, effects)<br>✓ Relative file paths | JSON with timeline data structure |
| **Load Project** | ✓ File > Open Project<br>✓ Recent projects list<br>✓ Restore timeline state<br>✓ Validate file paths<br>✓ Warn if clips missing | Deserialize JSON and rebuild state |
| **Export Project** | ✓ File > Save Project As<br>✓ Save to custom location<br>✓ Bundle clips (optional)<br>✓ Archive format (ZIP)<br>✓ Portable between machines | ZIP with clips + project JSON |

### Project File Format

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

### Priority
- P1: Auto-save and project save/load
- P2: Recent projects list
- P3: Project bundling/export

---

## 8. Undo/Redo Functionality

### Overview
Command pattern implementation for undo/redo of all editing actions.

### Features

| Feature | Acceptance Criteria | Technical Notes |
|---------|-------------------|-----------------|
| **Command Pattern** | ✓ Every action is a command<br>✓ Commands can undo/redo<br>✓ History stack maintained<br>✓ Max 50 actions in history<br>✓ Clear on new project | Implement command pattern |
| **Undoable Actions** | ✓ Add/remove clips<br>✓ Trim/split clips<br>✓ Move clips<br>✓ Add effects/text<br>✓ Volume/fade changes | Each action has inverse |
| **UI Indicators** | ✓ Undo/Redo buttons enabled/disabled<br>✓ Show last action name<br>✓ Keyboard shortcuts work<br>✓ Visual feedback on undo | Gray out buttons when stack empty |

### Implementation Example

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

### Priority
- P1: Basic undo/redo (add, remove, move clips)
- P2: Undo for effects and properties
- P3: History panel with action names

---

## Implementation Timeline

### Day 1 (Thursday, Oct 30)
- Morning: Keyboard shortcuts implementation (4 hours)
- Afternoon: Undo/redo functionality (3 hours)
- Evening: Auto-save project state (3 hours)

### Day 2-3 (Friday-Saturday)
- Audio controls (volume, fade) (6 hours)
- Audio waveform visualization (4 hours)
- Text overlays (basic) (6 hours)

### Day 4-5 (Sunday-Monday)
- Transitions (fade, crossfade) (6 hours)
- Filters & effects (brightness, contrast, saturation) (6 hours)
- Speed control (4 hours)

### Day 6-7 (If time permits)
- Text animations (4 hours)
- Export presets for platforms (4 hours)
- Additional effects (variable)

---

## Success Metrics

### Stretch Goals Success (Post-Submission)
- 🎯 Keyboard shortcuts working
- 🎯 Undo/redo implemented
- 🎯 Auto-save functional
- 🎯 Audio controls (volume, fade)
- 🎯 Basic text overlays
- 🎯 At least 2 transitions
- 🎯 Platform export presets

### Quality Indicators
- Professional-looking output with effects
- Smooth workflow with keyboard shortcuts
- No data loss with auto-save
- Competitive with consumer video editors

---

## Dependencies

**Requires:**
- Phase 2 (Core Features) complete and submitted
- FFmpeg with advanced filter support
- Web Audio API support

**Blocks:**
- Phase 4 (AI Features) should not start until key stretch goals are complete

---

## Next Steps

After completing priority stretch goals:
1. Polish existing features
2. User testing and feedback
3. Begin [Phase 4: AI Features](./phase-4-ai-features.md)
4. Focus on intelligent automation

---

**Related Documentation:**
- [Effects & Transitions](../features/effects-transitions.md) - Visual effects guide
- [Audio Controls](../features/audio-controls.md) - Audio processing guide
- [FFmpeg Integration](../technical/ffmpeg-integration.md) - Advanced FFmpeg usage
