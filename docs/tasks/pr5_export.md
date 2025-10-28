# PR #5: Export - Task Breakdown

**Estimated Time:** 4-5 hours
**Dependencies:** PR1 (Foundation), PR2 (Timeline), PR3 (Playback)

---

## 📚 Pre-Implementation: Context Review

**Total Read Time:** 12 minutes (~1000 tokens)

Read these sections in order:

### 1. Product Requirements
**File:** `docs/prd/features/export.md`
- **Section 2: Core Requirements**
  - FFmpeg-based video export
  - Composite multiple video tracks
  - Export to MP4, WebM, MOV
  - Hardware acceleration (VideoToolbox on macOS, NVENC on Windows)
- **Section 3: User Stories**
  - US-EX-001: Export timeline to video file
  - US-EX-002: Choose format and quality presets
  - US-EX-003: Monitor export progress
- **Section 4.2: FFmpeg Command Generation**
  - Generate FFmpeg command from timeline state
  - Handle multi-track composition
  - Apply filters (overlays, transitions)

### 2. UX Enhancements
**File:** `docs/prd/UX-ENHANCEMENTS.md`
- **Section 5.A: Smart Export Presets** (2 hours)
  - YouTube: 1080p, H.264, 8 Mbps
  - Instagram Feed: 1080x1080, square
  - Instagram Story: 1080x1920, vertical
  - TikTok: 1080x1920, max 60s
  - Twitter: 720p, max 2:20
- **Section 5.C: Detailed Progress Feedback** (1 hour)
  - Current frame render preview
  - FPS indicator: "Encoding at 45fps"
  - Time remaining
  - Hardware status: "Using VideoToolbox acceleration"

### 3. Architecture Diagrams
**File:** `docs/diagrams/features/export.md`
- **Diagram #1: Export Feature Architecture**
  - Shows: Timeline → FFmpeg Command Generator → FFmpeg Process → Output File
  - Key insight: Renderer process sends timeline state to Main process for FFmpeg execution
- **Diagram #11: Export Dialog UI Layout**
  - Shows: Preset selector, quality settings, progress bar
  - Key insight: Real-time validation (file size estimate, duration check)

### 4. Design System (Required for all UI work)
**File:** `docs/prd/technical/design-system.md`
- **Section 2.6: Export Dialog Patterns**
  - Modal dialog with preset cards
  - Progress bar with percentage
  - Export settings form

### 5. Code Patterns from Previous PRs
**Reference:** Code from PR1
- **IPC Handlers (PR1):**
  ```typescript
  // Reuse pattern for export-video handler
  ipcMain.handle('export-video', async (event, data) => { ... });
  ```

---

## 🏗️ Key Architecture References

**Export State (from Export PRD Section 4.1):**
```typescript
interface ExportStore {
  isExporting: boolean;
  progress: number; // 0-100
  currentFrame: number;
  totalFrames: number;
  fps: number;
  timeRemaining: number; // seconds
  hardwareAcceleration: string | null; // 'VideoToolbox', 'NVENC', null
  outputPath: string | null;

  startExport: (options: ExportOptions) => Promise<void>;
  cancelExport: () => void;
}

interface ExportOptions {
  preset: 'youtube' | 'instagram-feed' | 'instagram-story' | 'tiktok' | 'twitter' | 'custom';
  format: 'mp4' | 'webm' | 'mov';
  resolution: { width: number; height: number };
  bitrate: string; // e.g., '8M'
  codec: 'libx264' | 'libvpx-vp9' | 'libx265';
  outputPath: string;
}
```

