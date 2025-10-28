# Timeline Editing - Feature Diagrams

**Version:** 1.0
**Last Updated:** October 27, 2025

---

## Overview

This document contains detailed diagrams for the Timeline Editing feature, showing component architecture, user interactions, and data flows.

**Related PRD:** [Timeline Editing Feature](../../prd/features/timeline-editing.md)

---

## 1. Timeline Component Architecture

```mermaid
graph TB
    Timeline[Timeline Component]

    Timeline --> Header[TimelineHeader]
    Timeline --> Tracks[TimelineTracks Container]
    Timeline --> Playhead[Playhead Component]
    Timeline --> Controls[TimelineControls]

    Header --> Ruler[Time Ruler<br/>00:00, 00:10, 00:20...]
    Header --> Zoom[Zoom Controls<br/>+ / - buttons]
    Header --> Duration[Total Duration Display]

    Tracks --> Track1[Video Track 1]
    Tracks --> Track2[Video Track 2<br/>PiP/Overlay]
    Tracks --> Track3[Audio Track<br/>Optional]

    Track1 --> Clip1[Clip Component]
    Track1 --> Clip2[Clip Component]
    Track1 --> Clip3[Clip Component]

    Clip1 --> ClipThumb[Thumbnail]
    Clip1 --> ClipLabel[Clip Name]
    Clip1 --> TrimHandles[Trim Handles<br/>Left/Right]
    Clip1 --> DragHandle[Drag Handle<br/>@dnd-kit]

    Playhead --> PlayheadLine[Vertical Line<br/>Red]
    Playhead --> TimeDisplay[Current Time<br/>00:42]

    Controls --> PlayBtn[Play/Pause Button]
    Controls --> StopBtn[Stop Button]
    Controls --> AddTrack[Add Track Button]

    style Timeline fill:#ffd93d,stroke:#333,stroke-width:3px
    style Clip1 fill:#61dafb,stroke:#333,stroke-width:2px
    style Playhead fill:#ff6b6b,stroke:#333,stroke-width:2px
```

---

## 2. Timeline State Management

```mermaid
graph LR
    subgraph "timelineStore (Zustand)"
        State[State Object]
    end

    subgraph "State Properties"
        Clips[clips: Array<br/>All clips on timeline]
        Playhead[playhead: number<br/>Current time in seconds]
        Zoom[zoom: number<br/>Pixels per second]
        Selected[selectedClipId: string<br/>Currently selected clip]
        Duration[totalDuration: number<br/>Timeline length]
    end

    subgraph "Actions"
        AddClip[addClip clip]
        RemoveClip[removeClip id]
        UpdateClip[updateClip id, changes]
        MoveClip[moveClip id, newTime]
        TrimClip[trimClip id, start, end]
        SetPlayhead[setPlayhead time]
        SetZoom[setZoom level]
        SelectClip[selectClip id]
    end

    subgraph "Components Using Store"
        TimelineComp[Timeline Component]
        PlayerComp[Video Player]
        ClipComp[Clip Components]
    end

    State --> Clips
    State --> Playhead
    State --> Zoom
    State --> Selected
    State --> Duration

    TimelineComp --> AddClip
    TimelineComp --> SetZoom
    ClipComp --> UpdateClip
    ClipComp --> MoveClip
    ClipComp --> TrimClip
    PlayerComp --> SetPlayhead
    ClipComp --> SelectClip

    AddClip --> State
    RemoveClip --> State
    UpdateClip --> State
    MoveClip --> State
    TrimClip --> State
    SetPlayhead --> State
    SetZoom --> State
    SelectClip --> State

    style State fill:#ffd93d,stroke:#333,stroke-width:3px
```

---

## 3. User Interaction: Drag Clip to Timeline

```mermaid
sequenceDiagram
    participant User
    participant MediaLib as Media Library
    participant DnD as @dnd-kit
    participant Timeline as Timeline Component
    participant Store as timelineStore

    User->>MediaLib: Start dragging clip
    MediaLib->>DnD: onDragStart(clipData)
    DnD->>DnD: Track mouse position

    User->>Timeline: Drag over timeline
    Timeline->>DnD: onDragOver(position)
    DnD->>Timeline: Show drop indicator

    User->>Timeline: Release mouse (drop)
    Timeline->>DnD: onDrop(position)
    DnD->>Timeline: Calculate drop time

    Timeline->>Store: addClip({<br/>  id,<br/>  filePath,<br/>  startTime,<br/>  duration,<br/>  track<br/>})

    Store->>Store: Update clips array
    Store->>Timeline: Trigger re-render
    Timeline->>User: Show clip on timeline
```

---

## 4. User Interaction: Trim Clip

