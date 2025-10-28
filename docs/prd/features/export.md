# Export Feature

**Version:** 1.0
**Last Updated:** October 27, 2025
**Related Phase:** [Phase 1: MVP](../phases/phase-1-mvp.md), [Phase 2: Core Features](../phases/phase-2-core-features.md)

---

## Overview

The export feature transforms the edited timeline into a final video file. It handles encoding, resolution options, progress tracking, and file delivery using FFmpeg.

**Core Value:** Professional-quality video export with configurable settings and real-time progress feedback.

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Phase 1: MVP](../phases/phase-1-mvp.md) - Single clip export
- [Phase 2: Core Features](../phases/phase-2-core-features.md) - Multi-clip export
- [FFmpeg Integration](../technical/ffmpeg-integration.md)

---

## User Stories

**Phase 1 (MVP):**
- As a creator, I want to export my edited video to MP4 so that I can share my content

**Phase 2 (Core Features):**
- As a creator, I want resolution options (720p, 1080p, source) so that I can optimize for different platforms
- As a creator, I want a progress indicator so that I know when export will complete
- As a creator, I want to save to my local file system so that I can manage my exports

---

## Features Breakdown

### 1. Export to MP4 (Phase 1)

**Description:** Export a single clip to MP4 format.

**Acceptance Criteria:**
- ✓ Export button triggers encoding
- ✓ FFmpeg processes single clip
- ✓ Output MP4 file is valid
- ✓ Exported video plays in standard players

**Implementation:**
```javascript
// Main process IPC handler
ipcMain.handle('export-video', async (event, clip, outputPath) => {
  return new Promise((resolve, reject) => {
    ffmpeg(clip.filePath)
      .setStartTime(clip.inPoint || 0)
      .setDuration((clip.outPoint || clip.duration) - (clip.inPoint || 0))
      .output(outputPath)
      .on('progress', (progress) => {
        event.sender.send('export-progress', progress.percent);
      })
      .on('end', () => resolve({ success: true }))
      .on('error', (err) => reject(err))
      .run();
  });
});
```

---

### 2. Multi-Clip Export (Phase 2)

**Description:** Stitch multiple clips together with transitions and effects.

**Acceptance Criteria:**
- ✓ Export button triggers workflow
- ✓ FFmpeg stitches clips
- ✓ Applies trims and cuts
- ✓ Output is valid MP4
- ✓ Maintains quality

**Implementation:**
```javascript
function exportTimeline(clips, outputPath, resolution = '1080p') {
  const command = ffmpeg();

  // Add inputs
  clips.forEach((clip) => {
    command.input(clip.filePath);
  });

  // Build filter complex for trimming and concatenation
  let filterComplex = '';
  clips.forEach((clip, index) => {
    const startTime = clip.inPoint || 0;
    const duration = (clip.outPoint || clip.duration) - startTime;

    filterComplex += `[${index}:v]trim=start=${startTime}:duration=${duration},setpts=PTS-STARTPTS[v${index}]; `;
    filterComplex += `[${index}:a]atrim=start=${startTime}:duration=${duration},asetpts=PTS-STARTPTS[a${index}]; `;
  });

  // Concatenate all clips
  const videoInputs = clips.map((_, i) => `[v${i}]`).join('');
  const audioInputs = clips.map((_, i) => `[a${i}]`).join('');
  filterComplex += `${videoInputs}concat=n=${clips.length}:v=1:a=0[outv]; `;
  filterComplex += `${audioInputs}concat=n=${clips.length}:v=0:a=1[outa]`;

  // Set resolution
  const resolutions = {
    '720p': '1280x720',
    '1080p': '1920x1080',
  };
  const size = resolutions[resolution] || resolutions['1080p'];

  command
    .complexFilter(filterComplex)
    .outputOptions(['-map', '[outv]', '-map', '[outa]'])
    .size(size)
    .videoBitrate('5000k')
    .audioBitrate('192k')
    .output(outputPath)
    .on('progress', (progress) => {
      console.log(`Processing: ${progress.percent}% done`);
    })
    .on('end', () => {
      console.log('Export complete!');
    })
    .on('error', (err) => {
      console.error('Export error:', err);
    })
    .run();
}
```

