# Media Management - Feature Diagrams

**Version:** 1.0
**Last Updated:** October 27, 2025

---

## Overview

This document contains detailed diagrams for the Media Management feature, showing import flows, library organization, and metadata handling.

**Related PRD:** [Media Management Feature](../../prd/features/media-management.md)

---

## 1. Media Library Architecture

```mermaid
graph TB
    MediaLib[Media Library Component]

    MediaLib --> Header[Library Header]
    MediaLib --> SearchBar[Search & Filter Bar]
    MediaLib --> Grid[Media Grid]
    MediaLib --> Actions[Action Bar]

    Header --> Title["Title: 'Media Library'"]
    Header --> Count["Count: '12 items'"]

    SearchBar --> Search[Search Input]
    SearchBar --> FilterSort[Sort Dropdown<br/>Name, Date, Duration]
    SearchBar --> ViewToggle[Grid/List View Toggle]

    Grid --> MediaItems[Media Item Components]
    MediaItems --> Item1[Media Item 1]
    MediaItems --> Item2[Media Item 2]
    MediaItems --> ItemN[Media Item × N]

    Item1 --> Thumbnail[Thumbnail Image]
    Item1 --> Metadata[Metadata Overlay]
    Item1 --> DragHandle[Drag Handle]
    Item1 --> ContextMenu[Context Menu]

    Metadata --> Duration["Duration: 02:30"]
    Metadata --> Resolution["1920×1080"]
    Metadata --> Filename["video-clip.mp4"]

    Actions --> ImportBtn[Import Button]
    Actions --> DeleteBtn[Delete Selected]
    Actions --> RefreshBtn[Refresh Library]

    style MediaLib fill:#ffb6b9,stroke:#333,stroke-width:3px
    style Thumbnail fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 2. Import Video Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Media Library UI
    participant IPC as IPC Bridge
    participant Main as Main Process
    participant Dialog as File Dialog
    participant FFmpeg as fluent-ffmpeg
    participant Store as mediaStore

    User->>UI: Click "Import"
    UI->>IPC: invoke('open-file-dialog', {<br/>  filters: ['mp4', 'mov', 'webm']<br/>})

    IPC->>Main: Handle dialog request
    Main->>Dialog: Show native file picker

    Dialog->>User: User selects file(s)
    User->>Dialog: Click "Open"

    Dialog-->>Main: Return file paths

    loop For each file
        Main->>FFmpeg: probe(filePath)
        FFmpeg-->>Main: Return metadata: {<br/>  duration,<br/>  resolution,<br/>  codec,<br/>  bitrate,<br/>  fps<br/>}

        Main->>FFmpeg: Generate thumbnail<br/>at t=0
        FFmpeg->>FFmpeg: Extract frame
        FFmpeg-->>Main: Return thumbnail path

        Main->>Main: Create video object: {<br/>  id,<br/>  filename,<br/>  filePath,<br/>  duration,<br/>  metadata,<br/>  thumbnail,<br/>  dateAdded<br/>}

        Main-->>IPC: Return video object
        IPC-->>Store: Add to mediaStore
        Store->>UI: Trigger re-render
        UI-->>User: Show new item in library
    end
```

---

## 3. Drag & Drop Import

```mermaid
sequenceDiagram
    participant User
    participant DropZone as Drop Zone
    participant FileAPI as File API
    participant IPC
    participant Main as Main Process
    participant FFmpeg
    participant Store as mediaStore

    User->>DropZone: Drag file(s) over app
    DropZone->>DropZone: Show drop indicator

    User->>DropZone: Drop file(s)
    DropZone->>FileAPI: Access dropped files

    FileAPI->>FileAPI: Validate file types:<br/>- .mp4<br/>- .mov<br/>- .webm

    alt Valid files
        FileAPI->>IPC: invoke('import-video', {<br/>  filePaths<br/>})
        IPC->>Main: Process import

        Note over Main,FFmpeg: Same processing as file dialog import

        Main-->>IPC: Return video objects
        IPC-->>Store: Add to media library
        Store->>User: Show imported items
    else Invalid files
        FileAPI->>User: Show error:<br/>"Unsupported file format"
    end
```

---

## 4. Media Store State Management

