# ClipForge - Electron Main Process

This folder contains Electron's main process code for ClipForge.

## Overview

The `electron/` directory contains Node.js code that runs in Electron's **main process**. The main process has access to Node.js APIs, file system operations, and native desktop capabilities that the renderer process (React) cannot access directly.

## Folder Structure

```
electron/
├── main.js                    # App entry point & window creation
├── preload.js                 # Context bridge (IPC communication)
├── ipc-handlers.js            # IPC request handlers
│
└── utils/                     # Utilities and handlers
    ├── exportHandler.js       # Video export IPC handlers
    └── ffmpegCommandGenerator.js  # FFmpeg command builder
```

## Key Files

### main.js

**Purpose:** Electron application entry point

**Responsibilities:**
- Create main BrowserWindow
- Register custom `media://` protocol for serving local video files
- Load Vite dev server (development) or built HTML (production)
- Setup IPC handlers on app ready

**Key Features:**
```javascript
// Create window with security settings
const mainWindow = new BrowserWindow({
  width: 1400,
  height: 900,
  webPreferences: {
    nodeIntegration: false,      // Disable Node.js in renderer
    contextIsolation: true,      // Isolate preload script
    preload: path.join(__dirname, 'preload.js'),
  },
});

// Register media:// protocol for local files
protocol.handle('media', async (request) => {
  // Serve local video files securely
});
```

**Development vs Production:**
- **Development:** Loads `http://localhost:5173` (Vite dev server)
- **Production:** Loads `dist/index.html` (built files)

---

### preload.js

**Purpose:** Context bridge between main and renderer processes

**Responsibilities:**
- Expose safe IPC methods to renderer via `window.electron`
- Prevent direct Node.js access in renderer
- Provide type-safe IPC communication

**Exposed API:**
```javascript
window.electron = {
  // Invoke IPC handler (request-response pattern)
  invoke: (channel, data) => ipcRenderer.invoke(channel, data),

  // Send IPC message (fire and forget)
  send: (channel, data) => ipcRenderer.send(channel, data),

  // Listen to IPC events from main process
  on: (channel, callback) => {
    const subscription = (event, ...args) => callback(...args);
    ipcRenderer.on(channel, subscription);
    return () => ipcRenderer.removeListener(channel, subscription);
  },
};
```

**Security:**
- `contextIsolation: true` - Preload runs in isolated context
- `nodeIntegration: false` - Renderer has no direct Node.js access
- Only whitelisted IPC channels are exposed

---

### ipc-handlers.js

**Purpose:** Central IPC handler registration

**Responsibilities:**
- Register all IPC handlers using `ipcMain.handle()`
- Coordinate with feature-specific handlers (e.g., exportHandler)
- Handle media import, metadata extraction, file system operations

**Key Handlers:**
```javascript
// Import media file
ipcMain.handle('import-media', async (event, filePath) => {
  // Copy file to app data directory
  // Extract metadata (duration, resolution, codec)
  // Generate thumbnail
  // Return media item object
});

// Get video metadata
ipcMain.handle('get-video-metadata', async (event, filePath) => {
  // Use ffprobe to extract metadata
  // Return { duration, width, height, codec, fps }
});

// Get app path
ipcMain.handle('get-app-path', async (event, name) => {
  // Return userData, temp, or other app paths
});
```

**Pattern:**
```javascript
ipcMain.handle('handler-name', async (event, ...args) => {
  try {
    // Perform operation
    return { success: true, data };
  } catch (error) {
    console.error('Handler error:', error);
    return { success: false, error: error.message };
  }
});
```

---

### utils/exportHandler.js

**Purpose:** Video export IPC handlers and FFmpeg orchestration

**Responsibilities:**
- Handle `export-video` IPC requests
- Build FFmpeg commands for timeline export
- Track export progress and send updates to renderer
- Handle export cancellation and errors

**Key Functions:**
```javascript
// Register export IPC handlers
function registerExportHandlers(mainWindow) {
  ipcMain.handle('export-video', async (event, exportConfig) => {
    // Build FFmpeg command
    // Start FFmpeg process
    // Monitor progress
    // Send progress updates: mainWindow.webContents.send('export-progress', %)
    // Return success/error
  });

  ipcMain.handle('cancel-export', async (event) => {
    // Kill FFmpeg process
    // Cleanup temp files
  });
}
```

**Progress Events:**
```javascript
// Send progress to renderer
mainWindow.webContents.send('export-progress', {
  percent: 45,
  status: 'Encoding video...',
});

// Send completion
mainWindow.webContents.send('export-complete', {
  outputPath: '/path/to/output.mp4',
});

// Send error
mainWindow.webContents.send('export-error', {
  error: 'FFmpeg encoding failed',
});
```

---

### utils/ffmpegCommandGenerator.js

**Purpose:** Build FFmpeg commands for video export

**Responsibilities:**
- Generate FFmpeg filter_complex for timeline composition
- Handle multi-clip concatenation
- Apply trim, scale, and encoding settings
- Support resolution presets and quality settings

**Key Functions:**
```javascript
function generateExportCommand(timelineData, outputPath, settings) {
  // Build filter_complex for timeline
  // - Trim clips to specified in/out points
  // - Concatenate clips
  // - Scale to target resolution
  // - Encode with specified codec and quality

  return ffmpegCommand;
}
```

