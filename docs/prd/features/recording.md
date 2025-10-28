# Recording Feature

**Version:** 1.0
**Last Updated:** October 27, 2025
**Related Phase:** [Phase 2: Core Features](../phases/phase-2-core-features.md)

---

## Overview

The recording feature enables creators to capture screen, webcam, and audio directly within ClipForge, eliminating the need for external recording software. Recordings automatically add to the timeline for immediate editing.

**Core Value:** One-stop solution for recording and editing, streamlining the creator workflow from capture to export.

## Related Documents

- [MASTER-PRD](../MASTER-PRD.md)
- [Phase 2: Core Features](../phases/phase-2-core-features.md)
- [Architecture](../technical/architecture.md)
- [IPC Communication](../technical/ipc-communication.md)

---

## User Stories

**As a content creator, I want to:**
1. Record my screen so I can capture tutorials and demonstrations
2. Record my webcam so I can add my presence to videos
3. Record screen + webcam simultaneously so I can create picture-in-picture content
4. Record audio from my microphone so my videos have clear narration
5. Have recordings added directly to timeline so I can continue editing immediately

---

## Features Breakdown

### 1. Screen Recording

**Description:** Capture the full screen or specific windows for tutorials and demonstrations.

**Acceptance Criteria:**
- ✓ Full screen capture
- ✓ Window selection (choose specific application)
- ✓ Record button starts/stops capture
- ✓ Recording saves to disk automatically
- ✓ Auto-adds to timeline after recording

**Electron Implementation:**
```javascript
// Main process - Get available sources
const { desktopCapturer } = require('electron');

ipcMain.handle('get-screen-sources', async () => {
  const sources = await desktopCapturer.getSources({
    types: ['window', 'screen'],
    thumbnailSize: { width: 320, height: 240 }
  });
  
  return sources.map(source => ({
    id: source.id,
    name: source.name,
    thumbnail: source.thumbnail.toDataURL()
  }));
});

// Renderer process - Start recording
const startScreenRecording = async (sourceId) => {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      mandatory: {
        chromeMediaSource: 'desktop',
        chromeMediaSourceId: sourceId,
        minWidth: 1280,
        maxWidth: 1920,
        minHeight: 720,
        maxHeight: 1080
      }
    }
  });

  const mediaRecorder = new MediaRecorder(stream, {
    mimeType: 'video/webm;codecs=vp9',
    videoBitsPerSecond: 2500000
  });

  const chunks = [];
  
  mediaRecorder.ondataavailable = (e) => {
    if (e.data.size > 0) {
      chunks.push(e.data);
    }
  };

  mediaRecorder.onstop = async () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const filePath = await saveRecording(blob, 'screen');
    addToTimeline(filePath);
  };

  mediaRecorder.start();
  return mediaRecorder;
};
```

**Alternative (getDisplayMedia):**
```javascript
// Cross-platform alternative using getDisplayMedia
const startScreenRecording = async () => {
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: {
      width: { ideal: 1920 },
      height: { ideal: 1080 },
      frameRate: { ideal: 30 }
    },
    audio: false
  });

  const mediaRecorder = new MediaRecorder(stream);
  // ... rest of implementation
};
```

---

### 2. Webcam Recording

**Description:** Capture video from the user's camera.

**Acceptance Criteria:**
- ✓ Camera device selection (if multiple cameras)
- ✓ Live preview before recording
- ✓ Record button starts/stops capture
- ✓ Recording saves to disk automatically
- ✓ Auto-adds to timeline

**Implementation:**
```javascript
// Get available cameras
const getCameraDevices = async () => {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter(device => device.kind === 'videoinput');
};

// Start webcam recording
const startWebcamRecording = async (deviceId) => {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      deviceId: deviceId ? { exact: deviceId } : undefined,
      width: { ideal: 1920 },
      height: { ideal: 1080 },
      frameRate: { ideal: 30 }
    },
    audio: false
  });

  // Show preview
  const videoElement = document.querySelector('#webcam-preview');
  videoElement.srcObject = stream;

  const mediaRecorder = new MediaRecorder(stream, {
    mimeType: 'video/webm;codecs=vp9'
  });

  const chunks = [];
  mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
  mediaRecorder.onstop = async () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const filePath = await saveRecording(blob, 'webcam');
    addToTimeline(filePath);
    stream.getTracks().forEach(track => track.stop());
  };

  mediaRecorder.start();
  return mediaRecorder;
};
```