```mermaid
graph LR
    subgraph "mediaStore (Zustand)"
        State[State Object]
    end

    subgraph "State Properties"
        Items[items: Array<br/>All imported videos]
        Selected[selectedIds: Set<br/>Selected items]
        Search[searchQuery: string<br/>Search term]
        Sort[sortBy: string<br/>Sort criteria]
        View[viewMode: string<br/>Grid or List]
    end

    subgraph "Actions"
        AddItem[addItem item]
        RemoveItem[removeItem id]
        UpdateItem[updateItem id, changes]
        SelectItem[toggleSelect id]
        SetSearch[setSearchQuery query]
        SetSort[setSortBy field]
        SetView[setViewMode mode]
        ClearAll[clearSelection]
    end

    subgraph "Components Using Store"
        Library[Media Library]
        Timeline[Timeline<br/> when dragging]
        Export[Export Dialog<br/> for validation]
    end

    State --> Items
    State --> Selected
    State --> Search
    State --> Sort
    State --> View

    Library --> AddItem
    Library --> RemoveItem
    Library --> SelectItem
    Library --> SetSearch
    Library --> SetSort
    Library --> SetView

    AddItem --> State
    RemoveItem --> State
    UpdateItem --> State
    SelectItem --> State
    SetSearch --> State
    SetSort --> State
    SetView --> State

    style State fill:#ffd93d,stroke:#333,stroke-width:3px
```

---

## 5. Media Item Data Structure

```mermaid
classDiagram
    class MediaItem {
        +string id
        +string filename
        +string filePath
        +number duration
        +string thumbnail
        +Date dateAdded
        +VideoMetadata metadata
        +getThumbnailUrl()
        +getFormattedDuration()
    }

    class VideoMetadata {
        +number width
        +number height
        +number fps
        +string codec
        +number bitrate
        +string format
        +boolean hasAudio
    }

    MediaItem --> VideoMetadata : has

    note for MediaItem "duration: in seconds\nthumbnail: base64 or file path\ndateAdded: Date object"

    note for VideoMetadata "fps: frames per second\nbitrate: in kbps\ncodec: e.g., 'h264', 'vp9'"
```

---

## 6. Thumbnail Generation

```mermaid
flowchart TD
    Start[Video imported]
    CheckCache{Thumbnail<br/>cached?}
    UseCache[Use cached thumbnail]

    Generate[Generate new thumbnail]
    FFmpegCmd["ffmpeg -i video.mp4<br/>-ss 00:00:00<br/>-frames:v 1<br/>-q:v 2<br/>thumbnail.jpg"]

    CreateThumb[Extract first frame]
    Resize[Resize to 160×90]
    SaveCache[Save to cache directory]

    StorePath[Store thumbnail path<br/>in mediaStore]
    DisplayUI[Display in UI]

    Start --> CheckCache
    CheckCache -->|Yes| UseCache
    CheckCache -->|No| Generate

    Generate --> FFmpegCmd
    FFmpegCmd --> CreateThumb
    CreateThumb --> Resize
    Resize --> SaveCache

    UseCache --> StorePath
    SaveCache --> StorePath
    StorePath --> DisplayUI

    style Start fill:#95e1d3,stroke:#333,stroke-width:2px
    style DisplayUI fill:#95e1d3,stroke:#333,stroke-width:2px
    style FFmpegCmd fill:#ffd93d,stroke:#333,stroke-width:2px
```

---

## 7. Search & Filter Implementation

```mermaid
sequenceDiagram
    participant User
    participant SearchBar
    participant Store as mediaStore
    participant Filter as Filter Logic
    participant UI as Media Grid

    User->>SearchBar: Type search query
    SearchBar->>Store: setSearchQuery("intro")

    Store->>Filter: Get items from store
    Filter->>Filter: Filter by filename match

    alt Search "intro"
        Filter->>Filter: Match "intro-video.mp4" ✓
        Filter->>Filter: Match "main-intro.mov" ✓
        Filter->>Filter: Skip "outro-clip.mp4" ✗
    end

    Filter-->>Store: Filtered results
    Store->>UI: Update displayed items
    UI-->>User: Show matching items only

    User->>SearchBar: Clear search
    SearchBar->>Store: setSearchQuery("")
    Store->>UI: Show all items
```

---

## 8. Sort Options

```mermaid
graph TB
    SortDropdown[Sort Dropdown]

    SortDropdown --> ByName[Sort by Name<br/>A-Z]
    SortDropdown --> ByDate[Sort by Date Added<br/>Newest first]
    SortDropdown --> ByDuration[Sort by Duration<br/>Longest first]
    SortDropdown --> BySize[Sort by File Size<br/>Largest first]

    subgraph "Sort Logic"
        NameSort["items.sort<br/>  a.filename vs b.filename"]
        DateSort["items.sort<br/>  b.dateAdded - a.dateAdded"]
        DurationSort["items.sort<br/>  b.duration - a.duration"]
        SizeSort["items.sort<br/>  b.fileSize - a.fileSize"]
    end

    ByName --> NameSort
    ByDate --> DateSort
    ByDuration --> DurationSort
    BySize --> SizeSort

    NameSort --> Update[Update UI]
    DateSort --> Update
    DurationSort --> Update
    SizeSort --> Update

    style SortDropdown fill:#61dafb,stroke:#333,stroke-width:2px
```

