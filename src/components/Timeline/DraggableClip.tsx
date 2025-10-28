import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { TimelineClip } from '@/store/timelineStore';
import { SPACING } from '@/constants/theme';
import styles from './DraggableClip.module.css';

interface DraggableClipProps {
  clip: TimelineClip;
  zoom: number;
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
export function DraggableClip({ clip, zoom }: DraggableClipProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: clip.id,
    data: { clip },
  });

  const effectiveDuration = clip.duration - clip.trimStart - clip.trimEnd;
  const width = effectiveDuration * zoom;
  const left = clip.startTime * zoom;
  const top = clip.trackId === 'main' ? 4 : SPACING.timelineTrackHeight + 4;

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    left: `${left}px`,
    width: `${width}px`,
    top: `${top}px`,
    opacity: isDragging ? 0 : 1, // Hide original during drag (DragOverlay shows ghost)
  };

  return (
    <div
      ref={setNodeRef}
      className={styles.clip}
      style={style}
      {...listeners}
      {...attributes}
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
