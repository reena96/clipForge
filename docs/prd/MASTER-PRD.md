# ClipForge - Master Product Requirements Document

**Version:** 1.0
**Last Updated:** October 27, 2025
**Project Duration:** 72 hours (3 days) + Post-submission enhancements
**Target Platform:** Desktop (macOS/Windows)

---

## 📋 Table of Contents

- [Executive Summary](#executive-summary)
- [Product Vision](#product-vision)
- [Success Criteria](#success-criteria)
- [Development Roadmap](#development-roadmap)
- [Key Features Overview](#key-features-overview)
- [Technical Stack](#technical-stack)
- [Project Timeline](#project-timeline)
- [Team & Resources](#team--resources)
- [Risks & Mitigation](#risks--mitigation)
- [Documentation Index](#documentation-index)

---

## Executive Summary

**ClipForge** is a desktop video editor designed to enable creators to record, edit, and export professional videos quickly. The project follows a phased approach with strict deadlines and clear priorities.

### Core Value Proposition
A streamlined desktop video editor that handles the complete workflow from recording to export without leaving the application.

### Project Phases

| Phase | Deadline | Focus | Status |
|-------|----------|-------|--------|
| **Phase 1: MVP** | Tuesday, Oct 28, 10:59 PM CT | Prove core functionality | 🚧 In Progress |
| **Phase 2: Core Features** | Wednesday, Oct 29, 10:59 PM CT | Complete required features | 📅 Planned |
| **Phase 3: Stretch Goals** | Post-submission | Polish and enhancements | 📅 Planned |
| **Phase 4: AI Features** | After Phase 3 | Intelligent automation | 📅 Planned |

### Key Deliverables

- ✅ Native desktop application (Electron-based)
- ✅ Recording capabilities (screen + webcam)
- ✅ Multi-track timeline editor
- ✅ Real-time video preview
- ✅ Professional export (MP4, multiple resolutions)
- ✅ GitHub repository with documentation
- ✅ Demo video (3-5 minutes)
- ✅ Packaged installer (.dmg / .exe)

---

## Product Vision

### Problem Statement
Video editing is essential for content creators, educators, and professionals, but existing solutions are either:
- **Too complex** - Professional tools have steep learning curves (Adobe Premiere, Final Cut Pro)
- **Too limited** - Simple tools lack essential features (basic mobile apps)
- **Fragmented** - Recording and editing require multiple applications

### Our Solution
ClipForge provides an **integrated desktop experience** that combines:
- **Recording** - Capture screen, webcam, and audio natively
- **Editing** - Intuitive timeline with multi-track support
- **Export** - Professional-quality output with platform-specific presets
- **Performance** - Native desktop app with hardware acceleration

### Target Users
See [User Personas](./reference/user-personas.md) for detailed profiles:
- **Content Creator Chris** (25-35) - YouTubers, course creators, influencers
- **Educator Emma** (30-50) - Teachers, trainers, instructional designers
- **Professional Paul** (28-45) - Marketing pros, product managers, team leads

---

## Success Criteria

### Phase 1: MVP (Must-Have) ✅
- [ ] Desktop app launches without errors
- [ ] Can import videos (MP4, MOV) via drag-and-drop
- [ ] Timeline displays imported clips
- [ ] Video preview player works with audio sync
- [ ] Basic trim functionality (set in/out points)
- [ ] Export to MP4 with single clip
- [ ] Packaged app runs outside dev environment

**Success Metric:** All 7 MVP requirements complete by Tuesday 10:59 PM CT

### Phase 2: Core Features (Must-Have) ✅
- [ ] Screen recording (full screen or window)
- [ ] Webcam recording
- [ ] Simultaneous screen + webcam (PiP)
- [ ] Multi-clip timeline editing
- [ ] Split, delete, arrange clips
- [ ] Multiple tracks (2+)
- [ ] Real-time preview with audio sync
- [ ] Resolution options (720p, 1080p, source)
- [ ] Demo video recorded
- [ ] GitHub repo with README

**Success Metric:** All core features complete by Wednesday 10:59 PM CT

### Phase 3: Stretch Goals (Should-Have) 🎯
- [ ] Keyboard shortcuts
- [ ] Undo/redo functionality
- [ ] Auto-save project state
- [ ] Audio controls (volume, fade)
- [ ] Text overlays with custom fonts
- [ ] Transitions (fade, crossfade, slide)
- [ ] Filters & effects (color correction, speed control)
- [ ] Export presets for platforms (YouTube, Instagram, TikTok)

**Success Metric:** At least 4 stretch goals implemented

### Phase 4: AI Features (Nice-to-Have) 🤖
- [ ] Auto transcription (Whisper API)
- [ ] Cut silences automatically
- [ ] Remove filler words (um, uh, like)
- [ ] Identify and cut bad takes
- [ ] Audio enhancement (denoise, normalize)
- [ ] Jump cut zoom effects
- [ ] Generate shorts from long videos
- [ ] AI background replacement

**Success Metric:** At least 3 AI features implemented

---

## Development Roadmap

### Priority Matrix

```
High Priority (Must Have)    │  Low Priority (Nice to Have)
─────────────────────────────┼──────────────────────────────
Phase 1: MVP                 │  Phase 3: Stretch Goals
Phase 2: Core Features       │  Phase 4: AI Features
```

### Feature Dependencies

```
Phase 1 (MVP)
    └── Phase 2 (Core Features)
            ├── Phase 3 (Stretch Goals)
            │       ├── Keyboard Shortcuts
            │       ├── Text Overlays
            │       ├── Transitions
            │       └── Audio Controls
            │
            └── Phase 4 (AI Features)
                    ├── Auto Transcription
                    ├── Cut Silences
                    ├── Remove Filler Words
                    └── AI Background
```

### Implementation Sequence

**Week 1 (Days 1-3): MVP + Core**
1. **Day 1 (Monday):** Project setup, import, timeline, preview
2. **Day 2 (Tuesday):** Trim, export, packaging → **MVP Submission**
3. **Day 3 (Wednesday):** Recording, multi-clip, tracks → **Core Submission**

**Week 2+: Stretch + AI**
4. **Days 4-6:** Keyboard shortcuts, undo/redo, audio controls, transitions
5. **Days 7-10:** Text overlays, effects, export presets
6. **Days 11-15:** AI transcription, silence removal, filler word detection
7. **Days 16+:** Advanced AI features (shorts generation, background replacement)

---

## Key Features Overview

### 1. Timeline Editing
**Priority:** P0 (MVP + Core)
**Document:** [Timeline Editing PRD](./features/timeline-editing.md)

Visual timeline with drag-and-drop clips, multi-track support, zoom, snap-to-grid, real-time preview.

**MVP Scope:** Basic timeline view, single clip display
**Core Scope:** Multi-clip, multi-track, split, delete, arrange

---

### 2. Recording
**Priority:** P0 (Core)
**Document:** [Recording PRD](./features/recording.md)

Native screen, webcam, and audio capture with simultaneous recording support.

**Core Scope:** Screen recording, webcam recording, audio capture, PiP mode

---

### 3. Media Management
**Priority:** P0 (MVP + Core)
**Document:** [Media Management PRD](./features/media-management.md)

Import videos via drag-and-drop or file picker, media library with thumbnails and metadata.

**MVP Scope:** Basic import (MP4, MOV)
**Core Scope:** Media library panel, thumbnails, metadata, multiple formats (WebM)

---

### 4. Export & Rendering
**Priority:** P0 (MVP + Core)
**Document:** [Export & Rendering PRD](./features/export.md)

FFmpeg-based video encoding with resolution options and progress tracking.

**MVP Scope:** Export single clip to MP4
**Core Scope:** Multi-clip export, resolution options (720p, 1080p, source), progress indicator

---

### 5. Effects & Transitions
**Priority:** P1 (Stretch Goals)
**Document:** [Effects & Transitions PRD](./features/effects-transitions.md)

Visual effects, transitions, filters, and color correction.

**Stretch Scope:** Fade, crossfade, slide transitions, brightness/contrast/saturation filters, speed control

---

### 6. Audio Controls
**Priority:** P1 (Stretch Goals)
**Document:** [Audio Controls PRD](./features/audio-controls.md)

Volume adjustment, fade in/out, waveform visualization, and audio mixing.

**Stretch Scope:** Volume slider, audio fade, waveform display, mixing multiple tracks

---

### 7. AI Features
**Priority:** P2 (After Stretch Goals)
**Document:** [AI Features PRD](./features/ai-features.md)

Intelligent automation using ML models for transcription, editing, and enhancement.

**AI Scope:** Transcription, silence removal, filler word detection, bad take removal, audio enhancement

---

## Technical Stack

**Full details:** [Tech Stack PRD](./technical/tech-stack.md)

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Desktop Framework** | Electron 28.x | Mature ecosystem, faster development, proven FFmpeg integration |
| **Frontend** | React 18.x | Largest ecosystem, component libraries, team familiarity |
| **State Management** | Zustand 4.x | Lightweight (1KB), minimal boilerplate, React hooks |
| **Media Processing** | FFmpeg via fluent-ffmpeg | Industry standard, mature Node.js bindings, progress events |
| **Build Tool** | Vite 5.x | Fast HMR, modern bundling, excellent Electron support |
| **Timeline UI** | DOM-based (HTML/CSS) | Faster MVP implementation, sufficient for 10+ clips |
| **Video Player** | Video.js | Feature-rich controls, consistent UI, excellent Chromium support |
| **Drag & Drop** | @dnd-kit | Modern, performant, accessible, TypeScript support |
| **CSS Approach** | CSS Modules | Scoped styling, simple Vite integration, no runtime cost |
| **Packaging** | electron-builder | Industry standard, supports macOS/Windows, auto-updates |

**Target Platforms:**
- **macOS** (Primary): Native `.app`/`.dmg` installer, Chromium rendering
- **Windows** (Stretch Goal): `.exe`/`.msi` installer, same Chromium rendering
- **Linux**: Not targeting (out of scope for 72-hour sprint)

**Key Design Decisions:**
- **Electron over Tauri:** Faster development for 72-hour sprint, no Rust learning curve
- **fluent-ffmpeg:** Mature, battle-tested Node.js wrapper for FFmpeg
- **Video.js:** Perfect Chromium compatibility (same engine across all platforms)
- **DOM-based timeline:** Simpler implementation, meets 10+ clips performance target
- **Zustand over Redux:** Less boilerplate, faster to implement

**Compatibility:** All technologies fully compatible, textbook Electron stack (10/10)

---

## Project Timeline

### Detailed Schedule
See [Phase 1: MVP Timeline](./phases/phase-1-mvp.md#timeline) for hour-by-hour breakdown.

**Monday, Oct 27 (Day 1):**
- Morning (9-12): Project setup, Electron + React + Vite, dependencies
- Afternoon (1-5): Video import, timeline UI, display clips
- Evening (6-10): Video preview player, playback controls

**Tuesday, Oct 28 (Day 2 - MVP Deadline):**
- Morning (9-12): Trim functionality, in/out points, preview trimmed clips
- Afternoon (1-5): FFmpeg export pipeline, test export with trim
- Evening (6-9): Package app, test packaged app, fix issues
- 9-10:59 PM: **MVP SUBMISSION DEADLINE**

**Wednesday, Oct 29 (Day 3 - Core Deadline):**
- Morning (9-12): Screen recording, webcam recording, recording → timeline
- Afternoon (1-5): Multi-clip sequencing, split, delete, multiple tracks
- Evening (6-9): Timeline zoom, snap, real-time preview, multi-clip export, resolution options
- 9-10:59 PM: **FINAL SUBMISSION DEADLINE**

**Post-Submission (Stretch Goals):**
- Day 4 (Thu): Keyboard shortcuts, undo/redo, auto-save
- Days 5-6 (Fri-Sat): Audio controls, waveform, text overlays
- Days 7-8 (Sun-Mon): Transitions, filters, speed control

**Post-Stretch (AI Features):**
- Days 1-2: AI foundation (Python subprocess, Whisper API)
- Days 3-5: Cut silences, remove filler words, enhance audio
- Days 6-10: Cut bad takes, jump cut zoom, make shorts
- Days 11+: AI background, advanced features

---

## Team & Resources

### Roles & Responsibilities

| Role | Responsibilities | Time Allocation |
|------|-----------------|-----------------|
| **Developer** | Full-stack implementation, testing, packaging | 100% (72 hours) |
| **Product Manager** | Requirements, priorities, demo video | As needed |
| **Reviewer** | Code review, testing, feedback | Final submission |

### Required Resources

**Software:**
- Node.js 18+ and npm
- FFmpeg (auto-downloaded via postinstall script)
- Git for version control
- VSCode (recommended IDE)

**Hardware:**
- macOS or Windows machine
- 8GB+ RAM (16GB recommended for development)
- 500MB+ free disk space
- Webcam and microphone for testing recording features

**APIs (for Phase 4):**
- OpenAI Whisper API key (transcription)
- AssemblyAI API key (alternative transcription)

---

## Risks & Mitigation

### High-Risk Items

| Risk | Impact | Probability | Mitigation |
|------|--------|------------|------------|
| **FFmpeg encoding failures** | Can't export (critical) | Medium | Test export early (Day 1 evening), have fallback strategy |
| **Screen recording doesn't work** | Missing core feature | Medium | Use getDisplayMedia() as fallback, test on Day 2 morning |
| **Timeline performance issues** | Poor UX | Low | Start with DOM, switch to Canvas if needed |
| **Packaging fails** | Can't submit | Medium | Test packaged app daily, don't wait until deadline |
| **Memory leaks during editing** | App crashes | Low | Monitor memory, implement cleanup on clip removal |

### Mitigation Strategies

**1. Test Early, Test Often**
- Package app on Day 1 evening (not just before deadline)
- Test export with single clip on Day 1
- Test screen recording on Day 2 morning

**2. Fallback Plans**
- If Canvas timeline is too complex → Use DOM
- If screen recording API fails → Use getDisplayMedia()
- If fluent-ffmpeg has issues → Use direct FFmpeg CLI

**3. Scope Management**
- MVP is non-negotiable (all 7 requirements)
- Core features are required for submission
- Stretch goals are optional (cut if time-constrained)
- AI features are post-submission bonus

**4. Technical Debt**
- Prioritize functionality over polish for MVP/Core
- Refactor during Phase 3 (stretch goals)
- Document known issues in README

---

## Documentation Index

### By Category

**Phases (When to build):**
- [Phase 1: MVP](./phases/phase-1-mvp.md) - Due Tuesday 10:59 PM CT
- [Phase 2: Core Features](./phases/phase-2-core-features.md) - Due Wednesday 10:59 PM CT
- [Phase 3: Stretch Goals](./phases/phase-3-stretch-goals.md) - Post-submission
- [Phase 4: AI Features](./phases/phase-4-ai-features.md) - After stretch goals

**Features (What to build):**
- [Timeline Editing](./features/timeline-editing.md)
- [Recording](./features/recording.md)
- [Media Management](./features/media-management.md)
- [Export & Rendering](./features/export.md)
- [Effects & Transitions](./features/effects-transitions.md)
- [Audio Controls](./features/audio-controls.md)
- [AI Features](./features/ai-features.md)

**Technical (How to build):**
- [Architecture](./technical/architecture.md)
- [Tech Stack](./technical/tech-stack.md)
- [Data Models](./technical/data-models.md)
- [FFmpeg Integration](./technical/ffmpeg-integration.md)
- [IPC Communication](./technical/ipc-communication.md)

**Operations (Build & deploy):**
- [Project Structure](./operations/project-structure.md)
- [Development Workflow](./operations/development-workflow.md)
- [Testing Strategy](./operations/testing-strategy.md)
- [Submission Requirements](./operations/submission-requirements.md)

**Reference (Supporting info):**
- [User Personas](./reference/user-personas.md)
- [User Stories](./reference/user-stories.md)
- [Glossary](./reference/glossary.md)
- [Design Decisions](./reference/design-decisions.md)

---

## Quick Links

| I want to... | Go to... |
|--------------|----------|
| See MVP requirements | [Phase 1: MVP](./phases/phase-1-mvp.md) |
| Understand system architecture | [Architecture](./technical/architecture.md) |
| Set up dev environment | [Dev Workflow](./operations/development-workflow.md) |
| See all user stories | [User Stories](./reference/user-stories.md) |
| Check submission requirements | [Submission](./operations/submission-requirements.md) |
| Implement timeline feature | [Timeline Feature](./features/timeline-editing.md) |

---

## Document Change Log

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| Oct 27, 2025 | 1.0 | Initial MASTER-PRD created from monolithic PRD | Team |

---

**Next Steps:**
1. Review [Phase 1: MVP requirements](./phases/phase-1-mvp.md)
2. Set up development environment using [Dev Workflow](./operations/development-workflow.md)
3. Understand system architecture from [Architecture docs](./technical/architecture.md)
4. Start implementing MVP features

**Questions?** See [README.md](./README.md) for navigation guide or contact the team.