```mermaid
sequenceDiagram
    participant User
    participant Clip as Clip Component
    participant Handle as Trim Handle
    participant Store as timelineStore
    participant Player as Video Player

    User->>Handle: Grab left/right trim handle
    Handle->>Clip: onTrimStart(side)

    User->>Handle: Drag handle
    Handle->>Clip: onTrimDrag(deltaPixels)
    Clip->>Clip: Calculate new trim points
    Clip->>Store: updateClip(id, {<br/>  trimStart,<br/>  trimEnd<br/>})

    Store->>Store: Update clip bounds
    Store->>Clip: Re-render with new size
    Clip->>User: Visual feedback

    User->>Handle: Release handle
    Handle->>Clip: onTrimEnd()
    Clip->>Store: Commit final trim
    Store->>Player: Update if clip is playing
```

---

## 5. User Interaction: Playhead Scrubbing

```mermaid
sequenceDiagram
    participant User
    participant Playhead as Playhead Component
    participant Store as timelineStore
    participant Player as Video Player

    User->>Playhead: Click/drag playhead
    Playhead->>Playhead: Calculate time from position

    loop While Dragging
        Playhead->>Store: setPlayhead(time)
        Store->>Player: Update currentTime
        Player->>Player: Seek to frame
        Player->>User: Show preview
    end

    User->>Playhead: Release
    Playhead->>Store: Final playhead position
    Store->>Player: Pause at frame
```

---

## 6. Clip Data Structure

```mermaid
classDiagram
    class Clip {
        +string id
        +string filePath
        +number startTime
        +number duration
        +number trimStart
        +number trimEnd
        +number track
        +string name
        +string thumbnail
        +object metadata
        +getActualDuration()
        +getEndTime()
    }

    class ClipMetadata {
        +number width
        +number height
        +number fps
        +string codec
        +number bitrate
    }

    Clip --> ClipMetadata : has

    note for Clip "startTime: Position on timeline (seconds)\nduration: Original clip length\ntrimStart: Cut from beginning\ntrimEnd: Cut from end\nActual duration = duration - trimStart - trimEnd"
```

---

## 7. Timeline Rendering Logic

```mermaid
flowchart TD
    Start[Render Timeline]
    GetState[Get timelineStore state]
    CalcWidth[Calculate timeline width<br/>totalDuration × zoom]

    LoopClips{For each clip}
    CalcPos[Calculate clip position<br/>startTime × zoom]
    CalcClipWidth[Calculate clip width<br/> duration - trimStart - trimEnd × zoom]
    RenderClip[Render Clip component]

    RenderPlayhead[Render Playhead<br/>at playhead × zoom]
    RenderRuler[Render time ruler]
    Done[Timeline rendered]

    Start --> GetState
    GetState --> CalcWidth
    CalcWidth --> LoopClips
    LoopClips -->|Yes| CalcPos
    CalcPos --> CalcClipWidth
    CalcClipWidth --> RenderClip
    RenderClip --> LoopClips
    LoopClips -->|No more clips| RenderPlayhead
    RenderPlayhead --> RenderRuler
    RenderRuler --> Done

    style Start fill:#95e1d3,stroke:#333,stroke-width:2px
    style Done fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 8. Zoom Functionality

```mermaid
graph TB
    User[User clicks zoom +/-]
    ZoomCtrl[Zoom Control]
    Store[timelineStore]
    Timeline[Timeline Component]
    Clips[All Clip Components]

    User --> ZoomCtrl
    ZoomCtrl --> Store
    Store -->|setZoom new level| Store

    Store -->|"zoom: 50px/sec → 100px/sec"| Timeline
    Timeline --> Clips

    subgraph "Visual Effect"
        Before["Before: 10s = 500px wide"]
        After["After: 10s = 1000px wide"]
    end

    Clips --> Before
    Clips --> After

    subgraph "Zoom Levels"
        Level1["1x: 20px per second"]
        Level2["2x: 50px per second"]
        Level3["3x: 100px per second"]
        Level4["4x: 200px per second"]
    end

    style Store fill:#ffd93d,stroke:#333,stroke-width:2px
    style Timeline fill:#61dafb,stroke:#333,stroke-width:2px
