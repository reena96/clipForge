# PR #7: Polish & Final Integration - Task Breakdown

**Estimated Time:** 3-4 hours
**Dependencies:** PR1-6 (All previous PRs)

---

## 📚 Pre-Implementation: Context Review

**Total Read Time:** 10 minutes (~800 tokens)

### 1. UX Enhancements
**File:** `docs/prd/UX-ENHANCEMENTS.md`
- **Section 7.B: Dark Mode** (1 hour)
  - Toggle: Cmd/Ctrl+Shift+D
  - Auto-follow system preference
  - Smooth transition animation
- **Section 7.C: Tooltip System** (Already in PR1)
  - Verify all components have tooltips

### 2. Architecture Requirements
**File:** `docs/prd/technical/architecture.md`
- **Section 6: Error Handling**
  - Global error boundary
  - Toast notifications for errors
  - Graceful degradation

### 3. Testing Requirements
**File:** `docs/prd/MASTER-PRD.md`
- **Section: Success Criteria**
  - All features working end-to-end
  - No console errors
  - Performance: 60fps timeline rendering
  - Demo video showing all features

---

## 🔀 Git Branch Setup

**IMPORTANT:** Before starting any work, create a feature branch for this PR.

```bash
# Ensure you're on main and up to date
git checkout main
git pull origin main

# Create and switch to PR branch
git checkout -b pr7-polish

# Verify you're on the correct branch
git branch
# Should show: * pr7-polish
```

**Why use feature branches?**
- ✅ Isolates work in progress from main branch
- ✅ Allows code review via pull request before merging
- ✅ Easy to abandon or restart if needed
- ✅ Keeps main branch stable and deployable
- ✅ Enables parallel work on multiple PRs

---

## ✅ Task Breakdown

### **Task 1: Dark Mode Implementation (1 hour)**

#### Subtask 1.1: Add Dark Theme Tokens
```css
/* src/styles/theme.css - Add dark mode variables */
[data-theme="dark"] {
  /* Background colors */
  --color-background: #000000;
  --color-surface: #1C1C1E;
  --color-surface-secondary: #2C2C2E;
  --color-surface-dark: #000000;

  /* Text colors */
  --color-text-primary: #FFFFFF;
  --color-text-secondary: #EBEBF5;
  --color-text-tertiary: #ABABAB;
  --color-text-inverse: #000000;

  /* Border colors */
  --color-border: #38383A;

  /* Timeline colors */
  --color-timeline-track: #2C2C2E;
  --color-timeline-clip: #3A3A3C;

  /* Primary colors remain the same */
  --color-primary: #0A84FF;
  --color-primary-hover: #0066CC;
}
```

#### Subtask 1.2: Theme Toggle Component
```typescript
// src/components/UI/ThemeToggle.tsx
import { useEffect, useState } from 'react';
import styles from './ThemeToggle.module.css';

export function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    // Check system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const initial = saved || (prefersDark ? 'dark' : 'light');

    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <button onClick={toggleTheme} className={styles.button}>
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  );
}
```

#### Subtask 1.3: Add Keyboard Shortcut
```typescript
// In App.tsx, add to shortcuts
{
  key: 'd',
  ctrl: true,
  shift: true,
  description: 'Toggle dark mode',
  handler: () => {
    const current = document.documentElement.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  },
}
```

---

### **Task 2: Error Handling & Toast Notifications (1 hour)**

#### Subtask 2.1: Global Error Boundary
```typescript
// src/components/ErrorBoundary.tsx
import React from 'react';
import styles from './ErrorBoundary.module.css';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className={styles.errorContainer}>
          <h1>Something went wrong</h1>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>
            Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

```css
/* ErrorBoundary.module.css */
.errorContainer {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background-color: var(--color-background);
  padding: var(--spacing-lg);
}

.errorContainer h1 {
  color: var(--color-error);
  font-size: var(--font-size-2xl);
  margin-bottom: var(--spacing-md);
}

.errorContainer p {
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-lg);
}

.errorContainer button {
  padding: var(--spacing-sm) var(--spacing-lg);
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
}
```

#### Subtask 2.2: Toast Notification System
```typescript
// src/stores/toastStore.ts
import { create } from 'zustand';

interface Toast {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
}

interface ToastStore {
  toasts: Toast[];
  showToast: (message: string, type: Toast['type'], duration?: number) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],

  showToast: (message, type, duration = 5000) => {
    const id = `toast-${Date.now()}`;
    const toast: Toast = { id, message, type, duration };

    set((state) => ({ toasts: [...state.toasts, toast] }));

    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, duration);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));
