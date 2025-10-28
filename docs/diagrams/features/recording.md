# Recording - Feature Diagrams

**Version:** 1.0
**Last Updated:** October 27, 2025

---

## Overview

This document contains detailed diagrams for the Recording feature, showing screen/webcam capture flows, MediaRecorder integration, and data handling.

**Related PRD:** [Recording Feature](../../prd/features/recording.md)

---

## 1. Recording Feature Architecture

```mermaid
graph TB
    RecordUI[Recording UI Component]

    RecordUI --> SourceSelect[Source Selection]
    RecordUI --> Preview[Live Preview]
    RecordUI --> Controls[Recording Controls]

    SourceSelect --> Screen[Screen Capture<br/>getDisplayMedia ]
    SourceSelect --> Webcam[Webcam Capture<br/>getUserMedia ]
    SourceSelect --> Both[Screen + Webcam<br/>Combined]
    SourceSelect --> Audio[Microphone<br/>getUserMedia audio]

    Controls --> StartBtn[Start Recording Button]
    Controls --> StopBtn[Stop Recording Button]
    Controls --> PauseBtn[Pause Button<br/>Stretch]
    Controls --> Timer[Recording Timer]

    Preview --> LiveFeed[Live Video Feed<br/><video> element]
    Preview --> AudioMeter[Audio Level Meter]

    subgraph "Recording State (recordingStore)"
        State[State Object]
        IsRecording[isRecording: boolean]
        MediaStream[mediaStream: MediaStream]
        Recorder[mediaRecorder: MediaRecorder]
        Chunks[recordedChunks: Blob]
    end

    RecordUI --> State

    style RecordUI fill:#ff6b6b,stroke:#333,stroke-width:3px
    style Screen fill:#61dafb,stroke:#333,stroke-width:2px
    style Webcam fill:#61dafb,stroke:#333,stroke-width:2px
```

---

## 2. Screen Recording Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Recording UI
    participant Browser as Browser API
    participant Recorder as MediaRecorder
    participant Store as recordingStore
    participant IPC as IPC Bridge
    participant Main as Main Process
    participant FS as File System
    participant Timeline as Timeline

    User->>UI: Click "Record Screen"
    UI->>Browser: navigator.mediaDevices.getDisplayMedia({<br/>  video: true<br/>})

    Browser->>User: Show screen picker dialog
    User->>Browser: Select screen/window
    Browser-->>UI: Return MediaStream

    UI->>Store: setMediaStream(stream)
    UI->>UI: Show live preview

    User->>UI: Click "Start Recording"
    UI->>Recorder: new MediaRecorder(stream, {<br/>  mimeType: 'video/webm'<br/>})

    Recorder->>Recorder: ondataavailable(chunks)
    Store->>Store: Collect chunks

    UI->>User: Show recording timer

    User->>UI: Click "Stop Recording"
    UI->>Recorder: recorder.stop()
    Recorder->>Recorder: onstop()

    Recorder->>Store: Combine chunks → Blob
    Store->>IPC: invoke('save-recording', {<br/>  blob,<br/>  filename: 'screen-recording.webm'<br/>})

    IPC->>Main: Save to file system
    Main->>FS: Write blob to disk
    FS-->>Main: Return file path

    Main-->>IPC: Return { filePath }
    IPC-->>UI: Recording saved

    UI->>Timeline: Auto-add to timeline
    Timeline->>User: Clip appears on timeline
```

---

## 3. Webcam Recording Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Recording UI
    participant Browser as Browser API
    participant DeviceList as Device Selection
    participant Recorder as MediaRecorder
    participant Store as recordingStore

    User->>UI: Click "Record Webcam"

    UI->>Browser: navigator.mediaDevices.enumerateDevices()
    Browser-->>UI: List of cameras

    UI->>DeviceList: Show camera dropdown
    User->>DeviceList: Select camera

    DeviceList->>Browser: navigator.mediaDevices.getUserMedia({<br/>  video: { deviceId: selectedCamera },<br/>  audio: false<br/>})

    Browser->>User: Request camera permission
    User->>Browser: Allow
    Browser-->>UI: Return video MediaStream

    UI->>Store: setMediaStream(stream)
    UI->>UI: Show webcam preview

    User->>UI: Click "Start Recording"
    UI->>Recorder: Start MediaRecorder

    Note over Recorder,Store: Recording logic same as screen recording

    User->>UI: Click "Stop"
    Recorder->>Store: Save as webcam-TIMESTAMP.webm
```

---

## 4. Screen + Webcam (Picture-in-Picture)

