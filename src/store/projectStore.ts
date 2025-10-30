import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  modifiedAt: number;
  thumbnail?: string;
  // Project settings
  width: number;
  height: number;
  frameRate: number;
  // Project data (serialized state)
  timelineData?: string;
}

interface ProjectState {
  // Current project
  currentProject: Project | null;

  // All projects (stored in browser)
  projects: Project[];

  // Legacy fields for compatibility
  projectPath: string | null;
  lastSaved: Date | null;
  isDirty: boolean;

  // Actions
  createProject: (name: string, width?: number, height?: number, frameRate?: number) => Project;
  openProject: (projectId: string) => void;
  saveProject: (timelineData: string) => void;
  closeProject: () => void;
  deleteProject: (projectId: string) => void;
  updateProjectName: (projectId: string, name: string) => void;
  updateProjectThumbnail: (projectId: string, thumbnail: string) => void;

  // Legacy actions
  setProjectPath: (path: string) => void;
  markDirty: () => void;
  markSaved: () => void;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      currentProject: null,
      projects: [],
      projectPath: null,
      lastSaved: null,
      isDirty: false,

      createProject: (name, width = 1920, height = 1080, frameRate = 30) => {
        const newProject: Project = {
          id: `project-${Date.now()}`,
          name,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
          width,
          height,
          frameRate,
          timelineData: undefined,
        };

        set((state) => ({
          projects: [...state.projects, newProject],
          currentProject: newProject,
          isDirty: false,
        }));

        return newProject;
      },

      openProject: (projectId) => {
        const project = get().projects.find((p) => p.id === projectId);
        if (project) {
          set({ currentProject: project, isDirty: false });
        }
      },

      saveProject: (timelineData) => {
        const { currentProject } = get();
        if (!currentProject) return;

        const updatedProject = {
          ...currentProject,
          timelineData,
          modifiedAt: Date.now(),
        };

        set((state) => ({
          currentProject: updatedProject,
          projects: state.projects.map((p) =>
            p.id === currentProject.id ? updatedProject : p
          ),
          isDirty: false,
          lastSaved: new Date(),
        }));
      },

      closeProject: () => {
        set({ currentProject: null, isDirty: false });
      },

      deleteProject: (projectId) => {
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== projectId),
          currentProject:
            state.currentProject?.id === projectId ? null : state.currentProject,
        }));
      },

      updateProjectName: (projectId, name) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId
              ? { ...p, name, modifiedAt: Date.now() }
              : p
          ),
          currentProject:
            state.currentProject?.id === projectId
              ? { ...state.currentProject, name, modifiedAt: Date.now() }
              : state.currentProject,
          isDirty: true,
        }));
      },

      updateProjectThumbnail: (projectId, thumbnail) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, thumbnail } : p
          ),
          currentProject:
            state.currentProject?.id === projectId
              ? { ...state.currentProject, thumbnail }
              : state.currentProject,
        }));
      },

      // Legacy actions
      setProjectPath: (path) => set({ projectPath: path }),
      markDirty: () => set({ isDirty: true }),
      markSaved: () => set({ isDirty: false, lastSaved: new Date() }),
    }),
    {
      name: 'clipforge-projects',
      partialize: (state) => ({
        projects: state.projects,
        currentProject: state.currentProject,
      }),
    }
  )
);