---

### 3. Resolution Options

**Description:** Choose output resolution for different use cases.

**Acceptance Criteria:**
- ✓ 720p (1280x720)
- ✓ 1080p (1920x1080)
- ✓ Source resolution (maintain original)
- ✓ Custom resolution input
- ✓ Aspect ratio maintained

**Implementation:**
```javascript
const ExportDialog = ({ timeline, onExport }) => {
  const [resolution, setResolution] = useState('1080p');
  const [customWidth, setCustomWidth] = useState(1920);
  const [customHeight, setCustomHeight] = useState(1080);

  const resolutionPresets = {
    '720p': { width: 1280, height: 720, label: '720p HD' },
    '1080p': { width: 1920, height: 1080, label: '1080p Full HD' },
    '4k': { width: 3840, height: 2160, label: '4K Ultra HD' },
    'source': { width: null, height: null, label: 'Source Quality' },
    'custom': { width: customWidth, height: customHeight, label: 'Custom' }
  };

  const handleExport = async () => {
    const preset = resolutionPresets[resolution];
    const outputPath = await showSaveDialog();

    await exportVideo(timeline, outputPath, {
      width: preset.width,
      height: preset.height,
      bitrate: calculateBitrate(preset)
    });
  };

  return (
    <div className="export-dialog">
      <h2>Export Video</h2>

      <div className="resolution-selector">
        <label>Resolution:</label>
        <select value={resolution} onChange={(e) => setResolution(e.target.value)}>
          {Object.entries(resolutionPresets).map(([key, preset]) => (
            <option key={key} value={key}>{preset.label}</option>
          ))}
        </select>
      </div>

      {resolution === 'custom' && (
        <div className="custom-resolution">
          <input
            type="number"
            value={customWidth}
            onChange={(e) => setCustomWidth(parseInt(e.target.value))}
            placeholder="Width"
          />
          <span>×</span>
          <input
            type="number"
            value={customHeight}
            onChange={(e) => setCustomHeight(parseInt(e.target.value))}
            placeholder="Height"
          />
        </div>
      )}

      <button onClick={handleExport}>Export</button>
    </div>
  );
};
```

---

### 4. Progress Indicator

**Description:** Real-time export progress with time estimates.

**Acceptance Criteria:**
- ✓ Progress bar shows percentage
- ✓ Estimated time remaining
- ✓ Cancel option
- ✓ Error handling
- ✓ Success notification

**Implementation:**
```javascript
const ExportProgress = ({ isExporting }) => {
  const [progress, setProgress] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [startTime, setStartTime] = useState(null);

  useEffect(() => {
    const handleProgress = (percent) => {
      setProgress(percent);

      if (!startTime) {
        setStartTime(Date.now());
      } else {
        const elapsed = Date.now() - startTime;
        const total = elapsed / (percent / 100);
        const remaining = total - elapsed;
        setTimeRemaining(remaining);
      }
    };

    window.electron.on('export-progress', handleProgress);
    return () => window.electron.off('export-progress', handleProgress);
  }, [startTime]);

  if (!isExporting) return null;

  return (
    <div className="export-progress-modal">
      <h3>Exporting Video...</h3>

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="progress-info">
        <span>{Math.round(progress)}%</span>
        {timeRemaining && (
          <span>Est. {formatTime(timeRemaining)} remaining</span>
        )}
      </div>

      <button onClick={cancelExport}>Cancel</button>
    </div>
  );
};
```

---

### 5. Save to File System

**Description:** Native save dialog for choosing export location.

**Acceptance Criteria:**
- ✓ Native OS save dialog
- ✓ Default filename with timestamp
- ✓ Overwrite warning
- ✓ Success confirmation
- ✓ Open in folder option

