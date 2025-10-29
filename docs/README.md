# ClipForge - Documentation

Welcome to the ClipForge documentation hub. This folder contains all product requirements, architecture diagrams, and task breakdowns for the project.

## Overview

ClipForge documentation is organized into three main categories:

1. **PRD** (Product Requirements) - What to build and why
2. **Diagrams** - How to build it (visual architecture)
3. **Tasks** - Step-by-step implementation guides

## Documentation Structure

```
docs/
├── README.md                  # This file (documentation hub)
│
├── prd/                       # Product Requirements Documents
│   ├── README.md             # PRD navigation guide
│   ├── MASTER-PRD.md         # High-level vision and roadmap
│   │
│   ├── phases/               # Implementation timeline
│   │   ├── phase-1-mvp.md
│   │   ├── phase-2-core-features.md
│   │   ├── phase-3-stretch-goals.md
│   │   └── phase-4-ai-features.md
│   │
│   ├── features/             # Feature specifications
│   │   ├── timeline-editing.md
│   │   ├── recording.md
│   │   ├── media-management.md
│   │   ├── export.md
│   │   ├── effects-transitions.md
│   │   ├── audio-controls.md
│   │   └── ai-features.md
│   │
│   ├── technical/            # Technical specifications
│   │   ├── architecture.md
│   │   ├── tech-stack.md
│   │   ├── data-models.md
│   │   ├── ffmpeg-integration.md
│   │   └── ipc-communication.md
│   │
│   ├── operations/           # Build, test, deploy
│   │   ├── project-structure.md
│   │   ├── development-workflow.md
│   │   ├── testing-strategy.md
│   │   └── submission-requirements.md
│   │
│   └── reference/            # Supporting materials
│       ├── user-personas.md
│       ├── user-stories.md
│       ├── glossary.md
│       └── design-decisions.md
│
├── diagrams/                 # Architecture Diagrams (Mermaid)
│   ├── README.md            # Diagram navigation guide
│   ├── ARCHITECTURE.md      # Master system diagrams (10 diagrams)
│   │
│   └── features/            # Feature-specific diagrams
│       ├── timeline-editing.md      (12 diagrams)
│       ├── recording.md             (12 diagrams)
│       ├── export.md                (12 diagrams)
│       └── media-management.md      (15 diagrams)
│
└── tasks/                   # Implementation Task Breakdowns
    ├── README.md           # Task navigation guide
    ├── pr1_foundation_setup.md
    ├── pr2_timeline_editor.md
    ├── pr3_playback.md
    ├── pr4_recording.md
    ├── pr5_export.md
    ├── pr6_media_library.md
    ├── pr7_polish.md
    │
    └── validation/         # Validation checklists
```

## Quick Navigation

### By Role

#### Product Managers / Stakeholders
1. Start with [prd/MASTER-PRD.md](./prd/MASTER-PRD.md)
2. Review [prd/phases/](./prd/phases/) for timeline
3. Check [prd/reference/user-personas.md](./prd/reference/user-personas.md)

#### Developers
1. Read [prd/MASTER-PRD.md](./prd/MASTER-PRD.md) for context
2. Study [diagrams/ARCHITECTURE.md](./diagrams/ARCHITECTURE.md)
3. Review [tasks/](./tasks/) for implementation steps
4. Reference [prd/technical/](./prd/technical/) for detailed specs

#### QA / Testers
1. Review [prd/operations/testing-strategy.md](./prd/operations/testing-strategy.md)
2. Check [tasks/](./tasks/) for testing checklists
3. Reference [prd/phases/](./prd/phases/) for acceptance criteria

#### Designers
1. Read [prd/reference/user-personas.md](./prd/reference/user-personas.md)
2. Review [prd/features/](./prd/features/) for UI requirements
3. Check [diagrams/features/](./diagrams/features/) for component layouts

### By Task

| I want to... | Go to... |
|--------------|----------|
| **Understand the product vision** | [prd/MASTER-PRD.md](./prd/MASTER-PRD.md) |
| **See the system architecture** | [diagrams/ARCHITECTURE.md](./diagrams/ARCHITECTURE.md) |
| **Implement a feature** | [tasks/](./tasks/) → Select PR task file |
| **See MVP requirements** | [prd/phases/phase-1-mvp.md](./prd/phases/phase-1-mvp.md) |
| **Understand a specific feature** | [prd/features/](./prd/features/) → Select feature |
| **See technical details** | [prd/technical/](./prd/technical/) → Select topic |
| **Set up development environment** | [prd/operations/development-workflow.md](./prd/operations/development-workflow.md) |
| **View component diagrams** | [diagrams/features/](./diagrams/features/) → Select feature |

## Documentation Categories

### 1. Product Requirements (PRD)

**Location:** [prd/](./prd/)
**Purpose:** Define what to build and why
**Format:** Markdown documents with specifications

