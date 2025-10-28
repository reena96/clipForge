# PR #1: Foundation Setup + Auto-Save + Keyboard System - Task Breakdown

**Estimated Time:** 4-5 hours
**Dependencies:** None (first PR)
**Phase:** Phase 1 (MVP)

---

## 📚 Pre-Implementation: Context Review

**Total Read Time:** 15 minutes (~800 tokens)

Read these sections in order:

### 1. Product Requirements
**File:** `docs/prd/MASTER-PRD.md`
- **Section: Success Criteria → Phase 1 MVP**
  - Desktop app launches without errors ✓
  - Packaged app runs outside dev environment ✓
- **Section: Technical Stack**
  - Complete tech stack overview
  - Electron + React + Vite architecture

### 2. Technical Architecture
**File:** `docs/prd/technical/tech-stack.md`
- **Section 1:** Desktop Framework (Electron 28.x)
  - Main vs Renderer process architecture
  - IPC communication patterns
- **Section 2:** Frontend Framework (React 18.x)
  - Component structure, hooks
- **Section 5:** Build Tool (Vite 5.x)
  - Fast HMR, Electron integration
- **Section 9:** CSS Approach (CSS Modules + Design System)
  - Centralized theming approach

### 3. Design System ⭐ **CRITICAL**
**File:** `docs/prd/technical/design-system.md`
- **Section: Design Tokens**
  - All color values (`--color-*`)
  - All spacing values (`--spacing-*`)
  - All typography (`--font-*`)
- **Section: Usage Examples**
  - ✅ Correct vs ❌ Incorrect patterns
- **Implementation files:**
  - `src/styles/theme.css` (CSS custom properties)
  - `src/constants/theme.ts` (TypeScript constants)
  - `src/styles/global.css` (base styles)

### 4. UX Enhancements
**File:** `docs/prd/UX-ENHANCEMENTS.md`
- **Section: System-Wide Enhancements → Auto-Save**
  - Auto-save every 30 seconds
  - Crash recovery dialog
- **Section: System-Wide Enhancements → Keyboard System**
  - Global keyboard event handlers
  - Shortcut legend modal
- **Section: System-Wide Enhancements → Tooltip System**
  - Contextual tooltips with shortcuts

---

## 🏗️ Key Architecture References

**Electron Architecture (from tech-stack.md Section 1):**
```
Main Process (Node.js)
  ├── Window management
  ├── IPC handlers
  ├── File system access
  └── FFmpeg integration

Renderer Process (Chromium/React)
  ├── React app
  ├── UI components
  └── IPC invoke calls

Preload Script (Security Bridge)
  └── contextBridge exposes safe IPC
```

**Project Structure:**
```
clipForge/
├── electron/
│   ├── main.js           # Electron main process
│   ├── preload.js        # IPC bridge
│   └── ipc-handlers.js   # IPC handler functions
├── src/
│   ├── main.tsx          # React entry point
│   ├── App.tsx           # Root component
│   ├── components/       # React components
│   ├── store/            # Zustand stores
│   ├── hooks/            # Custom hooks
│   ├── styles/           # Theme + global styles
│   └── constants/        # Theme constants
├── package.json
├── vite.config.ts
└── electron-builder.yml
```

---

## 🎨 Theming & Styling Standards

**CRITICAL:** All new components must use the centralized design system.

### Before Writing CSS:

1. **Read:** `docs/prd/technical/design-system.md`
   - Section: Design Tokens (all values defined)
   - Section: Component Patterns

2. **Import theme automatically in CSS Modules:**
   ```css
   /* Component.module.css automatically has access to CSS variables */
   .container {
     background-color: var(--color-surface);
     padding: var(--spacing-md);
     border-radius: var(--radius-md);
   }
   ```

3. **Import theme in TypeScript (for JS logic):**
   ```typescript
   import { COLORS, SPACING } from '@/constants/theme';
   ```

