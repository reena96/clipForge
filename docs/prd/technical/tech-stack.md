# Technical Stack

**Version:** 2.0
**Last Updated:** October 27, 2025

---

## Overview

This document details the finalized technology choices for ClipForge, including rationale, compatibility analysis, and platform-specific considerations.

**Decision: Electron** - Chosen for rapid development, mature ecosystem, and proven FFmpeg integration within 72-hour constraint.

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Architecture](./architecture.md)
- [Design System](./design-system.md) ← **UI/Theming Standards**
- [FFmpeg Integration](./ffmpeg-integration.md)
- [Phase 1: MVP](../phases/phase-1-mvp.md)

---

## Finalized Tech Stack

### Summary Table

| Decision | Choice | Rationale |
|----------|--------|-----------|
| 1. Desktop Framework | **Electron 28.x** | Mature ecosystem, faster development, proven FFmpeg integration |
| 2. Frontend Framework | **React 18.x** | Largest ecosystem, component libraries, team familiarity |
| 3. Media Processing | **FFmpeg via fluent-ffmpeg** | Industry standard, mature Node.js bindings, progress events |
| 4. State Management | **Zustand 4.x** | Lightweight (1KB), minimal boilerplate, React hooks |
| 5. Build Tool | **Vite 5.x** | Fast HMR, modern bundling, excellent Electron support |
| 6. Timeline UI | **DOM-based** | Faster MVP implementation, sufficient for 10+ clips |
| 7. Drag & Drop | **@dnd-kit** | Modern, performant, accessible, TypeScript support |
| 8. CSS Approach | **CSS Modules + Design System** | Centralized theming, scoped styling, no runtime cost |
| 9. Video Player | **Video.js** | Feature-rich controls, consistent UI, excellent Chromium support |
| 10. Packaging | **electron-builder** | Industry standard, supports macOS/Windows, auto-updates |

---

## Platform Support

### Target Platforms

| Platform | Priority | Status | Notes |
|----------|----------|--------|-------|
| **macOS** | Primary | ✅ Full Support | Native `.app`/`.dmg` installer, Chromium rendering |
| **Windows** | Stretch Goal | ✅ Supported | `.exe`/`.msi` installer, same Chromium rendering |
| **Linux** | Not Planned | ❌ Out of Scope | Not targeting in this 72-hour sprint |

**Rationale:**
- macOS is development platform and primary target
- Windows as stretch goal aligns with project PDF ("if possible")
- Linux excluded to reduce testing overhead and platform-specific bugs
- **Electron advantage:** Same Chromium engine on all platforms = consistent behavior

---

## Technology Deep Dive

### 1. Desktop Framework: Electron 28.x

**Why Electron:**

| Factor | Electron | Benefit |
|--------|----------|---------|
| **Development Speed** | Fastest | Pure JavaScript/TypeScript, no Rust learning curve |
| **FFmpeg Integration** | `fluent-ffmpeg` | Mature, well-documented, battle-tested |
| **Ecosystem** | Massive | Thousands of examples, plugins, tools |
| **Community** | Largest | Stack Overflow, GitHub discussions, tutorials |
| **Debugging** | Excellent | Chrome DevTools for renderer, Node debugger for main |
| **Examples** | Abundant | Many Electron video editors exist as references |

**Electron Advantages:**
- **Proven for video editing:** VS Code, Figma, Loom all use Electron
- **Node.js main process:** Perfect for FFmpeg (CPU-intensive tasks)
- **Chromium renderer:** Consistent across platforms, excellent Video.js support
- **IPC patterns:** Well-established patterns for frontend-backend communication
- **Desktop APIs:** Screen capture, file system, notifications all built-in