```mermaid
graph TB
    User[User selects<br/>"Screen + Webcam"]

    GetScreen[Get Screen Stream]
    GetWebcam[Get Webcam Stream]

    CombineMethod{Combination Method}

    subgraph Method1["Method 1: Separate Tracks"]
        AddTracks[Add both video tracks<br/>to MediaRecorder]
        RecordBoth[Record combined stream]
        TwoTracks[Output: Single file<br/>2 video tracks]
    end

    subgraph Method2["Method 2: Canvas Composition - Recommended"]
        CreateCanvas[Create Canvas Element]
        DrawScreen[Draw screen stream]
        DrawWebcam[Draw webcam small overlay]
        CaptureCanvas[Capture canvas stream]
        RecordCanvas[Record canvas stream]
        SingleTrack[Output: Single file<br/>PiP composited]
    end

    User --> GetScreen
    User --> GetWebcam
    GetScreen --> CombineMethod
    GetWebcam --> CombineMethod

    CombineMethod -->|"Simpler"| AddTracks
    AddTracks --> RecordBoth
    RecordBoth --> TwoTracks

    CombineMethod -->|"Recommended"| CreateCanvas
    CreateCanvas --> DrawScreen
    DrawScreen --> DrawWebcam
    DrawWebcam --> CaptureCanvas
    CaptureCanvas --> RecordCanvas
    RecordCanvas --> SingleTrack

    style CreateCanvas fill:#ffd93d,stroke:#333,stroke-width:2px
    style SingleTrack fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 5. Audio Recording (Microphone)

```mermaid
sequenceDiagram
    participant User
    participant UI as Recording UI
    participant Browser as Browser API
    participant AudioMeter as Audio Level Meter
    participant Recorder as MediaRecorder

    User->>UI: Enable microphone toggle
    UI->>Browser: navigator.mediaDevices.getUserMedia({<br/>  audio: {<br/>    echoCancellation: true,<br/>    noiseSuppression: true<br/>  }<br/>})

    Browser->>User: Request mic permission
    User->>Browser: Allow
    Browser-->>UI: Return audio MediaStream

    UI->>AudioMeter: Connect stream
    AudioMeter->>AudioMeter: Analyze audio levels
    AudioMeter->>User: Show visual meter

    alt Recording screen + audio
        UI->>Recorder: Combine screen video + audio
        Recorder->>Recorder: Record both tracks
    else Recording audio only
        UI->>Recorder: Record audio track only
    end
```

---

## 6. Recording State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle: App starts

    Idle --> SourceSelection: User clicks "Record"

    SourceSelection --> GettingPermissions: User selects source

    GettingPermissions --> PermissionDenied: User denies
    PermissionDenied --> Idle: Show error

    GettingPermissions --> PreviewReady: User allows

    PreviewReady --> Recording: Click "Start"
    PreviewReady --> Idle: Cancel

    Recording --> Paused: Click "Pause"<br/>(Stretch)
    Paused --> Recording: Click "Resume"

    Recording --> Processing: Click "Stop"
    Paused --> Processing: Click "Stop"

    Processing --> Saving: Combine chunks
    Saving --> Complete: File saved

    Complete --> Idle: Add to timeline

    note right of Recording
        - Timer running
        - Preview showing
        - Chunks collecting
    end note

    note right of Complete
        - File saved
        - Added to timeline
        - Ready for next recording
    end note
```

---

## 7. MediaRecorder Configuration

```mermaid
graph TB
    Config[MediaRecorder Config]

    Config --> MimeType[Mime Type Selection]
    Config --> Bitrate[Bitrate Settings]
    Config --> Timeslice[Timeslice Interval]

    MimeType --> WebM[video/webm<br/>Default, best support]
    MimeType --> MP4[video/mp4<br/>Some browsers]

    Bitrate --> Low["Low: 1 Mbps<br/>(Fast, smaller files)"]
    Bitrate --> Medium["Medium: 2.5 Mbps<br/>(Balanced)"]
    Bitrate --> High["High: 5 Mbps<br/>(Quality, larger)"]

    Timeslice --> Continuous["undefined<br/>(All at once)"]
    Timeslice --> Chunked["1000ms<br/>(Every second)"]

    subgraph "Recommended Settings"
        Recommended["mimeType: 'video/webm;codecs=vp9'<br/>videoBitsPerSecond: 2500000<br/>audioBitsPerSecond: 128000"]
    end

    style Config fill:#ffd93d,stroke:#333,stroke-width:3px
    style Recommended fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 8. Recording Data Flow

```mermaid
graph LR
    subgraph "Browser Context (Renderer)"
        Source[Media Source<br/>Screen/Webcam]
        Stream[MediaStream]
        Recorder[MediaRecorder]
        Chunks[Chunks Array]
        Blob[Final Blob]
    end

    subgraph "IPC Bridge"
        IPCBridge[IPC Bridge<br/>preload.js]
    end

    subgraph "Main Process"
        SaveHandler[Save Handler]
        BufferConvert[Convert Blob<br/>to Buffer]
        FileWrite[Write to Disk]
    end

    subgraph "File System"
        TempDir[Temp Directory<br/>~/Library/Application Support/]
        RecFile[recording-TIMESTAMP.webm]
    end

    subgraph "Application State"
        MediaStore[mediaStore<br/>Add new video]
        Timeline[Timeline<br/>Auto-add clip]
    end

    Source --> Stream
    Stream --> Recorder
    Recorder --> Chunks
    Chunks --> Blob

    Blob --> IPCBridge
    IPCBridge --> SaveHandler
    SaveHandler --> BufferConvert
    BufferConvert --> FileWrite

    FileWrite --> TempDir
    TempDir --> RecFile

    RecFile --> MediaStore
    MediaStore --> Timeline

    style Recorder fill:#ff6b6b,stroke:#333,stroke-width:2px
    style RecFile fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 9. Device Selection UI

