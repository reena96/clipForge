import { useDraggable } from '@dnd-kit/core';
import { useMediaLibraryStore, MediaItem } from '@/store/mediaLibraryStore';
import styles from './MediaGridView.module.css';

/**
 * Format duration in MM:SS format
 */
function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format file size in human-readable format
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 10) / 10 + ' ' + sizes[i];
}

interface MediaCardProps {
  item: MediaItem;
}

/**
 * MediaCard Component
 *
 * Individual media card in grid view with drag support
 */
function MediaCard({ item }: MediaCardProps) {
  const { selectedItems, selectItem, removeMedia } = useMediaLibraryStore();
  const isSelected = selectedItems.includes(item.id);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    data: { mediaItem: item },
  });

  const handleClick = (e: React.MouseEvent) => {
    // Don't trigger selection if clicking delete button
    if ((e.target as HTMLElement).closest(`.${styles.deleteBtn}`)) {
      return;
    }
    selectItem(item.id, e.metaKey || e.ctrlKey);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    removeMedia(item.id);
  };

  // Filter out drag events when clicking delete button
  const dragListeners = {
    ...listeners,
    onPointerDown: (e: React.PointerEvent) => {
      // Don't start drag if clicking delete button
      if ((e.target as HTMLElement).closest(`.${styles.deleteBtn}`)) {
        return;
      }
      listeners?.onPointerDown?.(e);
    },
  };

  return (
    <div
      ref={setNodeRef}
      className={`${styles.card} ${isSelected ? styles.selected : ''} ${
        isDragging ? styles.dragging : ''
      }`}
      onClick={handleClick}
      {...dragListeners}
      {...attributes}
    >
      <div className={styles.thumbnailContainer}>
        <img
          src={item.thumbnailPath}
          alt={item.name}
          className={styles.thumbnail}
        />
        <button className={styles.deleteBtn} onClick={handleDelete}>
          ✕
        </button>
      </div>
      <div className={styles.info}>
        <p className={styles.name} title={item.name}>
          {item.name}
        </p>
        <div className={styles.metadata}>
          <span className={styles.duration}>{formatDuration(item.duration)}</span>
          {item.metadata.width > 0 && (
            <span className={styles.resolution}>
              {item.metadata.width}×{item.metadata.height}
            </span>
          )}
        </div>
      </div>

      {/* Hover tooltip with detailed metadata */}
      <div className={styles.tooltip}>
        <div className={styles.tooltipRow}>
          <span>Duration:</span>
          <span>{formatDuration(item.duration)}</span>
        </div>
        {item.metadata.width > 0 && (
          <>
            <div className={styles.tooltipRow}>
              <span>Resolution:</span>
              <span>{item.metadata.width}×{item.metadata.height}</span>
            </div>
            <div className={styles.tooltipRow}>
              <span>FPS:</span>
              <span>{Math.round(item.metadata.fps)}</span>
            </div>
          </>
        )}
        <div className={styles.tooltipRow}>
          <span>Codec:</span>
          <span>{item.metadata.codec}</span>
        </div>
        <div className={styles.tooltipRow}>
          <span>Size:</span>
          <span>{formatFileSize(item.metadata.fileSize)}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * MediaGridView Component
 *
 * Grid layout for media library items
 */
export function MediaGridView() {
  const items = useMediaLibraryStore((state) => state.items);

  if (items.length === 0) {
    return (
      <div className={styles.emptyState}>
        <p>No media imported yet</p>
        <p className={styles.emptyHint}>
          Import media files using the drop zone above
        </p>
      </div>
    );
  }

  return (
    <div className={styles.grid}>
      {items.map((item) => (
        <MediaCard key={item.id} item={item} />
      ))}
    </div>
  );
}
