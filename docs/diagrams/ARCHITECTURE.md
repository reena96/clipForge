# ClipForge - System Architecture Diagrams

**Version:** 1.0
**Last Updated:** October 27, 2025

---

## Overview

This document contains the master system architecture diagrams for ClipForge, showing the complete tech stack, data flows, and component interactions.

**Related PRD:** [Technical Architecture](../prd/technical/architecture.md)

---

## 1. High-Level System Architecture

```mermaid
graph TB
    subgraph "ClipForge Desktop App (Electron 28.x)"
        subgraph "Renderer Process (Chromium)"
            UI[React 18 UI Layer]

            subgraph "Components"
                Timeline[Timeline Editor]
                Player[Video Player<br/>Video.js]
                MediaLib[Media Library]
                Export[Export Dialog]
                Recording[Recording UI]
            end

            subgraph "State Management (Zustand)"
                TStore[timelineStore]
                MStore[mediaStore]
                PStore[playerStore]
                EStore[exportStore]
                RStore[recordingStore]
            end

            IPC_Bridge[IPC Bridge<br/>preload.js]
        end

        subgraph "Main Process (Node.js)"
            IPC_Handlers[IPC Handlers]

            subgraph "Core Services"
                FFmpeg[FFmpeg Processing<br/>fluent-ffmpeg]
                FileOps[File Operations]
                Dialogs[Native Dialogs]
                RecAPI[Recording APIs]
            end

            subgraph "FFmpeg Operations"
                Export_Svc[Export Service]
                Metadata[Metadata Extraction]
                Thumbnails[Thumbnail Generator]
            end
        end
    end

    subgraph "External Systems"
        FS[File System<br/>MP4/MOV files]
        OS[Operating System<br/>Screen/Webcam APIs]
        FFmpegBin[FFmpeg Binary<br/>Bundled]
    end

    %% UI to State
    UI --> TStore
    UI --> MStore
    UI --> PStore
    UI --> EStore
    UI --> RStore

    %% Components to UI
    Timeline --> UI
    Player --> UI
    MediaLib --> UI
    Export --> UI
    Recording --> UI

    %% Renderer to Main via IPC
    UI --> IPC_Bridge
    IPC_Bridge <-->|"invoke()<br/>on()"| IPC_Handlers

    %% Main Process Services
    IPC_Handlers --> FFmpeg
    IPC_Handlers --> FileOps
    IPC_Handlers --> Dialogs
    IPC_Handlers --> RecAPI

    %% FFmpeg Operations
    FFmpeg --> Export_Svc
    FFmpeg --> Metadata
    FFmpeg --> Thumbnails

    %% External Interactions
    FileOps <--> FS
    RecAPI <--> OS
    FFmpeg --> FFmpegBin

    style UI fill:#61dafb,stroke:#333,stroke-width:2px
    style FFmpeg fill:#ff6b6b,stroke:#333,stroke-width:2px
    style IPC_Bridge fill:#ffd93d,stroke:#333,stroke-width:2px
    style FFmpegBin fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 2. Electron Process Architecture

```mermaid
graph LR
    subgraph "Electron Application"
        Main[Main Process<br/>Node.js]
        Renderer[Renderer Process<br/>Chromium/React]
        Preload[Preload Script<br/>Security Bridge]
    end

    Main <-->|"IPC Events"| Preload
    Preload <-->|"contextBridge"| Renderer

    subgraph "Main Process Capabilities"
        NodeAPI[Node.js APIs]
        ElectronAPI[Electron APIs]
        SystemAccess[System Access]
    end

    subgraph "Renderer Capabilities"
        WebAPIs[Web APIs]
        ReactApp[React App]
        Limited[Limited System Access]
    end

    Main --> NodeAPI
    Main --> ElectronAPI
    Main --> SystemAccess

    Renderer --> WebAPIs
    Renderer --> ReactApp
    Renderer --> Limited

    style Main fill:#4a90e2,stroke:#333,stroke-width:2px
    style Renderer fill:#61dafb,stroke:#333,stroke-width:2px
    style Preload fill:#ffd93d,stroke:#333,stroke-width:2px