**FFmpeg Command Generation (from Diagram #1):**
```typescript
// Timeline with 2 clips on main track, 1 on overlay
const timeline = {
  clips: [
    { mediaId: 'video1.mp4', trackId: 'main', startTime: 0, duration: 10 },
    { mediaId: 'video2.mp4', trackId: 'main', startTime: 10, duration: 5 },
    { mediaId: 'webcam.mp4', trackId: 'overlay', startTime: 0, duration: 15 },
  ],
};

// Generated FFmpeg command
ffmpeg -i video1.mp4 -i video2.mp4 -i webcam.mp4 \
  -filter_complex " \
    [0:v]trim=0:10,setpts=PTS-STARTPTS[v0]; \
    [1:v]trim=0:5,setpts=PTS-STARTPTS[v1]; \
    [v0][v1]concat=n=2:v=1:a=0[main]; \
    [2:v]scale=320:180[overlay]; \
    [main][overlay]overlay=W-w-20:H-h-20[out] \
  " \
  -map "[out]" -c:v libx264 -preset fast -b:v 8M output.mp4
```

**Export Presets (from UX Enhancements Section 5.A):**
```typescript
const EXPORT_PRESETS = {
  youtube: {
    name: 'YouTube (1080p)',
    width: 1920,
    height: 1080,
    bitrate: '8M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: null,
  },
  'instagram-feed': {
    name: 'Instagram Feed (Square)',
    width: 1080,
    height: 1080,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 60,
  },
  'instagram-story': {
    name: 'Instagram Story (Vertical)',
    width: 1080,
    height: 1920,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 15,
  },
  tiktok: {
    name: 'TikTok (Vertical)',
    width: 1080,
    height: 1920,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 60,
  },
  twitter: {
    name: 'Twitter',
    width: 1280,
    height: 720,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 140, // 2:20
  },
};
```

---

## 🎨 Theming & Styling Standards

**CRITICAL:** All new components must use the centralized design system.

### Before Writing CSS:

1. **Read:** `docs/prd/technical/design-system.md`
   - Section: Design Tokens
   - Section 2.6: Export Dialog Patterns

2. **Export Dialog Styling:**
   ```css
   /* ExportDialog.module.css */
   .dialog {
     background-color: var(--color-surface);
     border-radius: var(--radius-lg);
     padding: var(--spacing-lg);
     max-width: 600px;
   }

   .presetCard {
     background-color: var(--color-surface-secondary);
     border: var(--border-width-thin) solid var(--color-border);
     border-radius: var(--radius-md);
     padding: var(--spacing-md);
     cursor: pointer;
   }

   .presetCard.selected {
     border-color: var(--color-primary);
     background-color: var(--color-primary-subtle);
   }

   .progressBar {
     height: 24px;
     background-color: var(--color-surface-secondary);
     border-radius: var(--radius-full);
     overflow: hidden;
   }

   .progressFill {
     height: 100%;
     background-color: var(--color-primary);
     transition: width var(--transition-slow) var(--easing-default);
   }
   ```

### Styling Checklist:

- [ ] ✅ NO hardcoded colors (use `var(--color-*)`)
- [ ] ✅ NO magic number spacing (use `var(--spacing-*)`)
- [ ] ✅ Selected preset = `var(--color-primary)` border
- [ ] ✅ Progress bar = `var(--color-primary)` fill

---

## 🔀 Git Branch Setup

**IMPORTANT:** Before starting any work, create a feature branch for this PR.

```bash
# Ensure you're on main and up to date
git checkout main
git pull origin main

# Create and switch to PR branch
git checkout -b pr5-export

# Verify you're on the correct branch
git branch
# Should show: * pr5-export
```

**Why use feature branches?**
- ✅ Isolates work in progress from main branch
- ✅ Allows code review via pull request before merging
- ✅ Easy to abandon or restart if needed
- ✅ Keeps main branch stable and deployable
- ✅ Enables parallel work on multiple PRs

---

## ✅ Task Breakdown

### **Task 1: Export State Management**
**Time:** 30 minutes
**Reference:** Export PRD Section 4.1

#### Subtask 1.1: Create Export Store
- [ ] Create `src/stores/exportStore.ts`
- [ ] Define `ExportStore` interface (isExporting, progress, currentFrame, fps, etc.)
- [ ] Define `ExportOptions` interface (preset, format, resolution, bitrate, codec)
- [ ] Implement actions: startExport, cancelExport, updateProgress
- [ ] **Styling:** N/A (state management only)

**Implementation:**
```typescript
// src/stores/exportStore.ts
import { create } from 'zustand';

type ExportPreset = 'youtube' | 'instagram-feed' | 'instagram-story' | 'tiktok' | 'twitter' | 'custom';

interface ExportOptions {
  preset: ExportPreset;
  format: 'mp4' | 'webm' | 'mov';
  resolution: { width: number; height: number };
  bitrate: string;
  codec: 'libx264' | 'libvpx-vp9' | 'libx265';
  outputPath: string;
}

interface ExportProgress {
  percent: number;
  currentFrame: number;
  totalFrames: number;
  fps: number;
  timeRemaining: number;
  currentPass: number;
  totalPasses: number;
}

interface ExportStore {
  isExporting: boolean;
  progress: ExportProgress | null;
  hardwareAcceleration: string | null;
  error: string | null;

  startExport: (options: ExportOptions) => Promise<void>;
  cancelExport: () => void;
  updateProgress: (progress: ExportProgress) => void;
  setError: (error: string) => void;
}

export const useExportStore = create<ExportStore>((set, get) => ({
  isExporting: false,
  progress: null,
  hardwareAcceleration: null,
  error: null,

  startExport: async (options) => {
    set({ isExporting: true, progress: null, error: null });

    try {
      // Get timeline state
      const { clips, duration } = useTimelineStore.getState().history.present;

      // Send to main process via IPC
      await window.electron.invoke('export-video', {
        clips,
        duration,
        options,
      });

      set({ isExporting: false, progress: null });
    } catch (error: any) {
      set({
        isExporting: false,
        error: error.message || 'Export failed',
      });
    }
  },

  cancelExport: () => {
    window.electron.invoke('cancel-export');
    set({ isExporting: false, progress: null });
  },

  updateProgress: (progress) => {
    set({ progress });
  },

  setError: (error) => {
    set({ error, isExporting: false });
  },
}));

// Listen for progress updates from main process
window.electron.on('export-progress', (progress: ExportProgress) => {
  useExportStore.getState().updateProgress(progress);
});

window.electron.on('export-error', (error: string) => {
  useExportStore.getState().setError(error);
});

window.electron.on('export-complete', () => {
  useExportStore.getState().set({ isExporting: false, progress: null });
});
```

---

### **Task 2: Export Presets**
**Time:** 1 hour
**Reference:** UX Enhancements Section 5.A

#### Subtask 2.1: Define Export Presets
- [ ] Create `src/constants/exportPresets.ts`
- [ ] Define presets for YouTube, Instagram Feed/Story, TikTok, Twitter
- [ ] Include validation rules (max duration, aspect ratio)

**Implementation:**
```typescript
// src/constants/exportPresets.ts
export interface ExportPresetConfig {
  name: string;
  description: string;
  width: number;
  height: number;
  bitrate: string;
  codec: 'libx264' | 'libvpx-vp9' | 'libx265';
  format: 'mp4' | 'webm' | 'mov';
  maxDuration?: number; // seconds
  aspectRatio: string;
}

export const EXPORT_PRESETS: Record<string, ExportPresetConfig> = {
  youtube: {
    name: 'YouTube (1080p)',
    description: 'Optimized for YouTube uploads',
    width: 1920,
    height: 1080,
    bitrate: '8M',
    codec: 'libx264',
    format: 'mp4',
    aspectRatio: '16:9',
  },
  'instagram-feed': {
    name: 'Instagram Feed',
    description: 'Square video for Instagram feed',
    width: 1080,
    height: 1080,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 60,
    aspectRatio: '1:1',
  },
  'instagram-story': {
    name: 'Instagram Story',
    description: 'Vertical video for Instagram Stories',
    width: 1080,
    height: 1920,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 15,
    aspectRatio: '9:16',
  },
  tiktok: {
    name: 'TikTok',
    description: 'Vertical video for TikTok',
    width: 1080,
    height: 1920,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 60,
    aspectRatio: '9:16',
  },
  twitter: {
    name: 'Twitter',
    description: 'Optimized for Twitter (max 2:20)',
    width: 1280,
    height: 720,
    bitrate: '5M',
    codec: 'libx264',
    format: 'mp4',
    maxDuration: 140,
    aspectRatio: '16:9',
  },
  custom: {
    name: 'Custom',
    description: 'Custom export settings',
    width: 1920,
    height: 1080,
    bitrate: '8M',
    codec: 'libx264',
    format: 'mp4',
    aspectRatio: 'Custom',
  },
};
```

#### Subtask 2.2: Add Preset Validation
- [ ] Validate timeline duration against preset maxDuration
- [ ] Show warning if duration exceeds limit
- [ ] Estimate file size based on bitrate and duration

**Implementation:**
```typescript
// src/utils/exportValidation.ts
import { EXPORT_PRESETS, ExportPresetConfig } from '@/constants/exportPresets';

export function validateExport(
  preset: ExportPresetConfig,
  duration: number
): { valid: boolean; warnings: string[] } {
  const warnings: string[] = [];

  if (preset.maxDuration && duration > preset.maxDuration) {
    warnings.push(
      `Duration ${Math.round(duration)}s exceeds ${preset.name} limit of ${preset.maxDuration}s`
    );
  }

  return {
    valid: warnings.length === 0,
    warnings,
  };
}

export function estimateFileSize(bitrate: string, duration: number): string {
  const bitrateNum = parseInt(bitrate.replace('M', '')) * 1000000; // Convert to bps
  const fileSizeBytes = (bitrateNum / 8) * duration;
  const fileSizeMB = fileSizeBytes / (1024 * 1024);

  if (fileSizeMB > 1024) {
    return `~${(fileSizeMB / 1024).toFixed(1)} GB`;
  }
  return `~${fileSizeMB.toFixed(0)} MB`;
}

export function estimateExportTime(duration: number, fps: number = 30): string {
  // Rough estimate: 1 second of video takes ~2 seconds to encode
  const encodingFactor = 2;
  const estimatedSeconds = duration * encodingFactor;

  const minutes = Math.floor(estimatedSeconds / 60);
  const seconds = Math.floor(estimatedSeconds % 60);

  if (minutes > 0) {
    return `~${minutes}m ${seconds}s`;
  }
  return `~${seconds}s`;
}
```

---

### **Task 3: Export Dialog Component**
**Time:** 1.5 hours
**Reference:** Diagram #11 (Export Dialog UI Layout)

#### Subtask 3.1: Create ExportDialog Component
- [ ] Create `src/components/Export/ExportDialog.tsx`
- [ ] Create `src/components/Export/ExportDialog.module.css`
- [ ] Display preset cards (grid layout)
- [ ] Show selected preset details
- [ ] Show validation warnings
- [ ] Show file size estimate
- [ ] **Styling:** Use `var(--color-primary)` for selected preset border
- [ ] **Styling:** Use `var(--color-warning)` for validation warnings

**Implementation:**
```typescript
// src/components/Export/ExportDialog.tsx
import { useState } from 'react';
import { EXPORT_PRESETS } from '@/constants/exportPresets';
import { validateExport, estimateFileSize, estimateExportTime } from '@/utils/exportValidation';
import { useTimelineStore } from '@/stores/timelineStore';
import { useExportStore } from '@/stores/exportStore';
import styles from './ExportDialog.module.css';

interface ExportDialogProps {
  onClose: () => void;
}

export function ExportDialog({ onClose }: ExportDialogProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>('youtube');
  const [outputPath, setOutputPath] = useState<string>('');

  const { duration } = useTimelineStore((state) => state.history.present);
  const startExport = useExportStore((state) => state.startExport);

  const preset = EXPORT_PRESETS[selectedPreset];
  const validation = validateExport(preset, duration);
  const fileSize = estimateFileSize(preset.bitrate, duration);
  const exportTime = estimateExportTime(duration);

  const handleSelectOutputPath = async () => {
    const path = await window.electron.invoke('save-file-dialog', {
      defaultPath: `export-${Date.now()}.${preset.format}`,
      filters: [{ name: 'Video', extensions: [preset.format] }],
    });
    if (path) {
      setOutputPath(path);
    }
  };

  const handleExport = async () => {
    if (!outputPath) {
      alert('Please select output path');
      return;
    }

    await startExport({
      preset: selectedPreset as any,
      format: preset.format,
      resolution: { width: preset.width, height: preset.height },
      bitrate: preset.bitrate,
      codec: preset.codec,
      outputPath,
    });

    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.title}>Export Video</h2>

        <div className={styles.presets}>
          {Object.entries(EXPORT_PRESETS).map(([key, preset]) => (
            <div
              key={key}
              className={`${styles.presetCard} ${
                selectedPreset === key ? styles.selected : ''
              }`}
              onClick={() => setSelectedPreset(key)}
            >
              <h3 className={styles.presetName}>{preset.name}</h3>
              <p className={styles.presetDescription}>{preset.description}</p>
              <p className={styles.presetSpecs}>
                {preset.width}x{preset.height} • {preset.bitrate} • {preset.format.toUpperCase()}
              </p>
            </div>
          ))}
        </div>

        <div className={styles.details}>
          <h3 className={styles.detailsTitle}>Export Details</h3>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Resolution:</span>
            <span className={styles.detailValue}>
              {preset.width}x{preset.height} ({preset.aspectRatio})
            </span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Estimated file size:</span>
            <span className={styles.detailValue}>{fileSize}</span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Estimated time:</span>
            <span className={styles.detailValue}>{exportTime}</span>
          </div>

          {validation.warnings.length > 0 && (
            <div className={styles.warnings}>
              {validation.warnings.map((warning, index) => (
                <p key={index} className={styles.warning}>
                  ⚠️ {warning}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className={styles.outputPath}>
          <label className={styles.label}>Output file:</label>
          <div className={styles.pathInput}>
            <input
              type="text"
              value={outputPath}
              readOnly
              placeholder="Click Browse to select..."
              className={styles.input}
            />
            <button onClick={handleSelectOutputPath} className={styles.browseButton}>
              Browse
            </button>
          </div>
        </div>

        <div className={styles.actions}>
          <button onClick={onClose} className={styles.cancelButton}>
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={!outputPath}
            className={styles.exportButton}
          >
            Export
          </button>
        </div>
      </div>
    </div>
  );
}
```

```css
/* src/components/Export/ExportDialog.module.css */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: var(--color-overlay-dark);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: var(--z-index-modal);
}

.dialog {
  background-color: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  max-width: 700px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-md);
}

.presets {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
}

.presetCard {
  background-color: var(--color-surface-secondary);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  cursor: pointer;
  transition: all var(--transition-fast) var(--easing-default);
}

.presetCard:hover {
  border-color: var(--color-primary);
}

.presetCard.selected {
  border-color: var(--color-primary);
  border-width: var(--border-width-thick);
  background-color: var(--color-primary-subtle);
}

.presetName {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-xs);
}

.presetDescription {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-xs);
}

.presetSpecs {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  font-family: var(--font-family-mono);
}

.details {
  background-color: var(--color-surface-secondary);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.detailsTitle {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-sm);
}

.detailRow {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--spacing-xs);
}

.detailLabel {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.detailValue {
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
  font-weight: var(--font-weight-medium);
}

.warnings {
  margin-top: var(--spacing-sm);
  padding: var(--spacing-sm);
  background-color: var(--color-warning-subtle);
  border-left: var(--border-width-thick) solid var(--color-warning);
  border-radius: var(--radius-sm);
}

.warning {
  font-size: var(--font-size-sm);
  color: var(--color-warning-dark);
  margin: 0;
}

.outputPath {
  margin-bottom: var(--spacing-md);
}

.label {
  display: block;
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-xs);
}

.pathInput {
  display: flex;
  gap: var(--spacing-sm);
}

.input {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-primary);
  font-size: var(--font-size-sm);
}

.browseButton {
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-primary);
  cursor: pointer;
}

.actions {
  display: flex;
  gap: var(--spacing-sm);
  justify-content: flex-end;
}

.cancelButton {
  padding: var(--spacing-sm) var(--spacing-lg);
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-primary);
  cursor: pointer;
}

.exportButton {
  padding: var(--spacing-sm) var(--spacing-lg);
  background-color: var(--color-primary);
  border: none;
  border-radius: var(--radius-sm);
  color: var(--color-text-inverse);
  cursor: pointer;
  font-weight: var(--font-weight-medium);
}

.exportButton:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

---

### **Task 4: Export Progress Component**
**Time:** 1 hour
**Reference:** UX Enhancements Section 5.C (Detailed Progress Feedback)

#### Subtask 4.1: Create ExportProgress Component
- [ ] Create `src/components/Export/ExportProgress.tsx`
- [ ] Create `src/components/Export/ExportProgress.module.css`
- [ ] Display progress bar with percentage
- [ ] Show current frame / total frames
- [ ] Show FPS indicator
- [ ] Show time remaining
- [ ] Show hardware acceleration status
- [ ] **Styling:** Use `var(--color-primary)` for progress bar fill

**Implementation:**
```typescript
// src/components/Export/ExportProgress.tsx
import { useExportStore } from '@/stores/exportStore';
import styles from './ExportProgress.module.css';

export function ExportProgress() {
  const { isExporting, progress, hardwareAcceleration } = useExportStore();

  if (!isExporting || !progress) return null;

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.progress}>
        <h2 className={styles.title}>Exporting Video...</h2>

        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        <p className={styles.percentage}>{Math.round(progress.percent)}%</p>

        <div className={styles.details}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Frame:</span>
            <span className={styles.detailValue}>
              {progress.currentFrame.toLocaleString()} / {progress.totalFrames.toLocaleString()}
            </span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Speed:</span>
            <span className={styles.detailValue}>
              {progress.fps.toFixed(1)} fps
            </span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Time remaining:</span>
            <span className={styles.detailValue}>
              {formatTime(progress.timeRemaining)}
            </span>
          </div>

          {hardwareAcceleration && (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Acceleration:</span>
              <span className={styles.detailValue}>
                ✓ {hardwareAcceleration}
              </span>
            </div>
          )}
        </div>

        <button onClick={() => useExportStore.getState().cancelExport()} className={styles.cancelButton}>
          Cancel Export
        </button>
      </div>
    </div>
  );
}
```

```css
/* src/components/Export/ExportProgress.module.css */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: var(--color-overlay-darker);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: var(--z-index-modal);
}

