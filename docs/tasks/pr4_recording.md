# PR #4: Recording - Task Breakdown

**Estimated Time:** 5-6 hours
**Dependencies:** PR1 (Foundation), PR2 (Timeline), PR3 (Playback)

---

## 📚 Pre-Implementation: Context Review

**Total Read Time:** 12 minutes (~1000 tokens)

Read these sections in order:

### 1. Product Requirements
**File:** `docs/prd/features/recording.md`
- **Section 2: Core Requirements**
  - Screen recording with system audio
  - Webcam recording (optional overlay)
  - Picture-in-picture mode (screen + webcam)
  - Save recordings to local files
- **Section 3: User Stories**
  - US-REC-001: Record screen with one click
  - US-REC-002: Record webcam as picture-in-picture
  - US-REC-003: Stop recording and save file
- **Section 4.1: Recording Engine Architecture**
  - MediaRecorder API for screen capture
  - getDisplayMedia() for screen sharing
  - getUserMedia() for webcam
  - Canvas compositing for PiP mode

### 2. UX Enhancements
**File:** `docs/prd/UX-ENHANCEMENTS.md`
- **Section 4.A: Recording Countdown** (30 minutes)
  - 3-2-1 countdown before recording starts
  - Cancel before countdown ends
  - Skip countdown option
- **Section 4.B: System Tray Indicator** (1 hour)
  - Red dot in menu bar/system tray during recording
  - Floating mini-window showing time + file size
  - Hotkey to stop: Cmd/Ctrl+Shift+R
- **Section 4.C: Post-Recording Quick Actions** (30 minutes)
  - Toast: "Recording saved! Add to timeline?"
  - Actions: [Add to Timeline] [Show in Finder] [Discard]

### 3. Architecture Diagrams
**File:** `docs/diagrams/features/recording.md`
- **Diagram #1: Recording Flow**
  - Shows: Start → Countdown → Capture → Save → Add to Timeline
  - Key insight: Countdown prevents "oops" moments
- **Diagram #4: Screen + Webcam (Picture-in-Picture)**
  - Shows: Canvas compositing with screen + webcam streams
  - Key insight: Use CanvasCaptureMediaStream for PiP
- **Diagram #10: Recording Error Handling**
  - Shows: Permission denied, no audio, save failed
  - Key insight: Handle all error cases with clear messages

### 4. Design System (Required for all UI work)
**File:** `docs/prd/technical/design-system.md`
- **Section 2.5: Recording UI Patterns**
  - Record button: Large, red, circular
  - Countdown: Centered, large numbers, fade animation
  - Recording indicator: Pulsing red dot

### 5. Code Patterns from Previous PRs
**Reference:** Code from PR1
- **IPC Handlers (PR1):**
  ```typescript
  // Reuse pattern for save-recording, show-in-finder
  ipcMain.handle('save-recording', async (event, data) => { ... });
  ```

---

## 🏗️ Key Architecture References

**Recording State (from Recording PRD Section 4.1):**
```typescript
interface RecordingStore {
  isRecording: boolean;
  isPaused: boolean;
  recordingMode: 'screen' | 'webcam' | 'pip'; // Picture-in-picture
  duration: number;
  countdown: number | null; // 3, 2, 1, null when not counting down

  startRecording: (mode: RecordingMode) => Promise<void>;
  stopRecording: () => Promise<string>; // Returns file path
  pauseRecording: () => void;
  resumeRecording: () => void;
  cancelCountdown: () => void;
}
```

