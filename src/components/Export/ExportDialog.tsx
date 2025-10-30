import { useState } from 'react';
import { EXPORT_PRESETS } from '@/constants/exportPresets';
import {
  validateExport,
  estimateFileSize,
  estimateExportTime,
} from '@/utils/exportValidation';
import { useTimelineStore } from '@/store/timelineStore';
import { useExportStore } from '@/store/exportStore';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
import styles from './ExportDialog.module.css';

interface ExportDialogProps {
  onClose: () => void;
}

/**
 * ExportDialog Component
 *
 * Modal dialog for configuring and starting video export.
 * Displays platform-specific presets, validation warnings, and file estimates.
 *
 * @example
 * ```tsx
 * const [showExportDialog, setShowExportDialog] = useState(false);
 *
 * {showExportDialog && (
 *   <ExportDialog onClose={() => setShowExportDialog(false)} />
 * )}
 * ```
 */
export function ExportDialog({ onClose }: ExportDialogProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>('youtube');
  const [outputPath, setOutputPath] = useState<string>('');

  const { duration } = useTimelineStore((state) => state.history.present);
  const startExport = useExportStore((state) => state.startExport);
  const { clips } = useTimelineStore((state) => state.history.present);
  const getItemById = useMediaLibraryStore((state) => state.getItemById);

  const preset = EXPORT_PRESETS[selectedPreset];
  const validation = validateExport(preset, duration);
  const fileSize = estimateFileSize(preset.bitrate, duration);
  const exportTime = estimateExportTime(duration);

  const handleSelectOutputPath = async () => {
    console.log('Browse button clicked!');
    console.log('window.electron:', window.electron);

    if (!window.electron) {
      alert('Electron API not available');
      return;
    }

    console.log('Calling save-export-dialog with format:', preset.format);
    const path = await window.electron.invoke('save-export-dialog', preset.format);
    console.log('Got path:', path);

    if (path) {
      // Append format extension if not present
      const pathWithExtension = path.endsWith(`.${preset.format}`)
        ? path
        : `${path}.${preset.format}`;
      setOutputPath(pathWithExtension);
    }
  };

  const handleExport = async () => {
    if (!outputPath) {
      alert('Please select output path');
      return;
    }

    if (!window.electron) {
      alert('Electron API not available');
      return;
    }

    try {
      // Resolve media IDs to file paths for imported media
      const clipsWithResolvedPaths = clips.map((clip) => {
        // If mediaId is a URL (demo clips), keep it as-is
        if (clip.mediaId.startsWith('http://') || clip.mediaId.startsWith('https://')) {
          return clip;
        }

        // Otherwise, look up the media item and use its file path
        const mediaItem = getItemById(clip.mediaId);
        if (!mediaItem) {
          console.warn(`Media item not found for clip ${clip.id}, mediaId: ${clip.mediaId}`);
          return clip;
        }

        // Replace mediaId with actual file path
        return {
          ...clip,
          mediaId: mediaItem.path,
        };
      });

      await startExport({
        clips: clipsWithResolvedPaths,
        duration,
        options: {
          preset: selectedPreset as any,
          format: preset.format,
          resolution: { width: preset.width, height: preset.height },
          bitrate: preset.bitrate,
          codec: preset.codec,
          outputPath,
        },
      });

      onClose();
    } catch (error) {
      console.error('Export failed:', error);
      alert(`Export failed: ${error}`);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <h2 className={styles.title}>Export Video</h2>

        <div className={styles.presets}>
          {Object.entries(EXPORT_PRESETS).map(([key, preset]) => (
            <div
              key={key}
              className={`${styles.presetCard} ${
                selectedPreset === key ? styles.selected : ''
              }`}
              onClick={() => setSelectedPreset(key)}
            >
              <h3 className={styles.presetName}>{preset.name}</h3>
              <p className={styles.presetDescription}>{preset.description}</p>
              <p className={styles.presetSpecs}>
                {preset.width}x{preset.height} • {preset.bitrate} •{' '}
                {preset.format.toUpperCase()}
              </p>
            </div>
          ))}
        </div>

        <div className={styles.details}>
          <h3 className={styles.detailsTitle}>Export Details</h3>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Resolution:</span>
            <span className={styles.detailValue}>
              {preset.width}x{preset.height} ({preset.aspectRatio})
            </span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Estimated file size:</span>
            <span className={styles.detailValue}>{fileSize}</span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Estimated time:</span>
            <span className={styles.detailValue}>{exportTime}</span>
          </div>

          {validation.warnings.length > 0 && (
            <div className={styles.warnings}>
              {validation.warnings.map((warning, index) => (
                <p key={index} className={styles.warning}>
                  ⚠️ {warning}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className={styles.outputPath}>
          <label className={styles.label}>Output file:</label>
          <div className={styles.pathInput}>
            <input
              type="text"
              value={outputPath}
              readOnly
              placeholder="Click Browse to select..."
              className={styles.input}
            />
            <button
              onClick={handleSelectOutputPath}
              className={styles.browseButton}
            >
              Browse
            </button>
          </div>
        </div>

        <div className={styles.actions}>
          <button onClick={onClose} className={styles.cancelButton}>
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={!outputPath}
            className={styles.exportButton}
          >
            Export
          </button>
        </div>
      </div>
    </div>
  );
}