.progress {
  background-color: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  max-width: 500px;
  width: 90%;
}

.title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-md);
  text-align: center;
}

.progressBar {
  height: 24px;
  background-color: var(--color-surface-secondary);
  border-radius: var(--radius-full);
  overflow: hidden;
  margin-bottom: var(--spacing-sm);
}

.progressFill {
  height: 100%;
  background-color: var(--color-primary);
  transition: width var(--transition-slow) var(--easing-default);
}

.percentage {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-primary);
  text-align: center;
  margin-bottom: var(--spacing-md);
}

.details {
  background-color: var(--color-surface-secondary);
  border-radius: var(--radius-md);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-md);
}

.detailRow {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--spacing-xs);
}

.detailRow:last-child {
  margin-bottom: 0;
}

.detailLabel {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.detailValue {
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
  font-weight: var(--font-weight-medium);
  font-family: var(--font-family-mono);
}

.cancelButton {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-lg);
  background-color: var(--color-error);
  border: none;
  border-radius: var(--radius-sm);
  color: var(--color-text-inverse);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
}
```

---

### **Task 5: FFmpeg Export Handler (Electron Main Process)**
**Time:** 2 hours
**Reference:** Diagram #1 (Export Feature Architecture), Export PRD Section 4.2

#### Subtask 5.1: Install FFmpeg
- [ ] Run: `npm install fluent-ffmpeg @ffmpeg-installer/ffmpeg @types/fluent-ffmpeg`
- [ ] Create `electron/utils/ffmpeg.js` wrapper

#### Subtask 5.2: Implement FFmpeg Command Generator
- [ ] Create `electron/utils/ffmpegCommandGenerator.js`
- [ ] Generate FFmpeg command from timeline clips
- [ ] Handle multi-track composition (main + overlay)
- [ ] Apply hardware acceleration flags

**Implementation:**
```javascript
// electron/utils/ffmpegCommandGenerator.js
function generateFFmpegCommand(clips, options) {
  const { resolution, bitrate, codec, format, outputPath } = options;

  // Group clips by track
  const mainClips = clips.filter((c) => c.trackId === 'main');
  const overlayClips = clips.filter((c) => c.trackId === 'overlay');

  // Build filter_complex for main track concatenation
  let filterComplex = '';
  let inputs = [];

  // Add inputs for main track
  mainClips.forEach((clip, index) => {
    inputs.push(clip.mediaPath);
    filterComplex += `[${index}:v]trim=start=${clip.trimStart}:duration=${clip.duration},setpts=PTS-STARTPTS[v${index}]; `;
  });

  // Concatenate main clips
  if (mainClips.length > 1) {
    const inputLabels = mainClips.map((_, i) => `[v${i}]`).join('');
    filterComplex += `${inputLabels}concat=n=${mainClips.length}:v=1:a=0[main]; `;
  } else {
    filterComplex += `[v0][main]; `;
  }

  // Add overlay if exists
  if (overlayClips.length > 0) {
    const overlayIndex = mainClips.length;
    inputs.push(overlayClips[0].mediaPath);
    filterComplex += `[${overlayIndex}:v]scale=320:180[overlay]; `;
    filterComplex += `[main][overlay]overlay=W-w-20:H-h-20[out]`;
  } else {
    filterComplex += `[main]copy[out]`;
  }

  return {
    inputs,
    filterComplex,
    outputMap: '[out]',
    videoCodec: codec,
    videoBitrate: bitrate,
    resolution: `${resolution.width}x${resolution.height}`,
    format,
    outputPath,
  };
}

