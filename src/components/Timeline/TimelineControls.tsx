import { useTimelineStore } from '@/store/timelineStore';
import styles from './TimelineControls.module.css';

const FPS = 30;

/**
 * TimelineControls Component
 *
 * Displays timeline metadata and playback controls.
 *
 * Features:
 * - Current frame number display
 * - Timecode display (HH:MM:SS:FF)
 * - Total duration
 */
export function TimelineControls() {
  const { playhead, duration } = useTimelineStore((state) => state.history.present);

  const currentFrame = Math.floor(playhead * FPS);
  const totalFrames = Math.floor(duration * FPS);

  const formatTimecode = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const frames = Math.floor((seconds % 1) * FPS);

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}:${frames
      .toString()
      .padStart(2, '0')}`;
  };

  return (
    <div className={styles.container}>
      {/* Spacer to align with track labels (100px) */}
      <div className={styles.trackLabelSpacer}></div>

      {/* Controls bar aligned with timeline */}
      <div className={styles.controls}>
        <span className={styles.frameCounter}>
          Frame {currentFrame} / {totalFrames}
        </span>
        <span className={styles.timecode}>{formatTimecode(playhead)}</span>
        <span className={styles.duration}>Duration: {formatTimecode(duration)}</span>
      </div>
    </div>
  );
}
