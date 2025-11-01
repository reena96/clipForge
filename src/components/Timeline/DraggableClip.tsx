import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { TimelineClip, useTimelineStore } from '@/store/timelineStore';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
import { SPACING } from '@/constants/theme';
import { debugLog } from '@/utils/debug';
import styles from './DraggableClip.module.css';
import { useState, useRef, useEffect } from 'react';

interface DraggableClipProps {
  clip: TimelineClip;
  zoom: number;
  isOverlay?: boolean; // True when rendered in DragOverlay
  onContextMenu?: (clip: TimelineClip, e: React.MouseEvent) => void;
}

type TrimHandle = 'left' | 'right' | null;

/**
 * DraggableClip Component
 *
 * A draggable clip element on the timeline.
 * Supports drag-and-drop repositioning with visual feedback.
 *
 * Features:
 * - Drag to reposition
 * - Trim handles on left/right edges for trimming
 * - 70% opacity ghost preview during drag
 * - Smooth transitions
 */
export function DraggableClip({ clip, zoom, isOverlay = false, onContextMenu }: DraggableClipProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: clip.id,
    data: { clip },
  });

  const [trimming, setTrimming] = useState<TrimHandle>(null);
  const [hoverHandle, setHoverHandle] = useState<TrimHandle>(null);
  const trimStartRef = useRef({
    x: 0,
    trimStart: clip.trimStart,
    trimEnd: clip.trimEnd,
    startTime: clip.startTime
  });
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const trimClip = useTimelineStore((state) => state.trimClip);
  const moveClip = useTimelineStore((state) => state.moveClip);

  // Get media item name for display
  const getItemById = useMediaLibraryStore((state) => state.getItemById);
  const mediaItem = getItemById(clip.mediaId);
  const displayName = mediaItem?.name || 'Unknown';

  // Debug logging for invalid clips
  useEffect(() => {
    if (!mediaItem) {
      debugLog('CLIP', '⚠️ Media item not found for clip', {
        clipId: clip.id,
        mediaId: clip.mediaId,
        availableItems: useMediaLibraryStore.getState().items.map(i => i.id)
      });
    }
    if (clip.duration <= 0) {
      debugLog('CLIP', '⚠️ Clip has invalid duration', {
        clipId: clip.id,
        duration: clip.duration,
        mediaId: clip.mediaId
      });
    }
  }, [clip.id, clip.mediaId, clip.duration, mediaItem]);

  // Clear hover timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  const effectiveDuration = clip.duration - clip.trimStart - clip.trimEnd;
  const width = Math.max(effectiveDuration * zoom, 50); // Minimum 50px width for visibility

  // Account for 30px ruler at top of timeline
  const rulerHeight = 30;

  // When in DragOverlay, don't apply positioning - DragOverlay handles it
  const left = isOverlay ? 0 : clip.startTime * zoom;
  const top = isOverlay ? 0 : (clip.trackId === 'main' ? rulerHeight + 4 : rulerHeight + SPACING.timelineTrackHeight + 4);

  const style: React.CSSProperties = {
    // Don't apply transform when dragging or in overlay - DragOverlay handles it
    transform: (isDragging || isOverlay) ? undefined : CSS.Translate.toString(transform),
    position: isOverlay ? 'relative' : 'absolute',
    left: isOverlay ? undefined : `${left}px`,
    width: `${width}px`,
    top: isOverlay ? undefined : `${top}px`,
    opacity: isDragging ? 0 : 1, // Hide original during drag (DragOverlay shows ghost)
    cursor: hoverHandle !== null || trimming !== null ? 'ew-resize' : 'grab',
  };

  // Handle trim start
  const handleTrimMouseDown = (e: React.PointerEvent | React.MouseEvent, handle: TrimHandle) => {
    debugLog('TRIM', '🎯 Trim mousedown fired!', { handle, clipId: clip.id });

    if (isOverlay) return; // Don't allow trimming in overlay

    e.stopPropagation(); // Prevent clip drag
    e.preventDefault();

    debugLog('TRIM', '✅ Starting trim', { handle, clipId: clip.id });
    setTrimming(handle);
    trimStartRef.current = {
      x: e.clientX,
      trimStart: clip.trimStart,
      trimEnd: clip.trimEnd,
      startTime: clip.startTime,
    };
  };

  // Handle pointer move during trim (iMovie/CapCut style: opposite edge stays fixed)
  useEffect(() => {
    if (!trimming) return;

    debugLog('TRIM', '🔧 Trim effect started', { trimming, clipId: clip.id });

    const handlePointerMove = (e: PointerEvent) => {
      // Only process if the primary button is pressed
      if (e.buttons !== 1) {
        debugLog('TRIM', '⚠️ Button not pressed during move, ending trim');
        setTrimming(null);
        return;
      }

      const deltaX = e.clientX - trimStartRef.current.x;
      const deltaTime = deltaX / zoom;

      if (trimming === 'left') {
        // Trimming from LEFT edge (iMovie style: RIGHT edge stays fixed)
        // When dragging right (+deltaTime): show more of clip (decrease trimStart, move startTime left)
        // When dragging left (-deltaTime): show less of clip (increase trimStart, move startTime right)

        const newTrimStart = Math.max(0, trimStartRef.current.trimStart + deltaTime);
        const newStartTime = trimStartRef.current.startTime + deltaTime;

        // Ensure we don't trim more than the clip duration minus min duration
        const maxTrimStart = clip.duration - clip.trimEnd - 0.1;
        const validTrimStart = Math.min(newTrimStart, maxTrimStart);

        // Adjust startTime to keep right edge fixed
        const trimStartDelta = validTrimStart - trimStartRef.current.trimStart;
        const validStartTime = Math.max(0, trimStartRef.current.startTime + trimStartDelta);

        debugLog('TRIM', '⬅️ Trimming left (right edge fixed)', {
          deltaTime,
          newTrimStart,
          validTrimStart,
          newStartTime,
          validStartTime,
          buttons: e.buttons
        });

        // Update both position and trim
        moveClip(clip.id, validStartTime, clip.trackId);
        trimClip(clip.id, validTrimStart, clip.trimEnd);

      } else if (trimming === 'right') {
        // Trimming from RIGHT edge (iMovie style: LEFT edge stays fixed)
        // When dragging right (+deltaTime): show more of clip (decrease trimEnd)
        // When dragging left (-deltaTime): show less of clip (increase trimEnd)

        const newTrimEnd = Math.max(0, trimStartRef.current.trimEnd - deltaTime);

        // Ensure we don't trim more than the clip duration minus min duration
        const maxTrimEnd = clip.duration - clip.trimStart - 0.1;
        const validTrimEnd = Math.min(newTrimEnd, maxTrimEnd);

        debugLog('TRIM', '➡️ Trimming right (left edge fixed)', {
          deltaTime,
          newTrimEnd,
          validTrimEnd,
          buttons: e.buttons
        });

        // Only update trim, position stays same (left edge fixed)
        trimClip(clip.id, clip.trimStart, validTrimEnd);
      }
    };

    const handlePointerUp = () => {
      debugLog('TRIM', '🛑 Trim ended', { trimming, clipId: clip.id });
      setTrimming(null);
    };

    // Use pointer events for consistency
    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);
    document.addEventListener('pointercancel', handlePointerUp); // Handle cancel events too

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [trimming, clip.id, clip.duration, clip.trimStart, clip.trimEnd, clip.startTime, clip.trackId, zoom, trimClip, moveClip]);

  // Only apply drag listeners if not hovering over a trim handle or actively trimming
  const dragListeners = (isOverlay || hoverHandle !== null || trimming !== null) ? {} : listeners;

  // Log hover state changes
  useEffect(() => {
    debugLog('TRIM', '🖱️ Hover state changed', {
      hoverHandle,
      trimming,
      clipId: clip.id,
      dragListenersDisabled: hoverHandle !== null || trimming !== null
    });
  }, [hoverHandle, trimming, clip.id]);

  const handleContextMenu = (e: React.MouseEvent) => {
    if (!isOverlay && onContextMenu) {
      e.preventDefault();
      e.stopPropagation();
      onContextMenu(clip, e);
    }
  };

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      className={styles.clip}
      style={style}
      {...dragListeners}
      {...(isOverlay ? {} : attributes)}
      onContextMenu={handleContextMenu}
    >
      {/* Left trim handle - larger hit area */}
      {!isOverlay && (
        <div
          className={`${styles.trimHandle} ${styles.trimHandleLeft} ${
            hoverHandle === 'left' || trimming === 'left' ? styles.trimHandleActive : ''
          }`}
          onPointerDown={(e) => handleTrimMouseDown(e, 'left')}
          onMouseEnter={(e) => {
            debugLog('TRIM', '👈 Mouse entered LEFT trim handle', { clipId: clip.id });
            e.stopPropagation();
            if (hoverTimeoutRef.current) {
              clearTimeout(hoverTimeoutRef.current);
            }
            setHoverHandle('left');
          }}
          onMouseLeave={(e) => {
            debugLog('TRIM', '👋 Mouse left LEFT trim handle', { clipId: clip.id });
            e.stopPropagation();
            // Delay clearing hover state to prevent flickering
            hoverTimeoutRef.current = setTimeout(() => {
              setHoverHandle(null);
            }, 50);
          }}
        />
      )}

      {/* Clip content */}
      <div className={styles.clipContent}>
        <span className={styles.clipLabel}>
          {displayName}
        </span>
        <span className={styles.clipDuration}>
          {formatDuration(effectiveDuration)}
        </span>
      </div>

      {/* Right trim handle - larger hit area */}
      {!isOverlay && (
        <div
          className={`${styles.trimHandle} ${styles.trimHandleRight} ${
            hoverHandle === 'right' || trimming === 'right' ? styles.trimHandleActive : ''
          }`}
          onPointerDown={(e) => handleTrimMouseDown(e, 'right')}
          onMouseEnter={(e) => {
            debugLog('TRIM', '👉 Mouse entered RIGHT trim handle', { clipId: clip.id });
            e.stopPropagation();
            if (hoverTimeoutRef.current) {
              clearTimeout(hoverTimeoutRef.current);
            }
            setHoverHandle('right');
          }}
          onMouseLeave={(e) => {
            debugLog('TRIM', '👋 Mouse left RIGHT trim handle', { clipId: clip.id });
            e.stopPropagation();
            // Delay clearing hover state to prevent flickering
            hoverTimeoutRef.current = setTimeout(() => {
              setHoverHandle(null);
            }, 50);
          }}
        />
      )}
    </div>
  );
}

/**
 * Format duration in MM:SS format
 */
function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
