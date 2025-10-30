# ClipForge

A desktop video editor built with Electron, React, and FFmpeg for screen recording, editing, and export.

## Overview

ClipForge is a lightweight desktop video editor designed for quick screen recording and editing workflows. Record your screen, webcam, or both, arrange clips on a timeline, trim and organize them, and export professional videos with FFmpeg.

## Tech Stack

- **Frontend:** React 18, TypeScript, CSS Modules
- **Desktop:** Electron 28
- **State Management:** Zustand
- **Media Processing:** FFmpeg, fluent-ffmpeg
- **Video Playback:** Video.js
- **Drag & Drop:** @dnd-kit
- **Build Tool:** Vite

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
# Run React dev server + Electron
npm run electron:dev
```

### Build

```bash
# Build production app
npm run electron:build
```

**Build Output Locations:**

After running `npm run electron:build`, the installers will be located in the `release/` folder:

- **macOS:** `release/ClipForge-[version]-arm64.dmg`
- **Windows:** `release/ClipForge Setup [version].exe`
- **Linux:** `release/ClipForge-[version].AppImage`

**Note:** The build process only creates installers for your current platform. To build for other platforms, you'll need to build on that specific OS or use a CI/CD service with multi-platform support.

## Project Structure

```
clipForge/
├── electron/               # Electron main process
│   ├── main.js            # App entry point
│   ├── preload.js         # Context bridge
│   ├── ipc-handlers.js    # IPC communication handlers
│   └── utils/             # FFmpeg, file system utilities
│
├── src/                   # React application (renderer process)
│   ├── App.tsx            # Root component
│   ├── components/        # React components
│   ├── store/             # Zustand state stores
│   ├── hooks/             # Custom React hooks
│   ├── types/             # TypeScript type definitions
│   ├── utils/             # Utility functions
│   └── styles/            # Global CSS
│
├── docs/                  # Documentation
│   ├── prd/              # Product requirements
│   ├── diagrams/         # Architecture diagrams (Mermaid)
│   └── tasks/            # Task tracking & validation
│
├── dist/                  # Vite build output (web assets)
└── release/               # Electron-builder output (installers)
    ├── *.dmg             # macOS installer
    ├── *.exe             # Windows installer
    └── *.AppImage        # Linux installer
```

See [src/README.md](./src/README.md) for source code details.

## Key Features

### Phase 1: MVP (Current)

#### Core Editing
- **Multi-track Timeline**: Drag clips to reposition, move between main and overlay tracks
- **Clip Trimming**: Trim clips from left or right edges with iMovie-style handles
- **Context Menu**: Right-click clips for cut, copy, paste, delete, and split operations
- **Undo/Redo**: Full history support for all timeline operations (⌘Z / ⌘⇧Z)
- **Keyboard Shortcuts**: Comprehensive shortcuts for all operations with visual legend (Help menu)

#### Recording
- **Screen Recording**: Capture screen, webcam, or picture-in-picture mode
- **Audio Options**: Choose from microphone, system audio, both, or none
- **Permission Handling**: Helpful dialogs guide users through macOS permission requirements
- **Save Dialog**: Choose where to save recordings after completion

#### Media Library
- **Import Media**: Browse for video/audio files or drag-and-drop directly into library
- **Visual Feedback**: Drag-over states with animations when dropping files
- **Thumbnails**: Automatic thumbnail generation for imported videos
- **Metadata Display**: View duration, resolution, and file size for all media

#### Project Management
- **Welcome Screen**: Create new projects with custom dimensions and frame rates
- **Project Persistence**: Auto-save timeline state and media library
- **Project Settings**: Configure video dimensions (1920x1080, 1280x720, etc.) and frame rate

#### User Interface
- **Application Menu**: Native-style menu bar with File, Edit, View, and Help menus
- **Resizable Panels**: Adjustable video preview and timeline heights
- **Show/Hide Panels**: Toggle Media Library visibility (⌘1)
- **Keyboard Shortcuts Dialog**: Grid layout with proper macOS symbols (⌘, ⇧, ⌥, ←, →, ⌫)

#### Export
- **Multiple Formats**: Export to MP4, MOV, or WebM
- **Platform Presets**: Optimized presets for Twitter, YouTube, LinkedIn, etc.
- **Progress Tracking**: Real-time export progress with preview
- **FFmpeg Integration**: Professional-quality encoding with fluent-ffmpeg

#### Developer Features
- **Debug Logging**: Feature-flag-based debug system (disabled by default in production)
- **DevTools Control**: Access via View menu (⌘⌥I) instead of auto-opening

### Planned Features
- Video thumbnail previews in timeline clips (filmstrip style)
- Audio controls (volume, fade, waveform)
- Effects and transitions
- AI features (transcription, silence removal)

See [docs/prd/MASTER-PRD.md](./docs/prd/MASTER-PRD.md) for complete roadmap.

## Documentation

| Document | Description |
|----------|-------------|
| [docs/prd/](./docs/prd/) | Product requirements by feature and phase |
| [docs/diagrams/](./docs/diagrams/) | Architecture diagrams (61 Mermaid diagrams) |
| [docs/tasks/](./docs/tasks/) | Task tracking and validation |
| [src/README.md](./src/README.md) | Source code organization |
| [electron/README.md](./electron/README.md) | Electron main process architecture |

## Architecture

ClipForge uses Electron's process model:

- **Main Process** (Node.js): File system, FFmpeg processing, IPC handlers
- **Renderer Process** (Chromium): React UI, state management, media playback
- **IPC Bridge**: Communication between main and renderer via preload script

See [docs/diagrams/ARCHITECTURE.md](./docs/diagrams/ARCHITECTURE.md) for detailed architecture diagrams.

## Development Workflow

1. **Feature Planning:** Review [docs/prd/features/](./docs/prd/features/) for requirements
2. **Architecture Review:** Check [docs/diagrams/](./docs/diagrams/) for technical design
3. **Implementation:** Follow component patterns in [src/components/](./src/components/)
4. **Testing:** Manual testing + validation docs in [docs/tasks/](./docs/tasks/)

## Contributing

1. Check [docs/prd/](./docs/prd/) for planned features and current phase
2. Review [docs/diagrams/](./docs/diagrams/) for architecture patterns
3. Follow existing code structure and naming conventions
4. Update documentation when adding new features

## License

ISC

## Repository

- GitHub: [github.com/reena96/clipForge](https://github.com/reena96/clipForge)
- Issues: [github.com/reena96/clipForge/issues](https://github.com/reena96/clipForge/issues)

---

**Version:** 0.1.0 (MVP)
**Status:** Active Development
**Last Updated:** October 30, 2025 (Updated: Added UI improvements, project management, and enhanced features)
