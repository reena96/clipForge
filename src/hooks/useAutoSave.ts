import { useEffect, useRef } from 'react';
import { useProjectStore } from '@/store/projectStore';
import { useTimelineStore } from '@/store/timelineStore';
import { useMediaLibraryStore } from '@/store/mediaLibraryStore';

const AUTO_SAVE_INTERVAL = 30000; // 30 seconds
const RECOVERY_KEY = 'clipforge-recovery-state';

export function useAutoSave(getAppState: () => any) {
  const { projectPath, isDirty, markSaved } = useProjectStore();
  const hasRestoredRef = useRef(false);

  // Auto-save timer
  useEffect(() => {
    if (!isDirty) return;

    const timer = setTimeout(async () => {
      const state = getAppState();

      // Save to recovery location
      localStorage.setItem(RECOVERY_KEY, JSON.stringify({
        timestamp: new Date().toISOString(),
        state,
      }));

      // Save to project file if path exists
      if (projectPath && window.electron) {
        await window.electron.invoke('save-project', {
          path: projectPath,
          data: state,
        });
      }

      markSaved();
    }, AUTO_SAVE_INTERVAL);

    return () => clearTimeout(timer);
  }, [isDirty, projectPath, getAppState, markSaved]);

  // Check for crash recovery on mount (only once)
  useEffect(() => {
    if (hasRestoredRef.current) return;
    hasRestoredRef.current = true;

    const recovered = localStorage.getItem(RECOVERY_KEY);
    if (recovered) {
      try {
        const { timestamp, state } = JSON.parse(recovered);
        console.log('Restoring state from:', timestamp);

        // Restore timeline state
        if (state.timeline) {
          useTimelineStore.setState({
            history: {
              past: [],
              present: state.timeline,
              future: [],
            },
          });
        }

        // Restore media library state
        if (state.mediaLibrary) {
          useMediaLibraryStore.setState({
            items: state.mediaLibrary,
          });
        }

        console.log('State restored successfully');
      } catch (error) {
        console.error('Failed to restore state:', error);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
