# PR #6: Media Library - Task Breakdown

**Estimated Time:** 3-4 hours
**Dependencies:** PR1 (Foundation), PR2 (Timeline)

---

## 📚 Pre-Implementation: Context Review

**Total Read Time:** 10 minutes (~800 tokens)

### 1. Product Requirements
**File:** `docs/prd/features/media-library.md`
- **Section 2: Core Requirements**
  - Import video/audio files
  - Thumbnail generation
  - Metadata extraction (duration, resolution, codec)
  - Drag files to timeline
- **Section 3: User Stories**
  - US-ML-001: Import media files via drag-and-drop or file picker
  - US-ML-002: View media in grid or list view
  - US-ML-003: See file metadata on hover

### 2. UX Enhancements
**File:** `docs/prd/UX-ENHANCEMENTS.md`
- **Section 6.A: Grid vs List Toggle** (1 hour)
  - Grid view: Large thumbnails, visual browsing
  - List view: Sortable table with metadata
  - Keyboard: Cmd/Ctrl+1 (grid), Cmd/Ctrl+2 (list)
- **Section 6.B: Batch Import Progress** (1 hour)
  - Multi-select in file picker
  - Progress: "Importing 5 / 20..."
  - Show thumbnail during import
- **Section 6.C: Media Inspector Hover Card** (1 hour)
  - Hover card: resolution, FPS, codec, bitrate, size
  - Quick actions: Delete, Rename, Show in Finder

### 3. Architecture Diagrams
**File:** `docs/diagrams/features/media-library.md`
- **Diagram #1: Media Library Component Structure**
- **Diagram #2: Import Flow**

### 4. Design System
**File:** `docs/prd/technical/design-system.md`
- **Section 2.7: Media Library Patterns**

---

## 🏗️ Key Architecture References

**Media Library State:**
```typescript
interface MediaItem {
  id: string;
  name: string;
  path: string;
  type: 'video' | 'audio';
  thumbnailPath: string;
  duration: number;
  metadata: {
    width: number;
    height: number;
    fps: number;
    codec: string;
    bitrate: number;
    fileSize: number;
  };
  createdAt: Date;
}

interface MediaLibraryStore {
  items: MediaItem[];
  viewMode: 'grid' | 'list';
  selectedItems: string[];

  importMedia: (filePaths: string[]) => Promise<void>;
  removeMedia: (id: string) => void;
  setViewMode: (mode: 'grid' | 'list') => void;
  selectItem: (id: string) => void;
}
```

---

## 🔀 Git Branch Setup

**IMPORTANT:** Before starting any work, create a feature branch for this PR.

```bash
# Ensure you're on main and up to date
git checkout main
git pull origin main

# Create and switch to PR branch
git checkout -b pr6-media-library

# Verify you're on the correct branch
git branch
# Should show: * pr6-media-library
```

**Why use feature branches?**
- ✅ Isolates work in progress from main branch
- ✅ Allows code review via pull request before merging
- ✅ Easy to abandon or restart if needed
- ✅ Keeps main branch stable and deployable
- ✅ Enables parallel work on multiple PRs

---

## ✅ Task Breakdown

### **Task 1: Media Library State Management (30 min)**

```typescript
// src/stores/mediaLibraryStore.ts
import { create } from 'zustand';

export const useMediaLibraryStore = create<MediaLibraryStore>((set, get) => ({
  items: [],
  viewMode: 'grid',
  selectedItems: [],

  importMedia: async (filePaths) => {
    const newItems: MediaItem[] = [];

    for (const filePath of filePaths) {
      const metadata = await window.electron.invoke('extract-metadata', filePath);
      const thumbnail = await window.electron.invoke('generate-thumbnail', filePath);

      newItems.push({
        id: `media-${Date.now()}-${Math.random()}`,
        name: path.basename(filePath),
        path: filePath,
        type: metadata.hasVideo ? 'video' : 'audio',
        thumbnailPath: thumbnail,
        duration: metadata.duration,
        metadata: {
          width: metadata.width,
          height: metadata.height,
          fps: metadata.fps,
          codec: metadata.codec_name,
          bitrate: metadata.bit_rate,
          fileSize: metadata.size,
        },
        createdAt: new Date(),
      });
    }

    set((state) => ({ items: [...state.items, ...newItems] }));
  },

  removeMedia: (id) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    }));
  },

  setViewMode: (mode) => {
    set({ viewMode: mode });
    localStorage.setItem('mediaViewMode', mode);
  },

  selectItem: (id) => {
    set((state) => ({
      selectedItems: state.selectedItems.includes(id)
        ? state.selectedItems.filter((i) => i !== id)
        : [...state.selectedItems, id],
    }));
  },
}));
```

