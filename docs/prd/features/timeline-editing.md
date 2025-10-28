# Timeline Editing Feature

**Version:** 1.0
**Last Updated:** October 27, 2025
**Related Phase:** [Phase 2: Core Features](../phases/phase-2-core-features.md)

---

## Overview

The timeline editor is the heart of ClipForge, providing a visual interface for arranging, trimming, and manipulating video clips. This feature transforms imported media into a cohesive narrative through intuitive drag-and-drop interactions and precise editing controls.

**Core Value:** Enable creators to arrange and edit multiple clips with professional timeline editing capabilities typically found in premium software.

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Phase 1: MVP](../phases/phase-1-mvp.md) - Basic timeline view
- [Phase 2: Core Features](../phases/phase-2-core-features.md) - Advanced editing
- [Data Models](../technical/data-models.md) - Timeline state structure
- [User Stories](../reference/user-stories.md)

---

## User Stories

**Phase 1 (MVP):**
- As a user, I want to see my imported clips in a timeline view so I can understand my project structure

**Phase 2 (Core Features):**
- As an editor, I want to drag clips onto a timeline so I can arrange my content
- As an editor, I want to reorder clips in sequence so I can tell my story properly
- As an editor, I want to trim clips on the timeline so I can adjust timing precisely
- As an editor, I want to split clips at the playhead so I can separate sections
- As an editor, I want to delete clips from the timeline so I can remove unwanted content
- As an editor, I want multiple tracks so I can layer video (main + PiP)
- As an editor, I want to zoom in/out on the timeline so I can edit with precision
- As an editor, I want snap-to-grid functionality so clips align perfectly

---

## Features Breakdown

### 1. Visual Timeline Component

**Description:** The main timeline interface showing clips, playhead, and time markers.

**Acceptance Criteria:**
- ✓ Playhead indicator (red line) moves smoothly
- ✓ Time markers/ruler shows timestamps (MM:SS)
- ✓ Clips display as visual blocks with thumbnails
- ✓ Smooth horizontal scrolling
- ✓ Responsive with 10+ clips

**Implementation:**
```javascript
const Timeline = ({ clips, tracks, playheadPosition }) => {
  const [zoom, setZoom] = useState(1.0);
  const pixelsPerSecond = 50 * zoom;

  return (
    <div className="timeline-container">
      <TimelineRuler 
        duration={getTotalDuration(clips)} 
        pixelsPerSecond={pixelsPerSecond}
      />
      <div className="timeline-tracks">
        {tracks.map(track => (
          <TimelineTrack
            key={track.id}
            track={track}
            clips={getClipsForTrack(clips, track.id)}
            pixelsPerSecond={pixelsPerSecond}
          />
        ))}
      </div>
      <Playhead position={playheadPosition} />
    </div>
  );
};
```

**Technical Notes:**
- Use CSS Grid or Flexbox for layout
- Canvas for playhead and waveforms (performance)
- DOM elements for clips (easier interaction)
- Virtual scrolling for 20+ clips

---

### 2. Drag & Drop Clips

**Description:** Drag clips from media library to timeline and reorder within timeline.

**Acceptance Criteria:**
- ✓ Drag from media library to timeline
- ✓ Drag clips within timeline to reorder
- ✓ Visual feedback during drag (ghost element)
- ✓ Drop zones highlighted
- ✓ Snap to other clips automatically

**Implementation:**
```javascript
// Using react-dnd or @dnd-kit
const TimelineClip = ({ clip, onMove }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'CLIP',
    item: { id: clip.id, startTime: clip.startTime },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'CLIP',
    hover: (item, monitor) => {
      // Calculate new position
      const offset = monitor.getClientOffset();
      const newStartTime = offsetToTime(offset.x);
      onMove(item.id, newStartTime);
    },
  });

  return (
    <div ref={(node) => drag(drop(node))} 
         className={`clip ${isDragging ? 'dragging' : ''}`}>
      {/* Clip content */}
    </div>
  );
};
```