**Bundle Size Trade-off:**
- **Size:** 100-200MB (vs Tauri's 20-40MB)
- **Acceptable because:** Video editors are expected to be large; users work with GB files
- **Benefit:** Faster development >>> smaller bundle for 72-hour deadline

---

### 2. Frontend Framework: React 18.x

**Why React:**
- **Ecosystem:** Largest component library ecosystem (@dnd-kit, Video.js React wrappers)
- **Performance:** Concurrent rendering, automatic batching
- **Familiarity:** Team knows React, reduces learning curve
- **Tooling:** Best-in-class DevTools, Vite support
- **Electron integration:** Most Electron apps use React

**React 18 Features Used:**
- Concurrent rendering for timeline scrubbing
- Automatic batching for state updates
- `useTransition` for non-blocking timeline operations
- Suspense for lazy loading components

**Alternatives Considered:**
- Vue 3: Good, but smaller ecosystem
- Svelte: Fast, but fewer video editing libraries
- Vanilla JS: Too slow for 72-hour deadline

---

### 3. Media Processing: FFmpeg via fluent-ffmpeg

**FFmpeg Integration Strategy:**

**Chosen Approach:** `fluent-ffmpeg` (Node.js wrapper)
- Industry standard for Electron apps
- Clean, chainable API
- Progress events for UI updates
- Runs in main process (non-blocking)

**Why fluent-ffmpeg:**
```javascript
const ffmpeg = require('fluent-ffmpeg');

// Clean, readable API
ffmpeg('input1.mp4')
  .input('input2.mp4')
  .complexFilter(['concat=n=2:v=1:a=1'])
  .output('output.mp4')
  .on('progress', (progress) => {
    // Send progress to renderer via IPC
    mainWindow.webContents.send('export-progress', progress.percent);
  })
  .on('end', () => {
    console.log('Export complete!');
  })
  .run();
```

**Why Not WASM (`@ffmpeg/ffmpeg`):**
- WASM has performance limitations for large files
- Memory constraints in browser context
- Native FFmpeg via Node.js is 10-50x faster
- Better for video editing workloads

**Installation:**
- FFmpeg binary bundled with app (via electron-builder)
- Or fallback to system FFmpeg if available
- `fluent-ffmpeg` auto-detects FFmpeg location

---

### 4. State Management: Zustand 4.x

**Why Zustand:**
- **Tiny:** 1KB gzipped (vs 3KB Redux, 2KB Jotai)
- **Simple:** No boilerplate, no providers
- **React Hooks:** `useStore` hook for components
- **DevTools:** Redux DevTools integration available
- **Perfect for Electron:** Works seamlessly in renderer process

**Store Architecture:**
```
Zustand Stores (Renderer Process):
├── timelineStore    → Clips, playhead position, zoom level
├── mediaStore       → Imported media library, thumbnails
├── playerStore      → Playback state, currentTime, volume
├── exportStore      → Export settings, progress
└── recordingStore   → Recording state, device selection
```

**Example:**
```javascript
import { create } from 'zustand';

const useTimelineStore = create((set) => ({
  clips: [],
  playhead: 0,
  addClip: (clip) => set((state) => ({ clips: [...state.clips, clip] })),
  setPlayhead: (time) => set({ playhead: time }),
}));

// In component
function Timeline() {
  const clips = useTimelineStore((state) => state.clips);
  const addClip = useTimelineStore((state) => state.addClip);
  // ...
}
```

---

### 5. Build Tool: Vite 5.x

**Why Vite:**
- **Fast HMR:** < 100ms hot module replacement
- **Modern:** ES modules, native TypeScript support
- **Electron support:** `electron-vite` or `vite-plugin-electron`
- **Optimized builds:** Tree shaking, code splitting

**Vite + Electron Setup:**
```javascript
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';

export default defineConfig({
  plugins: [
    react(),
    electron({
      entry: 'electron/main.js',
    }),
  ],
});
```

**Benefits:**
- Single config for main + renderer
- Fast dev server for React (renderer)
- Auto-rebuild Electron main process on changes

---

### 6. Timeline UI: DOM-based

**Decision: DOM over Canvas for MVP**

| Approach | Pros | Cons | MVP Fit |
|----------|------|------|---------|
| **DOM-based** | Fast to build, CSS styling, accessibility | Slower with 100+ clips | ✅ Perfect |
| Canvas | High performance, 1000+ clips | Complex, no CSS, more code | ❌ Overkill |

**DOM Timeline Architecture:**
- Horizontal scrollable container
- Each clip = `<div>` with drag handles
- CSS transforms for smooth scrubbing
- Snap-to-grid with JavaScript

**Performance Target:** 10+ clips smoothly (MVP requirement)

**Future Enhancement (Phase 3):** Migrate to Canvas if needed

---

### 7. Drag & Drop: @dnd-kit

**Why @dnd-kit:**
- **Modern:** Built for React hooks
- **Performant:** No re-renders during drag
- **Accessible:** Keyboard navigation, screen readers
- **TypeScript:** First-class TypeScript support
- **Active:** Well-maintained (2024+)

**Alternative Considered:**
- `react-dnd`: Older, class-based, less performant
- `react-beautiful-dnd`: Deprecated, not maintained

**Use Cases:**
- Drag clips from media library to timeline
- Reorder clips on timeline
- Resize clips by dragging edges
- Drag playhead to scrub

---

### 8. CSS Approach: CSS Modules

**Why CSS Modules:**
- **Scoped:** No global namespace pollution
- **Simple:** Just `.module.css` files
- **Vite Native:** Built-in support, no config
- **No Runtime:** Zero JS cost at runtime

**Example:**
```css
/* Timeline.module.css */
.timeline {
  display: flex;
  overflow-x: auto;
}

.clip {
  background: #333;
  border: 1px solid #555;
}
```

```jsx
import styles from './Timeline.module.css';

function Timeline() {
  return <div className={styles.timeline}>...</div>;
}
```

**Alternative Considered:**
- Tailwind CSS: Too much setup time for 72-hour sprint
- Styled Components: Runtime cost, not needed

---

### 9. CSS Approach: CSS Modules + Design System

**Why CSS Modules:**
- **Scoped by default:** No global namespace pollution
- **Type-safe:** TypeScript support via `.module.css`
- **Zero runtime:** Styles compiled at build time
- **Vite native:** First-class support, no configuration
- **Component co-location:** CSS lives next to component

**Design System Architecture:**
- **Centralized theme:** All colors, spacing, typography in `src/styles/theme.css`
- **CSS Custom Properties:** Used for all design tokens
- **TypeScript constants:** `src/constants/theme.ts` for JS usage (canvas, calculations)
- **Consistency enforced:** No hardcoded values allowed

**See:** [Design System Documentation](./design-system.md) for complete theming guide

**Example:**
```css
/* src/components/Timeline/Timeline.module.css */
.timeline {
  background-color: var(--color-surface);
  padding: var(--spacing-md);
  border-radius: var(--radius-md);
}

.playhead {
  background-color: var(--color-playhead);
  z-index: var(--z-index-sticky);
}
```

**Benefits:**
- ✅ **Dark mode ready:** Change theme with CSS variable overrides
- ✅ **Consistent:** All components use same design tokens
- ✅ **Maintainable:** Update one place, changes everywhere
- ✅ **Fast:** No runtime CSS-in-JS overhead

---

### 10. Video Player: Video.js

**Why Video.js:**
- **Feature-rich:** Play, pause, scrub, volume, fullscreen
- **Consistent UI:** Same controls across platforms
- **Extensible:** Plugin system for custom controls
- **Battle-tested:** Used by millions of sites
- **Chromium native:** Perfect for Electron (same engine as Chrome)

**Electron Advantage:**
- ✅ **Consistent rendering:** Same Chromium on macOS, Windows, Linux
- ✅ **Full codec support:** H.264, AAC, WebM all work
- ✅ **No platform quirks:** Unlike Tauri (WebKit on macOS, Edge on Windows)

**Integration:**
```jsx
import videojs from 'video.js';
import 'video.js/dist/video-js.css';

function VideoPlayer({ src }) {
  const playerRef = useRef(null);

  useEffect(() => {
    const player = videojs(playerRef.current, {
      controls: true,
      preload: 'auto',
    });
    return () => player.dispose();
  }, []);

  return <video ref={playerRef} className="video-js" src={src} />;
}
```

---

### 11. Packaging: electron-builder

**Why electron-builder:**
- **Industry standard:** Used by most Electron apps
- **Multi-platform:** Build macOS, Windows, Linux from single config
- **Auto-updates:** Built-in update mechanism
- **Code signing:** Supports macOS/Windows code signing
- **Mature:** Extensively documented, large community

**Configuration:**
```json
{
  "build": {
    "appId": "com.clipforge.app",
    "productName": "ClipForge",
    "mac": {
      "category": "public.app-category.video",
      "target": ["dmg", "zip"]
    },
    "win": {
      "target": ["nsis", "portable"]
    },
    "files": ["dist/**/*", "electron/**/*"],
    "extraResources": ["ffmpeg/**/*"]
  }
}
```

---

## Compatibility Analysis

### Cross-Technology Compatibility

**✅ Fully Compatible:**
- Electron + React + Vite (official pattern, thousands of apps)
- Electron + fluent-ffmpeg (industry standard for video editing)
- Zustand + Electron renderer (standard React state, no issues)
- @dnd-kit + React 18 (designed for hooks)
- Video.js + Electron Chromium (perfect support, same engine as Chrome)
- CSS Modules + Vite (built-in support)

**No Conflicts:** All technologies work together seamlessly

**Overall Compatibility Score: 10/10** - This is a textbook Electron stack

---

## Dependencies

### Core Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "zustand": "^4.5.0",
    "video.js": "^8.10.0",
    "@dnd-kit/core": "^6.1.0",
    "@dnd-kit/sortable": "^8.0.0",
    "@dnd-kit/utilities": "^3.2.0"
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-builder": "^24.9.0",
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0",
    "vite-plugin-electron": "^0.15.0",
    "fluent-ffmpeg": "^2.1.2"
  }
}
```

---

## Build & Distribution

### Build Commands

```bash
# Development
npm run dev