---

## 9. Context Menu Actions

```mermaid
graph TB
    RightClick[Right-click Media Item]

    RightClick --> Menu[Context Menu]

    Menu --> AddToTimeline["Add to Timeline<br/>Drag alternative"]
    Menu --> Rename["Rename<br/>Edit filename"]
    Menu --> Delete["Delete<br/>Remove from library"]
    Menu --> Reveal["Reveal in Finder<br/>Open file location"]
    Menu --> Properties["Properties<br/>View full metadata"]
    Menu --> Duplicate["Duplicate<br/>Create copy (Stretch)"]

    subgraph "Actions"
        ToTimeline[Add clip to timeline]
        RenameDialog[Show rename dialog]
        DeleteConfirm[Confirm deletion]
        OpenFinder[Open file manager]
        ShowMeta[Show metadata modal]
    end

    AddToTimeline --> ToTimeline
    Rename --> RenameDialog
    Delete --> DeleteConfirm
    Reveal --> OpenFinder
    Properties --> ShowMeta

    style Menu fill:#ffd93d,stroke:#333,stroke-width:2px
    style Delete fill:#ff6b6b,stroke:#333,stroke-width:2px
```

---

## 10. Delete Media Item Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Media Library
    participant Modal as Confirmation Modal
    participant Store as mediaStore
    participant IPC
    participant Main as Main Process
    participant FS as File System

    User->>UI: Right-click → Delete<br/>OR Select + Press Delete
    UI->>Modal: Show confirmation:<br/>"Delete video-clip.mp4?"

    Modal->>User: Show options:<br/>- Remove from library only<br/>- Delete file from disk

    alt Remove from library only
        User->>Modal: Click "Remove from library"
        Modal->>Store: removeItem(id)
        Store->>UI: Re-render without item
        UI-->>User: Item removed
    else Delete file from disk
        User->>Modal: Click "Delete file"
        Modal->>IPC: invoke('delete-file', { filePath })
        IPC->>Main: Handle delete
        Main->>FS: fs.unlink(filePath)
        FS-->>Main: File deleted
        Main-->>IPC: Success
        IPC-->>Store: removeItem(id)
        Store->>UI: Re-render
        UI-->>User: File deleted
    end
```

---

## 11. Batch Operations

```mermaid
graph TB
    SelectMultiple[User selects multiple items<br/>Cmd+Click / Shift+Click]

    SelectMultiple --> ShowActions[Show batch actions bar]

    ShowActions --> Action1[Add All to Timeline]
    ShowActions --> Action2[Delete Selected]
    ShowActions --> Action3[Export Selected<br/>Stretch]
    ShowActions --> Action4[Clear Selection]

    Action1 --> AddBatch[Loop through selected items<br/>Add each to timeline]
    Action2 --> DeleteBatch[Confirm deletion<br/>Delete all selected]
    Action3 --> ExportBatch[Export as separate files<br/>or concatenated]
    Action4 --> ClearSel[Clear selection set]

    subgraph "Selection State"
        SelectedSet["selectedIds: Set<br/>{id1, id2, id3}"]
    end

    SelectMultiple --> SelectedSet
    SelectedSet --> ShowActions

    style ShowActions fill:#ffd93d,stroke:#333,stroke-width:2px
    style SelectedSet fill:#61dafb,stroke:#333,stroke-width:2px
```

---

## 12. View Modes: Grid vs List

```mermaid
graph LR
    subgraph "Grid View (Default)"
        GridContainer[Grid Container]
        GridItem1[Item 1<br/>Thumbnail<br/>Filename]
        GridItem2[Item 2<br/>Thumbnail<br/>Filename]
        GridItemN[Item × N]

        GridContainer --> GridItem1
        GridContainer --> GridItem2
        GridContainer --> GridItemN

        GridStyle["CSS Grid<br/>3-4 columns<br/>Square cards"]
    end

    subgraph "List View"
        ListContainer[List Container]
        ListItem1[Item 1 | Thumbnail | Name | Duration | Size]
        ListItem2[Item 2 | Thumbnail | Name | Duration | Size]
        ListItemN[Item × N]

        ListContainer --> ListItem1
        ListContainer --> ListItem2
        ListContainer --> ListItemN

        ListStyle["Table layout<br/>Full row<br/>More metadata"]
    end

    Toggle["View Toggle Button<br/>Grid ⇄ List"]

    Toggle --> GridContainer
    Toggle --> ListContainer

    style GridContainer fill:#61dafb,stroke:#333,stroke-width:2px
    style ListContainer fill:#61dafb,stroke:#333,stroke-width:2px
