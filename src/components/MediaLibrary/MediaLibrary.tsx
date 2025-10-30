import { useState } from 'react';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
import { MediaImport } from './MediaImport';
import { MediaGridView } from './MediaGridView';
import { MediaListView } from './MediaListView';
import { ViewToggle } from './ViewToggle';
import styles from './MediaLibrary.module.css';

/**
 * MediaLibrary Component
 *
 * Main component that combines all media library functionality
 */
export function MediaLibrary() {
  const { viewMode, items, importMedia, isImporting } = useMediaLibraryStore();
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    if (isImporting) return;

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
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set to false if leaving the container entirely
    if (e.currentTarget === e.target) {
      setIsDraggingOver(false);
    }
  };

  return (
    <div
      className={`${styles.container} ${isDraggingOver ? styles.draggingOver : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h3 className={styles.title}>Media Library</h3>
          <span className={styles.count}>{items.length} items</span>
        </div>
        <div className={styles.headerRight}>
          <ViewToggle />
        </div>
      </div>

      <div className={styles.importSection}>
        <MediaImport />
      </div>

      <div className={styles.contentSection}>
        {viewMode === 'grid' ? <MediaGridView /> : <MediaListView />}
      </div>

      {/* Drag overlay */}
      {isDraggingOver && (
        <div className={styles.dragOverlay}>
          <div className={styles.dragOverlayContent}>
            <div className={styles.dragIcon}>📁</div>
            <p className={styles.dragText}>Drop files to import</p>
          </div>
        </div>
      )}
    </div>
  );
}