**Libraries:**
- `react-dnd` or `@dnd-kit/core` for drag & drop
- Custom drag logic for mobile support

---

### 3. Trim on Timeline

**Description:** Adjust clip start/end points by dragging edges.

**Acceptance Criteria:**
- ✓ Trim handles visible on hover
- ✓ Drag left edge to adjust in-point
- ✓ Drag right edge to adjust out-point
- ✓ Real-time duration update
- ✓ Minimum duration 0.1s
- ✓ Visual feedback during trim

**Implementation:**
```javascript
const TrimHandle = ({ position, clipId, onTrim }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    const startX = e.clientX;
    
    const handleMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaTime = deltaX / pixelsPerSecond;
      onTrim(clipId, position, deltaTime);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div 
      className={`trim-handle ${position}`}
      onMouseDown={handleMouseDown}
    />
  );
};
```

---

### 4. Split Clips

**Description:** Split a clip at the playhead position into two independent clips.

**Acceptance Criteria:**
- ✓ Right-click menu option "Split"
- ✓ Keyboard shortcut (Cmd/Ctrl + K)
- ✓ Split at exact playhead position
- ✓ Creates two separate clips
- ✓ Maintains timing and sequence

**Implementation:**
```javascript
const splitClipAtPlayhead = (clipId, playheadPosition) => {
  const clip = clips.find(c => c.id === clipId);
  if (!clip) return;

  const splitTime = playheadPosition - clip.startTime;
  
  // Validate split position
  if (splitTime <= 0 || splitTime >= clip.duration) return;

  const clip1 = {
    ...clip,
    duration: splitTime,
    outPoint: clip.inPoint + splitTime,
  };

  const clip2 = {
    ...clip,
    id: generateId(),
    startTime: clip.startTime + splitTime,
    duration: clip.duration - splitTime,
    inPoint: clip.inPoint + splitTime,
  };

  // Update state
  updateClips([
    ...clips.filter(c => c.id !== clipId),
    clip1,
    clip2
  ].sort((a, b) => a.startTime - b.startTime));
};
```

---

### 5. Delete Clips

**Description:** Remove clips from timeline.

**Acceptance Criteria:**
- ✓ Select clip and press Delete/Backspace
- ✓ Right-click delete option
- ✓ Multi-select delete (Shift+Click)
- ✓ Timeline updates automatically
- ✓ Gaps remain or clips shift (configurable)

**Implementation:**
```javascript
const deleteSelectedClips = (clipIds) => {
  setClips(clips.filter(clip => !clipIds.includes(clip.id)));
  setSelectedClips([]);
};

// Keyboard handler
useEffect(() => {
  const handleKeyDown = (e) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedClips.length > 0) {
      e.preventDefault();
      deleteSelectedClips(selectedClips);
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, [selectedClips]);
```

---

### 6. Multiple Tracks

**Description:** Layer clips on multiple tracks for picture-in-picture and overlays.

**Acceptance Criteria:**
- ✓ At least 2 tracks (main + overlay)
- ✓ Vertical track stacking
- ✓ Independent clip management per track
- ✓ Track 2 overlays on Track 1 during export
- ✓ Position/size control for overlay clips

**Implementation:**
```javascript
const tracks = [
  { id: 'track-1', name: 'Main', type: 'video' },
  { id: 'track-2', name: 'Overlay', type: 'video' },
  { id: 'track-3', name: 'Audio', type: 'audio' }
];

const TimelineTracks = () => {
  return (
    <div className="timeline-tracks">
      {tracks.map(track => (
        <div key={track.id} className="timeline-track">
          <div className="track-header">
            <span>{track.name}</span>
            <TrackControls track={track} />
          </div>
          <div className="track-content">
            {getClipsForTrack(track.id).map(clip => (
              <TimelineClip key={clip.id} clip={clip} track={track} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
```