```

---

## 9. Multi-Track Architecture

```mermaid
graph TB
    Timeline[Timeline Container]

    Timeline --> Track0[Track 0: Main Video]
    Timeline --> Track1[Track 1: Overlay/PiP]
    Timeline --> Track2[Track 2: Audio<br/>Optional]

    subgraph "Track 0 - Main Video"
        T0C1[Clip 1<br/>00:00 - 00:10]
        T0C2[Clip 2<br/>00:10 - 00:25]
        T0C3[Clip 3<br/>00:25 - 00:40]
    end

    subgraph "Track 1 - Overlay"
        T1C1[Webcam Clip<br/>00:05 - 00:20]
        T1C2[PiP Clip<br/>00:30 - 00:38]
    end

    subgraph "Track 2 - Audio"
        T2C1[Voiceover<br/>00:00 - 00:40]
    end

    Track0 --> T0C1
    Track0 --> T0C2
    Track0 --> T0C3

    Track1 --> T1C1
    Track1 --> T1C2

    Track2 --> T2C1

    subgraph "Rendering Order"
        R1["1. Track 0  Bottom"]
        R2["2. Track 1  Middle"]
        R3["3. Track 2  Top"]
    end

    style Track0 fill:#61dafb,stroke:#333,stroke-width:2px
    style Track1 fill:#95e1d3,stroke:#333,stroke-width:2px
    style Track2 fill:#ffd93d,stroke:#333,stroke-width:2px
```

---

## 10. Snap-to-Grid Behavior

```mermaid
sequenceDiagram
    participant User
    participant Clip as Clip Being Dragged
    participant Timeline
    participant SnapLogic as Snap Detection
    participant Store

    User->>Clip: Drag clip to new position
    Clip->>Timeline: onDrag(position)

    Timeline->>SnapLogic: Check nearby snap points
    SnapLogic->>SnapLogic: Find closest:<br/>- Grid lines every 1 second<br/>- Other clip edges<br/>- Playhead position

    alt Within snap threshold (10px)
        SnapLogic->>Clip: Snap to point
        Clip->>User: Visual snap indicator
        Clip->>Timeline: Snapped position
    else Outside snap threshold
        Timeline->>Clip: Free position
    end

    User->>Clip: Release
    Clip->>Store: updateClip(id, {<br/>  startTime: snappedTime<br/>})
    Store->>Timeline: Re-render
```

---

## 11. Keyboard Shortcuts

```mermaid
graph LR
    subgraph "Timeline Keyboard Shortcuts"
        Space["Space<br/>Play/Pause"]
        Left["← Arrow<br/>Move Playhead -1s"]
        Right["→ Arrow<br/>Move Playhead +1s"]
        Plus["+<br/>Zoom In"]
        Minus["-<br/>Zoom Out"]
        Delete["Delete/Backspace<br/>Remove Selected Clip"]
        CmdZ["Cmd+Z / Ctrl+Z<br/>Undo (Stretch)"]
        CmdC["Cmd+C / Ctrl+C<br/>Copy Clip"]
        CmdV["Cmd+V / Ctrl+V<br/>Paste Clip"]
    end

    subgraph "Actions"
        PlayPause[Toggle Playback]
        MovePH[Update Playhead]
        ZoomAction[Update Zoom Level]
        RemoveClip[Remove from Timeline]
        UndoAction[Undo Last Change]
        CopyAction[Copy to Clipboard]
        PasteAction[Paste at Playhead]
    end

    Space --> PlayPause
    Left --> MovePH
    Right --> MovePH
    Plus --> ZoomAction
    Minus --> ZoomAction
    Delete --> RemoveClip
    CmdZ --> UndoAction
    CmdC --> CopyAction
    CmdV --> PasteAction

    style Space fill:#ffd93d,stroke:#333,stroke-width:2px
    style Delete fill:#ff6b6b,stroke:#333,stroke-width:2px
```

---

## 12. Timeline Performance Optimization

```mermaid
graph TB
    Render[Timeline Render Triggered]

    Render --> Check{Check optimization}

    Check -->|"Few clips < 50"| DirectRender[Direct DOM Rendering]
    Check -->|"Many clips > 50"| Virtualize[Virtualize Timeline<br/>Phase 3 Stretch]

    DirectRender --> ReactMemo[Use React.memo<br/>for Clip components]
    ReactMemo --> CSSTransform[Use CSS transforms<br/>for position]
    CSSTransform --> Debounce[Debounce playhead<br/>updates 50ms]

    Virtualize --> RenderVisible[Only render visible clips]
    RenderVisible --> Offscreen[Offscreen clips<br/>not in DOM]

    Debounce --> Done[Smooth 60fps]
    Offscreen --> Done

    style Render fill:#95e1d3,stroke:#333,stroke-width:2px
    style Done fill:#95e1d3,stroke:#333,stroke-width:2px
    style ReactMemo fill:#ffd93d,stroke:#333,stroke-width:2px
```

---

**Last Updated:** October 27, 2025
**Related Documents:**
- [Timeline Editing Feature PRD](../../prd/features/timeline-editing.md)
- [Master Architecture](../ARCHITECTURE.md)
- [Export Feature Diagram](./export.md)