**MediaRecorder Setup (from Diagram #1):**
```typescript
// Screen capture
const screenStream = await navigator.mediaDevices.getDisplayMedia({
  video: { mediaSource: 'screen' },
  audio: true,
});

// Webcam capture (for PiP)
const webcamStream = await navigator.mediaDevices.getUserMedia({
  video: { width: 1280, height: 720 },
  audio: false,
});

// Combine streams for PiP
const combinedStream = compositeStreams(screenStream, webcamStream);

// Start recording
const mediaRecorder = new MediaRecorder(combinedStream, {
  mimeType: 'video/webm;codecs=vp9',
  videoBitsPerSecond: 5000000, // 5 Mbps
});

mediaRecorder.ondataavailable = (event) => {
  chunks.push(event.data);
};

mediaRecorder.start();
```

**Canvas Compositing for PiP (from Diagram #4):**
```typescript
// Create canvas to composite screen + webcam
const canvas = document.createElement('canvas');
canvas.width = 1920;
canvas.height = 1080;
const ctx = canvas.getContext('2d');

// Draw screen stream
const screenVideo = document.createElement('video');
screenVideo.srcObject = screenStream;
ctx.drawImage(screenVideo, 0, 0, 1920, 1080);

// Draw webcam in corner (320x180, bottom-right)
const webcamVideo = document.createElement('video');
webcamVideo.srcObject = webcamStream;
ctx.drawImage(webcamVideo, 1920 - 320 - 20, 1080 - 180 - 20, 320, 180);

// Get composite stream
const compositeStream = canvas.captureStream(30); // 30 fps
```

---

## 🎨 Theming & Styling Standards

**CRITICAL:** All new components must use the centralized design system.

### Before Writing CSS:

1. **Read:** `docs/prd/technical/design-system.md`
   - Section: Design Tokens
   - Section 2.5: Recording UI Patterns

2. **Recording UI Styling:**
   ```css
   /* RecordingControls.module.css */
   .recordButton {
     width: 64px;
     height: 64px;
     background-color: var(--color-error); /* Red */
     border-radius: var(--radius-full);
     border: var(--border-width-thick) solid var(--color-error-dark);
   }

   .recordButton.recording {
     animation: pulse 2s infinite;
   }

   @keyframes pulse {
     0%, 100% { opacity: 1; }
     50% { opacity: 0.7; }
   }

   .countdown {
     font-size: var(--font-size-4xl); /* 48px */
     font-weight: var(--font-weight-bold);
     color: var(--color-error);
   }
   ```

### Styling Checklist:

- [ ] ✅ NO hardcoded colors (use `var(--color-*)`)
- [ ] ✅ Record button = `var(--color-error)` (red)
- [ ] ✅ Countdown text = `var(--font-size-4xl)`
- [ ] ✅ Pulsing animation for recording indicator

---

## 🔀 Git Branch Setup

**IMPORTANT:** Before starting any work, create a feature branch for this PR.

```bash
# Ensure you're on main and up to date
git checkout main
git pull origin main

# Create and switch to PR branch
git checkout -b pr4-recording

# Verify you're on the correct branch
git branch
# Should show: * pr4-recording
```

**Why use feature branches?**
- ✅ Isolates work in progress from main branch
- ✅ Allows code review via pull request before merging
- ✅ Easy to abandon or restart if needed
- ✅ Keeps main branch stable and deployable
- ✅ Enables parallel work on multiple PRs

---

## ✅ Task Breakdown

### **Task 1: Recording State Management**
**Time:** 30 minutes
**Reference:** Recording PRD Section 4.1

#### Subtask 1.1: Create Recording Store
- [ ] Create `src/stores/recordingStore.ts`
- [ ] Define `RecordingStore` interface (isRecording, mode, duration, countdown)
- [ ] Implement actions: startRecording, stopRecording, pauseRecording, cancelCountdown
- [ ] **Styling:** N/A (state management only)

**Implementation:**
```typescript
// src/stores/recordingStore.ts
import { create } from 'zustand';

type RecordingMode = 'screen' | 'webcam' | 'pip';

interface RecordingStore {
  isRecording: boolean;
  isPaused: boolean;
  recordingMode: RecordingMode | null;
  duration: number;
  countdown: number | null;
  mediaRecorder: MediaRecorder | null;
  chunks: Blob[];

  startCountdown: (mode: RecordingMode) => void;
  cancelCountdown: () => void;
  startRecording: (mode: RecordingMode) => Promise<void>;
  stopRecording: () => Promise<string>;
  pauseRecording: () => void;
  resumeRecording: () => void;
}

export const useRecordingStore = create<RecordingStore>((set, get) => ({
  isRecording: false,
  isPaused: false,
  recordingMode: null,
  duration: 0,
  countdown: null,
  mediaRecorder: null,
  chunks: [],

  startCountdown: (mode) => {
    set({ recordingMode: mode, countdown: 3 });

    const countdownInterval = setInterval(() => {
      const { countdown } = get();
      if (countdown === null) {
        clearInterval(countdownInterval);
        return;
      }

      if (countdown > 1) {
        set({ countdown: countdown - 1 });
      } else {
        clearInterval(countdownInterval);
        set({ countdown: null });
        get().startRecording(mode);
      }
    }, 1000);
  },

  cancelCountdown: () => {
    set({ countdown: null, recordingMode: null });
  },

  startRecording: async (mode) => {
    try {
      let stream: MediaStream;

      if (mode === 'screen') {
        stream = await navigator.mediaDevices.getDisplayMedia({
          video: { mediaSource: 'screen' as any },
          audio: true,
        });
      } else if (mode === 'webcam') {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 1280, height: 720 },
          audio: true,
        });
      } else {
        // PiP mode: composite screen + webcam
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: { mediaSource: 'screen' as any },
          audio: true,
        });
        const webcamStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 360 },
          audio: false,
        });

        // TODO: Implement canvas compositing (Task 3)
        stream = screenStream; // Placeholder
      }

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 5000000,
      });

      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.start();

      set({
        isRecording: true,
        isPaused: false,
        mediaRecorder,
        chunks,
        duration: 0,
      });

      // Update duration every second
      const durationInterval = setInterval(() => {
        if (!get().isRecording) {
          clearInterval(durationInterval);
          return;
        }
        set((state) => ({ duration: state.duration + 1 }));
      }, 1000);

    } catch (error) {
      console.error('Failed to start recording:', error);
      throw error;
    }
  },

  stopRecording: async () => {
    return new Promise((resolve, reject) => {
      const { mediaRecorder, chunks } = get();

      if (!mediaRecorder) {
        reject(new Error('No active recording'));
        return;
      }

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'video/webm' });

        // Save to file via IPC
        const arrayBuffer = await blob.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        try {
          const filePath = await window.electron.invoke('save-recording', {
            buffer,
            filename: `recording-${Date.now()}.webm`,
          });

          set({
            isRecording: false,
            mediaRecorder: null,
            chunks: [],
            duration: 0,
          });

          resolve(filePath);
        } catch (error) {
          reject(error);
        }
      };

      mediaRecorder.stop();

      // Stop all tracks
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
    });
  },

  pauseRecording: () => {
    const { mediaRecorder } = get();
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.pause();
      set({ isPaused: true });
    }
  },

  resumeRecording: () => {
    const { mediaRecorder } = get();
    if (mediaRecorder && mediaRecorder.state === 'paused') {
      mediaRecorder.resume();
      set({ isPaused: false });
    }
  },
}));
```

---

### **Task 2: Recording Controls Component**
**Time:** 1-1.5 hours
**Reference:** UX Enhancements Section 4.A (Recording Countdown)

#### Subtask 2.1: Create RecordingControls Component
- [ ] Create `src/components/Recording/RecordingControls.tsx`
- [ ] Create `src/components/Recording/RecordingControls.module.css`
- [ ] Add record button (red, circular, large)
- [ ] Add mode selector: Screen / Webcam / PiP
- [ ] Add stop button (shown when recording)
- [ ] **Styling:** Use `var(--color-error)` for record button
- [ ] **Styling:** Pulsing animation during recording

**Implementation:**
```typescript
// src/components/Recording/RecordingControls.tsx
import { useState } from 'react';
import { useRecordingStore } from '@/stores/recordingStore';
import styles from './RecordingControls.module.css';

type RecordingMode = 'screen' | 'webcam' | 'pip';

export function RecordingControls() {
  const [selectedMode, setSelectedMode] = useState<RecordingMode>('screen');
  const { isRecording, countdown } = useRecordingStore();
  const { startCountdown, stopRecording, cancelCountdown } = useRecordingStore();

  const handleStartRecording = () => {
    startCountdown(selectedMode);
  };

  const handleStopRecording = async () => {
    const filePath = await stopRecording();
    // Show toast with quick actions (Task 5)
    console.log('Recording saved to:', filePath);
  };

  return (
    <div className={styles.container}>
      {countdown !== null ? (
        <div className={styles.countdownOverlay}>
          <div className={styles.countdown}>{countdown}</div>
          <button onClick={cancelCountdown} className={styles.cancelButton}>
            Cancel
          </button>
        </div>
      ) : (
        <>
          {!isRecording && (
            <div className={styles.modeSelector}>
              <label>
                <input
                  type="radio"
                  value="screen"
                  checked={selectedMode === 'screen'}
                  onChange={(e) => setSelectedMode(e.target.value as RecordingMode)}
                />
                Screen
              </label>
              <label>
                <input
                  type="radio"
                  value="webcam"
                  checked={selectedMode === 'webcam'}
                  onChange={(e) => setSelectedMode(e.target.value as RecordingMode)}
                />
                Webcam
              </label>
              <label>
                <input
                  type="radio"
                  value="pip"
                  checked={selectedMode === 'pip'}
                  onChange={(e) => setSelectedMode(e.target.value as RecordingMode)}
                />
                Screen + Webcam
              </label>
            </div>
          )}

          <button
            onClick={isRecording ? handleStopRecording : handleStartRecording}
            className={`${styles.recordButton} ${isRecording ? styles.recording : ''}`}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          >
            {isRecording ? '⏹' : '⏺'}
          </button>
        </>
      )}
    </div>
  );
}
```

```css
/* src/components/Recording/RecordingControls.module.css */
.container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  align-items: center;
  padding: var(--spacing-lg);
}

.modeSelector {
  display: flex;
  gap: var(--spacing-md);
}

.modeSelector label {
  display: flex;
  gap: var(--spacing-xs);
  align-items: center;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  cursor: pointer;
}

.recordButton {
  width: 64px;
  height: 64px;
  background-color: var(--color-error);
  border: var(--border-width-thick) solid var(--color-error-dark);
  border-radius: var(--radius-full);
  color: var(--color-text-inverse);
  font-size: var(--font-size-2xl);
  cursor: pointer;
  transition: transform var(--transition-fast) var(--easing-default);
}

.recordButton:hover {
  transform: scale(1.05);
}

.recordButton.recording {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    box-shadow: 0 0 0 0 var(--color-error);
  }
  50% {
    opacity: 0.8;
    box-shadow: 0 0 0 10px transparent;
  }
}

.countdownOverlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: var(--color-overlay-darker);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-lg);
  z-index: var(--z-index-modal);
}

.countdown {
  font-size: 120px;
  font-weight: var(--font-weight-bold);
  color: var(--color-error);
  animation: countdownFade 1s ease-in-out;
}

@keyframes countdownFade {
  0% {
    opacity: 0;
    transform: scale(0.5);
  }
  50% {
    opacity: 1;
    transform: scale(1.2);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.cancelButton {
  padding: var(--spacing-sm) var(--spacing-lg);
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-primary);
  font-size: var(--font-size-md);
  cursor: pointer;
}
```

#### Subtask 2.2: Add Recording Duration Display
- [ ] Show duration during recording: "Recording: 00:02:15"
- [ ] Update every second
- [ ] **Styling:** Use `var(--font-family-mono)` for duration

**Implementation:**
```typescript
// In RecordingControls.tsx
import { useRecordingStore } from '@/stores/recordingStore';

const { duration } = useRecordingStore();

const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// In JSX
{isRecording && (
  <div className={styles.durationDisplay}>
    Recording: {formatDuration(duration)}
  </div>
)}
```

```css
.durationDisplay {
  font-family: var(--font-family-mono);
  font-size: var(--font-size-lg);
  color: var(--color-error);
  font-weight: var(--font-weight-semibold);
}
```

---

### **Task 3: Picture-in-Picture Canvas Compositing**
**Time:** 2 hours
**Reference:** Diagram #4 (Screen + Webcam PiP)

#### Subtask 3.1: Create Canvas Compositor Utility
- [ ] Create `src/utils/canvasCompositor.ts`
- [ ] Implement function to composite screen + webcam streams
- [ ] Render webcam in bottom-right corner (320x180)
- [ ] Add rounded corners and border to webcam overlay
- [ ] **Styling:** N/A (canvas rendering, uses theme colors from JS)

**Implementation:**
```typescript
// src/utils/canvasCompositor.ts
import { COLORS } from '@/constants/theme';

interface CompositeOptions {
  screenStream: MediaStream;
  webcamStream: MediaStream;
  webcamPosition?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  webcamSize?: { width: number; height: number };
}

export function compositeStreams(options: CompositeOptions): MediaStream {
  const {
    screenStream,
    webcamStream,
    webcamPosition = 'bottom-right',
    webcamSize = { width: 320, height: 180 },
  } = options;

  // Create canvas
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  // Create video elements
  const screenVideo = document.createElement('video');
  screenVideo.srcObject = screenStream;
  screenVideo.play();

  const webcamVideo = document.createElement('video');
  webcamVideo.srcObject = webcamStream;
  webcamVideo.play();

  // Calculate webcam position
  const padding = 20;
  const webcamX =
    webcamPosition.includes('right')
      ? canvas.width - webcamSize.width - padding
      : padding;
  const webcamY =
    webcamPosition.includes('bottom')
      ? canvas.height - webcamSize.height - padding
      : padding;

  // Render loop
  const render = () => {
    // Draw screen (full canvas)
    ctx.drawImage(screenVideo, 0, 0, canvas.width, canvas.height);

    // Draw webcam overlay with rounded corners
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(webcamX, webcamY, webcamSize.width, webcamSize.height, 8);
    ctx.clip();
    ctx.drawImage(webcamVideo, webcamX, webcamY, webcamSize.width, webcamSize.height);
    ctx.restore();

    // Draw border around webcam
    ctx.strokeStyle = COLORS.primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(webcamX, webcamY, webcamSize.width, webcamSize.height, 8);
    ctx.stroke();

    requestAnimationFrame(render);
  };

  render();

  // Capture stream from canvas
  const compositeStream = canvas.captureStream(30); // 30 fps

  // Add audio from screen stream
  const audioTrack = screenStream.getAudioTracks()[0];
  if (audioTrack) {
    compositeStream.addTrack(audioTrack);
  }

  return compositeStream;
}
```

#### Subtask 3.2: Integrate Compositor in Recording Store
- [ ] Update `startRecording` to use `compositeStreams` for PiP mode
- [ ] Test: Record with PiP mode, verify webcam appears in corner

**Implementation:**
```typescript
// In recordingStore.ts
import { compositeStreams } from '@/utils/canvasCompositor';

// In startRecording action, for 'pip' mode:
if (mode === 'pip') {
  const screenStream = await navigator.mediaDevices.getDisplayMedia({
    video: { mediaSource: 'screen' as any },
    audio: true,
  });
  const webcamStream = await navigator.mediaDevices.getUserMedia({
    video: { width: 640, height: 360 },
    audio: false,
  });

  stream = compositeStreams({
    screenStream,
    webcamStream,
    webcamPosition: 'bottom-right',
  });
}
```

---

### **Task 4: System Tray Indicator (Electron Main Process)**
**Time:** 1 hour
**Reference:** UX Enhancements Section 4.B

#### Subtask 4.1: Add Tray Icon During Recording
- [ ] Create `electron/tray.js` for tray management
- [ ] Add red dot icon for recording state
- [ ] Update tray icon when recording starts/stops
- [ ] Add tray menu: "Stop Recording (Cmd/Ctrl+Shift+R)"
- [ ] **Styling:** N/A (Electron tray, not CSS)

**Implementation:**
```javascript
// electron/tray.js
const { Tray, Menu, nativeImage } = require('electron');
const path = require('path');

let tray = null;

function createTray(mainWindow) {
  // Create tray icon (red dot)
  const icon = nativeImage.createFromPath(
    path.join(__dirname, '../assets/tray-recording.png')
  );

  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Stop Recording',
      accelerator: 'CmdOrCtrl+Shift+R',
      click: () => {
        mainWindow.webContents.send('stop-recording');
      },
    },
    {
      label: 'Show ClipForge',
      click: () => {
        mainWindow.show();
      },
    },
  ]);

  tray.setToolTip('ClipForge - Recording in progress');
  tray.setContextMenu(contextMenu);

  return tray;
}

function removeTray() {
  if (tray) {
    tray.destroy();
    tray = null;
  }
}

module.exports = { createTray, removeTray };
```

#### Subtask 4.2: Show/Hide Tray on Recording Start/Stop
- [ ] Update `electron/main.js` to listen for recording state changes
- [ ] Create tray when recording starts
- [ ] Destroy tray when recording stops

**Implementation:**
```javascript
// In electron/main.js
const { createTray, removeTray } = require('./tray');

ipcMain.on('recording-started', () => {
  createTray(mainWindow);
});

ipcMain.on('recording-stopped', () => {
  removeTray();
});
```

#### Subtask 4.3: Add Global Hotkey to Stop Recording
- [ ] Register `Cmd/Ctrl+Shift+R` global shortcut
- [ ] Send IPC message to stop recording when triggered

**Implementation:**
```javascript
// In electron/main.js
const { globalShortcut } = require('electron');

app.on('ready', () => {
  globalShortcut.register('CommandOrControl+Shift+R', () => {
    mainWindow.webContents.send('stop-recording');
  });
});

// Clean up on quit
app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});
```

---

### **Task 5: Post-Recording Quick Actions**
**Time:** 30 minutes
**Reference:** UX Enhancements Section 4.C

#### Subtask 5.1: Create Toast Component
- [ ] Create `src/components/UI/Toast.tsx`
- [ ] Create `src/components/UI/Toast.module.css`
- [ ] Support action buttons in toast
- [ ] Auto-dismiss after 10 seconds
- [ ] **Styling:** Use `var(--color-success)` for toast background

**Implementation:**
```typescript
// src/components/UI/Toast.tsx
import { useEffect } from 'react';
import styles from './Toast.module.css';

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastProps {
  message: string;
  actions?: ToastAction[];
  onClose: () => void;
  duration?: number;
}

export function Toast({ message, actions, onClose, duration = 10000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className={styles.toast}>
      <p className={styles.message}>{message}</p>
      {actions && (
        <div className={styles.actions}>
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={() => {
                action.onClick();
                onClose();
              }}
              className={styles.actionButton}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
      <button onClick={onClose} className={styles.closeButton}>
        ✕
      </button>
    </div>
  );
}
```

```css
/* src/components/UI/Toast.module.css */
.toast {
  position: fixed;
  bottom: var(--spacing-lg);
  right: var(--spacing-lg);
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-success);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-lg);
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
  z-index: var(--z-index-toast);
  min-width: 400px;
  animation: slideIn 0.3s var(--easing-default);
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.message {
  flex: 1;
  font-size: var(--font-size-md);
  color: var(--color-text-primary);
  margin: 0;
}

.actions {
  display: flex;
  gap: var(--spacing-sm);
}

.actionButton {
  padding: var(--spacing-xs) var(--spacing-sm);
  background-color: var(--color-primary);
  border: none;
  border-radius: var(--radius-sm);
  color: var(--color-text-inverse);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: background-color var(--transition-fast) var(--easing-default);
}

.actionButton:hover {
  background-color: var(--color-primary-hover);
}

.closeButton {
  background: none;
  border: none;
  color: var(--color-text-tertiary);
  font-size: var(--font-size-lg);
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
}
```

#### Subtask 5.2: Show Toast After Recording Stops
- [ ] Update `handleStopRecording` to show toast with quick actions
- [ ] Actions: "Add to Timeline", "Show in Finder", "Discard"
- [ ] Implement "Add to Timeline" action (add to media library + timeline)

**Implementation:**
```typescript
// In RecordingControls.tsx
import { useState } from 'react';
import { Toast } from '@/components/UI/Toast';
import { useMediaLibraryStore } from '@/stores/mediaLibraryStore'; // From PR6
import { useTimelineStore } from '@/stores/timelineStore';

const [toastVisible, setToastVisible] = useState(false);
const [recordedFilePath, setRecordedFilePath] = useState<string | null>(null);

const handleStopRecording = async () => {
  const filePath = await stopRecording();
  setRecordedFilePath(filePath);
  setToastVisible(true);
};

const handleAddToTimeline = async () => {
  if (!recordedFilePath) return;

  // Add to media library (PR6)
  const mediaId = await useMediaLibraryStore.getState().importMedia(recordedFilePath);

  // Add to timeline (PR2)
  const { clips, duration } = useTimelineStore.getState().history.present;
  const startTime = clips.length > 0 ? Math.max(...clips.map(c => c.startTime + c.duration)) : 0;

  useTimelineStore.getState().addClip({
    id: `clip-${Date.now()}`,
    mediaId,
    trackId: 'main',
    startTime,
    duration: 10, // Get actual duration from media metadata
    trimStart: 0,
    trimEnd: 0,
  });

  setToastVisible(false);
};

const handleShowInFinder = async () => {
  if (!recordedFilePath) return;
  await window.electron.invoke('show-in-finder', recordedFilePath);
  setToastVisible(false);
};

// In JSX
{toastVisible && (
  <Toast
    message="Recording saved!"
    actions={[
      { label: 'Add to Timeline', onClick: handleAddToTimeline },
      { label: 'Show in Finder', onClick: handleShowInFinder },
    ]}
    onClose={() => setToastVisible(false)}
  />
)}
```

---

### **Task 6: IPC Handlers for Recording**
**Time:** 30 minutes
**Reference:** PR1 IPC Handler Pattern

#### Subtask 6.1: Add IPC Handlers in Main Process
- [ ] Create `electron/ipc-handlers/recording.js`
- [ ] Implement `save-recording` handler (save blob to file)
- [ ] Implement `show-in-finder` handler (reveal file in Finder/Explorer)
- [ ] Register handlers in `electron/main.js`

**Implementation:**
```javascript
// electron/ipc-handlers/recording.js
const { ipcMain, shell, dialog } = require('electron');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

function registerRecordingHandlers() {
  ipcMain.handle('save-recording', async (event, { buffer, filename }) => {
    try {
      // Save to user's Videos folder
      const videosPath = path.join(os.homedir(), 'Videos', 'ClipForge');
      await fs.mkdir(videosPath, { recursive: true });

      const filePath = path.join(videosPath, filename);
      await fs.writeFile(filePath, buffer);

      return filePath;
    } catch (error) {
      console.error('Failed to save recording:', error);
      throw error;
    }
  });

  ipcMain.handle('show-in-finder', async (event, filePath) => {
    shell.showItemInFolder(filePath);
  });
}

module.exports = { registerRecordingHandlers };
```

```javascript
// In electron/main.js
const { registerRecordingHandlers } = require('./ipc-handlers/recording');

app.on('ready', () => {
  // ... existing code
  registerRecordingHandlers();
});
```

---

## 🧪 Testing & Verification

### **Task 7: Run Tests**
**Time:** 20 minutes

- [ ] Run component tests: `npm test -- src/components/Recording`
  - [ ] Verify: All recording component tests passing
- [ ] Run store tests: `npm test -- src/stores/recordingStore`
  - [ ] Verify: Recording store tests passing
- [ ] Run all tests: `npm test`
  - [ ] **Expected Total:** All tests passing (no regressions)

### **Task 8: TypeScript Validation**
**Time:** 5 minutes

- [ ] Run TypeScript compiler: `npx tsc --noEmit`
- [ ] Verify: 0 errors

### **Task 9: Theme Validation**
**Time:** 10 minutes

- [ ] Verify NO hardcoded colors in recording components
  - [ ] Run: `grep -r "#[0-9A-Fa-f]\{6\}" src/components/Recording`
  - [ ] **Expected:** No matches
- [ ] Visual check: Recording UI matches design system
  - [ ] Record button is red (`--color-error`)
  - [ ] Countdown is large and red
  - [ ] Toast uses success color (`--color-success`)

### **Task 10: Manual Testing**
**Time:** 45 minutes

**Screen Recording:**
- [ ] Click record → Verify countdown 3-2-1 appears
- [ ] Wait for countdown → Verify recording starts
- [ ] During recording → Verify pulsing red button
- [ ] During recording → Verify duration updates every second
- [ ] Click stop → Verify recording saves to file
- [ ] After stop → Verify toast appears with quick actions

**Webcam Recording:**
- [ ] Select Webcam mode → Record
- [ ] Verify webcam permissions requested
- [ ] Verify webcam video recorded

**Picture-in-Picture:**
- [ ] Select Screen + Webcam mode → Record
- [ ] Verify screen + webcam both captured
- [ ] Verify webcam appears in bottom-right corner with border
- [ ] Play back recording → Verify PiP looks correct

**Countdown:**
- [ ] Start recording → Click Cancel during countdown
- [ ] Verify recording doesn't start
- [ ] Verify countdown disappears

**System Tray:**
- [ ] Start recording → Verify red dot appears in tray/menu bar
- [ ] Click tray icon → Verify context menu shows "Stop Recording"
- [ ] Press Cmd/Ctrl+Shift+R → Verify recording stops
- [ ] Stop recording → Verify tray icon disappears

**Quick Actions:**
- [ ] Stop recording → Click "Add to Timeline" in toast
- [ ] Verify clip added to timeline
- [ ] Stop recording → Click "Show in Finder" in toast
- [ ] Verify Finder/Explorer opens to recording file

---

## 📦 Deliverables Summary

**Files Created (18):**
```
✅ src/stores/recordingStore.ts
✅ src/components/Recording/RecordingControls.tsx
✅ src/components/Recording/RecordingControls.module.css
✅ src/components/UI/Toast.tsx
✅ src/components/UI/Toast.module.css
✅ src/utils/canvasCompositor.ts
✅ electron/tray.js
✅ electron/ipc-handlers/recording.js
✅ assets/tray-recording.png (red dot icon)
✅ src/__tests__/stores/recordingStore.test.ts
✅ src/__tests__/components/Recording/RecordingControls.test.tsx
✅ src/__tests__/components/UI/Toast.test.tsx
✅ src/__tests__/utils/canvasCompositor.test.ts
```

**Files Modified (3):**
```
✅ electron/main.js (register recording IPC handlers, tray, global shortcuts)
✅ electron/preload.js (expose recording IPC channels)
✅ src/App.tsx (add RecordingControls component)
```

---

## ✅ Success Criteria Checklist

- [ ] All tests passing (recording store + components)
- [ ] TypeScript: 0 errors
- [ ] **Theme compliance: All components use design tokens**
- [ ] **NO hardcoded colors, spacing, or font sizes**
- [ ] Screen recording works (permission requested, video saved)
- [ ] Webcam recording works
- [ ] Picture-in-picture works (webcam in corner with border)
- [ ] Countdown shows 3-2-1 before recording
- [ ] Cancel countdown prevents recording
- [ ] System tray indicator appears during recording
- [ ] Global shortcut Cmd/Ctrl+Shift+R stops recording
- [ ] Toast with quick actions appears after recording
- [ ] "Add to Timeline" action works
- [ ] "Show in Finder" action works
- [ ] No console errors or warnings

---

## 💾 Git Commit

**When ready to commit:**

```bash
git add .
git commit -m "feat(recording): implement screen/webcam recording with countdown and tray indicator

- MediaRecorder API for screen and webcam capture
- Picture-in-picture mode with canvas compositing
- Recording countdown (3-2-1) with cancel option
- System tray indicator during recording (red dot)
- Global shortcut (Cmd/Ctrl+Shift+R) to stop recording
- Post-recording toast with quick actions (Add to Timeline, Show in Finder)
- Duration display during recording
- Pulsing animation on record button
- All styling uses centralized design system tokens
- Tests: All passing

Closes #4"
```

---

## 🔗 Integration Context

**What this PR builds on (from previous PRs):**
- PR1: IPC handler pattern → Reused for save-recording, show-in-finder
- PR1: Keyboard shortcuts → Extended with global shortcut for stop recording
- PR2: Timeline store → Recordings can be added to timeline via quick actions
- PR3: VideoPlayer → Preview recordings before adding to timeline

**What this PR enables (for future PRs):**
- PR6 (Media Library): Recordings appear in media library after saving
- Users can record → review → add to timeline → edit → export (full workflow)

---

## 📚 Next Steps

After PR #4 is complete and merged:

**Move to PR #5: Export**
- File: `docs/tasks/pr5_export.md`
- FFmpeg-based export with platform-specific presets
- Export progress with detailed feedback
- Export queue for batch processing
- Estimated time: 4-5 hours