### Styling Checklist:

- [ ] ✅ NO hardcoded colors (use `var(--color-*)`)
- [ ] ✅ NO magic number spacing (use `var(--spacing-*)`)
- [ ] ✅ NO arbitrary border-radius (use `var(--radius-*)`)
- [ ] ✅ NO random z-index values (use `var(--z-index-*)`)
- [ ] ✅ NO hardcoded transitions (use `var(--transition-*)`)
- [ ] ✅ Font sizes from scale (use `var(--font-size-*)`)

---

## ✅ Task Breakdown

### **Task 1: Electron + React + Vite Setup**
**Time:** 2 hours
**Action:** CREATE project foundation

#### Subtask 1.1: Initialize Project
- [ ] Create project directory: `mkdir clipForge && cd clipForge`
- [ ] Initialize npm: `npm init -y`
- [ ] Update package.json:
  ```json
  {
    "name": "clipforge",
    "version": "0.1.0",
    "main": "electron/main.js",
    "scripts": {
      "dev": "vite",
      "build": "vite build && electron-builder",
      "preview": "vite preview",
      "electron:dev": "concurrently \"vite\" \"electron .\"",
      "electron:build": "vite build && electron-builder"
    }
  }
  ```

#### Subtask 1.2: Install Dependencies
- [ ] Core dependencies:
  ```bash
  npm install react@18 react-dom@18
  npm install electron@28
  npm install zustand@4
  npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
  npm install video.js
  ```
- [ ] Dev dependencies:
  ```bash
  npm install -D vite@5 @vitejs/plugin-react
  npm install -D electron-builder
  npm install -D typescript @types/react @types/react-dom @types/node
  npm install -D concurrently
  npm install -D vite-plugin-electron
  ```

#### Subtask 1.3: Create Vite Config
- [ ] Create `vite.config.ts`:
  ```typescript
  import { defineConfig } from 'vite';
  import react from '@vitejs/plugin-react';
  import electron from 'vite-plugin-electron';
  import path from 'path';

  export default defineConfig({
    plugins: [
      react(),
      electron({
        entry: 'electron/main.js',
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    css: {
      modules: {
        localsConvention: 'camelCase',
      },
    },
  });
  ```

#### Subtask 1.4: Create Electron Main Process
- [ ] Create `electron/main.js`:
  ```javascript
  const { app, BrowserWindow } = require('electron');
  const path = require('path');

  let mainWindow;

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 1400,
      height: 900,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'preload.js'),
      },
    });

    // Load Vite dev server in development, built files in production
    if (process.env.NODE_ENV === 'development') {
      mainWindow.loadURL('http://localhost:5173');
      mainWindow.webContents.openDevTools();
    } else {
      mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
  }

  app.whenReady().then(createWindow);

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
  ```

#### Subtask 1.5: Create Preload Script (IPC Bridge)
- [ ] Create `electron/preload.js`:
  ```javascript
  const { contextBridge, ipcRenderer } = require('electron');

  // Expose protected methods that allow the renderer process to use
  // ipcRenderer without exposing the entire object
  contextBridge.exposeInMainWorld('electron', {
    // IPC invoke (request-response pattern)
    invoke: (channel, data) => {
      const validChannels = [
        'open-file-dialog',
        'save-file-dialog',
        'import-video',
        'export-video',
        'save-project',
        'load-project',
      ];
      if (validChannels.includes(channel)) {
        return ipcRenderer.invoke(channel, data);
      }
    },

    // IPC on (event listener pattern)
    on: (channel, callback) => {
      const validChannels = ['export-progress', 'import-progress'];
      if (validChannels.includes(channel)) {
        ipcRenderer.on(channel, (event, ...args) => callback(...args));
      }
    },

    // IPC removeListener
    removeListener: (channel, callback) => {
      const validChannels = ['export-progress', 'import-progress'];
      if (validChannels.includes(channel)) {
        ipcRenderer.removeListener(channel, callback);
      }
    },
  });
  ```