---

### 3. Screen + Webcam (Picture-in-Picture)

**Description:** Record screen and webcam simultaneously for tutorial content.

**Acceptance Criteria:**
- ✓ Both streams record simultaneously
- ✓ Picture-in-picture preview during recording
- ✓ Synchronized playback
- ✓ Separate files or combined output
- ✓ Position/size control for webcam overlay

**Implementation (Separate Files):**
```javascript
const startCombinedRecording = async (screenSourceId, cameraDeviceId) => {
  // Get screen stream
  const screenStream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      mandatory: {
        chromeMediaSource: 'desktop',
        chromeMediaSourceId: screenSourceId
      }
    }
  });

  // Get webcam stream
  const webcamStream = await navigator.mediaDevices.getUserMedia({
    video: { deviceId: { exact: cameraDeviceId } },
    audio: false
  });

  // Record screen
  const screenRecorder = new MediaRecorder(screenStream);
  const screenChunks = [];
  screenRecorder.ondataavailable = (e) => screenChunks.push(e.data);

  // Record webcam
  const webcamRecorder = new MediaRecorder(webcamStream);
  const webcamChunks = [];
  webcamRecorder.ondataavailable = (e) => webcamChunks.push(e.data);

  // Start both simultaneously
  const startTime = Date.now();
  screenRecorder.start();
  webcamRecorder.start();

  // Stop both
  const stopRecording = () => {
    screenRecorder.stop();
    webcamRecorder.stop();
  };

  // Handle stop
  Promise.all([
    new Promise(resolve => screenRecorder.onstop = resolve),
    new Promise(resolve => webcamRecorder.onstop = resolve)
  ]).then(async () => {
    const screenBlob = new Blob(screenChunks, { type: 'video/webm' });
    const webcamBlob = new Blob(webcamChunks, { type: 'video/webm' });
    
    const screenPath = await saveRecording(screenBlob, 'screen');
    const webcamPath = await saveRecording(webcamBlob, 'webcam');
    
    // Add to timeline on different tracks
    addToTimeline(screenPath, 'track-1');
    addToTimeline(webcamPath, 'track-2');
  });

  return { screenRecorder, webcamRecorder, stopRecording };
};
```

**Implementation (Combined with Canvas):**
```javascript
const startCombinedRecording = async (screenSourceId, cameraDeviceId) => {
  const screenStream = await getScreenStream(screenSourceId);
  const webcamStream = await getWebcamStream(cameraDeviceId);

  // Create canvas to composite both streams
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');

  // Create video elements for both streams
  const screenVideo = document.createElement('video');
  screenVideo.srcObject = screenStream;
  screenVideo.play();

  const webcamVideo = document.createElement('video');
  webcamVideo.srcObject = webcamStream;
  webcamVideo.play();

  // Composite streams on canvas
  const drawFrame = () => {
    // Draw screen (full canvas)
    ctx.drawImage(screenVideo, 0, 0, 1920, 1080);
    
    // Draw webcam (bottom-right corner, 25% size)
    const wcWidth = 1920 * 0.25;
    const wcHeight = 1080 * 0.25;
    const wcX = 1920 - wcWidth - 20;
    const wcY = 1080 - wcHeight - 20;
    ctx.drawImage(webcamVideo, wcX, wcY, wcWidth, wcHeight);
    
    requestAnimationFrame(drawFrame);
  };
  drawFrame();

  // Capture canvas stream
  const combinedStream = canvas.captureStream(30);
  const mediaRecorder = new MediaRecorder(combinedStream);
  
  const chunks = [];
  mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
  mediaRecorder.onstop = async () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const filePath = await saveRecording(blob, 'combined');
    addToTimeline(filePath);
    
    // Cleanup
    screenStream.getTracks().forEach(t => t.stop());
    webcamStream.getTracks().forEach(t => t.stop());
  };

  mediaRecorder.start();
  return mediaRecorder;
};
```

