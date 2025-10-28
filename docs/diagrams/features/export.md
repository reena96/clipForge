# Export - Feature Diagrams

**Version:** 1.0
**Last Updated:** October 27, 2025

---

## Overview

This document contains detailed diagrams for the Export feature, showing FFmpeg processing, encoding flows, and progress tracking.

**Related PRD:** [Export Feature](../../prd/features/export.md)

---

## 1. Export Feature Architecture

```mermaid
graph TB
    ExportUI[Export Dialog UI]

    ExportUI --> Settings[Export Settings]
    ExportUI --> Progress[Progress Display]
    ExportUI --> Actions[Action Buttons]

    Settings --> Resolution[Resolution Selector<br/>720p, 1080p, Source]
    Settings --> Format[Format Selector<br/>MP4 default]
    Settings --> Quality[Quality Preset<br/>Fast, Medium, High]
    Settings --> Filename[Output Filename]
    Settings --> Location[Save Location]

    Progress --> ProgressBar[Progress Bar 0-100%]
    Progress --> TimeRemaining[Time Remaining]
    Progress --> CurrentStep[Current Step<br/>"Encoding video..."]

    Actions --> ExportBtn[Export Button]
    Actions --> CancelBtn[Cancel Button]

    subgraph MainProcess["Main Process (FFmpeg)"]
        FFmpegService[FFmpeg Service]
        FilterComplex[Build filter_complex]
        Encode[Encode Video]
        ProgressEvents[Progress Events]
    end

    ExportBtn --> FFmpegService
    FFmpegService --> FilterComplex
    FilterComplex --> Encode
    Encode --> ProgressEvents
    ProgressEvents --> Progress

    style ExportUI fill:#ff6b6b,stroke:#333,stroke-width:3px
    style FFmpegService fill:#ffd93d,stroke:#333,stroke-width:2px
```

---

## 2. Export Flow: Complete Sequence

```mermaid
sequenceDiagram
    participant User
    participant UI as Export Dialog
    participant Store as timelineStore
    participant IPC as IPC Bridge
    participant Main as Main Process
    participant FFmpeg as fluent-ffmpeg
    participant FS as File System

    User->>UI: Click "Export"
    UI->>UI: Show export dialog

    User->>UI: Configure settings<br/>(resolution, quality, filename)
    User->>UI: Click "Export" button

    UI->>Store: Get timeline clips
    Store-->>UI: Return clips array

    UI->>IPC: invoke('export-video', {<br/>  clips,<br/>  outputPath,<br/>  resolution,<br/>  quality<br/>})

    IPC->>Main: Handle export request
    Main->>Main: Validate clips
    Main->>FFmpeg: Build FFmpeg command

    rect rgb(255, 240, 220)
        Note over FFmpeg: Build filter_complex
        FFmpeg->>FFmpeg: Create concat filter
        FFmpeg->>FFmpeg: Apply trims
        FFmpeg->>FFmpeg: Add scale filter
    end

    FFmpeg->>FFmpeg: Start encoding

    loop Progress Updates (every second)
        FFmpeg->>Main: Progress event {<br/>  percent,<br/>  currentFps,<br/>  targetSize<br/>}
        Main->>IPC: send('export-progress', data)
        IPC->>UI: Update progress bar
        UI->>User: Show progress
    end

    FFmpeg->>FS: Write output.mp4
    FFmpeg-->>Main: Encoding complete

    Main-->>IPC: Return { success: true, filePath }
    IPC-->>UI: Export successful
    UI->>User: Show "Export complete!"
    UI->>UI: Option to open file location
```

---

## 3. FFmpeg Filter Complex Construction