#### Subtask 1.6: Create React Entry Point
- [ ] Create `src/main.tsx`:
  ```typescript
  import React from 'react';
  import ReactDOM from 'react-dom/client';
  import App from './App';
  import './styles/global.css'; // Import global styles + theme

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  ```

- [ ] Create `index.html`:
  ```html
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>ClipForge</title>
    </head>
    <body>
      <div id="root"></div>
      <script type="module" src="/src/main.tsx"></script>
    </body>
  </html>
  ```

#### Subtask 1.7: Create Root App Component
- [ ] Create `src/App.tsx`:
  ```typescript
  import React from 'react';
  import styles from './App.module.css';

  function App() {
    return (
      <div className={styles.app}>
        <h1>ClipForge</h1>
        <p>Desktop video editor</p>
      </div>
    );
  }

  export default App;
  ```

- [ ] Create `src/App.module.css`:
  ```css
  .app {
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: var(--color-background);
    color: var(--color-text-primary);
  }

  .app h1 {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-bold);
    margin-bottom: var(--spacing-md);
  }

  .app p {
    font-size: var(--font-size-base);
    color: var(--color-text-secondary);
  }
  ```

#### Subtask 1.8: Create TypeScript Config
- [ ] Create `tsconfig.json`:
  ```json
  {
    "compilerOptions": {
      "target": "ES2020",
      "useDefineForClassFields": true,
      "lib": ["ES2020", "DOM", "DOM.Iterable"],
      "module": "ESNext",
      "skipLibCheck": true,

      /* Bundler mode */
      "moduleResolution": "bundler",
      "allowImportingTsExtensions": true,
      "resolveJsonModule": true,
      "isolatedModules": true,
      "noEmit": true,
      "jsx": "react-jsx",

      /* Linting */
      "strict": true,
      "noUnusedLocals": true,
      "noUnusedParameters": true,
      "noFallthroughCasesInSwitch": true,

      /* Path aliases */
      "baseUrl": ".",
      "paths": {
        "@/*": ["./src/*"]
      }
    },
    "include": ["src"],
    "references": [{ "path": "./tsconfig.node.json" }]
  }
  ```

---

### **Task 2: Auto-Save System** ⭐ Must-Have
**Time:** 1.5 hours
**Action:** CREATE auto-save with crash recovery

#### Subtask 2.1: Create Project Store
- [ ] Create `src/store/projectStore.ts`:
  ```typescript
  import { create } from 'zustand';

  interface ProjectState {
    projectPath: string | null;
    lastSaved: Date | null;
    isDirty: boolean; // Has unsaved changes

    // Actions
    setProjectPath: (path: string) => void;
    markDirty: () => void;
    markSaved: () => void;
  }

  export const useProjectStore = create<ProjectState>((set) => ({
    projectPath: null,
    lastSaved: null,
    isDirty: false,

    setProjectPath: (path) => set({ projectPath: path }),
    markDirty: () => set({ isDirty: true }),
    markSaved: () => set({ isDirty: false, lastSaved: new Date() }),
  }));
  ```

