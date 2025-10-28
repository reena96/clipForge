# ClipForge - Architecture Diagrams

**Version:** 1.0
**Last Updated:** October 27, 2025

---

## Overview

This folder contains comprehensive Mermaid diagrams for ClipForge, providing visual representations of the system architecture, data flows, and component interactions. These diagrams complement the PRD documentation with technical visualizations.

**Diagram Format:** All diagrams use [Mermaid](https://mermaid.js.org/) syntax for easy rendering in GitHub, VS Code, and other Markdown viewers.

---

## 📊 Diagram Structure

```
docs/diagrams/
├── README.md                      # This file (navigation guide)
├── ARCHITECTURE.md                # Master system architecture (10 diagrams)
└── features/                      # Feature-specific diagrams (4 features)
    ├── timeline-editing.md        # Timeline component & interactions (12 diagrams)
    ├── recording.md               # Screen/webcam recording flows (12 diagrams)
    ├── export.md                  # FFmpeg export & encoding (12 diagrams)
    └── media-management.md        # Import & library management (15 diagrams)
```

**Total Diagrams:** 61 comprehensive technical diagrams

---

## 🎯 Quick Navigation

### By Use Case

| I want to... | Go to... |
|--------------|----------|
| **Understand the overall system** | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| **See how components connect** | [ARCHITECTURE.md → Component Hierarchy](./ARCHITECTURE.md#5-component-hierarchy) |
| **Understand Electron architecture** | [ARCHITECTURE.md → Electron Process Architecture](./ARCHITECTURE.md#2-electron-process-architecture) |
| **See how IPC works** | [ARCHITECTURE.md → IPC Communication](./ARCHITECTURE.md#7-ipc-communication-patterns) |
| **Understand the timeline** | [features/timeline-editing.md](./features/timeline-editing.md) |
| **See recording flow** | [features/recording.md](./features/recording.md) |
| **Understand video export** | [features/export.md](./features/export.md) |
| **See import flow** | [features/media-management.md](./features/media-management.md) |

---

## 📋 Master Architecture Diagrams

**File:** [ARCHITECTURE.md](./ARCHITECTURE.md)

Contains 10 comprehensive system diagrams:

1. **High-Level System Architecture** - Complete tech stack overview
2. **Electron Process Architecture** - Main vs Renderer processes
3. **Technology Stack Layers** - All technologies and how they connect
4. **Data Flow: Complete User Journey** - Import → Edit → Export sequence
5. **Component Hierarchy** - React component tree
6. **State Management Architecture** - Zustand stores and connections
7. **IPC Communication Patterns** - Request-response and event patterns
8. **File System & Media Flow** - File operations and storage
9. **Build & Deployment Pipeline** - Development to production
10. **Security Architecture** - Electron security model

**Best for:** Understanding the complete system, tech stack decisions, and overall architecture.

---

## 🎨 Feature-Specific Diagrams

### 1. Timeline Editing

**File:** [features/timeline-editing.md](./features/timeline-editing.md) (12 diagrams)

**Diagrams:**
1. Timeline Component Architecture
2. Timeline State Management
3. User Interaction: Drag Clip to Timeline
4. User Interaction: Trim Clip
5. User Interaction: Playhead Scrubbing
6. Clip Data Structure
7. Timeline Rendering Logic
8. Zoom Functionality
9. Multi-Track Architecture
10. Snap-to-Grid Behavior
11. Keyboard Shortcuts
12. Timeline Performance Optimization

**Best for:** Implementing the timeline editor, understanding clip interactions, drag-and-drop, and multi-track editing.

---

### 2. Recording

**File:** [features/recording.md](./features/recording.md) (12 diagrams)

**Diagrams:**
1. Recording Feature Architecture
2. Screen Recording Flow
3. Webcam Recording Flow
4. Screen + Webcam (Picture-in-Picture)
5. Audio Recording (Microphone)
6. Recording State Machine
7. MediaRecorder Configuration
8. Recording Data Flow
9. Device Selection UI
10. Recording Error Handling
11. Canvas Composition for PiP
12. Recording Storage & Cleanup

**Best for:** Implementing screen/webcam capture, MediaRecorder integration, and handling recording state.

---

### 3. Export

**File:** [features/export.md](./features/export.md) (12 diagrams)

**Diagrams:**
1. Export Feature Architecture
2. Export Flow: Complete Sequence
3. FFmpeg Filter Complex Construction
4. FFmpeg Command Example
5. Resolution & Quality Presets
6. Progress Tracking Implementation
7. Export State Machine
8. Export Error Handling
9. Multi-Clip Concatenation
10. Hardware Acceleration
11. Export Dialog UI Layout
12. Cancel Export Flow

**Best for:** Implementing video export, FFmpeg integration, progress tracking, and encoding options.

---

### 4. Media Management

**File:** [features/media-management.md](./features/media-management.md) (15 diagrams)

**Diagrams:**
1. Media Library Architecture
2. Import Video Flow
3. Drag & Drop Import
4. Media Store State Management
5. Media Item Data Structure
6. Thumbnail Generation
7. Search & Filter Implementation
8. Sort Options
9. Context Menu Actions
10. Delete Media Item Flow
11. Batch Operations
12. View Modes: Grid vs List
13. Metadata Extraction
14. File System Storage
15. Import Error Handling

**Best for:** Implementing the media library, file import, metadata extraction, and library management.

---

## 🗺️ Diagram Types by Category

### Architecture Diagrams
- **Component Diagrams:** Show structure and hierarchy
- **Flow Diagrams:** Show data flow and processes
- **Sequence Diagrams:** Show interactions over time
- **State Machines:** Show state transitions
- **Class Diagrams:** Show data structures

### Use These For:
- **Planning implementation:** Before writing code
- **Code reviews:** Validate approach matches design
- **Onboarding:** Help new team members understand system
- **Documentation:** Reference during development
- **Debugging:** Understand where issues might occur

---

## 📖 Reading Guide

### For Developers

**Starting a new feature?**
1. Read the master [ARCHITECTURE.md](./ARCHITECTURE.md) first
2. Navigate to the specific feature diagram
3. Start with the architecture diagram
4. Follow the flow diagrams for your use case
5. Reference state/data structure diagrams while coding

**Example: Implementing Timeline**
1. [ARCHITECTURE.md → Component Hierarchy](./ARCHITECTURE.md#5-component-hierarchy)
2. [timeline-editing.md → Component Architecture](./features/timeline-editing.md#1-timeline-component-architecture)
3. [timeline-editing.md → State Management](./features/timeline-editing.md#2-timeline-state-management)
4. [timeline-editing.md → User Interactions](./features/timeline-editing.md#3-user-interaction-drag-clip-to-timeline)

---

### For Product/Design

**Best Diagrams:**
- [Component Hierarchy](./ARCHITECTURE.md#5-component-hierarchy) - UI structure
- [Complete User Journey](./ARCHITECTURE.md#4-data-flow-complete-user-journey) - Full workflow
- [Timeline Architecture](./features/timeline-editing.md#1-timeline-component-architecture) - Timeline UI
- [Export Dialog UI](./features/export.md#11-export-dialog-ui-layout) - Export UI

---

### For QA/Testing

**Best Diagrams:**
- [State Machines](./features/recording.md#6-recording-state-machine) - Test state transitions
- [Error Handling](./features/export.md#8-export-error-handling) - Test error cases
- [Complete User Journey](./ARCHITECTURE.md#4-data-flow-complete-user-journey) - E2E test scenarios

---

## 🔗 Relationship to PRD

These diagrams directly correspond to PRD documentation:

| Diagram | Related PRD Document |
|---------|---------------------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | [prd/technical/architecture.md](../prd/technical/architecture.md) |
| [timeline-editing.md](./features/timeline-editing.md) | [prd/features/timeline-editing.md](../prd/features/timeline-editing.md) |
| [recording.md](./features/recording.md) | [prd/features/recording.md](../prd/features/recording.md) |
| [export.md](./features/export.md) | [prd/features/export.md](../prd/features/export.md) |
| [media-management.md](./features/media-management.md) | [prd/features/media-management.md](../prd/features/media-management.md) |

**Workflow:** PRD describes *what* to build, diagrams show *how* to build it.

---

## 🎨 Diagram Color Coding

Consistent colors across all diagrams:

```mermaid
graph LR
    Renderer[Renderer Process<br/>Chromium/React]
    Main[Main Process<br/>Node.js]
    IPC[IPC Bridge<br/>Communication]
    Media[Media Processing<br/>FFmpeg]
    External[External Systems<br/>File System, OS]

    style Renderer fill:#61dafb,stroke:#333,stroke-width:2px
    style Main fill:#4a90e2,stroke:#333,stroke-width:2px
    style IPC fill:#ffd93d,stroke:#333,stroke-width:2px
    style Media fill:#ff6b6b,stroke:#333,stroke-width:2px
    style External fill:#95e1d3,stroke:#333,stroke-width:2px
```

- **Light Blue (#61dafb):** Renderer Process / React Components
- **Dark Blue (#4a90e2):** Main Process / Node.js / Electron
- **Yellow (#ffd93d):** IPC / State Management / Important Logic
- **Red (#ff6b6b):** FFmpeg / Media Processing / Critical Paths
- **Green (#95e1d3):** External Systems / File System / Success States

---

## 🛠️ Viewing Diagrams

### GitHub
Diagrams render automatically in GitHub's Markdown viewer.

### VS Code
Install the [Markdown Preview Mermaid Support](https://marketplace.visualstudio.com/items?itemName=bierner.markdown-mermaid) extension.

### Live Editor
Copy diagram code to [Mermaid Live Editor](https://mermaid.live/) for editing.

### Export
Use Mermaid Live Editor to export diagrams as PNG/SVG for presentations.

---

## 📊 Diagram Statistics

| Category | Files | Diagrams | Focus |
|----------|-------|----------|-------|
| **Master Architecture** | 1 | 10 | System overview, tech stack |
| **Timeline Feature** | 1 | 12 | Timeline editor, interactions |
| **Recording Feature** | 1 | 12 | Screen/webcam capture |
| **Export Feature** | 1 | 12 | FFmpeg export, encoding |
| **Media Management** | 1 | 15 | Import, library, metadata |
| **Total** | **5** | **61** | Complete system |

---

## 🚀 Next Steps

1. **Read [ARCHITECTURE.md](./ARCHITECTURE.md)** for system overview
2. **Pick a feature** to implement
3. **Reference feature diagram** while coding
4. **Use diagrams in code reviews** to validate approach
5. **Update diagrams** if implementation differs significantly

---

## 📝 Maintenance Guidelines

### Updating Diagrams

When implementation changes:
1. Update the corresponding diagram
2. Update version number and "Last Updated" date
3. Commit with message: `docs: Update [feature] diagram - [change description]`

### Adding New Diagrams

For new features:
1. Create new file in `features/` folder
2. Follow existing template structure
3. Use consistent color coding
4. Link to related PRD document
5. Update this README with navigation

---

## 🎯 Coverage Map

✅ **Complete Coverage:**
- System architecture
- Electron process model
- IPC communication
- State management
- Timeline editing (full interaction model)
- Recording (screen/webcam/PiP)
- Export (FFmpeg pipeline)
- Media management (import/library)

📋 **Available if Needed:**
- Audio controls
- Effects & transitions
- AI features
- Testing architecture

---

**Questions?**
- See PRD: [docs/prd/](../prd/)
- See Tech Stack: [docs/prd/technical/tech-stack.md](../prd/technical/tech-stack.md)
- See Architecture PRD: [docs/prd/technical/architecture.md](../prd/technical/architecture.md)

---

**Last Updated:** October 27, 2025
**Total Diagrams:** 61 technical diagrams
**Maintainer:** ClipForge Team