---

### 4. Audio Capture

**Description:** Record audio from microphone, synchronized with video.

**Acceptance Criteria:**
- ✓ Microphone selection (if multiple mics)
- ✓ Audio level indicator
- ✓ Synchronized with video recording
- ✓ Clear audio quality
- ✓ No drift or sync issues

**Implementation:**
```javascript
// Get available microphones
const getMicrophones = async () => {
  const devices = await navigator.mediaDevices.enumerateDevices();
  return devices.filter(device => device.kind === 'audioinput');
};

// Add audio to video recording
const startRecordingWithAudio = async (screenSourceId, micDeviceId) => {
  // Get video stream
  const videoStream = await getScreenStream(screenSourceId);
  
  // Get audio stream
  const audioStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      deviceId: micDeviceId ? { exact: micDeviceId } : undefined,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    },
    video: false
  });

  // Combine audio and video tracks
  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...audioStream.getAudioTracks()
  ]);

  const mediaRecorder = new MediaRecorder(combinedStream, {
    mimeType: 'video/webm;codecs=vp9,opus'
  });

  // ... recording implementation
};

// Audio level meter
const AudioLevelMeter = ({ stream }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      analyser.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
      const level = average / 255;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = level > 0.8 ? '#f00' : '#0f0';
      ctx.fillRect(0, 0, canvas.width * level, canvas.height);

      requestAnimationFrame(draw);
    };
    draw();

    return () => audioContext.close();
  }, [stream]);

  return <canvas ref={canvasRef} width={200} height={20} />;
};
```

---

## Recording UI Component

```javascript
const RecordingPanel = () => {
  const [recordingMode, setRecordingMode] = useState('screen'); // 'screen', 'webcam', 'both'
  const [isRecording, setIsRecording] = useState(false);
  const [screenSources, setScreenSources] = useState([]);
  const [cameras, setCameras] = useState([]);
  const [microphones, setMicrophones] = useState([]);
  const [selectedSource, setSelectedSource] = useState(null);
  const [selectedCamera, setSelectedCamera] = useState(null);
  const [selectedMic, setSelectedMic] = useState(null);
  const [recorder, setRecorder] = useState(null);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    // Load devices on mount
    loadDevices();
  }, []);

  const loadDevices = async () => {
    const sources = await window.electron.getScreenSources();
    const cams = await getCameraDevices();
    const mics = await getMicrophones();
    
    setScreenSources(sources);
    setCameras(cams);
    setMicrophones(mics);
    
    if (sources.length > 0) setSelectedSource(sources[0].id);
    if (cams.length > 0) setSelectedCamera(cams[0].deviceId);
    if (mics.length > 0) setSelectedMic(mics[0].deviceId);
  };

  const startRecording = async () => {
    let rec;
    
    if (recordingMode === 'screen') {
      rec = await startScreenRecording(selectedSource, selectedMic);
    } else if (recordingMode === 'webcam') {
      rec = await startWebcamRecording(selectedCamera, selectedMic);
    } else if (recordingMode === 'both') {
      rec = await startCombinedRecording(selectedSource, selectedCamera, selectedMic);
    }
    
    setRecorder(rec);
    setIsRecording(true);
    
    // Start timer
    const startTime = Date.now();
    const timer = setInterval(() => {
      setDuration(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    
    rec.onstop = () => {
      clearInterval(timer);
      setIsRecording(false);
      setDuration(0);
    };
  };

  const stopRecording = () => {
    if (recorder) {
      recorder.stop();
    }
  };

  return (
    <div className="recording-panel">
      <h3>Recording</h3>
      
      {/* Mode Selection */}
      <div className="mode-selection">
        <button 
          className={recordingMode === 'screen' ? 'active' : ''}
          onClick={() => setRecordingMode('screen')}
        >
          Screen
        </button>
        <button 
          className={recordingMode === 'webcam' ? 'active' : ''}
          onClick={() => setRecordingMode('webcam')}
        >
          Webcam
        </button>
        <button 
          className={recordingMode === 'both' ? 'active' : ''}
          onClick={() => setRecordingMode('both')}
        >
          Screen + Webcam
        </button>
      </div>

      {/* Source Selection */}
      {(recordingMode === 'screen' || recordingMode === 'both') && (
        <select value={selectedSource} onChange={(e) => setSelectedSource(e.target.value)}>
          {screenSources.map(source => (
            <option key={source.id} value={source.id}>{source.name}</option>
          ))}
        </select>
      )}

      {(recordingMode === 'webcam' || recordingMode === 'both') && (
        <select value={selectedCamera} onChange={(e) => setSelectedCamera(e.target.value)}>
          {cameras.map(cam => (
            <option key={cam.deviceId} value={cam.deviceId}>{cam.label}</option>
          ))}
        </select>
      )}

      {/* Microphone Selection */}
      <select value={selectedMic} onChange={(e) => setSelectedMic(e.target.value)}>
        <option value="">No Audio</option>
        {microphones.map(mic => (
          <option key={mic.deviceId} value={mic.deviceId}>{mic.label}</option>
        ))}
      </select>

      {/* Recording Controls */}
      <div className="recording-controls">
        {!isRecording ? (
          <button onClick={startRecording} className="record-btn">
            ● Record
          </button>
        ) : (
          <>
            <button onClick={stopRecording} className="stop-btn">
              ■ Stop
            </button>
            <span className="duration">{formatDuration(duration)}</span>
          </>
        )}
      </div>
    </div>
  );
};
```