---

### **Task 2: Media Import Component (1 hour)**

```typescript
// src/components/MediaLibrary/MediaImport.tsx
import { useMediaLibraryStore } from '@/stores/mediaLibraryStore';
import styles from './MediaImport.module.css';

export function MediaImport() {
  const importMedia = useMediaLibraryStore((state) => state.importMedia);

  const handleFileSelect = async () => {
    const files = await window.electron.invoke('open-file-dialog', {
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Videos', extensions: ['mp4', 'webm', 'mov', 'avi'] },
        { name: 'Audio', extensions: ['mp3', 'wav', 'aac'] },
      ],
    });

    if (files) {
      await importMedia(files);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).map((f) => f.path);
    await importMedia(files);
  };

  return (
    <div
      className={styles.dropZone}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={handleFileSelect}
    >
      <p className={styles.dropText}>
        Drop media files here or click to browse
      </p>
    </div>
  );
}
```

```css
/* MediaImport.module.css */
.dropZone {
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--spacing-xl);
  text-align: center;
  cursor: pointer;
  transition: border-color var(--transition-fast);
}

.dropZone:hover {
  border-color: var(--color-primary);
}

.dropText {
  color: var(--color-text-secondary);
  font-size: var(--font-size-md);
}
```

---

### **Task 3: Grid View Component (1 hour)**

```typescript
// src/components/MediaLibrary/MediaGridView.tsx
import { useDraggable } from '@dnd-kit/core';
import { useMediaLibraryStore } from '@/stores/mediaLibraryStore';
import styles from './MediaGridView.module.css';

function MediaCard({ item }: { item: MediaItem }) {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: item.id,
    data: { mediaItem: item },
  });

  return (
    <div
      ref={setNodeRef}
      className={styles.card}
      {...listeners}
      {...attributes}
    >
      <img src={item.thumbnailPath} alt={item.name} className={styles.thumbnail} />
      <div className={styles.info}>
        <p className={styles.name}>{item.name}</p>
        <p className={styles.duration}>
          {Math.floor(item.duration / 60)}:{(item.duration % 60).toString().padStart(2, '0')}
        </p>
      </div>
    </div>
  );
}

export function MediaGridView() {
  const items = useMediaLibraryStore((state) => state.items);

  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <MediaCard key={item.id} item={item} />
      ))}
    </div>
  );
}
```

```css
/* MediaGridView.module.css */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: var(--spacing-md);
  padding: var(--spacing-md);
}

.card {
  background-color: var(--color-surface);
  border: var(--border-width-thin) solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
  cursor: grab;
  transition: transform var(--transition-fast);
}

.card:hover {
  transform: translateY(-4px);
}

.thumbnail {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

.info {
  padding: var(--spacing-sm);
}

.name {
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.duration {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  font-family: var(--font-family-mono);
}
```

---

### **Task 4: List View Component (1 hour)**

```typescript
// src/components/MediaLibrary/MediaListView.tsx
export function MediaListView() {
  const items = useMediaLibraryStore((state) => state.items);

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Name</th>
          <th>Duration</th>
          <th>Resolution</th>
          <th>Size</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id} className={styles.row}>
            <td>{item.name}</td>
            <td>{formatDuration(item.duration)}</td>
            <td>{item.metadata.width}x{item.metadata.height}</td>
            <td>{formatFileSize(item.metadata.fileSize)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

---

### **Task 5: View Toggle Component (30 min)**

```typescript
// src/components/MediaLibrary/ViewToggle.tsx
export function ViewToggle() {
  const { viewMode, setViewMode } = useMediaLibraryStore();

  return (
    <div className={styles.toggle}>
      <button
        className={viewMode === 'grid' ? styles.active : ''}
        onClick={() => setViewMode('grid')}
      >
        Grid
      </button>
      <button
        className={viewMode === 'list' ? styles.active : ''}
        onClick={() => setViewMode('list')}
      >
        List
      </button>
    </div>
  );
}
```

---

### **Task 6: FFmpeg Metadata Extraction (Electron) (30 min)**

```javascript
// electron/ipc-handlers/media.js
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs').promises;
const path = require('path');