module.exports = { generateFFmpegCommand };
```

#### Subtask 5.3: Create Export IPC Handler
- [ ] Create `electron/ipc-handlers/export.js`
- [ ] Implement `export-video` handler
- [ ] Execute FFmpeg with generated command
- [ ] Send progress updates to renderer via IPC
- [ ] Detect hardware acceleration

**Implementation:**
```javascript
// electron/ipc-handlers/export.js
const { ipcMain } = require('electron');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const { generateFFmpegCommand } = require('../utils/ffmpegCommandGenerator');

ffmpeg.setFfmpegPath(ffmpegPath);

let currentExport = null;

function registerExportHandlers(mainWindow) {
  ipcMain.handle('export-video', async (event, { clips, duration, options }) => {
    return new Promise((resolve, reject) => {
      try {
        const command = generateFFmpegCommand(clips, options);

        const ffmpegCommand = ffmpeg();

        // Add inputs
        command.inputs.forEach((input) => {
          ffmpegCommand.input(input);
        });

        // Add filter_complex
        ffmpegCommand.complexFilter(command.filterComplex);

        // Add output options
        ffmpegCommand
          .outputOptions([
            `-map ${command.outputMap}`,
            `-c:v ${command.videoCodec}`,
            `-b:v ${command.videoBitrate}`,
            `-s ${command.resolution}`,
            `-preset fast`,
            // Hardware acceleration (macOS)
            ...(process.platform === 'darwin' ? ['-vcodec h264_videotoolbox'] : []),
          ])
          .output(command.outputPath)
          .format(command.format);

        // Progress tracking
        ffmpegCommand.on('progress', (progress) => {
          const totalFrames = duration * 30; // Assuming 30fps
          const currentFrame = Math.floor((progress.percent / 100) * totalFrames);
          const fps = progress.currentFps || 0;
          const timeRemaining = ((100 - progress.percent) / 100) * duration * 2; // Rough estimate

          mainWindow.webContents.send('export-progress', {
            percent: progress.percent,
            currentFrame,
            totalFrames,
            fps,
            timeRemaining,
            currentPass: 1,
            totalPasses: 1,
          });
        });

        // Error handling
        ffmpegCommand.on('error', (err) => {
          console.error('FFmpeg error:', err);
          mainWindow.webContents.send('export-error', err.message);
          reject(err);
        });

        // Completion
        ffmpegCommand.on('end', () => {
          mainWindow.webContents.send('export-complete');
          currentExport = null;
          resolve();
        });

        // Start export
        ffmpegCommand.run();
        currentExport = ffmpegCommand;

        // Detect hardware acceleration
        const hwAccel = process.platform === 'darwin' ? 'VideoToolbox' : null;
        mainWindow.webContents.send('hardware-acceleration', hwAccel);

      } catch (error) {
        console.error('Export failed:', error);
        reject(error);
      }
    });
  });

  ipcMain.handle('cancel-export', () => {
    if (currentExport) {
      currentExport.kill('SIGKILL');
      currentExport = null;
    }
  });
}