```

```typescript
// src/components/UI/ToastContainer.tsx
import { useToastStore } from '@/stores/toastStore';
import styles from './ToastContainer.module.css';

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className={styles.container}>
      {toasts.map((toast) => (
        <div key={toast.id} className={`${styles.toast} ${styles[toast.type]}`}>
          <span className={styles.message}>{toast.message}</span>
          <button onClick={() => removeToast(toast.id)} className={styles.close}>
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
```

---

### **Task 3: Performance Optimization (1 hour)**

#### Subtask 3.1: Timeline Canvas Optimization
```typescript
// src/components/Timeline/TimelineCanvas.tsx
// Use requestAnimationFrame for 60fps rendering

let animationFrameId: number;

const render = () => {
  // ... existing render logic
  animationFrameId = requestAnimationFrame(render);
};

useEffect(() => {
  render();
  return () => cancelAnimationFrame(animationFrameId);
}, [clips, playhead, zoom]);
```

#### Subtask 3.2: Memoize Expensive Components
```typescript
// Use React.memo for components that re-render frequently
export const TimelineClip = React.memo(({ clip }: { clip: TimelineClip }) => {
  // ... component logic
}, (prevProps, nextProps) => {
  return prevProps.clip.id === nextProps.clip.id &&
         prevProps.clip.startTime === nextProps.clip.startTime;
});
```

---

### **Task 4: End-to-End Integration Testing (1 hour)**

#### Complete Workflow Test:
- [ ] Launch app → Verify no console errors
- [ ] Import video file → Verify appears in media library
- [ ] Drag to timeline → Verify clip appears
- [ ] Move clip → Undo → Redo → Verify works
- [ ] Play video → Verify syncs with timeline
- [ ] Record screen → Add to timeline → Verify works
- [ ] Export video → Verify file created and playable
- [ ] Toggle dark mode → Verify all UI updates correctly
- [ ] Press `?` → Verify shortcut legend shows all shortcuts

#### Performance Test:
- [ ] Add 10 clips to timeline → Verify timeline renders at 60fps
- [ ] Scrub playhead rapidly → Verify no lag
- [ ] Zoom in/out rapidly → Verify smooth transitions

#### Error Handling Test:
- [ ] Try to import invalid file → Verify error toast shown
- [ ] Try to export with no clips → Verify validation warning
- [ ] Cancel export mid-process → Verify FFmpeg process killed

---

### **Task 5: Create Demo Video (30 min)**

#### Script:
1. Launch ClipForge
2. Import 2 video files
3. Drag to timeline
4. Trim a clip
5. Add overlay track clip
6. Record screen (brief)
7. Add recording to timeline
8. Play preview
9. Export with YouTube preset
10. Show exported file

#### Record using ClipForge itself:
```bash
# Use ClipForge to record a demo of ClipForge 🎬
```

---

### **Task 6: Final Cleanup (30 min)**

- [ ] Remove all console.log statements
- [ ] Remove unused imports
- [ ] Run linter: `npm run lint`
- [ ] Run all tests: `npm test`
- [ ] Build app: `npm run build`
- [ ] Test packaged app (if time allows)

---

## 📦 Deliverables

**Files Created:**
```
✅ src/components/UI/ThemeToggle.tsx
✅ src/components/ErrorBoundary.tsx
✅ src/stores/toastStore.ts
✅ src/components/UI/ToastContainer.tsx
✅ docs/demo-video.mp4 (or link to video)
```

**Files Modified:**
```
✅ src/styles/theme.css (dark mode tokens)
✅ src/App.tsx (wrap in ErrorBoundary, add ThemeToggle, ToastContainer)
✅ All components (performance optimizations)
```

---

## ✅ Success Criteria Checklist

- [ ] All tests passing (100% from PR1-6)
- [ ] TypeScript: 0 errors
- [ ] Linter: 0 warnings
- [ ] Dark mode works (toggle, system preference, persistence)
- [ ] Error boundary catches React errors
- [ ] Toast notifications show for all errors
- [ ] Timeline renders at 60fps with 10+ clips
- [ ] Complete workflow works: Import → Edit → Record → Export
- [ ] Demo video created showing all features
- [ ] Build succeeds: `npm run build`
- [ ] No console errors or warnings in production build
- [ ] All keyboard shortcuts documented in `?` legend

---

## 💾 Git Commit

```bash
git add .
git commit -m "feat(polish): add dark mode, error handling, and final optimizations

- Dark mode with system preference detection and persistence
- Global error boundary for React errors
- Toast notification system for all error types
- Performance optimizations (React.memo, requestAnimationFrame)
- End-to-end integration testing completed
- Demo video created
- Final cleanup (removed console.logs, unused imports)
- All styling uses centralized design system tokens
- Tests: All passing (PR1-6 + PR7)
- Build: Success

Closes #7"
```

---

## 🎉 Project Complete!

After PR #7 is merged, ClipForge MVP is complete with:

✅ **Core Features:**
- Timeline editing (multi-track, drag-and-drop, undo/redo)
- Video playback (speed control, timeline sync)
- Screen/webcam recording (countdown, PiP mode)
- FFmpeg export (presets for YouTube, Instagram, TikTok, Twitter)
- Media library (import, grid/list views, batch processing)

✅ **UX Enhancements:**
- Undo/Redo (20 action history)
- Visual drag feedback (ghost preview)
- Timeline minimap
- Frame-by-frame stepping
- Keyboard shortcuts (comprehensive)
- Auto-save (30-second interval)
- Recording countdown (3-2-1)
- System tray indicator
- Export presets (platform-specific)
- Dark mode
- Error handling
- Toast notifications

✅ **Professional Feel:**
- Centralized design system
- Consistent theming
- 60fps performance
- Hardware acceleration (VideoToolbox on macOS)
- Crash recovery
- Complete keyboard-driven workflow

---

## 📚 Post-Launch Tasks (Optional)

If time allows before deadline:

1. **Package App for Distribution**
   ```bash
   npm run package
   # Creates .app (macOS) or .exe (Windows)
   ```

2. **Write README.md**
   - Installation instructions
   - Feature overview
   - Screenshots
   - Keyboard shortcuts cheat sheet

3. **Create GitHub Release**
   - Tag version v1.0.0
   - Upload packaged binaries
   - Include demo video

4. **Performance Profiling**
   - Use Chrome DevTools Performance tab
   - Optimize any bottlenecks

---

**Total Development Time (All PRs):**
- PR1: 4-5 hours (Foundation)
- PR2: 8-10 hours (Timeline)
- PR3: 3-4 hours (Playback)
- PR4: 5-6 hours (Recording)
- PR5: 4-5 hours (Export)
- PR6: 3-4 hours (Media Library)
- PR7: 3-4 hours (Polish)
- **Total: 30-38 hours**

**Fits within 72-hour sprint deadline!** 🎯
