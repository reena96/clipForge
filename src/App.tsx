import { useEffect, useRef } from 'react';
import styles from './App.module.css';
import { useKeyboardShortcuts, Shortcut } from './hooks/useKeyboardShortcuts';
import { useTimelineStore } from './store/timelineStore';
import { TimelineEditor } from './components/Timeline/TimelineEditor';
import { TimelineMinimap } from './components/Timeline/TimelineMinimap';
import { TimelineControls } from './components/Timeline/TimelineControls';
import { ZoomControls } from './components/Timeline/ZoomControls';

const FPS = 30;
const FRAME_DURATION = 1 / FPS; // ~0.033 seconds

function App() {
  const { undo, redo, canUndo, canRedo, setPlayhead, setZoom, addClip, splitClip, removeClip } =
    useTimelineStore();
  const { playhead, zoom, clips } = useTimelineStore((state) => state.history.present);

  // Track whether demo clips have been initialized (survives strict mode's double execution)
  const demoClipsInitialized = useRef(false);

  // Add demo clips on mount (only once, even in React strict mode)
  useEffect(() => {
    console.log('[App] useEffect running, demoClipsInitialized:', demoClipsInitialized.current, 'clips.length:', clips.length);

    if (demoClipsInitialized.current) {
      console.log('[App] Already initialized, skipping');
      return; // Already initialized, skip entirely
    }

    demoClipsInitialized.current = true;
    console.log('[App] Setting demoClipsInitialized to true');

    // Check for duplicate clips (from old localStorage/recovery data)
    const clipIds = clips.map(c => c.id);
    const hasDuplicates = clipIds.length !== new Set(clipIds).size;

    if (hasDuplicates) {
      console.warn('[App] Duplicate clips detected! Clearing localStorage and reloading...');
      localStorage.clear();
      window.location.reload();
      return;
    }

    // Only add clips if none exist
    if (clips.length === 0) {
      console.log('[App] Adding demo clips');
      addClip({
        id: 'clip-1',
        mediaId: 'demo-video-1',
        trackId: 'main',
        startTime: 0,
        duration: 10,
        trimStart: 0,
        trimEnd: 0,
      });
      addClip({
        id: 'clip-2',
        mediaId: 'demo-video-2',
        trackId: 'main',
        startTime: 10,
        duration: 8,
        trimStart: 0,
        trimEnd: 0,
      });
      addClip({
        id: 'clip-3',
        mediaId: 'demo-overlay',
        trackId: 'overlay',
        startTime: 5,
        duration: 6,
        trimStart: 0,
        trimEnd: 0,
      });
    } else {
      console.log('[App] Clips already exist, not adding');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  // Debug: log clips whenever they change
  useEffect(() => {
    console.log('[App] Clips updated:', clips.length, clips);
  }, [clips]);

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
  ];

  useKeyboardShortcuts(shortcuts);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1>ClipForge</h1>
        <p>Timeline Editor with Undo/Redo</p>
      </header>

      <main className={styles.main}>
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
            <strong>Keyboard Shortcuts:</strong> Cmd/Ctrl+Z (Undo) | Cmd/Ctrl+Shift+Z (Redo) |
            ←/→ (Frame step) | Shift+←/→ (1s jump) | +/- (Zoom) | B (Split) | Delete (Remove)
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;