```

---

## 3. Technology Stack Layers

```mermaid
graph TB
    subgraph "Desktop Layer"
        Electron[Electron 28.x<br/>Desktop Framework]
        Builder[electron-builder<br/>Packaging]
    end

    subgraph "Frontend Layer"
        React[React 18.x<br/>UI Framework]
        Vite[Vite 5.x<br/>Build Tool]
        Zustand[Zustand 4.x<br/>State Management]
        DndKit[@dnd-kit<br/>Drag & Drop]
        VideoJS[Video.js<br/>Video Player]
        CSS[CSS Modules<br/>Styling]
    end

    subgraph "Media Processing Layer"
        FFmpeg[FFmpeg Binary<br/>Video Processing]
        FluentFFmpeg[fluent-ffmpeg<br/>Node.js Wrapper]
    end

    subgraph "Platform Layer"
        macOS[macOS<br/>Primary Target]
        Windows[Windows<br/>Stretch Goal]
        Chromium[Chromium Engine<br/>Same on Both]
    end

    Electron --> React
    Electron --> Builder
    React --> Vite
    React --> Zustand
    React --> DndKit
    React --> VideoJS
    React --> CSS

    Electron --> FluentFFmpeg
    FluentFFmpeg --> FFmpeg

    Electron --> macOS
    Electron --> Windows
    macOS --> Chromium
    Windows --> Chromium

    style Electron fill:#47b8e0,stroke:#333,stroke-width:3px
    style React fill:#61dafb,stroke:#333,stroke-width:3px
    style FFmpeg fill:#ff6b6b,stroke:#333,stroke-width:3px
```

---

## 4. Data Flow: Complete User Journey

```mermaid
sequenceDiagram
    participant User
    participant UI as Renderer<br/>(React)
    participant IPC as IPC Bridge
    participant Main as Main Process
    participant FFmpeg
    participant FS as File System

    %% Import Flow
    rect rgb(200, 220, 255)
        Note over User,FS: Import Video
        User->>UI: Click "Import"
        UI->>IPC: invoke('open-file-dialog')
        IPC->>Main: Handle dialog
        Main->>FS: Open native dialog
        FS-->>User: User selects file
        Main->>FFmpeg: Extract metadata
        FFmpeg-->>Main: Return metadata
        Main->>FFmpeg: Generate thumbnail
        FFmpeg-->>Main: Return thumbnail
        Main-->>IPC: Return video info
        IPC-->>UI: Update mediaStore
        UI-->>User: Show in library
    end

    %% Timeline Edit
    rect rgb(220, 255, 220)
        Note over User,FS: Timeline Editing
        User->>UI: Drag clip to timeline
        UI->>UI: Update timelineStore
        User->>UI: Trim clip
        UI->>UI: Update clip bounds
    end

    %% Export Flow
    rect rgb(255, 220, 220)
        Note over User,FS: Export Video
        User->>UI: Click "Export"
        UI->>IPC: invoke('export-video', clips)
        IPC->>Main: Handle export
        Main->>FFmpeg: Build filter_complex
        FFmpeg->>FFmpeg: Concatenate clips
        FFmpeg->>FFmpeg: Apply trims
        FFmpeg->>FFmpeg: Encode H.264

        loop Progress Updates
            FFmpeg->>Main: Progress event
            Main->>IPC: send('export-progress')
            IPC->>UI: Update progress bar
            UI-->>User: Show progress
        end

        FFmpeg->>FS: Write output.mp4
        FFmpeg-->>Main: Export complete
        Main-->>IPC: Return success
        IPC-->>UI: Show notification
        UI-->>User: "Export complete!"
    end
```

---

## 5. Component Hierarchy

```mermaid
graph TB
    App[App.jsx<br/>Root Component]

    App --> Layout[Layout Component]

    Layout --> Header[Header<br/>App Title, Menu]
    Layout --> Main[Main Content Area]
    Layout --> Footer[Footer<br/>Status Bar]

    Main --> MediaLib[MediaLibrary<br/>Component]
    Main --> Preview[Preview Area]
    Main --> Timeline[Timeline<br/>Component]

    MediaLib --> MediaGrid[MediaGrid]
    MediaGrid --> MediaItem[MediaItem × N]
    MediaItem --> Thumbnail[Thumbnail]
    MediaItem --> DragHandle[DragHandle]

    Preview --> VideoPlayer[VideoPlayer<br/>Video.js wrapper]
    Preview --> Controls[Player Controls]

    Timeline --> TimelineHeader[TimelineHeader<br/>Ruler + Zoom]
    Timeline --> TimelineTracks[TimelineTracks]
    TimelineTracks --> Track[Track × N]
    Track --> Clip[Clip × N<br/>@dnd-kit]
    Timeline --> Playhead[Playhead<br/>Draggable]

    App --> Dialogs[Dialogs]
    Dialogs --> ExportDialog[ExportDialog]
    Dialogs --> RecordDialog[RecordDialog]

    style App fill:#61dafb,stroke:#333,stroke-width:3px
    style Timeline fill:#ffd93d,stroke:#333,stroke-width:2px
    style VideoPlayer fill:#95e1d3,stroke:#333,stroke-width:2px
    style MediaLib fill:#ffb6b9,stroke:#333,stroke-width:2px