```mermaid
graph TB
    DeviceUI[Device Selection UI]

    DeviceUI --> CameraSelect[Camera Dropdown]
    DeviceUI --> MicSelect[Microphone Dropdown]
    DeviceUI --> SpeakerSelect[Speaker Dropdown<br/>Stretch]

    CameraSelect --> ListCameras[List Available Cameras]
    ListCameras --> Cam1[Built-in Camera]
    ListCameras --> Cam2[External Webcam]

    MicSelect --> ListMics[List Available Mics]
    ListMics --> Mic1[Built-in Microphone]
    ListMics --> Mic2[External Mic]

    subgraph "Get Device List"
        Enumerate["navigator.mediaDevices<br/>.enumerateDevices()"]
        Filter["Filter by kind:<br/>- videoinput<br/>- audioinput<br/>- audiooutput"]
    end

    DeviceUI --> Enumerate
    Enumerate --> Filter
    Filter --> ListCameras
    Filter --> ListMics

    style DeviceUI fill:#61dafb,stroke:#333,stroke-width:2px
```

---

## 10. Recording Error Handling

```mermaid
flowchart TD
    Start[Start Recording]

    CheckSupport{MediaRecorder<br/>supported?}
    NoSupport[Show error:<br/>"Recording not supported"]

    GetStream{Get MediaStream}
    PermDenied[Permission Denied<br/>Show instructions]
    NoDevice[No device found<br/>Check connections]

    StartRecorder{Start MediaRecorder}
    RecorderError[MediaRecorder error<br/>Try different codec]

    Recording[Recording in progress]
    StopRecorder{Stop Recording}
    SaveError[Save failed<br/>Check disk space]

    Success[Recording saved<br/>Added to timeline]

    Start --> CheckSupport
    CheckSupport -->|No| NoSupport
    CheckSupport -->|Yes| GetStream

    GetStream -->|Failed: Permission| PermDenied
    GetStream -->|Failed: Not found| NoDevice
    GetStream -->|Success| StartRecorder

    StartRecorder -->|Failed| RecorderError
    StartRecorder -->|Success| Recording

    Recording --> StopRecorder
    StopRecorder -->|Failed| SaveError
    StopRecorder -->|Success| Success

    style Start fill:#95e1d3,stroke:#333,stroke-width:2px
    style Success fill:#95e1d3,stroke:#333,stroke-width:2px
    style PermDenied fill:#ff6b6b,stroke:#333,stroke-width:2px
    style NoDevice fill:#ff6b6b,stroke:#333,stroke-width:2px
```

---

## 11. Canvas Composition for PiP

```mermaid
sequenceDiagram
    participant Screen as Screen Stream
    participant Webcam as Webcam Stream
    participant Canvas as Canvas Element
    participant CanvasCtx as Canvas Context
    participant CaptureStream as Canvas Stream
    participant Recorder as MediaRecorder

    Note over Canvas: Create canvas: 1920x1080

    loop Every frame (60fps)
        Screen->>CanvasCtx: drawImage(screenVideo, 0, 0, 1920, 1080)
        Webcam->>CanvasCtx: drawImage(webcamVideo, 1600, 880, 280, 180)
        Note over CanvasCtx: Webcam in bottom-right corner
        CanvasCtx->>Canvas: Render frame
    end

    Canvas->>CaptureStream: canvas.captureStream(60)
    CaptureStream->>Recorder: Record composite stream
    Recorder->>Recorder: Save as recording.webm
```

---

## 12. Recording Storage & Cleanup

```mermaid
graph TB
    Recording[Recording Complete]

    Save[Save to Temp Directory]
    Path["~/Library/Application Support/ClipForge/recordings/"]

    Filename["Generate filename:<br/>screen-2025-10-27-14-30-15.webm"]

    AddToMedia[Add to mediaStore]
    AddToTimeline[Auto-add to timeline]

    subgraph "Cleanup Strategy"
        UserExport{User exports<br/>project?}
        KeepFiles[Keep recordings<br/>Referenced in timeline]
        DeleteUnused[Delete unused<br/>recordings]
        UserAction[User can manually<br/>clear cache]
    end

    Recording --> Save
    Save --> Path
    Path --> Filename
    Filename --> AddToMedia
    AddToMedia --> AddToTimeline

    AddToTimeline --> UserExport
    UserExport -->|Yes| KeepFiles
    UserExport -->|No| DeleteUnused
    UserExport -->|Manual| UserAction

    style Recording fill:#ff6b6b,stroke:#333,stroke-width:2px
    style AddToTimeline fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

**Last Updated:** October 27, 2025
**Related Documents:**
- [Recording Feature PRD](../../prd/features/recording.md)
- [Master Architecture](../ARCHITECTURE.md)
- [Media Management Diagram](./media-management.md)
