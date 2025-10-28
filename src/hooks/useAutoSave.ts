import { useEffect } from 'react';
import { useProjectStore } from '@/store/projectStore';

const AUTO_SAVE_INTERVAL = 30000; // 30 seconds
const RECOVERY_KEY = 'clipforge-recovery-state';

export function useAutoSave(getAppState: () => any) {
  const { projectPath, isDirty, markSaved } = useProjectStore();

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

  // Check for crash recovery on mount
  useEffect(() => {
    const recovered = localStorage.getItem(RECOVERY_KEY);
    if (recovered) {
      const { timestamp, state } = JSON.parse(recovered);

      // Show recovery dialog (implement in Task 3)
      console.log('Recovery state found:', timestamp, state);
    }
  }, []);
}