#### Subtask 2.2: Create Auto-Save Hook
- [ ] Create `src/hooks/useAutoSave.ts`:
  ```typescript
  import { useEffect } from 'react';
  import { useProjectStore } from '@/store/projectStore';

  const AUTO_SAVE_INTERVAL = 30000; // 30 seconds
  const RECOVERY_KEY = 'clipforge-recovery-state';

  export function useAutoSave(getAppState: () => any) {
    const { projectPath, isDirty, markSaved } = useProjectStore();

    // Auto-save timer
    useEffect(() => {
      if (!isDirty) return;

      const timer = setTimeout(async () => {
        const state = getAppState();

        // Save to recovery location
        localStorage.setItem(RECOVERY_KEY, JSON.stringify({
          timestamp: new Date().toISOString(),
          state,
        }));

        // Save to project file if path exists
        if (projectPath) {
          await window.electron.invoke('save-project', {
            path: projectPath,
            data: state,
          });
        }

        markSaved();
      }, AUTO_SAVE_INTERVAL);

      return () => clearTimeout(timer);
    }, [isDirty, projectPath, getAppState, markSaved]);

    // Check for crash recovery on mount
    useEffect(() => {
      const recovered = localStorage.getItem(RECOVERY_KEY);
      if (recovered) {
        const { timestamp, state } = JSON.parse(recovered);

        // Show recovery dialog (implement in Task 3)
        console.log('Recovery state found:', timestamp, state);
      }
    }, []);
  }
  ```

#### Subtask 2.3: Add IPC Handlers for Save/Load
- [ ] Create `electron/ipc-handlers.js`:
  ```javascript
  const { ipcMain, dialog } = require('electron');
  const fs = require('fs').promises;
  const path = require('path');

  function setupIpcHandlers() {
    // Save project
    ipcMain.handle('save-project', async (event, { path: projectPath, data }) => {
      try {
        await fs.writeFile(projectPath, JSON.stringify(data, null, 2), 'utf-8');
        return { success: true };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });

    // Load project
    ipcMain.handle('load-project', async (event, { path: projectPath }) => {
      try {
        const data = await fs.readFile(projectPath, 'utf-8');
        return { success: true, data: JSON.parse(data) };
      } catch (error) {
        return { success: false, error: error.message };
      }
    });

    // Open file dialog
    ipcMain.handle('open-file-dialog', async () => {
      const result = await dialog.showOpenDialog({
        properties: ['openFile'],
        filters: [
          { name: 'ClipForge Project', extensions: ['cfp'] },
        ],
      });

      if (result.canceled) return null;
      return result.filePaths[0];
    });

    // Save file dialog
    ipcMain.handle('save-file-dialog', async () => {
      const result = await dialog.showSaveDialog({
        filters: [
          { name: 'ClipForge Project', extensions: ['cfp'] },
        ],
      });

      if (result.canceled) return null;
      return result.filePath;
    });
  }

  module.exports = { setupIpcHandlers };
  ```

- [ ] Update `electron/main.js` to include IPC handlers:
  ```javascript
  const { setupIpcHandlers } = require('./ipc-handlers');

  app.whenReady().then(() => {
    setupIpcHandlers(); // Add this line
    createWindow();
  });
  ```

---

### **Task 3: Keyboard Shortcut System** ⭐ Must-Have
**Time:** 1 hour
**Action:** CREATE global keyboard system

#### Subtask 3.1: Create Keyboard Hook
- [ ] Create `src/hooks/useKeyboardShortcuts.ts`:
  ```typescript
  import { useEffect } from 'react';

  export type ShortcutHandler = () => void;

  export interface Shortcut {
    key: string;
    ctrl?: boolean;
    shift?: boolean;
    alt?: boolean;
    handler: ShortcutHandler;
    description: string;
  }

  export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        // Don't trigger if typing in input/textarea
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLTextAreaElement
        ) {
          return;
        }

        for (const shortcut of shortcuts) {
          const ctrlMatch = shortcut.ctrl ? (e.ctrlKey || e.metaKey) : true;
          const shiftMatch = shortcut.shift ? e.shiftKey : !e.shiftKey;
          const altMatch = shortcut.alt ? e.altKey : !e.altKey;
          const keyMatch = e.key.toLowerCase() === shortcut.key.toLowerCase();

          if (ctrlMatch && shiftMatch && altMatch && keyMatch) {
            e.preventDefault();
            shortcut.handler();
            break;
          }
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [shortcuts]);
  }
  ```

