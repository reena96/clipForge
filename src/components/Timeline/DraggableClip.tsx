import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { TimelineClip } from '@/store/timelineStore';
import { SPACING } from '@/constants/theme';
import styles from './DraggableClip.module.css';

interface DraggableClipProps {
  clip: TimelineClip;
  zoom: number;
  isOverlay?: boolean; // True when rendered in DragOverlay
}

/**
 * DraggableClip Component
 *
 * A draggable clip element on the timeline.
 * Supports drag-and-drop repositioning with visual feedback.
 *
 * Features:
 * - Drag to reposition
 * - 70% opacity ghost preview during drag
 * - Smooth transitions
 */
export function DraggableClip({ clip, zoom, isOverlay = false }: DraggableClipProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: clip.id,
    data: { clip },
  });

  const effectiveDuration = clip.duration - clip.trimStart - clip.trimEnd;
  const width = effectiveDuration * zoom;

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
  };

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      className={styles.clip}
      style={style}
      {...(isOverlay ? {} : listeners)}
      {...(isOverlay ? {} : attributes)}
    >
      <span className={styles.clipLabel}>
        {clip.mediaId.substring(0, 20)}
      </span>
      <span className={styles.clipDuration}>
        {formatDuration(effectiveDuration)}
      </span>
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