```

---

## 6. State Management Architecture

```mermaid
graph TB
    subgraph "Zustand Stores (Renderer Process)"
        TStore[timelineStore<br/>clips, playhead, zoom]
        MStore[mediaStore<br/>imported media items]
        PStore[playerStore<br/>playback state]
        EStore[exportStore<br/>export settings/progress]
        RStore[recordingStore<br/>recording state]
    end

    subgraph "React Components"
        Timeline[Timeline Component]
        Player[Video Player]
        MediaLib[Media Library]
        Export[Export Dialog]
        Recording[Recording UI]
    end

    subgraph "IPC Services"
        VideoService[Video Service]
        FileService[File Service]
        RecordService[Record Service]
    end

    Timeline --> TStore
    Timeline --> PStore
    Player --> PStore
    Player --> TStore
    MediaLib --> MStore
    Export --> EStore
    Export --> TStore
    Recording --> RStore

    TStore --> VideoService
    MStore --> FileService
    EStore --> VideoService
    RStore --> RecordService

    VideoService -->|IPC| Main[Main Process]
    FileService -->|IPC| Main
    RecordService -->|IPC| Main

    style TStore fill:#ffd93d,stroke:#333,stroke-width:2px
    style MStore fill:#ffd93d,stroke:#333,stroke-width:2px
    style PStore fill:#ffd93d,stroke:#333,stroke-width:2px
    style EStore fill:#ffd93d,stroke:#333,stroke-width:2px
    style RStore fill:#ffd93d,stroke:#333,stroke-width:2px
```

---

## 7. IPC Communication Patterns

```mermaid
sequenceDiagram
    participant React as React Component
    participant Store as Zustand Store
    participant Service as Service Layer
    participant Preload as Preload Script
    participant Main as Main Process
    participant FFmpeg

    %% Request-Response Pattern
    rect rgb(220, 240, 255)
        Note over React,FFmpeg: Request-Response (invoke)
        React->>Store: Call action
        Store->>Service: Call service method
        Service->>Preload: electronAPI.exportVideo(data)
        Preload->>Main: ipcRenderer.invoke('export-video')
        Main->>FFmpeg: Process video
        FFmpeg-->>Main: Result
        Main-->>Preload: Return result
        Preload-->>Service: Return result
        Service-->>Store: Update state
        Store-->>React: Re-render
    end

    %% Event Pattern
    rect rgb(255, 240, 220)
        Note over React,FFmpeg: Event Streaming (on)
        Main->>Preload: webContents.send('export-progress')
        Preload->>Service: Event listener
        Service->>Store: Update progress
        Store->>React: Re-render with progress
    end
```

---

## 8. File System & Media Flow

```mermaid
graph LR
    subgraph "User Files"
        Input[Input Videos<br/>MP4, MOV, WebM]
        Projects[Project Files<br/>.clipforge JSON]
    end

    subgraph "Application Storage"
        Cache[Cache Directory<br/>Thumbnails, Temp]
        AppData[App Data<br/>Settings, Recent]
    end

    subgraph "Main Process"
        FileOps[File Operations<br/>read/write]
        FFmpeg[FFmpeg Processing]
    end

    subgraph "Renderer"
        MediaStore[mediaStore<br/>File paths + metadata]
        Timeline[Timeline<br/>Clip references]
    end

    subgraph "Output"
        Exports[Exported Videos<br/>output.mp4]
        Recordings[Recordings<br/>screen-TIMESTAMP.webm]
    end

    Input --> FileOps
    FileOps --> FFmpeg
    FFmpeg --> Cache
    FileOps --> MediaStore
    MediaStore --> Timeline

    Timeline --> FileOps
    FileOps --> FFmpeg
    FFmpeg --> Exports

    Recording[Recording<br/>MediaRecorder] --> FileOps
    FileOps --> Recordings
    Recordings --> MediaStore

    Projects --> FileOps
    FileOps --> AppData

    style Input fill:#95e1d3,stroke:#333,stroke-width:2px
    style Exports fill:#ff6b6b,stroke:#333,stroke-width:2px
    style FFmpeg fill:#ffd93d,stroke:#333,stroke-width:2px
