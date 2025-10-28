import { create } from 'zustand';

interface ProjectState {
  projectPath: string | null;
  lastSaved: Date | null;
  isDirty: boolean; // Has unsaved changes

  // Actions
  setProjectPath: (path: string) => void;
  markDirty: () => void;
  markSaved: () => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  projectPath: null,
  lastSaved: null,
  isDirty: false,

  setProjectPath: (path) => set({ projectPath: path }),
  markDirty: () => set({ isDirty: true }),
  markSaved: () => set({ isDirty: false, lastSaved: new Date() }),
}));
