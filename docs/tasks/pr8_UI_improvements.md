# PR8 UI Improvements - Professional Video Editor Interface

## Overview
Transform ClipForge from a functional prototype into a professional-grade video editing interface inspired by industry-standard applications (Final Cut Pro, DaVinci Resolve, Lightworks). This update focuses on creating a three-panel workspace, professional navigation, and enhanced visual hierarchy.

## Design Inspiration Analysis

### Key Patterns from Professional Editors
1. **Dark, Cinematic Color Schemes** - Near-black backgrounds (#0A0A0C to #1C1C1E)
2. **Three-Panel Layout** - Media Library (left) | Preview/Timeline (center) | Inspector (right)
3. **Top Navigation Bar** - File/Edit/View menus with toolbar below
4. **Professional Timeline** - Track headers with controls, waveforms, thumbnails
5. **Prominent Timecode Display** - Large SMPTE timecode over video preview
6. **Subtle Visual Hierarchy** - Glass morphism, shadows, borders for depth

## Current State vs. Target State

### Current Issues
- ❌ Simple centered header with "ClipForge" title takes valuable space
- ❌ Help text displayed prominently at bottom (should be hidden/overlay)
- ❌ No dedicated media library or asset browser
- ❌ No inspector panel for clip properties/effects
- ❌ Timeline lacks professional track controls (mute/solo/lock)
- ❌ Video player lacks prominent timecode display
- ❌ No toolbar for editing tools (selection, razor, etc.)
- ❌ Two-column layout instead of professional three-panel design

### Target Professional Layout
```
┌─────────────────────────────────────────────────────────────┐
│ File  Edit  View  Window  Help                              │ ← Navigation
├─────────────────────────────────────────────────────────────┤
│ [Tools: ▶ ✂ 🖐 🔍 ...]                                      │ ← Toolbar
├──────────┬────────────────────────────┬─────────────────────┤
│          │    Video Preview           │                     │
│  Media   │    [00:00:12:15]          │    Inspector       │
│ Library  │    ┌──────────────┐       │   ┌─────────────┐  │
│          │    │              │       │   │ Clip Props  │  │
│ ┌──────┐ │    │  Video Here  │       │   │             │  │
│ │thumb │ │    │              │       │   │ Duration:   │  │
│ └──────┘ │    └──────────────┘       │   │ 00:00:05:00 │  │
│ ┌──────┐ │    [Transport Controls]   │   │             │  │
│ │thumb │ │                            │   │ Transform   │  │
│ └──────┘ │───────────────────────────│   │ Position    │  │
│ ┌──────┐ │    Timeline                │   │ Scale       │  │
│ │thumb │ │ ┌────┬──────────────────┐ │   │             │  │
│ └──────┘ │ │V1  │▓▓▓▓▓▓░░░░░░      │ │   │ Effects     │  │
│          │ │A1  │≋≋≋≋≋≋≋≋≋≋        │ │   │ ┌─────────┐ │  │
│          │ └────┴──────────────────┘ │   │ │ None     │ │  │
└──────────┴────────────────────────────┴─────────────────────┘
```

## Phase 1: Layout & Navigation

### 1.1 Professional Navigation Bar
**File:** `src/components/Navigation/AppNavigation.tsx` (NEW)

**Features:**
- Top menu bar with File, Edit, View, Window, Help menus
- macOS-style appearance with subtle glass morphism
- Dropdown menus for common actions
- App title integrated into menu bar (left side)

**Menu Structure:**
```typescript
File:
  - New Project
  - Open Project
  - Save
  - Export
  - Quit

Edit:
  - Undo (⌘Z)
  - Redo (⌘⇧Z)
  - Cut (⌘X)
  - Copy (⌘C)
  - Paste (⌘V)
  - Split Clip (B)
  - Delete (⌫)

View:
  - Show/Hide Media Library
  - Show/Hide Inspector
  - Show/Hide Timeline
  - Zoom In/Out
  - Fit to Window

Window:
  - Minimize
  - Zoom
  - Full Screen

Help:
  - Keyboard Shortcuts (?)
  - Documentation
  - About ClipForge
```

**Styling:**
- Height: 40px
- Background: `rgba(28, 28, 30, 0.95)` with backdrop blur
- Border bottom: `1px solid rgba(72, 72, 74, 0.3)`
- Position: Fixed top with z-index 1000

### 1.2 Toolbar
**File:** `src/components/Toolbar/Toolbar.tsx` (NEW)

**Tools:**
1. **Selection Tool** (V) - Default pointer for selecting clips
2. **Razor Tool** (B) - Split clips at click position
3. **Hand Tool** (H) - Pan timeline without scrolling
4. **Zoom Tool** (Z) - Click to zoom in/out on timeline

**Design:**
- Height: 48px
- Icon buttons with tooltips
- Active tool highlighted with primary color
- Separator dividers between tool groups

### 1.3 Three-Panel Layout
**File:** `src/App.tsx` (MODIFY)

**Changes:**
```typescript
// Replace current two-column layout with three-panel design
<div className={styles.workspace}>
  <MediaLibrary width={mediaLibraryWidth} />

  <ResizableDivider
    orientation="vertical"
    onResize={setMediaLibraryWidth}
  />

  <div className={styles.centerPanel}>
    <VideoPlayer />
    <Timeline />
  </div>

  <ResizableDivider
    orientation="vertical"
    onResize={setInspectorWidth}
  />

  <Inspector width={inspectorWidth} />
</div>
```

**Panel Widths:**
- Media Library: 250px default (min: 180px, max: 400px)
- Inspector: 300px default (min: 250px, max: 450px)
- Center Panel: Flexible (remaining space)

## Phase 2: Media Library Panel

### 2.1 Media Library Component
**File:** `src/components/MediaLibrary/MediaLibrary.tsx` (NEW)

**Features:**
- **Project Contents** section with folder tree
- **Filters** dropdown (All, Video, Audio, Images)
- **Search bar** for asset filtering
- **Grid/List view toggle**
- **Thumbnail previews** with metadata
- **Drag-and-drop** to timeline

**Layout Sections:**
```
┌─────────────────────────┐
│ 📁 Project Contents  ▼  │ ← Collapsible tree
│   📂 Clips              │
│   📂 Audio              │
│   📂 Sequences          │
├─────────────────────────┤
│ 🔍 Search...            │ ← Search bar
│ [Filter: All ▼]         │
├─────────────────────────┤
│ ┌─────┐ ┌─────┐        │
│ │thumb│ │thumb│        │ ← Asset grid
│ │ 0:10│ │ 0:05│        │
│ └─────┘ └─────┘        │
│ ┌─────┐ ┌─────┐        │
│ │thumb│ │thumb│        │
│ └─────┘ └─────┘        │
└─────────────────────────┘
```

**Styling:**
- Background: `rgba(28, 28, 30, 0.8)`
- Border right: `1px solid rgba(72, 72, 74, 0.3)`
- Thumbnail size: 80x80px in grid mode
- Hover effects: Lift with shadow

### 2.2 Asset Card Component
**File:** `src/components/MediaLibrary/AssetCard.tsx` (NEW)

**Display Info:**
- Thumbnail preview
- Asset name (truncated)
- Duration for video/audio
- Resolution for video
- File size

## Phase 3: Inspector Panel

### 3.1 Inspector Component
**File:** `src/components/Inspector/Inspector.tsx` (NEW)

**Tabs:**
1. **Clip** - Selected clip properties
2. **Video** - Video-specific settings
3. **Audio** - Audio levels and effects
4. **Effects** - Applied effects list

**Clip Properties:**
```
┌─────────────────────────┐
│ Clip | Video | Audio    │ ← Tabs
├─────────────────────────┤
│ Selected Clip Info      │
│                         │
│ Name: clip-1            │
│ Duration: 00:00:10:00   │
│ In: 00:00:00:00         │
│ Out: 00:00:10:00        │
│                         │
│ ─── Transform ───       │
│ Position                │
│   X: [0.0    ]          │
│   Y: [0.0    ]          │
│                         │
│ Scale                   │
│   X: [100%   ]          │
│   Y: [100%   ]          │
│   🔗 Lock Aspect        │
│                         │
│ Rotation                │
│   [0°       ]           │
│                         │
│ Opacity                 │
│   [100%     ] ▬▬▬●─     │
└─────────────────────────┘
```

**No Selection State:**
- Display: "No clip selected"
- Faded icon with instructional text

## Phase 4: Enhanced Timeline

### 4.1 Professional Track Headers
**File:** `src/components/Timeline/TrackHeader.tsx` (NEW)

**Features per Track:**
- Track label (V1, V2, A1, A2, etc.)
- **Mute button** (M) - Toggle track audio
- **Solo button** (S) - Solo this track
- **Lock button** (L) - Prevent edits
- **Height adjustment** - Drag to resize track

**Layout:**
```
┌──────────────────┐
│ V1  🔇 🔊 🔒    │ ← Video track header
├──────────────────┤
│ A1  🔇 🔊 🔒 ≋  │ ← Audio track header with waveform icon
└──────────────────┘
```

**Styling:**
- Width: 100px fixed
- Background: Linear gradient from transparent to `rgba(44, 44, 46, 0.8)`
- Border right: 2px solid accent color
- Buttons: Icon-only, 24x24px, toggle states

### 4.2 Waveform Visualization
**File:** `src/utils/audioWaveform.ts` (NEW)

**Implementation:**
```typescript
export async function generateWaveform(
  audioBuffer: AudioBuffer,
  width: number,
  height: number,
  color: string = '#0A84FF'
): Promise<ImageData> {
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d')!;

  const data = audioBuffer.getChannelData(0);
  const step = Math.ceil(data.length / width);
  const amp = height / 2;

  ctx.fillStyle = color;

  for (let i = 0; i < width; i++) {
    let min = 1.0;
    let max = -1.0;

    for (let j = 0; j < step; j++) {
      const datum = data[(i * step) + j];
      if (datum < min) min = datum;
      if (datum > max) max = datum;
    }

    ctx.fillRect(
      i,
      (1 + min) * amp,
      1,
      Math.max(1, (max - min) * amp)
    );
  }

  return ctx.getImageData(0, 0, width, height);
}
```

**Rendering:**
- Display waveform as background on audio clips
- Color: Semi-transparent primary color (`rgba(10, 132, 255, 0.3)`)
- Update on zoom level change
- Cache generated waveforms for performance

### 4.3 Video Clip Thumbnails
**File:** `src/components/Timeline/ClipThumbnail.tsx` (NEW)

**Features:**
- Extract frame at clip start time
- Display as background image on clip
- Scale to fit clip width (minimum 80px to show)
- Darken overlay for text contrast

**Implementation:**
```typescript
export function generateThumbnail(
  video: HTMLVideoElement,
  time: number,
  width: number,
  height: number
): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    video.currentTime = time;
    video.onseeked = () => {
      ctx.drawImage(video, 0, 0, width, height);
      resolve(canvas.toDataURL());
    };
  });
}
```

### 4.4 Timeline Ruler Enhancement
**File:** `src/components/Timeline/TimelineCanvas.tsx` (MODIFY)

**Improvements:**
- **Frame numbers** below timecodes (e.g., "00:00:05:00" with "F150" below)
- **Tick marks** for frames (small), seconds (medium), 10-seconds (large)
- **Brighter colors** for better contrast
- **Snap indicators** - Visual feedback when clips snap to ruler marks

## Phase 5: Enhanced Video Player

### 5.1 Timecode Overlay
**File:** `src/components/Playback/TimecodeDisplay.tsx` (NEW)

**Features:**
- **Large SMPTE timecode** - Format: HH:MM:SS:FF (00:00:12:15)
- **Position:** Top-left overlay on video
- **Frame-accurate** - Updates every frame during playback
- **Drop-shadow** for visibility on any background
- **Click to edit** - Type timecode to jump to specific time

**Styling:**
```css
.timecodeDisplay {
  position: absolute;
  top: 16px;
  left: 16px;
  font-family: 'SF Mono', 'Monaco', monospace;
  font-size: 28px;
  font-weight: 600;
  color: #ffffff;
  text-shadow:
    0 2px 8px rgba(0, 0, 0, 0.8),
    0 0 16px rgba(0, 0, 0, 0.6);
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  padding: 8px 16px;
  border-radius: 8px;
  letter-spacing: 2px;
  user-select: none;
}
```

### 5.2 Professional Transport Controls
**File:** `src/components/Playback/PlaybackControls.tsx` (MODIFY)

**Enhanced Controls:**
```
┌──────────────────────────────────────────┐
│  ⏮ ◀◀ ▶️ ▶▶ ⏭   [0.25x ▼]  00:00:12:15  │
│  [In] [Out] [Mark]        Vol: ▬▬▬●─ 🔊  │
└──────────────────────────────────────────┘
```

**New Buttons:**
- **In/Out Points** - Mark in/out for export or looping
- **Mark** - Add marker at playhead
- **Volume Slider** - Master output volume
- **Frame Display** - Show current frame number

### 5.3 Video Overlays (Optional)
**File:** `src/components/Playback/VideoOverlays.tsx` (NEW)

**Overlay Options:**
- **Safe Areas** - Action safe / Title safe guides
- **Grid** - Rule of thirds composition guide
- **Center Marker** - Crosshair at center
- **Aspect Ratio Guides** - 16:9, 4:3, 1:1 overlays

## Phase 6: Color Scheme Enhancement

### 6.1 Updated CSS Variables
**File:** `src/index.css` (MODIFY)

**New Color Tokens:**
```css
:root {
  /* Darker, more cinematic backgrounds */
  --color-bg-primary: #0A0A0C;
  --color-bg-secondary: #141416;
  --color-bg-tertiary: #1C1C1E;

  /* Professional surface colors */
  --color-surface-dark: rgba(28, 28, 30, 0.95);
  --color-surface: rgba(44, 44, 46, 0.8);
  --color-surface-light: rgba(58, 58, 60, 0.6);

  /* Accent colors (blue primary) */
  --color-primary: #0A84FF;
  --color-primary-hover: #409CFF;
  --color-primary-active: #0070E0;

  /* Secondary accent (purple) */
  --color-accent: #5E5CE6;
  --color-accent-hover: #7D7AFF;

  /* Borders and dividers */
  --color-border: rgba(72, 72, 74, 0.3);
  --color-border-strong: rgba(72, 72, 74, 0.6);
  --color-border-focus: rgba(10, 132, 255, 0.5);

  /* Text hierarchy */
  --color-text-primary: #FFFFFF;
  --color-text-secondary: rgba(255, 255, 255, 0.7);
  --color-text-tertiary: rgba(255, 255, 255, 0.5);

  /* Timeline specific */
  --color-track-bg: rgba(28, 28, 30, 0.6);
  --color-track-border: rgba(72, 72, 74, 0.4);
  --color-clip-video: #0A84FF;
  --color-clip-audio: #30D158;
  --color-playhead: #FF453A;

  /* Shadows for depth */
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.5);
  --shadow-xl: 0 12px 48px rgba(0, 0, 0, 0.6);
}
```

### 6.2 Glass Morphism Effects
**Consistent Backdrop Blur:**
```css
.glassMorphism {
  background: rgba(44, 44, 46, 0.7);
  backdrop-filter: blur(20px) saturate(150%);
  -webkit-backdrop-filter: blur(20px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.05);
  box-shadow:
    var(--shadow-lg),
    0 0 0 1px rgba(255, 255, 255, 0.05) inset;
}
```

**Applied to:**
- Navigation bar
- Toolbar
- Panel backgrounds
- Modal dialogs
- Tooltips

## Phase 7: User Experience Polish

### 7.1 Keyboard Shortcuts Panel
**File:** `src/components/Help/ShortcutsPanel.tsx` (NEW)

**Trigger:** Press `?` key

**Display:**
- Modal overlay (center screen)
- Categorized shortcuts (Playback, Editing, Navigation, etc.)
- Search/filter functionality
- Dismissible with ESC or click outside

**Categories:**
```
Playback:
  Space - Play/Pause
  ← → - Frame step
  Shift + ← → - 1 second jump
  J K L - Reverse / Pause / Forward

Editing:
  B - Split clip
  Delete - Remove clip
  ⌘X - Cut
  ⌘C - Copy
  ⌘V - Paste

Timeline:
  + - - Zoom in/out
  A - Selection tool
  B - Razor tool
  H - Hand tool
  Z - Zoom tool

Window:
  ⌘1 - Show/Hide Media Library
  ⌘2 - Show/Hide Inspector
  ⌘3 - Show/Hide Timeline
```

### 7.2 Tooltips
**File:** `src/components/UI/Tooltip.tsx` (NEW)

**Features:**
- Hover delay: 500ms
- Position: Auto (prefer bottom, avoid viewport edges)
- Keyboard shortcut display in subtitle
- Dark background with arrow pointer

**Example:**
```
┌─────────────────────┐
│ Split Clip          │ ← Main text
│ B                   │ ← Shortcut hint
└───────▼─────────────┘
```

### 7.3 Help Text Relocation
**File:** `src/App.tsx` (MODIFY)

**Changes:**
- Remove persistent help text from bottom
- Replace with "Press ? for keyboard shortcuts" tooltip on help icon in nav bar
- Make it part of keyboard shortcuts panel

## Implementation Order

### Week 1: Layout Foundation
1. ✅ Create navigation bar component
2. ✅ Create toolbar component
3. ✅ Implement three-panel layout
4. ✅ Add vertical resizable dividers
5. ✅ Update color scheme variables

### Week 2: Panel Components
6. ✅ Build Media Library panel
7. ✅ Build Inspector panel
8. ✅ Create asset card component
9. ✅ Implement drag-and-drop from library to timeline

### Week 3: Timeline Enhancements
10. ✅ Add professional track headers with controls
11. ✅ Implement waveform visualization
12. ✅ Add thumbnail generation for video clips
13. ✅ Enhance timeline ruler with frame numbers

### Week 4: Video Player & Polish
14. ✅ Add timecode overlay component
15. ✅ Enhance transport controls
16. ✅ Build keyboard shortcuts panel
17. ✅ Add tooltip system
18. ✅ Final visual polish and testing

## Files to Create

### New Components (18 files)
```
src/components/Navigation/
  - AppNavigation.tsx
  - AppNavigation.module.css
  - NavigationMenu.tsx

src/components/Toolbar/
  - Toolbar.tsx
  - Toolbar.module.css
  - ToolButton.tsx

src/components/MediaLibrary/
  - MediaLibrary.tsx
  - MediaLibrary.module.css
  - AssetCard.tsx
  - AssetCard.module.css

src/components/Inspector/
  - Inspector.tsx
  - Inspector.module.css
  - ClipProperties.tsx
  - TransformControls.tsx

src/components/Timeline/
  - TrackHeader.tsx (NEW)
  - TrackHeader.module.css (NEW)
  - ClipThumbnail.tsx (NEW)

src/components/Playback/
  - TimecodeDisplay.tsx (NEW)
  - TimecodeDisplay.module.css (NEW)
  - VideoOverlays.tsx (NEW)

src/components/Help/
  - ShortcutsPanel.tsx (NEW)
  - ShortcutsPanel.module.css (NEW)

src/components/UI/
  - Tooltip.tsx (NEW)
  - Tooltip.module.css (NEW)
```

### Utilities (2 files)
```
src/utils/
  - audioWaveform.ts (NEW)
  - thumbnailGenerator.ts (NEW)
```

### Modified Files (4 files)
```
src/
  - App.tsx (Major restructure to three-panel layout)
  - App.module.css (Layout updates)
  - index.css (Color scheme variables)

src/components/Playback/
  - PlaybackControls.tsx (Enhanced controls)

src/components/Timeline/
  - TimelineCanvas.tsx (Enhanced ruler)
```

## Testing Checklist

### Layout & Navigation
- [ ] Navigation bar renders with all menus
- [ ] Menu dropdowns open and close correctly
- [ ] Toolbar tools activate and deactivate
- [ ] Three-panel layout renders correctly
- [ ] Vertical dividers resize panels smoothly
- [ ] Panel minimum/maximum widths enforced
- [ ] Layout responsive to window resize

### Media Library
- [ ] Asset cards display thumbnails correctly
- [ ] Search filters assets
- [ ] Drag-and-drop to timeline works
- [ ] Grid/list view toggle works
- [ ] Folder tree expands/collapses
- [ ] Empty state shows appropriate message

### Inspector
- [ ] Shows "No selection" when nothing selected
- [ ] Displays clip properties when clip selected
- [ ] Transform controls update clip in real-time
- [ ] Tab switching works correctly
- [ ] Input fields validate properly

### Timeline Enhancements
- [ ] Track headers display correctly
- [ ] Mute/Solo/Lock buttons toggle states
- [ ] Waveforms render on audio tracks
- [ ] Thumbnails show on video clips
- [ ] Frame numbers display on ruler
- [ ] Enhanced ruler scales properly with zoom

### Video Player
- [ ] Timecode overlay displays correctly
- [ ] Timecode updates frame-accurately during playback
- [ ] Click-to-edit timecode works
- [ ] Transport controls all functional
- [ ] In/Out points can be set and cleared
- [ ] Volume slider adjusts playback volume

### Visual Polish
- [ ] Color scheme consistent across all components
- [ ] Glass morphism effects render smoothly
- [ ] Shadows and borders create proper depth
- [ ] Hover states provide visual feedback
- [ ] Focus states accessible and visible

### User Experience
- [ ] Keyboard shortcut panel opens with `?`
- [ ] All shortcuts listed and categorized
- [ ] Tooltips appear on hover with delay
- [ ] Tooltips show keyboard shortcuts
- [ ] No performance issues with new components

## Performance Considerations

### Optimization Strategies
1. **Waveform Caching** - Generate once, reuse across zoom levels
2. **Thumbnail Lazy Loading** - Only generate visible clip thumbnails
3. **Virtual Scrolling** - For large media library with 100+ assets
4. **Debounced Resize** - Limit redraws during panel resizing
5. **RequestAnimationFrame** - For smooth timecode updates
6. **Web Workers** - Offload waveform generation to worker threads

### Memory Management
- Clean up canvas contexts after thumbnail generation
- Release audio buffers after waveform creation
- Remove event listeners on component unmount
- Limit cached thumbnails to 50 most recent

## Accessibility

### Keyboard Navigation
- [ ] All interactive elements keyboard accessible
- [ ] Tab order logical and intuitive
- [ ] Focus indicators visible
- [ ] Shortcuts don't conflict with screen readers

### ARIA Labels
- [ ] Toolbar buttons have aria-labels
- [ ] Panel regions have aria-roles
- [ ] Timecode input has aria-description
- [ ] Track controls have aria-pressed states

### Color Contrast
- [ ] Text meets WCAG AA standards (4.5:1 minimum)
- [ ] Focus indicators meet 3:1 contrast
- [ ] Disabled states clearly distinguishable

## Future Enhancements (Post-PR8)

### Advanced Features to Consider
1. **Multi-track selection** - Select and edit multiple clips
2. **Keyframe animation** - Animate transform properties over time
3. **Effect plugins** - Visual effects and color grading
4. **Audio mixer** - Per-track volume and EQ controls
5. **Project presets** - Save/load workspace layouts
6. **Theme customization** - User-selectable color themes
7. **Collaborative editing** - Real-time multi-user editing
8. **Cloud storage integration** - Save projects to cloud

## Success Metrics

### Qualitative Goals
- ✅ Interface feels professional and polished
- ✅ Layout matches industry-standard editors
- ✅ Users can find tools intuitively
- ✅ Workflow efficiency improved

### Quantitative Targets
- Navigation bar: 40px height (achieved)
- Panel resize: <16ms frame time (60fps)
- Thumbnail generation: <100ms per clip
- Waveform generation: <200ms per audio clip
- Keyboard shortcut panel: Opens in <50ms

## Conclusion

PR8 transforms ClipForge from a functional prototype into a professional video editing application. By implementing industry-standard layout patterns, enhanced visual hierarchy, and comprehensive user interface components, the application will provide a familiar and powerful editing experience comparable to professional tools like Final Cut Pro and DaVinci Resolve.

**Total Estimated Effort:** 4 weeks (160 hours)
**New Files:** 32
**Modified Files:** 4
**Lines of Code:** ~3,500 (estimated)
