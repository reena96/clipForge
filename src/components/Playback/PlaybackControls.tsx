import { usePlaybackStore, SPEED_OPTIONS } from '@/store/playbackStore';
import styles from './PlaybackControls.module.css';

export function PlaybackControls() {
  const { isPlaying, playbackSpeed } = usePlaybackStore();
  const { togglePlayPause, setSpeed } = usePlaybackStore();

  return (
    <div className={styles.controls}>
      <button
        onClick={togglePlayPause}
        className={styles.playButton}
        aria-label={isPlaying ? 'Pause' : 'Play'}
        title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
      >
        {isPlaying ? '⏸' : '▶'}
      </button>

      <div className={styles.speedControl}>
        <label htmlFor="speed" className={styles.label}>
          Speed:
        </label>
        <select
          id="speed"
          value={playbackSpeed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          className={styles.speedSelect}
          title="Change playback speed (Shift+< / Shift+>)"
        >
          {SPEED_OPTIONS.map((speed) => (
            <option key={speed} value={speed}>
              {speed}x
            </option>
          ))}
        </select>
      </div>

      {playbackSpeed !== 1 && (
        <span className={styles.speedIndicator}>
          Playing at {playbackSpeed}x
        </span>
      )}
    </div>
  );
}