**Key Documents:**
- **MASTER-PRD.md** - High-level vision, goals, and roadmap
- **phases/** - Timeline-based implementation plan
- **features/** - Detailed feature specifications
- **technical/** - Architecture and technical design
- **operations/** - Build, test, and deployment processes
- **reference/** - User personas, stories, and glossary

**Best for:** Understanding product requirements, feature scope, and business context

See [prd/README.md](./prd/README.md) for detailed PRD navigation.

---

### 2. Architecture Diagrams

**Location:** [diagrams/](./diagrams/)
**Purpose:** Visualize system architecture and data flows
**Format:** Mermaid diagrams embedded in Markdown

**Key Documents:**
- **ARCHITECTURE.md** - 10 master system diagrams
- **features/timeline-editing.md** - 12 timeline diagrams
- **features/recording.md** - 12 recording diagrams
- **features/export.md** - 12 export diagrams
- **features/media-management.md** - 15 media library diagrams

**Total:** 61 comprehensive technical diagrams

**Best for:** Understanding component relationships, data flows, and implementation patterns

See [diagrams/README.md](./diagrams/README.md) for diagram navigation.

---

### 3. Implementation Tasks

**Location:** [tasks/](./tasks/)
**Purpose:** Step-by-step implementation guides for PRs
**Format:** Markdown task breakdowns with code examples

**Key Documents:**
- **pr1_foundation_setup.md** - Electron + React + Vite setup
- **pr2_timeline_editor.md** - Timeline UI and drag-drop
- **pr3_playback.md** - Video.js player integration
- **pr4_recording.md** - Screen/webcam recording
- **pr5_export.md** - FFmpeg video export
- **pr6_media_library.md** - Import and media library
- **pr7_polish.md** - Final integration and polish

**Total:** 7 PRs covering the complete MVP

**Best for:** Implementing features step-by-step with clear milestones

See [tasks/README.md](./tasks/README.md) for task navigation.

---

## Documentation Workflow

### Planning a Feature

1. **Read PRD:** [prd/features/[feature].md](./prd/features/)
   - Understand requirements and scope
   - Review acceptance criteria

2. **Study Diagrams:** [diagrams/features/[feature].md](./diagrams/features/)
   - Understand architecture and data flow
   - Review component interactions

3. **Check Tasks:** [tasks/pr[N]_[feature].md](./tasks/)
   - Follow implementation steps
   - Use code examples as templates

### Implementing a Feature

```
PRD (What) → Diagrams (How) → Tasks (Step-by-step)
     ↓            ↓                   ↓
Requirements → Architecture → Implementation
```

**Example: Implementing Timeline Editing**

1. Read [prd/features/timeline-editing.md](./prd/features/timeline-editing.md)
2. Study [diagrams/features/timeline-editing.md](./diagrams/features/timeline-editing.md)
3. Follow [tasks/pr2_timeline_editor.md](./tasks/pr2_timeline_editor.md)
4. Reference [prd/technical/data-models.md](./prd/technical/data-models.md) for state structure

### Reviewing Implementation

1. Compare implementation against PRD requirements
2. Verify architecture matches diagrams
3. Check all tasks are completed
4. Test against acceptance criteria

---

## Document Relationships

```
MASTER-PRD.md (Vision & Roadmap)
    ↓
phases/ (When to build)
    ↓
features/ (What to build) ←→ diagrams/features/ (How to build visually)
    ↓
technical/ (How to build) ←→ diagrams/ARCHITECTURE.md (System design)
    ↓
tasks/ (Step-by-step implementation)
    ↓
Code Implementation (src/, electron/)
```

## Viewing Diagrams

All diagrams use [Mermaid](https://mermaid.js.org/) syntax:

### GitHub
Diagrams render automatically in GitHub's Markdown viewer.

### VS Code
Install [Markdown Preview Mermaid Support](https://marketplace.visualstudio.com/items?itemName=bierner.markdown-mermaid).

### Live Editor
Copy diagram code to [Mermaid Live Editor](https://mermaid.live/) for editing and exporting.

---

## Contributing to Documentation

### Updating Existing Docs

1. Find the relevant document in `prd/`, `diagrams/`, or `tasks/`
2. Make changes following the existing format
3. Update "Last Updated" date at bottom of file
4. Update this README if adding new sections
5. Commit with descriptive message: `docs: Update [section] - [description]`

### Adding New Documents

1. Choose appropriate category (`prd/`, `diagrams/`, `tasks/`)
2. Follow existing template structure
3. Add cross-references to related docs
4. Update relevant README navigation (prd/README.md, diagrams/README.md, etc.)
5. Update this main README if adding new category

### Documentation Standards

- **Format:** Markdown (.md)
- **Diagrams:** Mermaid syntax
- **Links:** Use relative paths (e.g., `./prd/features/timeline.md`)
- **Structure:** Clear headings, tables, and bullet points
- **Code Examples:** Use syntax highlighting (\`\`\`typescript, \`\`\`javascript)
- **Cross-references:** Link to related docs liberally

---

## Statistics

| Category | Files | Content Type | Purpose |
|----------|-------|--------------|---------|
| **PRD** | ~25 docs | Requirements, specs | What to build |
| **Diagrams** | 5 files, 61 diagrams | Mermaid diagrams | How to visualize |
| **Tasks** | 7 PR guides | Implementation steps | How to build |
| **Total** | **~37 documents** | Mixed | Complete documentation |

---

## Quick Links

### Essential Reading (Start Here)

1. [prd/MASTER-PRD.md](./prd/MASTER-PRD.md) - Product vision
2. [diagrams/ARCHITECTURE.md](./diagrams/ARCHITECTURE.md) - System architecture
3. [tasks/README.md](./tasks/README.md) - Implementation roadmap

### Reference

- [prd/reference/glossary.md](./prd/reference/glossary.md) - Terms and definitions
- [prd/technical/tech-stack.md](./prd/technical/tech-stack.md) - Technology choices
- [prd/operations/development-workflow.md](./prd/operations/development-workflow.md) - Setup and workflow

---

## Related Documentation

Outside the `docs/` folder:

| Document | Location | Description |
|----------|----------|-------------|
| **Root README** | [../README.md](../README.md) | Project overview and setup |
| **Source Code** | [../src/README.md](../src/README.md) | React app structure |
| **Components** | [../src/components/README.md](../src/components/README.md) | Component architecture |
| **Electron** | [../electron/README.md](../electron/README.md) | Main process architecture |

---

**Documentation Version:** 1.0
**Last Updated:** October 28, 2025
**Total Documents:** ~37 files
**Total Diagrams:** 61 Mermaid diagrams
**Maintainer:** ClipForge Team