---

## Saving Recordings

```javascript
// Save recording to disk
const saveRecording = async (blob, type) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${type}-recording-${timestamp}.webm`;
  
  // Convert blob to buffer
  const buffer = await blob.arrayBuffer();
  
  // Save via IPC to main process
  const filePath = await window.electron.saveRecording(filename, buffer);
  
  return filePath;
};

// Main process IPC handler
ipcMain.handle('save-recording', async (event, filename, buffer) => {
  const { app } = require('electron');
  const recordingsDir = path.join(app.getPath('videos'), 'ClipForge Recordings');
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(recordingsDir)) {
    fs.mkdirSync(recordingsDir, { recursive: true });
  }
  
  const filePath = path.join(recordingsDir, filename);
  fs.writeFileSync(filePath, Buffer.from(buffer));
  
  return filePath;
});
```

---

## Testing Checklist

- [ ] Screen recording captures full screen
- [ ] Screen recording captures specific window
- [ ] Window selection shows all available windows
- [ ] Webcam recording accesses camera
- [ ] Camera selection shows all available cameras
- [ ] Webcam preview displays before recording
- [ ] Audio recording captures microphone
- [ ] Microphone selection shows all available mics
- [ ] Audio level meter shows real-time levels
- [ ] Screen + webcam records simultaneously
- [ ] Both streams are synchronized
- [ ] Recordings save to disk automatically
- [ ] Recordings auto-add to timeline
- [ ] Recording timer displays correctly
- [ ] Stop button ends recording cleanly
- [ ] Multiple recordings work consecutively
- [ ] Permissions requested on first use
- [ ] Error handling for denied permissions

---

## Known Limitations

- WebM format only (convert to MP4 during export)
- Maximum recording length: Limited by disk space
- No pause/resume during recording
- No recording annotations (markers, highlights)

---

## Dependencies

**Browser APIs:**
- navigator.mediaDevices.getUserMedia
- navigator.mediaDevices.getDisplayMedia (alternative to desktopCapturer)
- MediaRecorder API
- Web Audio API (for level meter)

**Electron APIs:**
- desktopCapturer (for screen sources)
- dialog (for permissions)

**Permissions:**
- Camera access
- Microphone access
- Screen recording permission (macOS)

---

**Next Steps:**
- Implement screen recording in Phase 2 Day 3 morning
- Test on both macOS and Windows
- Handle permission errors gracefully

---

**Related Documentation:**
- [IPC Communication](../technical/ipc-communication.md) - Recording IPC handlers
- [Architecture](../technical/architecture.md) - Media stream handling
