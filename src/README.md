# ClipForge - Source Code

This folder contains the React application (Electron renderer process) for ClipForge.

## Overview

The `src/` directory is the frontend of ClipForge, running in Electron's renderer process. It's built with React 18, TypeScript, and Zustand for state management, with CSS Modules for styling.

## Folder Structure

```
src/
├── App.tsx                    # Root React component
├── App.module.css             # Root component styles
├── main.tsx                   # React entry point (ReactDOM.render)
│
├── components/                # React UI components
│   ├── UI/                   # Reusable UI components (Button, Modal, etc.)
│   ├── Navigation/           # Application menu bar (File, Edit, View, Help)
│   ├── Project/              # Project management (Welcome, New Project dialog)
│   ├── Recording/            # Screen/webcam recording UI & permission dialogs
│   ├── Playback/             # Video playback controls
│   ├── MediaLibrary/         # Media library with import & drag-drop
│   ├── Timeline/             # Timeline editor with clips, tracks, context menu
│   ├── Export/               # Export dialog & progress
│   ├── ResizableDivider/     # Resizable pane divider
│   └── ShortcutLegend/       # Keyboard shortcuts help dialog
│
├── store/                     # Zustand state stores
│   ├── exportStore.ts        # Export state & settings
│   ├── mediaLibraryStore.ts  # Media library items & metadata
│   ├── playbackStore.ts      # Video playback state
│   ├── projectStore.ts       # Project-level settings
│   ├── recordingStore.ts     # Recording state & device selection
│   └── timelineStore.ts      # Timeline clips, tracks, playhead
│
├── hooks/                     # Custom React hooks
│   ├── useAutoSave.ts        # Auto-save functionality
│   └── useKeyboardShortcuts.ts  # Global keyboard shortcuts
│
├── types/                     # TypeScript type definitions
│   └── (type files)
│
├── utils/                     # Utility functions
│   ├── debug.ts              # Debug logging system with feature flags
│   ├── timelineUtils.ts      # Timeline calculations & helpers
│   └── (other utility files)
│
├── constants/                 # Application constants
│   └── (constant files)
│
└── styles/                    # Global CSS
    └── (global style files)
```

## Architecture

### Component Organization

Components are organized by feature, with each major feature having its own folder:

- **UI Components** (`components/UI/`): Reusable, generic UI elements
- **Feature Components** (`components/[Feature]/`): Feature-specific components with business logic

See [components/README.md](./components/README.md) for detailed component architecture.

### State Management

ClipForge uses **Zustand** for state management with separate stores for each major feature:

| Store | Purpose | Key State |
|-------|---------|-----------|
| **exportStore** | Export settings & progress | Format, resolution, progress % |
| **mediaLibraryStore** | Media library & items | Imported clips, thumbnails, metadata |
| **playbackStore** | Video playback | Current time, playing state, video player ref |
| **projectStore** | Project settings | Project name, settings, preferences |
| **recordingStore** | Recording state | Recording status, devices, preview |
| **timelineStore** | Timeline & clips | Clips, tracks, playhead position, zoom |

**Store Pattern:**
```typescript
// Each store follows this pattern
export const useFeatureStore = create<FeatureState>((set, get) => ({
  // State
  property: initialValue,

  // Actions
  action: (param) => set({ property: newValue }),

  // Computed values
  getComputed: () => get().property,
}));
```

### Component-Store Communication

```
┌─────────────────┐
│   Component     │
│                 │
│  useFeatureStore() ──→ Subscribe to state changes
│                 │
│  store.action() ──→ Dispatch actions
│                 │
└─────────────────┘
        ↓
┌─────────────────┐
│  Zustand Store  │
│                 │
│  State updates  │
│  Notify subscribers
│                 │
└─────────────────┘
```

### Custom Hooks

| Hook | Purpose | Usage |
|------|---------|-------|
| **useAutoSave** | Automatically save timeline state | Timeline editing |
| **useKeyboardShortcuts** | Global keyboard shortcuts | App-wide shortcuts |

## Key Files

### App.tsx

The root component that:
- Renders the main application layout
- Manages global keyboard shortcuts
- Coordinates feature components (Recording, MediaLibrary, Timeline, Playback, Export)

### main.tsx

React entry point that:
- Renders `<App />` into the DOM
- Initializes React 18's createRoot API

## Component Patterns

### CSS Modules

All components use CSS Modules for scoped styling:

```tsx
// Component.tsx
import styles from './Component.module.css';

export const Component = () => {
  return <div className={styles.container}>...</div>;
};
```

### TypeScript Types

Components are strongly typed with TypeScript:

```tsx
interface ComponentProps {
  prop: string;
  onAction: () => void;
}

export const Component: React.FC<ComponentProps> = ({ prop, onAction }) => {
  // ...
};
```

### Zustand Store Usage

```tsx
import { useTimelineStore } from '@/store/timelineStore';

export const TimelineComponent = () => {
  // Subscribe to specific state
  const clips = useTimelineStore((state) => state.clips);
  const addClip = useTimelineStore((state) => state.addClip);

  // Use state and actions
  return (
    <button onClick={() => addClip(newClip)}>
      Add Clip ({clips.length})
    </button>
  );
};
```

## IPC Communication

Components communicate with Electron's main process via the preloaded `window.electron` API:

```tsx
// Invoke IPC handler (request-response)
const result = await window.electron.invoke('handler-name', data);

// Send IPC message (fire and forget)
window.electron.send('handler-name', data);

// Listen to IPC events
useEffect(() => {
  const unsubscribe = window.electron.on('event-name', (data) => {
    // Handle event
  });
  return unsubscribe;
}, []);
```

See [../electron/README.md](../electron/README.md) for IPC handler details.

## Development

### Adding a New Component

1. Create folder in `components/[Feature]/`
2. Create `Component.tsx` and `Component.module.css`
3. Export from `Component.tsx`
4. Import and use in parent component

### Adding a New Store

1. Create `featureStore.ts` in `store/`
2. Define state interface and initial state
3. Create Zustand store with actions
4. Import and use with `useFeatureStore()`

### Adding a Custom Hook

1. Create `useHookName.ts` in `hooks/`
2. Implement hook logic
3. Export hook function
4. Import and use in components

## Testing

Currently manual testing. Future: Unit tests with Vitest, integration tests with Playwright.

## Build Output

Vite compiles `src/` to `dist/` for production:
- TypeScript → JavaScript
- CSS Modules → Scoped CSS classes
- React JSX → Optimized render functions

## Related Documentation

| Document | Description |
|----------|-------------|
| [components/README.md](./components/README.md) | Detailed component architecture |
| [../docs/prd/technical/architecture.md](../docs/prd/technical/architecture.md) | System architecture PRD |
| [../docs/diagrams/ARCHITECTURE.md](../docs/diagrams/ARCHITECTURE.md) | Architecture diagrams |
| [../electron/README.md](../electron/README.md) | Electron main process |

---

**Last Updated:** October 30, 2025 (Updated: Added Navigation, Project, and enhanced Recording components)