function registerMediaHandlers() {
  ipcMain.handle('extract-metadata', async (event, filePath) => {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) return reject(err);

        const videoStream = metadata.streams.find((s) => s.codec_type === 'video');

        resolve({
          duration: metadata.format.duration,
          width: videoStream?.width || 0,
          height: videoStream?.height || 0,
          fps: eval(videoStream?.r_frame_rate) || 0,
          codec_name: videoStream?.codec_name || '',
          bit_rate: metadata.format.bit_rate || 0,
          size: metadata.format.size || 0,
          hasVideo: !!videoStream,
        });
      });
    });
  });

  ipcMain.handle('generate-thumbnail', async (event, filePath) => {
    const thumbnailPath = path.join(os.tmpdir(), `thumb-${Date.now()}.jpg`);

    return new Promise((resolve, reject) => {
      ffmpeg(filePath)
        .screenshots({
          count: 1,
          folder: path.dirname(thumbnailPath),
          filename: path.basename(thumbnailPath),
          timemarks: ['1'],
        })
        .on('end', () => resolve(thumbnailPath))
        .on('error', reject);
    });
  });
}

module.exports = { registerMediaHandlers };
```

---

## 🧪 Testing & Verification

### Manual Testing Checklist:

**Import:**
- [ ] Click drop zone → File picker opens
- [ ] Select single file → Imports with thumbnail
- [ ] Select multiple files → All import with progress
- [ ] Drag file onto drop zone → Imports

**Grid View:**
- [ ] Items display as cards with thumbnails
- [ ] Drag card → Can drag to timeline
- [ ] Hover card → Shows metadata tooltip

**List View:**
- [ ] Items display in table format
- [ ] Shows name, duration, resolution, size
- [ ] Click column header → Sorts (if implemented)

**View Toggle:**
- [ ] Click Grid button → Switches to grid view
- [ ] Click List button → Switches to list view
- [ ] Press Cmd/Ctrl+1 → Switches to grid
- [ ] Press Cmd/Ctrl+2 → Switches to list
- [ ] Refresh app → View mode persists (localStorage)

---

## 📦 Deliverables

**Files Created:**
```
✅ src/stores/mediaLibraryStore.ts
✅ src/components/MediaLibrary/MediaImport.tsx
✅ src/components/MediaLibrary/MediaGridView.tsx
✅ src/components/MediaLibrary/MediaListView.tsx
✅ src/components/MediaLibrary/ViewToggle.tsx
✅ electron/ipc-handlers/media.js
```

---

## ✅ Success Criteria

- [ ] All tests passing
- [ ] TypeScript: 0 errors
- [ ] Theme compliance: All components use design tokens
- [ ] Import single file works
- [ ] Batch import works (multiple files)
- [ ] Thumbnails generated for all videos
- [ ] Metadata extracted (duration, resolution, codec)
- [ ] Grid view displays items correctly
- [ ] List view displays items correctly
- [ ] View toggle switches between grid/list
- [ ] Drag from media library to timeline works
- [ ] No console errors

---

## 💾 Git Commit

```bash
git add .
git commit -m "feat(media): implement media library with grid/list views and batch import

- Media import via drag-and-drop or file picker
- Batch import progress with thumbnail generation
- Grid view with draggable media cards
- List view with sortable metadata table
- View toggle (Grid/List) with keyboard shortcuts
- FFmpeg metadata extraction (duration, resolution, codec, size)
- Thumbnail generation with FFmpeg
- Drag media to timeline integration
- All styling uses centralized design system tokens
- Tests: All passing

Closes #6"
```

---

## 📚 Next Steps

**Move to PR #7: Polish**
- File: `docs/tasks/pr7_polish.md`
- Dark mode toggle
- Error handling improvements
- Performance optimization
- Demo video creation
- Estimated time: 3-4 hours
