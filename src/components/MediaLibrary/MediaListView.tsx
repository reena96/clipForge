import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { useMediaLibraryStore, MediaItem } from '@/store/mediaLibraryStore';
import styles from './MediaListView.module.css';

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

type SortField = 'name' | 'duration' | 'resolution' | 'size';
type SortDirection = 'asc' | 'desc';

interface MediaRowProps {
  item: MediaItem;
}

/**
 * MediaRow Component
 *
 * Individual media row in list view with drag support
 */
function MediaRow({ item }: MediaRowProps) {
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
    <tr
      ref={setNodeRef}
      className={`${styles.row} ${isSelected ? styles.selected : ''} ${
        isDragging ? styles.dragging : ''
      }`}
      onClick={handleClick}
      {...dragListeners}
      {...attributes}
    >
      <td className={styles.nameCell}>
        <div className={styles.nameContent}>
          <img
            src={item.thumbnailPath}
            alt={item.name}
            className={styles.thumbnail}
          />
          <span title={item.name}>{item.name}</span>
        </div>
      </td>
      <td className={styles.durationCell}>{formatDuration(item.duration)}</td>
      <td className={styles.resolutionCell}>
        {item.metadata.width > 0
          ? `${item.metadata.width}×${item.metadata.height}`
          : 'N/A'}
      </td>
      <td className={styles.sizeCell}>{formatFileSize(item.metadata.fileSize)}</td>
      <td className={styles.actionsCell}>
        <button className={styles.deleteBtn} onClick={handleDelete}>
          Delete
        </button>
      </td>
    </tr>
  );
}

/**
 * MediaListView Component
 *
 * Table layout for media library items with sorting
 */
export function MediaListView() {
  const items = useMediaLibraryStore((state) => state.items);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedItems = [...items].sort((a, b) => {
    let comparison = 0;

    switch (sortField) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'duration':
        comparison = a.duration - b.duration;
        break;
      case 'resolution':
        comparison = (a.metadata.width * a.metadata.height) - (b.metadata.width * b.metadata.height);
        break;
      case 'size':
        comparison = a.metadata.fileSize - b.metadata.fileSize;
        break;
    }

    return sortDirection === 'asc' ? comparison : -comparison;
  });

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
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th onClick={() => handleSort('name')} className={styles.sortable}>
              Name
              {sortField === 'name' && (
                <span className={styles.sortIndicator}>
                  {sortDirection === 'asc' ? ' ↑' : ' ↓'}
                </span>
              )}
            </th>
            <th onClick={() => handleSort('duration')} className={styles.sortable}>
              Duration
              {sortField === 'duration' && (
                <span className={styles.sortIndicator}>
                  {sortDirection === 'asc' ? ' ↑' : ' ↓'}
                </span>
              )}
            </th>
            <th onClick={() => handleSort('resolution')} className={styles.sortable}>
              Resolution
              {sortField === 'resolution' && (
                <span className={styles.sortIndicator}>
                  {sortDirection === 'asc' ? ' ↑' : ' ↓'}
                </span>
              )}
            </th>
            <th onClick={() => handleSort('size')} className={styles.sortable}>
              Size
              {sortField === 'size' && (
                <span className={styles.sortIndicator}>
                  {sortDirection === 'asc' ? ' ↑' : ' ↓'}
                </span>
              )}
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedItems.map((item) => (
            <MediaRow key={item.id} item={item} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
