# ClipForge - Components

This folder contains all React components for ClipForge, organized by feature.

## Overview

Components are structured as feature modules, with each major feature having its own folder. This organization keeps related components together and makes the codebase easier to navigate.

## Folder Structure

```
components/
├── UI/                      # Reusable UI components
│   └── Toast.tsx           # Toast notification system
│
├── Recording/               # Screen/webcam recording
│   └── RecordingControls.tsx  # Recording start/stop, device selection
│
├── Playback/                # Video playback
│   ├── VideoPlayer.tsx     # Video.js player wrapper
│   └── PlaybackControls.tsx   # Play/pause, seek controls
│
├── MediaLibrary/            # Media library & import
│   ├── MediaLibrary.tsx    # Main library container
│   ├── MediaImport.tsx     # Import button & drag-drop zone
│   ├── MediaGridView.tsx   # Grid view of media items
│   ├── MediaListView.tsx   # List view of media items
│   └── ViewToggle.tsx      # Grid/list view toggle
│
├── Timeline/                # Timeline editor
│   ├── TimelineEditor.tsx  # Main timeline container
│   ├── TimelineCanvas.tsx  # Canvas rendering for timeline
│   ├── TimelineControls.tsx   # Timeline toolbar & actions
│   ├── DraggableClip.tsx   # Draggable clip component
│   ├── ZoomControls.tsx    # Timeline zoom in/out
│   └── TimelineMinimap.tsx # Minimap for navigation
│
├── Export/                  # Video export
│   ├── ExportDialog.tsx    # Export settings modal
│   └── ExportProgress.tsx  # Export progress bar & status
│
├── ResizableDivider/        # Layout components
│   └── ResizableDivider.tsx  # Draggable pane divider
│
└── ShortcutLegend/          # Help & documentation
    └── ShortcutLegend.tsx  # Keyboard shortcuts help modal
```

## Component Hierarchy

```
App
├── RecordingControls        # Top toolbar
├── ResizableDivider
│   ├── MediaLibrary         # Left pane
│   │   ├── MediaImport
│   │   ├── ViewToggle
│   │   ├── MediaGridView
│   │   └── MediaListView
│   │
│   └── Timeline/Playback    # Right pane
│       ├── VideoPlayer
│       ├── PlaybackControls
│       └── TimelineEditor
│           ├── TimelineControls
│           ├── TimelineCanvas
│           │   └── DraggableClip (multiple)
│           ├── ZoomControls
│           └── TimelineMinimap
│
├── ExportDialog             # Modal overlay
│   └── ExportProgress
│
├── ShortcutLegend           # Modal overlay
└── Toast                    # Global notifications
```

## Components by Feature

### Recording

**RecordingControls** (`Recording/RecordingControls.tsx`)
- Purpose: Start/stop recording, select devices
- State: `useRecordingStore()`
- Key Features:
  - Device selection (screen, webcam, microphone)
  - Recording mode (screen, webcam, or picture-in-picture)
  - Start/stop/pause controls
  - Recording timer display
- IPC: `start-recording`, `stop-recording`

### Media Library

**MediaLibrary** (`MediaLibrary/MediaLibrary.tsx`)
- Purpose: Container for media library
- State: `useMediaLibraryStore()`
- Child Components: MediaImport, ViewToggle, MediaGridView, MediaListView

**MediaImport** (`MediaLibrary/MediaImport.tsx`)
- Purpose: Import video files
- Key Features:
  - File picker button
  - Drag-and-drop zone
  - File validation (video formats only)
- IPC: `import-media`

**MediaGridView** (`MediaLibrary/MediaGridView.tsx`)
- Purpose: Display media items as grid of thumbnails
- Key Features:
  - Thumbnail display
  - Drag source for timeline
  - Context menu (delete, rename)

**MediaListView** (`MediaLibrary/MediaListView.tsx`)
- Purpose: Display media items as list with metadata
- Key Features:
  - List with filename, duration, size
  - Drag source for timeline
  - Context menu

**ViewToggle** (`MediaLibrary/ViewToggle.tsx`)
- Purpose: Toggle between grid/list view
- State: Local state

### Timeline

**TimelineEditor** (`Timeline/TimelineEditor.tsx`)
- Purpose: Main timeline container
- State: `useTimelineStore()`
- Child Components: TimelineControls, TimelineCanvas, ZoomControls, TimelineMinimap
- Key Features:
  - Multi-track timeline
  - Drag-and-drop clips from media library
  - Playhead synchronization with video player

**TimelineCanvas** (`Timeline/TimelineCanvas.tsx`)
- Purpose: Canvas-based timeline rendering
- Key Features:
  - Render timeline tracks and clips
  - Render playhead and timecode
  - Handle zoom and scroll
  - Drop zone for clips

**DraggableClip** (`Timeline/DraggableClip.tsx`)
- Purpose: Individual clip on timeline
- Library: @dnd-kit/sortable
- Key Features:
  - Drag to reorder clips
  - Click to select
  - Trim handles on edges
  - Context menu (delete, duplicate)

**TimelineControls** (`Timeline/TimelineControls.tsx`)
- Purpose: Timeline toolbar actions
- Key Features:
  - Add track button
  - Delete selected clip
  - Snap-to-grid toggle
  - Auto-save indicator

