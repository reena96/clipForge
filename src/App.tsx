import { useEffect, useRef, useState } from 'react';
import styles from './App.module.css';
import { useKeyboardShortcuts, Shortcut } from './hooks/useKeyboardShortcuts';
import { useTimelineStore } from './store/timelineStore';
import { usePlaybackStore, SPEED_OPTIONS } from './store/playbackStore';
import { initializeExportListeners } from './store/exportStore';
import { TimelineEditor } from './components/Timeline/TimelineEditor';
import { TimelineMinimap } from './components/Timeline/TimelineMinimap';
import { TimelineControls } from './components/Timeline/TimelineControls';
import { ZoomControls } from './components/Timeline/ZoomControls';
import { VideoPlayer } from './components/Playback/VideoPlayer';
import { PlaybackControls } from './components/Playback/PlaybackControls';
import { ResizableDivider } from './components/ResizableDivider/ResizableDivider';
import { RecordingControls } from './components/Recording/RecordingControls';
import { ExportDialog } from './components/Export/ExportDialog';
import { ExportProgress } from './components/Export/ExportProgress';

const FPS = 30;
const FRAME_DURATION = 1 / FPS; // ~0.033 seconds

// Calculate initial video height (65% of viewport height, clamped)
const calculateInitialHeight = () => {
  const viewportHeight = window.innerHeight - 80; // Subtract header height
  const initialHeight = viewportHeight * 0.65; // 65% for video, 35% for timeline
  return Math.max(280, Math.min(800, initialHeight));
};