# Production build (macOS)
npm run build:mac

# Production build (Windows)
npm run build:win

# Build both platforms
npm run build
```

### Bundle Sizes (Estimated)

| Platform | Bundle Size | Installer Size |
|----------|-------------|----------------|
| macOS (.app) | ~150MB | ~120MB (.dmg) |
| Windows (.exe) | ~180MB | ~150MB (installer) |

**Note:** Includes Electron runtime + Chromium + Node.js + FFmpeg binary

---

## Development Workflow

### Setup Time Estimates

| Task | Estimated Time |
|------|----------------|
| Electron + React + Vite setup | 20 minutes |
| Configure fluent-ffmpeg | 30 minutes |
| Install and configure dependencies | 20 minutes |
| Setup dev environment | 20 minutes |
| **Total Setup Time** | **1.5 hours** |

**1 hour faster than Tauri** (no Rust learning curve)

### Hot Reload Support

- ✅ React components (Vite HMR) - instant
- ✅ CSS changes (Vite HMR) - instant
- ✅ Main process changes (auto-restart) - 2-3 seconds

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Bundle size concerns | Low | Low | Acceptable for video editor |
| FFmpeg integration issues | Very Low | Medium | fluent-ffmpeg is battle-tested |
| Cross-platform bugs | Low | Medium | Chromium consistent across platforms |
| Learning curve | Very Low | Low | Familiar JavaScript/Node.js stack |

**Overall Risk: VERY LOW** - Proven, mature stack with massive community

---

## Performance Targets

| Metric | Target | Technology Impact |
|--------|--------|-------------------|
| App launch time | < 3 seconds | Electron (slightly slower than Tauri) |
| Timeline with 10 clips | 60 fps | DOM + React (sufficient) |
| Export 2-min video | < 1 minute | FFmpeg native (excellent performance) |
| Memory usage | < 300MB | Electron (higher than Tauri, but acceptable) |
| Bundle size | < 200MB | Electron (larger, but not a concern for video editor) |

---

## Alignment with Project Requirements

### ClipForge.pdf Compliance

All technology choices align with the project PDF recommendations:

- ✅ Desktop Framework: "Electron or Tauri" → **Electron chosen**
- ✅ Frontend: "React, Vue, Svelte, or Vanilla JS" → **React chosen**
- ✅ Media Processing: "FFmpeg via fluent-ffmpeg, @ffmpeg/ffmpeg, or native Tauri commands" → **fluent-ffmpeg chosen**
- ✅ Timeline UI: "HTML5 Canvas, Fabric.js, Konva.js, or custom CSS/DOM solution" → **DOM chosen**
- ✅ Video Player: "HTML5 <video> element, Video.js, or Plyr" → **Video.js chosen**

**Verdict:** 100% compliant with project requirements

---

## Why Electron Over Tauri for This Project

| Factor | Electron Advantage |
|--------|-------------------|
| **Time Constraint** | 72 hours - no time to learn Rust |
| **FFmpeg Integration** | `fluent-ffmpeg` is mature and well-documented |
| **Examples** | Many Electron video editors exist as references |
| **Debugging** | Chrome DevTools + Node debugger (familiar tools) |
| **Community** | Larger community, more Stack Overflow answers |
| **Risk** | Lower risk due to maturity and familiarity |

**Tauri would be better if:**
- Bundle size was critical (it's not for a video editor)
- We had 2+ weeks (time to learn Rust)
- We needed maximum performance (Electron is fast enough)

**For a 72-hour MVP, Electron is the pragmatic choice.**

---

## Conclusion

The finalized tech stack is:
- **Fully compatible** across all chosen technologies
- **Optimized for rapid development** within 72-hour constraint
- **Battle-tested** in production video editing applications
- **Low risk** with massive community support
- **Platform consistent** (same Chromium engine everywhere)

**Next Steps:**
1. Initialize Electron project with React + Vite template
2. Set up Zustand stores for state management
3. Integrate fluent-ffmpeg for video processing
4. Implement timeline UI with @dnd-kit
5. Integrate Video.js for preview player

---

**Last Updated:** October 27, 2025
**Version:** 2.0 (Updated to Electron)
**Status:** Finalized and ready for implementation
