import { useEffect } from 'react';
import { TimelineClip } from '@/store/timelineStore';
import styles from './ClipContextMenu.module.css';

export interface ClipContextMenuProps {
  clip: TimelineClip;
  position: { x: number; y: number };
  onClose: () => void;
  onPlay: (clip: TimelineClip) => void;
  onCut: (clip: TimelineClip) => void;
  onCopy: (clip: TimelineClip) => void;
  onPaste: () => void;
  onDelete: (clip: TimelineClip) => void;
  onSplit: (clip: TimelineClip) => void;
  canPaste: boolean;
}

/**
 * ClipContextMenu Component
 *
 * Right-click context menu for timeline clips
 * Provides quick access to clip operations with keyboard shortcuts displayed
 */
export function ClipContextMenu({
  clip,
  position,
  onClose,
  onPlay,
  onCut,
  onCopy,
  onPaste,
  onDelete,
  onSplit,
  canPaste,
}: ClipContextMenuProps) {
  // Close menu when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(`.${styles.menu}`)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const menuItems = [
    {
      label: 'Play',
      shortcut: 'Space',
      action: () => {
        onPlay(clip);
        onClose();
      },
      disabled: false,
    },
    {
      label: 'Cut',
      shortcut: '⌘X',
      action: () => {
        onCut(clip);
        onClose();
      },
      disabled: false,
    },
    {
      label: 'Copy',
      shortcut: '⌘C',
      action: () => {
        onCopy(clip);
        onClose();
      },
      disabled: false,
    },
    {
      label: 'Paste',
      shortcut: '⌘V',
      action: () => {
        onPaste();
        onClose();
      },
      disabled: !canPaste,
    },
    {
      label: 'Delete',
      shortcut: '⌫',
      action: () => {
        onDelete(clip);
        onClose();
      },
      disabled: false,
    },
    {
      type: 'separator' as const,
    },
    {
      label: 'Split Clip',
      shortcut: 'B',
      action: () => {
        onSplit(clip);
        onClose();
      },
      disabled: false,
    },
  ];

  return (
    <div
      className={styles.menu}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
    >
      {menuItems.map((item, index) => {
        if ('type' in item && item.type === 'separator') {
          return <div key={`separator-${index}`} className={styles.separator} />;
        }

        return (
          <button
            key={item.label}
            className={`${styles.menuItem} ${item.disabled ? styles.disabled : ''}`}
            onClick={item.action}
            disabled={item.disabled}
          >
            <span className={styles.label}>{item.label}</span>
            <span className={styles.shortcut}>{item.shortcut}</span>
          </button>
        );
      })}
    </div>
  );
}
