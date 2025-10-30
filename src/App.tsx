import { useEffect, useRef, useState } from 'react';
import { DndContext, DragOverlay, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import styles from './App.module.css';
import { useKeyboardShortcuts, Shortcut } from './hooks/useKeyboardShortcuts';
import { useTimelineStore, TimelineClip } from './store/timelineStore';
import { usePlaybackStore, SPEED_OPTIONS } from './store/playbackStore';
import { useMediaLibraryStore, MediaItem } from './store/mediaLibraryStore';
import { useProjectStore } from './store/projectStore';
import { useAutoSave } from './hooks/useAutoSave';
import { initializeExportListeners } from './store/exportStore';
import { debugLog } from './utils/debug';
import { snapToValidPosition, getClipEffectiveDuration, clipContainsTime } from './utils/timelineUtils';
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
import { MediaLibrary } from './components/MediaLibrary/MediaLibrary';
import { DraggableClip } from './components/Timeline/DraggableClip';
import { ClipContextMenu } from './components/Timeline/ClipContextMenu';
import { WelcomeScreen } from './components/Project/WelcomeScreen';
import { NewProjectDialog } from './components/Project/NewProjectDialog';
import { AppNavigation } from './components/Navigation/AppNavigation';
import { ShortcutLegend } from './components/ShortcutLegend/ShortcutLegend';

const FPS = 30;
const FRAME_DURATION = 1 / FPS; // ~0.033 seconds

// Calculate initial video height (65% of viewport height, clamped)
const calculateInitialHeight = () => {
  const viewportHeight = window.innerHeight - 80; // Subtract header height
  const initialHeight = viewportHeight * 0.65; // 65% for video, 35% for timeline
  return Math.max(280, Math.min(800, initialHeight));
};

function App() {
  const { undo, redo, canUndo, canRedo, setPlayhead, setZoom, addClip, splitClip, removeClip, moveClip } =
    useTimelineStore();
  const { playhead, zoom, clips } = useTimelineStore((state) => state.history.present);
  const { togglePlayPause, playbackSpeed, setSpeed } = usePlaybackStore();
  const { setViewMode } = useMediaLibraryStore();
  const { currentProject, saveProject } = useProjectStore();

  // Track video height for resizable layout
  const [videoHeight, setVideoHeight] = useState(calculateInitialHeight());

  // Track active drag items
  const [activeClip, setActiveClip] = useState<TimelineClip | null>(null);
  const [activeMedia, setActiveMedia] = useState<MediaItem | null>(null);

  // Track whether demo clips have been initialized (survives strict mode's double execution)
  const demoClipsInitialized = useRef(false);

  // Track export dialog visibility
  const [showExportDialog, setShowExportDialog] = useState(false);

  // Track new project dialog visibility
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);

  // Track keyboard shortcuts dialog visibility
  const [showShortcutsDialog, setShowShortcutsDialog] = useState(false);

  // Track panel visibility
  const [showMediaLibrary, setShowMediaLibrary] = useState(true);

  // Track clipboard for cut/copy/paste
  const [clipboardClip, setClipboardClip] = useState<TimelineClip | null>(null);
  const [clipboardAction, setClipboardAction] = useState<'cut' | 'copy' | null>(null);

  // Track context menu state
  const [contextMenu, setContextMenu] = useState<{
    clip: TimelineClip;
    position: { x: number; y: number };
  } | null>(null);

  // Initialize auto-save system
  useAutoSave(() => {
    // Get all state that needs to be saved
    const timelineState = useTimelineStore.getState().history.present;
    const mediaLibraryState = useMediaLibraryStore.getState().items;

    // Save to project if one is open
    if (currentProject) {
      const projectData = JSON.stringify({
        timeline: timelineState,
        mediaLibrary: mediaLibraryState,
      });
      saveProject(projectData);
    }

    return {
      timeline: timelineState,
      mediaLibrary: mediaLibraryState,
    };
  });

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

    // Demo clips removed - start with empty timeline
    // Users can import their own media from the Media Library
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  // Initialize export event listeners
  useEffect(() => {
    initializeExportListeners();
  }, []);

  // Drag and drop handlers
  const handleDragStart = (event: DragStartEvent) => {
    const clip = event.active.data.current?.clip as TimelineClip | undefined;
    const mediaItem = event.active.data.current?.mediaItem as MediaItem | undefined;

    debugLog('DRAG_DROP', 'Drag start:', { clip, mediaItem });

    if (clip) {
      setActiveClip(clip);
    } else if (mediaItem) {
      setActiveMedia(mediaItem);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta, over } = event;
    const clip = active.data.current?.clip as TimelineClip | undefined;
    const mediaItem = active.data.current?.mediaItem as MediaItem | undefined;

    debugLog('DRAG_DROP', 'Drag end:', { clip, mediaItem, over, delta });

    // Case 1: Dragging an existing clip
    if (clip) {
      // Calculate desired start time based on delta
      const timeOffset = delta.x / zoom;
      const desiredStartTime = clip.startTime + timeOffset;

      // Determine track based on vertical delta
      let newTrackId = clip.trackId;
      const TRACK_HEIGHT = 60; // Match your timeline track height
      if (Math.abs(delta.y) > TRACK_HEIGHT / 2) {
        // Switched tracks
        if (delta.y > 0 && clip.trackId === 'main') {
          newTrackId = 'overlay';
        } else if (delta.y < 0 && clip.trackId === 'overlay') {
          newTrackId = 'main';
        }
      }

      // Apply smart snapping to prevent overlaps
      const clipDuration = getClipEffectiveDuration(clip);
      const snappedStartTime = snapToValidPosition(
        desiredStartTime,
        clipDuration,
        newTrackId,
        clips,
        clip.id // Exclude current clip from collision detection
      );

      debugLog('DRAG_DROP', 'Clip snapped:', {
        desired: desiredStartTime.toFixed(2),
        snapped: snappedStartTime.toFixed(2),
        adjusted: snappedStartTime !== desiredStartTime
      });

      moveClip(clip.id, snappedStartTime, newTrackId);
      setActiveClip(null);
    }
    // Case 2: Dragging media from library
    else if (mediaItem) {
      debugLog('DRAG_DROP', 'Dropping media item:', mediaItem);

      // Get the drop position on the timeline
      const timelineContainer = document.querySelector('[data-timeline-container]');
      if (!timelineContainer) {
        console.error('Timeline container not found');
        setActiveMedia(null);
        return;
      }

      const rect = timelineContainer.getBoundingClientRect();

      // Get drop position from final mouse position
      let dropX = 0;
      if (event.activatorEvent instanceof MouseEvent) {
        dropX = event.activatorEvent.clientX - rect.left + delta.x;
      }

      const desiredStartTime = Math.max(0, dropX / zoom);

      // Determine track based on drop Y position
      let trackId: 'main' | 'overlay' = 'main';
      const dropY = event.activatorEvent instanceof MouseEvent
        ? event.activatorEvent.clientY - rect.top + delta.y
        : 30;

      // Main track is at ~30-90px (ruler is 30px, track is 60px)
      // Overlay track is at ~92-152px
      if (dropY > 90) {
        trackId = 'overlay';
      }

      // Apply smart snapping to prevent overlaps
      const snappedStartTime = snapToValidPosition(
        desiredStartTime,
        mediaItem.duration,
        trackId,
        clips
      );

      debugLog('DRAG_DROP', 'Creating clip from media:', {
        mediaItem: {
          id: mediaItem.id,
          name: mediaItem.name,
          duration: mediaItem.duration,
          path: mediaItem.path
        },
        desired: desiredStartTime.toFixed(2),
        snapped: snappedStartTime.toFixed(2),
        adjusted: snappedStartTime !== desiredStartTime,
        trackId,
        dropX,
        dropY,
        zoom
      });

      // Validate media duration before creating clip
      if (!mediaItem.duration || mediaItem.duration <= 0) {
        console.error('Cannot create clip: media item has invalid duration', {
          mediaId: mediaItem.id,
          name: mediaItem.name,
          duration: mediaItem.duration
        });
        alert(`Cannot add "${mediaItem.name}" to timeline: invalid duration (${mediaItem.duration}s). The file may be corrupted.`);
        setActiveMedia(null);
        return;
      }

      // Create new clip from media item
      const newClip: TimelineClip = {
        id: `clip-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        mediaId: mediaItem.id,
        trackId: trackId,
        startTime: snappedStartTime,
        duration: mediaItem.duration,
        trimStart: 0,
        trimEnd: 0,
      };

      try {
        addClip(newClip);
        debugLog('DRAG_DROP', 'Clip created successfully:', newClip);
      } catch (error) {
        console.error('Failed to add clip to timeline:', error);
        alert(`Failed to add clip to timeline: ${error instanceof Error ? error.message : String(error)}`);
      }
      setActiveMedia(null);
    } else {
      setActiveClip(null);
      setActiveMedia(null);
    }
  };

  const handleDragCancel = () => {
    setActiveClip(null);
    setActiveMedia(null);
  };

  // Project handlers
  const handleCreateProject = (name: string, width: number, height: number, frameRate: number) => {
    // Clear timeline and media library for new project
    const { removeAllClips } = useTimelineStore.getState();
    const { clearAllMedia } = useMediaLibraryStore.getState();

    removeAllClips();
    clearAllMedia();

    // Create new project
    const { createProject } = useProjectStore.getState();
    createProject(name, width, height, frameRate);
  };

  const handleSaveProject = () => {
    if (!currentProject) return;

    const timelineState = useTimelineStore.getState().history.present;
    const mediaLibraryState = useMediaLibraryStore.getState().items;

    const projectData = JSON.stringify({
      timeline: timelineState,
      mediaLibrary: mediaLibraryState,
    });

    saveProject(projectData);
    debugLog('Project saved manually');
  };

  // Context menu handlers
  const handleClipContextMenu = (clip: TimelineClip, e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({
      clip,
      position: { x: e.clientX, y: e.clientY },
    });
  };

  const handleClipPlay = (clip: TimelineClip) => {
    // Move playhead to clip start and play
    setPlayhead(clip.startTime);
    togglePlayPause();
  };

  const handleClipCut = (clip: TimelineClip) => {
    setClipboardClip(clip);
    setClipboardAction('cut');
  };

  const handleClipCopy = (clip: TimelineClip) => {
    setClipboardClip(clip);
    setClipboardAction('copy');
  };

  const handleClipPaste = () => {
    if (!clipboardClip) return;

    // Create a new clip at the playhead position
    const newClip: TimelineClip = {
      ...clipboardClip,
      id: `clip-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      startTime: playhead,
    };

    addClip(newClip);

    // If it was a cut operation, remove the original clip
    if (clipboardAction === 'cut') {
      removeClip(clipboardClip.id);
      setClipboardClip(null);
      setClipboardAction(null);
    }
  };

  const handleClipDelete = (clip: TimelineClip) => {
    removeClip(clip.id);
  };

  const handleClipSplit = (clip: TimelineClip) => {
    // Move playhead to clip if not already there
    if (!clipContainsTime(clip, playhead)) {
      setPlayhead(clip.startTime + (getClipEffectiveDuration(clip) / 2));
    }
    splitClip(clip.id, playhead);
  };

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

    // Project operations
    {
      key: 's',
      ctrl: true,
      description: 'Save project',
      handler: () => {
        handleSaveProject();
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
      key: 'x',
      ctrl: true,
      description: 'Cut clip',
      handler: () => {
        const clipsAtPlayhead = clips.filter((c) => clipContainsTime(c, playhead));
        if (clipsAtPlayhead.length > 0) {
          handleClipCut(clipsAtPlayhead[0]);
        }
      },
    },
    {
      key: 'c',
      ctrl: true,
      description: 'Copy clip',
      handler: () => {
        const clipsAtPlayhead = clips.filter((c) => clipContainsTime(c, playhead));
        if (clipsAtPlayhead.length > 0) {
          handleClipCopy(clipsAtPlayhead[0]);
        }
      },
    },
    {
      key: 'v',
      ctrl: true,
      description: 'Paste clip',
      handler: () => {
        if (clipboardClip) {
          handleClipPaste();
        }
      },
    },
    {
      key: 'b',
      description: 'Split clip at playhead',
      handler: () => {
        const clipsAtPlayhead = clips.filter((c) => clipContainsTime(c, playhead));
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
        const clipsAtPlayhead = clips.filter((c) => clipContainsTime(c, playhead));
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

    // Media Library View Switching
    {
      key: '1',
      ctrl: true,
      description: 'Switch to grid view',
      handler: () => {
        setViewMode('grid');
      },
    },
    {
      key: '2',
      ctrl: true,
      description: 'Switch to list view',
      handler: () => {
        setViewMode('list');
      },
    },
  ];

  useKeyboardShortcuts(shortcuts);

  // Show welcome screen if no project is open
  if (!currentProject) {
    return <WelcomeScreen />;
  }

  return (
    <DndContext
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className={styles.app}>
        <AppNavigation
          onNewProject={() => setShowNewProjectDialog(true)}
          onSave={handleSaveProject}
          onExport={() => setShowExportDialog(true)}
          onUndo={undo}
          onRedo={redo}
          onCut={() => {
            const clipsAtPlayhead = clips.filter((c) => clipContainsTime(c, playhead));
            if (clipsAtPlayhead.length > 0) handleClipCut(clipsAtPlayhead[0]);
          }}
          onCopy={() => {
            const clipsAtPlayhead = clips.filter((c) => clipContainsTime(c, playhead));
            if (clipsAtPlayhead.length > 0) handleClipCopy(clipsAtPlayhead[0]);
          }}
          onPaste={handleClipPaste}
          onSplitClip={() => {
            const clipsAtPlayhead = clips.filter((c) => clipContainsTime(c, playhead));
            if (clipsAtPlayhead.length > 0) splitClip(clipsAtPlayhead[0].id, playhead);
          }}
          onDeleteClip={() => {
            const clipsAtPlayhead = clips.filter((c) => clipContainsTime(c, playhead));
            if (clipsAtPlayhead.length > 0) removeClip(clipsAtPlayhead[0].id);
          }}
          onClearTimeline={() => {
            if (confirm('Are you sure you want to clear all clips from the timeline? This cannot be undone.')) {
              const { removeAllClips } = useTimelineStore.getState();
              removeAllClips();
            }
          }}
          onShowShortcuts={() => setShowShortcutsDialog(true)}
          onToggleMediaLibrary={() => setShowMediaLibrary(!showMediaLibrary)}
          canUndo={canUndo}
          canRedo={canRedo}
        />

        <main className={styles.main}>
          <div className={styles.contentRow}>
            {showMediaLibrary && (
              <div className={styles.mediaLibrarySection}>
                <MediaLibrary />
              </div>
            )}

            <div className={styles.mainContent}>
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

                <TimelineEditor
                  onClipContextMenu={handleClipContextMenu}
                />
              </div>
            </div>
          </div>

          <div className={styles.helpText}>
            <p>
              <strong>Keyboard Shortcuts:</strong> Space (Play/Pause) | Shift+&lt;/&gt; (Speed) |
              Cmd/Ctrl+Z (Undo) | Cmd/Ctrl+Shift+Z (Redo) | ←/→ (Frame step) |
              Shift+←/→ (1s jump) | +/- (Zoom) | B (Split) | Delete (Remove) |
              Cmd/Ctrl+X (Cut) | Cmd/Ctrl+C (Copy) | Cmd/Ctrl+V (Paste) |
              Cmd/Ctrl+E (Export) | Cmd/Ctrl+1 (Grid) | Cmd/Ctrl+2 (List)
            </p>
          </div>
        </main>

        {/* New Project Dialog */}
        {showNewProjectDialog && (
          <NewProjectDialog
            onClose={() => setShowNewProjectDialog(false)}
            onCreate={handleCreateProject}
          />
        )}

        {/* Export Dialog */}
        {showExportDialog && (
          <ExportDialog onClose={() => setShowExportDialog(false)} />
        )}

        {/* Export Progress Overlay */}
        <ExportProgress />

        {/* Keyboard Shortcuts Dialog */}
        {showShortcutsDialog && (
          <ShortcutLegend
            shortcuts={shortcuts}
            onClose={() => setShowShortcutsDialog(false)}
          />
        )}

        {/* Clip Context Menu */}
        {contextMenu && (
          <ClipContextMenu
            clip={contextMenu.clip}
            position={contextMenu.position}
            onClose={() => setContextMenu(null)}
            onPlay={handleClipPlay}
            onCut={handleClipCut}
            onCopy={handleClipCopy}
            onPaste={handleClipPaste}
            onDelete={handleClipDelete}
            onSplit={handleClipSplit}
            canPaste={clipboardClip !== null}
          />
        )}
      </div>

      {/* Drag Ghost Preview */}
      <DragOverlay>
        {activeClip && (
          <div style={{ opacity: 0.7 }}>
            <DraggableClip clip={activeClip} zoom={zoom} isOverlay={true} />
          </div>
        )}
        {activeMedia && (
          <div style={{
            opacity: 0.7,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px',
            background: 'rgba(44, 44, 46, 0.9)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(72, 72, 74, 0.6)',
            borderRadius: '8px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
          }}>
            <img src={activeMedia.thumbnailPath} alt={activeMedia.name} style={{ width: '64px', height: '36px', objectFit: 'cover', borderRadius: '4px' }} />
            <span style={{ color: 'white', fontSize: '14px', fontWeight: 500, maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeMedia.name}
            </span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

export default App;