**Example Command:**
```bash
ffmpeg \
  -i input1.mp4 -i input2.mp4 \
  -filter_complex "
    [0:v]trim=start=10:end=20,setpts=PTS-STARTPTS[v0];
    [1:v]trim=start=5:end=15,setpts=PTS-STARTPTS[v1];
    [v0][v1]concat=n=2:v=1:a=0[outv];
    [outv]scale=1920:1080[scaled]
  " \
  -map "[scaled]" \
  -c:v libx264 -preset fast -crf 23 \
  output.mp4
```

---

## IPC Communication Pattern

### Request-Response (invoke/handle)

**Renderer (React):**
```javascript
// Invoke IPC handler
const result = await window.electron.invoke('import-media', filePath);
if (result.success) {
  console.log('Media imported:', result.data);
}
```

**Main Process:**
```javascript
// Handle IPC request
ipcMain.handle('import-media', async (event, filePath) => {
  const mediaItem = await importMedia(filePath);
  return { success: true, data: mediaItem };
});
```

### Events (send/on)

**Main Process (send to renderer):**
```javascript
// Send event to renderer
mainWindow.webContents.send('export-progress', { percent: 50 });
```

**Renderer (React):**
```javascript
// Listen to event
useEffect(() => {
  const unsubscribe = window.electron.on('export-progress', (data) => {
    console.log('Export progress:', data.percent);
  });
  return unsubscribe; // Cleanup on unmount
}, []);
```

---

## FFmpeg Integration

ClipForge uses **fluent-ffmpeg** for video processing:

### Installation
```javascript
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const ffprobePath = require('@ffprobe-installer/ffprobe').path;

ffmpeg.setFfmpegPath(ffmpegPath);
ffmpeg.setFfprobePath(ffprobePath);
```

### Extract Metadata
```javascript
ffmpeg.ffprobe(filePath, (err, metadata) => {
  const duration = metadata.format.duration;
  const width = metadata.streams[0].width;
  const height = metadata.streams[0].height;
});
```

### Export Video
```javascript
ffmpeg()
  .input('input.mp4')
  .videoCodec('libx264')
  .audioCodec('aac')
  .size('1920x1080')
  .on('progress', (progress) => {
    console.log('Progress:', progress.percent);
  })
  .on('end', () => console.log('Export complete'))
  .on('error', (err) => console.error('Error:', err))
  .save('output.mp4');
```

---

## Custom Protocol: `media://`

ClipForge registers a custom `media://` protocol to serve local video files securely.

**Why?**
- Browser security prevents loading local files via `file://`
- Custom protocol bypasses CORS and file access restrictions
- Allows Video.js to stream local files

**Usage in Renderer:**
```javascript
// Convert local file path to media:// URL
const mediaUrl = `media://${encodeURIComponent(filePath)}`;

// Use in Video.js
<video src={mediaUrl} />
```

**Implementation in main.js:**
```javascript
protocol.handle('media', async (request) => {
  const url = request.url.slice('media://'.length);
  const filePath = decodeURIComponent(url);

  // Security: Validate path
  // Return file as stream
  return net.fetch(`file://${filePath}`);
});
```

---

## Security Considerations

### Electron Security Best Practices

1. **Context Isolation:** Enabled (`contextIsolation: true`)
   - Preload script runs in isolated context
   - Prevents renderer from accessing Node.js directly

2. **Node Integration:** Disabled (`nodeIntegration: false`)
   - Renderer process has no Node.js access
   - All Node.js operations go through IPC

3. **IPC Whitelisting:** Only specific channels exposed in preload.js
   - Prevents arbitrary IPC calls from renderer

4. **Path Validation:** All file paths validated before access
   - Prevents directory traversal attacks

### IPC Security Pattern

```javascript
// Preload: Whitelist specific channels
contextBridge.exposeInMainWorld('electron', {
  invoke: (channel, data) => {
    const validChannels = ['import-media', 'export-video', ...];
    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }
  },
});
```

---

## File System Operations

### App Data Directory

Store user data in Electron's `userData` directory:

```javascript
const { app } = require('electron');
const userDataPath = app.getPath('userData');

// Store imported media
const mediaDir = path.join(userDataPath, 'media');

// Store exports
const exportsDir = path.join(userDataPath, 'exports');
```

### Temp Files

Use OS temp directory for temporary files:

```javascript
const os = require('os');
const tempDir = os.tmpdir();
const tempFile = path.join(tempDir, 'clipforge-preview.mp4');
```

---

## Development

### Adding a New IPC Handler

1. **Define handler in ipc-handlers.js:**
   ```javascript
   ipcMain.handle('new-handler', async (event, data) => {
     // Implementation
     return { success: true, result };
   });
   ```

2. **Use in renderer:**
   ```javascript
   const result = await window.electron.invoke('new-handler', data);
   ```

3. **Add TypeScript types** (optional):
   ```typescript
   interface ElectronAPI {
     invoke(channel: 'new-handler', data: any): Promise<any>;
   }
   ```

---

## Related Documentation

| Document | Description |
|----------|-------------|
| [../src/README.md](../src/README.md) | Renderer process (React app) |
| [../docs/prd/technical/ipc-communication.md](../docs/prd/technical/ipc-communication.md) | IPC patterns PRD |
| [../docs/prd/technical/ffmpeg-integration.md](../docs/prd/technical/ffmpeg-integration.md) | FFmpeg integration PRD |
| [../docs/diagrams/ARCHITECTURE.md](../docs/diagrams/ARCHITECTURE.md) | Electron architecture diagram |

---

**Last Updated:** October 28, 2025
**Process Type:** Main Process (Node.js)