```

---

## 9. Build & Deployment Pipeline

```mermaid
graph TB
    subgraph "Development"
        DevCode[Source Code<br/>src/, electron/]
        ViteDev[Vite Dev Server<br/>localhost:5173]
        ElectronDev[Electron Dev<br/>npm run dev]
    end

    subgraph "Build Process"
        ViteBuild[Vite Build<br/>dist/renderer/]
        CopyMain[Copy Main Process<br/>dist/main/]
        BundleFFmpeg[Bundle FFmpeg<br/>resources/]
    end

    subgraph "Packaging (electron-builder)"
        macBuild[macOS Build<br/>.app bundle]
        winBuild[Windows Build<br/>.exe]
        Installers[Create Installers<br/>.dmg, .msi]
    end

    subgraph "Output"
        macInstaller[ClipForge.dmg<br/>~120MB]
        winInstaller[ClipForge Setup.exe<br/>~150MB]
    end

    DevCode --> ViteDev
    DevCode --> ElectronDev

    DevCode --> ViteBuild
    DevCode --> CopyMain
    FFmpegSource[FFmpeg Binary] --> BundleFFmpeg

    ViteBuild --> macBuild
    ViteBuild --> winBuild
    CopyMain --> macBuild
    CopyMain --> winBuild
    BundleFFmpeg --> macBuild
    BundleFFmpeg --> winBuild

    macBuild --> Installers
    winBuild --> Installers

    Installers --> macInstaller
    Installers --> winInstaller

    style ViteBuild fill:#646cff,stroke:#333,stroke-width:2px
    style macInstaller fill:#95e1d3,stroke:#333,stroke-width:2px
    style winInstaller fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## 10. Security Architecture

```mermaid
graph TB
    subgraph "Renderer Process (Sandboxed)"
        WebContent[Web Content<br/>React App]
        NoNode[❌ No Node.js Access]
        NoElectron[❌ No Electron APIs]
    end

    subgraph "Preload Script (Bridge)"
        ContextBridge[contextBridge.exposeInMainWorld]
        SafeAPI[Safe API Exposure<br/>electronAPI]
    end

    subgraph "Main Process (Privileged)"
        FullNode[✅ Full Node.js Access]
        FullElectron[✅ Full Electron APIs]
        SystemAccess[✅ System Access]
    end

    WebContent -->|"window.electronAPI"| ContextBridge
    ContextBridge <-->|"IPC"| FullNode

    NoNode -.->|"Blocked"| ContextBridge
    NoElectron -.->|"Blocked"| ContextBridge

    FullNode --> FullElectron
    FullNode --> SystemAccess

    subgraph "Security Features"
        ContextIsolation[Context Isolation: ON]
        NodeIntegration[Node Integration: OFF]
        CSP[Content Security Policy]
    end

    WebContent --> ContextIsolation
    WebContent --> NodeIntegration
    WebContent --> CSP

    style WebContent fill:#61dafb,stroke:#333,stroke-width:2px
    style ContextBridge fill:#ffd93d,stroke:#333,stroke-width:3px
    style FullNode fill:#4a90e2,stroke:#333,stroke-width:2px
    style ContextIsolation fill:#95e1d3,stroke:#333,stroke-width:2px
```

---

## Legend

```mermaid
graph LR
    Renderer[Renderer Process<br/>Chromium/React]
    Main[Main Process<br/>Node.js]
    External[External System]

    style Renderer fill:#61dafb,stroke:#333,stroke-width:2px
    style Main fill:#4a90e2,stroke:#333,stroke-width:2px
    style External fill:#95e1d3,stroke:#333,stroke-width:2px
```

**Color Coding:**
- **Blue (#61dafb):** Renderer Process / React Components
- **Dark Blue (#4a90e2):** Main Process / Node.js
- **Yellow (#ffd93d):** IPC / Bridge / State Management
- **Red (#ff6b6b):** FFmpeg / Media Processing
- **Green (#95e1d3):** External Systems / File System

---

**Last Updated:** October 27, 2025
**Related Documents:**
- [Technical Architecture PRD](../prd/technical/architecture.md)
- [Tech Stack PRD](../prd/technical/tech-stack.md)
- [Phase Diagrams](./phases/)
- [Feature Diagrams](./features/)
