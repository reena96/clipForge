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
              <div className={styles.grid}>
                {items.map((shortcut, i) => (
                  <div key={i} className={styles.shortcutItem}>
                    <span className={styles.description}>{shortcut.description}</span>
                    <kbd className={styles.key}>
                      {formatShortcut(shortcut)}
                    </kbd>
                  </div>
                ))}
              </div>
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

  // Format special keys with proper symbols
  let keyDisplay = shortcut.key;
  switch (shortcut.key.toLowerCase()) {
    case ' ':
      keyDisplay = 'Space';
      break;
    case 'delete':
      keyDisplay = '⌫';
      break;
    case 'arrowleft':
      keyDisplay = '←';
      break;
    case 'arrowright':
      keyDisplay = '→';
      break;
    case 'arrowup':
      keyDisplay = '↑';
      break;
    case 'arrowdown':
      keyDisplay = '↓';
      break;
    case '=':
      keyDisplay = '+';
      break;
    case '-':
      keyDisplay = '−';
      break;
    case ',':
      keyDisplay = '<';
      break;
    case '.':
      keyDisplay = '>';
      break;
    default:
      keyDisplay = shortcut.key.toUpperCase();
  }

  parts.push(keyDisplay);
  return parts.join(' ');
}
