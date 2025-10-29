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

    try {
      // Get file paths from drag event
      const files = Array.from(e.dataTransfer.files).map((f) => {
        // In Electron, files have a 'path' property
        const filePath = (f as any).path as string;
        if (!filePath) {
          console.error('File path not available:', f);
          return null;
        }
        return filePath;
      }).filter((path): path is string => path !== null);

      console.log('Dropped files:', files);

      if (files.length > 0) {
        await importMedia(files);
      } else {
        console.warn('No valid file paths found in drop event');
      }
    } catch (error) {
      console.error('Error handling file drop:', error);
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
