import { useState } from 'react';
import { useProjectStore } from '@/store/projectStore';
import styles from './AppNavigation.module.css';

interface AppNavigationProps {
  onNewProject: () => void;
  onSave?: () => void;
  onExport: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onCut?: () => void;
  onCopy?: () => void;
  onPaste?: () => void;
  onSplitClip?: () => void;
  onDeleteClip?: () => void;
  onClearTimeline?: () => void;
  onShowShortcuts?: () => void;
  onToggleMediaLibrary?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}

type MenuType = 'file' | 'edit' | 'view' | 'help' | null;

export function AppNavigation({
  onNewProject,
  onSave,
  onExport,
  onUndo,
  onRedo,
  onCut,
  onCopy,
  onPaste,
  onSplitClip,
  onDeleteClip,
  onClearTimeline,
  onShowShortcuts,
  onToggleMediaLibrary,
  canUndo = false,
  canRedo = false,
}: AppNavigationProps) {
  const [activeMenu, setActiveMenu] = useState<MenuType>(null);
  const { currentProject, closeProject } = useProjectStore();

  const handleMenuClick = (menu: MenuType) => {
    setActiveMenu(activeMenu === menu ? null : menu);
  };

  const handleMenuItemClick = (action: () => void) => {
    action();
    setActiveMenu(null);
  };

  const handleCloseProject = () => {
    if (confirm('Close current project?')) {
      closeProject();
    }
    setActiveMenu(null);
  };

  return (
    <nav className={styles.navigation}>
      <div className={styles.container}>
        <div className={styles.left}>
          <span className={styles.appTitle}>ClipForge</span>

          <div className={styles.menus}>
            {/* File Menu */}
            <div className={styles.menuWrapper}>
              <button
                className={`${styles.menuButton} ${activeMenu === 'file' ? styles.active : ''}`}
                onClick={() => handleMenuClick('file')}
              >
                File
              </button>
              {activeMenu === 'file' && (
                <div className={styles.dropdown}>
                  <button
                    className={styles.menuItem}
                    onClick={() => handleMenuItemClick(onNewProject)}
                  >
                    <span>New Project...</span>
                    <span className={styles.shortcut}>⌘N</span>
                  </button>
                  {currentProject && (
                    <>
                      <button
                        className={styles.menuItem}
                        onClick={() => onSave && handleMenuItemClick(onSave)}
                      >
                        <span>Save Project</span>
                        <span className={styles.shortcut}>⌘S</span>
                      </button>
                      <button
                        className={styles.menuItem}
                        onClick={() => handleMenuItemClick(handleCloseProject)}
                      >
                        <span>Close Project</span>
                        <span className={styles.shortcut}>⌘W</span>
                      </button>
                      <div className={styles.separator} />
                    </>
                  )}
                  <button
                    className={styles.menuItem}
                    onClick={() => handleMenuItemClick(onExport)}
                  >
                    <span>Export...</span>
                    <span className={styles.shortcut}>⌘E</span>
                  </button>
                </div>
              )}
            </div>

            {/* Edit Menu */}
            <div className={styles.menuWrapper}>
              <button
                className={`${styles.menuButton} ${activeMenu === 'edit' ? styles.active : ''}`}
                onClick={() => handleMenuClick('edit')}
              >
                Edit
              </button>
              {activeMenu === 'edit' && (
                <div className={styles.dropdown}>
                  <button
                    className={`${styles.menuItem} ${!canUndo ? styles.disabled : ''}`}
                    onClick={() => canUndo && onUndo && handleMenuItemClick(onUndo)}
                    disabled={!canUndo}
                  >
                    <span>Undo</span>
                    <span className={styles.shortcut}>⌘Z</span>
                  </button>
                  <button
                    className={`${styles.menuItem} ${!canRedo ? styles.disabled : ''}`}
                    onClick={() => canRedo && onRedo && handleMenuItemClick(onRedo)}
                    disabled={!canRedo}
                  >
                    <span>Redo</span>
                    <span className={styles.shortcut}>⌘⇧Z</span>
                  </button>
                  <div className={styles.separator} />
                  <button
                    className={styles.menuItem}
                    onClick={() => onCut && handleMenuItemClick(onCut)}
                  >
                    <span>Cut</span>
                    <span className={styles.shortcut}>⌘X</span>
                  </button>
                  <button
                    className={styles.menuItem}
                    onClick={() => onCopy && handleMenuItemClick(onCopy)}
                  >
                    <span>Copy</span>
                    <span className={styles.shortcut}>⌘C</span>
                  </button>
                  <button
                    className={styles.menuItem}
                    onClick={() => onPaste && handleMenuItemClick(onPaste)}
                  >
                    <span>Paste</span>
                    <span className={styles.shortcut}>⌘V</span>
                  </button>
                  <div className={styles.separator} />
                  <button
                    className={styles.menuItem}
                    onClick={() => onSplitClip && handleMenuItemClick(onSplitClip)}
                  >
                    <span>Split Clip</span>
                    <span className={styles.shortcut}>B</span>
                  </button>
                  <button
                    className={styles.menuItem}
                    onClick={() => onDeleteClip && handleMenuItemClick(onDeleteClip)}
                  >
                    <span>Delete</span>
                    <span className={styles.shortcut}>⌫</span>
                  </button>
                  <div className={styles.separator} />
                  <button
                    className={styles.menuItem}
                    onClick={() => onClearTimeline && handleMenuItemClick(onClearTimeline)}
                  >
                    <span>Clear Timeline</span>
                  </button>
                </div>
              )}
            </div>

            {/* View Menu */}
            <div className={styles.menuWrapper}>
              <button
                className={`${styles.menuButton} ${activeMenu === 'view' ? styles.active : ''}`}
                onClick={() => handleMenuClick('view')}
              >
                View
              </button>
              {activeMenu === 'view' && (
                <div className={styles.dropdown}>
                  <button
                    className={styles.menuItem}
                    onClick={() => onToggleMediaLibrary && handleMenuItemClick(onToggleMediaLibrary)}
                  >
                    <span>Show/Hide Media Library</span>
                    <span className={styles.shortcut}>⌘1</span>
                  </button>
                  <button className={`${styles.menuItem} ${styles.disabled}`} disabled>
                    <span>Show/Hide Inspector</span>
                    <span className={styles.shortcut}>⌘2</span>
                  </button>
                  <div className={styles.separator} />
                  <button className={`${styles.menuItem} ${styles.disabled}`} disabled>
                    <span>Zoom In</span>
                    <span className={styles.shortcut}>+</span>
                  </button>
                  <button className={`${styles.menuItem} ${styles.disabled}`} disabled>
                    <span>Zoom Out</span>
                    <span className={styles.shortcut}>-</span>
                  </button>
                </div>
              )}
            </div>

            {/* Help Menu */}
            <div className={styles.menuWrapper}>
              <button
                className={`${styles.menuButton} ${activeMenu === 'help' ? styles.active : ''}`}
                onClick={() => handleMenuClick('help')}
              >
                Help
              </button>
              {activeMenu === 'help' && (
                <div className={styles.dropdown}>
                  <button
                    className={styles.menuItem}
                    onClick={() => onShowShortcuts && handleMenuItemClick(onShowShortcuts)}
                  >
                    <span>Keyboard Shortcuts</span>
                    <span className={styles.shortcut}>?</span>
                  </button>
                  <div className={styles.separator} />
                  <button className={styles.menuItem}>
                    <span>About ClipForge</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {currentProject && (
          <div className={styles.projectInfo}>
            <span className={styles.projectName}>{currentProject.name}</span>
          </div>
        )}
      </div>

      {/* Backdrop to close menu when clicking outside */}
      {activeMenu && (
        <div className={styles.backdrop} onClick={() => setActiveMenu(null)} />
      )}
    </nav>
  );
}
