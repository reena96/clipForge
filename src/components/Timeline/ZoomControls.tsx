import { useTimelineStore } from '@/store/timelineStore';
import styles from './ZoomControls.module.css';

/**
 * ZoomControls Component
 *
 * Provides zoom in/out controls for the timeline.
 *
 * Features:
 * - Zoom in (+)
 * - Zoom out (-)
 * - Fit timeline to view
 * - Current zoom level display
 */
export function ZoomControls() {
  const { zoom, duration } = useTimelineStore((state) => state.history.present);
  const setZoom = useTimelineStore((state) => state.setZoom);

  const zoomIn = () => setZoom(Math.min(200, zoom * 1.2));
  const zoomOut = () => setZoom(Math.max(10, zoom / 1.2));
  const fitTimeline = () => {
    const containerWidth = 800; // Default container width
    const newZoom = duration > 0 ? containerWidth / duration : 50;
    setZoom(Math.max(10, Math.min(200, newZoom)));
  };

  return (
    <div className={styles.zoomControls}>
      <button onClick={zoomOut} className={styles.button} title="Zoom out">
        −
      </button>
      <span className={styles.zoomLevel}>{Math.round(zoom)}px/s</span>
      <button onClick={zoomIn} className={styles.button} title="Zoom in">
        +
      </button>
      <button onClick={fitTimeline} className={styles.fitButton} title="Fit timeline">
        Fit
      </button>
    </div>
  );
}
