import { useDroppable } from '@dnd-kit/core';
import { TimelineCanvas } from './TimelineCanvas';
import { DraggableClip } from './DraggableClip';
import { useTimelineStore, TimelineClip } from '@/store/timelineStore';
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

/**
 * Droppable Timeline Area Component
 */
function DroppableTimelineArea({ children }: { children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({
    id: 'timeline-drop-zone',
    data: { acceptsMedia: true },
  });

  return (
    <div ref={setNodeRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
      {children}
    </div>
  );
}

interface TimelineEditorProps {
  onClipContextMenu?: (clip: TimelineClip, e: React.MouseEvent) => void;
}

export function TimelineEditor({ onClipContextMenu }: TimelineEditorProps) {
  const { clips, zoom } = useTimelineStore((state) => state.history.present);

  return (
    <div className={styles.editor}>
      {/* Track Labels */}
      <div className={styles.trackLabels}>
        <div className={styles.trackLabel}>Main</div>
        <div className={styles.trackLabel}>Overlay</div>
      </div>

      {/* Timeline Container */}
      <div className={styles.timelineContainer} data-timeline-container>
        {/* Canvas Background */}
        <TimelineCanvas />

        {/* Droppable Timeline Area */}
        <DroppableTimelineArea>
          {/* Draggable Clips Overlay */}
          <div className={styles.clipsOverlay}>
            {clips.map((clip) => (
              <DraggableClip
                key={clip.id}
                clip={clip}
                zoom={zoom}
                onContextMenu={onClipContextMenu}
              />
            ))}
          </div>
        </DroppableTimelineArea>
      </div>
    </div>
  );
}
