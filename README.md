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
- Screen recording (screen, webcam, or both)
- Media library with import and drag-and-drop
- Timeline editing with multi-track support
- Clip trimming and organization
- Video export with FFmpeg

### Planned Features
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
**Last Updated:** October 28, 2025 (Updated: Build output locations added)
