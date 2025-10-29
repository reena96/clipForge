import { useExportStore } from '@/store/exportStore';
import { formatTime } from '@/utils/exportValidation';
import styles from './ExportProgress.module.css';

/**
 * ExportProgress Component
 *
 * Displays real-time export progress with detailed information:
 * - Progress bar with percentage
 * - Frame count (current / total)
 * - Encoding speed (FPS)
 * - Time remaining
 * - Hardware acceleration status
 * - Cancel button
 *
 * This component renders automatically when an export is in progress.
 *
 * @example
 * ```tsx
 * // In App.tsx
 * <ExportProgress />
 * ```
 */
export function ExportProgress() {
  const { isExporting, progress, hardwareAcceleration, cancelExport } =
    useExportStore();

  if (!isExporting || !progress) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.progress}>
        <h2 className={styles.title}>Exporting Video...</h2>

        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        <p className={styles.percentage}>{Math.round(progress.percent)}%</p>

        <div className={styles.details}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Frame:</span>
            <span className={styles.detailValue}>
              {progress.currentFrame.toLocaleString()} /{' '}
              {progress.totalFrames.toLocaleString()}
            </span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Speed:</span>
            <span className={styles.detailValue}>
              {progress.fps.toFixed(1)} fps
            </span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Time remaining:</span>
            <span className={styles.detailValue}>
              {formatTime(progress.timeRemaining)}
            </span>
          </div>

          {progress.totalPasses > 1 && (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Pass:</span>
              <span className={styles.detailValue}>
                {progress.currentPass} / {progress.totalPasses}
              </span>
            </div>
          )}

          {hardwareAcceleration && (
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Acceleration:</span>
              <span className={styles.detailValueAccent}>
                ✓ {hardwareAcceleration}
              </span>
            </div>
          )}
        </div>

        <button onClick={cancelExport} className={styles.cancelButton}>
          Cancel Export
        </button>
      </div>
    </div>
  );
}