module.exports = { registerExportHandlers };
```

#### Subtask 5.4: Register Export Handlers
- [ ] Update `electron/main.js` to register export handlers
- [ ] Expose export IPC channels in preload script

**Implementation:**
```javascript
// In electron/main.js
const { registerExportHandlers } = require('./ipc-handlers/export');

app.on('ready', () => {
  // ... existing code
  registerExportHandlers(mainWindow);
});
```

```javascript
// In electron/preload.js
contextBridge.exposeInMainWorld('electron', {
  // ... existing methods
  on: (channel, callback) => {
    const validChannels = ['export-progress', 'export-error', 'export-complete', 'hardware-acceleration'];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => callback(...args));
    }
  },
});
```

---

## 🧪 Testing & Verification

### **Task 6: Run Tests**
**Time:** 20 minutes

- [ ] Run component tests: `npm test -- src/components/Export`
  - [ ] Verify: All export component tests passing
- [ ] Run store tests: `npm test -- src/stores/exportStore`
  - [ ] Verify: Export store tests passing
- [ ] Run all tests: `npm test`
  - [ ] **Expected Total:** All tests passing

### **Task 7: TypeScript Validation**
**Time:** 5 minutes

- [ ] Run TypeScript compiler: `npx tsc --noEmit`
- [ ] Verify: 0 errors

### **Task 8: Theme Validation**
**Time:** 10 minutes

- [ ] Verify NO hardcoded colors in export components
  - [ ] Run: `grep -r "#[0-9A-Fa-f]\{6\}" src/components/Export`
  - [ ] **Expected:** No matches
- [ ] Visual check: Export dialog matches design system
  - [ ] Selected preset has primary color border
  - [ ] Progress bar uses primary color
  - [ ] Warning messages use warning color

### **Task 9: Manual Testing**
**Time:** 45 minutes

**Export Dialog:**
- [ ] Open export dialog → Verify all presets displayed
- [ ] Click YouTube preset → Verify details show 1920x1080, 8M bitrate
- [ ] Click Instagram Feed → Verify 1080x1080 square
- [ ] Select preset → Verify file size estimate shown
- [ ] Timeline > 60s + Instagram preset → Verify warning shown
- [ ] Click Browse → Select output path
- [ ] Click Export → Verify dialog closes, progress appears

**Export Progress:**
- [ ] Start export → Verify progress bar updates
- [ ] Verify percentage increases (0% → 100%)
- [ ] Verify frame counter updates (e.g., "1200 / 3600")
- [ ] Verify FPS shown (e.g., "45 fps")
- [ ] Verify time remaining shown and decreases
- [ ] On macOS → Verify "VideoToolbox" acceleration shown
- [ ] Click Cancel → Verify export stops

**FFmpeg Export:**
- [ ] Export simple timeline (1 clip) → Verify output file created
- [ ] Export multi-clip timeline (3 clips on main track) → Verify clips concatenated
- [ ] Export with overlay (main + overlay track) → Verify overlay appears in corner
- [ ] Play exported video → Verify quality matches preset
- [ ] Check file size → Verify matches estimate (within 20%)

**Presets:**
- [ ] Export with YouTube preset → Verify 1080p, H.264
- [ ] Export with Instagram Feed → Verify 1080x1080 square
- [ ] Export with TikTok → Verify 1080x1920 vertical

---

## 📦 Deliverables Summary

**Files Created (16):**
```
✅ src/stores/exportStore.ts
✅ src/constants/exportPresets.ts
✅ src/utils/exportValidation.ts
✅ src/components/Export/ExportDialog.tsx
✅ src/components/Export/ExportDialog.module.css
✅ src/components/Export/ExportProgress.tsx
✅ src/components/Export/ExportProgress.module.css
✅ electron/utils/ffmpegCommandGenerator.js
✅ electron/ipc-handlers/export.js
✅ src/__tests__/stores/exportStore.test.ts
✅ src/__tests__/components/Export/ExportDialog.test.tsx
✅ src/__tests__/components/Export/ExportProgress.test.tsx
✅ src/__tests__/utils/exportValidation.test.ts
```

**Files Modified (3):**
```
✅ electron/main.js (register export handlers)
✅ electron/preload.js (expose export IPC channels)
✅ src/App.tsx (add ExportDialog and ExportProgress components)
```

---

## ✅ Success Criteria Checklist

- [ ] All tests passing (export store + components)
- [ ] TypeScript: 0 errors
- [ ] **Theme compliance: All components use design tokens**
- [ ] **NO hardcoded colors, spacing, or font sizes**
- [ ] Export dialog shows all presets with correct specs
- [ ] Preset validation shows warnings (e.g., duration exceeds limit)
- [ ] File size estimate shown and accurate (within 20%)
- [ ] FFmpeg export works for single clip timeline
- [ ] FFmpeg export works for multi-clip timeline (concatenation)
- [ ] FFmpeg export works for overlay track (PiP)
- [ ] Progress updates in real-time (percentage, frames, FPS)
- [ ] Hardware acceleration detected on macOS (VideoToolbox)
- [ ] Cancel export stops FFmpeg process
- [ ] Exported video plays correctly and matches preset specs
- [ ] No console errors or warnings

---

## 💾 Git Commit

**When ready to commit:**

```bash
git add .
git commit -m "feat(export): implement FFmpeg export with presets and progress tracking

- Platform-specific export presets (YouTube, Instagram, TikTok, Twitter)
- Export dialog with preset cards and validation
- File size and time estimates
- FFmpeg command generation for multi-track composition
- Real-time progress tracking (percentage, frames, FPS, time remaining)
- Hardware acceleration detection (VideoToolbox on macOS)
- Export cancellation
- Detailed progress feedback overlay
- All styling uses centralized design system tokens
- Tests: All passing

Closes #5"
```

---

## 🔗 Integration Context

**What this PR builds on (from previous PRs):**
- PR1: IPC handler pattern → Reused for export-video handler
- PR2: Timeline store → Timeline clips drive FFmpeg command generation
- PR3: Playback → Preview before export

**What this PR enables (for future PRs):**
- Complete workflow: Import → Edit → Export
- Users can share videos on social media platforms

---

## 📚 Next Steps

After PR #5 is complete and merged:

**Move to PR #6: Media Library**
- File: `docs/tasks/pr6_media_library.md`
- Media import with batch progress
- Grid/List toggle view
- Drag clips to timeline
- Media inspector with metadata
- Estimated time: 3-4 hours