function App() {
  const { undo, redo, canUndo, canRedo, setPlayhead, setZoom, addClip, splitClip, removeClip } =
    useTimelineStore();
  const { playhead, zoom, clips } = useTimelineStore((state) => state.history.present);
  const { togglePlayPause, playbackSpeed, setSpeed } = usePlaybackStore();

  // Track video height for resizable layout
  const [videoHeight, setVideoHeight] = useState(calculateInitialHeight());

  // Track whether demo clips have been initialized (survives strict mode's double execution)
  const demoClipsInitialized = useRef(false);

  // Track export dialog visibility
  const [showExportDialog, setShowExportDialog] = useState(false);

  // Add demo clips on mount (only once, even in React strict mode)
  useEffect(() => {
    if (demoClipsInitialized.current) {
      return; // Already initialized, skip entirely
    }

    demoClipsInitialized.current = true;

    // Check for duplicate clips (from old localStorage/recovery data)
    const clipIds = clips.map(c => c.id);
    const hasDuplicates = clipIds.length !== new Set(clipIds).size;

    if (hasDuplicates) {
      // Clean up corrupted state
      localStorage.clear();
      window.location.reload();
      return;
    }

    // Only add clips if none exist
    if (clips.length === 0) {
      // Use the actual Big Buck Bunny video for demo clips
      const demoVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

      addClip({
        id: 'clip-1',
        mediaId: demoVideoUrl,
        trackId: 'main',
        startTime: 0,
        duration: 10,
        trimStart: 0,
        trimEnd: 0,
      });
      addClip({
        id: 'clip-2',
        mediaId: demoVideoUrl,
        trackId: 'main',
        startTime: 10,
        duration: 8,
        trimStart: 0,
        trimEnd: 0,
      });
      addClip({
        id: 'clip-3',
        mediaId: demoVideoUrl,
        trackId: 'overlay',
        startTime: 5,
        duration: 6,
        trimStart: 0,
        trimEnd: 0,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  // Initialize export event listeners
  useEffect(() => {
    initializeExportListeners();
  }, []);

  // Keyboard shortcuts
  const shortcuts: Shortcut[] = [
    // Undo/Redo
    {
      key: 'z',
      ctrl: true,
      shift: false,
      description: 'Undo',
      handler: () => {
        if (canUndo()) {
          undo();
        }
      },
    },
    {
      key: 'z',
      ctrl: true,
      shift: true,
      description: 'Redo',
      handler: () => {
        if (canRedo()) {
          redo();
        }
      },
    },

    // Frame-by-frame stepping
    {
      key: 'ArrowLeft',
      description: 'Previous frame',
      handler: () => {
        setPlayhead(Math.max(0, playhead - FRAME_DURATION));
      },
    },
    {
      key: 'ArrowRight',
      description: 'Next frame',
      handler: () => {
        setPlayhead(playhead + FRAME_DURATION);
      },
    },
    {
      key: 'ArrowLeft',
      shift: true,
      description: 'Jump back 1 second',
      handler: () => {
        setPlayhead(Math.max(0, playhead - 1));
      },
    },
    {
      key: 'ArrowRight',
      shift: true,
      description: 'Jump forward 1 second',
      handler: () => {
        setPlayhead(playhead + 1);
      },
    },

    // Zoom controls
    {
      key: '=',
      description: 'Zoom in',
      handler: () => {
        setZoom(Math.min(200, zoom * 1.2));
      },
    },
    {
      key: '-',
      description: 'Zoom out',
      handler: () => {
        setZoom(Math.max(10, zoom / 1.2));
      },
    },

    // Clip operations
    {
      key: 'b',
      description: 'Split clip at playhead',
      handler: () => {
        const clipsAtPlayhead = clips.filter(
          (c) =>
            c.startTime <= playhead &&
            c.startTime + c.duration - c.trimStart - c.trimEnd >= playhead
        );
        if (clipsAtPlayhead.length > 0) {
          splitClip(clipsAtPlayhead[0].id, playhead);
        }
      },
    },
    {
      key: 'Delete',
      description: 'Delete selected clip',
      handler: () => {
        // For demo: delete clip at playhead
        const clipsAtPlayhead = clips.filter(
          (c) =>
            c.startTime <= playhead &&
            c.startTime + c.duration - c.trimStart - c.trimEnd >= playhead
        );
        if (clipsAtPlayhead.length > 0) {
          removeClip(clipsAtPlayhead[0].id);
        }
      },
    },

    // Playback controls
    {
      key: ' ',
      description: 'Play/Pause',
      handler: () => {
        togglePlayPause();
      },
    },

    // Export
    {
      key: 'e',
      ctrl: true,
      description: 'Export video',
      handler: () => {
        setShowExportDialog(true);
      },
    },
    {
      key: ',',
      shift: true, // Shift+< (< is Shift+,)
      description: 'Decrease speed',
      handler: () => {
        const currentIndex = SPEED_OPTIONS.indexOf(playbackSpeed);
        if (currentIndex > 0) {
          setSpeed(SPEED_OPTIONS[currentIndex - 1]);
        }
      },
    },
    {
      key: '.',
      shift: true, // Shift+> (> is Shift+.)
      description: 'Increase speed',
      handler: () => {
        const currentIndex = SPEED_OPTIONS.indexOf(playbackSpeed);
        if (currentIndex < SPEED_OPTIONS.length - 1) {
          setSpeed(SPEED_OPTIONS[currentIndex + 1]);
        }
      },
    },
  ];

  useKeyboardShortcuts(shortcuts);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1>ClipForge</h1>
        <p>Video Editor with Playback</p>
      </header>

      <main className={styles.main}>
        <div className={styles.videoSection} style={{ height: `${videoHeight}px` }}>
          <VideoPlayer />
          <PlaybackControls />
          <RecordingControls />
        </div>

        <ResizableDivider
          onResize={setVideoHeight}
          minVideoHeight={280}
          maxVideoHeight={Math.min(800, window.innerHeight * 0.8)}
        />

        <div className={styles.timelineSection}>
          <div className={styles.controlsRow}>
            <TimelineControls />
            <ZoomControls />
          </div>

          <TimelineMinimap />

          <TimelineEditor />
        </div>

        <div className={styles.helpText}>
          <p>
            <strong>Keyboard Shortcuts:</strong> Space (Play/Pause) | Shift+&lt;/&gt; (Speed) |
            Cmd/Ctrl+Z (Undo) | Cmd/Ctrl+Shift+Z (Redo) | ←/→ (Frame step) |
            Shift+←/→ (1s jump) | +/- (Zoom) | B (Split) | Delete (Remove) |
            Cmd/Ctrl+E (Export)
          </p>
        </div>
      </main>

      {/* Export Dialog */}
      {showExportDialog && (
        <ExportDialog onClose={() => setShowExportDialog(false)} />
      )}

      {/* Export Progress Overlay */}
      <ExportProgress />
    </div>
  );
}

export default App;