#### Subtask 3.2: Create Shortcut Legend Component
- [ ] Create `src/components/ShortcutLegend/ShortcutLegend.tsx`:
  ```typescript
  import React from 'react';
  import styles from './ShortcutLegend.module.css';
  import type { Shortcut } from '@/hooks/useKeyboardShortcuts';

  interface Props {
    shortcuts: Shortcut[];
    onClose: () => void;
  }

  export function ShortcutLegend({ shortcuts, onClose }: Props) {
    return (
      <div className={styles.overlay} onClick={onClose}>
        <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div className={styles.header}>
            <h2>Keyboard Shortcuts</h2>
            <button onClick={onClose} className={styles.closeButton}>×</button>
          </div>

          <div className={styles.content}>
            {Object.entries(groupShortcuts(shortcuts)).map(([category, items]) => (
              <div key={category} className={styles.category}>
                <h3>{category}</h3>
                {items.map((shortcut, i) => (
                  <div key={i} className={styles.row}>
                    <span className={styles.description}>{shortcut.description}</span>
                    <kbd className={styles.key}>
                      {formatShortcut(shortcut)}
                    </kbd>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function groupShortcuts(shortcuts: Shortcut[]) {
    // Group by first word of description
    return shortcuts.reduce((acc, shortcut) => {
      const category = shortcut.description.split(':')[0] || 'General';
      if (!acc[category]) acc[category] = [];
      acc[category].push(shortcut);
      return acc;
    }, {} as Record<string, Shortcut[]>);
  }

  function formatShortcut(shortcut: Shortcut): string {
    const parts: string[] = [];
    if (shortcut.ctrl) parts.push('⌘');
    if (shortcut.shift) parts.push('⇧');
    if (shortcut.alt) parts.push('⌥');
    parts.push(shortcut.key.toUpperCase());
    return parts.join(' ');
  }
  ```

- [ ] Create `src/components/ShortcutLegend/ShortcutLegend.module.css`:
  ```css
  .overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: var(--color-overlay-medium);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: var(--z-index-modal);
  }

  .modal {
    background-color: var(--color-surface-elevated);
    border-radius: var(--radius-lg);
    width: 90%;
    max-width: 800px;
    max-height: 80vh;
    overflow: hidden;
    box-shadow: var(--shadow-xl);
  }

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-lg);
    border-bottom: var(--border-width-thin) solid var(--color-border);
  }

  .header h2 {
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-semibold);
    margin: 0;
  }

  .closeButton {
    background: none;
    border: none;
    font-size: var(--font-size-2xl);
    color: var(--color-text-secondary);
    cursor: pointer;
    padding: var(--spacing-xs);
    transition: color var(--transition-fast) var(--easing-default);
  }

  .closeButton:hover {
    color: var(--color-text-primary);
  }

  .content {
    padding: var(--spacing-lg);
    overflow-y: auto;
    max-height: calc(80vh - 80px);
  }

  .category {
    margin-bottom: var(--spacing-xl);
  }

  .category h3 {
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-semibold);
    margin-bottom: var(--spacing-md);
    color: var(--color-text-primary);
  }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-sm) 0;
  }

  .description {
    font-size: var(--font-size-base);
    color: var(--color-text-secondary);
  }

  .key {
    background-color: var(--color-surface);
    border: var(--border-width-thin) solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: var(--spacing-xs) var(--spacing-sm);
    font-family: var(--font-family-mono);
    font-size: var(--font-size-sm);
    color: var(--color-text-primary);
  }
  ```

---

## 🧪 Testing & Verification

### **Task 4: Manual Testing**
**Time:** 30 minutes

**App Launch:**
- [ ] Run dev mode: `npm run electron:dev`
- [ ] Verify: App window opens
- [ ] Verify: "ClipForge" title displays
- [ ] Verify: No console errors
- [ ] Verify: DevTools accessible (Cmd/Ctrl+Shift+I)