```mermaid
flowchart TD
    Start[Start Export]
    GetClips[Get timeline clips]

    CheckClips{Number of clips?}

    SingleClip[Single Clip]
    MultiClip[Multiple Clips]

    subgraph "Single Clip Process"
        Trim1[Apply trim:<br/>-ss startTime -t duration]
        Scale1[Scale to resolution:<br/>scale=1920:1080]
        Encode1[Encode:<br/>-c:v libx264 -crf 23]
    end

    subgraph "Multiple Clips Process"
        BuildConcat[Build concat filter:<br/>concat=n=3:v=1:a=1]
        ApplyTrims[Apply trims per clip:<br/>trim, setpts]
        ScaleAll[Scale final output]
        EncodeAll[Encode result]
    end

    Start --> GetClips
    GetClips --> CheckClips

    CheckClips -->|1| SingleClip
    CheckClips -->|2+| MultiClip

    SingleClip --> Trim1
    Trim1 --> Scale1
    Scale1 --> Encode1
    Encode1 --> Output[Output File]

    MultiClip --> BuildConcat
    BuildConcat --> ApplyTrims
    ApplyTrims --> ScaleAll
    ScaleAll --> EncodeAll
    EncodeAll --> Output

    style Start fill:#95e1d3,stroke:#333,stroke-width:2px
    style Output fill:#95e1d3,stroke:#333,stroke-width:2px
    style BuildConcat fill:#ffd93d,stroke:#333,stroke-width:2px
```

---

## 4. FFmpeg Command Example

```mermaid
graph TB
    Command[FFmpeg Command Structure]

    Command --> Inputs[Input Files]
    Command --> Filters[Filter Complex]
    Command --> Encoding[Encoding Options]
    Command --> Output[Output File]

    Inputs --> Input1["ffmpeg -i clip1.mp4"]
    Inputs --> Input2["-i clip2.mp4"]
    Inputs --> Input3["-i clip3.mp4"]

    Filters --> FilterDef["-filter_complex"]
    FilterDef --> Trim["[0:v]trim=start=0:end=10,setpts=PTS-STARTPTS[v0];"]
    FilterDef --> Concat["[v0][v1][v2]concat=n=3:v=1:a=1[outv][outa];"]
    FilterDef --> Scale["[outv]scale=1920:1080[scaled]"]

    Encoding --> Codec["-c:v libx264"]
    Encoding --> CRF["-crf 23"]
    Encoding --> Preset["-preset medium"]
    Encoding --> Audio["-c:a aac -b:a 192k"]

    Output --> OutputFile["output.mp4"]

    style Command fill:#ffd93d,stroke:#333,stroke-width:3px
    style FilterDef fill:#ff6b6b,stroke:#333,stroke-width:2px
```

---

## 5. Resolution & Quality Presets

```mermaid
graph TB
    Presets[Export Presets]

    Presets --> ResolutionPresets[Resolution Presets]
    Presets --> QualityPresets[Quality Presets]

    ResolutionPresets --> R720["720p HD<br/>1280x720"]
    ResolutionPresets --> R1080["1080p Full HD<br/>1920x1080"]
    ResolutionPresets --> RSource["Source Resolution<br/>Match input"]

    QualityPresets --> Fast["Fast<br/>-crf 28 -preset fast<br/>Smaller file, lower quality"]
    QualityPresets --> Medium["Medium (Default)<br/>-crf 23 -preset medium<br/>Balanced"]
    QualityPresets --> High["High Quality<br/>-crf 18 -preset slow<br/>Larger file, best quality"]

    subgraph "File Size Estimates (10min video)"
        Size720Fast["720p Fast: ~200MB"]
        Size1080Med["1080p Medium: ~500MB"]
        Size1080High["1080p High: ~1GB"]
    end

    R720 --> Size720Fast
    R1080 --> Size1080Med
    R1080 --> Size1080High

    style Presets fill:#ffd93d,stroke:#333,stroke-width:3px
    style Medium fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 6. Progress Tracking Implementation

```mermaid
sequenceDiagram
    participant FFmpeg as fluent-ffmpeg
    participant Handler as Progress Handler
    participant IPC
    participant UI as Export Dialog

    FFmpeg->>Handler: on('progress', event)

    Handler->>Handler: Calculate progress:<br/>currentTime / totalDuration

    Handler->>Handler: Format data: {<br/>  percent: 45.5,<br/>  currentFps: 30,<br/>  currentKbps: 2500,<br/>  targetSize: "250MB",<br/>  timemark: "00:02:15"<br/>}

    Handler->>IPC: mainWindow.webContents.send(<br/>  'export-progress',<br/>  progressData<br/>)

    IPC->>UI: Event received

    UI->>UI: Update progress bar
    UI->>UI: Update time remaining:<br/>"2 minutes left"
    UI->>UI: Update speed:<br/>"Encoding at 30fps"

    Note over UI: Every second until complete
