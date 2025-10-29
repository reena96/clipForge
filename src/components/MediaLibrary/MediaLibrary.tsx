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
  const { viewMode, items } = useMediaLibraryStore();

  return (
    <div className={styles.container}>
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
    </div>
  );
}
