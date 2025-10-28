import { useMediaLibraryStore } from '@/store/mediaLibraryStore';
import styles from './ViewToggle.module.css';

/**
 * ViewToggle Component
 *
 * Toggle between grid and list views for the media library
 */
export function ViewToggle() {
  const { viewMode, setViewMode } = useMediaLibraryStore();

  return (
    <div className={styles.toggle}>
      <button
        className={`${styles.button} ${viewMode === 'grid' ? styles.active : ''}`}
        onClick={() => setViewMode('grid')}
        title="Grid view (Cmd/Ctrl+1)"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" />
          <rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor" />
          <rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" />
          <rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" />
        </svg>
        <span>Grid</span>
      </button>
      <button
        className={`${styles.button} ${viewMode === 'list' ? styles.active : ''}`}
        onClick={() => setViewMode('list')}
        title="List view (Cmd/Ctrl+2)"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="1" y="2" width="14" height="2" rx="1" fill="currentColor" />
          <rect x="1" y="7" width="14" height="2" rx="1" fill="currentColor" />
          <rect x="1" y="12" width="14" height="2" rx="1" fill="currentColor" />
        </svg>
        <span>List</span>
      </button>
    </div>
  );
}