```

---

## 7. Export State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle: App running

    Idle --> DialogOpen: User clicks Export

    DialogOpen --> Configuring: Show dialog

    Configuring --> Validating: User clicks Export button
    Configuring --> Idle: User clicks Cancel

    Validating --> Error: Invalid settings
    Error --> Configuring: Show error message

    Validating --> Preparing: Settings valid

    Preparing --> Processing: Start FFmpeg
    Processing --> Encoding: Build filter_complex

    Encoding --> Encoding: Progress updates
    Encoding --> Cancelling: User clicks Cancel
    Encoding --> Complete: Encoding done

    Cancelling --> Cleanup: Stop FFmpeg
    Cleanup --> Idle: Show cancelled message

    Complete --> Saving: Write file
    Saving --> Success: File saved

    Success --> Idle: Show success message

    note right of Encoding
        - Progress bar updating
        - Time remaining calculated
        - FPS displayed
        - Can cancel anytime
    end note

    note right of Success
        - File saved
        - Option to open location
        - Ready for next export
    end note
```

---

## 8. Export Error Handling

```mermaid
flowchart TD
    Start[Start Export]

    ValidateClips{Valid clips?}
    NoClips[Error: No clips to export]

    ValidatePath{Valid output path?}
    InvalidPath[Error: Cannot write to location]

    CheckFFmpeg{FFmpeg available?}
    NoFFmpeg[Error: FFmpeg not found]

    StartEncode[Start encoding]

    EncodeError{Encoding error?}
    CodecError[Error: Codec not supported]
    DiskError[Error: Disk full]
    UnknownError[Error: Unknown error]

    Success[Export successful]

    Start --> ValidateClips
    ValidateClips -->|No| NoClips
    ValidateClips -->|Yes| ValidatePath

    ValidatePath -->|No| InvalidPath
    ValidatePath -->|Yes| CheckFFmpeg

    CheckFFmpeg -->|No| NoFFmpeg
    CheckFFmpeg -->|Yes| StartEncode

    StartEncode --> EncodeError

    EncodeError -->|Codec| CodecError
    EncodeError -->|Disk| DiskError
    EncodeError -->|Other| UnknownError
    EncodeError -->|None| Success

    NoClips --> End[Show error to user]
    InvalidPath --> End
    NoFFmpeg --> End
    CodecError --> End
    DiskError --> End
    UnknownError --> End

    Success --> Done[Return to app]

    style Start fill:#95e1d3,stroke:#333,stroke-width:2px
    style Success fill:#95e1d3,stroke:#333,stroke-width:2px
    style NoClips fill:#ff6b6b,stroke:#333,stroke-width:2px
    style DiskError fill:#ff6b6b,stroke:#333,stroke-width:2px
```

---

## 9. Multi-Clip Concatenation