**ZoomControls** (`Timeline/ZoomControls.tsx`)
- Purpose: Zoom in/out timeline
- State: `useTimelineStore((state) => state.zoom)`
- Key Features:
  - Zoom in/out buttons
  - Zoom slider
  - Fit-to-window button

**TimelineMinimap** (`Timeline/TimelineMinimap.tsx`)
- Purpose: Minimap for timeline navigation
- Key Features:
  - Overview of entire timeline
  - Viewport indicator
  - Click to jump to position

### Playback

**VideoPlayer** (`Playback/VideoPlayer.tsx`)
- Purpose: Video.js player wrapper
- State: `usePlaybackStore()`
- Key Features:
  - Render current clip or timeline sequence
  - Sync with timeline playhead
  - Forward time updates to playback store
- Library: Video.js

**PlaybackControls** (`Playback/PlaybackControls.tsx`)
- Purpose: Play/pause and seek controls
- State: `usePlaybackStore()`
- Key Features:
  - Play/pause button
  - Seek bar
  - Current time / duration display
  - Playback speed control

### Export

**ExportDialog** (`Export/ExportDialog.tsx`)
- Purpose: Export settings modal
- State: `useExportStore()`
- Key Features:
  - Format selection (MP4, WebM, MOV)
  - Resolution presets (1080p, 720p, 480p)
  - Quality settings
  - Output filename
- IPC: `export-video`

**ExportProgress** (`Export/ExportProgress.tsx`)
- Purpose: Export progress display
- State: `useExportStore()`
- Key Features:
  - Progress bar (0-100%)
  - Current status message
  - Cancel button
  - Success/error handling
- IPC Events: `export-progress`, `export-complete`, `export-error`

### UI Components

**Toast** (`UI/Toast.tsx`)
- Purpose: Global toast notification system
- Key Features:
  - Success/error/info/warning types
  - Auto-dismiss after timeout
  - Multiple toasts support
  - Animation (slide in/out)

### Layout Components

**ResizableDivider** (`ResizableDivider/ResizableDivider.tsx`)
- Purpose: Resizable pane divider
- Key Features:
  - Horizontal or vertical divider
  - Drag to resize panes
  - Min/max width constraints
  - Persist size to localStorage

### Help & Documentation

**ShortcutLegend** (`ShortcutLegend/ShortcutLegend.tsx`)
- Purpose: Keyboard shortcuts help modal
- Key Features:
  - List all keyboard shortcuts
  - Organized by category
  - Search/filter shortcuts
  - Open with `?` key

## Component Patterns

### Styling

All components use **CSS Modules** for scoped styling:

```tsx
// Component.tsx
import styles from './Component.module.css';

export const Component = () => (
  <div className={styles.container}>
    <button className={styles.button}>Click</button>
  </div>
);
```

### State Management

Components access Zustand stores using hooks:

```tsx
import { useTimelineStore } from '@/store/timelineStore';

export const TimelineComponent = () => {
  // Subscribe to specific state (re-renders only when clips change)
  const clips = useTimelineStore((state) => state.clips);
  const addClip = useTimelineStore((state) => state.addClip);

  return <button onClick={() => addClip(clip)}>Add</button>;
};
```

### IPC Communication

Components use `window.electron` API for IPC:

```tsx
// Invoke (request-response)
const result = await window.electron.invoke('handler-name', data);

// Send (fire and forget)
window.electron.send('handler-name', data);

// Listen to events
useEffect(() => {
  const unsubscribe = window.electron.on('event-name', (data) => {
    console.log('Event received:', data);
  });
  return unsubscribe; // Cleanup
}, []);
```

### TypeScript Props

All components are strongly typed:

```tsx
interface ComponentProps {
  title: string;
  onSave: (data: ClipData) => void;
  optional?: boolean;
}

export const Component: React.FC<ComponentProps> = ({
  title,
  onSave,
  optional = false,
}) => {
  // ...
};
```

## Drag and Drop

ClipForge uses **@dnd-kit** for drag-and-drop:

### Media Library → Timeline

1. **MediaGridView/MediaListView** - Drag source
2. **TimelineCanvas** - Drop zone
3. **DraggableClip** - Dropped clip on timeline

### Timeline Reordering

1. **DraggableClip** - Both drag source and drop zone
2. Uses `@dnd-kit/sortable` for automatic reordering

## Adding a New Component

1. **Create folder** in appropriate feature directory
2. **Create Component.tsx**:
   ```tsx
   import styles from './Component.module.css';

   export const Component = () => {
     return <div className={styles.container}>Content</div>;
   };
   ```
3. **Create Component.module.css**:
   ```css
   .container {
     /* styles */
   }
   ```
4. **Import and use** in parent component

## Testing

Currently manual testing. Future: Component tests with Vitest + React Testing Library.

## Related Documentation

| Document | Description |
|----------|-------------|
| [../README.md](../README.md) | Source code overview |
| [../../docs/prd/features/](../../docs/prd/features/) | Feature requirements |
| [../../docs/diagrams/features/](../../docs/diagrams/features/) | Component diagrams |
| [../../docs/diagrams/ARCHITECTURE.md](../../docs/diagrams/ARCHITECTURE.md) | Component hierarchy diagram |

---

**Component Count:** 17 components across 7 features
**Last Updated:** October 28, 2025
