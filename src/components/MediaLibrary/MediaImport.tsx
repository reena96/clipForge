import { useState } from 'react';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
import styles from './MediaImport.module.css';

/**
 * MediaImport Component
 *
 * Provides drag-and-drop and file picker interface for importing media files
 */
export function MediaImport() {
  const { importMedia, isImporting, importProgress } = useMediaLibraryStore();
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = async () => {
    const files = await window.electron.invoke('open-media-dialog');

    if (files && files.length > 0) {
      await importMedia(files);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files).map((f) => (f as any).path as string);

    if (files.length > 0) {
      await importMedia(files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  return (
    <div
      className={`${styles.dropZone} ${isDragging ? styles.dragging : ''} ${
        isImporting ? styles.importing : ''
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={isImporting ? undefined : handleFileSelect}
    >
      {isImporting && importProgress ? (
        <div className={styles.progressContainer}>
          <p className={styles.progressText}>
            Importing {importProgress.current} / {importProgress.total}...
          </p>
          <div className={styles.progressBar}>
            <div
              className={styles.progressFill}
              style={{
                width: `${(importProgress.current / importProgress.total) * 100}%`,
              }}
            />
          </div>
        </div>
      ) : (
        <p className={styles.dropText}>
          Drop media files here or click to browse
        </p>
      )}
    </div>
  );
}
