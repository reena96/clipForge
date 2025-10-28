import styles from './ShortcutLegend.module.css';
import type { Shortcut } from '@/hooks/useKeyboardShortcuts';

interface Props {
  shortcuts: Shortcut[];
  onClose: () => void;
}

export function ShortcutLegend({ shortcuts, onClose }: Props) {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Keyboard Shortcuts</h2>
          <button onClick={onClose} className={styles.closeButton}>×</button>
        </div>

        <div className={styles.content}>
          {Object.entries(groupShortcuts(shortcuts)).map(([category, items]) => (
            <div key={category} className={styles.category}>
              <h3>{category}</h3>
              {items.map((shortcut, i) => (
                <div key={i} className={styles.row}>
                  <span className={styles.description}>{shortcut.description}</span>
                  <kbd className={styles.key}>
                    {formatShortcut(shortcut)}
                  </kbd>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function groupShortcuts(shortcuts: Shortcut[]) {
  // Group by first word of description
  return shortcuts.reduce((acc, shortcut) => {
    const category = shortcut.description.split(':')[0] || 'General';
    if (!acc[category]) acc[category] = [];
    acc[category].push(shortcut);
    return acc;
  }, {} as Record<string, Shortcut[]>);
}

function formatShortcut(shortcut: Shortcut): string {
  const parts: string[] = [];
  if (shortcut.ctrl) parts.push('⌘');
  if (shortcut.shift) parts.push('⇧');
  if (shortcut.alt) parts.push('⌥');
  parts.push(shortcut.key.toUpperCase());
  return parts.join(' ');
}