```

---

## 13. Metadata Extraction

```mermaid
flowchart TD
    Import[Video Imported]

    FFprobeCmd["ffprobe -v quiet<br/>-print_format json<br/>-show_format<br/>-show_streams<br/>video.mp4"]

    ParseJSON[Parse JSON Output]

    Extract[Extract Metadata]

    subgraph "Extracted Data"
        Duration[duration: 125.5]
        Width[width: 1920]
        Height[height: 1080]
        Codec[codec_name: 'h264']
        FPS[avg_frame_rate: '30/1']
        Bitrate[bit_rate: '2500000']
        HasAudio[audio_stream: true]
    end

    Store[Store in mediaStore]
    DisplayUI[Display in UI]

    Import --> FFprobeCmd
    FFprobeCmd --> ParseJSON
    ParseJSON --> Extract

    Extract --> Duration
    Extract --> Width
    Extract --> Height
    Extract --> Codec
    Extract --> FPS
    Extract --> Bitrate
    Extract --> HasAudio

    Duration --> Store
    Width --> Store
    Height --> Store
    Codec --> Store
    FPS --> Store
    Bitrate --> Store
    HasAudio --> Store

    Store --> DisplayUI

    style Import fill:#95e1d3,stroke:#333,stroke-width:2px
    style FFprobeCmd fill:#ffd93d,stroke:#333,stroke-width:2px
    style Store fill:#61dafb,stroke:#333,stroke-width:2px
```

---

## 14. File System Storage

```mermaid
graph TB
    subgraph "User Files"
        UserVideos[User Video Files<br/>~/Videos/clips/]
        UserImported[Imported from anywhere<br/>Various locations]
    end

    subgraph "Application Cache"
        CacheDir["~/Library/Application Support/ClipForge/"]
        Thumbnails["cache/thumbnails/<br/>video-id.jpg"]
        Metadata["cache/metadata/<br/>video-id.json"]
    end

    subgraph "Media Store (Zustand)"
        MediaStore["mediaStore<br/>References only file paths"]
    end

    UserVideos --> MediaStore
    UserImported --> MediaStore

    MediaStore --> Thumbnails
    MediaStore --> Metadata

    subgraph "Cleanup Strategy"
        OnDelete["On video delete:<br/>- Remove from mediaStore<br/>- Delete thumbnail<br/>- Delete metadata cache<br/>- Optionally delete source file"]
    end

    MediaStore --> OnDelete

    style MediaStore fill:#ffd93d,stroke:#333,stroke-width:2px
    style Thumbnails fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 15. Import Error Handling

```mermaid
flowchart TD
    SelectFile[User selects file]

    ValidateType{Valid file type?}
    InvalidType[Error: Unsupported format<br/>Supported: MP4, MOV, WebM]

    CheckExists{File exists?}
    NotFound[Error: File not found]

    CheckReadable{File readable?}
    NoPermission[Error: Permission denied]

    ProbeMetadata{Extract metadata?}
    CorruptFile[Error: Corrupt or invalid video]

    CheckDuration{Has duration?}
    NoDuration[Warning: Cannot determine length<br/>Import anyway?]

    GenerateThumbnail{Generate thumbnail?}
    NoThumbnail[Warning: Thumbnail failed<br/>Use default icon]

    Success[Import successful<br/>Add to library]

    SelectFile --> ValidateType
    ValidateType -->|No| InvalidType
    ValidateType -->|Yes| CheckExists

    CheckExists -->|No| NotFound
    CheckExists -->|Yes| CheckReadable

    CheckReadable -->|No| NoPermission
    CheckReadable -->|Yes| ProbeMetadata

    ProbeMetadata -->|Failed| CorruptFile
    ProbeMetadata -->|Success| CheckDuration

    CheckDuration -->|No| NoDuration
    CheckDuration -->|Yes| GenerateThumbnail

    NoDuration -->|Continue| GenerateThumbnail

    GenerateThumbnail -->|Failed| NoThumbnail
    GenerateThumbnail -->|Success| Success

    NoThumbnail -->|Continue| Success

    style SelectFile fill:#95e1d3,stroke:#333,stroke-width:2px
    style Success fill:#95e1d3,stroke:#333,stroke-width:2px
    style InvalidType fill:#ff6b6b,stroke:#333,stroke-width:2px
    style CorruptFile fill:#ff6b6b,stroke:#333,stroke-width:2px
```

---

**Last Updated:** October 27, 2025
**Related Documents:**
- [Media Management Feature PRD](../../prd/features/media-management.md)
- [Master Architecture](../ARCHITECTURE.md)
- [Timeline Editing Diagram](./timeline-editing.md)