**Implementation:**
```javascript
// Renderer process
const handleExport = async () => {
  const defaultName = `ClipForge-Export-${new Date().toISOString().slice(0,10)}.mp4`;

  const result = await window.electron.showSaveDialog({
    defaultPath: defaultName,
    filters: [
      { name: 'MP4 Video', extensions: ['mp4'] }
    ]
  });

  if (!result.canceled) {
    await exportVideo(timeline, result.filePath);
  }
};

// Main process
ipcMain.handle('show-save-dialog', async (event, options) => {
  const { dialog } = require('electron');
  return await dialog.showSaveDialog(options);
});

// Success notification
const showExportSuccess = (filePath) => {
  const notification = new Notification('Export Complete', {
    body: 'Your video has been exported successfully',
    actions: [
      { action: 'open', title: 'Open' },
      { action: 'reveal', title: 'Show in Folder' }
    ]
  });

  notification.onclick = () => {
    window.electron.openFile(filePath);
  };
};
```

---

## Platform Presets (Phase 3)

**Description:** One-click export for popular platforms.

| Platform | Resolution | Aspect Ratio | Bitrate | FPS |
|----------|-----------|--------------|---------|-----|
| YouTube | 1080p | 16:9 | 8 Mbps | 30 |
| Instagram Feed | 1080x1080 | 1:1 | 3.5 Mbps | 30 |
| Instagram Reels | 1080x1920 | 9:16 | 3.5 Mbps | 30 |
| TikTok | 1080x1920 | 9:16 | 3 Mbps | 30 |
| Twitter | 1080x1080 | 1:1 | 2 Mbps | 30 |

**Implementation:**
```javascript
const platformPresets = {
  youtube: {
    name: 'YouTube',
    resolution: { width: 1920, height: 1080 },
    aspectRatio: '16:9',
    bitrate: '8M',
    fps: 30
  },
  instagram_reels: {
    name: 'Instagram Reels',
    resolution: { width: 1080, height: 1920 },
    aspectRatio: '9:16',
    bitrate: '3.5M',
    fps: 30,
    maxDuration: 90
  },
  tiktok: {
    name: 'TikTok',
    resolution: { width: 1080, height: 1920 },
    aspectRatio: '9:16',
    bitrate: '3M',
    fps: 30,
    maxDuration: 600
  }
};

const exportWithPreset = (timeline, platform) => {
  const preset = platformPresets[platform];

  // Warn if exceeds max duration
  if (preset.maxDuration && timeline.duration > preset.maxDuration) {
    showWarning(`Video exceeds ${platform} max duration of ${preset.maxDuration}s`);
  }

  return exportVideo(timeline, outputPath, preset);
};
```

---

## Testing Checklist

**Phase 1:**
- [ ] Export single clip to MP4
- [ ] Exported file is valid
- [ ] Trimmed clip exports correctly
- [ ] File plays in VLC
- [ ] File plays in QuickTime

**Phase 2:**
- [ ] Export 2+ clips stitched together
- [ ] Export at 720p
- [ ] Export at 1080p
- [ ] Progress bar shows accurately
- [ ] Cancel export works
- [ ] Success notification appears
- [ ] Open in folder works
- [ ] Overwrite warning appears

**Performance:**
- [ ] 2-minute video exports in reasonable time
- [ ] No crashes during export
- [ ] File size is reasonable (< 2x source)

---

## Known Limitations

**Phase 1:**
- Single clip export only
- No quality/bitrate control
- No format options (MP4 only)

**Phase 2:**
- Basic concatenation (no complex effects during export)
- Limited platform presets

**Future Enhancements:**
- Hardware acceleration (NVENC, VideoToolbox)
- Multiple format support (WebM, MOV)
- Cloud upload integration
- Batch export

---

## Dependencies

- FFmpeg installed/bundled
- fluent-ffmpeg npm package
- Native save dialog (Electron/Tauri)
- Sufficient disk space

---

**Related Documentation:**
- [FFmpeg Integration](../technical/ffmpeg-integration.md) - Complete FFmpeg guide
- [Architecture](../technical/architecture.md) - Export pipeline architecture
