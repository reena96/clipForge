import { useState } from 'react';
import { DndContext, DragOverlay, DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { TimelineCanvas } from './TimelineCanvas';
import { DraggableClip } from './DraggableClip';
import { useTimelineStore, TimelineClip } from '@/store/timelineStore';
import { SPACING } from '@/constants/theme';
import styles from './TimelineEditor.module.css';

/**
 * TimelineEditor Component
 *
 * Main timeline editor component that combines:
 * - Canvas-based timeline visualization
 * - Draggable clip components
 * - Drag & drop with @dnd-kit
 *
 * Features:
 * - Multi-track timeline (main + overlay)
 * - Drag clips to reposition
 * - Move clips between tracks
 * - Visual drag feedback
 */
export function TimelineEditor() {
  const { clips, zoom } = useTimelineStore((state) => state.history.present);
  const moveClip = useTimelineStore((state) => state.moveClip);
  const [activeClip, setActiveClip] = useState<TimelineClip | null>(null);

  /**
   * Handle drag start - store the active clip for overlay
   */
  const handleDragStart = (event: DragStartEvent) => {
    const clip = event.active.data.current?.clip as TimelineClip;
    setActiveClip(clip);
  };

  /**
   * Handle drag end - update clip position in store
   */
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    const clip = active.data.current?.clip as TimelineClip;

    if (!clip) {
      setActiveClip(null);
      return;
    }

    // Calculate new start time based on delta
    const timeOffset = delta.x / zoom;
    const newStartTime = clip.startTime + timeOffset;

    // Determine track based on vertical delta
    let newTrackId = clip.trackId;
    if (Math.abs(delta.y) > SPACING.timelineTrackHeight / 2) {
      // Switched tracks
      if (delta.y > 0 && clip.trackId === 'main') {
        newTrackId = 'overlay';
      } else if (delta.y < 0 && clip.trackId === 'overlay') {
        newTrackId = 'main';
      }
    }

    moveClip(clip.id, newStartTime, newTrackId);
    setActiveClip(null);
  };

  /**
   * Handle drag cancel - reset active clip
   */
  const handleDragCancel = () => {
    setActiveClip(null);
  };

  return (
    <div className={styles.editor}>
      <DndContext
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        {/* Track Labels */}
        <div className={styles.trackLabels}>
          <div className={styles.trackLabel}>Main</div>
          <div className={styles.trackLabel}>Overlay</div>
        </div>

        {/* Timeline Container */}
        <div className={styles.timelineContainer}>
          {/* Canvas Background */}
          <TimelineCanvas />

          {/* Draggable Clips Overlay */}
          <div className={styles.clipsOverlay}>
            {clips.map((clip) => (
              <DraggableClip key={clip.id} clip={clip} zoom={zoom} />
            ))}
          </div>
        </div>

        {/* Drag Ghost Preview */}
        <DragOverlay>
          {activeClip && (
            <div className={styles.dragGhost}>
              <DraggableClip clip={activeClip} zoom={zoom} isOverlay={true} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