**Export Compositing:**
```javascript
// FFmpeg overlay filter for Track 2 over Track 1
ffmpeg()
  .input('track1.mp4')  // Main track
  .input('track2.mp4')  // Overlay track
  .complexFilter([
    // Scale overlay to 25% size, position at bottom-right
    '[1:v]scale=iw*0.25:ih*0.25[overlay]',
    '[0:v][overlay]overlay=W-w-10:H-h-10[outv]'
  ])
  .outputOptions(['-map', '[outv]'])
  .output('output.mp4')
  .run();
```

---

### 7. Timeline Zoom

**Description:** Zoom in/out to see more detail or more timeline duration.

**Acceptance Criteria:**
- ✓ Zoom slider or +/- buttons
- ✓ Zoom in shows more detail (larger clips)
- ✓ Zoom out shows more timeline (smaller clips)
- ✓ Playhead position maintained during zoom
- ✓ Min zoom: 10px/sec, Max zoom: 200px/sec

**Implementation:**
```javascript
const [zoom, setZoom] = useState(1.0); // 1.0 = 50px/sec
const basePixelsPerSecond = 50;
const pixelsPerSecond = basePixelsPerSecond * zoom;

const handleZoomIn = () => setZoom(Math.min(zoom * 1.5, 4.0));
const handleZoomOut = () => setZoom(Math.max(zoom / 1.5, 0.2));

// Zoom controls
<div className="zoom-controls">
  <button onClick={handleZoomOut}>-</button>
  <input
    type="range"
    min="0.2"
    max="4.0"
    step="0.1"
    value={zoom}
    onChange={(e) => setZoom(parseFloat(e.target.value))}
  />
  <button onClick={handleZoomIn}>+</button>
</div>
```

---

### 8. Snap Functionality

**Description:** Automatically align clips to other clip edges or grid marks.

**Acceptance Criteria:**
- ✓ Clips snap to other clip edges
- ✓ Optional grid snapping (every 1s)
- ✓ Visual snap indicator (guide line)
- ✓ Toggle snap on/off
- ✓ Snap threshold: 10px (~0.2s)

**Implementation:**
```javascript
const SNAP_THRESHOLD = 10; // pixels

const findSnapPosition = (draggedClip, newStartTime, allClips) => {
  if (!snapEnabled) return newStartTime;

  // Find nearby clip edges
  for (const clip of allClips) {
    if (clip.id === draggedClip.id) continue;

    const clipStart = clip.startTime;
    const clipEnd = clip.startTime + clip.duration;

    // Snap to start of other clip
    if (Math.abs(newStartTime - clipStart) * pixelsPerSecond < SNAP_THRESHOLD) {
      return clipStart;
    }

    // Snap to end of other clip
    if (Math.abs(newStartTime - clipEnd) * pixelsPerSecond < SNAP_THRESHOLD) {
      return clipEnd;
    }
  }

  // Snap to grid (every 1 second)
  const gridInterval = 1.0;
  const nearestGrid = Math.round(newStartTime / gridInterval) * gridInterval;
  if (Math.abs(newStartTime - nearestGrid) * pixelsPerSecond < SNAP_THRESHOLD) {
    return nearestGrid;
  }

  return newStartTime;
};
```

---

## State Management

### Timeline State Structure