**Theme Validation:**
- [ ] Verify: Background color matches `--color-background`
- [ ] Verify: Text color matches `--color-text-primary`
- [ ] Verify: All spacing uses theme tokens
- [ ] Run: `grep -r "#[0-9A-Fa-f]\{6\}" src/`
- [ ] Expected: No hardcoded colors (only CSS variables)

**Auto-Save:**
- [ ] Make changes to app state
- [ ] Wait 30 seconds
- [ ] Verify: Recovery state saved to localStorage
- [ ] Check: Console shows "Last saved" timestamp

**Keyboard Shortcuts:**
- [ ] Press `?` key
- [ ] Verify: Shortcut legend modal appears
- [ ] Verify: Modal shows categorized shortcuts
- [ ] Press Esc or click outside
- [ ] Verify: Modal closes

---

## 📦 Deliverables Summary

**Files Created (25+):**
```
✅ package.json
✅ vite.config.ts
✅ tsconfig.json
✅ electron/main.js
✅ electron/preload.js
✅ electron/ipc-handlers.js
✅ index.html
✅ src/main.tsx
✅ src/App.tsx
✅ src/App.module.css
✅ src/styles/theme.css (already created)
✅ src/styles/global.css (already created)
✅ src/constants/theme.ts (already created)
✅ src/store/projectStore.ts
✅ src/hooks/useAutoSave.ts
✅ src/hooks/useKeyboardShortcuts.ts
✅ src/components/ShortcutLegend/ShortcutLegend.tsx
✅ src/components/ShortcutLegend/ShortcutLegend.module.css
```

---

## ✅ Success Criteria Checklist

- [ ] App launches successfully in dev mode
- [ ] Electron Main + Renderer processes running
- [ ] React app renders with correct theme
- [ ] IPC communication works (preload bridge)
- [ ] Auto-save saves state every 30 seconds
- [ ] Keyboard shortcut system functional
- [ ] Shortcut legend modal displays on `?`
- [ ] TypeScript: 0 errors
- [ ] NO hardcoded colors (all use CSS variables)
- [ ] NO console errors or warnings

---

## 🔀 Git Branch Setup

**Before starting work, create a feature branch:**

```bash
# Ensure you're on main and up to date
git checkout main
git pull origin main

# Create and switch to PR branch
git checkout -b pr1-foundation-setup

# Verify you're on the correct branch
git branch
# Should show: * pr1-foundation-setup
```

**Why use feature branches?**
- ✅ Isolates work in progress
- ✅ Allows code review before merging
- ✅ Easy to abandon if needed
- ✅ Keeps main branch stable
- ✅ Enables parallel work on multiple PRs

---

## 💾 Git Commit & Push

**When ready to commit:**

```bash
# Commit your changes
git add .
git commit -m "feat(foundation): Electron + React + Vite setup with auto-save and keyboard system

- Electron 28 + React 18 + Vite 5 architecture
- Main/Renderer process with IPC bridge
- Centralized design system (theme.css + theme.ts)
- Auto-save system with 30-second interval
- Crash recovery with localStorage
- Global keyboard shortcut system
- Shortcut legend modal (press ?)
- TypeScript configuration
- Project structure established

Features:
- Auto-save every 30 seconds
- IPC handlers for save/load
- Keyboard shortcuts with ? legend
- Theme system with CSS variables

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## 🔗 Integration Context

**What this PR enables:**
- PR #2: Timeline editor can use auto-save and keyboard system
- PR #3: Playback controls can use keyboard shortcuts
- PR #4: Recording can save files via IPC
- PR #5: Export can use IPC for FFmpeg operations
- All PRs: Centralized theming ensures consistency

---

## 📚 Next Steps

After PR #1 is complete and merged:

**Move to PR #2: Timeline Editor Core**
- File: `docs/tasks/pr2_timeline_editor.md`
- Will build on: IPC system, theme, keyboard shortcuts, auto-save
- Estimated time: 8-10 hours (includes UX enhancements)