```mermaid
graph TB
    Clip1[Clip 1: 00:00-00:10<br/>input1.mp4]
    Clip2[Clip 2: 00:10-00:25<br/>input2.mp4]
    Clip3[Clip 3: 00:25-00:40<br/>input3.mp4]

    subgraph "FFmpeg Processing"
        Input1["[0:v] input video 1"]
        Input2["[1:v] input video 2"]
        Input3["[2:v] input video 3"]

        Trim1["trim=start=0:end=10"]
        Trim2["trim=start=5:end=20"]
        Trim3["trim=start=2:end=17"]

        SetPTS1["setpts=PTS-STARTPTS [v0]"]
        SetPTS2["setpts=PTS-STARTPTS [v1]"]
        SetPTS3["setpts=PTS-STARTPTS [v2]"]

        Concat["concat=n=3:v=1:a=1 [outv][outa]"]

        Scale["scale=1920:1080 [scaled]"]
        Encode["libx264 -crf 23"]
    end

    Output[output.mp4<br/>00:00-00:40<br/>Seamless]

    Clip1 --> Input1
    Clip2 --> Input2
    Clip3 --> Input3

    Input1 --> Trim1
    Input2 --> Trim2
    Input3 --> Trim3

    Trim1 --> SetPTS1
    Trim2 --> SetPTS2
    Trim3 --> SetPTS3

    SetPTS1 --> Concat
    SetPTS2 --> Concat
    SetPTS3 --> Concat

    Concat --> Scale
    Scale --> Encode
    Encode --> Output

    style Concat fill:#ffd93d,stroke:#333,stroke-width:3px
    style Output fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 10. Hardware Acceleration

```mermaid
graph TB
    ExportStart[Export Started]

    DetectPlatform{Detect Platform}

    macOS[macOS Platform]
    Windows[Windows Platform]

    macOS --> CheckVT{VideoToolbox<br/>Available?}
    Windows --> CheckNVENC{NVENC<br/>Available?}

    CheckVT -->|Yes| UseVT["Use h264_videotoolbox<br/>Hardware encoding"]
    CheckVT -->|No| UseSoftware["Use libx264<br/>Software encoding"]

    CheckNVENC -->|Yes| UseNVENC["Use h264_nvenc<br/>NVIDIA GPU encoding"]
    CheckNVENC -->|No| CheckQSV{Intel Quick Sync<br/>Available?}

    CheckQSV -->|Yes| UseQSV["Use h264_qsv<br/>Intel GPU encoding"]
    CheckQSV -->|No| UseSoftware

    UseVT --> Encode[Faster Encoding<br/>2-3x speedup]
    UseNVENC --> Encode
    UseQSV --> Encode
    UseSoftware --> EncodeSlow[Standard Speed]

    Encode --> Complete[Export Complete]
    EncodeSlow --> Complete

    style ExportStart fill:#95e1d3,stroke:#333,stroke-width:2px
    style UseVT fill:#ffd93d,stroke:#333,stroke-width:2px
    style UseNVENC fill:#ffd93d,stroke:#333,stroke-width:2px
```

---

## 11. Export Dialog UI Layout

```mermaid
graph TB
    Dialog[Export Dialog Modal]

    Dialog --> Header[Header: "Export Video"]
    Dialog --> Body[Dialog Body]
    Dialog --> Footer[Dialog Footer]

    Body --> LeftPanel[Settings Panel]
    Body --> RightPanel[Preview Panel]

    LeftPanel --> ResSelect["Resolution Dropdown<br/>720p / 1080p / Source"]
    LeftPanel --> QualSelect["Quality Dropdown<br/>Fast / Medium / High"]
    LeftPanel --> FormatSelect["Format Dropdown<br/>MP4 (default)"]
    LeftPanel --> FileInput["Output Filename<br/>my-video.mp4"]
    LeftPanel --> LocationBtn["Choose Location Button"]

    RightPanel --> Summary["Export Summary:<br/>Duration: 2:45<br/>Clips: 5<br/>Est. Size: approx 500MB"]
    RightPanel --> Thumbnail["Timeline Thumbnail<br/>Preview"]

    Footer --> ProgressArea[Progress Area<br/>Hidden until export starts]
    Footer --> CancelBtn[Cancel Button]
    Footer --> ExportBtn[Export Button<br/>Primary]

    ProgressArea --> ProgressBar[Progress Bar 0-100%]
    ProgressArea --> StatusText["Status: 'Encoding video...'"]
    ProgressArea --> TimeLeft["Time Remaining: '2 min'"]

    style Dialog fill:#61dafb,stroke:#333,stroke-width:3px
    style ExportBtn fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 12. Cancel Export Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Export Dialog
    participant IPC
    participant Main as Main Process
    participant FFmpeg

    Note over FFmpeg: Export in progress...

    User->>UI: Click "Cancel"
    UI->>UI: Disable cancel button
    UI->>UI: Show "Cancelling..."

    UI->>IPC: invoke('cancel-export')
    IPC->>Main: Handle cancel request

    Main->>FFmpeg: ffmpeg.kill('SIGINT')
    FFmpeg->>FFmpeg: Stop encoding
    FFmpeg->>FFmpeg: Clean up temp files

    FFmpeg-->>Main: Process terminated
    Main-->>IPC: Return { cancelled: true }

    IPC-->>UI: Export cancelled
    UI->>UI: Hide progress
    UI->>UI: Show "Export cancelled"
    UI->>User: Close dialog
```

---

**Last Updated:** October 27, 2025
**Related Documents:**
- [Export Feature PRD](../../prd/features/export.md)
- [Master Architecture](../ARCHITECTURE.md)
- [FFmpeg Integration PRD](../../prd/technical/ffmpeg-integration.md)