```javascript
const timelineStore = create((set, get) => ({
  clips: [],
  tracks: [
    { id: 'track-1', name: 'Main', type: 'video' },
    { id: 'track-2', name: 'Overlay', type: 'video' }
  ],
  playheadPosition: 0,
  selectedClips: [],
  zoom: 1.0,
  snapEnabled: true,

  // Actions
  addClip: (clip, trackId) => set(state => ({
    clips: [...state.clips, { ...clip, trackId }]
  })),

  moveClip: (clipId, newStartTime) => set(state => ({
    clips: state.clips.map(c =>
      c.id === clipId ? { ...c, startTime: newStartTime } : c
    )
  })),

  trimClip: (clipId, position, delta) => set(state => ({
    clips: state.clips.map(c => {
      if (c.id !== clipId) return c;
      if (position === 'start') {
        return { ...c, inPoint: c.inPoint + delta, duration: c.duration - delta };
      } else {
        return { ...c, outPoint: c.outPoint + delta, duration: c.duration + delta };
      }
    })
  })),

  deleteClips: (clipIds) => set(state => ({
    clips: state.clips.filter(c => !clipIds.includes(c.id)),
    selectedClips: []
  })),

  setPlayheadPosition: (position) => set({ playheadPosition: position }),
  
  toggleSnap: () => set(state => ({ snapEnabled: !state.snapEnabled }))
}));
```

---

## Performance Optimization

### Rendering Optimization

**Problem:** Timeline becomes slow with 20+ clips.

**Solutions:**
1. **Virtual Scrolling:** Only render visible clips
2. **Canvas for Waveforms:** Use canvas instead of DOM for waveforms
3. **Debounce Updates:** Throttle state updates during drag
4. **Memoization:** Use React.memo for clip components

```javascript
// Virtual scrolling
const VisibleClips = ({ clips, viewportStart, viewportEnd }) => {
  const visibleClips = clips.filter(clip => {
    const clipEnd = clip.startTime + clip.duration;
    return clipEnd >= viewportStart && clip.startTime <= viewportEnd;
  });

  return visibleClips.map(clip => <TimelineClip key={clip.id} clip={clip} />);
};

// Memoized clip component
const TimelineClip = React.memo(({ clip }) => {
  // Component implementation
}, (prevProps, nextProps) => {
  // Only re-render if clip data changed
  return prevProps.clip.id === nextProps.clip.id &&
         prevProps.clip.startTime === nextProps.clip.startTime &&
         prevProps.clip.duration === nextProps.clip.duration;
});
```

---

## Testing Checklist

- [ ] Timeline renders with empty state
- [ ] Timeline displays single clip correctly
- [ ] Timeline displays 10+ clips without performance issues
- [ ] Drag clip from media library to timeline
- [ ] Reorder clips by dragging
- [ ] Trim clip start (in-point)
- [ ] Trim clip end (out-point)
- [ ] Split clip at playhead
- [ ] Delete single clip
- [ ] Delete multiple selected clips
- [ ] Add clip to Track 2 (overlay)
- [ ] Zoom in on timeline
- [ ] Zoom out on timeline
- [ ] Snap to clip edges works
- [ ] Toggle snap on/off
- [ ] Playhead moves smoothly during playback
- [ ] Timeline scrolls to follow playhead
- [ ] Undo/redo clip operations (Phase 3)

---

## Known Limitations

**Phase 1:**
- Single clip only
- No drag & drop
- No multi-track support

**Phase 2:**
- Basic snap (no advanced magnetism)
- Limited to 2-3 tracks
- No clip grouping

**Future Enhancements (Phase 3+):**
- Ripple edit (auto-adjust subsequent clips)
- Rolling edit (adjust cut point between two clips)
- Slip edit (change in/out without moving clip)
- Clip nesting
- Track groups
- Linked audio/video

---

## Dependencies

**Required:**
- React or Vue framework
- State management (Zustand/Redux)
- Drag & drop library (react-dnd/@dnd-kit)

**Optional:**
- Canvas library (Konva.js) for waveforms
- Virtual scrolling library

---

**Next Steps:**
- Implement basic timeline in Phase 1
- Add drag & drop in Phase 2
- Add advanced features in Phase 3

---

**Related Documentation:**
- [Data Models](../technical/data-models.md) - Clip and track data structures
- [Architecture](../technical/architecture.md) - Timeline component architecture
- [User Stories](../reference/user-stories.md) - Complete user story list
